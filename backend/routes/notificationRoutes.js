
const express = require("express");
const { sql, connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// GET notifications belonging to the logged-in passenger
router.get("/", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "Passenger") {
            return res.status(403).json({
                message: "Only passengers can view notifications."
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input("userId", sql.Int, req.user.userId)
            .query(`
                SELECT
                    notification_id,
                    message,
                    type,
                    is_read,
                    created_at
                FROM dbo.Notifications
                WHERE user_id = @userId
                ORDER BY created_at DESC;
            `);

        return res.json(result.recordset);

    } catch (error) {
        console.error("Get notifications error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve notifications."
        });
    }
});

// Mark all notifications as read
router.patch("/read-all", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "Passenger") {
            return res.status(403).json({
                message: "Only passengers can update notifications."
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input("userId", sql.Int, req.user.userId)
            .query(`
                UPDATE dbo.Notifications
                SET is_read = 1
                WHERE user_id = @userId
                  AND is_read = 0;
            `);

        return res.json({
            message: "All notifications marked as read.",
            updatedCount: result.rowsAffected[0]
        });

    } catch (error) {
        console.error("Mark all notifications error:", error.message);

        return res.status(500).json({
            message: "Failed to update notifications."
        });
    }
});


// Mark one notification as read
router.patch("/:id/read", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "Passenger") {
            return res.status(403).json({
                message: "Only passengers can update notifications."
            });
        }

        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                message: "Invalid notification ID."
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input("notificationId", sql.Int, notificationId)
            .input("userId", sql.Int, req.user.userId)
            .query(`
                UPDATE dbo.Notifications
                SET is_read = 1
                WHERE notification_id = @notificationId
                  AND user_id = @userId;
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Notification not found."
            });
        }

        return res.json({
            message: "Notification marked as read."
        });

    } catch (error) {
        console.error("Mark notification error:", error.message);

        return res.status(500).json({
            message: "Failed to update notification."
        });
    }
});

module.exports = router;
