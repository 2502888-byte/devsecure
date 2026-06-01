// ============================================================
//  DevSecure — Score Calculator
//  What this file does: takes all the findings and calculates
//  a final score out of 100 using a weighted formula
//
//  FORMULA (from your SRS document):
//  Security    = 40%
//  Syntax      = 25%
//  Complexity  = 20%
//  Standards   = 15%
//  ─────────────────
//  Total       = 100
// ============================================================

class ScoreCalculator {
  constructor(findings) {
    this.findings = findings;
  }

  // ── MAIN CALCULATE FUNCTION ───────────────────────────────
  calculate() {
    const securityScore  = this.sectionScore("security");
    const syntaxScore    = this.sectionScore("syntax");
    const complexityScore = 100; // placeholder — no complexity engine yet
    const standardsScore = this.sectionScore("optimization");

    // Weighted formula from SRS
    const total =
      securityScore  * 0.40 +
      syntaxScore    * 0.25 +
      complexityScore * 0.20 +
      standardsScore * 0.15;

    return {
      total:      Math.round(total),
      security:   Math.round(securityScore),
      syntax:     Math.round(syntaxScore),
      complexity: Math.round(complexityScore),
      standards:  Math.round(standardsScore),
      label:      this.getLabel(total),
      color:      this.getColor(total),
    };
  }

  // ── SECTION SCORE ─────────────────────────────────────────
  // Start at 100, subtract points for each finding in that module
  sectionScore(module) {
    const deductions = {
      critical: 25,
      high:     15,
      medium:    8,
      low:       3,
      info:      0,
    };

    let score = 100;

    this.findings
      .filter((f) => f.module === module)
      .forEach((f) => {
        score -= deductions[f.severity] || 0;
      });

    return Math.max(0, score); // never go below 0
  }

  // ── LABEL ─────────────────────────────────────────────────
  // Converts number score to a human readable label
  getLabel(score) {
    if (score >= 80) return "Good";
    if (score >= 60) return "Fair";
    return "Needs Improvement";
  }

  // ── COLOR ─────────────────────────────────────────────────
  // For the frontend to show the right color badge
  getColor(score) {
    if (score >= 80) return "green";
    if (score >= 60) return "amber";
    return "red";
  }
}

module.exports = ScoreCalculator;
