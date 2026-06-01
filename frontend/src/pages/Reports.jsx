// ============================================================
//  DevSecure — Reports.jsx
//  Shows all past scans as a proper reports library
// ============================================================

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getHistory } from "../services/api";

export default function Reports() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    getHistory()
      .then((res) => setHistory(res.data.analyses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return "#4ade80";
    if (score >= 60) return "#fbbf24";
    return "#f87171";
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return "Good";
    if (score >= 60) return "Fair";
    return "Needs Improvement";
  };

  const filtered = history.filter((item) =>
    item.project_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={s.page}>

      {/* ── HEADER ── */}
      <div style={s.header}>
        <div>
          <h1 style={s.heading}>Reports</h1>
          <p style={s.sub}>All your past security analysis reports</p>
        </div>
        <Link to="/scan" style={s.newScanBtn}>+ New Scan</Link>
      </div>

      {/* ── SEARCH ── */}
      <div style={s.searchWrap}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="#55556a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }}>
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={s.searchInput}
        />
      </div>

      {/* ── CONTENT ── */}
      {loading ? (
        <div style={s.center}>
          <div style={s.spinner}/>
          <p style={s.loadingText}>Loading reports...</p>
        </div>
      ) : filtered.length === 0 && history.length === 0 ? (

        /* ── EMPTY STATE ── */
        <div style={s.emptyState}>
          <div style={s.emptyIcon}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
              stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <h2 style={s.emptyTitle}>No reports yet</h2>
          <p style={s.emptySub}>
            Run your first security scan to generate a report.<br/>
            DevSecure will analyze your code for OWASP vulnerabilities.
          </p>
          <div style={s.emptyActions}>
            <Link to="/scan" style={s.emptyBtn}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              Run First Scan
            </Link>
            <Link to="/report/demo" style={s.demoBtn}>
              👁️ Preview Demo Report
            </Link>
          </div>

          {/* Feature cards */}
          <div style={s.featureGrid}>
            {[
              { icon: "🔴", title: "SQL Injection",         desc: "OWASP A03:2021" },
              { icon: "🟠", title: "XSS Detection",         desc: "OWASP A03:2021" },
              { icon: "🟡", title: "Hardcoded Credentials", desc: "OWASP A07:2021" },
              { icon: "🟢", title: "Unsafe Functions",      desc: "OWASP A03:2021" },
            ].map((f) => (
              <div key={f.title} style={s.featureCard}>
                <span style={{ fontSize: "20px" }}>{f.icon}</span>
                <div style={s.featureTitle}>{f.title}</div>
                <div style={s.featureDesc}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

      ) : filtered.length === 0 ? (
        <div style={s.center}>
          <p style={s.loadingText}>No results for "{search}"</p>
        </div>
      ) : (

        /* ── REPORTS GRID ── */
        <div style={s.grid}>
          {/* Demo card always shown first */}
          <Link to="/report/demo" style={s.reportCard}>
            <div style={s.cardTop}>
              <div style={s.cardAccentLine}/>
              <div style={s.cardHeader}>
                <span style={s.langBadge}>php</span>
                <span style={s.demoPill}>DEMO</span>
              </div>
              <div style={s.cardProject}>demo_app</div>
              <div style={s.cardDate}>Sample report — click to preview</div>
            </div>
            <div style={s.cardBottom}>
              <div style={s.cardScoreRow}>
                <span style={s.cardScoreLabel}>Score</span>
                <span style={{ ...s.cardScore, color: "#fbbf24" }}>45</span>
              </div>
              <span style={{
                ...s.statusBadge,
                color: "#fbbf24",
                background: "#2d2500",
                border: "0.5px solid #5a4a00",
              }}>Fair</span>
            </div>
          </Link>

          {filtered.map((item) => {
            const sc    = Math.round(item.score_total);
            const color = getScoreColor(sc);
            const label = getScoreLabel(sc);
            return (
              <Link key={item.id} to={`/report/${item.id}`} style={s.reportCard}>
                <div style={s.cardTop}>
                  <div style={{ ...s.cardAccentLine, background: color }}/>
                  <div style={s.cardHeader}>
                    <span style={s.langBadge}>{item.language}</span>
                    <span style={s.cardDate}>
                      {new Date(item.analyzed_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={s.cardProject}>{item.project_name}</div>
                  <div style={s.cardMeta}>Analysis #{item.id}</div>
                </div>
                <div style={s.cardBottom}>
                  <div style={s.cardScoreRow}>
                    <span style={s.cardScoreLabel}>Score</span>
                    <span style={{ ...s.cardScore, color }}>{sc}</span>
                  </div>
                  <span style={{
                    ...s.statusBadge,
                    color,
                    background: sc >= 80 ? "#0a2d0a" : sc >= 60 ? "#2d2500" : "#2d0a0a",
                    border: `0.5px solid ${sc >= 80 ? "#1a5a1a" : sc >= 60 ? "#5a4a00" : "#5a1a1a"}`,
                  }}>{label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────
const s = {
  page:           { padding: "1.75rem", minHeight: "100vh" },
  header:         { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" },
  heading:        { fontSize: "20px", fontWeight: "500", color: "#f1f1f1", margin: "0 0 4px" },
  sub:            { fontSize: "13px", color: "#55556a" },
  newScanBtn:     { background: "#1d4ed8", color: "#fff", borderRadius: "8px", padding: "9px 18px", fontSize: "13px", textDecoration: "none", display: "inline-block" },
  searchWrap:     { position: "relative", marginBottom: "1.5rem" },
  searchInput:    { width: "100%", background: "#111118", border: "0.5px solid #2a2a3a", borderRadius: "8px", color: "#f1f1f1", fontSize: "13px", padding: "10px 12px 10px 36px", outline: "none", fontFamily: "monospace", boxSizing: "border-box" },
  center:         { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "40vh", gap: "12px" },
  spinner:        { width: "28px", height: "28px", border: "2px solid #2a2a3a", borderTop: "2px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  loadingText:    { color: "#55556a", fontSize: "13px" },
  emptyState:     { display: "flex", flexDirection: "column", alignItems: "center", padding: "3rem 1rem", gap: "12px" },
  emptyIcon:      { width: "72px", height: "72px", borderRadius: "50%", background: "#1a1a2e", border: "0.5px solid #3b82f633", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "8px" },
  emptyTitle:     { fontSize: "18px", fontWeight: "500", color: "#f1f1f1", margin: 0 },
  emptySub:       { fontSize: "13px", color: "#55556a", textAlign: "center", lineHeight: "1.6", maxWidth: "400px" },
  emptyActions:   { display: "flex", gap: "10px", marginTop: "8px" },
  emptyBtn:       { display: "flex", alignItems: "center", gap: "6px", background: "#1d4ed8", color: "#fff", borderRadius: "8px", padding: "10px 20px", fontSize: "13px", textDecoration: "none" },
  demoBtn:        { display: "flex", alignItems: "center", gap: "6px", background: "transparent", color: "#a0a0b8", border: "0.5px solid #2a2a3a", borderRadius: "8px", padding: "10px 20px", fontSize: "13px", textDecoration: "none" },
  featureGrid:    { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", marginTop: "1.5rem", width: "100%", maxWidth: "600px" },
  featureCard:    { background: "#111118", border: "0.5px solid #2a2a3a", borderRadius: "10px", padding: "1rem", textAlign: "center" },
  featureTitle:   { fontSize: "12px", color: "#a0a0b8", marginTop: "6px", fontWeight: "500" },
  featureDesc:    { fontSize: "10px", color: "#35354a", marginTop: "3px", fontFamily: "monospace" },
  grid:           { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "12px" },
  reportCard:     { background: "#111118", border: "0.5px solid #2a2a3a", borderRadius: "12px", overflow: "hidden", textDecoration: "none", display: "flex", flexDirection: "column", transition: "border-color 0.15s" },
  cardTop:        { padding: "1rem", flex: 1, position: "relative" },
  cardAccentLine: { position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, #3b82f6, #8b5cf6)" },
  cardHeader:     { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", marginTop: "6px" },
  langBadge:      { background: "#1a1a2e", color: "#3b82f6", border: "0.5px solid #3b82f633", borderRadius: "4px", padding: "2px 8px", fontSize: "11px", fontFamily: "monospace" },
  demoPill:       { background: "#2d2500", color: "#fbbf24", border: "0.5px solid #5a4a00", borderRadius: "4px", padding: "2px 6px", fontSize: "10px", fontFamily: "monospace" },
  cardProject:    { fontSize: "14px", fontWeight: "500", color: "#f1f1f1", marginBottom: "4px", fontFamily: "monospace" },
  cardDate:       { fontSize: "11px", color: "#35354a" },
  cardMeta:       { fontSize: "11px", color: "#35354a", fontFamily: "monospace" },
  cardBottom:     { padding: "10px 1rem", borderTop: "0.5px solid #1a1a2a", display: "flex", justifyContent: "space-between", alignItems: "center" },
  cardScoreRow:   { display: "flex", alignItems: "center", gap: "6px" },
  cardScoreLabel: { fontSize: "11px", color: "#35354a" },
  cardScore:      { fontSize: "20px", fontWeight: "600", fontFamily: "monospace" },
  statusBadge:    { fontSize: "10px", padding: "3px 8px", borderRadius: "99px", fontWeight: "500" },
};
