
const express = require("express");
const router = express.Router();
const { connectDB } = require("../config/db");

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
                fi.updated_at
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

        res.json(result.recordset);
    } catch (error) {
        console.error("Error retrieving found items:", error.message);

        res.status(500).json({
            message: "Failed to retrieve found items"
        });
    }
});

module.exports = router;
