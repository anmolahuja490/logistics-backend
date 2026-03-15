const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./routes/auth");

console.log("RUNNING MAIN APP FILE");

const app = express();  // ← MUST be before any app.use()

app.use(cors());
app.use(express.json());

app.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS db_ok");
    res.json({
      message: "Backend running successfully",
      database: rows[0].db_ok === 1 ? "Connected" : "Not connected",
    });
  } catch (error) {
    res.status(500).json({
      message: "Backend running, but database connection failed",
      error: error.message,
    });
  }
});

app.use("/auth", authRoutes);  // ← MUST come AFTER app is created

app.listen(3000, () => {
  console.log("Server running on port 3000");
});