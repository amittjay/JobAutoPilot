export default function JobsTable({ jobs, onApply, onView }) {
  const list = jobs || [];
  const badge = (s) => {
    if (s === "APPLIED") return { bg: "#dcfce7", color: "#166534" };
    if (s === "SKIPPED") return { bg: "#fee2e2", color: "#991b1b" };
    return { bg: "#f1f5f9", color: "#475569" };
  };
  const handleView = (j) => { if (onView) onView(j); else if (onApply) onApply(j.id); };
  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ padding: "16px 18px 10px" }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#0f172a" }}>Recent Jobs</h3>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>{list.length} jobs</p>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "#f8fafc" }}>{["Job", "Portal", "Match", "Status", "Invite", ""].map((h) => (<th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: 11, color: "#64748b" }}>{h}</th>))}</tr></thead>
          <tbody>
            {list.map((j) => { const b = badge(j.status); return (
              <tr key={j.id} onClick={() => handleView(j)} style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer" }}>
                <td style={{ padding: "12px 14px" }}><div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{j.title}</div><div style={{ fontSize: 12, color: "#64748b" }}>{j.company} - {j.location || "India"}</div></td>
                <td style={{ padding: "12px 14px", fontSize: 13 }}>{j.portal}</td>
                <td style={{ padding: "12px 14px" }}><b style={{ color: (j.match || 0) >= 80 ? "#16a34a" : "#dc2626" }}>{j.match}%</b></td>
                <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, fontWeight: 800, background: b.bg, color: b.color, padding: "4px 9px", borderRadius: 999 }}>{j.status || "-"}</span></td>
                <td style={{ padding: "12px 14px", fontSize: 13 }}>{j.invite ? "Yes" : "-"}</td>
                <td style={{ padding: "12px 14px", textAlign: "right" }}><button onClick={(e) => { e.stopPropagation(); handleView(j); }} style={{ background: "#0f172a", color: "#fff", border: "none", padding: "7px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>View</button></td>
              </tr>
            ); })}
            {list.length === 0 && <tr><td colSpan={6} style={{ padding: 20, textAlign: "center", color: "#64748b" }}>No jobs yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}