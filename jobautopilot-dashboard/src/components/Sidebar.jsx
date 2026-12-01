import { useState } from "react";

export default function Sidebar(props) {
  const [hoverNav, setHoverNav] = useState(null);
  const active = props.activePage ?? props.activeNav ?? "Dashboard";
  const setActive = props.setActivePage ?? props.setActiveNav;
  const go = (id) => {
    if (setActive) setActive(id);
    try { window.location.hash = id; } catch (e) {}
  };
  const nav = [
    { id: "Dashboard", label: "Dashboard", short: "DB" },
    { id: "Applications", label: "Applications", short: "AP" },
    { id: "Drafts", label: "Drafts", short: "DR" },
    { id: "Follow-Ups", label: "Follow-Ups", short: "FU" },
    { id: "Interviews", label: "Interviews", short: "IN" },
    { id: "Daily Report", label: "Daily Report", short: "RP" },
    { id: "Activity Logs", label: "Activity Logs", short: "LG" },
    { id: "Shield & Profiles", label: "Shield & Profiles", short: "SP" },
    { id: "Settings", label: "Settings", short: "ST" },
  ];
  return (
    <div style={{
      width: 264, minWidth: 264, minHeight: "100vh", position: "sticky", top: 0,
      background: "linear-gradient(180deg,#4f46e5 0%,#6d28d9 30%,#a21caf 60%,#db2777 85%,#ea580c 100%)",
      padding: "20px 14px", display: "flex", flexDirection: "column", gap: 14,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "2px 6px 6px" }}>
        <div style={{ width: 44, height: 44, borderRadius: 13, flexShrink: 0, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: "#4f46e5" }}>J</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: "#fff", fontSize: 20, fontWeight: 800, letterSpacing: "-.5px", lineHeight: 1.1 }}>JobAutoPilot</div>
          <div style={{ color: "rgba(255,255,255,.88)", fontSize: 11, fontWeight: 600, lineHeight: 1.3, marginTop: 2 }}>Auto Apply + Follow-Up + HR Email</div>
        </div>
      </div>
      <div style={{ background: "linear-gradient(135deg,#ffffff 0%,#eef2ff 35%,#fdf4ff 65%,#fff7ed 100%)", borderRadius: 18, padding: "16px 14px 14px", position: "relative", overflow: "hidden", boxShadow: "0 12px 28px rgba(0,0,0,.18)", border: "2px solid rgba(255,255,255,.85)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 5, background: "linear-gradient(90deg,#4f46e5,#7c3aed,#db2777,#f59e0b,#22c55e)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg,#4f46e5,#db2777)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800 }}>AT</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-.4px", lineHeight: 1.15, color: "#1e1b4b" }}>Amit Kumar Tiwari</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#64748b", marginTop: 2 }}>Senior Full Stack Developer</div>
          </div>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#4338ca", lineHeight: 1.4, marginBottom: 9 }}>Python + .NET Core</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "#475569", background: "#f1f5f9", borderRadius: 999, padding: "4px 9px" }}>New Delhi, Delhi NCR</span>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <div style={{ flex: 1, background: "#dcfce7", border: "1px solid #bbf7d0", borderRadius: 10, padding: "8px 6px", textAlign: "center" }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b" }}>CURRENT</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>20 LPA</div>
          </div>
          <div style={{ flex: 1, background: "#dbeafe", border: "1px solid #bfdbfe", borderRadius: 10, padding: "8px 6px", textAlign: "center" }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b" }}>EXPECTED</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#1e40af", marginTop: 2 }}>30 LPA</div>
          </div>
        </div>
        <div style={{ background: "linear-gradient(135deg,#22c55e,#059669)", color: "#fff", borderRadius: 999, padding: "7px 10px", textAlign: "center", fontSize: 11, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", boxShadow: "0 6px 16px rgba(34,197,94,.35)" }}>Immediate Joiner</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {nav.map((n) => {
          const isActive = active === n.id;
          const isHover = hoverNav === n.id;
          return (
            <button key={n.id} type="button" onClick={() => go(n.id)} onMouseEnter={() => setHoverNav(n.id)} onMouseLeave={() => setHoverNav(null)}
              style={{ display: "flex", alignItems: "center", gap: 11, textAlign: "left", padding: "11px 12px", borderRadius: 12, border: "none", cursor: "pointer", background: isActive ? "#ffffff" : isHover ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.12)", color: isActive ? "#4f46e5" : "#fff", fontSize: 14, fontWeight: isActive ? 800 : 600, boxShadow: isActive ? "0 10px 24px rgba(0,0,0,.22)" : "none", transform: isHover && !isActive ? "translateX(3px)" : "none", transition: "all .15s" }}>
              <span style={{ fontSize: 11, fontWeight: 800, width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: isActive ? "#eef2ff" : "rgba(255,255,255,.20)", color: isActive ? "#4f46e5" : "#fff" }}>{n.short}</span>
              {n.label}
              {isActive && <span style={{ marginLeft: "auto", fontSize: 12 }}>›</span>}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: "auto", background: "rgba(255,255,255,.16)", border: "1px solid rgba(255,255,255,.30)", borderRadius: 14, padding: "12px 12px" }}>
        <div style={{ color: "#fff", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Rules Locked</div>
        <div style={{ color: "rgba(255,255,255,.88)", fontSize: 11, fontWeight: 500, lineHeight: 1.5 }}>- Apply only if Match 80% or more<br />- Drafts never auto-send<br />- Duplicate = 7 days gap</div>
      </div>
    </div>
  );
}