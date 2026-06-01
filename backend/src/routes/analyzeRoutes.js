// ============================================================
//  DevSecure — Analyze Routes
//  What this file does: connects URLs (API endpoints) to the
//  correct function in analyzeController.js
//  Think of it as a MENU that says:
//  "if someone calls THIS url → run THIS function"
// ============================================================

const express = require("express");
const router = express.Router();
const { analyzeCode, getHistory, getReport } = require("../controllers/analyzeController");
const { protect } = require("../middleware/authMiddleware");

// All routes here require login (protect middleware checks JWT token)

// POST /api/analyze        → user sends code, gets back report
router.post("/", protect, analyzeCode);

// GET  /api/analyze/history → user gets list of their past scans
router.get("/history", protect, getHistory);

// GET  /api/analyze/report/5 → user gets full details of scan #5
router.get("/report/:id", protect, getReport);

module.exports = router;
