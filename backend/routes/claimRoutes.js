
const express = require("express");
const { connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// View claims belonging to the logged-in user or their depot.

router.post("/", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "Passenger") {
            return res.status(403).json({
                message: "Only passengers can submit claims."
            });
        }
 
        const { foundItemId, lostItemId, evidence } = req.body;

        if (
            !Number.isInteger(foundItemId) ||
            !Number.isInteger(lostItemId) ||
            typeof evidence !== "string" ||
            !evidence.trim()
        ) {
            return res.status(400).json({
                message: "Valid foundItemId, lostItemId and evidence are required."
            });
        }

        const pool = await connectDB();

        // Confirm the lost report belongs to this passenger.
        const lostResult = await pool.request()
            .input("lostItemId", lostItemId)
            .input("userId", req.user.userId)
            .query(`
                SELECT lost_item_id
                FROM dbo.LostItems
                WHERE lost_item_id = @lostItemId
                  AND user_id = @userId;
            `);

        if (lostResult.recordset.length === 0) {
            return res.status(404).json({
                message: "Lost-item report not found for this passenger."
            });
        }

        // Confirm the found item is published and available.
        const foundResult = await pool.request()
            .input("foundItemId", foundItemId)
            .query(`
                SELECT found_item_id
                FROM dbo.FoundItems
                WHERE found_item_id = @foundItemId
                  AND status = 'Published';
            `);

        if (foundResult.recordset.length === 0) {
            return res.status(409).json({
                message: "Found item is unavailable for claiming."
            });
        }

        // Insert the claim using the authenticated passenger's ID.
        const result = await pool.request()
            .input("foundItemId", foundItemId)
            .input("lostItemId", lostItemId)
            .input("claimantId", req.user.userId)
            .input("evidence", evidence.trim())
            .query(`
                INSERT INTO dbo.Claims
                    (found_item_id, lost_item_id, claimant_id, evidence)
                OUTPUT
                    INSERTED.claim_id,
                    INSERTED.found_item_id,
                    INSERTED.lost_item_id,
                    INSERTED.claimant_id,
                    INSERTED.evidence,
                    INSERTED.status,
                    INSERTED.created_at
                VALUES
                    (@foundItemId, @lostItemId, @claimantId, @evidence);
            `);

        return res.status(201).json({
            message: "Claim submitted successfully.",
            claim: result.recordset[0]
        });
    } catch (error) {
        // Duplicate active claims may violate a unique index.
        if (error.number === 2601 || error.number === 2627) {
            return res.status(409).json({
                message: "An active claim already exists for this item pair, or the item has already been claimed."
            });
        }

        console.error("Submit claim error:", error.message);

        return res.status(500).json({
            message: "Failed to submit claim."
        });
    }
});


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
