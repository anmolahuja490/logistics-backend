const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db");

const router = express.Router();

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Auth route working"
  });
});

router.post("/register-company", async (req, res) => {
  try {
    const { company_name, name, email, password } = req.body;

    if (!company_name || !name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "company_name, name, email, and password are required",
      });
    }

    const [existingUsers] = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        error: "Email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [companyResult] = await pool.query(
      "INSERT INTO companies (name) VALUES (?)",
      [company_name]
    );

    const companyId = companyResult.insertId;

    await pool.query(
      "INSERT INTO users (company_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
      [companyId, name, email, passwordHash]
    );

    res.status(201).json({
      success: true,
      message: "Company registered successfully",
      company_id: companyId,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password"
      });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        companyId: user.company_id,
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        company_id: user.company_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;