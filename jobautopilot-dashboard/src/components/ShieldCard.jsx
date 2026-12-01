import { useState, useEffect } from "react";
const API = "http://localhost:5000/api";

export default function ShieldCard() {
  const [data, setData] = useState(null);
  const [testJob, setTestJob] = useState({ title: "", applicants: "", ctc: "", posted_date: "", jd: "" });
  const [testResult, setTestResult] = useState(null);

  const load = async () => {
    const d = await fetch(`${API}/shield/status`).then(r => r.json()).catch(() => null);
    setData(d);
  };
  useEffect(() => { load(); }, []);

  const toggle = async () => {
    await fetch(`${API}/shield/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: !data.enabled }) });
    load();
  };

  const testShield = async () => {
    const r = await fetch(`${API}/shield/check`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...testJob, applicants: testJob.applicants ? Number(testJob.applicants) : 0 }) }).then(r => r.json());
    setTestResult(r);
  };

  const unpause = async (portal) => {
    await fetch(`${API}/shield/unpause`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ portal }) });
    load();
  };

  if (!data) return <div style={{ padding: 16 }}>Loading Shield...</div>;

  return (
    <div style={{ background: "linear-gradient(135deg,#ffffff,#fef2f2)", border: "1px solid #fecaca", borderRadius: 16, padding: 18, marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <b style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>🛡️ Module 1: Ghost + Anti-Ban Shield</b>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Ghost &gt;1000 applicants | Stale &gt;10 days | Scam / Bond | CTC &lt;28 LPA | Delay 45-180s</div>
        </div>
        <button onClick={toggle} style={{ background: data.enabled ? "linear-gradient(135deg,#22c55e,#059669)" : "#94a3b8", color: "#fff", border: 0, padding: "9px 16px", borderRadius: 999, fontWeight: 800, fontSize: 12, cursor: "pointer" }}>{data.enabled ? "● SHIELD ON" : "○ SHIELD OFF"}</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "12px", border: "1px solid #fee2e2" }}><div style={{ fontSize: 11, color: "#64748b" }}>Max Applicants</div><b style={{ fontSize: 18 }}>{data.config.max_applicants}</b></div>
        <div style={{ background: "#fff", borderRadius: 12, padding: "12px", border: "1px solid #fee2e2" }}><div style={{ fontSize: 11, color: "#64748b" }}>Max Age</div><b style={{ fontSize: 18 }}>{data.config.max_age_days} days</b></div>
        <div style={{ background: "#fff", borderRadius: 12, padding: "12px", border: "1px solid #fee2e2" }}><div style={{ fontSize: 11, color: "#64748b" }}>Min CTC</div><b style={{ fontSize: 18 }}>{data.config.min_ctc_lpa} LPA</b></div>
        <div style={{ background: "#fff", borderRadius: 12, padding: "12px", border: "1px solid #fee2e2" }}><div style={{ fontSize: 11, color: "#64748b" }}>Delay</div><b style={{ fontSize: 18 }}>{data.config.delay_min}-{data.config.delay_max}s</b></div>
      </div>

      <div style={{ marginTop: 12, background: "#fff", border: "1px solid #e0e7ff", borderRadius: 12, padding: "12px 14px", fontSize: 13 }}>
        <b style={{ color: "#4338ca" }}>Today's Freshness Hack:</b> {data.fresh_headline} <br />
        <span style={{ color: "#64748b" }}>Skills tweak: {data.fresh_skills}</span>
      </div>

      {data.paused_portals.filter(p => p.is_paused).length > 0 && (
        <div style={{ marginTop: 12 }}>
          {data.paused_portals.filter(p => p.is_paused).map(p => (
            <div key={p.portal} style={{ display: "flex", justifyContent: "space-between", background: "#fee2e2", borderRadius: 10, padding: "10px 12px", fontSize: 13 }}>
              <span>⛔ <b>{p.portal}</b> paused until {p.paused_until}</span>
              <button onClick={() => unpause(p.portal)} style={{ background: "#fff", border: "1px solid #fca5a5", padding: "5px 12px", borderRadius: 999, fontWeight: 800, cursor: "pointer" }}>Unpause</button>
            </div>
          ))}
        </div>
      )}

      <details style={{ marginTop: 12 }}>
        <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 13, color: "#dc2626" }}>Test Shield — Check a job before Apply</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
          <input placeholder="Job Title" value={testJob.title} onChange={e => setTestJob({ ...testJob, title: e.target.value })} style={{ padding: "9px 10px", borderRadius: 8, border: "1px solid #e2e8f0" }} />
          <div style={{ display: "flex", gap: 8 }}>
            <input placeholder="Applicants e.g. 1200" value={testJob.applicants} onChange={e => setTestJob({ ...testJob, applicants: e.target.value })} style={{ flex: 1, padding: "9px 10px", borderRadius: 8, border: "1px solid #e2e8f0" }} />
            <input placeholder="CTC e.g. 25 LPA" value={testJob.ctc} onChange={e => setTestJob({ ...testJob, ctc: e.target.value })} style={{ flex: 1, padding: "9px 10px", borderRadius: 8, border: "1px solid #e2e8f0" }} />
          </div>
          <input placeholder="Posted Date YYYY-MM-DD" value={testJob.posted_date} onChange={e => setTestJob({ ...testJob, posted_date: e.target.value })} style={{ padding: "9px 10px", borderRadius: 8, border: "1px solid #e2e8f0" }} />
          <textarea placeholder="Paste JD - try '2 year bond + security deposit'" value={testJob.jd} onChange={e => setTestJob({ ...testJob, jd: e.target.value })} rows={3} style={{ padding: "9px 10px", borderRadius: 8, border: "1px solid #e2e8f0" }} />
          <button onClick={testShield} style={{ background: "#dc2626", color: "#fff", border: 0, padding: "10px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Check Shield</button>
          {testResult && <div style={{ background: testResult.should_skip ? "#fee2e2" : "#dcfce7", padding: "10px 12px", borderRadius: 10, fontSize: 13, fontWeight: 700 }}>{testResult.should_skip ? "⛔ SKIP — " : "✅ PASS — "}{testResult.reason}</div>}
        </div>
      </details>
    </div>
  );
}