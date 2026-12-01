import { useState } from "react";

export default function StatsCards({ stats = {} }) {
  const [hover, setHover] = useState(null);

  const cards = [
    { icon: "🔍", label: "Jobs Scanned", value: stats.scanned ?? 21, sub: "From SQL Jobs table", grad: "linear-gradient(135deg,#3b82f6,#06b6d4)", glow: "rgba(59,130,246,.35)" },
    { icon: "✅", label: "Applied", value: stats.applied ?? 19, sub: "Status = APPLIED", grad: "linear-gradient(135deg,#22c55e,#059669)", glow: "rgba(34,197,94,.35)" },
    { icon: "🎯", label: "Match >80%", value: stats.match80 ?? 19, sub: "YOUR-SKILLS-ONLY", grad: "linear-gradient(135deg,#a855f7,#ec4899)", glow: "rgba(168,85,247,.35)" },
    { icon: "🎤", label: "Interviews", value: stats.interviews ?? 0, sub: "Interview flag", grad: "linear-gradient(135deg,#f59e0b,#ef4444)", glow: "rgba(245,158,11,.35)" },
    { icon: "✉", label: "Emails Sent", value: stats.emailsSent ?? 0, sub: "Recruiter emails", grad: "linear-gradient(135deg,#6366f1,#8b5cf6)", glow: "rgba(99,102,241,.35)" },
    { icon: "🔔", label: "Follow-Ups Needed", value: stats.followUps ?? 0, sub: "Day 4 / Day 7", grad: "linear-gradient(135deg,#f43f5e,#fb923c)", glow: "rgba(244,63,94,.35)" },
    { icon: "📅", label: "Interviews Scheduled", value: stats.scheduled ?? 0, sub: "Kanban stage", grad: "linear-gradient(135deg,#14b8a6,#22c55e)", glow: "rgba(20,184,166,.35)" },
    { icon: "📝", label: "Drafts Waiting", value: stats.drafts ?? 5, sub: "Approve to send", grad: "linear-gradient(135deg,#eab308,#f97316)", glow: "rgba(234,179,8,.40)" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
      {cards.map((c, i) => {
        const isHover = hover === i;
        const isDraft = i === 7;
        return (
          <div
            key={c.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{
              background: isDraft
                ? "linear-gradient(135deg,#fffbeb,#fef3c7,#fff7ed)"
                : "linear-gradient(135deg,#ffffff 0%,#eef2ff 45%,#fdf4ff 100%)",
              border: isHover ? "1px solid #c7d2fe" : "1px solid #e0e7ff",
              borderRadius: 18, padding: "20px 18px", cursor: "pointer",
              position: "relative", overflow: "hidden",
              transform: isHover ? "translateY(-8px) scale(1.03) rotate(-0.5deg)" : "translateY(0) scale(1)",
              boxShadow: isHover
                ? `0 16px 32px rgba(79,70,229,.20), 0 24px 48px ${c.glow}, 0 0 0 2px rgba(124,58,237,.18)`
                : "0 4px 14px rgba(79,70,229,.08), 0 10px 28px rgba(79,70,229,.06)",
              transition: "all .25s cubic-bezier(.34,1.56,.64,1)",
            }}
          >
            {/* Top color bar */}
            <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 5, background: c.grad }} />
            {/* Icon */}
            <div style={{
              fontSize: 26, width: 44, height: 44, borderRadius: 12,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg,#eef2ff,#fdf4ff)",
              boxShadow: isHover ? `0 8px 18px ${c.glow}` : "0 4px 10px rgba(79,70,229,.10)",
              transform: isHover ? "scale(1.18) rotate(-8deg)" : "scale(1)",
              transition: "all .25s", marginBottom: 10,
            }}>{c.icon}</div>
            {/* Label */}
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#64748b" }}>{c.label}</div>
            {/* Number */}
            <div style={{
              fontSize: 36, fontWeight: 800, letterSpacing: "-1px", lineHeight: 1,
              margin: "6px 0", color: isHover ? "#4f46e5" : "#1e1b4b",
              transform: isHover ? "scale(1.12)" : "scale(1)", transformOrigin: "left center",
              transition: "all .25s",
            }}>{c.value}</div>
            {/* Sub */}
            <div style={{ fontSize: 12, fontWeight: 600, color: isHover ? "#475569" : "#94a3b8" }}>{c.sub}</div>
          </div>
        );
      })}
    </div>
  );
}