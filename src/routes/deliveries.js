console.log("DELIVERIES ROUTE FILE LOADED");
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { driver_id, customer_name, address, revenue } = req.body;
    const companyId = req.user.companyId;

    const [result] = await pool.query(
      "INSERT INTO deliveries (company_id, driver_id, customer_name, address, revenue, status) VALUES (?, ?, ?, ?, ?, 'pending')",
      [companyId, driver_id || null, customer_name, address, revenue || 0]
    );

    res.json({
      message: "Delivery created successfully",
      delivery_id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [rows] = await pool.query(
      "SELECT * FROM deliveries WHERE company_id = ? ORDER BY id DESC",
      [companyId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/upload-proof/:id", authMiddleware, upload.single("proof"), async (req, res) => {
  try {
    const deliveryId = req.params.id;
    const companyId = req.user.companyId;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const [result] = await pool.query(
      "UPDATE deliveries SET proof_image_url = ? WHERE id = ? AND company_id = ?",
      [fileUrl, deliveryId, companyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Delivery not found" });
    }

    res.json({
      message: "Proof uploaded successfully",
      proof_image_url: fileUrl
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router.get("/test-proof", (req, res) => {
  res.json({ message: "deliveries upload-proof route file is loaded" });
});

module.exports = router;