
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// ADMIN AUTHORIZATION
function requireAdmin(req, res, next) {
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            message: "Administrator access required."
        });
    }

    next();
}


// REGISTER PASSENGER
router.post("/register", async (req, res) => {
    try {
        const { fullName, email, password, confirmPassword } = req.body;

        if (!fullName || !email || !password || !confirmPassword) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid registration details."
            });
        }

        const trimmedName = fullName.trim();
        const trimmedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 2 || trimmedName.length > 100) {
            return res.status(400).json({
                message: "Full name must contain between 2 and 100 characters."
            });
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
            trimmedEmail.length > 254
        ) {
            return res.status(400).json({
                message: "Please provide a valid email address."
            });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                message: "Password must contain between 8 and 128 characters."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        const pool = await connectDB();

        const existingUser = await pool.request()
            .input("email", trimmedEmail)
            .query(`
                SELECT user_id
                FROM dbo.Users
                WHERE email = @email;
            `);

        if (existingUser.recordset.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.request()
            .input("fullName", trimmedName)
            .input("email", trimmedEmail)
            .input("passwordHash", passwordHash)
            .query(`
                INSERT INTO dbo.Users (
                    full_name,
                    email,
                    password_hash,
                    role,
                    depot_id
                )
                OUTPUT
                    INSERTED.user_id,
                    INSERTED.full_name,
                    INSERTED.email,
                    INSERTED.role,
                    INSERTED.is_active,
                    INSERTED.is_approved,
                    INSERTED.created_at
                VALUES (
                    @fullName,
                    @email,
                    @passwordHash,
                    'Passenger',
                    NULL
                );
            `);

        return res.status(201).json({
            message: "Registration successful. You can now log in.",
            user: result.recordset[0]
        });

    } catch (error) {
        if (error.number === 2601 || error.number === 2627) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Registration failed due to a server error."
        });
    }
});


// REGISTER DEPOT STAFF (PENDING APPROVAL)
router.post("/register-depot-staff", async (req, res) => {
    try {
        const {
            fullName,
            email,
            password,
            confirmPassword,
            depotId
        } = req.body;

        if (
            !fullName ||
            !email ||
            !password ||
            !confirmPassword ||
            depotId === undefined ||
            depotId === null ||
            depotId === ""
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid registration details."
            });
        }

        const trimmedName = fullName.trim();
        const trimmedEmail = email.trim().toLowerCase();
        const parsedDepotId = Number(depotId);

        if (trimmedName.length < 2 || trimmedName.length > 100) {
            return res.status(400).json({
                message: "Full name must contain between 2 and 100 characters."
            });
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
            trimmedEmail.length > 254
        ) {
            return res.status(400).json({
                message: "Please provide a valid email address."
            });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                message: "Password must contain between 8 and 128 characters."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        if (
            !Number.isInteger(parsedDepotId) ||
            parsedDepotId <= 0
        ) {
            return res.status(400).json({
                message: "Please select a valid depot."
            });
        }

        const pool = await connectDB();

        const depotResult = await pool.request()
            .input("depotId", parsedDepotId)
            .query(`
                SELECT depot_id
                FROM dbo.Depots
                WHERE depot_id = @depotId
                  AND is_active = 1;
            `);

        if (depotResult.recordset.length === 0) {
            return res.status(400).json({
                message: "Selected depot does not exist or is inactive."
            });
        }

        const existingUser = await pool.request()
            .input("email", trimmedEmail)
            .query(`
                SELECT user_id
                FROM dbo.Users
                WHERE email = @email;
            `);

        if (existingUser.recordset.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.request()
            .input("fullName", trimmedName)
            .input("email", trimmedEmail)
            .input("passwordHash", passwordHash)
            .input("depotId", parsedDepotId)
            .query(`
                INSERT INTO dbo.Users (
                    full_name,
                    email,
                    password_hash,
                    role,
                    depot_id,
                    is_active,
                    is_approved
                )
                OUTPUT
                    INSERTED.user_id,
                    INSERTED.full_name,
                    INSERTED.email,
                    INSERTED.role,
                    INSERTED.depot_id,
                    INSERTED.is_active,
                    INSERTED.is_approved,
                    INSERTED.created_at
                VALUES (
                    @fullName,
                    @email,
                    @passwordHash,
                    'DepotStaff',
                    @depotId,
                    0,
                    0
                );
            `);

        return res.status(201).json({
            message: "Registration submitted successfully. Your account is awaiting administrator approval.",
            user: result.recordset[0]
        });

    } catch (error) {
        if (error.number === 2601 || error.number === 2627) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Depot Staff registration error:", error.message);

        return res.status(500).json({
            message: "Depot Staff registration failed due to a server error."
        });
    }
});


// ADMIN: GET PENDING DEPOT STAFF REGISTRATIONS
router.get(
    "/admin/pending-depot-staff",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const pool = await connectDB();

            const result = await pool.request().query(`
                SELECT
                    u.user_id,
                    u.full_name,
                    u.email,
                    u.depot_id,
                    d.depot_name,
                    u.created_at
                FROM dbo.Users AS u
                INNER JOIN dbo.Depots AS d
                    ON u.depot_id = d.depot_id
                WHERE u.role = 'DepotStaff'
                  AND u.is_approved = 0
                ORDER BY u.created_at ASC;
            `);

            return res.json(result.recordset);

        } catch (error) {
            console.error("Pending staff retrieval error:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve pending registrations."
            });
        }
    }
);


// ADMIN: GET DASHBOARD STATISTICS
router.get(
    "/admin/dashboard-stats",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const pool = await connectDB();

            const result = await pool.request().query(`
                SELECT
                    (
                        SELECT COUNT(*)
                        FROM dbo.Users
                        WHERE role = 'Passenger'
                          AND is_active = 1
                    ) AS totalPassengers,

                    (
                        SELECT COUNT(*)
                        FROM dbo.Users
                        WHERE role = 'DepotStaff'
                          AND is_active = 1
                          AND is_approved = 1
                    ) AS totalDepotStaff,

                    (
                        SELECT COUNT(*)
                        FROM dbo.Depots
                        WHERE is_active = 1
                    ) AS totalActiveDepots,

                    (
                        SELECT COUNT(*)
                        FROM dbo.Users
                        WHERE role = 'DepotStaff'
                          AND is_approved = 0
                    ) AS pendingStaff;
            `);

            return res.json(result.recordset[0]);

        } catch (error) {
            console.error("Dashboard statistics error:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve dashboard statistics."
            });
        }
    }
);


// ADMIN: APPROVE DEPOT STAFF REGISTRATION
router.patch(
    "/admin/approve-depot-staff/:userId",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const userId = Number(req.params.userId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(400).json({
                    message: "Invalid user ID."
                });
            }

            const pool = await connectDB();

            const result = await pool.request()
                .input("userId", userId)
                .query(`
                    UPDATE dbo.Users
                    SET
                        is_approved = 1,
                        is_active = 1
                    OUTPUT
                        INSERTED.user_id,
                        INSERTED.full_name,
                        INSERTED.email,
                        INSERTED.role,
                        INSERTED.depot_id,
                        INSERTED.is_active,
                        INSERTED.is_approved
                    WHERE user_id = @userId
                      AND role = 'DepotStaff'
                      AND is_approved = 0;
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: "Pending Depot Staff registration not found."
                });
            }

            return res.json({
                message: "Depot Staff account approved successfully.",
                user: result.recordset[0]
            });

        } catch (error) {
            console.error("Staff approval error:", error.message);

            return res.status(500).json({
                message: "Failed to approve Depot Staff account."
            });
        }
    }
);


// ADMIN: REJECT PENDING DEPOT STAFF REGISTRATION
// Rejection permanently deletes the unapproved account.
router.delete(
    "/admin/reject-depot-staff/:userId",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const userId = Number(req.params.userId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(400).json({
                    message: "Invalid user ID."
                });
            }

            const pool = await connectDB();

            const result = await pool.request()
                .input("userId", userId)
                .query(`
                    DELETE FROM dbo.Users
                    OUTPUT DELETED.user_id
                    WHERE user_id = @userId
                      AND role = 'DepotStaff'
                      AND is_approved = 0;
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: "Pending Depot Staff registration not found."
                });
            }

            return res.json({
                message: "Depot Staff registration rejected successfully.",
                userId: result.recordset[0].user_id
            });

        } catch (error) {
            console.error("Staff rejection error:", error.message);

            if (error.number === 547) {
                return res.status(409).json({
                    message: "This account cannot be deleted because it is linked to other records."
                });
            }

            return res.status(500).json({
                message: "Failed to reject Depot Staff registration."
            });
        }
    }
);


// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input("email", email.trim().toLowerCase())
            .query(`
                SELECT
                    u.user_id,
                    u.full_name,
                    u.email,
                    u.password_hash,
                    u.role,
                    u.depot_id,
                    d.depot_name,
                    u.is_active,
                    u.is_approved
                FROM dbo.Users u
                LEFT JOIN dbo.Depots d
                    ON u.depot_id = d.depot_id
                WHERE u.email = @email;
            `);

        const user = result.recordset[0];

        if (
            !user ||
            !user.is_active ||
            (user.role === "DepotStaff" && !user.is_approved)
        ) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const token = jwt.sign(
            {
                userId: user.user_id,
                role: user.role,
                depotId: user.depot_id
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        return res.json({
            message: "Login successful",
            token,
            user: {
            userId: user.user_id,
            fullName: user.full_name,
            email: user.email,
            role: user.role,
            depotId: user.depot_id,
            depotName: user.depot_name
        }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed due to a server error."
        });
    }
});


module.exports = router;
