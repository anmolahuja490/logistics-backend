const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { driver_id, amount, liters, station_name } = req.body;
    const companyId = req.user.companyId;

    const [result] = await pool.query(
      "INSERT INTO fuel_logs (company_id, driver_id, amount, liters, station_name) VALUES (?, ?, ?, ?, ?)",
      [companyId, driver_id, amount, liters || null, station_name || null]
    );

    res.json({
      message: "Fuel log created successfully",
      fuel_log_id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [rows] = await pool.query(
      "SELECT * FROM fuel_logs WHERE company_id = ? ORDER BY id DESC",
      [companyId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* Upload fuel receipt */

router.post("/upload-receipt/:id", authMiddleware, upload.single("receipt"), async (req, res) => {
  try {
    const fuelId = req.params.id;
    const companyId = req.user.companyId;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const [result] = await pool.query(
      "UPDATE fuel_logs SET receipt_url = ? WHERE id = ? AND company_id = ?",
      [fileUrl, fuelId, companyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Fuel log not found" });
    }

    res.json({
      message: "Fuel receipt uploaded successfully",
      receipt_url: fileUrl
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router.get("/test-upload", (req, res) => {
  res.json({ message: "fuel upload route works" });
});

module.exports = router;