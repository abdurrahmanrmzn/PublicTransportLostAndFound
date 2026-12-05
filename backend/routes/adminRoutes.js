
const express = require("express");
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

// GET ALL PASSENGERS AND DEPOT STAFF
router.get(
    "/users",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { role, search } = req.query;

            if (
                role &&
                !["Passenger", "DepotStaff"].includes(role)
            ) {
                return res.status(400).json({
                    message: "Invalid user role."
                });
            }

            const pool = await connectDB();

            const request = pool.request();

            let query = `
                SELECT
                    u.user_id,
                    u.full_name,
                    u.email,
                    u.role,
                    u.depot_id,
                    d.depot_name,
                    u.is_active,
                    u.is_approved,
                    u.created_at
                FROM dbo.Users AS u
                LEFT JOIN dbo.Depots AS d
                    ON u.depot_id = d.depot_id
                WHERE u.role IN ('Passenger', 'DepotStaff')
            `;

            if (role) {
                request.input("role", role);
                query += ` AND u.role = @role`;
            }

            if (search && search.trim()) {
                request.input(
                    "search",
                    `%${search.trim()}%`
                );

                query += `
                    AND (
                        u.full_name LIKE @search
                        OR u.email LIKE @search
                    )
                `;
            }

            query += ` ORDER BY u.created_at DESC;`;

            const result = await request.query(query);

            return res.json(result.recordset);

        } catch (error) {
            console.error("User retrieval error:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve users."
            });
        }
    }
);


// ADMIN: ACTIVATE OR DEACTIVATE A USER ACCOUNT
router.patch(
    "/users/:userId/status",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const userId = Number(req.params.userId);
            const { isActive } = req.body;

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(400).json({
                    message: "Invalid user ID."
                });
            }

            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be true or false."
                });
            }

            const pool = await connectDB();

            const result = await pool.request()
                .input("userId", userId)
                .input("isActive", isActive)
                .query(`
                    UPDATE dbo.Users
                    SET is_active = @isActive
                    OUTPUT
                        INSERTED.user_id,
                        INSERTED.full_name,
                        INSERTED.email,
                        INSERTED.role,
                        INSERTED.depot_id,
                        INSERTED.is_active,
                        INSERTED.is_approved
                    WHERE user_id = @userId
                      AND role IN ('Passenger', 'DepotStaff')
                      AND (
                          role = 'Passenger'
                          OR (
                              role = 'DepotStaff'
                              AND is_approved = 1
                          )
                      );
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: "User not found or account is not eligible for status changes."
                });
            }

            return res.json({
                message: isActive
                    ? "User account activated successfully."
                    : "User account deactivated successfully.",
                user: result.recordset[0]
            });

        } catch (error) {
            console.error("User status update error:", error.message);

            return res.status(500).json({
                message: "Failed to update user account status."
            });
        }
    }
);

module.exports = router;
