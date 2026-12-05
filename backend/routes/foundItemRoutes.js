
const fs = require("fs");
const { upload, validateImageContent } = require("../config/upload");
const express = require("express");
const router = express.Router();

const { sql, connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

// GET published found-item reports
router.get("/", async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(`
            SELECT
                fi.found_item_id,
                fi.reported_by,
                u.full_name AS reporter_name,
                fi.category_id,
                c.category_name,
                fi.transport_type,
                fi.route_id,
                tr.route_name,
                tr.route_code,
                fi.location_id,
                l.location_name,
                fi.depot_id,
                d.depot_name,
                fi.description,
                fi.colour,
                fi.found_date,
                fi.status,
                fi.received_by,
                fi.received_at,
                fi.collected_at,
                fi.created_at,
                fi.updated_at,
                (
                    SELECT
                        ii.image_id,
                        ii.image_path
                    FROM dbo.ItemImages AS ii
                    WHERE ii.found_item_id = fi.found_item_id
                    FOR JSON PATH
                ) AS images
            FROM dbo.FoundItems AS fi
            INNER JOIN dbo.Categories AS c
                ON fi.category_id = c.category_id
            LEFT JOIN dbo.Users AS u
                ON fi.reported_by = u.user_id
            LEFT JOIN dbo.TransportRoutes AS tr
                ON fi.route_id = tr.route_id
                AND fi.transport_type = tr.transport_type
            LEFT JOIN dbo.Locations AS l
                ON fi.location_id = l.location_id
            LEFT JOIN dbo.Depots AS d
                ON fi.depot_id = d.depot_id
            WHERE fi.status = 'Published'
            ORDER BY fi.created_at DESC;
        `);

        const foundItems = result.recordset.map((item) => ({
            ...item,
            images: JSON.parse(item.images || "[]")
        }));

        return res.json(foundItems);

    } catch (error) {
        console.error("Error retrieving found items:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve found items."
        });
    }
});


// GET pending found items for the authenticated depot
router.get(
    "/pending",
    authenticateToken,
    async (req, res) => {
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
                        fi.found_item_id,
                        fi.reported_by,
                        u.full_name AS reporter_name,
                        fi.category_id,
                        c.category_name,
                        fi.transport_type,
                        fi.route_id,
                        tr.route_name,
                        tr.route_code,
                        fi.location_id,
                        l.location_name,
                        fi.depot_id,
                        fi.start_point,
                        fi.end_point,
                        fi.location_details,
                        fi.description,
                        fi.colour,
                        fi.found_date,
                        fi.status,
                        fi.created_at,
                        (
                            SELECT
                                ii.image_id,
                                ii.image_path
                            FROM dbo.ItemImages AS ii
                            WHERE ii.found_item_id = fi.found_item_id
                            FOR JSON PATH
                        ) AS images
                    FROM dbo.FoundItems AS fi
                    INNER JOIN dbo.Users AS u
                        ON fi.reported_by = u.user_id
                    INNER JOIN dbo.Categories AS c
                        ON fi.category_id = c.category_id
                    LEFT JOIN dbo.TransportRoutes AS tr
                        ON fi.route_id = tr.route_id
                        AND fi.transport_type = tr.transport_type
                    LEFT JOIN dbo.Locations AS l
                        ON fi.location_id = l.location_id
                    WHERE fi.status = 'PendingDepotReceipt'
                      AND fi.depot_id = @depotId
                    ORDER BY fi.created_at ASC;
                `);

            const pendingItems = result.recordset.map((item) => ({
                ...item,
                images: JSON.parse(item.images || "[]")
            }));

            return res.json(pendingItems);

        } catch (error) {
            console.error("Error retrieving pending items:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve pending found items."
            });
        }
    }
);


// POST a new found-item report with optional images
router.post(
    "/",
    authenticateToken,
    (req, res, next) => {
        upload.array("images", 3)(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    message: error.message
                });
            }

            next();
        });
    },
    validateImageContent,
    async (req, res) => {
        const uploadedFiles = req.files || [];
        let transaction;
        let transactionStarted = false;

        try {
            // Only passengers can submit found-item reports
            if (req.user.role !== "Passenger") {
                return res.status(403).json({
                    message: "Only passengers can report found items."
                });
            }

            const {
                categoryId,
                transportType,
                routeId,
                locationId,
                depotId,
                startPoint,
                endPoint,
                locationDetails,
                description,
                colour,
                foundDate
            } = req.body;

            // Parse submitted IDs
            const parsedCategoryId = Number(categoryId);
            const parsedDepotId = Number(depotId);
            const parsedRouteId = routeId ? Number(routeId) : null;
            const parsedLocationId = locationId ? Number(locationId) : null;

            // Safely process optional manual location fields
            const parsedStartPoint =
                typeof startPoint === "string"
                    ? startPoint.trim() || null
                    : null;

            const parsedEndPoint =
                typeof endPoint === "string"
                    ? endPoint.trim() || null
                    : null;

            const parsedLocationDetails =
                typeof locationDetails === "string"
                    ? locationDetails.trim() || null
                    : null;

            // Validate submitted information
            if (
                !Number.isInteger(parsedCategoryId) ||
                !Number.isInteger(parsedDepotId) ||
                parsedDepotId <= 0 ||
                !["Bus", "Train"].includes(transportType) ||
                typeof description !== "string" ||
                !description.trim() ||
                description.trim().length > 1000 ||
                typeof foundDate !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(foundDate) ||
                Number.isNaN(Date.parse(foundDate)) ||
                (colour && (
                    typeof colour !== "string" ||
                    colour.length > 50
                )) ||
                (routeId && !Number.isInteger(parsedRouteId)) ||
                (locationId && !Number.isInteger(parsedLocationId)) ||
                (startPoint !== undefined && typeof startPoint !== "string") ||
                (endPoint !== undefined && typeof endPoint !== "string") ||
                (locationDetails !== undefined && typeof locationDetails !== "string") ||
                (parsedStartPoint && parsedStartPoint.length > 150) ||
                (parsedEndPoint && parsedEndPoint.length > 150) ||
                (parsedLocationDetails && parsedLocationDetails.length > 250)
            ) {
                return res.status(400).json({
                    message: "Please provide valid found-item details."
                });
            }

            const pool = await connectDB();

            // Verify that the category exists and is active
            const categoryResult = await pool.request()
                .input("categoryId", sql.Int, parsedCategoryId)
                .query(`
                    SELECT category_id
                    FROM dbo.Categories
                    WHERE category_id = @categoryId
                      AND is_active = 1;
                `);

            if (categoryResult.recordset.length === 0) {
                return res.status(400).json({
                    message: "Selected category does not exist or is inactive."
                });
            }

            // Verify that the selected depot exists and is active
            const depotResult = await pool.request()
                .input("depotId", sql.Int, parsedDepotId)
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

            // Verify optional route
            if (parsedRouteId !== null) {
                const routeResult = await pool.request()
                    .input("routeId", sql.Int, parsedRouteId)
                    .input("transportType", sql.NVarChar(10), transportType)
                    .query(`
                        SELECT route_id
                        FROM dbo.TransportRoutes
                        WHERE route_id = @routeId
                          AND transport_type = @transportType
                          AND is_active = 1;
                    `);

                if (routeResult.recordset.length === 0) {
                    return res.status(400).json({
                        message: "Selected route is invalid for this transport type."
                    });
                }
            }

            // Verify optional location
            if (parsedLocationId !== null) {
                const locationResult = await pool.request()
                    .input("locationId", sql.Int, parsedLocationId)
                    .query(`
                        SELECT location_id
                        FROM dbo.Locations
                        WHERE location_id = @locationId
                          AND is_active = 1;
                    `);

                if (locationResult.recordset.length === 0) {
                    return res.status(400).json({
                        message: "Selected location does not exist or is inactive."
                    });
                }
            }

            // Create database transaction
            transaction = new sql.Transaction(pool);
            await transaction.begin();
            transactionStarted = true;

            // Insert found-item report with selected depot
            const itemResult = await transaction.request()
                .input("reportedBy", sql.Int, req.user.userId)
                .input("categoryId", sql.Int, parsedCategoryId)
                .input("transportType", sql.NVarChar(10), transportType)
                .input("routeId", sql.Int, parsedRouteId)
                .input("locationId", sql.Int, parsedLocationId)
                .input("depotId", sql.Int, parsedDepotId)
                .input("startPoint", sql.NVarChar(150), parsedStartPoint)
                .input("endPoint", sql.NVarChar(150), parsedEndPoint)
                .input("locationDetails", sql.NVarChar(250), parsedLocationDetails)
                .input("description", sql.NVarChar(1000), description.trim())
                .input("colour", sql.NVarChar(50), colour?.trim() || null)
                .input("foundDate", sql.Date, foundDate)
                .query(`
                    INSERT INTO dbo.FoundItems (
                        reported_by,
                        category_id,
                        transport_type,
                        route_id,
                        location_id,
                        depot_id,
                        start_point,
                        end_point,
                        location_details,
                        description,
                        colour,
                        found_date
                    )
                    OUTPUT
                        INSERTED.found_item_id,
                        INSERTED.depot_id,
                        INSERTED.status,
                        INSERTED.created_at
                    VALUES (
                        @reportedBy,
                        @categoryId,
                        @transportType,
                        @routeId,
                        @locationId,
                        @depotId,
                        @startPoint,
                        @endPoint,
                        @locationDetails,
                        @description,
                        @colour,
                        @foundDate
                    );
                `);

            const foundItem = itemResult.recordset[0];

            // Save uploaded image paths
            for (const file of uploadedFiles) {
                const imagePath = `/uploads/${file.filename}`;

                await transaction.request()
                    .input("foundItemId", sql.Int, foundItem.found_item_id)
                    .input("imagePath", sql.NVarChar(500), imagePath)
                    .query(`
                        INSERT INTO dbo.ItemImages (
                            found_item_id,
                            image_path
                        )
                        VALUES (
                            @foundItemId,
                            @imagePath
                        );
                    `);
            }

            await transaction.commit();
            transactionStarted = false;

            return res.status(201).json({
                message: "Found-item report submitted successfully. It is awaiting depot confirmation.",
                foundItem,
                images: uploadedFiles.map(file => ({
                    imagePath: `/uploads/${file.filename}`
                }))
            });

        } catch (error) {
            console.error("Error creating found-item report:", error.message);

            if (transactionStarted) {
                try {
                    await transaction.rollback();
                } catch (rollbackError) {
                    console.error("Rollback failed:", rollbackError.message);
                }
            }

            // Remove uploaded files if database insertion fails
            for (const file of uploadedFiles) {
                try {
                    await fs.promises.unlink(file.path);
                } catch (fileError) {
                    console.error("Image cleanup failed:", fileError.message);
                }
            }

            return res.status(500).json({
                message: "Failed to submit found-item report."
            });
        }
    }
);


// POST confirm physical receipt and publish item
router.post(
    "/:id/confirm-receipt",
    authenticateToken,
    async (req, res) => {
        try {
            if (
                req.user.role !== "DepotStaff" ||
                !Number.isInteger(req.user.depotId)
            ) {
                return res.status(403).json({
                    message: "Depot staff access required."
                });
            }

            const foundItemId = Number(req.params.id);

            if (!Number.isInteger(foundItemId) || foundItemId <= 0) {
                return res.status(400).json({
                    message: "Invalid found-item ID."
                });
            }

            const pool = await connectDB();

            const result = await pool.request()
                .input("foundItemId", sql.Int, foundItemId)
                .input("depotId", sql.Int, req.user.depotId)
                .input("receivedBy", sql.Int, req.user.userId)
                .query(`
                    UPDATE dbo.FoundItems
                    SET
                        received_by = @receivedBy,
                        received_at = SYSDATETIME(),
                        status = 'Published',
                        updated_at = SYSDATETIME()
                    WHERE found_item_id = @foundItemId
                      AND status = 'PendingDepotReceipt'
                      AND depot_id = @depotId;

                    SELECT @@ROWCOUNT AS affectedRows;
                `);

            if (result.recordset[0].affectedRows === 0) {
                return res.status(409).json({
                    message: "Item is no longer pending or is assigned to another depot."
                });
            }

            return res.json({
                message: "Item receipt confirmed and published successfully.",
                foundItemId,
                depotId: req.user.depotId,
                receivedBy: req.user.userId
            });

        } catch (error) {
            console.error("Error confirming item receipt:", error.message);

            return res.status(500).json({
                message: "Failed to confirm item receipt."
            });
        }
    }
);


// POST confirm physical collection by the passenger
router.post(
    "/:id/confirm-collection",
    authenticateToken,
    async (req, res) => {
        let transaction;
        let transactionStarted = false;

        try {
            if (
                req.user.role !== "DepotStaff" ||
                !Number.isInteger(req.user.depotId)
            ) {
                return res.status(403).json({
                    message: "Depot staff access required."
                });
            }

            const foundItemId = Number(req.params.id);

            if (!Number.isInteger(foundItemId) || foundItemId <= 0) {
                return res.status(400).json({
                    message: "Invalid found-item ID."
                });
            }

            const pool = await connectDB();

            transaction = new sql.Transaction(pool);
            await transaction.begin();
            transactionStarted = true;

            // Retrieve the approved claimant and verify depot ownership
            const claimResult = await transaction.request()
                .input("foundItemId", sql.Int, foundItemId)
                .input("depotId", sql.Int, req.user.depotId)
                .query(`
                    SELECT
                        fi.found_item_id,
                        c.claimant_id
                    FROM dbo.FoundItems AS fi
                    INNER JOIN dbo.Claims AS c
                        ON c.found_item_id = fi.found_item_id
                    WHERE fi.found_item_id = @foundItemId
                      AND fi.depot_id = @depotId
                      AND fi.status = 'AwaitingCollection'
                      AND c.status = 'Approved';
                `);

            if (claimResult.recordset.length === 0) {
                await transaction.rollback();
                transactionStarted = false;

                return res.status(409).json({
                    message: "Item is not awaiting collection or has no approved claim at your depot."
                });
            }

            const claimantId = claimResult.recordset[0].claimant_id;

            // Update the found-item status
            const updateResult = await transaction.request()
                .input("foundItemId", sql.Int, foundItemId)
                .input("depotId", sql.Int, req.user.depotId)
                .query(`
                    UPDATE dbo.FoundItems
                    SET
                        status = 'Collected',
                        collected_at = SYSDATETIME(),
                        updated_at = SYSDATETIME()
                    WHERE found_item_id = @foundItemId
                      AND depot_id = @depotId
                      AND status = 'AwaitingCollection';

                    SELECT @@ROWCOUNT AS affectedRows;
                `);

            if (updateResult.recordset[0].affectedRows === 0) {
                throw new Error("Item collection update failed.");
            }

            // Create collection notification
            await transaction.request()
                .input("userId", sql.Int, claimantId)
                .input(
                    "message",
                    sql.NVarChar(500),
                    "Your claimed item has been collected successfully. Thank you for using the Lost & Found System."
                )
                .input("type", sql.NVarChar(60), "ItemUpdate")
                .query(`
                    INSERT INTO dbo.Notifications (
                        user_id,
                        message,
                        type
                    )
                    VALUES (
                        @userId,
                        @message,
                        @type
                    );
                `);

            await transaction.commit();
            transactionStarted = false;

            return res.json({
                message: "Item collection confirmed and passenger notified successfully.",
                foundItemId,
                status: "Collected",
                notifiedUserId: claimantId
            });

        } catch (error) {
            console.error("Confirm collection error:", error.message);

            if (transactionStarted) {
                try {
                    await transaction.rollback();
                } catch (rollbackError) {
                    console.error("Rollback failed:", rollbackError.message);
                }
            }

            return res.status(500).json({
                message: "Failed to confirm item collection."
            });
        }
    }
);


module.exports = router;
