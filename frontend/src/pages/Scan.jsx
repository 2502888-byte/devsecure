import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeCode } from "../services/api";

const LANGUAGES = ["php","python","javascript","java","c","cpp"];

const SCAN_LINES = [
  "[ INIT ] Loading vulnerability ruleset...",
  "[ SCAN ] Parsing source tree...",
  "[ SCAN ] Checking OWASP A03 — Injection patterns...",
  "[ SCAN ] Checking OWASP A07 — Credential exposure...",
  "[ SCAN ] Checking OWASP A02 — Cryptographic failures...",
  "[ SCAN ] Analyzing complexity metrics...",
  "[ CALC ] Computing weighted security score...",
  "[ SAVE ] Writing findings to database...",
  "[ DONE ] Analysis complete. Generating report...",
];

export default function Scan() {
  const navigate = useNavigate();
  const [code,        setCode]        = useState("");
  const [language,    setLanguage]    = useState("php");
  const [projectName, setProjectName] = useState("");
  const [loading,     setLoading]     = useState(false);
  const [progress,    setProgress]    = useState(0);
  const [logLines,    setLogLines]    = useState([]);
  const [error,       setError]       = useState("");

  const handleScan = async () => {
    if (!code.trim())        { setError("No code provided."); return; }
    if (!projectName.trim()) { setError("Project name required."); return; }
    setError("");
    setLoading(true);
    setProgress(0);
    setLogLines([]);

    // Animate log lines while backend runs
    SCAN_LINES.forEach((line, i) => {
      setTimeout(() => {
        setLogLines((prev) => [...prev, line]);
        setProgress(Math.round(((i + 1) / SCAN_LINES.length) * 100));
      }, i * 350);
    });

    try {
      const res = await analyzeCode({ code, language, project_name: projectName });
      setTimeout(() => {
        navigate(`/report/${res.data.analysis_id}`);
      }, SCAN_LINES.length * 350 + 200);
    } catch (err) {
      setError(err.response?.data?.error || "Scan failed.");
      setLoading(false);
      setLogLines([]);
      setProgress(0);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCode(ev.target.result);
    reader.readAsText(file);
  };

  return (
    <div style={s.page}>

      {/* ── HEADER ── */}
      <div style={s.header}>
        <div>
          <div style={s.pageTag}>// CODE INTAKE DECK</div>
          <h1 style={s.heading}>Upload Code</h1>
          <p style={s.sub}>Submit source code for vulnerability analysis</p>
        </div>
        <button onClick={handleScan} disabled={loading} style={{
          ...s.scanBtn,
          opacity: loading ? 0.7 : 1,
          cursor: loading ? "not-allowed" : "pointer",
        }}>
          {loading ? "[ SCANNING... ]" : "▶ RUN SECURITY SCAN"}
        </button>
      </div>

      {error && <div style={s.errorBox}>⚠ {error}</div>}

      {/* ── SCAN PROGRESS OVERLAY ── */}
      {loading && (
        <div style={s.scanOverlay}>
          <div style={s.scanCard}>
            <div style={s.scanTitle}>[ DEVSCURE ANALYSIS ENGINE ]</div>
            <div style={s.progressBarWrap}>
              <div style={{...s.progressBarFill, width:`${progress}%`}}/>
            </div>
            <div style={s.progressPct}>{progress}% COMPLETE</div>
            <div style={s.logBox}>
              {logLines.map((line, i) => (
                <div key={i} style={{
                  ...s.logLine,
                  color: line.includes("DONE") ? "#34C759"
                       : line.includes("INIT") ? "#00A3FF"
                       : "#8A9BAD",
                }}>
                  {line}
                </div>
              ))}
              {logLines.length < SCAN_LINES.length && (
                <span style={s.cursor} className="blink">█</span>
              )}
            </div>
          </div>
        </div>
      )}

      <div style={s.grid}>

        {/* ── LEFT: TERMINAL EDITOR ── */}
        <div style={s.editorCard}>
          <div style={s.editorHeader}>
            {/* macOS dots */}
            <div style={s.dots}>
              <span style={{...s.dot, background:"#FF3B30"}}/>
              <span style={{...s.dot, background:"#FFCC00"}}/>
              <span style={{...s.dot, background:"#34C759"}}/>
            </div>
            <span style={s.fileName}>
              {projectName || "untitled"}.{language}
            </span>
            <div style={s.editorActions}>
              <label style={s.uploadBtn}>
                ⊕ UPLOAD FILE
                <input type="file"
                  accept=".php,.py,.js,.java,.c,.cpp"
                  onChange={handleFileUpload}
                  style={{display:"none"}}/>
              </label>
              <button onClick={() => setCode("")} style={s.clearBtn}>
                ✕ CLEAR
              </button>
            </div>
          </div>

          <div style={s.editorBody}>
            <div style={s.lineNumbers}>
              {(code||" ").split("\n").map((_,i) => (
                <div key={i} style={s.lineNum}>{i+1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={`// Paste your ${language} code here...\n// DevSecure scans for:\n// ▸ SQL Injection    (OWASP A03)\n// ▸ XSS              (OWASP A03)\n// ▸ Hardcoded Creds  (OWASP A07)\n// ▸ Unsafe Functions (OWASP A03)\n// ▸ Weak Crypto      (OWASP A02)\n// ▸ Debug Exposure   (OWASP A05)`}
              style={s.textarea}
              spellCheck={false}
            />
          </div>

          <div style={s.editorFooter}>
            <span style={s.footerStat}>
              LINES: {code.split("\n").length}
            </span>
            <span style={s.footerStat}>
              CHARS: {code.length}
            </span>
            <span style={{...s.footerStat, color:"#00A3FF"}}>
              {language.toUpperCase()}
            </span>
            <span style={{...s.footerStat, color:"#34C759"}}>
              ● READY
            </span>
          </div>
        </div>

        {/* ── RIGHT: CONTROL PANEL ── */}
        <div style={s.panel}>

          {/* Project name */}
          <div style={s.panelCard}>
            <div style={s.panelLabel}>▸ PROJECT IDENTIFIER</div>
            <input
              type="text"
              placeholder="e.g. MyProject"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              style={s.panelInput}
            />
          </div>

          {/* Language toggles */}
          <div style={s.panelCard}>
            <div style={s.panelLabel}>▸ TARGET LANGUAGE</div>
            <div style={s.langGrid}>
              {LANGUAGES.map((lang) => (
                <button key={lang} onClick={() => setLanguage(lang)}
                  style={{
                    ...s.langBtn,
                    ...(language === lang ? s.langBtnActive : {}),
                  }}>
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Scan coverage */}
          <div style={s.panelCard}>
            <div style={s.panelLabel}>▸ SCAN COVERAGE</div>
            {[
              { label:"SQL Injection",        owasp:"A03", col:"#FF3B30" },
              { label:"XSS",                  owasp:"A03", col:"#FF3B30" },
              { label:"Hardcoded Creds",      owasp:"A07", col:"#FF6B35" },
              { label:"Unsafe Functions",     owasp:"A03", col:"#FF3B30" },
              { label:"Weak Cryptography",    owasp:"A02", col:"#FFCC00" },
              { label:"Debug Exposure",       owasp:"A05", col:"#34C759" },
            ].map((item) => (
              <div key={item.label} style={s.ruleRow}>
                <span style={{...s.ruleDot, background:item.col}}/>
                <span style={s.ruleLabel}>{item.label}</span>
                <span style={s.ruleOwasp}>OWASP {item.owasp}</span>
              </div>
            ))}
          </div>

          {/* Score formula */}
          <div style={s.panelCard}>
            <div style={s.panelLabel}>▸ SCORING MATRIX</div>
            {[
              { label:"Security",   w:"40%", col:"#FF3B30" },
              { label:"Syntax",     w:"25%", col:"#FF6B35" },
              { label:"Complexity", w:"20%", col:"#FFCC00" },
              { label:"Standards",  w:"15%", col:"#34C759" },
            ].map((item) => (
              <div key={item.label} style={s.matrixRow}>
                <span style={s.matrixLabel}>{item.label}</span>
                <div style={s.matrixBarWrap}>
                  <div style={{
                    ...s.matrixBarFill,
                    width: item.w,
                    background: item.col,
                  }}/>
                </div>
                <span style={{...s.matrixPct, color:item.col}}>{item.w}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

const s = {
  page:         { padding:"1.75rem", minHeight:"100vh", background:"#0B0F12" },
  header:       { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1.25rem" },
  pageTag:      { fontSize:"11px", color:"#00A3FF", fontFamily:"monospace", marginBottom:"4px", letterSpacing:"0.05em" },
  heading:      { fontSize:"22px", fontWeight:"600", color:"#E8EDF2" },
  sub:          { fontSize:"12px", color:"#3D4F5C", marginTop:"2px" },
  scanBtn:      { background:"#00A3FF", color:"#000", border:"none", borderRadius:"4px", padding:"10px 20px", fontSize:"12px", fontWeight:"700", fontFamily:"monospace", letterSpacing:"0.08em" },
  errorBox:     { background:"#1f0500", border:"1px solid #FF3B30", borderRadius:"6px", color:"#FF3B30", fontSize:"12px", fontFamily:"monospace", padding:"10px 14px", marginBottom:"1rem" },
  scanOverlay:  { position:"fixed", inset:0, background:"rgba(11,15,18,0.92)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center" },
  scanCard:     { background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"2rem", width:"480px", maxWidth:"90vw" },
  scanTitle:    { fontSize:"12px", color:"#00A3FF", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:"1.5rem", textAlign:"center" },
  progressBarWrap:{ height:"4px", background:"#1E262F", borderRadius:"2px", overflow:"hidden", marginBottom:"8px" },
  progressBarFill:{ height:"100%", background:"linear-gradient(90deg,#00A3FF,#34C759)", borderRadius:"2px", transition:"width 0.3s ease" },
  progressPct:  { fontSize:"11px", color:"#3D4F5C", fontFamily:"monospace", textAlign:"right", marginBottom:"1rem" },
  logBox:       { background:"#080B0E", border:"1px solid #1E262F", borderRadius:"4px", padding:"12px", maxHeight:"200px", overflow:"hidden", display:"flex", flexDirection:"column", gap:"4px" },
  logLine:      { fontSize:"11px", fontFamily:"monospace", lineHeight:"1.5" },
  cursor:       { fontSize:"12px", color:"#00A3FF", fontFamily:"monospace" },
  grid:         { display:"grid", gridTemplateColumns:"1fr 260px", gap:"16px" },
  editorCard:   { background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", overflow:"hidden", display:"flex", flexDirection:"column" },
  editorHeader: { background:"#080B0E", borderBottom:"1px solid #1E262F", padding:"10px 14px", display:"flex", alignItems:"center", gap:"10px" },
  dots:         { display:"flex", gap:"6px" },
  dot:          { width:"11px", height:"11px", borderRadius:"50%", display:"inline-block" },
  fileName:     { flex:1, fontSize:"11px", color:"#3D4F5C", fontFamily:"monospace" },
  editorActions:{ display:"flex", gap:"8px" },
  uploadBtn:    { fontSize:"11px", color:"#00A3FF", background:"#0B0F12", border:"1px solid #1E262F", borderRadius:"4px", padding:"4px 10px", cursor:"pointer", fontFamily:"monospace" },
  clearBtn:     { fontSize:"11px", color:"#3D4F5C", background:"transparent", border:"1px solid #1E262F", borderRadius:"4px", padding:"4px 10px", cursor:"pointer", fontFamily:"monospace" },
  editorBody:   { display:"flex", flex:1, minHeight:"420px" },
  lineNumbers:  { background:"#080B0E", borderRight:"1px solid #1E262F", padding:"14px 10px", minWidth:"40px", textAlign:"right", userSelect:"none" },
  lineNum:      { fontSize:"11px", color:"#1E262F", lineHeight:"1.65", fontFamily:"monospace" },
  textarea:     { flex:1, background:"transparent", border:"none", color:"#E8EDF2", fontSize:"13px", fontFamily:"'JetBrains Mono','Fira Code',monospace", padding:"14px", resize:"none", outline:"none", lineHeight:"1.65" },
  editorFooter: { background:"#080B0E", borderTop:"1px solid #1E262F", padding:"6px 14px", display:"flex", gap:"16px" },
  footerStat:   { fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.06em" },
  panel:        { display:"flex", flexDirection:"column", gap:"10px" },
  panelCard:    { background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"1rem" },
  panelLabel:   { fontSize:"10px", color:"#00A3FF", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:"10px" },
  panelInput:   { width:"100%", background:"#080B0E", border:"1px solid #1E262F", borderRadius:"4px", color:"#E8EDF2", fontSize:"12px", padding:"8px 10px", outline:"none", fontFamily:"monospace", boxSizing:"border-box" },
  langGrid:     { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"6px" },
  langBtn:      { background:"#080B0E", border:"1px solid #1E262F", borderRadius:"4px", color:"#3D4F5C", fontSize:"11px", padding:"7px", cursor:"pointer", fontFamily:"monospace", textAlign:"center", transition:"all 0.15s" },
  langBtnActive:{ background:"#001a2e", border:"1px solid #00A3FF", color:"#00A3FF", boxShadow:"0 0 8px rgba(0,163,255,0.25)" },
  ruleRow:      { display:"flex", alignItems:"center", gap:"8px", padding:"5px 0", borderBottom:"1px solid #1E262F" },
  ruleDot:      { width:"5px", height:"5px", borderRadius:"50%", flexShrink:0 },
  ruleLabel:    { flex:1, fontSize:"11px", color:"#8A9BAD" },
  ruleOwasp:    { fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace" },
  matrixRow:    { display:"flex", alignItems:"center", gap:"8px", marginBottom:"8px" },
  matrixLabel:  { fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", width:"70px", flexShrink:0 },
  matrixBarWrap:{ flex:1, height:"3px", background:"#1E262F", borderRadius:"2px", overflow:"hidden" },
  matrixBarFill:{ height:"100%", borderRadius:"2px" },
  matrixPct:    { fontSize:"10px", fontFamily:"monospace", width:"30px", textAlign:"right" },
};
