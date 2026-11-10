
const express = require("express");
const router = express.Router();

const { sql, connectDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");
const { calculateMatchScore } = require("../utils/matching");

// GET matching suggestions for the authenticated passenger
router.get("/", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "Passenger") {
            return res.status(403).json({
                message: "Passenger access required."
            });
        }

        const pool = await connectDB();

        // Retrieve the passenger's open lost-item reports
        // Retrieve the authenticated passenger's open lost-item reports
        const lostResult = await pool.request()
            .input("userId", sql.Int, req.user.userId)
            .query(`
                SELECT
                    li.lost_item_id,
                    li.category_id,
                    c.category_name,
                    li.transport_type,
                    li.route_id,
                    tr.route_name,
                    tr.route_code,
                    li.location_id,
                    l.location_name,
                    li.start_point,
                    li.end_point,
                    li.location_details,
                    li.description,
                    li.colour,
                    li.lost_date
                FROM dbo.LostItems AS li
                INNER JOIN dbo.Categories AS c
                    ON li.category_id = c.category_id
                LEFT JOIN dbo.TransportRoutes AS tr
                    ON li.route_id = tr.route_id
                    AND li.transport_type = tr.transport_type
                LEFT JOIN dbo.Locations AS l
                    ON li.location_id = l.location_id
                WHERE li.user_id = @userId
                AND li.status = 'Open';
            `);

        // Retrieve published found items
       const foundResult = await pool.request().query(`
            SELECT
                fi.found_item_id,
                fi.category_id,
                c.category_name,
                fi.transport_type,
                fi.route_id,
                tr.route_name,
                tr.route_code,
                fi.location_id,
                l.location_name,
                fi.start_point,
                fi.end_point,
                fi.location_details,
                fi.description,
                fi.colour,
                fi.found_date,
                d.depot_name,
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
            LEFT JOIN dbo.TransportRoutes AS tr
                ON fi.route_id = tr.route_id
                AND fi.transport_type = tr.transport_type
            LEFT JOIN dbo.Locations AS l
                ON fi.location_id = l.location_id
            LEFT JOIN dbo.Depots AS d
                ON fi.depot_id = d.depot_id
            WHERE fi.status = 'Published';
        `);

        const matches = [];

        // Compare every lost report against published found items
        for (const lostItem of lostResult.recordset) {
            for (const foundItem of foundResult.recordset) {

                // Compare only matching transport types
               // Compare only matching transport types and categories
                if (
                    lostItem.transport_type !== foundItem.transport_type ||
                    lostItem.category_id !== foundItem.category_id
                ) {
                    continue;
                }

                const score = calculateMatchScore(lostItem, foundItem);

                if (score >= 50) {
                    let images = [];

                    try {
                        images = foundItem.images
                            ? JSON.parse(foundItem.images)
                            : [];
                    } catch (error) {
                        console.error("Error parsing matching item images:", error.message);
                    }

                   matches.push({
                        // Passenger's lost-item details
                        lostItemId: lostItem.lost_item_id,
                        lostItemDescription: lostItem.description,
                        lostCategoryId: lostItem.category_id,
                        lostCategoryName: lostItem.category_name,
                        lostTransportType: lostItem.transport_type,
                        lostRouteName: lostItem.route_name,
                        lostLocationName: lostItem.location_name,
                        lostColour: lostItem.colour,
                        lostDate: lostItem.lost_date,
                        lostStartPoint: lostItem.start_point,
                        lostEndPoint: lostItem.end_point,
                        lostLocationDetails: lostItem.location_details,

                        // Matching found-item details
                        foundItemId: foundItem.found_item_id,
                        description: foundItem.description,
                        categoryId: foundItem.category_id,
                        categoryName: foundItem.category_name,
                        transportType: foundItem.transport_type,
                        routeId: foundItem.route_id,
                        routeName: foundItem.route_name,
                        routeCode: foundItem.route_code,
                        locationId: foundItem.location_id,
                        locationName: foundItem.location_name,
                        colour: foundItem.colour,
                        foundDate: foundItem.found_date,
                        depotName: foundItem.depot_name,
                        startPoint: foundItem.start_point,
                        endPoint: foundItem.end_point,
                        locationDetails: foundItem.location_details,
                        images,

                        // Matching result
                        matchScore: score
                    });
                }
            }
        }

        // Display highest scoring matches first
        matches.sort((a, b) => b.matchScore - a.matchScore);

        return res.json({
            message: "Matching suggestions retrieved successfully.",
            totalMatches: matches.length,
            matches
        });

    } catch (error) {
        console.error("Error retrieving matches:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve matching suggestions."
        });
    }
});

module.exports = router;
