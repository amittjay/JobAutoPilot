import { useEffect, useState } from "react";

export default function MockCard({ API }) {
  const [cfg, setCfg] = useState(null);
  const [jobId, setJobId] = useState("job_1");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Senior Full Stack Developer");
  const [jd, setJd] = useState("Python Flask React SQL Server Docker Azure REST API");
  const [currentQ, setCurrentQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [lastScore, setLastScore] = useState(null);
  const [finished, setFinished] = useState(null);
  const [qNum, setQNum] = useState(0);

  useEffect(() => {
    fetch(`${API}/mock/config`).then(r => r.json()).then(setCfg).catch(() => setCfg(null));
  }, [API]);

  const start = async () => {
    if (!company) return alert("Company bharo");
    const r = await fetch(`${API}/mock/start`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: jobId, company, role, jd_text: jd })
    }).then(r => r.json());
    setCurrentQ(r.question || "");
    setQNum(1);
    setFinished(null);
    setFeedback("");
    setLastScore(null);
    setAnswer("");
  };

  const submit = async () => {
    if (!answer.trim()) return alert("Answer likho");
    const r = await fetch(`${API}/mock/answer`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: jobId, answer })
    }).then(r => r.json());
    if (r.finished) {
      setFinished(r);
      setCurrentQ("");
    } else {
      setCurrentQ(r.question || "");
      setQNum(r.current + 1);
      setFeedback(r.feedback || "");
      setLastScore(r.last_score);
    }
    setAnswer("");
  };

  if (!cfg) return <div style={{ padding: 14 }}>Loading Mock Interviewer...</div>;

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>🎤 Module 8 — Mock Interviewer (Telegram: {cfg.telegram_command})</h3>
      <p style={{ fontSize: 13, color: "#64748b", margin: "6px 0 0" }}>
        Bot Hiring Manager banega • {cfg.questions_per_session} sawal ek-ek karke • Har answer pe score + feedback • Last me Readiness Score
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Job ID</label>
          <input value={jobId} onChange={e => setJobId(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Company</label>
          <input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. 【entity-Infosys¦canonical_name=Infosys】" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Role + JD</label>
          <input value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box", marginBottom: 8 }} />
          <textarea value={jd} onChange={e => setJd(e.target.value)} rows={2} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} />
        </div>
      </div>

      <button onClick={start} style={{ marginTop: 12, background: "linear-gradient(135deg,#ec4899,#7c3aed)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer", width: "100%" }}>
        Start Mock Interview — /mock_interview {jobId}
      </button>

      {currentQ && (
        <div style={{ marginTop: 14, background: "#f8fafc", border: "1px solid #e0e7ff", borderRadius: 10, padding: 12 }}>
          <b style={{ fontSize: 13 }}>Q{qNum}/{cfg.questions_per_session}: {currentQ}</b>
          <textarea value={answer} onChange={e => setAnswer(e.target.value)} rows={4} placeholder="STAR format me jawab likho: Situation, Task, Action, Result + numbers..." style={{ width: "100%", marginTop: 8, padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box", lineHeight: 1.6 }} />
          <button onClick={submit} style={{ marginTop: 8, background: "#22c55e", color: "#fff", border: 0, padding: "10px 16px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Submit Answer → Next Question</button>
          {feedback && <p style={{ fontSize: 12, color: "#166534", margin: "8px 0 0" }}>Last Score: {lastScore}/100 — {feedback}</p>}
        </div>
      )}

      {finished && (
        <div style={{ marginTop: 14, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 14, textAlign: "center" }}>
          <h3 style={{ margin: 0 }}>Mock Finished! Score: {finished.score}/100</h3>
          <p style={{ margin: "6px 0 0" }}>{finished.verdict}</p>
          <p style={{ fontSize: 12, color: "#64748b", margin: "6px 0 0" }}>Per Question: {finished.per_question?.join(" | ")}</p>
          <button onClick={start} style={{ marginTop: 10, background: "#4f46e5", color: "#fff", border: 0, padding: "10px 16px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Retry Mock</button>
        </div>
      )}
    </div>
  );
}