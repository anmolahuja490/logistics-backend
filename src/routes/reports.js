const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [revenueRows] = await pool.query(
      "SELECT COALESCE(SUM(revenue), 0) AS total_revenue FROM deliveries WHERE company_id = ?",
      [companyId]
    );

    const [fuelRows] = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS total_fuel FROM fuel_logs WHERE company_id = ?",
      [companyId]
    );

    const [labourRows] = await pool.query(
      "SELECT COALESCE(SUM(total_amount), 0) AS total_labour FROM labour_logs WHERE company_id = ?",
      [companyId]
    );

    const [expenseRows] = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS total_expenses FROM expenses WHERE company_id = ?",
      [companyId]
    );

    const totalRevenue = Number(revenueRows[0].total_revenue);
    const totalFuel = Number(fuelRows[0].total_fuel);
    const totalLabour = Number(labourRows[0].total_labour);
    const totalExpenses = Number(expenseRows[0].total_expenses);

    const profit = totalRevenue - totalFuel - totalLabour - totalExpenses;

    res.json({
      total_revenue: totalRevenue,
      total_fuel: totalFuel,
      total_labour: totalLabour,
      total_expenses: totalExpenses,
      profit: profit
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;