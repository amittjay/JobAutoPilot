export default function Sidebar({ profile, active, setActive }) {
  const nav = ["Dashboard", "Jobs", "Applications", "Matching", "Questionnaire", "Settings"];
  const india = profile?.india_compensation || {};
  const initials = (profile?.name || "AT").split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase();
  return (
    <aside className="sidebar">
      <div className="logo">✈️ Job<span>AutoPilot</span></div>
      <nav>{nav.map((n) => (<button key={n} className={active === n ? "nav-btn active" : "nav-btn"} onClick={() => setActive(n)}>{n}</button>))}</nav>
      <div className="profile-card">
        <div className="avatar">{initials}</div>
        <b>{profile?.name || "-"}</b>
        <small>{profile?.title || "Senior Full Stack Developer"}</small>
        <small>{profile?.location || "-"}</small>
        <div className="profile-meta"><span>{profile?.experience || "-"}</span><span>{profile?.location || "-"}</span></div>
        <div className="profile-meta"><span>{india.current_ctc_lpa ? `${india.current_ctc_lpa} LPA → ${india.expected_ctc_lpa} LPA` : "-"}</span><span>{india.notice_period || ""}</span></div>
        <div className="profile-meta" style={{ color: "#94a3b8" }}><span>{profile?.email || ""}</span></div>
      </div>
    </aside>
  );
}