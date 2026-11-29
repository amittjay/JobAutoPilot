export default function ActivityLog({ activity }) {
  if (!activity || activity.length === 0) return (<div className="card"><h3>Activity Log</h3><p style={{ color: "#94a3b8" }}>No activity yet.</p></div>);
  return (<div className="card"><h3>Activity Log</h3>{activity.map((a, i) => (<div key={i} className="log"><span>{a.time || ""}</span><p style={{ margin: 0 }}>{a.text}</p></div>))}</div>);
}