
const express = require("express");
const router = express.Router();

const { connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

// ADMIN AUTHORIZATION
function requireAdmin(req, res, next) {
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            message: "Administrator access required."
        });
    }

    next();
}

// GET ACTIVE DEPOTS (PASSENGER / REGISTRATION SELECTION)
router.get("/", async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(`
            SELECT
                depot_id,
                depot_name,
                address
            FROM dbo.Depots
            WHERE is_active = 1
            ORDER BY depot_name ASC;
        `);

        return res.json(result.recordset);

    } catch (error) {
        console.error("Error retrieving depots:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve depots."
        });
    }
});


// ADMIN: GET ALL DEPOTS
router.get(
    "/admin/all",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const pool = await connectDB();

            const result = await pool.request().query(`
                SELECT
                    depot_id,
                    depot_name,
                    address,
                    contact_number,
                    is_active,
                    created_at
                FROM dbo.Depots
                ORDER BY created_at DESC;
            `);

            return res.json(result.recordset);

        } catch (error) {
            console.error("Depot retrieval error:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve depots."
            });
        }
    }
);


// ADMIN: ADD NEW DEPOT
router.post(
    "/admin",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { depotName, address, contactNumber } = req.body;

            if (
                typeof depotName !== "string" ||
                !depotName.trim() ||
                typeof address !== "string" ||
                !address.trim()
            ) {
                return res.status(400).json({
                    message: "Depot name and address are required."
                });
            }

            if (
                contactNumber !== undefined &&
                contactNumber !== null &&
                typeof contactNumber !== "string"
            ) {
                return res.status(400).json({
                    message: "Invalid contact number."
                });
            }

            const pool = await connectDB();

            // CHECK DUPLICATE DEPOT NAME
            const existing = await pool.request()
                .input("depotName", depotName.trim())
                .query(`
                    SELECT depot_id
                    FROM dbo.Depots
                    WHERE LOWER(depot_name) = LOWER(@depotName);
                `);

            if (existing.recordset.length > 0) {
                return res.status(409).json({
                    message: "A depot with this name already exists."
                });
            }

            const result = await pool.request()
                .input("depotName", depotName.trim())
                .input("address", address.trim())
                .input(
                    "contactNumber",
                    contactNumber?.trim() || null
                )
                .query(`
                    INSERT INTO dbo.Depots (
                        depot_name,
                        address,
                        contact_number,
                        is_active
                    )
                    OUTPUT
                        INSERTED.depot_id,
                        INSERTED.depot_name,
                        INSERTED.address,
                        INSERTED.contact_number,
                        INSERTED.is_active,
                        INSERTED.created_at
                    VALUES (
                        @depotName,
                        @address,
                        @contactNumber,
                        1
                    );
                `);

            return res.status(201).json({
                message: "Depot added successfully.",
                depot: result.recordset[0]
            });

        } catch (error) {
            console.error("Depot creation error:", error.message);

            return res.status(500).json({
                message: "Failed to add depot."
            });
        }
    }
);


// ADMIN: UPDATE DEPOT DETAILS
router.put(
    "/admin/:depotId",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const depotId = Number(req.params.depotId);
            const { depotName, address, contactNumber } = req.body;

            if (!Number.isInteger(depotId) || depotId <= 0) {
                return res.status(400).json({
                    message: "Invalid depot ID."
                });
            }

            if (
                typeof depotName !== "string" ||
                !depotName.trim() ||
                typeof address !== "string" ||
                !address.trim()
            ) {
                return res.status(400).json({
                    message: "Depot name and address are required."
                });
            }

            if (
                contactNumber !== undefined &&
                contactNumber !== null &&
                typeof contactNumber !== "string"
            ) {
                return res.status(400).json({
                    message: "Invalid contact number."
                });
            }

            const pool = await connectDB();

            // CHECK WHETHER DEPOT EXISTS
            const depot = await pool.request()
                .input("depotId", depotId)
                .query(`
                    SELECT depot_id
                    FROM dbo.Depots
                    WHERE depot_id = @depotId;
                `);

            if (depot.recordset.length === 0) {
                return res.status(404).json({
                    message: "Depot not found."
                });
            }

            // CHECK DUPLICATE NAME
            const existing = await pool.request()
                .input("depotId", depotId)
                .input("depotName", depotName.trim())
                .query(`
                    SELECT depot_id
                    FROM dbo.Depots
                    WHERE LOWER(depot_name) = LOWER(@depotName)
                      AND depot_id <> @depotId;
                `);

            if (existing.recordset.length > 0) {
                return res.status(409).json({
                    message: "Another depot already uses this name."
                });
            }

            const result = await pool.request()
                .input("depotId", depotId)
                .input("depotName", depotName.trim())
                .input("address", address.trim())
                .input(
                    "contactNumber",
                    contactNumber?.trim() || null
                )
                .query(`
                    UPDATE dbo.Depots
                    SET
                        depot_name = @depotName,
                        address = @address,
                        contact_number = @contactNumber
                    OUTPUT
                        INSERTED.depot_id,
                        INSERTED.depot_name,
                        INSERTED.address,
                        INSERTED.contact_number,
                        INSERTED.is_active,
                        INSERTED.created_at
                    WHERE depot_id = @depotId;
                `);

            return res.json({
                message: "Depot updated successfully.",
                depot: result.recordset[0]
            });

        } catch (error) {
            console.error("Depot update error:", error.message);

            return res.status(500).json({
                message: "Failed to update depot."
            });
        }
    }
);


// ADMIN: ACTIVATE / DEACTIVATE DEPOT
router.patch(
    "/admin/:depotId/status",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const depotId = Number(req.params.depotId);
            const { isActive } = req.body;

            if (!Number.isInteger(depotId) || depotId <= 0) {
                return res.status(400).json({
                    message: "Invalid depot ID."
                });
            }

            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be true or false."
                });
            }

            const pool = await connectDB();

            const result = await pool.request()
                .input("depotId", depotId)
                .input("isActive", isActive)
                .query(`
                    UPDATE dbo.Depots
                    SET is_active = @isActive
                    OUTPUT
                        INSERTED.depot_id,
                        INSERTED.depot_name,
                        INSERTED.address,
                        INSERTED.contact_number,
                        INSERTED.is_active
                    WHERE depot_id = @depotId;
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: "Depot not found."
                });
            }

            return res.json({
                message: isActive
                    ? "Depot activated successfully."
                    : "Depot deactivated successfully.",
                depot: result.recordset[0]
            });

        } catch (error) {
            console.error("Depot status update error:", error.message);

            return res.status(500).json({
                message: "Failed to update depot status."
            });
        }
    }
);

module.exports = router;
