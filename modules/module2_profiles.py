import json, os, random
from datetime import datetime, date

BASE = os.path.dirname(__file__)
ROOT = os.path.join(BASE, "..")
CONFIG_PATH = os.path.join(ROOT, "config.json")
STATE_PATH = os.path.join(ROOT, "profile_state.json")

# --- Default profiles - Edit names to your real profiles ---
DEFAULT_PROFILES = [
    {
        "id": "profile_1",
        "name": "Amit - Main",
        "email": "tiwari.amitk.in@gmail.com",
        "daily_quota": 20,
        "portals": [
            "【entity-naukri¦canonical_name=naukri】",
            "linkedin",
            "【entity-indeed¦canonical_name=indeed】",
            "hirist",
        ],
    },
    {
        "id": "profile_2",
        "name": "Amit - Alt 1",
        "email": "amit.tiwari.dev@gmail.com",
        "daily_quota": 15,
        "portals": ["foundit", "instahyre", "wellfound", "himalayas"],
    },
    {
        "id": "profile_3",
        "name": "Amit - Alt 2",
        "email": "amitk.tiwari@gmail.com",
        "daily_quota": 15,
        "portals": [
            "【entity-naukri¦canonical_name=naukri】",
            "linkedin",
            "【entity-indeed¦canonical_name=indeed】",
            "hirist",
            "foundit",
        ],
    },
]


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}


def get_profiles():
    cfg = load_config()
    # If you added profiles in config.json, use those, else defaults
    profs = cfg.get("profiles", None)
    if profs and len(profs) > 0:
        return profs
    return DEFAULT_PROFILES


def _load_state():
    try:
        with open(STATE_PATH, encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}


def _save_state(state):
    with open(STATE_PATH, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=2)


def _today():
    return date.today().isoformat()


def get_profile_status():
    """Returns each profile: used today, remaining, sessions"""
    profiles = get_profiles()
    state = _load_state()
    today = _today()
    out = []
    for p in profiles:
        pid = p["id"]
        s = state.get(pid, {})
        # Reset if new day
        if s.get("date") != today:
            s = {"date": today, "used": 0, "sessions": {}}
            state[pid] = s
        used = s.get("used", 0)
        quota = p.get("daily_quota", 20)
        # Session health: per portal
        sessions = s.get("sessions", {})
        # Fill missing portals as UNKNOWN
        for portal in p.get("portals", []):
            if portal not in sessions:
                sessions[portal] = {"status": "UNKNOWN", "last_check": None}
        out.append(
            {
                "id": pid,
                "name": p.get("name", pid),
                "email": p.get("email", ""),
                "daily_quota": quota,
                "used_today": used,
                "remaining": max(0, quota - used),
                "is_full": used >= quota,
                "portals": p.get("portals", []),
                "sessions": sessions,
            }
        )
    _save_state(state)
    return out


def pick_profile_for_apply(portal=None):
    """
    Load Balancer: Pick profile with most remaining quota that supports this portal.
    Returns profile dict or None if all full.
    """
    status = get_profile_status()
    candidates = []
    for p in status:
        if p["is_full"]:
            continue
        if portal and portal not in p["portals"]:
            continue
        # Skip profiles where this portal session is EXPIRED
        sess = p["sessions"].get(portal, {}) if portal else {}
        if sess.get("status") == "EXPIRED":
            continue
        candidates.append(p)
    if not candidates:
        return None
    # Pick max remaining, random tie-break
    candidates.sort(key=lambda x: x["remaining"], reverse=True)
    max_rem = candidates[0]["remaining"]
    top = [c for c in candidates if c["remaining"] == max_rem]
    chosen = random.choice(top)
    # Return full profile config
    for p in get_profiles():
        if p["id"] == chosen["id"]:
            return p
    return None


def record_apply(profile_id, portal=None):
    """Call this AFTER a successful apply. Increments quota."""
    state = _load_state()
    today = _today()
    s = state.get(profile_id, {"date": today, "used": 0, "sessions": {}})
    if s.get("date") != today:
        s = {"date": today, "used": 0, "sessions": {}}
    s["used"] = s.get("used", 0) + 1
    s["date"] = today
    state[profile_id] = s
    _save_state(state)
    return s["used"]


def set_session_status(profile_id, portal, status, note=""):
    """
    status: ACTIVE / EXPIRED / UNKNOWN
    Call this when login check succeeds / fails.
    """
    state = _load_state()
    today = _today()
    s = state.get(profile_id, {"date": today, "used": 0, "sessions": {}})
    if s.get("date") != today:
        s = {"date": today, "used": 0, "sessions": {}}
    if "sessions" not in s:
        s["sessions"] = {}
    s["sessions"][portal] = {
        "status": status,
        "last_check": datetime.now().isoformat(),
        "note": note,
    }
    s["date"] = today
    state[profile_id] = s
    _save_state(state)
    return s["sessions"][portal]


def get_expired_sessions():
    """Returns list of expired sessions for alerts"""
    status = get_profile_status()
    expired = []
    for p in status:
        for portal, sess in p["sessions"].items():
            if sess.get("status") == "EXPIRED":
                expired.append(
                    {
                        "profile_id": p["id"],
                        "profile_name": p["name"],
                        "portal": portal,
                        "last_check": sess.get("last_check"),
                        "note": sess.get("note", ""),
                    }
                )
    return expired


def reset_daily_counts():
    state = _load_state()
    today = _today()
    for pid in state:
        state[pid] = {
            "date": today,
            "used": 0,
            "sessions": state[pid].get("sessions", {}),
        }
    _save_state(state)
    return True
