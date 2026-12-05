
const express = require("express");
const router = express.Router();
const fs = require("fs");

const { sql, connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");
const { upload, validateImageContent } = require("../config/upload");

// GET all lost-item reports

// GET lost-item reports belonging to the logged-in passenger
router.get("/", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "Passenger") {
            return res.status(403).json({
                message: "Only passengers can view their lost-item reports."
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input("userId", sql.Int, req.user.userId)
            .query(`
                SELECT
                    li.lost_item_id,
                    li.user_id,
                    u.full_name AS passenger_name,
                    li.category_id,
                    c.category_name,
                    li.transport_type,
                    li.route_id,
                    tr.route_name,
                    tr.route_code,
                    li.start_point,
                    li.end_point,
                    li.location_id,
                    l.location_name,
                    li.location_details,
                    li.description,
                    li.colour,
                    li.lost_date,
                    li.status,
                    li.created_at,
                    li.updated_at
                FROM dbo.LostItems AS li
                INNER JOIN dbo.Users AS u
                    ON li.user_id = u.user_id
                INNER JOIN dbo.Categories AS c
                    ON li.category_id = c.category_id
                LEFT JOIN dbo.TransportRoutes AS tr
                    ON li.route_id = tr.route_id
                    AND li.transport_type = tr.transport_type
                LEFT JOIN dbo.Locations AS l
                    ON li.location_id = l.location_id
                WHERE li.user_id = @userId
                ORDER BY li.created_at DESC;
            `);

        return res.json(result.recordset);

    } catch (error) {
        console.error("Error retrieving lost items:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve lost items."
        });
    }
});


// POST a new lost-item report with optional images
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
            if (req.user.role !== "Passenger") {
                return res.status(403).json({
                    message: "Only passengers can report lost items."
                });
            }

            const {
                categoryId,
                transportType,
                routeId,
                locationId,
                startPoint,
                endPoint,
                locationDetails,
                description,
                colour,
                lostDate
            } = req.body;

            const parsedCategoryId = Number(categoryId);
            const parsedRouteId = routeId ? Number(routeId) : null;
            const parsedLocationId = locationId ? Number(locationId) : null;

            const parsedStartPoint = startPoint?.trim() || null;
            const parsedEndPoint = endPoint?.trim() || null;
            const parsedLocationDetails = locationDetails?.trim() || null;

            if (
                !Number.isInteger(parsedCategoryId) ||
                !["Bus", "Train"].includes(transportType) ||
                typeof description !== "string" ||
                !description.trim() ||
                description.trim().length > 1000 ||
                typeof lostDate !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(lostDate) ||
                Number.isNaN(Date.parse(lostDate)) ||
                (colour && (
                    typeof colour !== "string" ||
                    colour.length > 50
                )) ||
                (routeId && !Number.isInteger(parsedRouteId)) ||
                (locationId && !Number.isInteger(parsedLocationId)) ||
                (startPoint !== undefined && (
                    typeof startPoint !== "string" ||
                    startPoint.trim().length > 150
                )) ||
                (endPoint !== undefined && (
                    typeof endPoint !== "string" ||
                    endPoint.trim().length > 150
                )) ||
                (locationDetails !== undefined && (
                    typeof locationDetails !== "string" ||
                    locationDetails.trim().length > 250
                ))
            ) {
                return res.status(400).json({
                    message: "Please provide valid lost-item details."
                });
            }

            const pool = await connectDB();

            const categoryResult = await pool.request()
                .input("categoryId", sql.Int, parsedCategoryId)
                .query(`
                    SELECT category_id
                    FROM dbo.Categories
                    WHERE category_id = @categoryId
                      AND is_active = 1
                `);

            if (categoryResult.recordset.length === 0) {
                return res.status(400).json({
                    message: "Selected category does not exist or is inactive."
                });
            }

            if (parsedRouteId !== null) {
                const routeResult = await pool.request()
                    .input("routeId", sql.Int, parsedRouteId)
                    .input("transportType", sql.NVarChar(10), transportType)
                    .query(`
                        SELECT route_id
                        FROM dbo.TransportRoutes
                        WHERE route_id = @routeId
                          AND transport_type = @transportType
                          AND is_active = 1
                    `);

                if (routeResult.recordset.length === 0) {
                    return res.status(400).json({
                        message: "Selected route is invalid for this transport type."
                    });
                }
            }

            if (parsedLocationId !== null) {
                const locationResult = await pool.request()
                    .input("locationId", sql.Int, parsedLocationId)
                    .query(`
                        SELECT location_id
                        FROM dbo.Locations
                        WHERE location_id = @locationId
                          AND is_active = 1
                    `);

                if (locationResult.recordset.length === 0) {
                    return res.status(400).json({
                        message: "Selected location does not exist or is inactive."
                    });
                }
            }

            transaction = new sql.Transaction(pool);
            await transaction.begin();
            transactionStarted = true;

            const itemResult = await transaction.request()
                .input("userId", sql.Int, req.user.userId)
                .input("categoryId", sql.Int, parsedCategoryId)
                .input("transportType", sql.NVarChar(10), transportType)
                .input("routeId", sql.Int, parsedRouteId)
                .input("locationId", sql.Int, parsedLocationId)
                .input("startPoint", sql.NVarChar(150), parsedStartPoint)
                .input("endPoint", sql.NVarChar(150), parsedEndPoint)
                .input("locationDetails", sql.NVarChar(250), parsedLocationDetails)
                .input("description", sql.NVarChar(1000), description.trim())
                .input("colour", sql.NVarChar(50), colour?.trim() || null)
                .input("lostDate", sql.Date, lostDate)
                .query(`
                    INSERT INTO dbo.LostItems (
                        user_id,
                        category_id,
                        transport_type,
                        route_id,
                        location_id,
                        start_point,
                        end_point,
                        location_details,
                        description,
                        colour,
                        lost_date
                    )
                    OUTPUT
                        INSERTED.lost_item_id,
                        INSERTED.status,
                        INSERTED.created_at
                    VALUES (
                        @userId,
                        @categoryId,
                        @transportType,
                        @routeId,
                        @locationId,
                        @startPoint,
                        @endPoint,
                        @locationDetails,
                        @description,
                        @colour,
                        @lostDate
                    );
                `);

            const lostItem = itemResult.recordset[0];

            for (const file of uploadedFiles) {
                const imagePath = `/uploads/${file.filename}`;

                await transaction.request()
                    .input("lostItemId", sql.Int, lostItem.lost_item_id)
                    .input("imagePath", sql.NVarChar(500), imagePath)
                    .query(`
                        INSERT INTO dbo.ItemImages (
                            lost_item_id,
                            image_path
                        )
                        VALUES (
                            @lostItemId,
                            @imagePath
                        );
                    `);
            }

            await transaction.commit();
            transactionStarted = false;

            return res.status(201).json({
                message: "Lost-item report submitted successfully.",
                lostItem,
                images: uploadedFiles.map(file => ({
                    imagePath: `/uploads/${file.filename}`
                }))
            });

        } catch (error) {
            console.error("Error creating lost-item report:", error.message);

            if (transactionStarted) {
                try {
                    await transaction.rollback();
                } catch (rollbackError) {
                    console.error("Rollback failed:", rollbackError.message);
                }
            }

            for (const file of uploadedFiles) {
                try {
                    await fs.promises.unlink(file.path);
                } catch (fileError) {
                    console.error("Image cleanup failed:", fileError.message);
                }
            }

            return res.status(500).json({
                message: "Failed to submit lost-item report."
            });
        }
    }
);

module.exports = router;
