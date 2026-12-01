import { useState, useEffect } from "react";

export default function ExtraTools({ selectedJob }) {
  const [health, setHealth] = useState(null);
  const [verify, setVerify] = useState(null);
  const [tailored, setTailored] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/health").then(r => r.json()).then(setHealth).catch(() => setHealth({ flask: "DOWN" }));
  }, []);

  const checkEmail = async () => {
    const email = prompt("Enter HR email to verify:");
    if (!email) return;
    const r = await fetch(`http://localhost:5000/api/verify-email?email=${encodeURIComponent(email)}`).then(r => r.json());
    setVerify(r);
    alert(r.valid ? "GREEN TICK - " + r.reason : "RED CROSS - " + r.reason);
  };

  const tailor = async () => {
    const jd = selectedJob?.jd || prompt("Paste JD text:");
    if (!jd) return;
    const r = await fetch("http://localhost:5000/api/tailor-resume", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jd }) }).then(r => r.json());
    setTailored(r);
  };

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 18, padding: 18, marginBottom: 16, display: "flex", gap: 16 }}>
      {/* LEFT */}
      <div style={{ flex: 1.6 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>Tools - Verify + Tailor + Backup + Health</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          <button onClick={checkEmail} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#fff", background: "#3b82f6", fontSize: 13 }}>Verify HR Email</button>
          <button onClick={tailor} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#fff", background: "#7c3aed", fontSize: 13 }}>Tailor Resume for JD</button>
          <button onClick={() => window.open("http://localhost:5000/api/export", "_blank")} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#fff", background: "#059669", fontSize: 13 }}>Export All - Excel / CSV</button>
        </div>
        <p style={{ margin: "12px 0 0", fontSize: 12.5, color: "#64748b", lineHeight: 1.5 }}>Verify HR email before applying. Tailor resume to match JD 80%+. Export all data anytime for backup.</p>
        {verify && <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: verify.valid ? "#dcfce7" : "#fee2e2", fontSize: 12, fontWeight: 700 }}>{verify.valid ? "GREEN TICK - " : "RED CROSS - "}{verify.reason} (Score: {verify.score})</div>}
        {tailored && <div style={{ marginTop: 10, padding: 12, borderRadius: 10, background: "#f5f3ff", fontSize: 12, lineHeight: 1.5 }}><b>Tailored Summary:</b><br />{tailored.summary}<br /><b>Matched:</b> {tailored.matched?.join(", ")}</div>}
      </div>

      {/* RIGHT - Fills empty space */}
      <div style={{ flex: 1, background: "linear-gradient(135deg,#ecfdf5,#eff6ff)", border: "1px solid #bbf7d0", borderRadius: 12, padding: 14, alignSelf: "flex-start" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b style={{ fontSize: 13, color: "#166534" }}>System Status</b>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: health?.flask === "UP" ? "#22c55e" : "#ef4444", padding: "5px 10px", borderRadius: 999 }}>{health?.flask === "UP" ? "HEALTHY" : "DOWN"}</span>
        </div>
        <div style={{ marginTop: 12, fontSize: 13, color: "#1e1b4b", lineHeight: 1.8 }}>
          <div>Last Check: <b>{health?.last_run || "Never"}</b></div>
          <div>Profile Sync: <b>8 AM Daily</b></div>
          <div>Match Rule: <b>80%+ Only</b></div>
          <div>Drafts: <b>Never Auto-Send</b></div>
        </div>
      </div>
    </div>
  );
}