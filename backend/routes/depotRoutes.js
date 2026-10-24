
const express = require("express");
const router = express.Router();
const { connectDB } = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(
            "SELECT * FROM dbo.Depots"
        );

        res.json(result.recordset);
    } catch (error) {
        console.error("Error retrieving depots:", error.message);

        res.status(500).json({
            message: "Failed to retrieve depots"
        });
    }
});

module.exports = router;
