
const jwt = require("jsonwebtoken");
const { connectDB } = require("../config/db");

async function authenticateToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        // Require Bearer authentication
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required."
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                message: "Authentication required."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                message: "Server authentication is not configured."
            });
        }

        // Verify JWT
        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return res.status(401).json({
                message: "Invalid or expired token."
            });
        }

        // Validate user ID from token
        if (!Number.isInteger(decoded.userId) || decoded.userId <= 0) {
            return res.status(401).json({
                message: "Invalid authentication token."
            });
        }

        // Check current account status in database
        const pool = await connectDB();

        const result = await pool.request()
            .input("userId", decoded.userId)
            .query(`
                SELECT
                    user_id,
                    role,
                    depot_id,
                    is_active,
                    is_approved
                FROM dbo.Users
                WHERE user_id = @userId;
            `);

        const account = result.recordset[0];

        // Account must exist and be active
        if (!account || !account.is_active) {
            return res.status(401).json({
                message: "Your account is inactive or unavailable. Please contact the administrator."
            });
        }

        // Depot Staff must have administrator approval
        if (
            account.role === "DepotStaff" &&
            !account.is_approved
        ) {
            return res.status(403).json({
                message: "Your account is awaiting administrator approval."
            });
        }

        // Use current database role and depot assignment
        req.user = {
            userId: account.user_id,
            role: account.role,
            depotId: account.depot_id
        };

        next();

    } catch (error) {
        console.error("Authentication middleware error:", error.message);

        return res.status(500).json({
            message: "Authentication failed due to a server error."
        });
    }
}

module.exports = { authenticateToken };
