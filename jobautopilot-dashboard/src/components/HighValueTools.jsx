import { useState } from "react";

export default function HighValueTools({ selectedJob, wishlist }) {
  const [prep, setPrep] = useState(null);
  const [offers, setOffers] = useState([{ company: "", ctc: "", joining: "", location: "", remote: "No" }]);
  const [best, setBest] = useState(null);
  const [replies, setReplies] = useState(null);

  const getPrep = async () => {
    const jd = selectedJob?.jd || prompt("Paste JD for Interview Prep:");
    if (!jd) return;
    const r = await fetch("http://localhost:5000/api/interview-prep", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jd }) }).then(r => r.json());
    setPrep(r);
  };

  const addOffer = () => setOffers([...offers, { company: "", ctc: "", joining: "", location: "", remote: "No" }]);

  const compare = async () => {
    const r = await fetch("http://localhost:5000/api/offers/compare", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offers }) }).then(r => r.json());
    setBest(r.best);
  };

  const applyAll = async () => {
    const r = await fetch("http://localhost:5000/api/wishlist/apply-all", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wishlist: wishlist || [] }) }).then(r => r.json());
    alert(`Wishlist: ${r.to_apply} jobs ready to apply - Check match >=80% then Apply`);
  };

  const filledOffers = offers.filter(o => o.company || o.ctc);

  return (
    <div style={{ background: "#fff", border: "1px solid #e0e7ff", borderRadius: 18, padding: 18, marginBottom: 16, display: "flex", gap: 16 }}>
      {/* LEFT */}
      <div style={{ flex: 1.6, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#1e1b4b" }}>High Value - Prep + Offers + Wishlist</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          <button onClick={getPrep} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#fff", background: "#7c3aed", fontSize: 13 }}>Interview Prep Q&A</button>
          <button onClick={addOffer} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#1e1b4b", background: "#f1f5f9", fontSize: 13 }}>+ Add Offer</button>
          <button onClick={compare} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#fff", background: "#059669", fontSize: 13 }}>Compare Offers</button>
          <button onClick={applyAll} style={{ padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, color: "#fff", background: "#ea580c", fontSize: 13 }}>Apply All Wishlist ({(wishlist || []).length})</button>
        </div>

        {prep && <div style={{ marginTop: 12, background: "#f5f3ff", borderRadius: 12, padding: 12 }}>{prep.questions?.map((q, i) => (<div key={i} style={{ marginBottom: 10, fontSize: 13 }}><b>Q{i+1}: {q.q}</b><br /><span style={{ color: "#475569" }}>{q.a}</span></div>))}</div>}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {offers.map((o, i) => (
            <div key={i} style={{ background: "#f8fafc", border: "1px solid #eef2ff", borderRadius: 12, padding: 10, minWidth: 200, flex: 1 }}>
              <input placeholder="Company" value={o.company} onChange={e => { const c=[...offers]; c[i].company=e.target.value; setOffers(c); }} style={{ width: "100%", padding: 8, marginBottom: 6, borderRadius: 8, border: "1px solid #cbd5e1" }} />
              <input placeholder="CTC e.g. 30 LPA" value={o.ctc} onChange={e => { const c=[...offers]; c[i].ctc=e.target.value; setOffers(c); }} style={{ width: "100%", padding: 8, marginBottom: 6, borderRadius: 8, border: "1px solid #cbd5e1" }} />
              <input placeholder="Joining / Location" value={o.location} onChange={e => { const c=[...offers]; c[i].location=e.target.value; setOffers(c); }} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }} />
            </div>
          ))}
        </div>

        {best && <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: "#dcfce7", fontWeight: 700, fontSize: 13 }}>Best Offer: {best.company} - {best.ctc} - {best.location}</div>}
      </div>

      {/* RIGHT - Fills empty space */}
      <div style={{ flex: 1, background: "linear-gradient(135deg,#fdf4ff,#eef2ff)", border: "1px solid #ddd6fe", borderRadius: 12, padding: 14, alignSelf: "flex-start" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b style={{ fontSize: 13, color: "#4f46e5" }}>Best Offer So Far</b>
          <span style={{ background: "#7c3aed", color: "#fff", fontSize: 11, fontWeight: 800, padding: "5px 10px", borderRadius: 999 }}>{filledOffers.length} OFFERS</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 26, fontWeight: 800, color: "#1e1b4b" }}>{best ? `${best.company} - ${best.ctc}` : "30 LPA Target"}</div>
        <div style={{ fontSize: 12.5, color: "#64748b" }}>Current: 20 LPA • Target: 30 LPA • Don't accept below 28 LPA</div>
        <div style={{ marginTop: 12, fontSize: 13, color: "#1e1b4b", lineHeight: 1.8, borderTop: "1px solid #e0e7ff", paddingTop: 10 }}>
          <div>Wishlist: <b>{(wishlist || []).length} jobs</b></div>
          <div>Offers Added: <b>{filledOffers.length}</b></div>
          <div>Next Step: <b>Prep 5 Q&A daily</b></div>
          <div>Rule: <b>Compare before you accept</b></div>
        </div>
      </div>
    </div>
  );
}