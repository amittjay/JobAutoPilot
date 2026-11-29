export default function StatsCards({ stats }) {
  if (!stats) return null;
  const items = [
    { label: "Jobs Scanned", value: stats.scanned, sub: "From SQL Jobs table" },
    { label: "Applied", value: stats.applied, sub: "Status = APPLIED" },
    { label: "Match >80%", value: stats.matched, sub: "YOUR-SKILLS-ONLY" },
    { label: "Interviews", value: stats.interviews, sub: "Interview flag" },
  ];
  return (<div className="stats">{items.map((s) => (<div key={s.label} className="stat-card"><small>{s.label}</small><h2>{s.value}</h2><span>{s.sub}</span></div>))}</div>);
}