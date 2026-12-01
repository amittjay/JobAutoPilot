import { useState, useRef, useEffect } from "react";
export default function PolishTools({ jobs, selectedJob }) {
  const [q, setQ] = useState("");
  const [cover, setCover] = useState("");
  const [msg, setMsg] = useState("");
  const [showDrop, setShowDrop] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [selected, setSelected] = useState(selectedJob || null);
  const boxRef = useRef(null);

  const allJobs = jobs || [];
  // Auto Complete: match Title + Company + JD, from 2 letters
  const suggestions = q.trim().length >= 2
    ? allJobs.filter(j => (j.title + " " + j.company + " " + (j.jd || "")).toLowerCase().includes(q.toLowerCase())).slice(0, 8)
    : [];

  // Click outside closes dropdown
  useEffect(() => {
    const fn = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setShowDrop(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  // Auto Search: when you pick a suggestion, auto-fill + auto cover letter
  const pickJob = async (j) => {
    setSelected(j);
    setQ(j.title + " - " + j.company);
    setShowDrop(false);
    setActiveIdx(-1);
    setMsg("Selected: " + j.title + " - " + j.company + " - Generating cover letter...");
    try {
      const r = await fetch("http://localhost:5000/api/jobs/" + j.id + "/cover-letter").then(r => r.json());
      setCover(r.cover || "");
    } catch {
      setCover("Hi Hiring Team at " + (j.company || "Your Company") + ",\n\nI just applied for " + (j.title || "Senior Full Stack Developer Role") + ".\n\nI am Amit Kumar Tiwari - Senior Full Stack Developer (Python + .NET Core) with 8+ Years experience.\n\nCurrent: 20 LPA | Expected: 30 LPA | Immediate Joiner (0 Days)\nLocation: New Delhi, Delhi NCR | Phone: +91-7618913667 | Email: tiwari.amitk.in@gmail.com\n\nI built Starscape Media Advertisement System (Python, Flask, FastAPI, React.js) and led Banking Dashboard (ASP.NET Core, Angular) as Team Lead for team of 12.\n\nResume attached. I am available for interview immediately.\n\nRegards,\nAmit Kumar Tiwari\n+91-7618913667 | tiwari.amitk.in@gmail.com | New Delhi, Delhi NCR");
    }
    setMsg("Auto Cover Letter ready for " + j.title + " - " + j.company);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setShowDrop(true); setActiveIdx(prev => Math.min(prev + 1, suggestions.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(prev => Math.max(prev - 1, -1)); }
    if (e.key === "Enter") { e.preventDefault(); if (activeIdx >= 0 && suggestions[activeIdx]) pickJob(suggestions[activeIdx]); else if (suggestions[0]) pickJob(suggestions[0]); }
    if (e.key === "Escape") setShowDrop(false);
  };

  const generate = async () => {
    const j = selected || selectedJob || suggestions[0];
    if (!j) { setMsg("Type 2 letters and pick a suggestion"); return; }
    pickJob(j);
  };
  const copy = async () => { if (!cover) return; await navigator.clipboard.writeText(cover); setMsg("Copied!"); };

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 18, padding: 16, marginBottom: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>Polish - Search + Cover Letter</div>
      <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Type 2 letters - e.g. <b style={{ color: "#7c3aed" }}>Py</b> / <b style={{ color: "#7c3aed" }}>Ra</b> / <b style={{ color: "#7c3aed" }}>Le</b> - then click suggestion. No need to type full text.</div>

      <div ref={boxRef} style={{ position: "relative", marginTop: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <input
            value={q}
            onChange={e => { setQ(e.target.value); setShowDrop(true); setActiveIdx(-1); }}
            onFocus={() => setShowDrop(true)}
            onKeyDown={onKey}
            placeholder="Type 2 letters - e.g. Py, Ra, Ze..."
            type="text"
            name="polish-search-no-autofill-9x7z"
            id="polish-search-no-autofill-9x7z"
            autoComplete="new-password"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            data-lpignore="true"
            data-1p-ignore="true"
            role="combobox"
            aria-expanded={showDrop}
            style={{ flex: "1", minWidth: 220, padding: "11px 12px", borderRadius: 10, border: "1px solid #cbd5e1", background: "#fff", backgroundImage: "none", color: "#1e1b4b", outline: "none", boxShadow: "none" }}
          />
          <button onClick={generate} style={{ padding: "11px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 800, color: "#fff", background: "#7c3aed" }}>Cover Letter - Generate</button>
          <button onClick={copy} style={{ padding: "11px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 800, color: "#fff", background: "#059669" }}>Copy Cover Letter</button>
          <button onClick={() => { setQ(""); setCover(""); setSelected(null); setMsg(""); }} style={{ padding: "11px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 800, color: "#1e1b4b", background: "#f1f5f9" }}>Clear</button>
        </div>

        {/* AUTO COMPLETE DROPDOWN */}
        {showDrop && suggestions.length > 0 && (
          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50, background: "#fff", border: "1px solid #e0e7ff", borderRadius: 12, boxShadow: "0 16px 32px rgba(79,70,229,.18)", marginTop: 6, overflow: "hidden", maxHeight: 280, overflowY: "auto" }}>
            {suggestions.map((j, i) => (
              <div key={j.id || i} onClick={() => pickJob(j)} onMouseEnter={() => setActiveIdx(i)}
                style={{ padding: "10px 12px", cursor: "pointer", display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", background: activeIdx === i ? "#f5f3ff" : "#fff", borderBottom: "1px solid #f1f5f9" }}>
                <div><b style={{ fontSize: 13, color: "#1e1b4b" }}>{j.title}</b> <span style={{ fontSize: 12, color: "#64748b" }}>- {j.company}</span><div style={{ fontSize: 11, color: "#94a3b8" }}>{j.ctc || ""} {j.location ? "| " + j.location : ""}</div></div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: (j.match || 0) >= 80 ? "#22c55e" : "#f59e0b", padding: "3px 8px", borderRadius: 999, whiteSpace: "nowrap" }}>{j.match || 0}%</span>
              </div>
            ))}
            <div style={{ padding: "8px 12px", fontSize: 11, color: "#94a3b8", background: "#f8fafc" }}>Use Up / Down + Enter to pick, or click a suggestion</div>
          </div>
        )}
        {showDrop && q.trim().length >= 2 && suggestions.length === 0 && (
          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50, background: "#fff", border: "1px solid #e0e7ff", borderRadius: 12, padding: 12, marginTop: 6, fontSize: 12, color: "#64748b" }}>No jobs found for "{q}" - Try Py / .NET / Lead / Ra</div>
        )}
      </div>

      {/* QUICK CHIPS - 1 click auto search, no typing at all */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>Quick:</span>
        {["Python", ".NET", "Lead", "React", "Angular", "【entity-Razorpay¦canonical_name=Razorpay】", "Zeta", "Senior"].map(chip => (
          <button key={chip} onClick={() => { setQ(chip); setShowDrop(true); }} style={{ padding: "6px 12px", borderRadius: 999, border: "1px solid #e0e7ff", background: "#f5f3ff", color: "#4f46e5", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{chip}</button>
        ))}
      </div>

      {selected && <div style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: "#1e1b4b", background: "#ecfdf5", border: "1px solid #bbf7d0", padding: "8px 10px", borderRadius: 10 }}>Selected: {selected.title} - {selected.company} ({selected.match || 0}%) - Cover Letter auto-generated below</div>}
      {msg && <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: "#475569" }}>{msg}</div>}
      {cover && <textarea value={cover} onChange={e => setCover(e.target.value)} rows={10} style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #cbd5e1", marginTop: 10, fontSize: 13, lineHeight: 1.6, color: "#1e1b4b", background: "#fff" }} />}
    </div>
  );
}