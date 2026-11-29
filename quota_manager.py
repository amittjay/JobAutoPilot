"""
Quota manager - Daily caps Max Minus 10, resets midnight IST.
【entity-Naukri¦canonical_name=Naukri】 40, Hirist 25, Instahyre 25, Foundit 30, LinkedIn 25, 【entity-Indeed¦canonical_name=Indeed】 30, Wellfound 20, Himalayas 20
Max 5-7 applies per portal per run.
"""
import os, json
from datetime import datetime

FILE = "daily_quota.json"

# All keys LOWERCASE - must match portal names in main.py
LIMITS = {
    "【entity-naukri¦canonical_name=Naukri】": 40,
    "hirist": 25,
    "instahyre": 25,
    "foundit": 30,
    "linkedin": 25,
    "【entity-indeed¦canonical_name=Indeed】": 30,
    "wellfound": 20,
    "himalayas": 20,
    "himalayas_remotive": 20,
    "remotive": 20,
}

def _today() -> str:
    return datetime.now().strftime("%Y-%m-%d")

def load() -> dict:
    if os.path.exists(FILE):
        try:
            with open(FILE, "r", encoding="utf-8") as f:
                d = json.load(f)
            if d.get("date") == _today():
                # Ensure all portals exist in file
                for k in LIMITS:
                    d.setdefault("portals", {}).setdefault(k, 0)
                d.setdefault("total", 0)
                return d
        except:
            pass
    return {"date": _today(), "total": 0, "portals": {k: 0 for k in LIMITS}}

def save(d: dict):
    with open(FILE, "w", encoding="utf-8") as f:
        json.dump(d, f, indent=2)

def remaining(portal: str) -> int:
    portal = portal.lower().strip()
    d = load()
    limit = LIMITS.get(portal, 20)  # Default 20 if unknown portal - never KeyError
    used = d["portals"].get(portal, 0)
    return max(0, limit - used)

def per_run_cap(portal: str) -> int:
    # Max 5-7 per run, and never more than remaining
    return min(7, remaining(portal))

def record(portal: str, n: int = 1):
    portal = portal.lower().strip()
    d = load()
    d["portals"][portal] = d["portals"].get(portal, 0) + n
    d["total"] = d.get("total", 0) + n
    save(d)
    return d
# --- Needed by portals/_common.py ---

def can_apply(portal: str) -> bool:
    """True if we still have quota left today for this portal."""
    return remaining(portal) > 0

def can_apply_today(portal: str) -> bool:
    return can_apply(portal)

def get_used(portal: str) -> int:
    portal = portal.lower().strip()
    d = load()
    return d["portals"].get(portal, 0)

def get_remaining(portal: str) -> int:
    return remaining(portal)