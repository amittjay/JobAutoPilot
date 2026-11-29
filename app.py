# app.py - JobAutoPilot Backend + SQL Server DESKTOP-68U9GSL\AMITT
import pyodbc, json
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

CONN_STR = (
    "DRIVER={ODBC Driver 17 for SQL Server};"
    "SERVER=DESKTOP-68U9GSL\\AMITT;"
    "DATABASE=JobAutoPilot;"
    "Trusted_Connection=yes;"
)

def get_conn():
    return pyodbc.connect(CONN_STR)

@app.route("/api/profile")
def get_profile():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT TOP 1 Name, Title, Location, Experience, CurrentCTC, ExpectedCTC, NoticePeriod, Email, Phone, LinkedIn FROM Profile")
    row = cur.fetchone(); conn.close()
    if not row: return jsonify({})
    return jsonify({
        "name": row[0], "title": row[1], "location": row[2], "experience": row[3],
        "email": row[7], "phone": row[8], "linkedin": row[9],
        "india_compensation": {"current_ctc_lpa": 20, "expected_ctc_lpa": 30, "notice_period": row[6]}
    })

@app.route("/api/answers")
def get_answers():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT QuestionKey, AnswerValue FROM Answers")
    data = {r[0]: r[1] for r in cur.fetchall()}
    conn.close()
    for k in list(data.keys()):
        if any(x in k.lower() for x in ["pan", "aadhar", "uan"]):
            data.pop(k)
    return jsonify(data)

@app.route("/api/jobs")
def get_jobs():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs ORDER BY Id DESC")
    jobs = [{"id": r[0], "title": r[1], "company": r[2], "portal": r[3], "match": r[4], "status": r[5], "location": r[6], "ctc": r[7], "skip_reason": r[8] or "", "questions": r[9] or "", "invite": bool(r[10])} for r in cur.fetchall()]
    conn.close()
    return jsonify(jobs)

@app.route("/api/jobs/search")
def search_jobs_like():
    q = request.args.get("q", "").strip()
    portal = request.args.get("portal", "").strip()
    conn = get_conn(); cur = conn.cursor()
    if not q:
        cur.execute("""
            SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs
            WHERE Title LIKE '%python%full%stack%' OR Title LIKE '%senior%python%' OR Title LIKE '%python%developer%'
               OR Title LIKE '%asp.net%core%' OR Title LIKE '%asp.net%angular%' OR Title LIKE '%dotnet%full%stack%'
               OR Title LIKE '%.net%full%stack%' OR Title LIKE '%angular%developer%' OR Title LIKE '%full%stack%developer%' OR Title LIKE '%senior%full%stack%'
            ORDER BY Id DESC
        """)
    else:
        like_pattern = "%" + "%".join(q.split()) + "%"
        if portal and portal != "All":
            cur.execute("SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs WHERE Portal=? AND Title LIKE ? ORDER BY Id DESC", portal, like_pattern)
        else:
            cur.execute("SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs WHERE Title LIKE ? ORDER BY Id DESC", like_pattern)
    jobs = [{"id": r[0], "title": r[1], "company": r[2], "portal": r[3], "match": r[4], "status": r[5], "location": r[6], "ctc": r[7], "skip_reason": r[8] or "", "questions": r[9] or "", "invite": bool(r[10])} for r in cur.fetchall()]
    conn.close()
    return jsonify(jobs)

@app.route("/api/jobs/not-matching")
def not_matching_jobs():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT Id, Title, Company, Portal, MatchPct, Status, SkipReason FROM Jobs WHERE NOT (Title LIKE '%python%' OR Title LIKE '%.net%' OR Title LIKE '%dotnet%' OR Title LIKE '%asp.net%' OR Title LIKE '%angular%' OR Title LIKE '%full%stack%') ORDER BY Id DESC")
    jobs = [{"id": r[0], "title": r[1], "company": r[2], "portal": r[3], "match": r[4], "status": r[5], "skip_reason": r[6] or ""} for r in cur.fetchall()]
    conn.close()
    return jsonify(jobs)

@app.route("/api/jobs/<int:job_id>")
def job_detail(job_id):
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived, RecruiterName, JobUrl, AppliedAt FROM Jobs WHERE Id=?", job_id)
    r = cur.fetchone(); conn.close()
    if not r: return jsonify({})
    return jsonify({"id": r[0], "title": r[1], "company": r[2], "portal": r[3], "match": r[4], "status": r[5], "location": r[6], "ctc": r[7], "skip_reason": r[8] or "", "questions": r[9] or "", "invite": bool(r[10]), "recruiter": r[11] or "", "url": r[12] or "", "applied_at": str(r[13]) if r[13] else ""})

@app.route("/api/stats")
def get_stats():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM Jobs"); scanned = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Status='APPLIED'"); applied = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE MatchPct > 80"); matched = cur.fetchone()[0]
    cur.execute("SELECT Used, LimitVal FROM Quota WHERE Id=1"); q = cur.fetchone()
    conn.close()
    return jsonify({"scanned": scanned, "applied": applied, "matched": matched, "interviews": 0, "quota_used": q[0] if q else 0, "quota_limit": q[1] if q else 40})

@app.route("/api/activity")
def get_activity():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT TOP 20 TimeText, Text FROM Activity ORDER BY Id DESC")
    data = [{"time": r[0], "text": r[1]} for r in cur.fetchall()]
    conn.close()
    return jsonify(data)

@app.route("/api/bot/status")
def bot_status():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT IsRunning, PortalsJson FROM BotState WHERE Id=1")
    r = cur.fetchone(); conn.close()
    return jsonify({"is_running": bool(r[0]), "portals": json.loads(r[1]) if r else {}})

@app.route("/api/bot/toggle", methods=["POST"])
def bot_toggle():
    data = request.json or {}
    conn = get_conn(); cur = conn.cursor()
    if "is_running" in data:
        cur.execute("UPDATE BotState SET IsRunning=? WHERE Id=1", int(data["is_running"]))
    if "portals" in data:
        cur.execute("UPDATE BotState SET PortalsJson=? WHERE Id=1", json.dumps(data["portals"]))
    conn.commit(); conn.close()
    return jsonify({"ok": True})

@app.route("/api/jobs/<int:job_id>/apply", methods=["POST"])
def apply_job(job_id):
    conn = get_conn(); cur = conn.cursor()
    cur.execute("UPDATE Jobs SET Status='APPLIED', AppliedAt=GETDATE() WHERE Id=?", job_id)
    cur.execute("INSERT INTO Activity (TimeText, Text) VALUES ('Now', ?)", f"Applied to Job Id {job_id} from Dashboard")
    conn.commit(); conn.close()
    return jsonify({"ok": True})

@app.route("/api/jobs/add", methods=["POST"])
def add_job():
    d = request.json or {}
    conn = get_conn(); cur = conn.cursor()
    cur.execute("INSERT INTO Jobs (Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered) VALUES (?,?,?,?,?,?,?,?,?)",
                d.get("title",""), d.get("company",""), d.get("portal","Naukri"), d.get("match",0), d.get("status","QUEUED"), d.get("location",""), d.get("ctc",""), d.get("skip_reason",""), d.get("questions",""))
    cur.execute("INSERT INTO Activity (TimeText, Text) VALUES ('Now', ?)", f"Found job: {d.get('title')} @ {d.get('company')}")
    conn.commit(); conn.close()
    return jsonify({"ok": True})

@app.route("/api/portal-stats")
def portal_stats():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("""
        SELECT Portal, COUNT(*) as total,
          SUM(CASE WHEN Status='APPLIED' THEN 1 ELSE 0 END) as applied,
          SUM(CASE WHEN Status='SKIPPED' THEN 1 ELSE 0 END) as skipped,
          SUM(CASE WHEN Status='QUEUED' THEN 1 ELSE 0 END) as queued,
          SUM(CASE WHEN InviteReceived=1 THEN 1 ELSE 0 END) as invites,
          AVG(CAST(MatchPct AS FLOAT)) as avg_match
        FROM Jobs GROUP BY Portal
    """)
    data = []
    for r in cur.fetchall():
        total = r[1] or 1
        data.append({"portal": r[0], "total": r[1], "applied": r[2] or 0, "skipped": r[3] or 0, "queued": r[4] or 0, "invites": r[5] or 0, "avg_match": round(r[6] or 0, 1), "apply_ratio": round((r[2] or 0) / total * 100, 1), "skip_ratio": round((r[3] or 0) / total * 100, 1)})
    conn.close()
    return jsonify(data)

@app.route("/api/naukri-summary")
def naukri_summary():
    conn = get_conn(); cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Portal='Naukri'"); total = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Portal='Naukri' AND Status='APPLIED'"); applied = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Portal='Naukri' AND InviteReceived=1"); invites = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Portal='Naukri' AND InviteReceived=1 AND Status='APPLIED'"); invite_applied = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Portal='Naukri' AND Status='SKIPPED'"); skipped = cur.fetchone()[0]
    conn.close()
    return jsonify({"portal": "Naukri", "total": total, "applied": applied, "skipped": skipped, "invites": invites, "invite_applied": invite_applied, "apply_ratio": round(applied / total * 100, 1) if total else 0, "invite_apply_ratio": round(invite_applied / invites * 100, 1) if invites else 0})

if __name__ == "__main__":
    app.run(port=5000, debug=True)