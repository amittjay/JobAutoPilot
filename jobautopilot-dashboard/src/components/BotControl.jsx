export default function BotControl({ bot, onToggleBot, onTogglePortal }) {
  if (!bot) return null;
  return (
    <div className="card">
      <h3>Bot Control</h3>
      <button className={bot.is_running ? "btn-pause" : "btn-start"} onClick={() => onToggleBot(!bot.is_running)}>{bot.is_running ? "Pause Bot" : "Start Bot"}</button>
      <h4 style={{ margin: "16px 0 8px" }}>Portals</h4>
      {Object.entries(bot.portals || {}).map(([name, on]) => (
        <label key={name} className="toggle-row"><span>{name}</span><span style={{ display: "flex", gap: "8px", alignItems: "center" }}><input type="checkbox" checked={!!on} onChange={() => onTogglePortal(name)} /><span>{on ? "ON" : "OFF"}</span></span></label>
      ))}
      <div className="rule-box"><b>Matching Rule</b><p style={{ margin: "6px 0 4px" }}>YOUR-SKILLS-ONLY + &gt;80%</p><small>WPF / WCF / T-SQL ignored - not counted</small></div>
    </div>
  );
}