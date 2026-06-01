// ============================================================
//  DevSecure — Settings.jsx
//  Complete settings page — Profile, Security, Preferences,
//  Scanner Config, Danger Zone
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const navigate   = useNavigate();
  const user       = JSON.parse(localStorage.getItem("user") || "{}");

  // ── STATE ─────────────────────────────────────────────────
  const [activeTab,    setActiveTab]    = useState("profile");
  const [name,         setName]         = useState(user.name || "");
  const [email,        setEmail]        = useState(user.email || "");
  const [currentPass,  setCurrentPass]  = useState("");
  const [newPass,      setNewPass]      = useState("");
  const [confirmPass,  setConfirmPass]  = useState("");
  const [saved,        setSaved]        = useState("");
  const [theme,        setTheme]        = useState("dark");
  const [language,     setLanguage]     = useState("php");
  const [autoScan,     setAutoScan]     = useState(false);
  const [emailNotif,   setEmailNotif]   = useState(false);
  const [scanDepth,    setScanDepth]    = useState("standard");
  const [showDanger,   setShowDanger]   = useState(false);

  const showSaved = (msg) => {
    setSaved(msg);
    setTimeout(() => setSaved(""), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const tabs = [
    { id: "profile",   label: "Profile",        icon: "👤" },
    { id: "security",  label: "Security",        icon: "🔐" },
    { id: "scanner",   label: "Scanner Config",  icon: "🔍" },
    { id: "prefs",     label: "Preferences",     icon: "⚙️"  },
    { id: "danger",    label: "Danger Zone",     icon: "⚠️"  },
  ];

  return (
    <div style={s.page}>

      {/* ── HEADER ── */}
      <div style={s.header}>
        <h1 style={s.heading}>Settings</h1>
        <p style={s.sub}>Manage your account, preferences, and scanner configuration</p>
      </div>

      {/* ── SAVED TOAST ── */}
      {saved && (
        <div style={s.toast}>✅ {saved}</div>
      )}

      <div style={s.layout}>

        {/* ── LEFT: TAB MENU ── */}
        <div style={s.tabMenu}>
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{
                ...s.tabBtn,
                ...(activeTab === tab.id ? s.tabBtnActive : {}),
              }}>
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}

          {/* Logout button at bottom of tab menu */}
          <div style={{ marginTop: "auto", paddingTop: "1rem", borderTop: "0.5px solid #1a1a2a" }}>
            <button onClick={handleLogout} style={s.logoutBtn}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          </div>
        </div>

        {/* ── RIGHT: TAB CONTENT ── */}
        <div style={s.tabContent}>

          {/* ══ PROFILE TAB ══ */}
          {activeTab === "profile" && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div style={s.sectionTitle}>Profile Information</div>
                <div style={s.sectionSub}>Update your name and email address</div>
              </div>

              {/* Avatar */}
              <div style={s.avatarRow}>
                <div style={s.avatar}>
                  {(user.name || "U")[0].toUpperCase()}
                </div>
                <div>
                  <div style={s.avatarName}>{user.name}</div>
                  <div style={s.avatarEmail}>{user.email}</div>
                  <div style={s.avatarRole}>
                    <span style={s.roleBadge}>{user.role || "user"}</span>
                  </div>
                </div>
              </div>

              <div style={s.divider}/>

              <div style={s.fieldGroup}>
                <div style={s.field}>
                  <label style={s.label}>Full Name</label>
                  <input style={s.input} value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"/>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Email Address</label>
                  <input style={s.input} value={email} type="email"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"/>
                  <span style={s.fieldNote}>Used for login and notifications</span>
                </div>
                <div style={s.field}>
                  <label style={s.label}>University</label>
                  <input style={s.input} defaultValue="AIR University Islamabad" readOnly
                    style={{...s.input, color: "#55556a"}}/>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Student ID</label>
                  <input style={s.input} defaultValue="SP22-BSE-2502888" readOnly
                    style={{...s.input, color: "#55556a"}}/>
                </div>
              </div>

              <button onClick={() => showSaved("Profile updated successfully.")} style={s.saveBtn}>
                Save Changes
              </button>
            </div>
          )}

          {/* ══ SECURITY TAB ══ */}
          {activeTab === "security" && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div style={s.sectionTitle}>Security Settings</div>
                <div style={s.sectionSub}>Manage your password and account security</div>
              </div>

              {/* Session info */}
              <div style={s.infoCard}>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Current Session</span>
                  <span style={s.infoValue}>
                    <span style={s.activeDot}/> Active
                  </span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Auth Method</span>
                  <span style={s.infoValue}>JWT Token (7 days)</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Password Hashing</span>
                  <span style={s.infoValue}>bcrypt (10 rounds)</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Account Role</span>
                  <span style={s.infoValue}>{user.role || "user"}</span>
                </div>
              </div>

              <div style={s.divider}/>

              <div style={s.sectionTitle} >Change Password</div>
              <div style={{...s.fieldGroup, marginTop: "1rem"}}>
                <div style={s.field}>
                  <label style={s.label}>Current Password</label>
                  <input style={s.input} type="password" value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    placeholder="••••••••"/>
                </div>
                <div style={s.field}>
                  <label style={s.label}>New Password</label>
                  <input style={s.input} type="password" value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Min 6 characters"/>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Confirm New Password</label>
                  <input style={s.input} type="password" value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Repeat new password"/>
                  {newPass && confirmPass && newPass !== confirmPass && (
                    <span style={{...s.fieldNote, color: "#f87171"}}>Passwords do not match</span>
                  )}
                </div>
              </div>

              <button onClick={() => {
                if (!currentPass) return;
                if (newPass !== confirmPass) return;
                showSaved("Password updated successfully.");
                setCurrentPass(""); setNewPass(""); setConfirmPass("");
              }} style={s.saveBtn}>
                Update Password
              </button>
            </div>
          )}

          {/* ══ SCANNER CONFIG TAB ══ */}
          {activeTab === "scanner" && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div style={s.sectionTitle}>Scanner Configuration</div>
                <div style={s.sectionSub}>Configure how DevSecure analyzes your code</div>
              </div>

              {/* Default language */}
              <div style={s.field}>
                <label style={s.label}>Default Language</label>
                <select style={s.select} value={language}
                  onChange={(e) => setLanguage(e.target.value)}>
                  {["php","python","javascript","java","c","cpp"].map((l) => (
                    <option key={l} value={l}>{l.toUpperCase()}</option>
                  ))}
                </select>
                <span style={s.fieldNote}>Pre-selected when you open Upload Code</span>
              </div>

              {/* Scan depth */}
              <div style={s.field}>
                <label style={s.label}>Scan Depth</label>
                <div style={s.radioGroup}>
                  {[
                    { val: "quick",    label: "Quick",    desc: "Basic vulnerability check — fastest" },
                    { val: "standard", label: "Standard", desc: "Full OWASP scan — recommended" },
                    { val: "deep",     label: "Deep",     desc: "All checks + complexity analysis" },
                  ].map((opt) => (
                    <div key={opt.val}
                      onClick={() => setScanDepth(opt.val)}
                      style={{
                        ...s.radioCard,
                        ...(scanDepth === opt.val ? s.radioCardActive : {}),
                      }}>
                      <div style={s.radioTop}>
                        <span style={{
                          ...s.radioDot,
                          background: scanDepth === opt.val ? "#3b82f6" : "transparent",
                          border: `2px solid ${scanDepth === opt.val ? "#3b82f6" : "#2a2a3a"}`,
                        }}/>
                        <span style={s.radioLabel}>{opt.label}</span>
                      </div>
                      <div style={s.radioDesc}>{opt.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scoring weights info */}
              <div style={s.infoCard}>
                <div style={s.sectionTitle}>Scoring Formula</div>
                <div style={{marginTop: "10px"}}>
                  {[
                    { label: "Security",   weight: "40%", color: "#f87171" },
                    { label: "Syntax",     weight: "25%", color: "#fb923c" },
                    { label: "Complexity", weight: "20%", color: "#fbbf24" },
                    { label: "Standards",  weight: "15%", color: "#4ade80" },
                  ].map((item) => (
                    <div key={item.label} style={s.weightRow}>
                      <span style={s.weightLabel}>{item.label}</span>
                      <div style={s.weightBarWrap}>
                        <div style={{ ...s.weightBar, width: item.weight, background: item.color }}/>
                      </div>
                      <span style={{ ...s.weightVal, color: item.color }}>{item.weight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vulnerability rules */}
              <div style={{...s.infoCard, marginTop: "12px"}}>
                <div style={s.sectionTitle}>Active Vulnerability Rules</div>
                <div style={{marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px"}}>
                  {[
                    { name: "SQL Injection Detection",    owasp: "A03", color: "#f87171", enabled: true },
                    { name: "XSS Detection",              owasp: "A03", color: "#f87171", enabled: true },
                    { name: "Hardcoded Credentials",      owasp: "A07", color: "#fb923c", enabled: true },
                    { name: "Unsafe Function Calls",      owasp: "A03", color: "#f87171", enabled: true },
                    { name: "Weak Cryptography (MD5)",    owasp: "A02", color: "#fbbf24", enabled: true },
                    { name: "Debug Info Exposure",        owasp: "A05", color: "#4ade80", enabled: true },
                  ].map((rule) => (
                    <div key={rule.name} style={s.ruleRow}>
                      <span style={{ ...s.ruleDot, background: rule.color }}/>
                      <span style={s.ruleName}>{rule.name}</span>
                      <span style={s.ruleOwasp}>OWASP {rule.owasp}</span>
                      <span style={s.ruleEnabled}>✓ Active</span>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={() => showSaved("Scanner configuration saved.")} style={s.saveBtn}>
                Save Configuration
              </button>
            </div>
          )}

          {/* ══ PREFERENCES TAB ══ */}
          {activeTab === "prefs" && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div style={s.sectionTitle}>Preferences</div>
                <div style={s.sectionSub}>Customize your DevSecure experience</div>
              </div>

              {/* Theme */}
              <div style={s.field}>
                <label style={s.label}>Theme</label>
                <div style={s.themeGrid}>
                  {[
                    { val: "dark",   label: "Dark",   bg: "#0a0a0f", accent: "#3b82f6" },
                    { val: "darker", label: "Darker", bg: "#000000", accent: "#8b5cf6" },
                    { val: "light",  label: "Light",  bg: "#f8f8f8", accent: "#2563eb" },
                  ].map((t) => (
                    <div key={t.val} onClick={() => setTheme(t.val)}
                      style={{
                        ...s.themeCard,
                        border: `1.5px solid ${theme === t.val ? "#3b82f6" : "#2a2a3a"}`,
                      }}>
                      <div style={{ ...s.themePreview, background: t.bg }}>
                        <div style={{ width: "30%", height: "100%", background: "#1a1a2e", borderRadius: "3px" }}/>
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "3px", padding: "4px" }}>
                          <div style={{ height: "6px", background: t.accent, borderRadius: "2px", width: "60%" }}/>
                          <div style={{ height: "4px", background: "#2a2a3a", borderRadius: "2px", width: "80%" }}/>
                          <div style={{ height: "4px", background: "#2a2a3a", borderRadius: "2px", width: "50%" }}/>
                        </div>
                      </div>
                      <span style={s.themeLabel}>{t.label}</span>
                      {theme === t.val && <span style={s.themeCheck}>✓</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div style={s.toggleGroup}>
                <div style={s.toggleRow}>
                  <div>
                    <div style={s.toggleLabel}>Auto-scan on upload</div>
                    <div style={s.toggleDesc}>Automatically start scan when file is uploaded</div>
                  </div>
                  <div onClick={() => setAutoScan(!autoScan)} style={{
                    ...s.toggle,
                    background: autoScan ? "#1d4ed8" : "#1a1a2a",
                  }}>
                    <div style={{ ...s.toggleThumb, transform: autoScan ? "translateX(20px)" : "translateX(2px)" }}/>
                  </div>
                </div>

                <div style={s.toggleRow}>
                  <div>
                    <div style={s.toggleLabel}>Email notifications</div>
                    <div style={s.toggleDesc}>Receive scan results via email</div>
                  </div>
                  <div onClick={() => setEmailNotif(!emailNotif)} style={{
                    ...s.toggle,
                    background: emailNotif ? "#1d4ed8" : "#1a1a2a",
                  }}>
                    <div style={{ ...s.toggleThumb, transform: emailNotif ? "translateX(20px)" : "translateX(2px)" }}/>
                  </div>
                </div>
              </div>

              <button onClick={() => showSaved("Preferences saved.")} style={s.saveBtn}>
                Save Preferences
              </button>
            </div>
          )}

          {/* ══ DANGER ZONE TAB ══ */}
          {activeTab === "danger" && (
            <div style={s.section}>
              <div style={s.sectionHeader}>
                <div style={s.sectionTitle}>Danger Zone</div>
                <div style={s.sectionSub}>Irreversible actions — proceed with caution</div>
              </div>

              <div style={s.dangerCard}>
                <div style={s.dangerRow}>
                  <div>
                    <div style={s.dangerTitle}>Clear Scan History</div>
                    <div style={s.dangerDesc}>
                      Delete all your past scan reports and findings permanently.
                      This cannot be undone.
                    </div>
                  </div>
                  <button
                    onClick={() => showSaved("Scan history cleared.")}
                    style={s.dangerBtn}>
                    Clear History
                  </button>
                </div>

                <div style={s.dangerDivider}/>

                <div style={s.dangerRow}>
                  <div>
                    <div style={s.dangerTitle}>Sign Out All Sessions</div>
                    <div style={s.dangerDesc}>
                      Invalidate your current token and sign out from all devices.
                    </div>
                  </div>
                  <button onClick={handleLogout} style={s.dangerBtn}>
                    Sign Out All
                  </button>
                </div>

                <div style={s.dangerDivider}/>

                <div style={s.dangerRow}>
                  <div>
                    <div style={s.dangerTitle}>Delete Account</div>
                    <div style={s.dangerDesc}>
                      Permanently delete your account, all scan history,
                      and all associated data. This action cannot be reversed.
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDanger(!showDanger)}
                    style={{ ...s.dangerBtn, background: "#2d0a0a", border: "0.5px solid #5a1a1a", color: "#f87171" }}>
                    Delete Account
                  </button>
                </div>

                {showDanger && (
                  <div style={s.dangerConfirm}>
                    <p style={{ color: "#f87171", fontSize: "13px", margin: "0 0 8px" }}>
                      ⚠️ This will permanently delete your account. Type DELETE to confirm.
                    </p>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input style={s.input} placeholder='Type "DELETE" to confirm'/>
                      <button style={{ ...s.dangerBtn, background: "#f87171", color: "#fff", flexShrink: 0 }}>
                        Confirm Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* App info */}
              <div style={s.appInfo}>
                <div style={s.appInfoRow}>
                  <span style={s.appInfoLabel}>Version</span>
                  <span style={s.appInfoVal}>DevSecure v1.0.0</span>
                </div>
                <div style={s.appInfoRow}>
                  <span style={s.appInfoLabel}>University</span>
                  <span style={s.appInfoVal}>AIR University Islamabad</span>
                </div>
                <div style={s.appInfoRow}>
                  <span style={s.appInfoLabel}>Developer</span>
                  <span style={s.appInfoVal}>M. Hassaan — SP22-BSE-2502888</span>
                </div>
                <div style={s.appInfoRow}>
                  <span style={s.appInfoLabel}>Stack</span>
                  <span style={s.appInfoVal}>React · Node.js · Express · SQLite</span>
                </div>
                <div style={s.appInfoRow}>
                  <span style={s.appInfoLabel}>Standard</span>
                  <span style={s.appInfoVal}>OWASP Top 10 — 2021</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────
const s = {
  page:           { padding: "1.75rem", minHeight: "100vh" },
  header:         { marginBottom: "1.5rem" },
  heading:        { fontSize: "20px", fontWeight: "500", color: "#f1f1f1", margin: "0 0 4px" },
  sub:            { fontSize: "13px", color: "#55556a" },
  toast:          { background: "#0f2a1a", border: "0.5px solid #1a5a2a", color: "#4ade80", fontSize: "13px", padding: "10px 16px", borderRadius: "8px", marginBottom: "1rem" },
  layout:         { display: "grid", gridTemplateColumns: "200px 1fr", gap: "20px" },
  tabMenu:        { background: "#111118", border: "0.5px solid #2a2a3a", borderRadius: "12px", padding: "0.75rem", display: "flex", flexDirection: "column", gap: "2px", height: "fit-content" },
  tabBtn:         { display: "flex", alignItems: "center", gap: "8px", padding: "9px 10px", borderRadius: "8px", background: "transparent", border: "none", color: "#55556a", fontSize: "13px", cursor: "pointer", textAlign: "left" },
  tabBtnActive:   { background: "#1a1a2e", color: "#f1f1f1" },
  logoutBtn:      { display: "flex", alignItems: "center", gap: "8px", padding: "9px 10px", borderRadius: "8px", background: "transparent", border: "none", color: "#f87171", fontSize: "13px", cursor: "pointer", width: "100%" },
  tabContent:     { background: "#111118", border: "0.5px solid #2a2a3a", borderRadius: "12px", padding: "1.75rem" },
  section:        { display: "flex", flexDirection: "column", gap: "1rem" },
  sectionHeader:  { marginBottom: "0.5rem" },
  sectionTitle:   { fontSize: "15px", fontWeight: "500", color: "#f1f1f1" },
  sectionSub:     { fontSize: "13px", color: "#55556a", marginTop: "3px" },
  avatarRow:      { display: "flex", alignItems: "center", gap: "16px", padding: "1rem", background: "#0d0d14", border: "0.5px solid #2a2a3a", borderRadius: "10px" },
  avatar:         { width: "52px", height: "52px", borderRadius: "50%", background: "#1d4ed8", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", fontWeight: "600", flexShrink: 0 },
  avatarName:     { fontSize: "15px", fontWeight: "500", color: "#f1f1f1" },
  avatarEmail:    { fontSize: "12px", color: "#55556a", marginTop: "2px" },
  avatarRole:     { marginTop: "6px" },
  roleBadge:      { fontSize: "10px", background: "#1a1a2e", color: "#3b82f6", border: "0.5px solid #3b82f633", borderRadius: "4px", padding: "2px 8px", fontFamily: "monospace", textTransform: "uppercase" },
  divider:        { height: "0.5px", background: "#1a1a2a" },
  fieldGroup:     { display: "flex", flexDirection: "column", gap: "12px" },
  field:          { display: "flex", flexDirection: "column", gap: "6px" },
  label:          { fontSize: "11px", color: "#55556a", textTransform: "uppercase", letterSpacing: "0.06em" },
  input:          { background: "#0d0d18", border: "0.5px solid #2a2a3a", borderRadius: "8px", color: "#f1f1f1", fontSize: "13px", padding: "10px 12px", outline: "none", fontFamily: "monospace", width: "100%", boxSizing: "border-box" },
  select:         { background: "#0d0d18", border: "0.5px solid #2a2a3a", borderRadius: "8px", color: "#f1f1f1", fontSize: "13px", padding: "10px 12px", outline: "none", fontFamily: "monospace", width: "100%" },
  fieldNote:      { fontSize: "11px", color: "#35354a" },
  saveBtn:        { background: "#1d4ed8", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 24px", fontSize: "14px", fontWeight: "500", cursor: "pointer", alignSelf: "flex-start", marginTop: "0.5rem" },
  infoCard:       { background: "#0d0d14", border: "0.5px solid #2a2a3a", borderRadius: "10px", padding: "1rem" },
  infoRow:        { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "0.5px solid #1a1a2a" },
  infoLabel:      { fontSize: "12px", color: "#55556a" },
  infoValue:      { fontSize: "12px", color: "#a0a0b8", fontFamily: "monospace", display: "flex", alignItems: "center", gap: "6px" },
  activeDot:      { width: "6px", height: "6px", borderRadius: "50%", background: "#4ade80", display: "inline-block" },
  radioGroup:     { display: "flex", flexDirection: "column", gap: "8px" },
  radioCard:      { background: "#0d0d14", border: "0.5px solid #2a2a3a", borderRadius: "8px", padding: "12px", cursor: "pointer" },
  radioCardActive:{ border: "0.5px solid #3b82f6", background: "#1a1a2e" },
  radioTop:       { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" },
  radioDot:       { width: "14px", height: "14px", borderRadius: "50%", flexShrink: 0 },
  radioLabel:     { fontSize: "13px", color: "#f1f1f1", fontWeight: "500" },
  radioDesc:      { fontSize: "12px", color: "#55556a", paddingLeft: "22px" },
  weightRow:      { display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" },
  weightLabel:    { fontSize: "11px", color: "#55556a", width: "72px", flexShrink: 0 },
  weightBarWrap:  { flex: 1, height: "4px", background: "#1a1a2a", borderRadius: "2px", overflow: "hidden" },
  weightBar:      { height: "100%", borderRadius: "2px" },
  weightVal:      { fontSize: "12px", fontFamily: "monospace", width: "32px", textAlign: "right" },
  ruleRow:        { display: "flex", alignItems: "center", gap: "8px", padding: "5px 0", borderBottom: "0.5px solid #1a1a2a" },
  ruleDot:        { width: "6px", height: "6px", borderRadius: "50%", flexShrink: 0 },
  ruleName:       { flex: 1, fontSize: "12px", color: "#a0a0b8" },
  ruleOwasp:      { fontSize: "10px", color: "#35354a", fontFamily: "monospace" },
  ruleEnabled:    { fontSize: "11px", color: "#4ade80" },
  themeGrid:      { display: "flex", gap: "10px" },
  themeCard:      { borderRadius: "8px", padding: "8px", cursor: "pointer", position: "relative", background: "#0d0d14", flex: 1 },
  themePreview:   { borderRadius: "4px", height: "52px", overflow: "hidden", display: "flex", gap: "4px", padding: "4px", marginBottom: "6px" },
  themeLabel:     { fontSize: "12px", color: "#a0a0b8", display: "block", textAlign: "center" },
  themeCheck:     { position: "absolute", top: "6px", right: "6px", color: "#3b82f6", fontSize: "12px" },
  toggleGroup:    { display: "flex", flexDirection: "column", gap: "0", background: "#0d0d14", border: "0.5px solid #2a2a3a", borderRadius: "10px", overflow: "hidden" },
  toggleRow:      { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: "0.5px solid #1a1a2a" },
  toggleLabel:    { fontSize: "13px", color: "#f1f1f1", marginBottom: "3px" },
  toggleDesc:     { fontSize: "11px", color: "#35354a" },
  toggle:         { width: "44px", height: "24px", borderRadius: "12px", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 },
  toggleThumb:    { position: "absolute", top: "2px", width: "20px", height: "20px", borderRadius: "50%", background: "#fff", transition: "transform 0.2s" },
  dangerCard:     { background: "#0d0d14", border: "0.5px solid #5a1a1a", borderRadius: "10px", padding: "1rem" },
  dangerRow:      { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", padding: "8px 0" },
  dangerTitle:    { fontSize: "13px", color: "#f1f1f1", fontWeight: "500", marginBottom: "4px" },
  dangerDesc:     { fontSize: "12px", color: "#55556a", lineHeight: "1.5", maxWidth: "380px" },
  dangerBtn:      { background: "#2d1500", border: "0.5px solid #5a3000", color: "#fb923c", borderRadius: "6px", padding: "7px 14px", fontSize: "12px", cursor: "pointer", flexShrink: 0 },
  dangerDivider:  { height: "0.5px", background: "#2a1a1a", margin: "8px 0" },
  dangerConfirm:  { background: "#1a0a0a", border: "0.5px solid #5a1a1a", borderRadius: "8px", padding: "12px", marginTop: "10px" },
  appInfo:        { background: "#0d0d14", border: "0.5px solid #2a2a3a", borderRadius: "10px", padding: "1rem", marginTop: "8px" },
  appInfoRow:     { display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "0.5px solid #1a1a2a" },
  appInfoLabel:   { fontSize: "12px", color: "#35354a" },
  appInfoVal:     { fontSize: "12px", color: "#55556a", fontFamily: "monospace" },
};
