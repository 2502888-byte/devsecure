import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match."); return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters."); return;
    }
    setLoading(true);
    try {
      const res = await registerUser({ name, email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user",  JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>

        {/* Top accent line */}
        <div style={s.accentLine}/>

        {/* Logo */}
        <div style={s.logoRow}>
          <div style={s.logoIcon}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="#00A3FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div>
            <div style={s.logoName}>DEVSECURE</div>
            <div style={s.logoTag}>Static Code Analysis Platform</div>
          </div>
        </div>

        {/* Status */}
        <div style={s.statusPill}>
          <span style={s.statusDot} className="pulse"/>
          REGISTRATION OPEN
        </div>

        {/* Heading */}
        <div style={s.pageTag}>// CREATE OPERATOR ACCOUNT</div>
        <h1 style={s.heading}>Register</h1>
        <p style={s.sub}>
          Create your account to start scanning code for vulnerabilities.
        </p>

        {/* Error */}
        {error && (
          <div style={s.errorBox}>⚠ {error}</div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={s.field}>
            <label style={s.label}>FULL NAME</label>
            <input type="text" placeholder="M. Hassaan"
              value={name} onChange={(e) => setName(e.target.value)}
              required style={s.input}/>
          </div>

          <div style={s.field}>
            <label style={s.label}>EMAIL ADDRESS</label>
            <input type="email" placeholder="you@airuni.edu.pk"
              value={email} onChange={(e) => setEmail(e.target.value)}
              required style={s.input}/>
          </div>

          <div style={s.field}>
            <label style={s.label}>PASSWORD</label>
            <input type="password" placeholder="Min 6 characters"
              value={password} onChange={(e) => setPassword(e.target.value)}
              required style={s.input}/>
          </div>

          <div style={s.field}>
            <label style={s.label}>CONFIRM PASSWORD</label>
            <input type="password" placeholder="Repeat password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)}
              required style={{
                ...s.input,
                borderColor: confirm && password !== confirm ? "#FF3B30" : "#1E262F",
              }}/>
            {confirm && password !== confirm && (
              <span style={s.fieldError}>Passwords do not match</span>
            )}
          </div>

          <button type="submit" disabled={loading} style={{
            ...s.btn,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}>
            {loading ? "[ CREATING ACCOUNT... ]" : "▶ CREATE ACCOUNT"}
          </button>
        </form>

        {/* Divider */}
        <div style={s.divider}>
          <div style={s.dividerLine}/>
          <span style={s.dividerText}>OR</span>
          <div style={s.dividerLine}/>
        </div>

        {/* Footer */}
        <p style={s.footer}>
          Already have an account?{" "}
          <Link to="/" style={s.link}>Sign in →</Link>
        </p>

        <p style={s.version}>
          DEVSECURE v1.0.0 · AIR University · SP22-BSE-2502888
        </p>
      </div>
    </div>
  );
}

const s = {
  page:       { minHeight:"100vh", background:"#0B0F12", display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem", backgroundImage:"linear-gradient(rgba(0,163,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,163,255,0.03) 1px,transparent 1px)", backgroundSize:"40px 40px" },
  card:       { background:"#0F1419", border:"1px solid #1E262F", borderRadius:"8px", padding:"2.25rem", width:"100%", maxWidth:"400px", position:"relative", overflow:"hidden" },
  accentLine: { position:"absolute", top:0, left:0, right:0, height:"2px", background:"linear-gradient(90deg,#00A3FF,#34C759)" },
  logoRow:    { display:"flex", alignItems:"center", gap:"10px", marginBottom:"1.5rem" },
  logoIcon:   { width:"36px", height:"36px", borderRadius:"6px", background:"#001a2e", border:"1px solid #003a5c", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  logoName:   { fontSize:"14px", fontWeight:"700", color:"#E8EDF2", fontFamily:"monospace", letterSpacing:"0.08em" },
  logoTag:    { fontSize:"10px", color:"#3D4F5C" },
  statusPill: { display:"inline-flex", alignItems:"center", gap:"6px", fontSize:"10px", padding:"4px 10px", borderRadius:"3px", background:"#001a0a", border:"1px solid #005c1a", color:"#34C759", fontFamily:"monospace", letterSpacing:"0.08em", marginBottom:"1.25rem" },
  statusDot:  { width:"6px", height:"6px", borderRadius:"50%", background:"#34C759", display:"inline-block" },
  pageTag:    { fontSize:"10px", color:"#00A3FF", fontFamily:"monospace", letterSpacing:"0.05em", marginBottom:"4px" },
  heading:    { fontSize:"22px", fontWeight:"600", color:"#E8EDF2", margin:"0 0 4px" },
  sub:        { fontSize:"12px", color:"#3D4F5C", marginBottom:"1.5rem", lineHeight:"1.5" },
  errorBox:   { background:"#1f0500", border:"1px solid #FF3B30", borderRadius:"4px", color:"#FF3B30", fontSize:"12px", fontFamily:"monospace", padding:"10px 12px", marginBottom:"1rem" },
  field:      { marginBottom:"1rem" },
  label:      { fontSize:"10px", color:"#3D4F5C", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:"6px", display:"block" },
  input:      { width:"100%", background:"#080B0E", border:"1px solid #1E262F", borderRadius:"4px", color:"#E8EDF2", fontSize:"13px", padding:"10px 12px", outline:"none", fontFamily:"monospace", boxSizing:"border-box", transition:"border-color 0.15s" },
  fieldError: { fontSize:"11px", color:"#FF3B30", fontFamily:"monospace", marginTop:"4px", display:"block" },
  btn:        { width:"100%", padding:"11px", borderRadius:"4px", background:"#00A3FF", border:"none", color:"#000", fontSize:"12px", fontWeight:"700", fontFamily:"monospace", letterSpacing:"0.08em", marginTop:"0.5rem" },
  divider:    { display:"flex", alignItems:"center", gap:"10px", margin:"1.25rem 0" },
  dividerLine:{ flex:1, height:"1px", background:"#1E262F" },
  dividerText:{ fontSize:"10px", color:"#1E262F", fontFamily:"monospace" },
  footer:     { textAlign:"center", fontSize:"12px", color:"#3D4F5C" },
  link:       { color:"#00A3FF", textDecoration:"none", fontFamily:"monospace" },
  version:    { textAlign:"center", fontSize:"9px", color:"#1E262F", fontFamily:"monospace", marginTop:"1.25rem", letterSpacing:"0.06em" },
};
