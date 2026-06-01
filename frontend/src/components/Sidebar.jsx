import { useNavigate, useLocation, Link } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const navItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7"/>
          <rect x="14" y="3" width="7" height="7"/>
          <rect x="14" y="14" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/>
        </svg>
      ),
    },
    {
      path: "/scan",
      label: "Upload Code",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      ),
    },
    {
      path: "/reports",
      label: "Reports",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
      ),
    },
    {
      path: "/settings",
      label: "Settings",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
        </svg>
      ),
    },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div style={s.sidebar}>

      {/* ── LOGO ── */}
      <div style={s.logoArea}>
        <div style={s.logoIcon}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#00A3FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <div>
          <div style={s.logoName}>DEVSECURE</div>
          <div style={s.logoVersion}>v1.0.0 · ACTIVE</div>
        </div>
      </div>

      {/* ── SYSTEM STATUS ── */}
      <div style={s.statusBar}>
        <span style={s.statusDot} className="pulse"/>
        <span style={s.statusText}>SYSTEM ONLINE</span>
      </div>

      {/* ── NAV ── */}
      <nav style={s.nav}>
        <div style={s.navSection}>// NAVIGATION</div>
        {navItems.map((item) => (
          <Link key={item.label} to={item.path} style={{
            ...s.navItem,
            ...(isActive(item.path) ? s.navItemActive : {}),
          }}>
            <span style={{
              ...s.navIcon,
              color: isActive(item.path) ? "#00A3FF" : "#3D4F5C",
            }}>
              {item.icon}
            </span>
            <span style={{
              color: isActive(item.path) ? "#E8EDF2" : "#3D4F5C",
            }}>
              {item.label}
            </span>
            {isActive(item.path) && (
              <span style={s.activeIndicator}/>
            )}
          </Link>
        ))}
      </nav>

      <div style={{flex:1}}/>

      {/* ── USER AREA ── */}
      <div style={s.userArea}>
        <div style={s.userTop}>
          <div style={s.avatar}>
            {(user.name||"U")[0].toUpperCase()}
          </div>
          <div style={s.userInfo}>
            <div style={s.userName}>{user.name?.toUpperCase()}</div>
            <div style={s.userRole}>
              <span style={s.roleDot}/>
              {(user.role||"user").toUpperCase()}
            </div>
          </div>
        </div>
        <button onClick={handleLogout} style={s.logoutBtn}>
          [ SIGN OUT ]
        </button>
      </div>

    </div>
  );
}

const s = {
  sidebar:         { width:"220px", minHeight:"100vh", background:"#080B0E", borderRight:"1px solid #1E262F", display:"flex", flexDirection:"column", flexShrink:0 },
  logoArea:        { display:"flex", alignItems:"center", gap:"10px", padding:"1.25rem 1rem", borderBottom:"1px solid #1E262F" },
  logoIcon:        { width:"32px", height:"32px", borderRadius:"6px", background:"#001a2e", border:"1px solid #003a5c", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  logoName:        { fontSize:"13px", fontWeight:"700", color:"#E8EDF2", fontFamily:"monospace", letterSpacing:"0.08em" },
  logoVersion:     { fontSize:"9px", color:"#3D4F5C", fontFamily:"monospace", marginTop:"1px" },
  statusBar:       { display:"flex", alignItems:"center", gap:"6px", padding:"8px 1rem", borderBottom:"1px solid #1E262F", background:"#0B0F12" },
  statusDot:       { width:"6px", height:"6px", borderRadius:"50%", background:"#34C759", display:"inline-block", flexShrink:0 },
  statusText:      { fontSize:"9px", color:"#34C759", fontFamily:"monospace", letterSpacing:"0.1em" },
  nav:             { padding:"0.75rem 0.5rem", display:"flex", flexDirection:"column", gap:"2px" },
  navSection:      { fontSize:"9px", color:"#1E262F", fontFamily:"monospace", letterSpacing:"0.12em", padding:"6px 10px 4px" },
  navItem:         { display:"flex", alignItems:"center", gap:"10px", padding:"8px 10px", borderRadius:"4px", fontSize:"12px", textDecoration:"none", transition:"background 0.15s", position:"relative" },
  navItemActive:   { background:"#0B0F12", borderLeft:"2px solid #00A3FF" },
  navIcon:         { display:"flex", alignItems:"center", flexShrink:0 },
  activeIndicator: { position:"absolute", right:"8px", width:"4px", height:"4px", borderRadius:"50%", background:"#00A3FF" },
  userArea:        { padding:"1rem", borderTop:"1px solid #1E262F" },
  userTop:         { display:"flex", alignItems:"center", gap:"8px", marginBottom:"10px" },
  avatar:          { width:"28px", height:"28px", borderRadius:"4px", background:"#001a2e", border:"1px solid #003a5c", color:"#00A3FF", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"12px", fontWeight:"700", fontFamily:"monospace", flexShrink:0 },
  userInfo:        { flex:1, overflow:"hidden" },
  userName:        { fontSize:"11px", color:"#E8EDF2", fontFamily:"monospace", fontWeight:"600", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" },
  userRole:        { display:"flex", alignItems:"center", gap:"4px", marginTop:"2px" },
  roleDot:         { width:"4px", height:"4px", borderRadius:"50%", background:"#34C759" },
  logoutBtn:       { width:"100%", background:"transparent", border:"1px solid #1E262F", color:"#3D4F5C", fontSize:"10px", fontFamily:"monospace", padding:"6px", cursor:"pointer", borderRadius:"4px", letterSpacing:"0.08em", transition:"border-color 0.15s, color 0.15s" },
};
