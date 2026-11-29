import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import StatsCards from "./components/StatsCards";
import JobsTable from "./components/JobsTable";
import BotControl from "./components/BotControl";
import QuestionnaireCard from "./components/QuestionnaireCard";
import ActivityLog from "./components/ActivityLog";
import PortalStats from "./components/PortalStats";
import "./App.css";

const API = "http://localhost:5000/api";

export default function App() {
  const [profile, setProfile] = useState(null);
  const [answers, setAnswers] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [bot, setBot] = useState({ is_running: false, portals: {} });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");

  const loadBase = async () => {
    try {
      const [p, a, s, act, b] = await Promise.all([
        fetch(`${API}/profile`).then(r => r.json()),
        fetch(`${API}/answers`).then(r => r.json()),
        fetch(`${API}/stats`).then(r => r.json()),
        fetch(`${API}/activity`).then(r => r.json()),
        fetch(`${API}/bot/status`).then(r => r.json()),
      ]);
      setProfile(p); setAnswers(a); setStats(s); setActivity(act); setBot(b);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { loadBase(); const t = setInterval(loadBase, 5000); return () => clearInterval(t); }, []);

  useEffect(() => {
    const fetchSearch = async () => {
      try {
        const url = search.trim() ? `${API}/jobs/search?q=${encodeURIComponent(search)}` : `${API}/jobs/search`;
        const j = await fetch(url).then(r => r.json());
        setJobs(j || []);
      } catch (e) {}
    };
    const t = setTimeout(fetchSearch, 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleBot = async (v) => { await fetch(`${API}/bot/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_running: v }) }); loadBase(); };
  const togglePortal = async (name) => { const portals = { ...bot.portals, [name]: !bot.portals[name] }; await fetch(`${API}/bot/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ portals }) }); loadBase(); };
  const applyJob = async (id) => { await fetch(`${API}/jobs/${id}/apply`, { method: "POST" }); loadBase(); };

  if (loading) return <div className="loading">Loading real data from SQL Server...</div>;
  if (!profile || !profile.name) return <div className="loading">Backend not running — Run: python app.py<br/>Then refresh.</div>;

  return (
    <div className="app">
      <Sidebar profile={profile} active={activeNav} setActive={setActiveNav} />
      <div className="main">
        <Header search={search} setSearch={setSearch} isRunning={bot.is_running} quota={stats} />
        <StatsCards stats={stats} />
        <div className="grid">
          <div className="left">
            <PortalStats />
            <JobsTable jobs={jobs} onApply={applyJob} />
            <ActivityLog activity={activity} />
          </div>
          <div className="right">
            <BotControl bot={bot} onToggleBot={toggleBot} onTogglePortal={togglePortal} />
            <QuestionnaireCard answers={answers} />
          </div>
        </div>
      </div>
    </div>
  );
}