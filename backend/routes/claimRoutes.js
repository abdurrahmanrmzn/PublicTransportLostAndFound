
const express = require("express");
const { connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// View claims belonging to the logged-in user or their depot.
router.get("/", authenticateToken, async (req, res) => {
    try {
        const pool = await connectDB();

        const request = pool.request();

        let query = `
            SELECT
                c.claim_id,
                c.found_item_id,
                c.lost_item_id,
                c.claimant_id,
                u.full_name AS claimant_name,
                c.evidence,
                c.status,
                c.reviewed_by,
                c.reviewed_at,
                c.decision_notes,
                c.created_at,
                fi.description AS found_item_description,
                fi.status AS found_item_status,
                fi.depot_id,
                li.description AS lost_item_description
            FROM dbo.Claims AS c
            INNER JOIN dbo.Users AS u
                ON c.claimant_id = u.user_id
            INNER JOIN dbo.FoundItems AS fi
                ON c.found_item_id = fi.found_item_id
            INNER JOIN dbo.LostItems AS li
                ON c.lost_item_id = li.lost_item_id
        `;

        if (req.user.role === "Passenger") {
            query += " WHERE c.claimant_id = @userId";
            request.input("userId", req.user.userId);
        } else if (req.user.role === "DepotStaff") {
            if (!req.user.depotId) {
                return res.status(403).json({
                    message: "No depot is assigned to this account."
                });
            }

            query += " WHERE fi.depot_id = @depotId";
            request.input("depotId", req.user.depotId);
        } else {
            return res.status(403).json({
                message: "You are not authorized to view claims."
            });
        }

        query += " ORDER BY c.created_at DESC";

        const result = await request.query(query);

        return res.json(result.recordset);
    } catch (error) {
        console.error("Get claims error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve claims."
        });
    }
});

module.exports = router;
