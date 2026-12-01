import { useEffect, useState } from "react";

export default function NetworkingCard({ API }) {
  const [cfg, setCfg] = useState(null);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Technical Recruiter");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch(`${API}/networking/config`).then(r => r.json()).then(setCfg).catch(() => setCfg(null));
  }, [API]);

  const genNote = async () => {
    if (!name || !company) return alert("Enter Name + Company");
    const r = await fetch(`${API}/networking/note`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, company, role })
    }).then(r => r.json());
    setNote(r.note);
  };

  if (!cfg) return <div style={{ padding: 14 }}>Loading Networking...</div>;

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>🤝 Module 4 — Networking</h3>
      <p style={{ fontSize: 13, color: "#64748b", margin: "6px 0 0" }}>
        Max {cfg.max_per_day}/day • Note max {cfg.note_max_chars} chars • Drafts only, never auto-send
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Person Name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Sharma" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Company</label>
          <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. 【entity-Infosys¦canonical_name=Infosys】" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Role</label>
          <select value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff" }}>
            {cfg.roles.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      <button onClick={genNote} style={{ marginTop: 12, background: "linear-gradient(135deg,#3b82f6,#4f46e5)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer", width: "100%" }}>
        Generate Connection Note
      </button>

      {note && (
        <div style={{ marginTop: 12, background: "#f8fafc", border: "1px solid #e0e7ff", borderRadius: 10, padding: 12 }}>
          <b style={{ fontSize: 12 }}>Preview ({note.length}/300):</b>
          <p style={{ fontSize: 13, lineHeight: 1.6, margin: "6px 0 0" }}>{note}</p>
          <button onClick={() => { navigator.clipboard.writeText(note); setMsg("Copied! Paste in LinkedIn."); }} style={{ marginTop: 8, background: "#22c55e", color: "#fff", border: 0, padding: "9px 14px", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}>Copy Note</button>
          {msg && <span style={{ marginLeft: 8, fontSize: 12, color: "#166534" }}>{msg}</span>}
        </div>
      )}

      <div style={{ marginTop: 12, display: "flex", gap: 8, fontSize: 12, color: "#64748b" }}>
        <span style={{ background: "#eef2ff", padding: "6px 10px", borderRadius: 999 }}>Sent Today: 0 / {cfg.max_per_day}</span>
        <span style={{ background: "#f0fdf4", padding: "6px 10px", borderRadius: 999 }}>Status: {cfg.enabled ? "Enabled" : "Disabled"}</span>
      </div>
    </div>
  );
}