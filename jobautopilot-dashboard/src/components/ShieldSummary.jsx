import { useState, useEffect } from "react";
const API = "http://localhost:5000/api";

export default function ShieldSummary({ onOpenShield }) {
  const [shield, setShield] = useState(null);
  const [profiles, setProfiles] = useState(null);
  useEffect(() => {
    fetch(`${API}/shield/status`).then(r => r.json()).then(setShield).catch(() => {});
    fetch(`${API}/profiles2/status`).then(r => r.json()).then(setProfiles).catch(() => {});
  }, []);

  const totalUsed = profiles?.profiles?.reduce((a, p) => a + p.used_today, 0) || 0;
  const totalQuota = profiles?.profiles?.reduce((a, p) => a + p.daily_quota, 0) || 0;
  const expiredCount = profiles?.expired?.length || 0;
  const pausedCount = shield?.paused_portals?.filter(p => p.is_paused).length || 0;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginTop: 16 }}>
      <div onClick={onOpenShield} style={{ background: "linear-gradient(135deg,#fff,#fef2f2)", border: "1px solid #fecaca", borderRadius: 14, padding: 14, cursor: "pointer" }}>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>🛡️ SHIELD</div>
        <b style={{ fontSize: 16, color: shield?.enabled ? "#166534" : "#991b1b" }}>{shield?.enabled ? "● ON" : "○ OFF"}</b>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{pausedCount} portal paused • Click for details →</div>
      </div>
      <div onClick={onOpenShield} style={{ background: "linear-gradient(135deg,#fff,#eef2ff)", border: "1px solid #c7d2fe", borderRadius: 14, padding: 14, cursor: "pointer" }}>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>⚖️ PROFILES</div>
        <b style={{ fontSize: 16 }}>{totalUsed} / {totalQuota} used today</b>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{profiles?.profiles?.length || 0} profiles • Click for details →</div>
      </div>
      <div onClick={onOpenShield} style={{ background: expiredCount > 0 ? "#fee2e2" : "#fff", border: expiredCount > 0 ? "1px solid #fca5a5" : "1px solid #e2e8f0", borderRadius: 14, padding: 14, cursor: "pointer" }}>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>⚠️ SESSIONS</div>
        <b style={{ fontSize: 16, color: expiredCount > 0 ? "#991b1b" : "#166534" }}>{expiredCount === 0 ? "All OK ✅" : `${expiredCount} Expired`}</b>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{expiredCount === 0 ? "No re-login needed" : "Re-login needed →"}</div>
      </div>
      <div onClick={onOpenShield} style={{ background: "linear-gradient(135deg,#fff,#fef9c3)", border: "1px solid #fde68a", borderRadius: 14, padding: 14, cursor: "pointer" }}>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>✨ FRESHNESS</div>
        <b style={{ fontSize: 12, lineHeight: 1.3, display: "block", marginTop: 2 }}>{shield?.fresh_headline || "Loading..."}</b>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Today's headline →</div>
      </div>
    </div>
  );
}