import random, re, time, json, os
from datetime import datetime, timedelta

CONFIG_PATH = os.path.join(os.path.dirname(__file__), "..", "config.json")


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}


def get_shield_config():
    cfg = load_config()
    s = cfg.get("shield", {})
    return {
        "max_applicants": s.get("max_applicants", 1000),
        "max_age_days": s.get("max_age_days", 10),
        "min_ctc_lpa": s.get("min_ctc_lpa", 22),
        "scam_keywords": [
            x.lower()
            for x in s.get(
                "scam_keywords",
                ["bond", "security deposit", "pay to join", "training fee"],
            )
        ],
        "delay_min": s.get("delay_min_sec", 45),
        "delay_max": s.get("delay_max_sec", 180),
        "pause_hours": s.get("auto_pause_hours", 24),
    }


def parse_ctc(ctc_text):
    if ctc_text is None or ctc_text == "":
        return None
    txt = str(ctc_text).lower().replace(",", "")
    nums = re.findall(r"(\d+(?:\.\d+)?)", txt)
    if not nums:
        return None
    vals = [float(x) for x in nums]
    if max(vals) > 1000:
        return max(vals) * 12 / 100000
    return max(vals)


def check_job(job):
    """
    Returns: {"passed": bool, "reason": str}
    Supports Jobs real columns: Id, Company, Title, JDText, CTC, PostedDate, CreatedAt, Portal
    """
    cfg = get_shield_config()
    # JDText (capital) + jd_text + jd + description — sab handle
    jd = str(
        job.get("JDText")
        or job.get("jd_text")
        or job.get("jd")
        or job.get("description")
        or job.get("Description")
        or ""
    ).lower()
    title = str(job.get("Title") or job.get("title") or "").lower()
    combined = title + " " + jd

    # 1. Applicants > 1000 — Jobs me column nahi hai, to skip
    applicants = (
        job.get("applicants") or job.get("Applicants") or job.get("applicant_count")
    )
    try:
        if (
            applicants is not None
            and int(str(applicants).replace(",", "").replace("+", ""))
            > cfg["max_applicants"]
        ):
            return {
                "passed": False,
                "reason": f"GHOST_JOB: Applicants {applicants} > {cfg['max_applicants']}",
            }
    except:
        pass

    # 2. Posted > 10 days ago — datetime + string dono
    posted = (
        job.get("PostedDate")
        or job.get("posted_date")
        or job.get("posted_at")
        or job.get("CreatedAt")
        or job.get("created_at")
    )
    if posted:
        try:
            if isinstance(posted, datetime):
                posted_dt = posted
            elif isinstance(posted, str):
                posted_dt = datetime.fromisoformat(
                    posted.replace("Z", "").split("T")[0]
                )
            else:
                posted_dt = None
            if posted_dt:
                age = (datetime.now() - posted_dt).days
                if age > cfg["max_age_days"]:
                    return {
                        "passed": False,
                        "reason": f"STALE_JOB: Posted {age} days ago > {cfg['max_age_days']} days",
                    }
        except:
            pass

    # 3. Scam / Bond keywords
    for kw in cfg["scam_keywords"]:
        if kw in combined:
            return {"passed": False, "reason": f"RED_FLAG: Contains '{kw}'"}

    # 4. CTC below threshold — 22 LPA
    ctc_val = parse_ctc(
        job.get("CTC") or job.get("ctc") or job.get("salary") or job.get("compensation")
    )
    if ctc_val is not None and ctc_val < cfg["min_ctc_lpa"]:
        return {
            "passed": False,
            "reason": f"LOW_CTC: {ctc_val} LPA < {cfg['min_ctc_lpa']} LPA",
        }

    return {"passed": True, "reason": "SHIELD_PASS: OK"}


def log_blocked(job, reason):
    try:
        from db_helper import execute

        execute(
            "INSERT INTO ShieldLogs (job_id, company, title, reason, blocked_at) VALUES (?, ?, ?, ?, GETDATE())",
            (
                str(job.get("id", job.get("Id", ""))),
                str(job.get("Company", job.get("company", ""))),
                str(job.get("Title", job.get("title", ""))),
                str(reason),
            ),
        )
        return True
    except Exception as e:
        print("Shield log error:", e)
        return False


def get_shield_logs(limit=50):
    try:
        from db_helper import fetch_all

        return fetch_all(
            f"SELECT TOP {int(limit)} * FROM ShieldLogs ORDER BY blocked_at DESC"
        )
    except Exception as e:
        print("Shield logs error:", e)
        return []


def human_delay():
    cfg = get_shield_config()
    secs = random.randint(cfg["delay_min"], cfg["delay_max"])
    return secs


def random_scroll_actions():
    actions = [
        "scroll_down",
        "scroll_up",
        "pause",
        "hover_job_card",
        "scroll_down_slow",
    ]
    random.shuffle(actions)
    return actions[: random.randint(2, 4)]


PAUSE_FILE = os.path.join(os.path.dirname(__file__), "..", "portal_pauses.json")


def _load_pauses():
    try:
        with open(PAUSE_FILE, encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}


def _save_pauses(data):
    with open(PAUSE_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def is_portal_paused(portal_id):
    pauses = _load_pauses()
    until = pauses.get(portal_id)
    if not until:
        return False, None
    try:
        until_dt = datetime.fromisoformat(until)
        if datetime.now() < until_dt:
            return True, until_dt
        del pauses[portal_id]
        _save_pauses(pauses)
        return False, None
    except:
        return False, None


# app.py is_portal_banned ko call karta hai — alias rakha hai
def is_portal_banned(portal_id):
    paused, until = is_portal_paused(portal_id)
    return paused


def pause_portal(portal_id, reason="CAPTCHA / Rate Limit", hours=None):
    cfg = get_shield_config()
    h = hours if hours is not None else cfg["pause_hours"]
    pauses = _load_pauses()
    until = datetime.now() + timedelta(hours=h)
    pauses[portal_id] = until.isoformat()
    _save_pauses(pauses)
    return {
        "portal": portal_id,
        "paused_until": until.isoformat(),
        "reason": reason,
        "hours": h,
    }


def unpause_portal(portal_id):
    pauses = _load_pauses()
    if portal_id in pauses:
        del pauses[portal_id]
        _save_pauses(pauses)
    return True


def get_all_pauses():
    pauses = _load_pauses()
    out = []
    for pid, until in pauses.items():
        try:
            until_dt = datetime.fromisoformat(until)
            paused = datetime.now() < until_dt
        except:
            paused = False
        out.append({"portal": pid, "paused_until": until, "is_paused": paused})
    return out


FRESHNESS_VARIANTS = [
    "Senior Full Stack Developer | Python + .NET Core | 8+ Yrs",
    "Senior Full Stack Developer | Python + .NET Core | 8+ Years",
    "Senior Full Stack Developer - Python, .NET Core | 8+ Yrs",
    "Senior Full Stack Developer | Python & .NET Core | 8+ Yrs",
]


def get_freshness_headline(day_of_year=None):
    if day_of_year is None:
        day_of_year = datetime.now().timetuple().tm_yday
    return FRESHNESS_VARIANTS[day_of_year % len(FRESHNESS_VARIANTS)]


def get_freshness_skill_tweak(day_of_year=None):
    if day_of_year is None:
        day_of_year = datetime.now().timetuple().tm_yday
    tweaks = [
        "Python, .NET Core, SQL Server",
        "Python | .NET Core | SQL Server",
        "Python, .NET Core & SQL Server",
        "Python - .NET Core - SQL Server",
    ]
    return tweaks[day_of_year % len(tweaks)]
