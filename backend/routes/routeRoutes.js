
const express = require("express");
const router = express.Router();
const { connectDB } = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(
            "SELECT * FROM dbo.TransportRoutes"
        );

        res.json(result.recordset);
    } catch (error) {
        console.error("Error retrieving routes:", error.message);

        res.status(500).json({
            message: "Failed to retrieve transport routes"
        });
    }
});

module.exports = router;
