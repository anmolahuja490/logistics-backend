const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { driver_id, category, amount, description } = req.body;
    const companyId = req.user.companyId;

    const [result] = await pool.query(
      "INSERT INTO expenses (company_id, driver_id, category, amount, description) VALUES (?, ?, ?, ?, ?)",
      [companyId, driver_id || null, category, amount, description || null]
    );

    res.json({
      message: "Expense created successfully",
      expense_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [rows] = await pool.query(
      "SELECT * FROM expenses WHERE company_id = ? ORDER BY id DESC",
      [companyId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/upload-receipt/:id", authMiddleware, upload.single("receipt"), async (req, res) => {
  try {
    const expenseId = req.params.id;
    const companyId = req.user.companyId;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const [result] = await pool.query(
      "UPDATE expenses SET receipt_url = ? WHERE id = ? AND company_id = ?",
      [fileUrl, expenseId, companyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.json({
      message: "Receipt uploaded successfully",
      receipt_url: fileUrl
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;