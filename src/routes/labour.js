const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      worker_name,
      driver_id,
      days_worked,
      hours_worked,
      hourly_rate,
      notes
    } = req.body;

    const companyId = req.user.companyId;

    const days = Number(days_worked || 0);
    const hours = Number(hours_worked || 0);
    const rate = Number(hourly_rate || 0);

    const totalHours = (days * 10) + hours;
    const totalAmount = totalHours * rate;

    const [result] = await pool.query(
      `INSERT INTO labour_logs
       (company_id, worker_name, driver_id, days_worked, hours_worked, hourly_rate, total_hours, total_amount, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyId,
        worker_name,
        driver_id || null,
        days,
        hours,
        rate,
        totalHours,
        totalAmount,
        notes || null
      ]
    );

    res.json({
      message: "Labour log created successfully",
      labour_log_id: result.insertId,
      total_hours: totalHours,
      total_amount: totalAmount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [rows] = await pool.query(
      "SELECT * FROM labour_logs WHERE company_id = ? ORDER BY id DESC",
      [companyId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;