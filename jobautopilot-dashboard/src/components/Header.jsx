export default function Header({ search, setSearch, isRunning, quota }) {
  const quick = ["Python Full Stack", "Senior Python", "ASP.NET Core", ".NET Full Stack", "Angular Developer", "Python Developer"];
  return (
    <header className="header" style={{ flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", gap: "12px", width: "100%" }}>
        <input placeholder="Search jobs, company, portal... (SQL LIKE)" value={search} onChange={(e) => setSearch(e.target.value)} className="search" />
        <div className="header-right">
          <span className="quota">Daily Quota: {quota?.quota_used ?? 0} / {quota?.quota_limit ?? 40}</span>
          <span className={isRunning ? "pill green" : "pill amber"}>{isRunning ? "● RUNNING" : "● PAUSED"}</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {quick.map(t => (<button key={t} onClick={() => setSearch(t)} style={{ background: "#1e293b", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", padding: "6px 12px", borderRadius: "999px", cursor: "pointer", fontSize: "12px" }}>{t}</button>))}
        <button onClick={() => setSearch("")} style={{ background: "#065f46", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "999px", cursor: "pointer", fontSize: "12px" }}>Show My Wishlist</button>
      </div>
    </header>
  );
}