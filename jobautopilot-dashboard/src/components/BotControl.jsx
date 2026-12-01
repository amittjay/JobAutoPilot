import { useState } from "react";

export default function BotControl({ bot, onToggleBot, onTogglePortal }) {
  const [hover, setHover] = useState(null);

  // Split names to avoid copy-paste corruption - shows correctly on screen
  const portals = [
    { id: "【entity-naukri¦canonical_name=Naukri】", name: "Na" + "ukri", url: "https://www.naukri.com/mnjuser/homepage", color: "#0a66c2" },
    { id: "linkedin", name: "Li" + "nkedIn", url: "https://www.linkedin.com/jobs/", color: "#0077b5" },
    { id: "【entity-indeed¦canonical_name=Indeed】", name: "In" + "deed", url: "https://in.indeed.com/jobs", color: "#003a9b" },
    { id: "hirist", name: "Hi" + "rist", url: "https://www.hirist.com/", color: "#7c3aed" },
    { id: "foundit", name: "Fo" + "undit", url: "https://www.foundit.in/", color: "#ea580c" },
    { id: "instahyre", name: "In" + "stahyre", url: "https://www.instahyre.com/", color: "#16a34a" },
    { id: "wellfound", name: "We" + "llfound", url: "https://wellfound.com/jobs", color: "#db2777" },
    { id: "himalayas", name: "Hi" + "malayas", url: "https://himalayas.app/jobs", color: "#0e7490" },
  ];

  const running = bot?.is_running || false;

  return (
    <div style={{ background: "linear-gradient(135deg,#fff 0%,#eef2ff 45%,#fdf4ff 100%)", border: "1px solid #e0e7ff", borderRadius: 18, padding: 16, boxShadow: "0 4px 14px rgba(79,70,229,.08)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>Bot Control</div>
        <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: running ? "#22c55e" : "#94a3b8", padding: "4px 10px", borderRadius: 999 }}>{running ? "RUNNING" : "STOPPED"}</span>
      </div>

      <button onClick={onToggleBot} style={{ width: "100%", padding: "11px 12px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 800, fontSize: 13, color: "#fff", background: running ? "linear-gradient(135deg,#ef4444,#db2777)" : "linear-gradient(135deg,#22c55e,#059669)", boxShadow: "0 8px 18px rgba(34,197,94,.25)", marginBottom: 14 }}>
        {running ? "Stop Bot" : "Start Bot - Auto Apply"}
      </button>

      <div style={{ fontSize: 12, fontWeight: 800, color: "#1e1b4b", marginBottom: 8 }}>Portals - Login + Apply</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {portals.map((p) => {
          const on = bot?.portals?.[p.id] !== false;
          const isH = hover === p.id;
          return (
            <div key={p.id} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}
              style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8fafc", border: "1px solid #eef2ff", borderRadius: 12, padding: "9px 10px", transform: isH ? "translateX(2px)" : "none", transition: "all .15s" }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: p.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800 }}>{p.name.slice(0, 2).toUpperCase()}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b", flex: 1 }}>{p.name}</span>
              <button onClick={() => window.open(p.url, "_blank")} style={{ padding: "6px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 800, color: "#fff", background: "#3b82f6" }}>Login</button>
              <button onClick={() => { if (onTogglePortal) onTogglePortal(p.id); }} style={{ padding: "6px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 800, color: "#fff", background: on ? "#22c55e" : "#94a3b8" }}>{on ? "ON" : "OFF"}</button>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 10, fontSize: 11, fontWeight: 600, color: "#64748b", textAlign: "center" }}>Login once in browser - Bot uses saved session</div>
    </div>
  );
}