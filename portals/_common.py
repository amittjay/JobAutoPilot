# portals/_common.py - Used by ALL portals
import os
import re
import sys
import requests
import inspect

# Add project root to path so we can import telegram.py
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from telegram import send_telegram
except Exception:
    def send_telegram(msg):
        pass

def clean(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"\s+", " ", text)
    return text.strip()[:8000]

def save_job_auto(title, company, match, status, skip_reason="", questions="", location="", ctc="", portal=None):
    if not portal:
        try:
            caller_file = inspect.stack()[1].filename
            base = os.path.basename(caller_file).replace(".py", "").lower()
            mapping = {
                "naukri": " Naukri",
                "hirist": "Hirist",
                "indeed": " Indeed",
                "linkedin": "LinkedIn",
                "foundit": "Foundit",
                "instahyre": "Instahyre",
                "wellfound": "Wellfound",
                "himalayas_remotive": "Himalayas",
                "himalayas": "Himalayas",
                "remotive": "Remotive",
            }
            portal = mapping.get(base, base.capitalize())
        except Exception:
            portal = "Unknown"
    if portal == "himalayas_remotive":
        portal = "Himalayas"

    payload = {
        "title": (title or "Unknown Job")[:200],
        "company": (company or "")[:200],
        "portal": portal,
        "match": int(match) if match else 0,
        "status": status,
        "location": location or "",
        "ctc": ctc or "",
        "skip_reason": skip_reason or "",
        "questions": questions or "",
    }

    try:
        r = requests.post("http://localhost:5000/api/jobs/add", json=payload, timeout=3)
        if r.status_code == 200:
            print(f"[DB] Saved to SQL: {title} @ {company} - {status} - {portal}")
            if status == "APPLIED":
                send_telegram(f"✅ APPLIED: {title} @ {company}\nPortal: {portal} | Match: {match}%\nLocation: {location}")
            elif status == "SKIPPED":
                send_telegram(f"⏭️ SKIPPED: {title} @ {company}\nPortal: {portal} | Match: {match}%\nReason: {skip_reason}")
            return True
        else:
            print(f"[DB] Failed to save: {r.status_code}")
            return False
    except Exception as e:
        print(f"[DB] Backend not running, skipped save: {e} - Job: {title} - {status}")
        return False

def save_job(title, company, portal, match, status, skip_reason="", questions="", location="", ctc=""):
    return save_job_auto(title, company, match, status, skip_reason, questions, location, ctc, portal=portal)

def try_apply(page, portal, title, jd, location, _do_apply, company="", ctc=""):
    from ai_helper import evaluate_jd, load_profile
    try:
        profile = load_profile()
    except Exception:
        profile = {}

    result = evaluate_jd(title, jd, profile)
    print(f"[{portal}] {title} -> {result}")

    if not company:
        try:
            if page.locator("a[href*='/companies/']").count() > 0:
                company = page.locator("a[href*='/companies/']").first.inner_text(timeout=2000)
            elif page.locator("[class*='company']").count() > 0:
                company = page.locator("[class*='company']").first.inner_text(timeout=2000)
        except Exception:
            company = ""
    company = (company or "").strip()[:100]

    if not result["match"]:
        save_job_auto(
            title=title,
            company=company,
            match=result["score"],
            status="SKIPPED",
            skip_reason=result["reason"],
            location=location,
            ctc=ctc,
            portal=portal
        )
        return False

    questions_answered = ""
    try:
        res = _do_apply(page, {})
        if isinstance(res, list):
            questions_answered = " | ".join(res)
            success = True
        elif isinstance(res, tuple):
            success = res[0]
            if len(res) > 1 and isinstance(res[1], list):
                questions_answered = " | ".join(res[1])
            elif len(res) > 1 and isinstance(res[1], str):
                questions_answered = res[1]
        else:
            success = bool(res)
    except Exception as e:
        print(f"[{portal}] _do_apply error: {e}")
        success = False

    if success:
        save_job_auto(
            title=title,
            company=company,
            match=result["score"],
            status="APPLIED",
            questions=questions_answered,
            location=location,
            ctc=ctc,
            portal=portal
        )
        return True
    else:
        save_job_auto(
            title=title,
            company=company,
            match=result["score"],
            status="SKIPPED",
            skip_reason="Apply failed / External site - manual finish needed",
            location=location,
            ctc=ctc,
            portal=portal
        )
        return False