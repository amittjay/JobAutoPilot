import os, json, datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def get_networking_config():
    cfg = load_config()
    net = cfg.get("networking", {})
    return {
        "enabled": cfg.get("modules", {}).get("module4_networking", False),
        "max_per_day": net.get("max_per_day", 5),
        "note_max_chars": net.get("note_max_chars", 300),
        "roles": net.get(
            "roles",
            ["Technical Recruiter", "Engineering Manager", "Talent Acquisition"],
        ),
    }


def build_note(name, company, role):
    # 300 chars max, personalized
    note = f"Hi {name}, I am Amit Kumar Tiwari - Senior Full Stack Developer (Python + .NET Core, 8+ yrs) at {company}. Loved your work in {role}. Would love to connect and learn about opportunities in your team."
    return note[:300]


def can_send_today(sent_today, max_per_day=5):
    return sent_today < max_per_day
