import { useState, useEffect } from "react";
const API = "http://localhost:5000/api";

export default function PortfolioCard({ selectedJob }) {
  const [data, setData] = useState(null);
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch(`${API}/portfolio/list`).then(r => r.json()).then(setData).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedJob?.jd) setJd(selectedJob.jd);
    else if (selectedJob?.jd_text) setJd(selectedJob.jd_text);
  }, [selectedJob]);

  const toggle = async () => {
    await fetch(`${API}/portfolio/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: !data.enabled }) });
    const d = await fetch(`${API}/portfolio/list`).then(r => r.json());
    setData(d);
  };

  const testMatch = async () => {
    const r = await fetch(`${API}/portfolio/match`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jd }) }).then(r => r.json());
    setResult(r);
  };

  if (!data) return <div style={{ padding: 16 }}>Loading Portfolio...</div>;

  return (
    <div style={{ background: "linear-gradient(135deg,#ffffff,#fef9c3)", border: "1px solid #fde68a", borderRadius: 16, padding: 18, marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <b style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>💼 Module 3: GitHub / Portfolio Matcher</b>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Picks top 2 projects matching JD stack, injects into Cover Letter.</div>
        </div>
        <button onClick={toggle} style={{ background: data.enabled ? "linear-gradient(135deg,#eab308,#f97316)" : "#94a3b8", color: "#fff", border: 0, padding: "9px 16px", borderRadius: 999, fontWeight: 800, fontSize: 12, cursor: "pointer" }}>{data.enabled ? "● MATCHER ON" : "○ MATCHER OFF"}</button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
        <label style={{ fontSize: 12, fontWeight: 800, color: "#92400e" }}>Paste JD to test — or select a job from Applications:</label>
        <textarea value={jd} onChange={e => setJd(e.target.value)} rows={4} placeholder="Paste JD here — e.g. We need Python, FastAPI, React, Docker..." style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #fde68a", fontSize: 13, boxSizing: "border-box" }} />
        <button onClick={testMatch} style={{ background: "#0f172a", color: "#fff", border: 0, padding: "11px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Match Top 2 Projects →</button>
      </div>

      {result && (
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          {result.top2.map((p, i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #fde68a", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <b style={{ fontSize: 14, color: "#0f172a" }}>#{i + 1} {p.title}</b>
                <span style={{ background: "#fef9c3", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999 }}>Score: {p.score} • Matched: {p.matched_stack.join(", ") || "Fallback"}</span>
              </div>
              <div style={{ fontSize: 13, color: "#334155", marginTop: 4 }}>{p.impact}</div>
              <div style={{ fontSize: 12, color: "#2563eb", marginTop: 4, wordBreak: "break-all" }}>{p.url}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>Stack: {p.stack.join(", ")}</div>
            </div>
          ))}
          <div style={{ background: "#fefce8", border: "1px dashed #facc15", borderRadius: 10, padding: "12px", fontSize: 12, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
            <b>Injected Block (goes into Cover Letter):</b>
            {result.block}
          </div>
        </div>
      )}

      <details style={{ marginTop: 14 }}>
        <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 13, color: "#92400e" }}>Your {data.projects.length} Projects — Click to view</summary>
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
          {data.projects.map(p => (
            <div key={p.id} style={{ background: "#fff", padding: "10px 12px", borderRadius: 10, fontSize: 13 }}>
              <b>{p.title}</b> — {p.impact} <div style={{ fontSize: 12, color: "#2563eb" }}>{p.url}</div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}