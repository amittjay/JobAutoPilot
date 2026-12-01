import { useEffect, useState } from "react";

export default function ColdEmailCard({ API }) {
  const [cfg, setCfg] = useState(null);
  const [recruiter, setRecruiter] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Senior Full Stack Developer");
  const [emails, setEmails] = useState([]);
  const [draft, setDraft] = useState(null);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch(`${API}/cold-email/config`).then(r => r.json()).then(setCfg).catch(() => setCfg(null));
  }, [API]);

  const generate = async () => {
    if (!recruiter || !company) return alert("Recruiter Name + Company bharo");
    const r = await fetch(`${API}/cold-email/generate`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recruiter_name: recruiter, company, role })
    }).then(r => r.json());
    setEmails(r.emails);
    setDraft(r.draft);
    setSelected(r.emails[0]?.email || "");
  };

  if (!cfg) return <div style={{ padding: 14 }}>Loading Cold Email...</div>;

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>📧 Module 5 — Cold Email Finder</h3>
      <p style={{ fontSize: 13, color: "#64748b", margin: "6px 0 0" }}>
        Recruiter email missing hai? Company domain se probable email banao • Verify karke bhejo • Status: {cfg.enabled ? "Enabled" : "Disabled"}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Recruiter Name</label>
          <input value={recruiter} onChange={e => setRecruiter(e.target.value)} placeholder="e.g. Priya Sharma" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Company</label>
          <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. 【entity-Infosys¦canonical_name=Infosys】" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Job Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
      </div>

      <button onClick={generate} style={{ marginTop: 12, background: "linear-gradient(135deg,#f59e0b,#dc2626)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer", width: "100%" }}>
        Generate Emails + Draft
      </button>

      {emails.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <b style={{ fontSize: 13 }}>Probable Emails — Ek select karo:</b>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
            {emails.map(e => (
              <label key={e.email} style={{ display: "flex", gap: 8, alignItems: "center", background: selected === e.email ? "#eef2ff" : "#f8fafc", border: "1px solid #e0e7ff", borderRadius: 10, padding: "9px 12px", cursor: "pointer", fontSize: 13 }}>
                <input type="radio" name="coldEmail" checked={selected === e.email} onChange={() => setSelected(e.email)} />
                <b>{e.email}</b> <span style={{ color: "#64748b" }}>({e.pattern})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {draft && (
        <div style={{ marginTop: 12, background: "#f8fafc", border: "1px solid #e0e7ff", borderRadius: 10, padding: 12 }}>
          <b style={{ fontSize: 12 }}>To: {selected}</b>
          <p style={{ fontSize: 13, fontWeight: 700, margin: "6px 0" }}>{draft.subject}</p>
          <pre style={{ fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap", margin: 0 }}>{draft.body}</pre>
          <button onClick={() => { navigator.clipboard.writeText(`To: ${selected}\nSubject: ${draft.subject}\n\n${draft.body}`); alert("Copied! Gmail me paste karke Resume attach karke bhejo."); }} style={{ marginTop: 10, background: "#22c55e", color: "#fff", border: 0, padding: "9px 14px", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}>Copy Email + Draft</button>
        </div>
      )}
    </div>
  );
}