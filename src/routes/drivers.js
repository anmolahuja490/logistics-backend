const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, phone, vehicle_number } = req.body;
    const companyId = req.user.companyId;

    const [result] = await pool.query(
      "INSERT INTO drivers (company_id, name, phone, vehicle_number) VALUES (?, ?, ?, ?)",
      [companyId, name, phone, vehicle_number]
    );

    res.json({
      message: "Driver created successfully",
      driver_id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [rows] = await pool.query(
      "SELECT * FROM drivers WHERE company_id = ?",
      [companyId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;