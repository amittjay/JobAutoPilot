export default function Header({ search, setSearch, isRunning, onSelectChip, activeChip }) {
  const chips = ["Python Full Stack", "Senior Python", "ASP.NET Core", ".NET Full Stack", "Angular Developer", "Python Developer"];
  return (
    <div style={{ background: "linear-gradient(180deg,#ffffff,#fcfdff)", border: "1px solid #e5e9f0", borderRadius: 16, padding: "16px 18px", boxShadow: "0 1px 2px rgba(16,24,40,.06), 0 10px 28px rgba(16,24,40,.06)", marginBottom: 16 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260, display: "flex", alignItems: "center", gap: 10, background: "#f8fafc", border: "1px solid #e5e9f0", borderRadius: 999, padding: "10px 16px" }}>
          <span>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs, company, portal... (SQL LIKE)" style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: 14, color: "#0f172a" }} />
          {search && <button onClick={() => { setSearch(""); onSelectChip && onSelectChip(""); }} style={{ border: "none", background: "#e2e8f0", borderRadius: 999, padding: "3px 9px", fontSize: 11, fontWeight: 800, cursor: "pointer" }}>✕ Clear</button>}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 700, background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "8px 12px", borderRadius: 999, color: "#334155" }}>Daily Quota: 0 / 40</span>
          <span style={{ fontSize: 12, fontWeight: 800, background: isRunning ? "#dcfce7" : "#fee2e2", color: isRunning ? "#166534" : "#991b1b", padding: "8px 12px", borderRadius: 999 }}>{isRunning ? "● RUNNING" : "● PAUSED"}</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, alignItems: "center" }}>
        {chips.map((c) => {
          const active = activeChip === c;
          return (
            <button key={c} onClick={() => { setSearch(c); onSelectChip && onSelectChip(c); }} style={{ fontSize: 12, fontWeight: 700, background: active ? "#0f172a" : "#f8fafc", color: active ? "#fff" : "#334155", border: `1px solid ${active ? "#0f172a" : "#e5e9f0"}`, padding: "7px 12px", borderRadius: 999, cursor: "pointer", transition: "all .15s" }}>
              {c}
            </button>
          );
        })}
        <button onClick={() => { setSearch(""); onSelectChip && onSelectChip("WISHLIST"); }} style={{ fontSize: 12, fontWeight: 800, background: "#22c55e", color: "#fff", border: "none", padding: "7px 13px", borderRadius: 999, cursor: "pointer" }}>⭐ Show My Wishlist</button>
      </div>
      {activeChip && activeChip !== "WISHLIST" && <div style={{ marginTop: 10, fontSize: 12, color: "#64748b" }}>Filtering by: <b style={{ color: "#0f172a" }}>{activeChip}</b> — click again / Clear to show all</div>}
    </div>
  );
}