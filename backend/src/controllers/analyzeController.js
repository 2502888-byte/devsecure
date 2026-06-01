// ============================================================
//  DevSecure — Analyze Controller
//  What this file does: receives the code from the user,
//  sends it to SecurityScanner, saves results to database,
//  and sends back the report
// ============================================================

const db = require("../database/db");
const SecurityScanner = require("../engine/SecurityScanner");

// ── ANALYZE CODE ─────────────────────────────────────────────
// This runs when user clicks "Scan" button on the frontend
const analyzeCode = (req, res) => {
  const { code, language, project_name } = req.body;
  const user_id = req.user.id; // comes from JWT token (logged in user)

  // ── STEP 1: Validate input ──────────────────────────────
  if (!code || code.trim() === "") {
    return res.status(400).json({ error: "No code provided. Please paste your code." });
  }
  if (!language) {
    return res.status(400).json({ error: "Please select a programming language." });
  }
  if (code.length > 50000) {
    return res.status(400).json({ error: "Code too large. Maximum 50,000 characters." });
  }

  // ── STEP 2: Run the Security Scanner ───────────────────
  const scanner = new SecurityScanner(code, language);
  const result = scanner.scan();

  // ── STEP 3: Save analysis to database ──────────────────
  const analysisStmt = db.prepare(`
    INSERT INTO analyses 
      (user_id, project_name, language, code_snippet, 
       score_total, score_security, score_syntax, score_complexity, score_standards)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const analysisResult = analysisStmt.run(
    user_id,
    project_name || "Untitled Project",
    language,
    code.substring(0, 500), // save only first 500 chars as preview
    result.score,           // total score
    result.score,           // security score (same for now)
    100,                    // syntax score placeholder
    100,                    // complexity score placeholder
    100                     // standards score placeholder
  );

  const analysis_id = analysisResult.lastInsertRowid;

  // ── STEP 4: Save each finding to database ──────────────
  const findingStmt = db.prepare(`
    INSERT INTO findings
      (analysis_id, module, severity, line_number, 
       code_snippet, message, suggestion, owasp_ref)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  result.findings.forEach((f) => {
    findingStmt.run(
      analysis_id,
      f.module,
      f.severity,
      f.line_number,
      f.code_snippet,
      f.message,
      f.suggestion,
      f.owasp_ref
    );
  });

  // ── STEP 5: Send the report back to frontend ───────────
  return res.status(200).json({
    message: "Analysis complete.",
    analysis_id,
    score: result.score,
    total_findings: result.findings.length,
    findings: result.findings,
    summary: buildSummary(result.findings),
  });
};

// ── GET HISTORY ───────────────────────────────────────────────
// Returns all past scans for the logged in user
const getHistory = (req, res) => {
  const user_id = req.user.id;

  const analyses = db
    .prepare(`
      SELECT id, project_name, language, score_total, analyzed_at
      FROM analyses
      WHERE user_id = ?
      ORDER BY analyzed_at DESC
      LIMIT 20
    `)
    .all(user_id);

  return res.status(200).json({ analyses });
};

// ── GET SINGLE REPORT ─────────────────────────────────────────
// Returns full details of one scan including all findings
const getReport = (req, res) => {
  const user_id = req.user.id;
  const analysis_id = req.params.id;

  // Make sure this analysis belongs to this user
  const analysis = db
    .prepare("SELECT * FROM analyses WHERE id = ? AND user_id = ?")
    .get(analysis_id, user_id);

  if (!analysis) {
    return res.status(404).json({ error: "Report not found." });
  }

  const findings = db
    .prepare("SELECT * FROM findings WHERE analysis_id = ?")
    .all(analysis_id);

  return res.status(200).json({ analysis, findings });
};

// ── HELPER: BUILD SUMMARY ─────────────────────────────────────
// Counts how many critical, high, medium, low findings there are
const buildSummary = (findings) => {
  const summary = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  findings.forEach((f) => {
    if (summary[f.severity] !== undefined) summary[f.severity]++;
  });
  return summary;
};

module.exports = { analyzeCode, getHistory, getReport };
