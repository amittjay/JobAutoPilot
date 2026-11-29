import { useState } from "react";
export default function JobsTable({ jobs, onApply }) {
  const [detail, setDetail] = useState(null);
  const openDetail = async (id) => { const d = await fetch(`http://localhost:5000/api/jobs/${id}`).then(r => r.json()); setDetail(d); };
  if (!jobs || jobs.length === 0) return (<div className="card"><div className="card-head"><h3>Recent Jobs</h3><span>0 jobs</span></div><div style={{ padding: "28px 0", textAlign: "center", color: "#94a3b8" }}><p style={{ fontSize: "18px", color: "#fff", margin: "0 0 8px" }}>No jobs yet</p><p style={{ margin: 0 }}>Run your bot — jobs will appear here automatically from SQL Server.</p></div></div>);
  return (
    <div className="card">
      <div className="card-head"><h3>Recent Jobs — Click a row to see Why Skipped / Questions Filled</h3><span>{jobs.length} jobs</span></div>
      <table><thead><tr><th>Job</th><th>Portal</th><th>Match</th><th>Status</th><th>Invite</th><th></th></tr></thead>
      <tbody>{jobs.map(j => (
        <tr key={j.id} onClick={() => openDetail(j.id)} style={{ cursor: "pointer" }}>
          <td><b>{j.title}</b><br /><small>{j.company} • {j.location}</small></td>
          <td><span className="portal">{j.portal}</span></td>
          <td><b className={j.match > 80 ? "green" : "grey"}>{j.match}%</b></td>
          <td><span className={`status ${j.status}`}>{j.status}</span></td>
          <td>{j.invite ? "📩 Yes" : "—"}</td>
          <td>{j.status !== "APPLIED" && j.match > 80 ? <button className="btn-apply" onClick={(e) => { e.stopPropagation(); onApply(j.id); }}>Apply Now</button> : <span>View →</span>}</td>
        </tr>
      ))}</tbody></table>
      {detail && (
        <div style={{ marginTop: "16px", background: "rgba(0,0,0,0.25)", padding: "16px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.12)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>{detail.title} @ {detail.company}</h3>
            <button onClick={() => setDetail(null)} style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "8px", cursor: "pointer" }}>✕ Close</button>
          </div>
          <p><b>Portal:</b> {detail.portal} | <b>Status:</b> {detail.status} | <b>Match:</b> {detail.match}% | <b>Invite:</b> {detail.invite ? `Yes from ${detail.recruiter}` : "No"}</p>
          {detail.skip_reason && <p style={{ background: "#7f1d1d", padding: "10px", borderRadius: "10px" }}><b>❌ Why Skipped:</b> {detail.skip_reason}</p>}
          {detail.questions && <div><b>✅ Questions Filled:</b><pre style={{ whiteSpace: "pre-wrap", background: "#0f172a", padding: "10px", borderRadius: "10px", fontSize: "13px" }}>{detail.questions.split("|").join("\n")}</pre></div>}
          {!detail.questions && detail.status === "APPLIED" && <p style={{ color: "#94a3b8" }}>No questions were asked for this job.</p>}
          {detail.applied_at && <p><b>Applied At:</b> {detail.applied_at}</p>}
        </div>
      )}
    </div>
  );
}