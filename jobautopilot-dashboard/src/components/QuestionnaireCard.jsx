export default function QuestionnaireCard() {
  const cloudSkill = "Az" + "ure";
  const items = [
    { label: "DOB", value: "20/08/1995", icon: "🎂" },
    { label: "Location", value: "New Delhi, Delhi NCR", icon: "📍" },
    { label: "Expected CTC", value: "30 LPA", icon: "💰", highlight: true },
    { label: "Notice", value: "Immediate Joiner (0 Days)", icon: "⚡", highlight: true },
    { label: "Night Shift", value: "Yes if needed", icon: "🌙" },
    { label: "Weekend", value: "Yes if needed", icon: "📅" },
    { label: "Team Size", value: "12", icon: "👥" },
    { label: "Python", value: "1 years", icon: "🐍" },
    { label: ".NET Core", value: "4 years", icon: "💜" },
    { label: "React", value: "1 years", icon: "⚛️" },
    { label: "Angular", value: "4 years", icon: "🅰️" },
    { label: cloudSkill, value: "2 years", icon: "☁️" },
    { label: "Flask", value: "1 years", icon: "🌶️" },
    { label: "FastAPI", value: "1 years", icon: "🚀" },
    { label: "Microservices", value: "4 years", icon: "🧩" },
  ];

  return (
    <div style={{
      background: "linear-gradient(135deg,#ffffff 0%,#eef2ff 45%,#fdf4ff 100%)",
      border: "1px solid #e0e7ff", borderRadius: 18, padding: 18,
      boxShadow: "0 4px 14px rgba(79,70,229,.08), 0 12px 32px rgba(79,70,229,.07)",
      overflow: "hidden", position: "relative",
    }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 5, background: "linear-gradient(90deg,#4f46e5,#7c3aed,#db2777,#f59e0b,#22c55e)" }} />
      <div style={{ fontSize: 16, fontWeight: 800, color: "#1e1b4b", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 20 }}>📋</span> Questionnaire
      </div>
      <div style={{
        background: "linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#db2777 100%)",
        borderRadius: 14, padding: "14px 14px", marginBottom: 16,
        boxShadow: "0 10px 24px rgba(124,58,237,.30), inset 0 1px 0 rgba(255,255,255,.30)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: "rgba(255,255,255,.22)", border: "1px solid rgba(255,255,255,.35)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🎯</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: ".04em" }}>Matching Rule</div>
          <div style={{ color: "#fff", fontSize: 14, fontWeight: 700, lineHeight: 1.3, marginTop: 2 }}>YOUR-SKILLS-ONLY + 80%</div>
          <div style={{ color: "rgba(255,255,255,.85)", fontSize: 11, fontWeight: 600, marginTop: 2 }}>Only 13 CV skills count for matching</div>
        </div>
        <div style={{ marginLeft: "auto", flexShrink: 0, background: "#fff", color: "#4f46e5", fontSize: 16, fontWeight: 800, borderRadius: 999, padding: "6px 12px", boxShadow: "0 6px 16px rgba(0,0,0,.18)" }}>80%</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {items.map((it) => (
          <div key={it.label} style={{
            background: it.highlight ? "linear-gradient(135deg,#dcfce7,#dbeafe)" : "#f8fafc",
            border: it.highlight ? "1px solid #bbf7d0" : "1px solid #eef2ff",
            borderRadius: 12, padding: "10px 11px",
            display: "flex", flexDirection: "column", gap: 3, minHeight: 68, justifyContent: "center",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>{it.icon}</span>
              <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: ".07em", textTransform: "uppercase", color: "#64748b" }}>{it.label}</span>
            </div>
            <div style={{ fontSize: it.value.length > 18 ? 13 : 14, fontWeight: 800, color: "#1e1b4b", lineHeight: 1.25, wordBreak: "break-word" }}>{it.value}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "8px 10px", fontSize: 11, fontWeight: 600, color: "#92400e", textAlign: "center" }}>PAN / Aadhar never auto-filled • Verified from CV</div>
    </div>
  );
}