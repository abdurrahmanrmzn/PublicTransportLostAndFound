
const express = require("express");
const router = express.Router();
const { connectDB } = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(
            "SELECT * FROM dbo.Categories"
        );

        res.json(result.recordset);
    } catch (error) {
        console.error("Error retrieving categories:", error.message);

        res.status(500).json({
            message: "Failed to retrieve categories"
        });
    }
});

module.exports = router;
