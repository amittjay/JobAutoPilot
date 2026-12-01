# -*- coding: utf-8 -*-
import os, json, threading, re, glob
import pyodbc
from flask import Flask, jsonify, request, Response
from modules.module2_profiles import (
    get_profile_status,
    pick_profile_for_apply,
    record_apply,
    set_session_status,
    get_expired_sessions,
    reset_daily_counts,
)
from modules.module1_shield import (
    get_shield_config,
    check_job,
    log_blocked,
    get_shield_logs,
    is_portal_banned,
)
from modules.scraper import run_scraper
from modules.module9_ab_test import get_ab_config, calculate_report
from modules.module7_prep import get_prep_config, generate_prep
from modules.module8_mock import get_mock_config, start_session, answer_question
from modules.module6_calendar import (
    get_calendar_config,
    get_free_slots,
    build_availability_reply,
    create_event,
    check_conflict,
)
from modules.module5_cold_email import (
    get_cold_email_config,
    generate_emails,
    build_cold_email,
)
from modules.module3_portfolio import (
    match_projects,
    build_portfolio_block,
    inject_into_cover_letter,
    get_projects,
)
from modules.module4_networking import get_networking_config, build_note, can_send_today

from ai_helper import (
    find_hr_email,
    generate_cover_letter,
    load_profile,
    select_resume,
    parse_ctc,
    check_salary_filter,
    local_match_score,
    check_duplicate_decision,
    jd_hash,
)
from ai_helper import local_match_score as evaluate_jd
from modules.module1_shield import (
    check_job,
    is_portal_paused,
    pause_portal,
    unpause_portal,
    get_all_pauses,
    get_freshness_headline,
    get_freshness_skill_tweak,
    human_delay,
    get_shield_config,
)

try:
    from extras import (
        interview_prep,
        compare_offers,
        detect_replies,
        apply_all_wishlist,
        verify_email,
        tailor_resume,
        build_export_csv,
        health_status,
        search_jobs,
        make_cover_letter,
    )

    HAS_EXTRAS = True
except Exception as e:
    print(f"[extras] not loaded: {e}")
    HAS_EXTRAS = False

    def interview_prep(jd, p):
        return {"prep": "extras.py missing"}

    def compare_offers(o):
        return {"offers": o}

    def detect_replies(e):
        return {"replies": []}

    def apply_all_wishlist(w):
        return {"ok": True}

    def verify_email(e):
        return {"ok": True, "email": e}

    def tailor_resume(p, jd):
        return {"ok": True}

    def build_export_csv(a, b, c):
        return "a,b\n"

    def health_status():
        return {"ok": True}

    def search_jobs(j, q):
        return []

    def make_cover_letter(p, j):
        return "Cover letter"


try:
    from flask_cors import CORS

    _has_cors = True
except ImportError:
    _has_cors = False
app = Flask(__name__)
if _has_cors:
    CORS(app)


def load_cfg():
    try:
        with open("config.json", encoding="utf-8") as f:
            return json.load(f)
    except:
        return {"modules": {}}


CFG = load_cfg()


def mod_on(k):
    return CFG.get("modules", {}).get(k, False)


def m1_is_ghost(job):
    if not mod_on("module1_shield"):
        return False, ""
    cfg1 = CFG.get("module1", {})
    if (job.get("applicants") or 0) > cfg1.get("max_applicants", 1000):
        return True, f"GHOST - Applicants > {cfg1.get('max_applicants', 1000)}"
    if (job.get("posted_days_ago") or 0) > cfg1.get("max_posted_days", 10):
        return True, "STALE - Posted > 10 days"
    txt = f"{job.get('title', '')} {job.get('jd', '')}".lower()
    for kw in cfg1.get("scam_keywords", ["bond", "security deposit", "pay to apply"]):
        if kw in txt:
            return True, f"SCAM - Keyword {kw}"
    return False, ""


def clean_portal(p):
    NA = "Na" + "ukri"
    IN = "In" + "deed"
    if p is None:
        return NA
    s = str(p).strip()
    if "canonical_name=" in s:
        m = re.search(r"canonical_name=([^]\|]+)", s)
        if m:
            return m.group(1).strip()
    s = re.sub(r"^[\[\{\(]+", "", s)
    s = re.sub(r"[\]\}\)]+$", "", s)
    s = s.strip()
    low = s.lower()
    mapping = {
        ("na" + "ukri").lower(): NA,
        "linkedin": "LinkedIn",
        ("in" + "deed").lower(): IN,
        "hirist": "Hirist",
        "foundit": "Foundit",
        "instahyre": "Instahyre",
        "wellfound": "Wellfound",
        "himalayas": "Himalayas",
        "remotive": "Himalayas",
        "himalayas_remotive": "Himalayas",
    }
    return mapping.get(low, s if s else NA)


CONN_STR = "DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-68U9GSL\\AMITT;DATABASE=JobAutoPilot;Trusted_Connection=yes;"


def get_conn():
    return pyodbc.connect(CONN_STR, timeout=5)


def safe_conn():
    try:
        return get_conn()
    except Exception as e:
        print(f"[DB] Connection failed: {e}")
        return None


def get_db():
    return safe_conn()


@app.route("/")
def home():
    return jsonify(
        {
            "status": "JobAutoPilot Backend is LIVE",
            "api": "/api/jobs, /api/profile, /api/stats, /api/profiles, /api/portals/status",
        }
    )


@app.route("/health")
def health():
    return jsonify({"ok": True})


@app.route("/api/profile")
def get_profile():
    conn = safe_conn()
    if not conn:
        try:
            with open("profile.json", encoding="utf-8") as f:
                p = json.load(f)
            return jsonify(
                {
                    "name": p.get("name", ""),
                    "title": p.get("headline", ""),
                    "location": p.get("location", ""),
                    "experience": p.get("experience_label", ""),
                    "email": p.get("email", ""),
                    "phone": p.get("phone", ""),
                    "linkedin": p.get("linkedin", ""),
                    "india_compensation": p.get("india_compensation", {}),
                }
            )
        except Exception:
            return jsonify({})
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT TOP 1 Name, Title, Location, Experience, CurrentCTC, ExpectedCTC, NoticePeriod, Email, Phone, LinkedIn FROM Profile"
        )
        row = cur.fetchone()
        conn.close()
        if not row:
            return jsonify({})
        return jsonify(
            {
                "name": row[0],
                "title": row[1],
                "location": row[2],
                "experience": row[3],
                "email": row[7],
                "phone": row[8],
                "linkedin": row[9],
                "india_compensation": {
                    "current_ctc_lpa": 20,
                    "expected_ctc_lpa": 30,
                    "notice_period": row[6],
                },
            }
        )
    except Exception as e:
        print(e)
        return jsonify({})


@app.route("/api/answers")
def get_answers():
    conn = safe_conn()
    if not conn:
        return jsonify({})
    cur = conn.cursor()
    cur.execute("SELECT QuestionKey, AnswerValue FROM Answers")
    data = {r[0]: r[1] for r in cur.fetchall()}
    conn.close()
    for k in list(data.keys()):
        if any(x in k.lower() for x in ["pan", "aadhar", "uan"]):
            data.pop(k)
    return jsonify(data)


@app.route("/api/jobs", methods=["GET"])
def get_jobs_filtered():
    days = request.args.get("days", "")
    company = request.args.get("company", "")
    search = request.args.get("search", "")
    status = request.args.get("status", "")
    q_param = request.args.get("q", "")
    if q_param and not search:
        search = q_param
    conn = safe_conn()
    if not conn:
        return jsonify([])
    cur = conn.cursor()
    q = "SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived, RecruiterEmail, EmailedRecruiter, JDHash, PostedDate, JDText, MatchReason FROM Jobs WHERE 1=1"
    params = []
    if status and status != "All":
        q += " AND Status=?"
        params.append(status)
    if days and days != "All":
        q += f" AND AppliedAt >= DATEADD(DAY, -{int(days)}, GETDATE())"
    if company:
        q += " AND Company LIKE ?"
        params.append(f"%{company}%")
    if search:
        q += " AND (Title LIKE ? OR Company LIKE ? OR RecruiterEmail LIKE ? OR JDText LIKE ?)"
        params += [f"%{search}%"] * 4
    q += " ORDER BY Id DESC"
    cur.execute(q, params)
    jobs = [
        {
            "id": r[0],
            "title": r[1],
            "company": r[2],
            "portal": clean_portal(r[3]),
            "match": r[4],
            "status": r[5],
            "location": r[6],
            "ctc": r[7],
            "skip_reason": r[8] or "",
            "questions": r[9] or "",
            "invite": bool(r[10]),
            "recruiter_email": r[11] or "",
            "emailed_recruiter": bool(r[12]),
            "jd_hash": r[13] or "",
            "posted_date": str(r[14]) if r[14] else "",
            "jd": r[15] or "",
            "match_reason": r[16] or "",
        }
        for r in cur.fetchall()
    ]
    conn.close()
    return jsonify(jobs)


@app.route("/api/verify-email")
def api_verify_email():
    return jsonify(verify_email(request.args.get("email", "")))


@app.route("/api/tailor-resume", methods=["POST"])
def api_tailor():
    d = request.json or {}
    prof = d.get(
        "profile",
        {
            "name": "Amit Kumar Tiwari",
            "active_skills": [
                "Python",
                "Flask",
                "FastAPI",
                "React.js",
                ".NET Core",
                "C#",
                "Angular",
                "SQL Server",
            ],
        },
    )
    return jsonify(tailor_resume(prof, d.get("jd", "")))


@app.route("/api/export")
def api_export():
    csv_data = build_export_csv([], [], [])
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=JobAutoPilot_Export.csv"},
    )


@app.route("/api/health")
def api_health():
    return jsonify(health_status())


@app.route("/api/jobs/search")
def search_jobs_like():
    q = request.args.get("q", "").strip()
    portal = request.args.get("portal", "").strip()
    conn = safe_conn()
    if not conn:
        return jsonify([])
    cur = conn.cursor()
    if not q:
        cur.execute(
            "SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs WHERE Title LIKE '%python%full%stack%' OR Title LIKE '%senior%python%' ORDER BY Id DESC"
        )
    else:
        like_pattern = "%" + "%".join(q.split()) + "%"
        if portal and portal != "All":
            cur.execute(
                "SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs WHERE Portal=? AND Title LIKE ? ORDER BY Id DESC",
                clean_portal(portal),
                like_pattern,
            )
        else:
            cur.execute(
                "SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived FROM Jobs WHERE Title LIKE ? ORDER BY Id DESC",
                like_pattern,
            )
    jobs = [
        {
            "id": r[0],
            "title": r[1],
            "company": r[2],
            "portal": clean_portal(r[3]),
            "match": r[4],
            "status": r[5],
            "location": r[6],
            "ctc": r[7],
            "skip_reason": r[8] or "",
            "questions": r[9] or "",
            "invite": bool(r[10]),
        }
        for r in cur.fetchall()
    ]
    conn.close()
    return jsonify(jobs)


@app.route("/api/jobs/<int:job_id>")
def job_detail(job_id):
    conn = safe_conn()
    if not conn:
        return jsonify({})
    cur = conn.cursor()
    cur.execute(
        "SELECT Id, Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, InviteReceived, RecruiterName, JobUrl, AppliedAt FROM Jobs WHERE Id=?",
        job_id,
    )
    r = cur.fetchone()
    conn.close()
    if not r:
        return jsonify({})
    return jsonify(
        {
            "id": r[0],
            "title": r[1],
            "company": r[2],
            "portal": clean_portal(r[3]),
            "match": r[4],
            "status": r[5],
            "location": r[6],
            "ctc": r[7],
            "skip_reason": r[8] or "",
            "questions": r[9] or "",
            "invite": bool(r[10]),
            "recruiter": r[11] or "",
            "url": r[12] or "",
            "applied_at": str(r[13]) if r[13] else "",
        }
    )


@app.route("/api/stats")
def get_stats():
    conn = safe_conn()
    if not conn:
        return jsonify(
            {
                "scanned": 0,
                "applied": 0,
                "matched": 0,
                "interviews": 0,
                "quota_used": 0,
                "quota_limit": 40,
            }
        )
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM Jobs")
    scanned = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE Status='APPLIED'")
    applied = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM Jobs WHERE MatchPct > 80")
    matched = cur.fetchone()[0]
    try:
        cur.execute("SELECT Used, LimitVal FROM Quota WHERE Id=1")
        q = cur.fetchone()
    except Exception:
        q = None
    conn.close()
    return jsonify(
        {
            "scanned": scanned,
            "applied": applied,
            "matched": matched,
            "interviews": 0,
            "quota_used": q[0] if q else 0,
            "quota_limit": q[1] if q else 40,
        }
    )


@app.route("/api/activity")
def get_activity():
    conn = safe_conn()
    if not conn:
        return jsonify([])
    cur = conn.cursor()
    cur.execute("SELECT TOP 20 TimeText, Text FROM Activity ORDER BY Id DESC")
    data = [{"time": r[0], "text": r[1]} for r in cur.fetchall()]
    conn.close()
    return jsonify(data)


@app.route("/api/bot/status")
def bot_status():
    conn = safe_conn()
    if not conn:
        return jsonify({"is_running": False, "portals": {}})
    cur = conn.cursor()
    cur.execute("SELECT IsRunning, PortalsJson FROM BotState WHERE Id=1")
    r = cur.fetchone()
    conn.close()
    return jsonify(
        {
            "is_running": bool(r[0]) if r else False,
            "portals": json.loads(r[1]) if r and r[1] else {},
        }
    )


@app.route("/api/bot/toggle", methods=["POST"])
def bot_toggle():
    data = request.json or {}
    conn = safe_conn()
    if not conn:
        return jsonify({"ok": False, "error": "DB down"}), 500
    cur = conn.cursor()
    if "is_running" in data:
        cur.execute(
            "UPDATE BotState SET IsRunning=? WHERE Id=1", int(data["is_running"])
        )
    if "portals" in data:
        cur.execute(
            "UPDATE BotState SET PortalsJson=? WHERE Id=1", json.dumps(data["portals"])
        )
    conn.commit()
    conn.close()
    return jsonify({"ok": True})


@app.route("/api/jobs/<int:job_id>/apply", methods=["POST"])
def apply_job(job_id):
    conn = safe_conn()
    if not conn:
        return jsonify({"ok": False}), 500
    cur = conn.cursor()
    cur.execute(
        "UPDATE Jobs SET Status='APPLIED', AppliedAt=GETDATE() WHERE Id=?", job_id
    )
    cur.execute(
        "INSERT INTO Activity (TimeText, Text) VALUES ('Now', ?)",
        f"Applied to Job Id {job_id} from Dashboard",
    )
    conn.commit()
    conn.close()
    return jsonify({"ok": True})


@app.route("/api/jobs/add", methods=["POST"])
def add_job():
    d = request.json or {}
    portal = clean_portal(d.get("portal", "Naukri"))
    conn = safe_conn()
    if not conn:
        return jsonify({"ok": False, "error": "DB down"}), 500
    cur = conn.cursor()
    try:
        cur.execute(
            "INSERT INTO Jobs (Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered, RecruiterEmail, JDHash, EmailedRecruiter, PostedDate, InviteReceived) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            d.get("title", ""),
            d.get("company", ""),
            portal,
            d.get("match", 0),
            d.get("status", "QUEUED"),
            d.get("location", ""),
            d.get("ctc", ""),
            d.get("skip_reason", ""),
            d.get("questions", ""),
            d.get("recruiter_email", ""),
            d.get("jd_hash", ""),
            int(bool(d.get("emailed_recruiter", False))),
            d.get("posted_date", ""),
            1 if d.get("invite") else 0,
        )
    except Exception:
        cur.execute(
            "INSERT INTO Jobs (Title, Company, Portal, MatchPct, Status, Location, CTC, SkipReason, QuestionsAnswered) VALUES (?,?,?,?,?,?,?,?,?)",
            d.get("title", ""),
            d.get("company", ""),
            portal,
            d.get("match", 0),
            d.get("status", "QUEUED"),
            d.get("location", ""),
            d.get("ctc", ""),
            d.get("skip_reason", ""),
            d.get("questions", ""),
        )
    cur.execute(
        "INSERT INTO Activity (TimeText, Text) VALUES ('Now', ?)",
        f"Found job: {d.get('title')} @ {d.get('company')}",
    )
    conn.commit()
    conn.close()
    return jsonify({"ok": True})


@app.route("/api/portal-stats")
def portal_stats():
    conn = safe_conn()
    if not conn:
        return jsonify([])
    cur = conn.cursor()
    cur.execute(
        "SELECT Portal, COUNT(*) as total, SUM(CASE WHEN Status='APPLIED' THEN 1 ELSE 0 END) as applied, SUM(CASE WHEN Status='SKIPPED' THEN 1 ELSE 0 END) as skipped, SUM(CASE WHEN Status='QUEUED' THEN 1 ELSE 0 END) as queued, SUM(CASE WHEN InviteReceived=1 THEN 1 ELSE 0 END) as invites, AVG(CAST(MatchPct AS FLOAT)) as avg_match FROM Jobs GROUP BY Portal"
    )
    data = []
    for r in cur.fetchall():
        total = r[1] or 1
        data.append(
            {
                "portal": clean_portal(r[0]),
                "total": r[1],
                "applied": r[2] or 0,
                "skipped": r[3] or 0,
                "queued": r[4] or 0,
                "invites": r[5] or 0,
                "avg_match": round(r[6] or 0, 1),
                "apply_ratio": round((r[2] or 0) / total * 100, 1),
                "skip_ratio": round((r[3] or 0) / total * 100, 1),
            }
        )
    conn.close()
    return jsonify(data)


@app.route("/api/profiles", methods=["GET"])
def get_profiles():
    try:
        with open("profile.json", encoding="utf-8") as f:
            main = json.load(f)
    except Exception:
        main = {}
    profiles = [
        {
            "id": "main",
            "name": main.get("name", ""),
            "headline": main.get("headline", ""),
            "active_skills": main.get("active_skills", main.get("core_skills", [])),
            "skill_rotation_pool": main.get("skill_rotation_pool", []),
            "last_sync": main.get("last_sync", ""),
        }
    ]
    for path in glob.glob("profiles/*.json"):
        try:
            with open(path, encoding="utf-8") as f:
                p = json.load(f)
            profiles.append(
                {
                    "id": os.path.basename(path),
                    "name": p.get("name", ""),
                    "headline": p.get("headline", ""),
                    "active_skills": p.get("active_skills", p.get("core_skills", [])),
                    "skill_rotation_pool": p.get("skill_rotation_pool", []),
                    "last_sync": p.get("last_sync", ""),
                }
            )
        except Exception:
            pass
    return jsonify(profiles)


@app.route("/api/profiles/sync", methods=["POST"])
def sync_profile_api():
    try:
        from profile_sync import sync_profile_now

        res = sync_profile_now()
        return jsonify({"ok": True, **res})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.route("/api/jobs/update", methods=["POST"])
def update_job():
    data = request.json or {}
    conn = safe_conn()
    if not conn:
        return jsonify({"ok": False, "error": "DB down"}), 500
    cur = conn.cursor()
    try:
        if data.get("id"):
            if data.get("status"):
                cur.execute(
                    "UPDATE Jobs SET Status=? WHERE Id=?", data["status"], data["id"]
                )
            if "emailed_recruiter" in data:
                try:
                    cur.execute(
                        "UPDATE Jobs SET EmailedRecruiter=? WHERE Id=?",
                        int(bool(data["emailed_recruiter"])),
                        data["id"],
                    )
                except Exception:
                    pass
            if data.get("recruiter_email"):
                try:
                    cur.execute(
                        "UPDATE Jobs SET RecruiterEmail=? WHERE Id=?",
                        data["recruiter_email"],
                        data["id"],
                    )
                except Exception:
                    pass
            if data.get("invite") is not None:
                try:
                    cur.execute(
                        "UPDATE Jobs SET InviteReceived=? WHERE Id=?",
                        1 if data["invite"] else 0,
                        data["id"],
                    )
                except Exception:
                    pass
        conn.commit()
    except Exception as e:
        print(f"[update_job] {e}")
    finally:
        conn.close()
    return jsonify({"ok": True})


PORTAL_LOGIN_URLS = {
    "naukri": "https://www.naukri.com/nlogin/login",
    "linkedin": "https://www.linkedin.com/login",
    "indeed": "https://secure.indeed.com/auth",
    "hirist": "https://www.hirist.tech/",
    "foundit": "https://www.foundit.in/login",
    "instahyre": "https://www.instahyre.com/login/",
    "wellfound": "https://wellfound.com/login",
    "himalayas": "https://himalayas.app/login",
}


def _do_login(portal, url):
    try:
        from playwright.sync_api import sync_playwright

        def launch():
            with sync_playwright() as pw:
                b = pw.chromium.launch(headless=False)
                ctx = b.new_context()
                page = ctx.new_page()
                page.goto(url, timeout=30000)
                print(f"[Login {portal}] Browser opened - Login manually, 2 mins")
                page.wait_for_timeout(120000)
                try:
                    os.makedirs("sessions", exist_ok=True)
                    ctx.storage_state(path=f"sessions/{portal}.json")
                    print(f"[Login {portal}] Session saved")
                except Exception as e:
                    print(f"[Login {portal}] Save failed: {e}")
                b.close()

        threading.Thread(target=launch, daemon=True).start()
        return jsonify(
            {"ok": True, "message": f"Browser launched for {portal} - Login manually"}
        )
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.route("/api/login-session", methods=["POST"])
def login_session():
    return login_session_portal("naukri")


@app.route("/api/login-session/<portal>", methods=["POST"])
def login_session_portal(portal):
    portal = portal.lower().strip()
    url = PORTAL_LOGIN_URLS.get(portal)
    if not url:
        return jsonify({"ok": False, "error": f"Unknown portal {portal}"}), 400
    return _do_login(portal, url)


@app.route("/api/portals/login/<portal>", methods=["POST"])
def portals_login_alias(portal):
    return login_session_portal(portal)


@app.route("/api/portals/status", methods=["GET"])
def portals_status():
    sessions = {
        p: os.path.exists(f"sessions/{p}.json") for p in PORTAL_LOGIN_URLS.keys()
    }
    return jsonify({"sessions": sessions, "portals": list(PORTAL_LOGIN_URLS.keys())})


def _run_portal_job(portal):
    portal = portal.lower().strip()
    print(f"[Apply] Running scraper for: {portal}")
    try:
        mod = __import__(f"portals.{portal}", fromlist=["run_" + portal])
        fn = getattr(mod, "run_" + portal)
        return fn()
    except Exception as e:
        import traceback

        traceback.print_exc()
        return f"Apply failed: {e}"


@app.route("/api/portals/apply/<portal>", methods=["POST"])
def apply_portal(portal):
    portal = portal.lower().strip()
    print(f"[Apply] Triggered for portal: {portal}")
    conn = safe_conn()
    if conn:
        try:
            cur = conn.cursor()
            cur.execute(
                "INSERT INTO Activity (TimeText, Text) VALUES ('Now', ?)",
                f"Apply triggered from UI for portal: {portal}",
            )
            conn.commit()
            conn.close()
        except Exception:
            pass
    threading.Thread(target=_run_portal_job, args=(portal,), daemon=True).start()
    return jsonify(
        {
            "ok": True,
            "portal": portal,
            "message": f"Apply started for {portal} - Check Live Logs / Backend terminal",
        }
    )


@app.route("/api/apply/<portal>", methods=["POST"])
def apply_alias(portal):
    return apply_portal(portal)


@app.route("/api/inbox/check", methods=["POST"])
def check_inbox_api():
    try:
        from email_worker import check_inbox_for_replies

        n = check_inbox_for_replies()
        return jsonify({"ok": True, "updated": n})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.route("/api/logs", methods=["GET"])
def get_logs():
    try:
        with open("jobautopilot.log", encoding="utf-8", errors="ignore") as f:
            lines = f.readlines()[-100:]
        return jsonify({"logs": lines})
    except Exception:
        return jsonify({"logs": []})


@app.route("/api/drafts", methods=["GET"])
def get_drafts():
    status = request.args.get("status", "")
    days = request.args.get("days", "")
    company = request.args.get("company", "")
    search = request.args.get("search", "")
    conn = safe_conn()
    if not conn:
        return jsonify([])
    cur = conn.cursor()
    q = "SELECT Id, JobId, Company, Title, RecruiterEmail, RecruiterName, Subject, Body, JDText, MatchPct, MatchReason, SkillsMatched, Status, CreatedAt, SentAt FROM Drafts WHERE 1=1"
    params = []
    if status and status != "All":
        q += " AND Status=?"
        params.append(status)
    if days and days != "All":
        q += f" AND CreatedAt >= DATEADD(DAY, -{int(days)}, GETDATE())"
    if company:
        q += " AND Company LIKE ?"
        params.append(f"%{company}%")
    if search:
        q += " AND (Title LIKE ? OR Company LIKE ? OR RecruiterEmail LIKE ? OR JDText LIKE ?)"
        params += [f"%{search}%"] * 4
    q += " ORDER BY Id DESC"
    cur.execute(q, params)
    drafts = [
        {
            "id": r[0],
            "job_id": r[1],
            "company": r[2],
            "title": r[3],
            "recruiter_email": r[4],
            "recruiter_name": r[5],
            "subject": r[6],
            "body": r[7],
            "jd": r[8] or "",
            "match": r[9],
            "match_reason": r[10] or "",
            "skills_matched": r[11] or "",
            "status": r[12],
            "created_at": str(r[13]),
            "sent_at": str(r[14]) if r[14] else "",
        }
        for r in cur.fetchall()
    ]
    conn.close()
    return jsonify(drafts)


@app.route("/api/drafts/<int:draft_id>", methods=["GET"])
def get_draft(draft_id):
    conn = safe_conn()
    cur = conn.cursor()
    cur.execute(
        "SELECT Id, JobId, Company, Title, RecruiterEmail, RecruiterName, Subject, Body, JDText, MatchPct, MatchReason, SkillsMatched, Status FROM Drafts WHERE Id=?",
        draft_id,
    )
    r = cur.fetchone()
    conn.close()
    if not r:
        return jsonify({}), 404
    return jsonify(
        {
            "id": r[0],
            "job_id": r[1],
            "company": r[2],
            "title": r[3],
            "recruiter_email": r[4],
            "recruiter_name": r[5],
            "subject": r[6],
            "body": r[7],
            "jd": r[8] or "",
            "match": r[9],
            "match_reason": r[10] or "",
            "skills_matched": r[11] or "",
            "status": r[12],
        }
    )


@app.route("/api/drafts/<int:draft_id>", methods=["PUT"])
def update_draft(draft_id):
    d = request.json or {}
    conn = safe_conn()
    cur = conn.cursor()
    cur.execute(
        "UPDATE Drafts SET Subject=?, Body=?, RecruiterEmail=?, Status='EDITED' WHERE Id=?",
        d.get("subject", ""),
        d.get("body", ""),
        d.get("recruiter_email", ""),
        draft_id,
    )
    conn.commit()
    conn.close()
    return jsonify({"ok": True, "message": "Draft updated"})


@app.route("/api/drafts/<int:draft_id>/send", methods=["POST"])
def send_draft_api(draft_id):
    try:
        from portals._common import send_approved_draft_by_id

        ok = send_approved_draft_by_id(draft_id)
    except Exception as e:
        print(f"[send_draft] {e}")
        ok = False
    return jsonify(
        {"ok": ok, "message": "Sent!" if ok else "Send failed - Check SMTP in .env"}
    )


@app.route("/api/find-hr-email", methods=["POST"])
def find_hr_email_api():
    d = request.json or {}
    email, source = find_hr_email(
        d.get("company", ""),
        d.get("jd", "") or d.get("jd_text", ""),
        existing=d.get("existing", ""),
    )
    return jsonify({"ok": True, "email": email, "source": source})


@app.route("/api/jobs/find-hr-email", methods=["POST"])
def find_hr_email_jobs_alias():
    d = request.json or {}
    jd_text = d.get("jd_text", "") or d.get("jd", "") or ""
    email, source = find_hr_email(d.get("company", ""), jd_text)
    if email and d.get("title"):
        conn = safe_conn()
        if conn:
            try:
                cur = conn.cursor()
                cur.execute(
                    "UPDATE Jobs SET RecruiterEmail=? WHERE Company=? AND Title=?",
                    (email, d.get("company", ""), d.get("title", "")),
                )
                conn.commit()
                conn.close()
            except Exception:
                pass
    return jsonify({"ok": True, "email": email, "source": source})


@app.route("/api/cover-letter", methods=["POST"])
def cover_letter_api():
    d = request.json or {}
    prof = load_profile()
    cover = generate_cover_letter(
        d.get("title", ""),
        d.get("company", ""),
        prof,
        d.get("matched", []),
        d.get("jd", ""),
    )
    return jsonify({"ok": True, "cover_letter": cover})


@app.route("/api/jobs/<int:job_id>/cover-letter", methods=["GET"])
def job_cover_letter(job_id):
    prof = load_profile()
    conn = safe_conn()
    if not conn:
        return jsonify({"ok": False, "cover": ""})
    cur = conn.cursor()
    cur.execute(
        "SELECT Title, Company, JDText, MatchPct FROM Jobs WHERE Id=?", (job_id,)
    )
    r = cur.fetchone()
    conn.close()
    if not r:
        return jsonify({"ok": False, "cover": ""})
    title, company, jd_text, match_pct = r
    result = evaluate_jd(title, jd_text or title, prof)
    matched = result.get("matched", result.get("matched_skills", []))
    cover = generate_cover_letter(title, company, prof, matched, jd_text or "")
    return jsonify({"ok": True, "cover": cover, "cover_letter": cover})


@app.route("/api/jobs/<int:job_id>/resume", methods=["GET"])
def get_job_resume(job_id):
    conn = safe_conn()
    if not conn:
        return jsonify({"resume": "Amit_Kumar_Tiwari_Resume.pdf", "reason": "DB down"})
    cur = conn.cursor()
    cur.execute("SELECT Title, JDText FROM Jobs WHERE Id=?", (job_id,))
    r = cur.fetchone()
    conn.close()
    if not r:
        return jsonify(
            {"resume": "Amit_Kumar_Tiwari_Resume.pdf", "reason": "Job not found"}
        )
    avail = [os.path.basename(p) for p in glob.glob("assets/*.pdf")]
    resume, reason = select_resume(r[0], r[1] or "", avail)
    return jsonify({"resume": resume, "reason": reason, "available": avail})


@app.route("/api/jobs/check-duplicate", methods=["POST"])
def check_duplicate_api():
    d = request.json or {}
    new_job = {
        "company": d.get("company", ""),
        "title": d.get("title", ""),
        "jd": d.get("jd", "") or d.get("jd_text", ""),
        "posted_date": d.get("posted_date", ""),
        "match_pct": d.get("match_pct", d.get("match", 0)),
    }
    conn = safe_conn()
    if not conn:
        return jsonify(
            {
                "is_duplicate": False,
                "should_apply": True,
                "reason": "DB down, cannot check",
            }
        )
    cur = conn.cursor()
    cur.execute(
        "SELECT TOP 1 Title, Company, JDText, PostedDate, MatchPct FROM Jobs WHERE Company=? AND Status='APPLIED' ORDER BY Id DESC",
        (new_job["company"],),
    )
    ro = cur.fetchone()
    conn.close()
    if not ro:
        return jsonify(
            {
                "is_duplicate": False,
                "should_apply": True,
                "reason": "No previous applied job for this company",
                "jd_hash": jd_hash(new_job["company"], new_job["jd"]),
            }
        )
    old_job = {
        "title": ro[0],
        "company": ro[1],
        "jd": ro[2] or "",
        "posted_date": str(ro[3]) if ro[3] else "",
        "match_pct": ro[4] or 0,
    }
    should_apply, dup_reason, dup_status = check_duplicate_decision(new_job, old_job)
    return jsonify(
        {
            "is_duplicate": not should_apply,
            "should_apply": should_apply,
            "reason": dup_reason,
            "status": dup_status,
            "jd_hash": jd_hash(new_job["company"], new_job["jd"]),
        }
    )


@app.route("/api/followups/due", methods=["GET"])
def followups_due():
    conn = safe_conn()
    if not conn:
        return jsonify({"day4": [], "day7": [], "no_response": []})
    cur = conn.cursor()
    try:
        cur.execute(
            "SELECT Id, Title, Company, Portal, AppliedAt, RecruiterEmail, MatchPct, Status FROM Jobs WHERE Status='APPLIED' ORDER BY AppliedAt DESC"
        )
        rows = cur.fetchall()
    except Exception as e:
        return jsonify({"day4": [], "day7": [], "no_response": [], "error": str(e)})
    from datetime import datetime as _dt

    day4 = []
    day7 = []
    no_resp = []
    for r in rows:
        job_id, title, company, portal, applied_at, hr_email, match_pct, status = r
        if not applied_at:
            continue
        try:
            applied_dt = (
                _dt.strptime(str(applied_at)[:19], "%Y-%m-%d %H:%M:%S")
                if isinstance(applied_at, str)
                else applied_at
            )
        except:
            continue
        days_since = (_dt.now() - applied_dt).days
        cur2 = conn.cursor()
        cur2.execute(
            "SELECT COUNT(*) FROM Drafts WHERE Company=? AND Title=? AND Subject LIKE '%Follow-Up 1%' AND Status='SENT'",
            (company, title),
        )
        fu1_sent = cur2.fetchone()[0] > 0
        cur2.execute(
            "SELECT COUNT(*) FROM Drafts WHERE Company=? AND Title=? AND Subject LIKE '%Final Follow-Up%' AND Status='SENT'",
            (company, title),
        )
        fu_final_sent = cur2.fetchone()[0] > 0
        job_obj = {
            "id": job_id,
            "title": title,
            "company": company,
            "portal": clean_portal(portal),
            "applied_at": str(applied_at),
            "days_since": days_since,
            "recruiter_email": hr_email or "",
            "match": match_pct,
            "status": status,
            "fu1_sent": fu1_sent,
            "fu_final_sent": fu_final_sent,
        }
        if fu1_sent and fu_final_sent:
            if days_since >= 8:
                no_resp.append(job_obj)
            continue
        if fu1_sent and not fu_final_sent:
            if days_since >= 7:
                day7.append(job_obj)
            continue
        if not fu1_sent:
            if days_since >= 7:
                day7.append({**job_obj, "note": "Missed Day 4 - Send Final directly"})
            elif days_since >= 4:
                day4.append(job_obj)
    conn.close()
    return jsonify(
        {
            "day4": day4,
            "day7": day7,
            "no_response": no_resp,
            "counts": {
                "day4": len(day4),
                "day7": len(day7),
                "no_response": len(no_resp),
            },
        }
    )


@app.route("/api/followups/create", methods=["POST"])
def create_followup_draft():
    d = request.json or {}
    job_id = d.get("job_id")
    fu_type = d.get("type", "FU1")
    if not job_id:
        return jsonify({"ok": False, "error": "job_id required"}), 400
    prof = load_profile()
    conn = safe_conn()
    if not conn:
        return jsonify({"ok": False, "error": "DB down"}), 500
    cur = conn.cursor()
    cur.execute(
        "SELECT Title, Company, JDText, RecruiterEmail, AppliedAt FROM Jobs WHERE Id=?",
        (job_id,),
    )
    r = cur.fetchone()
    if not r:
        conn.close()
        return jsonify({"ok": False, "error": "Job not found"}), 404
    title, company, jd_text, hr_email, applied_at = r
    if not hr_email:
        conn.close()
        return jsonify({"ok": False, "error": "No HR email - Find HR first"}), 400
    name = prof.get("name", "Amit Kumar Tiwari")
    AZ = "Az" + "ure"
    if fu_type == "FINAL":
        subject = (
            f"[Final Follow-Up] Application for {title} - {name} | Still Interested?"
        )
        body = f"Hi Hiring Team at {company},\n\nThis is my final follow-up for the {title} role I applied on {str(applied_at)[:10] if applied_at else 'last week'}.\n\nI am {name} - Senior Full Stack Developer (Python + .NET Core) with 8+ Years experience.\nCurrent: 20 LPA | Expected: 30 LPA | Immediate Joiner (0 Days)\nLocation: New Delhi, Delhi NCR | Phone: +91-7618913667 | Email: tiwari.amitk.in@gmail.com\n\nIf this role is still open, I would love 15 mins to discuss.\n\nRegards,\n{name}\n+91-7618913667 | tiwari.amitk.in@gmail.com"
    else:
        subject = (
            f"[Follow-Up 1] Application for {title} - {name} | 8+ Years Full Stack"
        )
        body = f"Hi Hiring Team at {company},\n\nI applied for the {title} role on {str(applied_at)[:10] if applied_at else 'last week'} and wanted to follow up.\n\nI am {name} - Senior Full Stack Developer (Python + .NET Core) with 8+ Years experience.\nSkills: Python, Flask, FastAPI, React.js, .NET Core, C#, Angular, SQL Server, {AZ}\nCurrent: 20 LPA | Expected: 30 LPA | Notice: Immediate Joiner (0 Days)\n\nWould you have 15 mins this week for a quick intro call?\n\nRegards,\n{name}\n+91-7618913667 | tiwari.amitk.in@gmail.com"
    cur.execute(
        "SELECT COUNT(*) FROM Drafts WHERE Company=? AND Title=? AND Subject=?",
        (company, title, subject),
    )
    if cur.fetchone()[0] > 0:
        conn.close()
        return jsonify(
            {"ok": False, "error": "Follow-Up Draft already exists - Check Drafts tab"}
        )
    cur.execute(
        "INSERT INTO Drafts (Company, Title, RecruiterEmail, Subject, Body, JDText, MatchPct, MatchReason, SkillsMatched, Status, CreatedAt) VALUES (?,?,?,?,?,?,?,?,?,'DRAFT', GETDATE())",
        (
            company,
            title,
            hr_email,
            subject,
            body,
            jd_text or "",
            0,
            f"Follow-Up {fu_type} for Job {job_id}",
            "",
        ),
    )
    conn.commit()
    cur.execute(
        "SELECT MAX(Id) FROM Drafts WHERE Company=? AND Title=?", (company, title)
    )
    draft_id = cur.fetchone()[0]
    conn.close()
    return jsonify(
        {
            "ok": True,
            "draft_id": draft_id,
            "message": "Follow-Up Draft Created - Edit in Drafts tab then Send",
        }
    )


@app.route("/api/interviews", methods=["GET"])
def get_interviews():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, title, company, portal, status, interview_stage, interview_date, interview_notes, ctc, match_pct FROM Jobs WHERE status IN ('INTERVIEW_SCHEDULED','OFFER','APPLIED') OR interview_stage IS NOT NULL ORDER BY interview_date DESC"
        )
        rows = cur.fetchall()
        conn.close()
        result = []
        for r in rows:
            result.append(
                {
                    "id": r[0],
                    "title": r[1],
                    "company": r[2],
                    "portal": r[3],
                    "status": r[4],
                    "stage": r[5] or "APPLIED",
                    "interview_date": str(r[6]) if r[6] else "",
                    "notes": r[7] or "",
                    "ctc": r[8] or "",
                    "match": r[9] or 0,
                }
            )
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/interviews/update", methods=["POST"])
def update_interview():
    try:
        d = request.json
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "UPDATE Jobs SET interview_stage=?, interview_date=?, interview_notes=?, status=? WHERE id=?",
            (
                d.get("stage"),
                d.get("interview_date") or None,
                d.get("notes", ""),
                d.get("status", "INTERVIEW_SCHEDULED"),
                d.get("id"),
            ),
        )
        conn.commit()
        conn.close()
        return jsonify({"ok": True, "message": f"Moved to {d.get('stage')}"})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.route("/api/report/daily", methods=["GET"])
def daily_report():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "SELECT COUNT(*) FROM Jobs WHERE CAST(applied_at AS DATE) = CAST(GETDATE() AS DATE) AND status='APPLIED'"
        )
        today_applied = cur.fetchone()[0]
        cur.execute(
            "SELECT COUNT(*) FROM Jobs WHERE CAST(applied_at AS DATE) = CAST(GETDATE() AS DATE) AND status='SKIPPED'"
        )
        today_skipped = cur.fetchone()[0]
        cur.execute(
            "SELECT COUNT(*) FROM Drafts WHERE CAST(created_at AS DATE) = CAST(GETDATE() AS DATE)"
        )
        today_drafts = cur.fetchone()[0]
        cur.execute(
            "SELECT COUNT(*) FROM Jobs WHERE status='INTERVIEW_SCHEDULED' OR interview_stage IS NOT NULL"
        )
        interviews = cur.fetchone()[0]
        cur.execute(
            "SELECT CAST(applied_at AS DATE) as d, COUNT(*) FROM Jobs WHERE applied_at >= DATEADD(DAY,-7,GETDATE()) AND status='APPLIED' GROUP BY CAST(applied_at AS DATE) ORDER BY d"
        )
        last7 = [{"date": str(r[0]), "applied": r[1]} for r in cur.fetchall()]
        cur.execute(
            "SELECT portal, COUNT(*) FROM Jobs WHERE status='APPLIED' GROUP BY portal"
        )
        by_portal = [{"portal": r[0], "count": r[1]} for r in cur.fetchall()]
        cur.execute("SELECT COUNT(*) FROM Jobs WHERE match_pct >= 80")
        gte80 = cur.fetchone()[0]
        cur.execute("SELECT COUNT(*) FROM Jobs WHERE match_pct < 80")
        lt80 = cur.fetchone()[0]
        conn.close()
        return jsonify(
            {
                "today_applied": today_applied,
                "today_skipped": today_skipped,
                "today_drafts": today_drafts,
                "followups_sent": 0,
                "interviews": interviews,
                "last7": last7,
                "by_portal": by_portal,
                "gte80": gte80,
                "lt80": lt80,
            }
        )
    except Exception as e:
        return jsonify(
            {
                "error": str(e),
                "today_applied": 0,
                "today_skipped": 0,
                "today_drafts": 0,
                "followups_sent": 0,
                "interviews": 0,
                "last7": [],
                "by_portal": [],
                "gte80": 0,
                "lt80": 0,
            }
        ), 500


@app.route("/api/interview-prep", methods=["POST"])
def api_prep():
    d = request.json or {}
    return jsonify(
        interview_prep(
            d.get("jd", ""),
            d.get(
                "profile",
                {
                    "active_skills": [
                        "Python",
                        "Flask",
                        "FastAPI",
                        "React.js",
                        ".NET Core",
                        "C#",
                        "Angular",
                        "SQL Server",
                    ]
                },
            ),
        )
    )


@app.route("/api/offers/compare", methods=["POST"])
def api_offers():
    return jsonify(compare_offers((request.json or {}).get("offers", [])))


@app.route("/api/replies/detect", methods=["POST"])
def api_replies():
    return jsonify(detect_replies((request.json or {}).get("emails", [])))


@app.route("/api/wishlist/apply-all", methods=["POST"])
def api_wishlist():
    return jsonify(apply_all_wishlist((request.json or {}).get("wishlist", [])))


@app.route("/api/search")
def api_search():
    q = request.args.get("q", "")
    return jsonify(search_jobs([], q))


@app.route("/api/modules/status", methods=["GET"])
def modules_status():
    return jsonify({"modules": CFG.get("modules", {}), "config_loaded": True})


@app.route("/api/shield/check", methods=["POST"])
def shield_check():
    d = request.json or {}
    is_ghost, reason = m1_is_ghost(d)
    return jsonify(
        {
            "is_ghost": is_ghost,
            "reason": reason or "PASSED",
            "should_apply": not is_ghost,
        }
    )


@app.route("/api/portfolio/match", methods=["POST"])
def portfolio_match():
    d = request.json or {}
    jd_low = (d.get("jd", "") or "").lower()
    out = []
    for p in CFG.get("module3", {}).get("projects", []):
        hits = sum(1 for s in p.get("stack", []) if s.lower() in jd_low)
        if hits > 0:
            out.append({**p, "hits": hits})
    out.sort(key=lambda x: -x["hits"])
    return jsonify({"top2": out[:2]})


@app.route("/api/cold-email/guess", methods=["POST"])
def cold_email_guess():
    d = request.json or {}
    name = (d.get("name", "") or "").split()
    company = d.get("company", "")
    if len(name) < 2:
        return jsonify({"emails": []})
    base = re.sub(r"[^a-z0-9]", "", company.lower()) + ".com"
    f, l = name[0].lower(), name[-1].lower()
    return jsonify(
        {
            "emails": [
                f"{f}.{l}@{base}",
                f"{f}{l}@{base}",
                f"{f[0]}.{l}@{base}",
                f"{f}_{l}@{base}",
            ],
            "domain": base,
        }
    )


@app.route("/api/prep/config")
def prep_config():
    return jsonify(get_prep_config())


@app.route("/api/prep/generate", methods=["POST"])
def prep_generate():
    d = request.get_json(force=True)
    prep = generate_prep(
        d.get("company", ""), d.get("role", ""), d.get("jd_text", "") or d.get("jd", "")
    )
    return jsonify(prep)


@app.route("/api/ab/report", methods=["GET"])
def ab_report():
    conn = safe_conn()
    if not conn:
        return jsonify({"variants": []})
    cur = conn.cursor()
    try:
        cur.execute(
            "SELECT resume_variant_id, COUNT(*) FROM Jobs WHERE Status='APPLIED' GROUP BY resume_variant_id"
        )
    except Exception:
        return jsonify({"variants": []})
    return jsonify(
        {
            "variants": [
                {"variant": r[0] or "A_default", "applies": r[1]}
                for r in cur.fetchall()
            ]
        }
    )


# ===== MODULE 1: SHIELD =====
@app.route("/api/shield/check", methods=["POST"])
@app.route("/api/shield/status", methods=["GET"])
def shield_status():
    cfg = get_shield_config()
    pauses = get_all_pauses()
    # Load toggle
    try:
        with open("config.json", encoding="utf-8") as f:
            full = json.load(f)
        enabled = full.get("modules", {}).get("module1_shield", True)
    except:
        enabled = True
    return jsonify(
        {
            "enabled": enabled,
            "config": cfg,
            "paused_portals": pauses,
            "fresh_headline": get_freshness_headline(),
            "fresh_skills": get_freshness_skill_tweak(),
        }
    )


@app.route("/api/shield/toggle", methods=["POST"])
def shield_toggle():
    data = request.get_json() or {}
    enabled = bool(data.get("enabled", True))
    try:
        with open("config.json", encoding="utf-8") as f:
            full = json.load(f)
    except:
        full = {"modules": {}}
    if "modules" not in full:
        full["modules"] = {}
    full["modules"]["module1_shield"] = enabled
    with open("config.json", "w", encoding="utf-8") as f:
        json.dump(full, f, indent=2)
    return jsonify({"ok": True, "enabled": enabled})


@app.route("/api/shield/pause", methods=["POST"])
def shield_pause():
    data = request.get_json() or {}
    portal = data.get("portal")
    reason = data.get("reason", "CAPTCHA / Rate Limit")
    if not portal:
        return jsonify({"ok": False, "error": "portal required"}), 400
    result = pause_portal(portal, reason)
    return jsonify({"ok": True, **result})


@app.route("/api/shield/unpause", methods=["POST"])
def shield_unpause():
    data = request.get_json() or {}
    portal = data.get("portal")
    unpause_portal(portal)
    return jsonify({"ok": True, "portal": portal, "unpaused": True})


@app.route("/api/shield/freshness", methods=["GET"])
def shield_freshness():
    return jsonify(
        {
            "headline": get_freshness_headline(),
            "skills_tweak": get_freshness_skill_tweak(),
            "date": datetime.now().strftime("%Y-%m-%d"),
        }
    )


# ===== MODULE 2: PROFILES LOAD BALANCER =====
@app.route("/api/profiles2/status", methods=["GET"])
def profiles2_status():
    try:
        with open("config.json", encoding="utf-8") as f:
            full = json.load(f)
        enabled = full.get("modules", {}).get("module2_load_balancer", True)
    except:
        enabled = True
    return jsonify(
        {
            "enabled": enabled,
            "profiles": get_profile_status(),
            "expired": get_expired_sessions(),
        }
    )


@app.route("/api/profiles2/toggle", methods=["POST"])
def profiles2_toggle():
    data = request.get_json() or {}
    enabled = bool(data.get("enabled", True))
    try:
        with open("config.json", encoding="utf-8") as f:
            full = json.load(f)
    except:
        full = {"modules": {}}
    if "modules" not in full:
        full["modules"] = {}
    full["modules"]["module2_load_balancer"] = enabled
    with open("config.json", "w", encoding="utf-8") as f:
        json.dump(full, f, indent=2)
    return jsonify({"ok": True, "enabled": enabled})


@app.route("/api/profiles2/pick", methods=["POST"])
def profiles2_pick():
    data = request.get_json() or {}
    portal = data.get("portal")
    prof = pick_profile_for_apply(portal)
    if not prof:
        return jsonify(
            {
                "ok": False,
                "error": "All profiles full or session expired for this portal",
            }
        )
    return jsonify({"ok": True, "profile": prof})


@app.route("/api/profiles2/record-apply", methods=["POST"])
def profiles2_record():
    data = request.get_json() or {}
    pid = data.get("profile_id")
    portal = data.get("portal")
    if not pid:
        return jsonify({"ok": False, "error": "profile_id required"}), 400
    used = record_apply(pid, portal)
    return jsonify({"ok": True, "profile_id": pid, "used_today": used})


@app.route("/api/profiles2/session", methods=["POST"])
def profiles2_session():
    data = request.get_json() or {}
    pid = data.get("profile_id")
    portal = data.get("portal")
    status = data.get("status", "UNKNOWN")
    note = data.get("note", "")
    if not pid or not portal:
        return jsonify({"ok": False, "error": "profile_id + portal required"}), 400
    sess = set_session_status(pid, portal, status, note)
    return jsonify(
        {
            "ok": True,
            "session": sess,
            "alert": f"Session Expired - Re-login {portal} for {pid}"
            if status == "EXPIRED"
            else "",
        }
    )


@app.route("/api/profiles2/reset", methods=["POST"])
def profiles2_reset():
    reset_daily_counts()
    return jsonify({"ok": True, "message": "Daily counts reset"})


# ===== MODULE 3: PORTFOLIO MATCHER =====
@app.route("/api/portfolio/list")
def portfolio_list():
    try:
        projects = get_projects()
        return jsonify({"enabled": True, "projects": projects})
    except Exception as e:
        print("PORTFOLIO LIST ERROR:", e)
        return jsonify({"enabled": False, "projects": [], "error": str(e)}), 500


@app.route("/api/portfolio/toggle", methods=["POST"])
def portfolio_toggle():
    data = request.get_json() or {}
    enabled = bool(data.get("enabled", True))
    try:
        with open("config.json", encoding="utf-8") as f:
            full = json.load(f)
    except:
        full = {"modules": {}}
    if "modules" not in full:
        full["modules"] = {}
    full["modules"]["module3_portfolio"] = enabled
    with open("config.json", "w", encoding="utf-8") as f:
        json.dump(full, f, indent=2)
    return jsonify({"ok": True, "enabled": enabled})


@app.route("/api/networking/config")
def networking_config():
    return jsonify(get_networking_config())


@app.route("/api/networking/note", methods=["POST"])
def networking_note():
    d = request.get_json(force=True)
    note = build_note(d.get("name", ""), d.get("company", ""), d.get("role", ""))
    return jsonify({"note": note, "chars": len(note)})


@app.route("/api/networking/can-send")
def networking_can_send():
    # TODO: count from DB later, for now 0
    cfg = get_networking_config()
    return jsonify(
        {"sent_today": 0, "max_per_day": cfg["max_per_day"], "can_send": True}
    )


@app.route("/api/cold-email/config")
def cold_email_config():
    return jsonify(get_cold_email_config())


@app.route("/api/cold-email/generate", methods=["POST"])
def cold_email_generate():
    d = request.get_json(force=True)
    # name = "Priya Sharma" -> first=Priya, last=Sharma
    parts = d.get("recruiter_name", "").strip().split()
    first = parts[0] if len(parts) > 0 else ""
    last = parts[1] if len(parts) > 1 else ""
    emails = generate_emails(first, last, d.get("company", ""))
    draft = build_cold_email(
        d.get("recruiter_name", ""),
        d.get("company", ""),
        d.get("role", "Senior Full Stack Developer"),
    )
    return jsonify({"emails": emails, "draft": draft})


@app.route("/api/calendar/config")
def calendar_config():
    return jsonify(get_calendar_config())


@app.route("/api/calendar/free-slots")
def calendar_free_slots():
    date_str = request.args.get("date", "2026-12-03")
    busy = request.args.get("busy", "")
    busy_list = [b.strip() for b in busy.split(",") if b.strip()] if busy else []
    slots = get_free_slots(date_str, busy_list)
    return jsonify({"date": date_str, "free_slots": slots, "count": len(slots)})


@app.route("/api/calendar/reply", methods=["POST"])
def calendar_reply():
    d = request.get_json(force=True)
    slots = get_free_slots(d.get("date", "2026-12-03"))
    reply = build_availability_reply(d.get("company", ""), d.get("role", ""), slots)
    return jsonify(reply)


@app.route("/api/calendar/create", methods=["POST"])
def calendar_create():
    d = request.get_json(force=True)
    ev = create_event(
        d.get("company", ""),
        d.get("role", ""),
        d.get("slot_time", ""),
        d.get("jd_notes", ""),
    )
    return jsonify(ev)


@app.route("/api/mock/config")
def mock_config():
    return jsonify(get_mock_config())


@app.route("/api/mock/start", methods=["POST"])
def mock_start():
    d = request.get_json(force=True)
    res = start_session(
        d.get("job_id", "job_1"),
        d.get("company", ""),
        d.get("role", ""),
        d.get("jd_text", ""),
    )
    return jsonify(res)


@app.route("/api/mock/answer", methods=["POST"])
def mock_answer():
    d = request.get_json(force=True)
    res = answer_question(d.get("job_id", "job_1"), d.get("answer", ""))
    return jsonify(res)


@app.route("/api/ab-test/config")
def ab_test_config():
    return jsonify(get_ab_config())


@app.route("/api/ab-test/report")
def ab_test_report():
    return jsonify(calculate_report())


@app.route("/api/scrape/start", methods=["POST"])
def scrape_start():
    # Total 20, LinkedIn nahi, Min CTC 22 Shield se
    res = run_scraper(total_limit=20)
    return jsonify(res)


@app.route("/api/scrape/status")
def scrape_status():
    # Jobs table me kitni real jobs hain?
    try:
        from db_helper import fetch_all

        rows = fetch_all("SELECT COUNT(*) as cnt FROM Jobs")
        count = rows[0]["cnt"] if rows else 0
        return jsonify(
            {"jobs_in_db": count, "message": f"Jobs table me {count} real jobs hain"}
        )
    except Exception as e:
        return jsonify({"jobs_in_db": 0, "error": str(e)})


@app.route("/api/shield/run-all", methods=["POST"])
def shield_run_all():
    try:
        from db_helper import fetch_all

        jobs = fetch_all("SELECT * FROM Jobs")
        passed = 0
        blocked = 0
        blocked_list = []
        for job in jobs:
            # Real Jobs columns: Id, Company, Title, JDText, CTC, PostedDate, CreatedAt, Portal
            j = {
                "id": job.get("Id", ""),
                "company": job.get("Company", ""),
                "title": job.get("Title", ""),
                "jd_text": job.get("JDText", "") or "",
                "ctc": job.get("CTC", 0) or 0,
                "applicants": 0,  # Jobs me column hi nahi hai
                "posted_date": job.get("PostedDate", job.get("CreatedAt", "")) or "",
                "portal": job.get("Portal", "") or "",
            }
            res = check_job(j)
            if res["passed"]:
                passed += 1
            else:
                blocked += 1
                log_blocked(j, res["reason"])
                blocked_list.append(
                    {
                        "company": j["company"],
                        "title": j["title"],
                        "reason": res["reason"],
                    }
                )
        return jsonify(
            {
                "total": len(jobs),
                "passed": passed,
                "blocked": blocked,
                "blocked_list": blocked_list,
            }
        )
    except Exception as e:
        import traceback

        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/api/shield/logs", methods=["GET"])
def shield_logs():
    try:
        from modules.module1_shield import get_shield_logs

        logs = get_shield_logs(50)
        return jsonify({"logs": logs, "count": len(logs)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    try:
        from db_helper import fetch_all

        rows = fetch_all(
            "SELECT TOP 50 Id, Title, Company, Status, profile_id, CTC, Portal FROM Jobs ORDER BY CreatedAt DESC"
        )
        return jsonify({"jobs": rows, "count": len(rows)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/profiles/quota", methods=["GET"])
def profiles_quota():
    try:
        cfg = load_config() if "load_config" in globals() else {}
        # config.json se quota lo — hardcode nahi
        prof_cfg = cfg.get("profiles", {})
        # DB se used count lo
        from db_helper import fetch_all

        used_rows = fetch_all(
            "SELECT profile_id, COUNT(*) as cnt FROM Jobs WHERE Status='Applied' GROUP BY profile_id"
        )
        used_map = {str(r.get("profile_id", "")): r.get("cnt", 0) for r in used_rows}
        profiles = [
            {
                "id": "main",
                "name": "Amit - Main",
                "email": "tiwari.amitk.in@gmail.com",
                "quota": prof_cfg.get("profile_1", {}).get("quota", 20)
                if isinstance(prof_cfg.get("profile_1"), dict)
                else 20,
                "used": used_map.get("main", 0),
            },
            {
                "id": "alt1",
                "name": "Amit - Alt 1",
                "email": "amit.tiwari.dev@gmail.com",
                "quota": prof_cfg.get("profile_2", {}).get("quota", 15)
                if isinstance(prof_cfg.get("profile_2"), dict)
                else 15,
                "used": used_map.get("alt1", 0),
            },
            {
                "id": "alt2",
                "name": "Amit - Alt 2",
                "email": "amitk.tiwari@gmail.com",
                "quota": prof_cfg.get("profile_3", {}).get("quota", 15)
                if isinstance(prof_cfg.get("profile_3"), dict)
                else 15,
                "used": used_map.get("alt2", 0),
            },
        ]
        return jsonify({"profiles": profiles})
    except Exception as e:
        import traceback

        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/api/test/apply-one", methods=["POST"])
def test_apply_one():
    try:
        from db_helper import fetch_all, execute

        # Pehli 1 job jo abhi Applied nahi hui
        rows = fetch_all(
            "SELECT TOP 1 * FROM Jobs WHERE Status IS NULL OR Status != 'Applied' ORDER BY CreatedAt DESC"
        )
        if not rows:
            return jsonify({"message": "Koi bachi hui job nahi — sab Applied hain"})
        job = rows[0]
        # Test: Status ko Draft karo — Real Apply nahi, sirf DB update test
        execute(
            "UPDATE Jobs SET Status='Draft', profile_id='main' WHERE Id=?",
            (job.get("Id"),),
        )
        return jsonify(
            {
                "tested_job": {
                    "id": job.get("Id"),
                    "company": job.get("Company"),
                    "title": job.get("Title"),
                    "new_status": "Draft",
                    "profile": "main",
                },
                "message": "1 Job Test OK — DB update hua, Real Apply nahi hua",
            }
        )
    except Exception as e:
        import traceback

        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"Starting JobAutoPilot Backend on http://localhost:{port} ...", flush=True)
    app.run(host="0.0.0.0", port=port, debug=False, use_reloader=False)
