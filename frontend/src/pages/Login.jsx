// ============================================================
//  DevSecure — Login.jsx
//  What this file does: shows the login form, handles login,
//  saves the token, redirects to dashboard on success
// ============================================================

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  // ── STATE ─────────────────────────────────────────────────
  // These are like variables that update the screen when changed
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  // ── HANDLE SUBMIT ─────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginUser({ email, password });
      // Save token and user info in browser storage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user",  JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── RENDER ────────────────────────────────────────────────
  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* Top accent line */}
        <div style={styles.accentLine} />

        {/* Logo */}
        <div style={styles.logoRow}>
          <div style={styles.logoBox}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div>
            <div style={styles.logoName}>DevSecure</div>
            <div style={styles.logoTag}>Static Code Analysis Platform</div>
          </div>
        </div>

        {/* Status pill */}
        <div style={styles.statusPill}>
          <span style={styles.statusDot} />
          All systems operational
        </div>

        {/* Heading */}
        <h1 style={styles.heading}>Sign in</h1>
        <p style={styles.sub}>
          Access your security dashboard and scan your code for OWASP vulnerabilities.
        </p>

        {/* Error message */}
        {error && <div style={styles.errorBox}>{error}</div>}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={styles.input}
            />
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Signing in..." : "Sign in to dashboard →"}
          </button>
        </form>

        {/* Divider */}
        <div style={styles.divider}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>or</span>
          <div style={styles.dividerLine} />
        </div>

        {/* Footer */}
        <p style={styles.footer}>
          No account?{" "}
          <Link to="/register" style={styles.link}>Create one free</Link>
        </p>

        {/* Version */}
        <p style={styles.version}>v1.0.0 · AIR University · 2026</p>
      </div>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    background: "#0a0a0f",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem",
  },
  card: {
    background: "#111118",
    border: "0.5px solid #2a2a3a",
    borderRadius: "16px",
    padding: "2.25rem",
    width: "100%",
    maxWidth: "400px",
    position: "relative",
    overflow: "hidden",
  },
  accentLine: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    height: "2px",
    background: "linear-gradient(90deg, #3b82f6, #8b5cf6)",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "1.75rem",
  },
  logoBox: {
    width: "38px",
    height: "38px",
    borderRadius: "8px",
    background: "#1a1a2e",
    border: "0.5px solid #3b82f655",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  logoName: {
    fontSize: "16px",
    fontWeight: "500",
    color: "#f1f1f1",
  },
  logoTag: {
    fontSize: "11px",
    color: "#55556a",
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "11px",
    padding: "4px 10px",
    borderRadius: "99px",
    background: "#0f2a1a",
    border: "0.5px solid #1a4a2a",
    color: "#4ade80",
    marginBottom: "1.5rem",
  },
  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#4ade80",
    display: "inline-block",
  },
  heading: {
    fontSize: "22px",
    fontWeight: "500",
    color: "#f1f1f1",
    margin: "0 0 5px",
  },
  sub: {
    fontSize: "13px",
    color: "#55556a",
    margin: "0 0 1.75rem",
    lineHeight: "1.5",
  },
  errorBox: {
    background: "#2d0a0a",
    border: "0.5px solid #5a1a1a",
    borderRadius: "8px",
    color: "#f87171",
    fontSize: "13px",
    padding: "10px 12px",
    marginBottom: "1rem",
  },
  field: {
    marginBottom: "1rem",
  },
  label: {
    fontSize: "11px",
    color: "#55556a",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginBottom: "6px",
    display: "block",
  },
  input: {
    width: "100%",
    background: "#0d0d18",
    border: "0.5px solid #2a2a3a",
    borderRadius: "8px",
    color: "#f1f1f1",
    fontSize: "13px",
    padding: "10px 12px",
    outline: "none",
    fontFamily: "'JetBrains Mono', monospace",
    boxSizing: "border-box",
  },
  btn: {
    width: "100%",
    padding: "11px",
    borderRadius: "8px",
    background: "#1d4ed8",
    border: "none",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    marginTop: "0.5rem",
    letterSpacing: "0.01em",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    margin: "1.25rem 0",
  },
  dividerLine: {
    flex: 1,
    height: "0.5px",
    background: "#1e1e2e",
  },
  dividerText: {
    fontSize: "11px",
    color: "#35354a",
  },
  footer: {
    textAlign: "center",
    fontSize: "12px",
    color: "#35354a",
  },
  link: {
    color: "#3b82f6",
    textDecoration: "none",
  },
  version: {
    textAlign: "center",
    fontSize: "11px",
    color: "#2a2a3a",
    marginTop: "1.25rem",
  },
};
