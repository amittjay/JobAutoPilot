export default function ActivityLog({ activity }) {
  const list = activity || [];
  return (
    <div style={{ background: "#fff", border: "1px solid #e5e9f0", borderRadius: 16, padding: 18, boxShadow: "0 1px 2px rgba(16,24,40,.06), 0 10px 28px rgba(16,24,40,.06)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#0f172a" }}>Activity Log</h3>
        <span style={{ fontSize: 11, fontWeight: 800, background: "#f1f5f9", color: "#475569", padding: "4px 9px", borderRadius: 999 }}>{list.length} events</span>
      </div>
      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 0 }}>
        {list.slice(0, 20).map((a, i) => (
          <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: i === Math.min(list.length, 20) - 1 ? "none" : "1px solid #f1f5f9" }}>
            <div style={{ width: 8, height: 8, minWidth: 8, borderRadius: 999, background: "#22c55e", marginTop: 6, boxShadow: "0 0 0 4px #dcfce7" }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, color: "#0f172a", fontWeight: 500, lineHeight: 1.45 }}>{typeof a === "string" ? a : (a.text || a.message || JSON.stringify(a))}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>Now • Auto Apply</div>
            </div>
          </div>
        ))}
        {list.length === 0 && <p style={{ fontSize: 13, color: "#64748b" }}>No activity yet</p>}
      </div>
    </div>
  );
}