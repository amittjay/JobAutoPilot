import { useEffect, useState } from "react";

export default function PrepCard({ API }) {
  const [cfg, setCfg] = useState(null);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Senior Full Stack Developer");
  const [jd, setJd] = useState("Python Flask React SQL Server Docker Azure REST API Microservices");
  const [prep, setPrep] = useState(null);

  useEffect(() => {
    fetch(`${API}/prep/config`).then(r => r.json()).then(setCfg).catch(() => setCfg(null));
  }, [API]);

  const generate = async () => {
    if (!company) return alert("Company bharo");
    const r = await fetch(`${API}/prep/generate`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, role, jd_text: jd })
    }).then(r => r.json());
    setPrep(r);
  };

  if (!cfg) return <div style={{ padding: 14 }}>Loading Prep...</div>;

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>🎯 Module 7 — Interview Prep Generator</h3>
      <p style={{ fontSize: 13, color: "#64748b", margin: "6px 0 0" }}>
        Interview Scheduled hote hi auto banega • 20 Q&A + 5 Scenarios + 10-bullet Company Summary • Status: {cfg.enabled ? "Enabled" : "Disabled"}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Company</label>
          <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. 【entity-Infosys¦canonical_name=Infosys】" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>JD Text (Paste JD — Bot khud skills nikalega)</label>
          <textarea value={jd} onChange={e => setJd(e.target.value)} rows={3} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box", lineHeight: 1.6 }} />
        </div>
      </div>

      <button onClick={generate} style={{ marginTop: 12, background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer", width: "100%" }}>
        Generate Cheat Sheet — 20 Q&A + 5 Scenarios
      </button>

      {prep && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: 12 }}>
            <span style={{ background: "#eef2ff", padding: "6px 10px", borderRadius: 999 }}>Skills: {prep.skills?.join(", ")}</span>
            <span style={{ background: "#f0fdf4", padding: "6px 10px", borderRadius: 999 }}>Q&A: {prep.qa?.length}</span>
            <span style={{ background: "#fef3c7", padding: "6px 10px", borderRadius: 999 }}>Scenarios: {prep.scenarios?.length}</span>
            <span style={{ background: "#fce7f3", padding: "6px 10px", borderRadius: 999 }}>Summary: {prep.company_summary?.length} bullets</span>
          </div>

          <h4 style={{ margin: "14px 0 8px" }}>Top 20 Q&A</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {prep.qa?.map((item, i) => (
              <div key={i} style={{ background: "#f8fafc", border: "1px solid #e0e7ff", borderRadius: 10, padding: "10px 12px" }}>
                <b style={{ fontSize: 13 }}>Q{i + 1}: {item.q}</b>
                <p style={{ fontSize: 12, color: "#475569", margin: "4px 0 0", lineHeight: 1.6 }}>{item.a}</p>
              </div>
            ))}
          </div>

          <h4 style={{ margin: "14px 0 8px" }}>5 Scenarios</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {prep.scenarios?.map((s, i) => (
              <div key={i} style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 10, padding: "10px 12px" }}>
                <b style={{ fontSize: 13 }}>{s.title}</b>
                <ul style={{ fontSize: 12, margin: "6px 0 0", paddingLeft: 16 }}>{s.points?.map((p, j) => <li key={j}>{p}</li>)}</ul>
              </div>
            ))}
          </div>

          <h4 style={{ margin: "14px 0 8px" }}>Company Summary — 10 Points</h4>
          <ul style={{ fontSize: 13, lineHeight: 1.7, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "12px 12px 12px 28px" }}>
            {prep.company_summary?.map((c, i) => <li key={i}>{c}</li>)}
          </ul>

          <button onClick={() => { navigator.clipboard.writeText(prep.markdown || ""); alert("Cheat Sheet Copied!"); }} style={{ marginTop: 10, background: "#22c55e", color: "#fff", border: 0, padding: "10px 16px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Copy Full Cheat Sheet (Markdown)</button>
        </div>
      )}
    </div>
  );
}