// ============================================================
//  DevSecure — Dashboard.jsx (Cyber Operations Center)
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getHistory } from "../services/api";

export default function Dashboard() {
  const navigate  = useNavigate();
  const user      = JSON.parse(localStorage.getItem("user") || "{}");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory()
      .then((res) => setHistory(res.data.analyses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const scoreColor = (s) => s >= 80 ? "#34C759" : s >= 50 ? "#FFCC00" : "#FF3B30";
  const scoreLabel = (s) => s >= 80 ? "SECURE" : s >= 50 ? "WARNING" : "CRITICAL";
  const latestScore = history[0] ? Math.round(history[0].score_total) : null;

  return (
    <div style={s.page}>

      {/* ── TOP BAR ── */}
      <div style={s.topBar}>
        <div style={s.topLeft}>
          <span style={s.topLabel}>OPERATOR</span>
          <span style={s.topValue}>{user.name?.toUpperCase()}</span>
          <span style={s.topDivider}>|</span>
          <span style={s.topLabel}>SESSION</span>
          <span style={{...s.topValue, color:"#34C759"}}>ACTIVE</span>
        </div>
        <div style={s.topRight}>
          <span style={s.topLabel}>
            {new Date().toUTCString().toUpperCase()}
          </span>
          <button onClick={handleLogout} style={s.logoutBtn}>
            [ SIGN OUT ]
          </button>
        </div>
      </div>

      <div style={s.main}>

        {/* ── PAGE HEADER ── */}
        <div style={s.pageHeader}>
          <div>
            <div style={s.pageTag}>// OPERATIONS CENTER</div>
            <h1 style={s.heading}>Security Dashboard</h1>
          </div>
          <Link to="/scan" style={s.newScanBtn}>
            + INITIATE SCAN
          </Link>
        </div>

        {/* ── STATS ROW ── */}
        <div style={s.statsRow}>

          {/* Total scans */}
          <div style={s.statCard}>
            <div style={s.statLabel}>TOTAL SCANS</div>
            <div style={s.statValue}>{history.length}</div>
            <div style={s.statSub}>operations logged</div>
          </div>

          {/* Latest score — health bar */}
          <div style={{...s.statCard, gridColumn: "span 2"}}>
            <div style={s.statLabel}>LATEST THREAT SCORE</div>
            {latestScore !== null ? (
              <>
                <div style={s.scoreRow}>
                  <span style={{...s.bigScore, color: scoreColor(latestScore)}}>
                    {latestScore}
                  </span>
                  <span style={{...s.scoreBadge, color: scoreColor(latestScore), border: `1px solid ${scoreColor(latestScore)}`}}>
                    {scoreLabel(latestScore)}
                  </span>
                </div>
                {/* Health bar */}
                <div style={s.healthBarWrap}>
                  <div style={{
                    ...s.healthBarFill,
                    width: `${latestScore}%`,
                    background: latestScore >= 80
                      ? "linear-gradient(90deg, #1a5c2a, #34C759)"
                      : latestScore >= 50
                      ? "linear-gradient(90deg, #5c4a00, #FFCC00)"
                      : "linear-gradient(90deg, #5c0a00, #FF3B30)",
                  }}/>
                </div>
                <div style={s.healthLabels}>
                  <span>0</span><span>25</span><span>50</span>
                  <span>75</span><span>100</span>
                </div>
              </>
            ) : (
              <div style={s.noScore}>— NO DATA —</div>
            )}
          </div>

          {/* System health */}
          <div style={s.statCard}>
            <div style={s.statLabel}>SYSTEM HEALTH</div>
            <div style={s.healthRow}>
              <span style={s.pulseDot} className="pulse"/>
              <span style={{...s.statValue, fontSize:"18px", color:"#34C759"}}>
                100%
              </span>
            </div>
            <div style={s.statSub}>all systems operational</div>
            <div style={s.uptimeRow}>
              <span style={s.uptimeLabel}>UPTIME</span>
              <span style={s.uptimeVal}>99.9%</span>
            </div>
          </div>

          {/* Scan now */}
          <div style={s.statCard}>
            <div style={s.statLabel}>QUICK ACTION</div>
            <Link to="/scan" style={s.quickScanBtn}>
              ▶ RUN SCAN
            </Link>
            <Link to="/report/demo" style={s.demoBtn}>
              ◉ DEMO REPORT
            </Link>
          </div>

        </div>

        {/* ── TERMINAL LOG TABLE ── */}
        <div style={s.tableCard}>
          <div style={s.tableHeader}>
            <div style={s.tableTitle}>
              <span style={s.tableTitleAccent}>▸</span>
              SCAN LOG — RECENT OPERATIONS
            </div>
            <Link to="/reports" style={s.viewAllBtn}>
              VIEW ALL →
            </Link>
          </div>

          {loading ? (
            <div style={s.loadingRow}>
              <span style={s.loadingText}>[ LOADING SCAN RECORDS... ]</span>
            </div>
          ) : history.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>⬡</div>
              <div style={s.emptyTitle}>NO SCAN RECORDS FOUND</div>
              <div style={s.emptySub}>Initiate your first security scan to populate the log.</div>
              <Link to="/scan" style={s.newScanBtn}>+ INITIATE FIRST SCAN</Link>
            </div>
          ) : (
            <table style={s.table}>
              <thead>
                <tr style={s.tableHeadRow}>
                  {["#", "PROJECT", "LANGUAGE", "SCORE", "STATUS", "DATE", "REPORT"].map((h) => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((item, i) => {
                  const sc = Math.round(item.score_total);
                  const col = scoreColor(sc);
                  return (
                    <tr key={item.id} style={s.tr} className="table-row-hover">
                      <td style={{...s.td, color: "#3D4F5C"}}>
                        {String(i+1).padStart(2,"0")}
                      </td>
                      <td style={{...s.td, color: "#E8EDF2", fontFamily:"monospace"}}>
                        {item.project_name}
                      </td>
                      <td style={s.td}>
                        <span style={s.langTag}>{item.language.toUpperCase()}</span>
                      </td>
                      <td style={s.td}>
                        <span style={{...s.scoreCell, color: col}}>{sc}</span>
                      </td>
                      <td style={s.td}>
                        <span style={{
                          ...s.statusTag,
                          color: col,
                          border: `1px solid ${col}`,
                          background: sc >= 80 ? "#0a1f0f" : sc >= 50 ? "#1f1a00" : "#1f0500",
                        }}>
                          {scoreLabel(sc)}
                        </span>
                      </td>
                      <td style={{...s.td, fontFamily:"monospace", fontSize:"11px", color:"#3D4F5C"}}>
                        {new Date(item.analyzed_at).toLocaleDateString()}
                      </td>
                      <td style={s.td}>
                        <Link to={`/report/${item.id}`} style={s.viewLink}>
                          VIEW →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────
const s = {
  page:         { minHeight:"100vh", background:"#0B0F12" },
  topBar:       { background:"#080B0E", borderBottom:"1px solid #1E262F", padding:"8px 1.75rem", display:"flex", justifyContent:"space-between", alignItems:"center" },
  topLeft:      { display:"flex", alignItems:"center", gap:"10px" },
  topRight:     { display:"flex", alignItems:"center", gap:"12px" },
  topLabel:     { fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.1em" },
  topValue:     { fontSize:"11px", color:"#00A3FF", fontFamily:"monospace", fontWeight:"600" },
  topDivider:   { color:"#1E262F" },
  logoutBtn:    { background:"transparent", border:"1px solid #1E262F", color:"#3D4F5C", fontSize:"10px", fontFamily:"monospace", padding:"4px 10px", cursor:"pointer", letterSpacing:"0.08em" },
  main:         { padding:"1.75rem", maxWidth:"1200px", margin:"0 auto" },
  pageHeader:   { display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:"1.5rem" },
  pageTag:      { fontSize:"11px", color:"#00A3FF", fontFamily:"monospace", marginBottom:"4px", letterSpacing:"0.05em" },
  heading:      { fontSize:"22px", fontWeight:"600", color:"#E8EDF2", letterSpacing:"0.02em" },
  newScanBtn:   { background:"#00A3FF", color:"#000", border:"none", borderRadius:"4px", padding:"9px 18px", fontSize:"12px", fontWeight:"700", fontFamily:"monospace", cursor:"pointer", textDecoration:"none", letterSpacing:"0.08em" },
  statsRow:     { display:"grid", gridTemplateColumns:"1fr 2fr 1fr 1fr", gap:"12px", marginBottom:"1.5rem" },
  statCard:     { background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"1.25rem" },
  statLabel:    { fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:"10px" },
  statValue:    { fontSize:"28px", fontWeight:"700", color:"#E8EDF2", fontFamily:"monospace" },
  statSub:      { fontSize:"11px", color:"#3D4F5C", marginTop:"4px" },
  scoreRow:     { display:"flex", alignItems:"center", gap:"12px", marginBottom:"10px" },
  bigScore:     { fontSize:"36px", fontWeight:"700", fontFamily:"monospace" },
  scoreBadge:   { fontSize:"11px", fontFamily:"monospace", padding:"3px 8px", borderRadius:"3px", letterSpacing:"0.08em" },
  healthBarWrap:{ height:"8px", background:"#1E262F", borderRadius:"4px", overflow:"hidden", marginBottom:"6px" },
  healthBarFill:{ height:"100%", borderRadius:"4px", transition:"width 1s ease" },
  healthLabels: { display:"flex", justifyContent:"space-between", fontSize:"9px", color:"#3D4F5C", fontFamily:"monospace" },
  noScore:      { fontSize:"14px", color:"#3D4F5C", fontFamily:"monospace", marginTop:"8px" },
  healthRow:    { display:"flex", alignItems:"center", gap:"8px", margin:"8px 0" },
  pulseDot:     { width:"8px", height:"8px", borderRadius:"50%", background:"#34C759", display:"inline-block" },
  uptimeRow:    { display:"flex", justifyContent:"space-between", marginTop:"8px", paddingTop:"8px", borderTop:"1px solid #1E262F" },
  uptimeLabel:  { fontSize:"9px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.1em" },
  uptimeVal:    { fontSize:"11px", color:"#34C759", fontFamily:"monospace" },
  quickScanBtn: { display:"block", background:"#00A3FF", color:"#000", borderRadius:"4px", padding:"8px 12px", fontSize:"12px", fontWeight:"700", fontFamily:"monospace", textDecoration:"none", textAlign:"center", marginBottom:"8px", marginTop:"8px" },
  demoBtn:      { display:"block", background:"transparent", color:"#3D4F5C", border:"1px solid #1E262F", borderRadius:"4px", padding:"7px 12px", fontSize:"11px", fontFamily:"monospace", textDecoration:"none", textAlign:"center" },
  tableCard:    { background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", overflow:"hidden" },
  tableHeader:  { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"1rem 1.25rem", borderBottom:"1px solid #1E262F" },
  tableTitle:   { fontSize:"11px", color:"#8A9BAD", fontFamily:"monospace", letterSpacing:"0.1em", display:"flex", alignItems:"center", gap:"6px" },
  tableTitleAccent: { color:"#00A3FF" },
  viewAllBtn:   { fontSize:"11px", color:"#00A3FF", fontFamily:"monospace", textDecoration:"none" },
  loadingRow:   { padding:"3rem", textAlign:"center" },
  loadingText:  { fontSize:"12px", color:"#3D4F5C", fontFamily:"monospace" },
  emptyState:   { padding:"4rem 2rem", textAlign:"center", display:"flex", flexDirection:"column", alignItems:"center", gap:"12px" },
  emptyIcon:    { fontSize:"36px", color:"#1E262F" },
  emptyTitle:   { fontSize:"13px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.1em" },
  emptySub:     { fontSize:"12px", color:"#3D4F5C", maxWidth:"320px" },
  table:        { width:"100%", borderCollapse:"collapse" },
  tableHeadRow: { borderBottom:"1px solid #1E262F" },
  th:           { padding:"10px 16px", fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.12em", textAlign:"left", fontWeight:"600" },
  tr:           { borderBottom:"1px solid #0F1419", transition:"background 0.15s" },
  td:           { padding:"12px 16px", fontSize:"12px", color:"#8A9BAD" },
  langTag:      { background:"#0B0F12", color:"#00A3FF", border:"1px solid #1E262F", borderRadius:"3px", padding:"2px 6px", fontSize:"10px", fontFamily:"monospace" },
  scoreCell:    { fontSize:"16px", fontWeight:"700", fontFamily:"monospace" },
  statusTag:    { fontSize:"10px", fontFamily:"monospace", padding:"2px 8px", borderRadius:"3px", letterSpacing:"0.06em" },
  viewLink:     { color:"#00A3FF", textDecoration:"none", fontSize:"11px", fontFamily:"monospace" },
};
