import { useState, useEffect } from "react";
export default function PortalStats() {
  const [data, setData] = useState([]);
  const [naukri, setNaukri] = useState(null);
  const [selectedPortal, setSelectedPortal] = useState("All");
  useEffect(() => {
    fetch("http://localhost:5000/api/portal-stats").then(r => r.json()).then(setData);
    fetch("http://localhost:5000/api/naukri-summary").then(r => r.json()).then(setNaukri);
    const t = setInterval(() => { fetch("http://localhost:5000/api/portal-stats").then(r => r.json()).then(setData); }, 5000);
    return () => clearInterval(t);
  }, []);
  if (!data.length) return <div className="card"><h3>Portal Wise Report</h3><p style={{color:"#94a3b8"}}>No jobs yet in SQL.</p></div>;
  const filtered = selectedPortal === "All" ? data : data.filter(d => d.portal === selectedPortal);
  return (
    <div className="card">
      <div className="card-head"><h3>Portal Wise Report</h3>
        <select value={selectedPortal} onChange={e => setSelectedPortal(e.target.value)} style={{ background: "#1e293b", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", padding: "6px 10px", borderRadius: "8px" }}>
          <option value="All">All Portals</option>{data.map(d => <option key={d.portal} value={d.portal}>{d.portal}</option>)}
        </select>
      </div>
      {naukri && (
        <div style={{ background: "linear-gradient(135deg,#065f46,#059669)", padding: "14px", borderRadius: "14px", margin: "12px 0" }}>
          <b>Naukri Summary</b>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginTop: "10px", textAlign: "center" }}>
            <div><div style={{ fontSize: "22px", fontWeight: 900 }}>{naukri.total}</div><small>Scanned</small></div>
            <div><div style={{ fontSize: "22px", fontWeight: 900 }}>{naukri.applied}</div><small>Applied ({naukri.apply_ratio}%)</small></div>
            <div><div style={{ fontSize: "22px", fontWeight: 900 }}>{naukri.invites}</div><small>Invites Received</small></div>
            <div><div style={{ fontSize: "22px", fontWeight: 900 }}>{naukri.invite_applied}</div><small>Invites Applied ({naukri.invite_apply_ratio}%)</small></div>
          </div>
        </div>
      )}
      <table><thead><tr><th>Portal</th><th>Total</th><th>Applied</th><th>Skipped</th><th>Invites</th><th>Apply Ratio</th><th>Avg Match</th></tr></thead>
      <tbody>{filtered.map(d => (
        <tr key={d.portal}><td><b>{d.portal}</b></td><td>{d.total}</td><td><span className="status APPLIED">{d.applied}</span></td><td><span className="status SKIPPED">{d.skipped}</span></td><td>{d.invites} 📩</td>
        <td><div style={{ background: "#1e293b", height: "10px", borderRadius: "999px", overflow: "hidden", width: "100px" }}><div style={{ width: `${d.apply_ratio}%`, height: "100%", background: "linear-gradient(90deg,#10b981,#06b6d4)" }} /></div><small>{d.apply_ratio}%</small></td><td>{d.avg_match}%</td></tr>
      ))}</tbody></table>
    </div>
  );
}