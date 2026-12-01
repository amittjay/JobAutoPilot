import os, json, datetime
from db_helper import fetch_all, execute

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")


# Demo ke liye local busy slots — Real me yaha Google Calendar API lagega
# Format: ["2026-12-03 11:00", "2026-12-03 15:30"]
def get_busy_dates():
    # Real DB se — Interviews table se
    rows = fetch_all("SELECT date FROM Interviews")
    return [str(r["date"]) for r in rows]


def create_event_db(company, role, date_str):
    # Existing Interviews table me save — koi naya table nahi
    execute(
        "INSERT INTO Interviews (title, company, stage, date) VALUES (?, ?, ?, ?)",
        (role, company, "Scheduled", date_str),
    )
    return {
        "created": True,
        "title": role,
        "company": company,
        "date": date_str,
        "message": f"Interview saved in DB — {company} — {date_str}",
    }
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def get_calendar_config():
    cfg = load_config()
    cal = cfg.get("calendar", {})
    return {
        "enabled": cfg.get("modules", {}).get("module6_calendar", False),
        "timezone": cal.get("timezone", "Asia/Kolkata"),
        "slot_duration_mins": cal.get("slot_duration_mins", 30),
        "working_hours": cal.get("working_hours", ["09:00", "18:00"]),
    }


def get_free_slots(date_str, busy_list=None):
    # date_str = "2026-12-03"
    # Working 09:00 - 18:00, 30 min slots
    busy = busy_list if busy_list is not None else BUSY_SLOTS
    slots = []
    start_h, start_m = 9, 0
    end_h = 18
    cur = datetime.datetime.strptime(
        f"{date_str} {start_h:02d}:{start_m:02d}", "%Y-%m-%d %H:%M"
    )
    end = datetime.datetime.strptime(f"{date_str} {end_h:02d}:00", "%Y-%m-%d %H:%M")
    while cur < end:
        label = cur.strftime("%Y-%m-%d %H:%M")
        if label not in busy:
            slots.append({"time": label, "display": cur.strftime("%I:%M %p")})
        cur += datetime.timedelta(minutes=30)
    return slots


def check_conflict(slot_time, busy_list=None):
    busy = busy_list if busy_list is not None else BUSY_SLOTS
    return slot_time in busy


def build_availability_reply(company, role, slots):
    # Top 3 slots propose karo
    top = slots[:3]
    slot_text = "\n".join([f"- {s['display']} (IST)" for s in top])
    subject = f"Re: Interview Availability - {role} - {company} - Amit Kumar Tiwari"
    body = f"""Hi,

Thanks for considering my profile for {role} at {company}.

I am available at the following slots (IST):

{slot_text}

Please let me know which works for you, I will block my calendar immediately.

Current: 20 LPA | Expected: 30 LPA | Notice: Immediate Joiner (0 Days)

Thanks,
Amit Kumar Tiwari
tiwari.amitk.in@gmail.com | +91-7618913667
"""
    return {"subject": subject, "body": body, "slots": top}


def create_event(company, role, slot_time, jd_notes=""):
    # Real me yaha Google Calendar API se event banega
    # Abhi local confirm karke return kar raha hai
    return {
        "created": True,
        "title": f"Interview - {role} - {company}",
        "time": slot_time,
        "timezone": "Asia/Kolkata",
        "notes": jd_notes or f"Company: {company}, Role: {role}",
        "message": f"Event created for {slot_time} - {company} - {role}",
    }
