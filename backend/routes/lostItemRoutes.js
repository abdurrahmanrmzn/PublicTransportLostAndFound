
const express = require("express");
const router = express.Router();
const { connectDB } = require("../config/db");

// GET all lost-item reports
router.get("/", async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(`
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
                li.location_id,
                l.location_name,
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
            ORDER BY li.created_at DESC;
        `);

        res.json(result.recordset);
    } catch (error) {
        console.error("Error retrieving lost items:", error.message);

        res.status(500).json({
            message: "Failed to retrieve lost items"
        });
    }
});

module.exports = router;
