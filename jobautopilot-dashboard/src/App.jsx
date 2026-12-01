import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import StatsCards from "./components/StatsCards";
import JobsTable from "./components/JobsTable";
import BotControl from "./components/BotControl";
import QuestionnaireCard from "./components/QuestionnaireCard";
import ActivityLog from "./components/ActivityLog";
import "./App.css";
import ExtraTools from "./components/ExtraTools";
import HighValueTools from "./components/HighValueTools";
import PolishTools from "./components/PolishTools";
import ShieldCard from "./components/ShieldCard";
import Profiles2Card from "./components/Profiles2Card";
import ShieldSummary from "./components/ShieldSummary";
import PortfolioCard from "./components/PortfolioCard";
import NetworkingCard from "./components/NetworkingCard";
import ColdEmailCard from "./components/ColdEmailCard";
import CalendarCard from "./components/CalendarCard";
import PrepCard from "./components/PrepCard";
import MockCard from "./components/MockCard";
import ABTestCard from "./components/ABTestCard";
const API = "http://localhost:5000/api";

const PORTALS = [
  { id: "na" + "ukri", name: "Na" + "ukri", icon: "N" },
  { id: "link" + "edin", name: "Linked" + "In", icon: "L" },
  { id: "in" + "deed", name: "In" + "deed", icon: "I" },
  { id: "hirist", name: "Hirist", icon: "H" },
  { id: "foundit", name: "Foundit", icon: "F" },
  { id: "instahyre", name: "Instahyre", icon: "S" },
  { id: "wellfound", name: "Wellfound", icon: "W" },
  { id: "himalayas", name: "Himalayas", icon: "M" },
];
export default function App() {
  const [profile, setProfile] = useState(null);
  const [answers, setAnswers] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobsCount, setJobsCount] = useState(0);
  const [dashJobs, setDashJobs] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [bot, setBot] = useState({ is_running: false, portals: {} });
  const [portalSessions, setPortalSessions] = useState({});
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedJob, setSelectedJob] = useState(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [settings, setSettings] = useState({ smtp: "tiwari.amitk.in@gmail.com", dailyLimit: 20, scheduleStart: "09:00", scheduleEnd: "18:00", autoFollowup: true });
  const [actionMsg, setActionMsg] = useState("");
  const [drafts, setDrafts] = useState([]);
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [draftDays, setDraftDays] = useState("All");
  const [draftCompany, setDraftCompany] = useState("");
  const [draftSearch, setDraftSearch] = useState("");
  const [draftStatus, setDraftStatus] = useState("All");
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [appDays, setAppDays] = useState("All");
  const [appCompany, setAppCompany] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [recheckInfo, setRecheckInfo] = useState(null);
  const [minCtc, setMinCtc] = useState(28);
  const [companyList, setCompanyList] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [jobResume, setJobResume] = useState("");
  const [dupResult, setDupResult] = useState(null);
  const [dupCheckLoading, setDupCheckLoading] = useState(false);
  const [followups, setFollowups] = useState({ day4: [], day7: [], no_response: [], counts: { day4: 0, day7: 0, no_response: 0 } });
  const [activeFollowTab, setActiveFollowTab] = useState("day4");
  const [interviews, setInterviews] = useState([]);
  const [report, setReport] = useState({ today_applied: 0, today_skipped: 0, today_drafts: 0, followups_sent: 0, interviews: 0, last7: [], by_portal: [], gte80: 0, lt80: 0 });
  const [activeChip, setActiveChip] = useState("");
  const nav = String(activeNav || "").toLowerCase();
  const isActivityLogs = activeNav === "Activity Logs";
  const isDashboard = nav.includes("dashboard");
const isShield = activeNav === "Shield & Profiles";  const isApplications = nav.includes("application");
  const isDrafts = nav.includes("draft") || nav.includes("email");
const isProfiles = activeNav === "Profiles" || activeNav === "Profiles and CV";
  const isFollowups = nav.includes("follow");
  const isInterviews = nav.includes("interview") || nav.includes("pipeline") || nav.includes("kanban");
  const isReport = nav.includes("report") || nav.includes("analytics") || nav.includes("daily");
  const isLogs = nav.includes("log");
  const isSettings = nav.includes("setting");
  const loadBase = async () => {
    try {
      const [p, a, s, act, b, prof, lg, ps] = await Promise.all([
        fetch(`${API}/profile`).then(r => r.json()),
        fetch(`${API}/answers`).then(r => r.json()),
        fetch(`${API}/stats`).then(r => r.json()),
        fetch(`${API}/activity`).then(r => r.json()),
        fetch(`${API}/bot/status`).then(r => r.json()),
        fetch(`${API}/profiles`).then(r => r.json()).catch(() => []),
        fetch(`${API}/logs`).then(r => r.json()).catch(() => ({ logs: [] })),
        fetch(`${API}/portals/status`).then(r => r.json()).catch(() => ({ sessions: {} })),
      ]);
      setProfile(p); setAnswers(a); setStats(s); setActivity(act); setBot(b);
      setProfiles(Array.isArray(prof) ? prof : []);
      setLogs(lg.logs || []);
      setPortalSessions(ps.sessions || ps.status || {});
    } catch (e) { console.error(e); }
    setLoading(false);
  };
  useEffect(() => { loadBase(); const t = setInterval(loadBase, 5000); return () => clearInterval(t); }, []);
 useEffect(() => {
  fetch(`${API}/jobs/search`)
    .then(r => r.json())
    .then(d => {
      const list = Array.isArray(d) ? d : (d.jobs || []);
      setDashJobs(list);
      setJobsCount(list.length);
    })
    .catch(() => {});
}, []);
  useEffect(() => {
    fetch(`${API}/settings/salary`).then(r => r.json()).then(d => { if (d.MinCTC_LPA) setMinCtc(d.MinCTC_LPA); }).catch(() => {});
    fetch(`${API}/company-list`).then(r => r.json()).then(d => setCompanyList(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);
  useEffect(() => { fetch(`${API}/resumes`).then(r => r.json()).then(d => setResumes(d.resumes || [])).catch(() => {}); }, []);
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
  const loadDrafts = async () => {
    try {
      const q = new URLSearchParams({ days: draftDays, company: draftCompany, search: draftSearch, status: draftStatus });
      const d = await fetch(`${API}/drafts?${q.toString()}`).then(r => r.json());
      setDrafts(Array.isArray(d) ? d : []);
    } catch (e) { console.error(e); }
  };
  useEffect(() => { if (isDrafts) loadDrafts(); }, [isDrafts, draftDays, draftCompany, draftSearch, draftStatus]);
  const loadFollowups = async () => { try { const d = await fetch(`${API}/followups/list`).then(r => r.json()); setFollowups(d); } catch (e) {} };
  useEffect(() => { if (isFollowups) loadFollowups(); }, [isFollowups]);
  const loadInterviews = async () => { try { const d = await fetch(`${API}/interviews`).then(r => r.json()); setInterviews(Array.isArray(d) ? d : []); } catch (e) {} };
  useEffect(() => { if (isInterviews) loadInterviews(); }, [isInterviews]);
  const loadReport = async () => { try { const d = await fetch(`${API}/report/daily`).then(r => r.json()); setReport(d); } catch (e) {} };
  useEffect(() => { if (isReport) loadReport(); }, [isReport]);
  const getDuplicateBadge = (job) => {
    const reason = String(job.match_reason || job.skip_reason || "");
    if (reason.includes("DUPLICATE_SAME_WEEK") || reason.includes("DUPLICATE_NO_DATE")) return { text: "DUPLICATE - SAME WEEK", bg: "#f87171", color: "#fff" };
    if (reason.includes("REPOSTED_AFTER_7_DAYS")) return { text: "REPOSTED - Applied Again", bg: "#22c55e", color: "#fff" };
    if (reason.includes("DIFFERENT_PROFILE")) return { text: "DIFFERENT PROFILE", bg: "#3b82f6", color: "#fff" };
    if (reason.includes("BETTER_SKILLS")) return { text: "BETTER SKILLS", bg: "#f59e0b", color: "#fff" };
    if (reason.includes("DIFFERENT_COMPANY")) return { text: "DIFFERENT COMPANY", bg: "#8b5cf6", color: "#fff" };
    if (reason.includes("DIFFERENT_JD")) return { text: "DIFFERENT JD", bg: "#8b5cf6", color: "#fff" };
    return null;
  };
  const getResumeFromReason = (job) => {
    if (job.resume_used) return job.resume_used;
    if (job.resume) return job.resume;
    const reason = String(job.match_reason || "");
    if (reason.includes("Resume:")) return reason.split("Resume:")[1].split("|")[0].trim();
    return "Default";
  };
  const checkDuplicate = async (job) => {
    setDupCheckLoading(true);
    setActionMsg(`Checking duplicate for ${job.company} - ${job.title}...`);
    try {
      const r = await fetch(`${API}/jobs/check-duplicate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: job.company, title: job.title, jd: job.jd || job.jd_text || "", posted_date: job.posted_date || "", match_pct: job.match || 0 }) }).then(x => x.json());
      setDupResult(r); setActionMsg("");
      alert(`Should Apply: ${r.should_apply ? "YES - APPLY" : "NO - SKIP"}\nReason: ${r.reason}\nStatus: ${r.status}`);
    } catch (e) { setActionMsg(""); alert("Duplicate check failed - Backend not running"); }
    setDupCheckLoading(false);
  };
  const toggleBot = async (v) => { await fetch(`${API}/bot/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_running: v }) }); loadBase(); };
  const togglePortal = async (name) => { const portals = { ...bot.portals, [name]: !bot.portals[name] }; await fetch(`${API}/bot/toggle`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ portals }) }); loadBase(); };
  const applyJob = async (id) => { await fetch(`${API}/jobs/${id}/apply`, { method: "POST" }); loadBase(); };
  const updateStatus = async (job, newStatus) => { await fetch(`${API}/jobs/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: job.id, status: newStatus }) }); loadBase(); };
  const sendFollowup = async (job) => {
    setActionMsg("Sending follow-up...");
    await fetch(`${API}/followups/add`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: job.company, title: job.title, recruiter_email: job.recruiter_email }) });
    await fetch(`${API}/jobs/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: job.id, status: "FOLLOWUP_SENT" }) });
    setActionMsg(""); loadBase(); alert("Follow-up sent");
  };
  const launchLogin = async (portal) => {
    setActionMsg(`Launching ${portal} browser...`);
    const r = await fetch(`${API}/portals/login/${portal}`, { method: "POST" }).then(r => r.json()).catch(() => ({}));
    setActionMsg(r.message || `${portal} browser launched - Login manually, wait 2 mins`);
    setTimeout(loadBase, 2000);
  };
  const applyPortal = async (portal) => {
    setActionMsg(`Applying ${portal}...`);
    const r = await fetch(`${API}/portals/apply/${portal}`, { method: "POST" }).then(r => r.json()).catch(() => ({}));
    setActionMsg(r.message || `Apply started for ${portal}`);
    loadBase();
  };
  const applyAllPortals = async () => {
    setActionMsg("Applying ALL portals...");
    for (const p of PORTALS) { await fetch(`${API}/portals/apply/${p.id}`, { method: "POST" }).catch(()=>{}); }
    setActionMsg("Apply started for ALL 8 portals - Check Live Logs");
    loadBase();
  };
  const syncNow = async () => {
    setActionMsg("Syncing...");
    const r = await fetch(`${API}/profiles/sync`, { method: "POST" }).then(r => r.json());
    setActionMsg(""); loadBase(); alert(`Sync Done Added: ${r.added || "-"} | Removed: ${r.removed || "-"} | Total: ${r.total}`);
  };
  const checkInbox = async () => {
    setActionMsg("Checking inbox...");
    const r = await fetch(`${API}/inbox/check`, { method: "POST" }).then(r => r.json());
    setActionMsg(""); loadBase(); alert(`Inbox checked Updated ${r.updated || 0} to RECRUITER_REPLIED`);
  };
  const openDraft = (d) => { setSelectedDraft(d); setEditSubject(d.subject || ""); setEditBody(d.body || ""); setEditEmail(d.recruiter_email || ""); };
  const saveDraft = async () => {
    await fetch(`${API}/drafts/${selectedDraft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject: editSubject, body: editBody, recruiter_email: editEmail }) });
    alert("Draft updated"); loadDrafts();
  };
  const sendDraft = async () => {
    if (!window.confirm(`Send to ${editEmail}?`)) return;
    const r = await fetch(`${API}/drafts/${selectedDraft.id}/send`, { method: "POST" }).then(r => r.json()).catch(() => ({}));
    alert(r.message || "Sent!"); loadDrafts(); setSelectedDraft(null); loadBase();
  };
  const viewJobDetails = async (job) => {
    setSelectedJob(job); setCoverLetter("Loading cover letter..."); setJobResume("Checking resume...");
    try { const r = await fetch(`${API}/jobs/${job.id}/cover-letter`).then(r => r.json()); setCoverLetter(r.cover || "No cover letter yet - Apply first to generate from CV + JD"); } catch (e) { setCoverLetter("Cover letter not available"); }
    try { const rr = await fetch(`${API}/jobs/${job.id}/resume`).then(r => r.json()); setJobResume(rr.resume ? `${rr.resume} - ${rr.reason || ""}` : "Default Resume"); } catch (e) { setJobResume(getResumeFromReason(job)); }
  };
  const findHrEmail = async (job) => {
    setActionMsg(`Finding HR Email for ${job.company}...`);
    const r = await fetch(`${API}/jobs/find-hr-email`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: job.company, title: job.title, jd_text: job.jd || job.jd_text || "", job_id: job.id }) }).then(r => r.json()).catch(() => ({}));
    setActionMsg(""); alert(`HR Email: ${r.email || "Not found"} | Source: ${r.source || "-"}`); loadBase();
  };
  const sendInstant = async (job) => {
    const email = prompt("HR Email to send instantly:", job.recruiter_email || "");
    if (!email) return;
    setActionMsg("Sending instant email + Cover Letter + Resume...");
    const r = await fetch(`${API}/jobs/send-instant`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job_id: job.id, recruiter_email: email }) }).then(r => r.json()).catch(() => ({}));
    setActionMsg(""); alert(r.message || "Sent!"); loadBase();
  };
  const recheckAll = async () => {
    if (!window.confirm("Recheck ALL SKIPPED with current CV skills + Apply if >=80%?")) return;
    setActionMsg("Rechecking ALL SKIPPED + Applying >=80% + Creating Cover Letters + Finding HR Emails...");
    const r = await fetch(`${API}/jobs/recheck-apply`, { method: "POST" }).then(r => r.json()).catch(() => ({}));
    setActionMsg(""); setRecheckInfo(r);
    if (r.ok) { alert(`Done! Applied Again: ${r.applied} | Still Skipped: ${r.still_skipped} | Checked: ${r.total_checked || r.total}`); loadBase(); loadDrafts(); }
    else alert("Recheck failed: " + (r.error || "Backend error"));
  };
  const saveMinCtc = async () => {
    await fetch(`${API}/settings/salary`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ MinCTC_LPA: Number(minCtc), MinUSD: 120000, MinEUR: 100000, MinAED_Monthly: 25000 }) });
    alert(`Min CTC Saved: ${minCtc} LPA`);
  };
  const forceApply = async (job) => {
    if (!window.confirm(`Force Apply to ${job.company} even if match <80%?`)) return;
    const r = await fetch(`${API}/jobs/${job.id}/force-apply`, { method: "POST" }).then(r => r.json()).catch(() => ({}));
    alert(r.message || "Force Applied - Draft Created"); loadBase(); loadDrafts();
  };
  const blacklistCompany = async (job) => {
    await fetch(`${API}/company-list`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: job.company, type: "BLACKLIST", reason: "Blocked from UI" }) });
    alert(`${job.company} Blacklisted`);
    fetch(`${API}/company-list`).then(r => r.json()).then(d => setCompanyList(Array.isArray(d) ? d : []));
    loadBase();
  };
  const uploadResume = async (type) => {
    const file = document.getElementById(`resume_${type}`).files[0];
    if (!file) return alert("Select PDF for " + type);
    const fd = new FormData(); fd.append("file", file); fd.append("type", type);
    setActionMsg(`Uploading ${type} Resume...`);
    const r = await fetch(`${API}/resumes/upload`, { method: "POST", body: fd }).then(r => r.json()).catch(() => ({}));
    setActionMsg("");
    if (r.ok) { alert(r.message || "Uploaded"); fetch(`${API}/resumes`).then(x => x.json()).then(d => setResumes(d.resumes || [])); }
    else alert("Upload failed: " + (r.error || "Backend error"));
  };
  const moveStage = async (job, newStage) => {
    await fetch(`${API}/interviews/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: job.id, stage: newStage, interview_date: job.interview_date, notes: job.notes, status: newStage === "OFFER" ? "OFFER" : "INTERVIEW_SCHEDULED" }) });
    loadInterviews(); loadBase();
  };
  const sendFollowupFromList = async (item) => {
    setActionMsg("Sending follow-up...");
    await fetch(`${API}/followups/send`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, company: item.company, recruiter_email: item.recruiter_email }) }).catch(()=>{});
    setActionMsg(""); loadFollowups(); loadBase(); alert("Follow-up sent");
  };
  if (loading) return <div className="loading">Loading real data from SQL Server...</div>;
  if (!profile || !profile.name) return <div className="loading">Backend not running - Run: python app.py<br/>Then refresh.</div>;
  const filteredJobs = jobs.filter(j => {
    if (filterStatus !== "All" && j.status !== filterStatus) return false;
    if (appCompany && !String(j.company || "").toLowerCase().includes(appCompany.toLowerCase())) return false;
    if (appDays !== "All" && j.applied_at) {
      const diff = (Date.now() - new Date(j.applied_at).getTime()) / (1000 * 60 * 60 * 24);
      if (diff > parseInt(appDays)) return false;
    }
    return true;
  });
  const chipFilteredJobs = activeChip && activeChip !== "WISHLIST" ? filteredJobs.filter(j => (j.title + " " + j.company).toLowerCase().includes(activeChip.toLowerCase())) : filteredJobs;
  const followList = activeFollowTab === "day4" ? (followups.day4 || []) : activeFollowTab === "day7" ? (followups.day7 || []) : (followups.no_response || []);
  return (
    <div className="app">
      <Sidebar activePage={activeNav} setActivePage={setActiveNav} activeChip={activeChip} setActiveChip={setActiveChip} />
      <div className="main">
        <Header search={search} setSearch={setSearch} isRunning={bot.is_running} quota={stats} activeChip={activeChip} onSelectChip={setActiveChip} />
        {actionMsg && <div className="action-msg">{actionMsg}</div>}
 {isDashboard && (
  <>
    <StatsCards stats={stats} />
    <ShieldSummary onOpenShield={() => setActiveNav("Shield & Profiles")} />
    {/* Jobs List - Dashboard pe */}
    <div style={{ marginTop: 16, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
      <h3>Jobs - {jobsCount}</h3>
      <button
        onClick={async () => {
          await fetch("http://localhost:5000/api/autopilot/draft-all", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          });
          const r = await fetch("http://localhost:5000/api/jobs").then((x) => x.json());
          setDashJobs(r.jobs || []);
          setJobsCount(r.count || 0);
        }}
      >
        Auto Pilot - Draft All
      </button>
      <div style={{ marginTop: 10 }}>
        {dashJobs.length === 0 ? (
          <div>No data yet</div>
        ) : (
          dashJobs.map((j) => (
            <div
              key={j.Id || j.id}
              style={{ padding: "6px 0", borderBottom: "1px solid #eee" }}
            >
              {j.Company || j.company} - {j.Title || j.title} -{" "}
              <b>{j.Status || j.status || "New"}</b>
            </div>
          ))
        )}
      </div>
    </div>
    <ExtraTools selectedJob={selectedJob} />
  </>
)}
{isShield && (
  <div style={{ maxWidth: 1280, margin: "0 auto" }}>
    <ShieldCard />
    <Profiles2Card />
    <PortfolioCard selectedJob={selectedJob} />
    <NetworkingCard API={API} />
    <ColdEmailCard API={API} />
    <CalendarCard API={API} />
    <PrepCard API={API} />
    <MockCard API={API} />
    <ABTestCard API={API} />
  </div>
)}

        {isActivityLogs && (<div className="page-card"><h2>Activity Logs</h2><ActivityLog activity={activity} /></div>)}
        {isApplications && (
          <div className="page-card dark-fix" style={{ maxWidth: 1280, margin: "0 auto" }}>
            <h2>Applications and Tracker - All in UI</h2>
            <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 12, padding: 12, marginBottom: 12 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <b style={{ fontSize: 13 }}>Min CTC Filter:</b>
                <input type="number" value={minCtc} onChange={e => setMinCtc(e.target.value)} style={{ width: 70, padding: "7px 9px", borderRadius: 8, border: "1px solid #cbd5e1" }} />
                <span style={{ fontSize: 13 }}>LPA</span>
                <button onClick={saveMinCtc} className="btn-green">Save Min CTC</button>
                <span className="muted" style={{ fontSize: 12 }}>Bot skips jobs below this CTC even if match 95% | Blacklisted: {companyList.filter(c => c.type === "BLACKLIST").length} | Whitelisted: {companyList.filter(c => c.type === "WHITELIST").length}</span>
              </div>
              <details style={{ marginTop: 8 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 12, color: "#2563eb" }}>Step 3 Duplicate Rules (Locked) - Click to expand</summary>
                <div style={{ marginTop: 8, fontSize: 12, lineHeight: 1.6, color: "#475569", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "10px 12px" }}>
                  Same Company + Same Exact Title + Same JD (85%+) + Gap &lt; 7 days = DUPLICATE_SAME_WEEK - Skip | Gap &gt;= 7 days = REPOSTED - Apply Again | Different Title = DIFFERENT PROFILE - Apply | Different Company = Always Apply | Same JD but 10%+ better match = BETTER_SKILLS - Apply | Engine: LOCAL - No Gemini
                  {dupResult && <div style={{ marginTop: 8 }}><b>Last Duplicate Check:</b> Should Apply: {dupResult.should_apply ? "YES" : "NO"} | {dupResult.reason} | Status: {dupResult.status}</div>}
                </div>
              </details>
            </div>
            <div className="filter-row" style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <button onClick={recheckAll} className="btn-red">Recheck All Skipped + Apply Again (UI Only)</button>
              <button onClick={checkInbox} className="btn-sky">Check Inbox</button>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}><option>All</option><option>APPLIED</option><option>SKIPPED</option><option>QUEUED</option><option>EMAILED_RECRUITER</option><option>FOLLOWUP_NEEDED</option><option>INTERVIEW_SCHEDULED</option><option>REJECTED</option></select>
              <select value={appDays} onChange={e => setAppDays(e.target.value)}><option value="All">All Days</option><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="60">Last 60 Days</option></select>
              <input placeholder="Search by Company" value={appCompany} onChange={e => setAppCompany(e.target.value)} />
            </div>
            {recheckInfo && <div className="recheck-box"><b>Last Recheck:</b> Applied Again: {recheckInfo.applied} | Still Skipped: {recheckInfo.still_skipped} | Checked: {recheckInfo.total_checked || recheckInfo.total}<br />{(recheckInfo.details || []).slice(0, 10).map((d, i) => <div key={i}>{d.company} - {d.title}: {d.old}% - {d.new}% = {d.status} {d.hr_email ? `| HR: ${d.hr_email}` : ""}</div>)}</div>}
            <div className="table-wrap" style={{ overflowX: "auto", marginTop: 12 }}>
              <table style={{ minWidth: 900 }}>
                <thead><tr><th>Job</th><th>Company / HR Email</th><th>Portal</th><th>Match</th><th>Resume Used</th><th>Why</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredJobs.map(j => {
                    const badge = getDuplicateBadge(j);
                    return (
                      <tr key={j.id}>
                        <td><b>{j.title}</b><br /><span className="muted small">{j.location} | {j.ctc} | Posted: {j.posted_date || "-"}</span></td>
                        <td><b>{j.company}</b><br /><span className="muted small">HR: {j.recruiter_email || "Not found - Click Find HR"}</span></td>
                        <td>{j.portal}</td>
                        <td><b className={j.match >= 80 ? "green" : "orange"}>{j.match}%</b></td>
                        <td className="small">{getResumeFromReason(j)}</td>
                        <td className="small why-col">{badge && <div><span className="badge" style={{ background: badge.bg, color: badge.color }}>{badge.text}</span></div>}<div style={{ marginTop: 4 }}>{j.skip_reason || j.match_reason || "-"}</div></td>
                        <td>
                          <select value={j.status} onChange={e => updateStatus(j, e.target.value)} style={{ background: j.status === "APPLIED" ? "#dcfce7" : j.status === "SKIPPED" ? "#fee2e2" : j.status === "QUEUED" ? "#fef9c3" : "#f1f5f9", color: j.status === "APPLIED" ? "#166534" : j.status === "SKIPPED" ? "#991b1b" : j.status === "QUEUED" ? "#854d0e" : "#334155", border: "1px solid #e2e8f0", borderRadius: 999, padding: "7px 12px", fontWeight: 800, fontSize: 12, cursor: "pointer", minWidth: 110 }}>
                            <option>APPLIED</option><option>SKIPPED</option><option>QUEUED</option><option>EMAILED_RECRUITER</option><option>FOLLOWUP_NEEDED</option><option>INTERVIEW_SCHEDULED</option><option>REJECTED</option>
                          </select>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <select value="" onChange={e => { const v = e.target.value; if (v === "view") viewJobDetails(j); if (v === "hr") findHrEmail(j); if (v === "send") sendInstant(j); if (v === "follow") sendFollowup(j); if (v === "force") forceApply(j); if (v === "black") blacklistCompany(j); if (v === "dup") checkDuplicate(j); e.target.value = ""; }} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #0f172a", background: "#0f172a", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer", width: 150 }}>
                            <option value="">Actions ▾</option>
                            <option value="view">View Details + Cover Letter</option>
                            <option value="hr">Find HR Email</option>
                            <option value="send">Send Instant Email + Cover Letter</option>
                            <option value="follow">Follow-Up</option>
                            <option value="force">Force Apply</option>
                            <option value="black">Blacklist</option>
                            <option value="dup">Check Duplicate</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredJobs.length === 0 && <p className="muted">No jobs found. Apply a portal from Profiles tab.</p>}
          </div>
        )}
        {isDrafts && (
          <div className="page-card">
            <h2>Drafts / Recruiter Emails</h2>
            <p className="muted small">Apply a job - HR email found - Draft created here. Edit - Save - Click Send. Nothing sends automatically.</p>
            <div className="filter-row">
              <select value={draftDays} onChange={e => setDraftDays(e.target.value)}><option value="All">All Days</option><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="60">Last 60 Days</option></select>
              <select value={draftStatus} onChange={e => setDraftStatus(e.target.value)}><option value="All">All Status</option><option value="DRAFT">Draft Only</option><option value="SENT">Sent</option><option value="EDITED">Edited</option></select>
              <input placeholder="Search by Company Name" value={draftCompany} onChange={e => setDraftCompany(e.target.value)} autoComplete="off" />
              <input placeholder="Search Title / JD" value={draftSearch} onChange={e => setDraftSearch(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck={false} name="draft-search-no-autofill" type="search" />
            </div>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 14, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 320 }}>
                <div className="drafts-list">
                  {drafts.map(d => (
                    <div key={d.id} onClick={() => openDraft(d)} className={selectedDraft?.id === d.id ? "draft-item active" : "draft-item"}>
                      <b>{d.title} @ {d.company}</b><br />
                      <small className="muted">HR: {d.recruiter_name || "Unknown"} | {d.recruiter_email || "No email"}</small><br />
                      <small>Match: {d.match}% | {d.match_reason}</small><br />
                      <small>Resume: {d.resume_used || d.resume || getResumeFromReason(d)}</small><br />
                      <span className="badge" style={{ background: d.status === "SENT" ? "#22c55e" : "#f59e0b" }}>{d.status}</span>
                      <small className="muted"> | {d.created_at}</small>
                    </div>
                  ))}
                  {drafts.length === 0 && <p className="muted">No drafts yet. Apply a job first - draft will appear here.</p>}
                </div>
              </div>
              {selectedDraft && (
                <div style={{ flex: 1.3, minWidth: 340, background: "linear-gradient(180deg,#fff,#f8faff)", border: "1px solid #e0e7ff", borderRadius: 16, padding: 18, boxShadow: "0 10px 28px rgba(79,70,229,.08)", position: "sticky", top: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#0f172a", lineHeight: 1.3 }}>{selectedDraft.title} @ {selectedDraft.company}</h3>
                    <span style={{ background: selectedDraft.match >= 80 ? "#dcfce7" : "#fee2e2", color: selectedDraft.match >= 80 ? "#166534" : "#991b1b", fontSize: 12, fontWeight: 800, padding: "6px 12px", borderRadius: 999, whiteSpace: "nowrap" }}>{selectedDraft.match}% Match</span>
                  </div>
                  <div style={{ marginTop: 12, background: "#f8fafc", border: "1px solid #eef2ff", borderRadius: 12, padding: "12px 14px", fontSize: 13, lineHeight: 1.7, color: "#334155" }}>
                    <div><b style={{ color: "#0f172a" }}>Company HR:</b> {selectedDraft.recruiter_name || "Unknown"} - {selectedDraft.recruiter_email || "No email"}</div>
                    <div><b style={{ color: "#0f172a" }}>Why:</b> {selectedDraft.match_reason || "Matched CV skills"}</div>
                    <div><b style={{ color: "#0f172a" }}>Skills Matched:</b> {selectedDraft.skills_matched || "-"}</div>
                    <div><b style={{ color: "#0f172a" }}>Resume Used:</b> {selectedDraft.resume_used || selectedDraft.resume || getResumeFromReason(selectedDraft)}</div>
                  </div>
                  <label style={{ display: "block", marginTop: 14, marginBottom: 2, fontSize: 12, fontWeight: 800, color: "#4338ca" }}>To (HR Email) - Editable:</label>
                  <input value={editEmail} onChange={e => setEditEmail(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd6fe", fontSize: 13, margin: "2px 0 10px", background: "#fff", color: "#1e1b4b", boxSizing: "border-box" }} />
                  <label style={{ display: "block", marginBottom: 2, fontSize: 12, fontWeight: 800, color: "#4338ca" }}>Subject - Editable:</label>
                  <input value={editSubject} onChange={e => setEditSubject(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd6fe", fontSize: 13, margin: "2px 0 10px", background: "#fff", color: "#1e1b4b", boxSizing: "border-box" }} />
                  <label style={{ display: "block", marginBottom: 2, fontSize: 12, fontWeight: 800, color: "#4338ca" }}>Draft Message - Editable:</label>
                  <textarea value={editBody} onChange={e => setEditBody(e.target.value)} rows={12} style={{ width: "100%", padding: "12px", borderRadius: 10, border: "1px solid #ddd6fe", fontSize: 13, margin: "2px 0 12px", background: "#fff", color: "#1e1b4b", lineHeight: 1.6, boxSizing: "border-box" }} />
                  <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={saveDraft} style={{ flex: 1, background: "linear-gradient(135deg,#3b82f6,#4f46e5)", color: "#fff", border: 0, padding: "11px", borderRadius: 10, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: "0 6px 16px rgba(59,130,246,.3)" }}>Save Draft</button>
                    <button onClick={sendDraft} style={{ flex: 1, background: "linear-gradient(135deg,#22c55e,#059669)", color: "#fff", border: 0, padding: "11px", borderRadius: 10, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: "0 6px 16px rgba(34,197,94,.3)" }}>Send in UI</button>
                  </div>
                  <details style={{ marginTop: 14, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 12px" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 13, color: "#4f46e5" }}>View Full JD</summary>
                    <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", background: "#f8fafc", borderRadius: 8, padding: 10, fontSize: 12, lineHeight: 1.6, color: "#334155", maxHeight: 200, overflow: "auto", marginTop: 8 }}>{selectedDraft.jd || "No JD stored"}</pre>
                  </details>
                  <details style={{ marginTop: 10, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 12px" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 13, color: "#4f46e5" }}>View Matching Criteria</summary>
                    <div style={{ fontSize: 13, lineHeight: 1.7, color: "#334155", marginTop: 8 }}>
                      <div>Match: <b>{selectedDraft.match}%</b></div>
                      <div>Reason: {selectedDraft.match_reason || "-"}</div>
                      <div>Skills: {selectedDraft.skills_matched || "-"}</div>
                      <div>Portal: First Portal | Status: APPLIED</div>
                    </div>
                  </details>
                </div>
              )}
            </div>
          </div>
        )}
        {isProfiles && (
  <div className="page-card" style={{ maxWidth: 1280, margin: "0 auto", background: "linear-gradient(180deg,#fff,#f8faff)", border: "1px solid #e0e7ff", borderRadius: 16, padding: 22, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
    <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1e1b4b" }}>Profiles and CV - Everything in UI</h2>
    <p style={{ margin: "8px 0 0", fontSize: 13, color: "#64748b" }}>Upload CV - Profile auto-fills - Edit Skills - Save - Bot uses new skills instantly. No terminal.</p>

    {/* Upload CV */}
    <div style={{ marginTop: 16, background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "16px 18px" }}>
      <h3 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 800 }}>Upload CV (PDF)</h3>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input type="file" accept=".pdf" id="cvUpload" style={{ flex: 1, minWidth: 200, padding: "9px 10px", border: "1px solid #e2e8f0", borderRadius: 10, background: "#f8fafc" }} />
        <button onClick={async () => {
          const file = document.getElementById("cvUpload").files[0];
          if (!file) return alert("Select PDF first");
          const fd = new FormData(); fd.append("cv", file);
          setActionMsg("Uploading CV + Parsing...");
          const r = await fetch(`${API}/profile/upload-cv`, { method: "POST", body: fd }).then(r => r.json());
          setActionMsg("");
          if (r.ok) { alert(`CV Uploaded! Found Skills: ${r.found_skills.join(", ")}`); loadBase(); }
          else alert("Upload failed: " + r.error);
        }} style={{ background: "linear-gradient(135deg,#22c55e,#059669)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Upload CV + Auto-Fill Profile</button>
      </div>
      <p style={{ fontSize: 12, color: "#64748b", margin: "8px 0 0" }}>Current Resume: {profile?.resume_path || "assets/Amit_Kumar_Tiwari_Resume.pdf"}</p>
    </div>

    {/* Smart Resumes */}
    <div style={{ marginTop: 14, background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "16px 18px" }}>
      <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 800 }}>Smart Resumes - Upload 3 Resumes (Step 2)</h3>
      <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 12px" }}>Bot picks: Lead JD - Lead Resume | Python &gt; .NET - Python Resume | Else - DotNet Resume | Uploaded: {resumes.map(r => r.name).join(", ") || "None yet"}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {["Python", "DotNet", "Lead"].map(t => (
          <div key={t} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", background: "#f8fafc", border: "1px solid #eef2ff", borderRadius: 10, padding: "10px 12px" }}>
            <b style={{ width: 120, fontSize: 13 }}>{t} Resume:</b>
            <input type="file" accept=".pdf" id={`resume_${t}`} style={{ flex: 1, minWidth: 180, padding: "8px", border: "1px solid #e2e8f0", borderRadius: 8, background: "#fff" }} />
            <button onClick={() => uploadResume(t)} style={{ background: "#22c55e", color: "#fff", border: 0, padding: "9px 14px", borderRadius: 8, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap" }}>Upload {t}_Resume.pdf</button>
            <span style={{ fontSize: 12, color: "#64748b" }}>{resumes.find(r => r.name === `${t}_Resume.pdf`) ? "✅ Uploaded" : "Not uploaded - will use Default"}</span>
          </div>
        ))}
      </div>
    </div>

    {/* Edit Profile - FIXED GRID */}
    <div style={{ marginTop: 14, background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "16px 18px" }}>
      <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Edit Profile + Skills - Save in UI</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Name</label><input defaultValue={profile?.name} id="p_name" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Headline</label><input defaultValue={profile?.headline} id="p_headline" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Email — Fix to amitk if wrong</label><input defaultValue={profile?.email} id="p_email" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Phone</label><input defaultValue={profile?.phone} id="p_phone" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Location</label><input defaultValue={profile?.location} id="p_location" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Current CTC (LPA)</label><input type="number" defaultValue={profile?.india_compensation?.current_ctc_lpa || 20} id="p_current" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Expected CTC (LPA)</label><input type="number" defaultValue={profile?.india_compensation?.expected_ctc_lpa || 30} id="p_expected" style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box" }} /></div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#4338ca", marginBottom: 4 }}>Active Skills (Comma Separated - Bot uses THESE for Match %)</label>
          <textarea defaultValue={(profile?.active_skills || profiles[0]?.active_skills || []).join(", ")} id="p_skills" rows={3} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0", boxSizing: "border-box", lineHeight: 1.6 }} />
        </div>
      </div>
      <button onClick={async () => {
        const skills = document.getElementById("p_skills").value.split(",").map(s => s.trim()).filter(Boolean);
        const payload = { name: document.getElementById("p_name").value, headline: document.getElementById("p_headline").value, email: document.getElementById("p_email").value, phone: document.getElementById("p_phone").value, location: document.getElementById("p_location").value, active_skills: skills, india_compensation: { current_ctc_lpa: Number(document.getElementById("p_current").value), expected_ctc_lpa: Number(document.getElementById("p_expected").value) } };
        const r = await fetch(`${API}/profile/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then(r => r.json());
        if (r.ok) { alert("Profile Saved! Bot will use new skills for next Apply."); loadBase(); }
        else alert("Save failed: " + r.error);
      }} style={{ marginTop: 12, background: "linear-gradient(135deg,#3b82f6,#4f46e5)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Save Profile + Skills in UI</button>
    </div>

    <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
      <button onClick={syncNow} style={{ background: "#7c3aed", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Sync All Skills</button>
      <button onClick={applyAllPortals} style={{ background: "#dc2626", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>Apply ALL Portals</button>
    </div>

    <h3 style={{ margin: "18px 0 12px", fontSize: 16, fontWeight: 800 }}>Portals - Login + Apply</h3>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
      {PORTALS.map(p => (
        <div key={p.id} style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: 14, textAlign: "center" }}>
          <div style={{ width: 40, height: 40, borderRadius: 999, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, margin: "0 auto", color: "#4f46e5" }}>{p.icon}</div>
          <b style={{ display: "block", marginTop: 6 }}>{p.name}</b>
          <div style={{ fontSize: 12, color: portalSessions[p.id] ? "#166534" : "#b45309", marginTop: 2 }}>{portalSessions[p.id] ? "✅ Logged In" : "Not Logged In"}</div>
          <button onClick={() => launchLogin(p.id)} style={{ width: "100%", marginTop: 8, background: "#22c55e", color: "#fff", border: 0, padding: "9px", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}>Login {p.name}</button>
          <button onClick={() => applyPortal(p.id)} style={{ width: "100%", marginTop: 6, background: "#3b82f6", color: "#fff", border: 0, padding: "9px", borderRadius: 8, fontWeight: 800, cursor: "pointer" }}>Apply {p.name}</button>
        </div>
      ))}
    </div>
  </div>
)}
       {isFollowups && (
  <div className="page-card" style={{ maxWidth: 1280, margin: "0 auto", background: "linear-gradient(180deg,#fff,#f8faff)", border: "1px solid #e0e7ff", borderRadius: 16, padding: 22, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1e1b4b" }}>Follow-Ups - Day 0 / Day 4 / Day 7</h2>
        <p className="muted small" style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.6, color: "#64748b" }}>Day 0 = Apply + Email sent &nbsp;|&nbsp; Day 4 = First Follow-Up &nbsp;|&nbsp; Day 7 = Second Follow-Up &nbsp;|&nbsp; No Response after Day 7 = Stop</p>
      </div>
      <span style={{ background: "#4f46e5", color: "#fff", fontSize: 11, fontWeight: 800, padding: "6px 12px", borderRadius: 999, whiteSpace: "nowrap" }}>{(followups.counts?.day4 || 0) + (followups.counts?.day7 || 0) + (followups.counts?.no_response || 0)} PENDING</span>
    </div>

    {/* Tabs - Fixed */}
    <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
      <button onClick={() => setActiveFollowTab("day4")} style={{ background: activeFollowTab === "day4" ? "linear-gradient(135deg,#f97316,#ea580c)" : "#fff", color: activeFollowTab === "day4" ? "#fff" : "#334155", border: activeFollowTab === "day4" ? "0" : "1px solid #e2e8f0", padding: "10px 18px", borderRadius: 999, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: activeFollowTab === "day4" ? "0 6px 16px rgba(249,115,22,.35)" : "none" }}>Day 4 ({followups.counts?.day4 || 0})</button>
      <button onClick={() => setActiveFollowTab("day7")} style={{ background: activeFollowTab === "day7" ? "linear-gradient(135deg,#ef4444,#dc2626)" : "#fff", color: activeFollowTab === "day7" ? "#fff" : "#334155", border: activeFollowTab === "day7" ? "0" : "1px solid #e2e8f0", padding: "10px 18px", borderRadius: 999, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: activeFollowTab === "day7" ? "0 6px 16px rgba(239,68,68,.35)" : "none" }}>Day 7 ({followups.counts?.day7 || 0})</button>
      <button onClick={() => setActiveFollowTab("no_response")} style={{ background: activeFollowTab === "no_response" ? "linear-gradient(135deg,#64748b,#475569)" : "#fff", color: activeFollowTab === "no_response" ? "#fff" : "#334155", border: activeFollowTab === "no_response" ? "0" : "1px solid #e2e8f0", padding: "10px 18px", borderRadius: 999, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: activeFollowTab === "no_response" ? "0 6px 16px rgba(100,116,139,.35)" : "none" }}>No Response ({followups.counts?.no_response || 0})</button>
      <button onClick={loadFollowups} style={{ background: "linear-gradient(135deg,#22c55e,#059669)", color: "#fff", border: 0, padding: "10px 18px", borderRadius: 999, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: "0 6px 16px rgba(34,197,94,.3)", marginLeft: "auto" }}>↻ Refresh</button>
    </div>

    {/* List */}
    <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      {followList.length === 0 && (
        <div style={{ background: "#fff", border: "1px dashed #c7d2fe", borderRadius: 14, padding: "22px 18px", textAlign: "center" }}>
          <div style={{ fontSize: 28 }}>📩</div>
          <b style={{ fontSize: 14, color: "#1e1b4b" }}>No follow-ups in this tab yet.</b>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Apply jobs first, then Day 4 / Day 7 will auto appear here.</div>
        </div>
      )}
      {followList.map((f, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap", background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "14px 16px", boxShadow: "0 4px 14px rgba(79,70,229,.06)" }}>
          <div style={{ minWidth: 220 }}>
            <b style={{ fontSize: 14, color: "#0f172a" }}>{f.title || f.job_title} @ {f.company}</b>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>HR: {f.recruiter_email || "Not found"} &nbsp;|&nbsp; Applied: {f.applied_at || f.created_at || "-"}</div>
            <span style={{ display: "inline-block", marginTop: 6, background: activeFollowTab === "day4" ? "#fff7ed" : activeFollowTab === "day7" ? "#fef2f2" : "#f1f5f9", color: activeFollowTab === "day4" ? "#c2410c" : activeFollowTab === "day7" ? "#991b1b" : "#475569", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999 }}>{activeFollowTab === "day4" ? "DAY 4 - 1st FOLLOW-UP" : activeFollowTab === "day7" ? "DAY 7 - 2nd FOLLOW-UP" : "NO RESPONSE - STOP"}</span>
          </div>
          <button onClick={() => sendFollowupFromList(f)} style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", color: "#fff", border: 0, padding: "11px 18px", borderRadius: 10, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: "0 6px 16px rgba(249,115,22,.3)", whiteSpace: "nowrap" }}>Send Follow-Up Now →</button>
        </div>
      ))}
    </div>
  </div>
)}
       {isInterviews && (
  <div className="page-card" style={{ maxWidth: 1320, margin: "0 auto", background: "linear-gradient(180deg,#fff,#f8faff)", border: "1px solid #e0e7ff", borderRadius: 16, padding: 22, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1e1b4b" }}>Interview Pipeline Kanban</h2>
        <p className="muted small" style={{ margin: "8px 0 0", fontSize: 13, color: "#64748b" }}>APPLIED - HR SCREEN - TECHNICAL - MANAGER / FINAL - OFFER - JOINED &nbsp;|&nbsp; Expected: 30 LPA &nbsp;|&nbsp; Current: 20 LPA</p>
      </div>
      <span style={{ background: "#4f46e5", color: "#fff", fontSize: 11, fontWeight: 800, padding: "6px 12px", borderRadius: 999 }}>{interviews.length} IN PIPELINE</span>
    </div>

    {/* Kanban - Horizontal, 6 columns */}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(180px, 1fr))", gap: 12, marginTop: 18, overflowX: "auto", paddingBottom: 6 }}>
      {[
        { key: "APPLIED", label: "APPLIED", bg: "#eef2ff", dot: "#4f46e5" },
        { key: "HR_SCREEN", label: "HR SCREEN", bg: "#fef9c3", dot: "#eab308" },
        { key: "TECHNICAL", label: "TECHNICAL", bg: "#ffedd5", dot: "#f97316" },
        { key: "MANAGER_FINAL", label: "MANAGER / FINAL", bg: "#fce7f3", dot: "#ec4899" },
        { key: "OFFER", label: "OFFER", bg: "#dcfce7", dot: "#22c55e" },
        { key: "JOINED", label: "JOINED", bg: "#d1fae5", dot: "#059669" },
      ].map(stage => {
        const list = interviews.filter(j => (j.stage || "APPLIED") === stage.key);
        return (
          <div key={stage.key} style={{ background: stage.bg, borderRadius: 14, padding: 12, minHeight: 140 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <b style={{ fontSize: 12, color: "#0f172a", letterSpacing: ".3px" }}><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 999, background: stage.dot, marginRight: 6 }}></span>{stage.label}</b>
              <span style={{ background: "#fff", fontSize: 11, fontWeight: 800, padding: "3px 8px", borderRadius: 999, color: "#334155" }}>{list.length}</span>
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{list.length} jobs</div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
              {list.length === 0 && <div style={{ background: "#ffffffaa", border: "1px dashed #cbd5e1", borderRadius: 10, padding: "12px 10px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>No jobs yet</div>}
              {list.map(j => (
                <div key={j.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 12, boxShadow: "0 4px 12px rgba(15,23,42,.06)" }}>
                  <b style={{ fontSize: 13, color: "#0f172a", lineHeight: 1.3, display: "block" }}>{j.title}</b>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{j.company}</div>
                  <div style={{ fontSize: 12, marginTop: 6 }}>Match: <b style={{ color: j.match >= 80 ? "#166534" : "#b45309" }}>{j.match}%</b> &nbsp;|&nbsp; CTC: {j.ctc}</div>
                  <input type="datetime-local" defaultValue={j.interview_date?.slice(0, 16) || ""} onChange={e => j.interview_date = e.target.value} style={{ width: "100%", marginTop: 8, padding: "8px 9px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12, boxSizing: "border-box" }} />
                  <select defaultValue={stage.key} onChange={e => moveStage(j, e.target.value)} style={{ width: "100%", marginTop: 8, padding: "8px 9px", borderRadius: 8, border: "1px solid #0f172a", background: "#0f172a", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
                    <option>APPLIED</option><option>HR_SCREEN</option><option>TECHNICAL</option><option>MANAGER_FINAL</option><option>OFFER</option><option>JOINED</option><option>REJECTED</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  </div>
)}
       {isReport && (
  <div className="page-card" style={{ maxWidth: 1280, margin: "0 auto", background: "linear-gradient(180deg,#fff,#f8faff)", border: "1px solid #e0e7ff", borderRadius: 16, padding: 22, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1e1b4b" }}>Daily Report + Analytics</h2>
        <p className="muted small" style={{ margin: "8px 0 0", fontSize: 13, color: "#64748b" }}>Today Report &nbsp;|&nbsp; Expected 30 LPA &nbsp;|&nbsp; Min CTC 28 LPA &nbsp;|&nbsp; Match &gt;=80% Only</p>
      </div>
      <button onClick={loadReport} style={{ background: "linear-gradient(135deg,#22c55e,#059669)", color: "#fff", border: 0, padding: "10px 18px", borderRadius: 999, fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: "0 6px 16px rgba(34,197,94,.3)" }}>↻ Refresh Report</button>
    </div>

    {/* 5 Stats - Grid */}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(150px, 1fr))", gap: 12, marginTop: 18 }}>
      {[
        { label: "Today Applied", val: report.today_applied, bg: "#dcfce7", color: "#166534", icon: "✅" },
        { label: "Today Skipped", val: report.today_skipped, bg: "#ffedd5", color: "#c2410c", icon: "⏭️" },
        { label: "Today Drafts", val: report.today_drafts, bg: "#eef2ff", color: "#4338ca", icon: "📝" },
        { label: "Follow-Ups Sent", val: report.followups_sent, bg: "#fce7f3", color: "#be185d", icon: "📩" },
        { label: "Interviews", val: report.interviews, bg: "#f3e8ff", color: "#7c3aed", icon: "🎤" },
      ].map((c, i) => (
        <div key={i} style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "16px 14px", boxShadow: "0 4px 14px rgba(79,70,229,.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>{c.label}</span>
            <span style={{ background: c.bg, width: 32, height: 32, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{c.icon}</span>
          </div>
          <h2 style={{ margin: "8px 0 0", fontSize: 30, fontWeight: 800, color: c.color, lineHeight: 1 }}>{c.val}</h2>
        </div>
      ))}
    </div>

    {/* 2 Columns */}
    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, marginTop: 14, alignItems: "start" }}>
      {/* Left - Last 7 Days + Match Split */}
      <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "16px 18px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>Last 7 Days Applied</h3>
        {(report.last7 || []).length === 0 && <p className="muted small" style={{ fontSize: 13, color: "#94a3b8" }}>No applies in last 7 days yet</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(report.last7 || []).map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 90, fontSize: 12, color: "#475569", flexShrink: 0 }}>{d.date}</span>
              <div style={{ height: 12, borderRadius: 999, background: "linear-gradient(90deg,#4f46e5,#06b6d4)", width: Math.max(d.applied * 20, 20), maxWidth: "100%" }}></div>
              <b style={{ fontSize: 13 }}>{d.applied}</b>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid #f1f5f9" }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>Match Split</h3>
          <p className="small" style={{ margin: 0, fontSize: 13, color: "#334155" }}>Match &gt;=80%: <b style={{ color: "#166534", background: "#dcfce7", padding: "3px 10px", borderRadius: 999 }}>{report.gte80}</b> &nbsp;|&nbsp; Match &lt;80%: <b style={{ color: "#b45309", background: "#ffedd5", padding: "3px 10px", borderRadius: 999 }}>{report.lt80}</b></p>
        </div>
      </div>

      {/* Right - Portal Wise */}
      <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 14, padding: "16px 18px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>Portal Wise Applied</h3>
        {(report.by_portal || []).length === 0 && <p className="muted small" style={{ fontSize: 13, color: "#94a3b8" }}>No data yet - Apply a portal</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(report.by_portal || []).map((p, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", border: "1px solid #eef2ff", borderRadius: 10, padding: "10px 12px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#334155" }}>{p.portal}</span>
              <b style={{ background: "#4f46e5", color: "#fff", fontSize: 12, padding: "4px 10px", borderRadius: 999 }}>{p.count}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)}
       {isLogs && (
  <div className="page-card" style={{ maxWidth: 1280, margin: "0 auto", background: "linear-gradient(180deg,#fff,#f8faff)", border: "1px solid #e0e7ff", borderRadius: 16, padding: 22, boxShadow: "0 10px 28px rgba(79,70,229,.08)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1e1b4b" }}>Live Automation Logs</h2>
      <span style={{ background: bot.is_running ? "#dcfce7" : "#fee2e2", color: bot.is_running ? "#166534" : "#991b1b", fontSize: 11, fontWeight: 800, padding: "6px 12px", borderRadius: 999 }}>{bot.is_running ? "● RUNNING" : "● STOPPED"}</span>
    </div>
    <div style={{ marginTop: 16, background: "#0f172a", borderRadius: 14, padding: 16, fontFamily: "monospace", fontSize: 12, lineHeight: 1.7, color: "#e2e8f0", maxHeight: 520, overflow: "auto" }}>
      {logs.length === 0 ? <div style={{ color: "#94a3b8" }}>No logs yet — Start bot from Dashboard.</div> : logs.map((l, i) => <div key={i} style={{ borderBottom: "1px solid #1e293b", padding: "6px 0" }}>{typeof l === "string" ? l : `${l.time || ""} - ${l.text || JSON.stringify(l)}`}</div>)}
      {jobs.slice(0, 10).map(j => <div key={j.id} style={{ color: "#a5b4fc", padding: "6px 0", borderBottom: "1px solid #1e293b" }}>[{j.portal}] {j.status} - {j.title} @ {j.company}</div>)}
    </div>
  </div>
)}
        {isSettings && (
          <div className="page-card settings-box">
            <h2>Settings</h2>
            <label>SMTP / IMAP Email</label><input value={settings.smtp} onChange={e => setSettings({ ...settings, smtp: e.target.value })} />
            <label>Daily Limit</label><input type="number" value={settings.dailyLimit} onChange={e => setSettings({ ...settings, dailyLimit: e.target.value })} />
            <label>Schedule</label><div className="filter-row"><input type="time" value={settings.scheduleStart} onChange={e => setSettings({ ...settings, scheduleStart: e.target.value })} /><input type="time" value={settings.scheduleEnd} onChange={e => setSettings({ ...settings, scheduleEnd: e.target.value })} /></div>
            <label><input type="checkbox" checked={settings.autoFollowup} onChange={e => setSettings({ ...settings, autoFollowup: e.target.checked })} /> Auto Follow-Up after 4 days</label><br /><br />
            <button onClick={() => { localStorage.setItem("jap_settings", JSON.stringify(settings)); alert("Settings saved"); }} className="btn-green">Save Settings</button>
          </div>
        )}
        {selectedJob && (
          <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2>{selectedJob.title}</h2>
              <p><b>Company:</b> {selectedJob.company} | <b>Portal:</b> {selectedJob.portal} | <b>Location:</b> {selectedJob.location} | <b>CTC:</b> {selectedJob.ctc}</p>
              <p><b>Posted Date:</b> {selectedJob.posted_date || "-"}</p>
              <hr />
              <h3>Matching Criteria</h3>
              <p><b>Match Score:</b> {selectedJob.match}% {selectedJob.match >= 80 ? "(Passed >80%)" : "(Failed <80%)"}</p>
              <p><b>Why:</b> {selectedJob.skip_reason || selectedJob.match_reason || "Matched YOUR-SKILLS-ONLY"}</p>
              {(() => { const b = getDuplicateBadge(selectedJob); return b ? <p><b>Duplicate Status:</b> <span className="badge" style={{ background: b.bg, color: b.color }}>{b.text}</span></p> : null; })()}
              <p><b>Invite?</b> {selectedJob.invite ? "Yes - Recruiter Invite (Bypassed Match)" : "No - Normal Search"}</p>
              <p><b>Questions Answered:</b> {selectedJob.questions || "-"}</p>
              <hr />
              <h3>Recruiter / HR</h3>
              <p><b>HR Email:</b> {selectedJob.recruiter_email || "Not found in JD - Click Find HR Email"}</p>
              <p><b>Emailed?</b> {selectedJob.emailed_recruiter ? "Yes" : "No - Draft waiting in Drafts tab"}</p>
              <p><b>Resume Used:</b> {jobResume}</p>
              <hr />
              <h3>Cover Letter - Auto Made From Your CV + JD</h3>
              <pre>{coverLetter}</pre>
              <h3>Full JD</h3>
              <pre>{selectedJob.jd || selectedJob.jd_text || "JD not stored for OLD jobs. NEW jobs after fix will show full JD here."}</pre>
              <label><b>Interview Date/Time:</b></label>
              <input type="datetime-local" value={interviewDate} onChange={e => setInterviewDate(e.target.value)} />
              <div className="filter-row">
                <button onClick={() => findHrEmail(selectedJob)} className="btn-purple">Find HR Email</button>
                <button onClick={() => sendInstant(selectedJob)} className="btn-green">Send Instant Email + Cover Letter</button>
                <button onClick={() => checkDuplicate(selectedJob)} className="btn-sky">Check Duplicate</button>
                <button onClick={() => { updateStatus(selectedJob, "INTERVIEW_SCHEDULED"); setSelectedJob(null); alert(`Interview: ${interviewDate}`); }} className="btn-purple">Schedule Interview</button>
                <button onClick={() => sendFollowup(selectedJob)} className="btn-orange">Send Follow-Up</button>
                <button onClick={() => setSelectedJob(null)} className="btn-gray">Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}