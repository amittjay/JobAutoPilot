import { useEffect, useState } from "react";

export default function CalendarCard({ API }) {
  const [cfg, setCfg] = useState(null);
  const [date, setDate] = useState("2026-12-03");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Senior Full Stack Developer");
  const [slots, setSlots] = useState([]);
  const [draft, setDraft] = useState(null);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch(`${API}/calendar/config`).then(r => r.json()).then(setCfg).catch(() => setCfg(null));
  }, [API]);

  const loadSlots = async () => {
    const r = await fetch(`${API}/calendar/free-slots?date=${date}`).then(r => r.json());
    setSlots(r.free_slots || []);
  };

  const genReply = async () => {
    if (!company) return alert("Company bharo");
    const r = await fetch(`${API}/calendar/reply`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, role, date })
    }).then(r => r.json());
    setDraft(r);
  };

  const createEvent = async () => {
    if (!selected) return alert("Ek slot select karo");
    const r = await fetch(`${API}/calendar/create`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, role, slot_time: selected, jd_notes: `Company: ${company}, Role: ${role}` })
    }).then(r => r.json());
    alert(r.message || "Event Created!");
  };

  if (!cfg) return <div style={{ padding: 14 }}>Loading Calendar...</div>;

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>📅 Module 6 — Calendar + Slot Negotiator</h3>
      <p style={{ fontSize: 13, color: "#64748b", margin: "6px 0 0" }}>
        Timezone {cfg.timezone} • Working 09:00-18:00 • Slot {cfg.slot_duration_mins} mins • Status: {cfg.enabled ? "Enabled" : "Disabled"}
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
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <button onClick={loadSlots} style={{ flex: 1, background: "#3b82f6", color: "#fff", border: 0, padding: "11px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Check Free Slots</button>
          <button onClick={genReply} style={{ flex: 1, background: "linear-gradient(135deg,#f59e0b,#dc2626)", color: "#fff", border: 0, padding: "11px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Generate Reply</button>
        </div>
      </div>

      {slots.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <b style={{ fontSize: 13 }}>Free Slots ({slots.length}): Select ek → Create Event</b>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {slots.map(s => (
              <button key={s.time} onClick={() => setSelected(s.time)} style={{ padding: "7px 12px", borderRadius: 999, border: selected === s.time ? "2px solid #4f46e5" : "1px solid #e2e8f0", background: selected === s.time ? "#eef2ff" : "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>{s.display}</button>
            ))}
          </div>
          <button onClick={createEvent} style={{ marginTop: 10, background: "#22c55e", color: "#fff", border: 0, padding: "10px 16px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Create Calendar Event — {selected || "Select Slot"}</button>
        </div>
      )}

      {draft && (
        <div style={{ marginTop: 12, background: "#f8fafc", border: "1px solid #e0e7ff", borderRadius: 10, padding: 12 }}>
          <b style={{ fontSize: 12 }}>Reply Draft:</b>
          <p style={{ fontSize: 13, fontWeight: 700, margin: "6px 0" }}>{draft.subject}</p>
          <pre style={{ fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap", margin: 0 }}>{draft.body}</pre>
          <button onClick={() => { navigator.clipboard.writeText(`${draft.subject}\n\n${draft.body}`); alert("Copied!"); }} style={{ marginTop: 8, background: "#22c55e", color: "#fff", border: 0, padding: "9px 14px", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}>Copy Reply</button>
        </div>
      )}
    </div>
  );
}