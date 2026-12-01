import { useEffect, useState } from "react";

export default function ABTestCard({ API }) {
  const [cfg, setCfg] = useState(null);
  const [report, setReport] = useState(null);

  const load = () => {
    fetch(`${API}/ab-test/config`).then(r => r.json()).then(setCfg).catch(() => setCfg(null));
    fetch(`${API}/ab-test/report`).then(r => r.json()).then(setReport).catch(() => setReport(null));
  };

  useEffect(() => { load(); }, [API]);

  if (!cfg) return <div style={{ padding: 14 }}>Loading A/B Testing...</div>;

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>📊 Module 9 — Resume A/B Testing & Analytics</h3>
      <p style={{ fontSize: 13, color: "#64748b", margin: "6px 0 0" }}>
        Sunday Report • Kaunsi resume sabse zyada Interview la rahi hai • Rejection me kaunsi skill missing thi
      </p>

      <button onClick={load} style={{ marginTop: 12, background: "#4f46e5", color: "#fff", border: 0, padding: "10px 16px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Refresh Sunday Report</button>

      {report && (
        <div style={{ marginTop: 14 }}>
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 12 }}>
            <b>🏆 Best Resume: {report.best_variant}</b>
            <p style={{ fontSize: 13, margin: "6px 0 0", lineHeight: 1.6 }}>{report.recommendation}</p>
            <p style={{ fontSize: 12, color: "#64748b", margin: "6px 0 0" }}>Total Applications: {report.total_applications} • Generated: {report.generated_at} • Report Day: {report.report_day}</p>
          </div>

          <h4 style={{ margin: "14px 0 8px" }}>Per Variant Conversion</h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            {report.variants?.map(v => (
              <div key={v.variant} style={{ background: v.variant === report.best_variant ? "#eef2ff" : "#f8fafc", border: v.variant === report.best_variant ? "2px solid #4f46e5" : "1px solid #e0e7ff", borderRadius: 12, padding: 12, textAlign: "center" }}>
                <b style={{ fontSize: 13 }}>{v.variant}</b>
                <p style={{ fontSize: 12, margin: "6px 0 0" }}>Total: {v.total} • Replied: {v.replied} • Interview: {v.interviewed}</p>
                <p style={{ fontSize: 13, fontWeight: 800, margin: "6px 0 0", color: "#4f46e5" }}>Reply: {v.reply_rate}% • Interview: {v.interview_rate}%</p>
                {v.variant === report.best_variant && <span style={{ fontSize: 11, background: "#22c55e", color: "#fff", padding: "3px 8px", borderRadius: 999 }}>BEST — Use This</span>}
              </div>
            ))}
          </div>

          <h4 style={{ margin: "14px 0 8px" }}>Missing Skills in Rejections</h4>
          {report.missing_skills?.length > 0 ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {report.missing_skills.map(m => (
                <span key={m.skill} style={{ background: "#fef3c7", border: "1px solid #fcd34d", padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>{m.skill} — {m.count} rejections</span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "#64748b" }}>No missing skills — sab rejections me skill issue nahi tha.</p>
          )}
        </div>
      )}
    </div>
  );
}