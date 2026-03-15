require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./db");

const authRoutes = require("./routes/auth");
const driversRoutes = require("./routes/drivers");
const deliveriesRoutes = require("./routes/deliveries");
const fuelRoutes = require("./routes/fuel");
const labourRoutes = require("./routes/labour");
const reportsRoutes = require("./routes/reports");
const expensesRoutes = require("./routes/expenses");

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "ngrok-skip-browser-warning"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS db_ok");
    res.json({
      success: true,
      message: "Backend running successfully",
      database: rows[0].db_ok === 1 ? "Connected" : "Not connected",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Backend running, but database connection failed",
      error: error.message,
    });
  }
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "API healthy",
  });
});

app.use("/auth", authRoutes);
app.use("/drivers", driversRoutes);
app.use("/deliveries", deliveriesRoutes);
app.use("/fuel", fuelRoutes);
app.use("/labour", labourRoutes);
app.use("/reports", reportsRoutes);
app.use("/expenses", expensesRoutes);

app.use((err, req, res, next) => {
  console.error("Global Error:", err);
  res.status(500).json({
    success: false,
    message: "Server error",
    error: err.message,
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});