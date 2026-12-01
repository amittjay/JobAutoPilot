import { useState, useEffect } from "react";
const API = "http://localhost:5000/api";

// Clean portal name - removes leading space, tags, ;canonical_name etc.
const cleanPortal = (raw) => {
  if (!raw) return "";
  let s = String(raw).trim();
  // If backend ever sends "naukri;canonical_name=naukri" or "[entity-...]", take first part
  s = s.split(";")[0].split("|")[0].split("[")[0].split("]")[0].trim();
  s = s.replace("entity-", "").replace("", "").trim();
  // Capitalize first letter for display
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export default function Profiles2Card() {
  const [data, setData] = useState(null);
  const load = async () => {
    const d = await fetch(`${API}/profiles2/status`).then(r => r.json()).catch(() => null);
    setData(d);
  };
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, []);

  const toggle = async () => {
    await fetch(`${API}/profiles2/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: !data.enabled }) });
    load();
  };
  const markExpired = async (pid, portal) => {
    await fetch(`${API}/profiles2/session`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile_id: pid, portal: portal.toLowerCase(), status: "EXPIRED", note: "Marked from UI" }) });
    load();
  };
  const markActive = async (pid, portal) => {
    await fetch(`${API}/profiles2/session`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile_id: pid, portal: portal.toLowerCase(), status: "ACTIVE", note: "Re-logged in" }) });
    load();
  };
  const testPick = async (portal) => {
    const r = await fetch(`${API}/profiles2/pick`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ portal: String(portal).toLowerCase() }) }).then(r => r.json());
    alert(r.ok ? `Balancer picked: ${r.profile.name} (${r.profile.id}) for ${portal}` : `No profile: ${r.error}`);
  };

  if (!data) return <div style={{ padding: 16 }}>Loading Profiles...</div>;

  return (
    <div style={{ background: "linear-gradient(135deg,#ffffff,#eef2ff)", border: "1px solid #c7d2fe", borderRadius: 16, padding: 18, marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <b style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>⚖️ Module 2: Multi-Profile Load Balancer + Session Health</b>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Spreads applies across profiles. Stops when quota full or session expired.</div>
        </div>
        <button onClick={toggle} style={{ background: data.enabled ? "linear-gradient(135deg,#4f46e5,#7c3aed)" : "#94a3b8", color: "#fff", border: 0, padding: "9px 16px", borderRadius: 999, fontWeight: 800, fontSize: 12, cursor: "pointer" }}>{data.enabled ? "● BALANCER ON" : "○ BALANCER OFF"}</button>
      </div>

      {data.expired && data.expired.length > 0 && (
        <div style={{ marginTop: 12, background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 12, padding: "12px 14px", fontSize: 13 }}>
          <b style={{ color: "#991b1b" }}>⚠️ Session Expired - Re-login needed:</b>
          {data.expired.map((e, i) => <div key={i} style={{ marginTop: 4 }}>⛔ {e.profile_name} — {cleanPortal(e.portal)} — {e.note || "Cookie expired"}</div>)}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12, marginTop: 14 }}>
        {data.profiles.map(p => {
          const pct = p.daily_quota ? Math.min(100, (p.used_today / p.daily_quota) * 100) : 0;
          const expiredHere = Object.values(p.sessions || {}).filter(s => s.status === "EXPIRED").length;
          return (
            <div key={p.id} style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: 14, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <b style={{ fontSize: 14, color: "#0f172a" }}>{p.name}</b>
                <span style={{ background: p.is_full ? "#fee2e2" : "#dcfce7", color: p.is_full ? "#991b1b" : "#166534", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{p.is_full ? "FULL" : `${p.remaining} LEFT`}</span>
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2, wordBreak: "break-all" }}>{p.email}</div>

              <div style={{ marginTop: 10, background: "#f1f5f9", borderRadius: 999, height: 10, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: p.is_full ? "#ef4444" : "linear-gradient(90deg,#4f46e5,#06b6d4)", transition: "width .3s" }}></div>
              </div>
              <div style={{ fontSize: 12, marginTop: 6, display: "flex", justifyContent: "space-between" }}>
                <span>Used: <b>{p.used_today}</b> / {p.daily_quota} today</span>
                {expiredHere > 0 && <span style={{ color: "#991b1b", fontWeight: 800 }}>{expiredHere} expired</span>}
              </div>

              {/* Portals collapsed - FIX for clutter */}
              <details style={{ marginTop: 12, background: "#f8fafc", border: "1px solid #eef2ff", borderRadius: 10, padding: "8px 10px" }}>
                <summary style={{ cursor: "pointer", fontSize: 12, fontWeight: 800, color: "#4f46e5" }}>Portals & Sessions ({p.portals.length}) — Click to expand</summary>
                <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                  {p.portals.map(rawPortal => {
                    const portal = cleanPortal(rawPortal);
                    const sess = p.sessions[rawPortal] || p.sessions[String(rawPortal).toLowerCase()] || {};
                    const st = sess.status || "UNKNOWN";
                    return (
                      <div key={rawPortal} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12, background: "#fff", padding: "7px 8px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                        <span><b>{portal}</b> — <span style={{ color: st === "ACTIVE" ? "#166534" : st === "EXPIRED" ? "#991b1b" : "#94a3b8", fontWeight: 700 }}>{st}</span></span>
                        {st === "EXPIRED"
                          ? <button onClick={() => markActive(p.id, rawPortal)} style={{ background: "#22c55e", color: "#fff", border: 0, padding: "5px 10px", borderRadius: 999, fontWeight: 800, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}>Re-Login Done</button>
                          : <button onClick={() => markExpired(p.id, rawPortal)} style={{ background: "#fff", border: "1px solid #e2e8f0", padding: "5px 10px", borderRadius: 999, fontWeight: 700, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}>Mark Expired</button>}
                      </div>
                    );
                  })}
                </div>
              </details>

              <button onClick={() => testPick(p.portals[0])} style={{ width: "100%", marginTop: 10, background: "#0f172a", color: "#fff", border: 0, padding: "9px", borderRadius: 10, fontWeight: 800, fontSize: 12, cursor: "pointer" }}>Test Balancer Pick →</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}