
const express = require("express");
const { sql, connectDB } = require("../config/db");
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


// GET approved claims awaiting physical collection
router.get("/awaiting-collection", authenticateToken, async (req, res) => {
    try {
        if (
            req.user.role !== "DepotStaff" ||
            !Number.isInteger(req.user.depotId)
        ) {
            return res.status(403).json({
                message: "Depot staff access required."
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input("depotId", sql.Int, req.user.depotId)
            .query(`
                SELECT
                    c.claim_id,
                    c.claimant_id,
                    u.full_name AS claimant_name,
                    c.evidence,
                    c.reviewed_at,
                    fi.found_item_id,
                    fi.description AS found_item_description,
                    fi.colour,
                    fi.transport_type,
                    fi.found_date,
                    fi.start_point,
                    fi.end_point,
                    fi.location_details,
                    fi.status AS found_item_status
                FROM dbo.Claims AS c
                INNER JOIN dbo.Users AS u
                    ON c.claimant_id = u.user_id
                INNER JOIN dbo.FoundItems AS fi
                    ON c.found_item_id = fi.found_item_id
                WHERE c.status = 'Approved'
                  AND fi.status = 'AwaitingCollection'
                  AND fi.depot_id = @depotId
                ORDER BY c.reviewed_at DESC;
            `);

        return res.json(result.recordset);

    } catch (error) {
        console.error("Awaiting collection error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve items awaiting collection."
        });
    }
});


// POST approve or reject a passenger claim
router.post("/:id/review", authenticateToken, async (req, res) => {
    let transaction;
    let transactionStarted = false;

    try {
        // Only depot staff can review claims
        if (
            req.user.role !== "DepotStaff" ||
            !Number.isInteger(req.user.depotId)
        ) {
            return res.status(403).json({
                message: "Depot staff access required."
            });
        }

        const claimId = Number(req.params.id);
        const { decision, decisionNotes } = req.body;

        if (
            !Number.isInteger(claimId) ||
            claimId <= 0 ||
            !["approve", "reject"].includes(decision) ||
            (decisionNotes !== undefined &&
                decisionNotes !== null &&
                (typeof decisionNotes !== "string" ||
                    decisionNotes.length > 1000))
        ) {
            return res.status(400).json({
                message: "Please provide valid claim review details."
            });
        }

        const pool = await connectDB();

        transaction = new sql.Transaction(pool);
        await transaction.begin();
        transactionStarted = true;

        // Lock the found item while reviewing its claim
        const claimRequest = transaction.request();

            claimRequest.input("claimId", sql.Int, claimId);
            claimRequest.input("depotId", sql.Int, req.user.depotId);

            const claimResult = await claimRequest.query(`
                SELECT
                    c.claim_id,
                    c.found_item_id,
                    c.claimant_id,
                    c.status AS claim_status,
                    fi.status AS found_item_status
                FROM dbo.Claims AS c WITH (UPDLOCK, HOLDLOCK)
                INNER JOIN dbo.FoundItems AS fi WITH (UPDLOCK, HOLDLOCK)
                    ON c.found_item_id = fi.found_item_id
                WHERE c.claim_id = @claimId
                  AND fi.depot_id = @depotId;
            `);

        if (claimResult.recordset.length === 0) {
            await transaction.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: "Claim not found in your depot."
            });
        }

        const claim = claimResult.recordset[0];

        if (
            claim.claim_status !== "Pending" ||
            claim.found_item_status !== "Published"
        ) {
            await transaction.rollback();
            transactionStarted = false;

            return res.status(409).json({
                message: "This claim or found item is no longer available for review."
            });
        }

        const notes = decisionNotes?.trim() || null;
            if (decision === "approve") {
                // Approve the selected claim
                await transaction.request()
                    .input("claimId", sql.Int, claimId)
                    .input("reviewedBy", sql.Int, req.user.userId)
                    .input("decisionNotes", sql.NVarChar(1000), notes)
                    .query(`
                        UPDATE dbo.Claims
                        SET
                            status = 'Approved',
                            reviewed_by = @reviewedBy,
                            reviewed_at = SYSDATETIME(),
                            decision_notes = @decisionNotes
                        WHERE claim_id = @claimId
                        AND status = 'Pending';
                    `);

                    // Notify the passenger that their claim was approved.
                await transaction.request()
                    .input("userId", sql.Int, claim.claimant_id)
                    .input(
                        "message",
                        sql.NVarChar(500),
                        "Your claim has been approved. The found item is ready for collection at the assigned depot."
                    )
                    .input("type", sql.NVarChar(60), "ClaimUpdate")
                    .query(`
                        INSERT INTO dbo.Notifications
                            (user_id, message, type)
                        VALUES
                            (@userId, @message, @type);
                    `);

                // Reject other pending claims for the same found item
                // Retrieve passengers whose pending claims will be automatically rejected.
                const otherClaimsResult = await transaction.request()
                    .input("foundItemId", sql.Int, claim.found_item_id)
                    .input("claimId", sql.Int, claimId)
                    .query(`
                        SELECT claim_id, claimant_id
                        FROM dbo.Claims
                        WHERE found_item_id = @foundItemId
                        AND claim_id <> @claimId
                        AND status = 'Pending';
                    `);

                // Reject other pending claims for the same found item.
                await transaction.request()
                    .input("foundItemId", sql.Int, claim.found_item_id)
                    .input("claimId", sql.Int, claimId)
                    .input("reviewedBy", sql.Int, req.user.userId)
                    .query(`
                        UPDATE dbo.Claims
                        SET
                            status = 'Rejected',
                            reviewed_by = @reviewedBy,
                            reviewed_at = SYSDATETIME(),
                            decision_notes = 'Another claim was approved for this item.'
                        WHERE found_item_id = @foundItemId
                        AND claim_id <> @claimId
                        AND status = 'Pending';
                    `);

                // Notify each passenger whose claim was automatically rejected.
                for (const otherClaim of otherClaimsResult.recordset) {
                    await transaction.request()
                        .input("userId", sql.Int, otherClaim.claimant_id)
                        .input(
                            "message",
                            sql.NVarChar(500),
                            "Your claim has been rejected because another passenger's claim for this item was approved."
                        )
                        .input("type", sql.NVarChar(60), "ClaimUpdate")
                        .query(`
                            INSERT INTO dbo.Notifications
                                (user_id, message, type)
                            VALUES
                                (@userId, @message, @type);
                        `);
                }

                // Mark the found item as awaiting collection
                await transaction.request()
                    .input("foundItemId", sql.Int, claim.found_item_id)
                    .query(`
                        UPDATE dbo.FoundItems
                        SET
                            status = 'AwaitingCollection',
                            updated_at = SYSDATETIME()
                        WHERE found_item_id = @foundItemId
                        AND status = 'Published';
                    `);

            } else {

            // Reject only the selected claim
            await transaction.request()
                .input("claimId", sql.Int, claimId)
                .input("reviewedBy", sql.Int, req.user.userId)
                .input("decisionNotes", sql.NVarChar(1000), notes)
                .query(`
                    UPDATE dbo.Claims
                    SET
                        status = 'Rejected',
                        reviewed_by = @reviewedBy,
                        reviewed_at = SYSDATETIME(),
                        decision_notes = @decisionNotes
                    WHERE claim_id = @claimId
                      AND status = 'Pending';
                `);
                // Notify the passenger that their claim was rejected.
                await transaction.request()
                    .input("userId", sql.Int, claim.claimant_id)
                    .input(
                        "message",
                        sql.NVarChar(500),
                        notes
                            ? `Your claim has been rejected. Reason: ${notes}`
                            : "Your claim has been rejected by the depot staff."
                    )
                    .input("type", sql.NVarChar(60), "ClaimUpdate")
                    .query(`
                        INSERT INTO dbo.Notifications
                            (user_id, message, type)
                        VALUES
                            (@userId, @message, @type);
                    `);
        }

        await transaction.commit();
        transactionStarted = false;

        return res.json({
            message: decision === "approve"
                ? "Claim approved successfully. Other pending claims were rejected and the item is awaiting collection."
                : "Claim rejected successfully.",
            claimId,
            decision
        });

    } catch (error) {
        if (transactionStarted) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error("Transaction rollback failed:", rollbackError.message);
            }
        }

        console.error("Review claim error:", error.message);

        return res.status(500).json({
            message: "Failed to review claim."
        });
    }
});


module.exports = router;
