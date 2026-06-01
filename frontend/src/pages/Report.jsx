import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getReport } from "../services/api";

const DEMO = {
  analysis: {
    project_name:"demo_app", language:"php", score_total:45,
    score_security:45, score_syntax:90, score_complexity:80, score_standards:75,
    analyzed_at: new Date().toISOString(),
  },
  findings: [
    { module:"security", severity:"critical", line_number:5, code_snippet:"eval($userInput);", message:"Dangerous function — allows arbitrary code execution.", suggestion:"Remove eval() entirely. Never pass user input to it.", owasp_ref:"OWASP A03:2021 - Injection" },
    { module:"security", severity:"high", line_number:2, code_snippet:"$result = mysqli_query($conn, 'SELECT * FROM users WHERE id=' . $id);", message:"SQL Injection — user input concatenated into query.", suggestion:"Use PDO prepared statements with parameterized queries.", owasp_ref:"OWASP A03:2021 - Injection" },
    { module:"security", severity:"high", line_number:3, code_snippet:"$password = 'abc123';", message:"Hardcoded credential in source code.", suggestion:"Store credentials in environment variables (.env).", owasp_ref:"OWASP A07:2021 - Identification Failures" },
    { module:"security", severity:"medium", line_number:4, code_snippet:"echo $_POST['username'];", message:"XSS — unescaped user input printed to page.", suggestion:"Wrap in htmlspecialchars($val, ENT_QUOTES, 'UTF-8').", owasp_ref:"OWASP A03:2021 - Cross Site Scripting" },
  ],
};

export default function Report() {
  const { id }                    = useParams();
  const [analysis, setAnalysis]   = useState(null);
  const [findings, setFindings]   = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [filter,   setFilter]     = useState("all");
  const [isDemo,   setIsDemo]     = useState(false);

  useEffect(() => {
    if (id === "demo") {
      setAnalysis(DEMO.analysis); setFindings(DEMO.findings);
      setIsDemo(true); setLoading(false); return;
    }
    getReport(id)
      .then((res) => { setAnalysis(res.data.analysis); setFindings(res.data.findings); })
      .catch(() => { setAnalysis(DEMO.analysis); setFindings(DEMO.findings); setIsDemo(true); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={s.center}>
      <div style={s.spinner}/>
      <p style={s.loadingTxt}>[ FETCHING REPORT... ]</p>
    </div>
  );

  const score      = Math.round(analysis.score_total);
  const scoreColor = score >= 80 ? "#34C759" : score >= 50 ? "#FFCC00" : "#FF3B30";
  const scoreLabel = score >= 80 ? "SECURE" : score >= 50 ? "WARNING" : "CRITICAL";

  const counts = { critical:0, high:0, medium:0, low:0 };
  findings.forEach((f) => { if (counts[f.severity]!==undefined) counts[f.severity]++; });

  const filtered = filter==="all" ? findings : findings.filter(f=>f.severity===filter);

  const radius=54, circ=2*Math.PI*radius;
  const dash = circ - (score/100)*circ;

  return (
    <div style={s.page}>

      {/* DEMO BANNER */}
      {isDemo && (
        <div style={s.demoBanner}>
          <span style={s.demoText}>◉ PREVIEW MODE — Sample report data</span>
          <Link to="/scan" style={s.demoBtn}>▶ RUN REAL SCAN</Link>
        </div>
      )}

      {/* HEADER */}
      <div style={s.header}>
        <div>
          <div style={s.pageTag}>// VULNERABILITY ASSESSMENT BLUEPRINT</div>
          <h1 style={s.heading}>Security Report</h1>
          <p style={s.sub}>
            {analysis.project_name} · {analysis.language?.toUpperCase()} ·{" "}
            <span style={{fontFamily:"monospace"}}>
              {new Date(analysis.analyzed_at).toLocaleString()}
            </span>
          </p>
        </div>
        <div style={s.completeBadge}>
          <span style={s.completeDot}/>
          ANALYSIS COMPLETE
        </div>
      </div>

      {/* TOP ROW */}
      <div style={s.topRow}>

        {/* Score gauge */}
        <div style={s.gaugeCard}>
          <div style={s.panelLabel}>RISK SCORE</div>
          <div style={s.gaugeWrap}>
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#1E262F" strokeWidth="10"/>
              <circle cx="70" cy="70" r={radius} fill="none"
                stroke={scoreColor} strokeWidth="10" strokeLinecap="round"
                strokeDasharray={circ} strokeDashoffset={dash}
                transform="rotate(-90 70 70)"
                style={{transition:"stroke-dashoffset 1s ease"}}
              />
              <text x="70" y="64" textAnchor="middle"
                fill={scoreColor} fontSize="28" fontWeight="700" fontFamily="monospace">
                {score}
              </text>
              <text x="70" y="82" textAnchor="middle"
                fill="#3D4F5C" fontSize="10" fontFamily="monospace">/100</text>
            </svg>
          </div>
          <div style={{...s.scoreLabel, color:scoreColor}}>{scoreLabel}</div>
          <div style={s.scoreSub}>
            {score>=80 ? "Code is secure" : score>=50 ? "Attention required" : "Immediate action needed"}
          </div>
        </div>

        {/* Summary cards */}
        <div style={s.summaryGrid}>
          {[
            {label:"CRITICAL", count:counts.critical, col:"#FF3B30", bg:"#1f0500", border:"#5c0a00"},
            {label:"HIGH",     count:counts.high,     col:"#FF6B35", bg:"#1f1000", border:"#5c2a00"},
            {label:"MEDIUM",   count:counts.medium,   col:"#FFCC00", bg:"#1f1a00", border:"#5c4a00"},
            {label:"LOW",      count:counts.low,      col:"#34C759", bg:"#001f0a", border:"#005c1a"},
          ].map((item) => (
            <button key={item.label}
              onClick={()=>setFilter(filter===item.label.toLowerCase()?"all":item.label.toLowerCase())}
              style={{
                ...s.summaryCard,
                background:item.bg,
                border:`1px solid ${filter===item.label.toLowerCase()?item.col:item.border}`,
                boxShadow: filter===item.label.toLowerCase()?`0 0 10px ${item.col}33`:"none",
              }}>
              <div style={{...s.summaryCount, color:item.col}}>{item.count}</div>
              <div style={s.summaryLabel}>{item.label}</div>
            </button>
          ))}
        </div>

        {/* Score breakdown */}
        <div style={s.breakCard}>
          <div style={s.panelLabel}>SCORE MATRIX</div>
          {[
            {label:"Security",   val:Math.round(analysis.score_security),   w:"40%", col:"#FF3B30"},
            {label:"Syntax",     val:Math.round(analysis.score_syntax),     w:"25%", col:"#FF6B35"},
            {label:"Complexity", val:Math.round(analysis.score_complexity), w:"20%", col:"#FFCC00"},
            {label:"Standards",  val:Math.round(analysis.score_standards),  w:"15%", col:"#34C759"},
          ].map((item) => (
            <div key={item.label} style={s.breakRow}>
              <span style={s.breakLabel}>{item.label}</span>
              <div style={s.breakBarWrap}>
                <div style={{...s.breakBarFill, width:`${item.val}%`, background:item.col}}/>
              </div>
              <span style={{...s.breakScore, color:item.col}}>{item.val}</span>
              <span style={s.breakWeight}>{item.w}</span>
            </div>
          ))}
        </div>

      </div>

      {/* FINDINGS */}
      <div style={s.findingsCard}>
        <div style={s.findingsHeader}>
          <div style={{display:"flex", alignItems:"center", gap:"10px"}}>
            <span style={s.findingsTitle}>▸ FINDINGS LOG</span>
            <span style={s.findingsCount}>{filtered.length} ISSUE{filtered.length!==1?"S":""}</span>
          </div>
          <div style={s.filterTabs}>
            {["all","critical","high","medium","low"].map((f) => (
              <button key={f} onClick={()=>setFilter(f)}
                style={{...s.filterTab, ...(filter===f?s.filterTabActive:{})}}>
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {filtered.length===0 ? (
          <div style={s.noFindings}>
            <span style={{fontSize:"28px"}}>✓</span>
            <p style={{color:"#34C759", fontFamily:"monospace", fontSize:"13px", marginTop:"8px"}}>
              NO {filter.toUpperCase()} ISSUES DETECTED
            </p>
          </div>
        ) : (
          <div style={{display:"flex", flexDirection:"column", gap:"6px"}}>
            {filtered.map((f,i) => <FindingCard key={i} finding={f}/>)}
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div style={s.actions}>
        <Link to="/scan"      style={s.actionBtn}>+ NEW SCAN</Link>
        <Link to="/dashboard" style={s.actionBtnSec}>← DASHBOARD</Link>
      </div>

    </div>
  );
}

function FindingCard({ finding }) {
  const [open, setOpen] = useState(false);
  const pal = {
    critical:{ col:"#FF3B30", bg:"#1f0500", border:"#5c0a00", cls:"finding-critical" },
    high:    { col:"#FF6B35", bg:"#1f1000", border:"#5c2a00", cls:"finding-high" },
    medium:  { col:"#FFCC00", bg:"#1f1a00", border:"#5c4a00", cls:"finding-medium" },
    low:     { col:"#34C759", bg:"#001f0a", border:"#005c1a", cls:"finding-low" },
  };
  const c = pal[finding.severity]||pal.low;

  return (
    <div onClick={()=>setOpen(!open)} className={c.cls}
      style={{ background:"#0F1419", border:`1px solid ${c.border}`, borderRadius:"6px", padding:"12px 14px", cursor:"pointer" }}>

      <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"12px"}}>
        <div style={{display:"flex", alignItems:"center", gap:"8px", flex:1, flexWrap:"wrap"}}>
          <span style={{ fontSize:"10px", padding:"2px 8px", borderRadius:"3px", fontWeight:"700",
            fontFamily:"monospace", letterSpacing:"0.08em", color:c.col, background:c.bg,
            border:`1px solid ${c.border}` }}>
            {finding.severity.toUpperCase()}
          </span>
          {finding.line_number && (
            <span style={{fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace",
              background:"#080B0E", padding:"2px 6px", borderRadius:"3px"}}>
              LINE {finding.line_number}
            </span>
          )}
          <span style={{fontSize:"13px", color:"#8A9BAD"}}>{finding.message}</span>
        </div>
        <div style={{display:"flex", alignItems:"center", gap:"8px", flexShrink:0}}>
          {finding.owasp_ref && (
            <span style={{fontSize:"10px", color:"#00A3FF", background:"#001a2e",
              border:"1px solid #003a5c", padding:"2px 6px", borderRadius:"3px", fontFamily:"monospace"}}>
              {finding.owasp_ref.split(" - ")[0]}
            </span>
          )}
          <span style={{fontSize:"10px", color:"#3D4F5C"}}>{open?"▲":"▼"}</span>
        </div>
      </div>

      {/* Code snippet */}
      {finding.code_snippet && (
        <div style={{display:"flex", alignItems:"center", gap:"10px", background:"#080B0E",
          border:"1px solid #1E262F", borderRadius:"4px", padding:"8px 10px", marginTop:"8px", overflow:"auto"}}>
          {finding.line_number && (
            <span style={{fontSize:"11px", color:"#3D4F5C", fontFamily:"monospace", flexShrink:0}}>
              {finding.line_number}
            </span>
          )}
          <span style={{fontSize:"12px", color:c.col, fontFamily:"'JetBrains Mono',monospace"}}>
            {finding.code_snippet}
          </span>
        </div>
      )}

      {/* Expanded suggestion */}
      {open && finding.suggestion && (
        <div style={{background:"#001a0a", border:"1px solid #003a1a", borderRadius:"4px",
          padding:"10px 12px", marginTop:"10px"}}>
          <div style={{fontSize:"10px", color:"#34C759", fontFamily:"monospace",
            letterSpacing:"0.08em", marginBottom:"4px"}}>▸ REMEDIATION</div>
          <div style={{fontSize:"13px", color:"#8A9BAD", lineHeight:"1.5"}}>{finding.suggestion}</div>
          {finding.owasp_ref && (
            <div style={{fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", marginTop:"6px"}}>
              REF: {finding.owasp_ref}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  page:         {padding:"1.75rem", minHeight:"100vh", background:"#0B0F12"},
  center:       {display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60vh", gap:"12px"},
  spinner:      {width:"28px", height:"28px", border:"2px solid #1E262F", borderTop:"2px solid #00A3FF", borderRadius:"50%", animation:"spin 0.8s linear infinite"},
  loadingTxt:   {color:"#3D4F5C", fontSize:"12px", fontFamily:"monospace"},
  demoBanner:   {background:"#001a2e", border:"1px solid #003a5c", borderRadius:"6px", padding:"10px 16px", marginBottom:"1.25rem", display:"flex", alignItems:"center", justifyContent:"space-between"},
  demoText:     {fontSize:"12px", color:"#00A3FF", fontFamily:"monospace"},
  demoBtn:      {background:"#00A3FF", color:"#000", borderRadius:"4px", padding:"5px 12px", fontSize:"11px", fontFamily:"monospace", fontWeight:"700", textDecoration:"none"},
  header:       {display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1.5rem"},
  pageTag:      {fontSize:"11px", color:"#00A3FF", fontFamily:"monospace", marginBottom:"4px", letterSpacing:"0.05em"},
  heading:      {fontSize:"22px", fontWeight:"600", color:"#E8EDF2"},
  sub:          {fontSize:"12px", color:"#3D4F5C", marginTop:"2px"},
  completeBadge:{display:"flex", alignItems:"center", gap:"6px", background:"#001a0a", border:"1px solid #005c1a", color:"#34C759", fontSize:"11px", fontFamily:"monospace", padding:"6px 14px", borderRadius:"4px", letterSpacing:"0.08em"},
  completeDot:  {width:"6px", height:"6px", borderRadius:"50%", background:"#34C759", display:"inline-block"},
  topRow:       {display:"grid", gridTemplateColumns:"180px 1fr 220px", gap:"14px", marginBottom:"1.5rem"},
  gaugeCard:    {background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"1.25rem", textAlign:"center"},
  panelLabel:   {fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:"10px"},
  gaugeWrap:    {display:"flex", justifyContent:"center", margin:"4px 0"},
  scoreLabel:   {fontSize:"14px", fontWeight:"700", fontFamily:"monospace", marginTop:"8px"},
  scoreSub:     {fontSize:"11px", color:"#3D4F5C", marginTop:"4px"},
  summaryGrid:  {display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px"},
  summaryCard:  {borderRadius:"6px", padding:"1rem", display:"flex", flexDirection:"column", alignItems:"center", cursor:"pointer", transition:"all 0.15s"},
  summaryCount: {fontSize:"30px", fontWeight:"700", fontFamily:"monospace"},
  summaryLabel: {fontSize:"10px", color:"#8A9BAD", marginTop:"4px", fontFamily:"monospace", letterSpacing:"0.08em"},
  breakCard:    {background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"1.25rem"},
  breakRow:     {display:"flex", alignItems:"center", gap:"8px", marginBottom:"10px"},
  breakLabel:   {fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", width:"70px", flexShrink:0},
  breakBarWrap: {flex:1, height:"4px", background:"#1E262F", borderRadius:"2px", overflow:"hidden"},
  breakBarFill: {height:"100%", borderRadius:"2px", transition:"width 1s ease"},
  breakScore:   {fontSize:"12px", fontFamily:"monospace", width:"28px", textAlign:"right"},
  breakWeight:  {fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", width:"28px", textAlign:"right"},
  findingsCard: {background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"1.25rem", marginBottom:"1.25rem"},
  findingsHeader:{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem", flexWrap:"wrap", gap:"10px"},
  findingsTitle:{fontSize:"11px", color:"#8A9BAD", fontFamily:"monospace", letterSpacing:"0.1em"},
  findingsCount:{fontSize:"11px", color:"#3D4F5C", fontFamily:"monospace"},
  filterTabs:   {display:"flex", gap:"4px", flexWrap:"wrap"},
  filterTab:    {background:"transparent", border:"1px solid #1E262F", borderRadius:"4px", color:"#3D4F5C", fontSize:"10px", fontFamily:"monospace", padding:"4px 10px", cursor:"pointer", letterSpacing:"0.06em"},
  filterTabActive:{background:"#001a2e", border:"1px solid #00A3FF", color:"#00A3FF"},
  noFindings:   {textAlign:"center", padding:"3rem", display:"flex", flexDirection:"column", alignItems:"center"},
  actions:      {display:"flex", gap:"10px"},
  actionBtn:    {background:"#00A3FF", color:"#000", borderRadius:"4px", padding:"10px 20px", fontSize:"12px", fontFamily:"monospace", fontWeight:"700", textDecoration:"none", letterSpacing:"0.08em"},
  actionBtnSec: {background:"transparent", color:"#3D4F5C", border:"1px solid #1E262F", borderRadius:"4px", padding:"10px 20px", fontSize:"12px", fontFamily:"monospace", textDecoration:"none"},
};
