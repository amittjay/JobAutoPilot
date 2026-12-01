import os, json, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def get_cold_email_config():
    cfg = load_config()
    cold = cfg.get("cold_email", {})
    return {
        "enabled": cfg.get("modules", {}).get("module5_cold_email", False),
        "patterns": cold.get(
            "patterns", ["first.last", "firstlast", "f.last", "first_l"]
        ),
        "verify_before_send": cold.get("verify_before_send", True),
    }


def clean_domain(company):
    # "【entity-Infosys¦canonical_name=Infosys】 Ltd." -> 【entity-infosys¦canonical_name=Infosys】.com
    name = re.sub(r"[^a-zA-Z0-9 ]", "", company).strip().lower().replace(" ", "")
    if not name:
        return ""
    # Common suffix fix
    if name.endswith("ltd"):
        name = name[:-3]
    if name.endswith("pvt"):
        name = name[:-3]
    return f"{name}.com"


def generate_emails(first_name, last_name, company):
    domain = clean_domain(company)
    first = first_name.strip().lower()
    last = last_name.strip().lower()
    if not first or not domain:
        return []
    f = first[0] if first else ""
    patterns = {
        "first.last": f"{first}.{last}@{domain}" if last else f"{first}@{domain}",
        "firstlast": f"{first}{last}@{domain}",
        "f.last": f"{f}.{last}@{domain}" if last else f"{first}@{domain}",
        "first_l": f"{first}_{last}@{domain}" if last else f"{first}@{domain}",
    }
    return [{"pattern": k, "email": v, "domain": domain} for k, v in patterns.items()]


def build_cold_email(recruiter_name, company, role):
    subject = f"Senior Full Stack Developer - {role} - Amit Kumar Tiwari (8+ Yrs, Immediate Joiner)"
    body = f"""Hi {recruiter_name},

I am Amit Kumar Tiwari - Senior Full Stack Developer (Python + .NET Core, 8+ Yrs, Immediate Joiner).

I saw the {role} opening at {company}. I have built ERP for 12-member team, E-commerce API handling 10k+ orders/day, and JobAutoPilot automation system.

Current: 20 LPA | Expected: 30 LPA | Location: New Delhi | Notice: 0 Days

Resume attached. Would love 15 mins to discuss if my profile fits.

Thanks,
Amit Kumar Tiwari
tiwari.amitk.in@gmail.com | +91-7618913667
"""
    return {"subject": subject, "body": body}
