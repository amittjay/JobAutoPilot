import os, json, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")

# In-memory sessions — restart pe clear ho jayenge, real me DB me jayenge
SESSIONS = {}


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def get_mock_config():
    cfg = load_config()
    mock = cfg.get("mock", {})
    return {
        "enabled": cfg.get("modules", {}).get("module8_mock", False),
        "telegram_command": mock.get("telegram_command", "/mock_interview"),
        "questions_per_session": mock.get("questions_per_session", 5),
    }


def build_questions(company, role, jd_text):
    # JD se 5 questions — Module 7 ke pattern se, par Mock ke liye interactive
    skills = []
    known = [
        "Python",
        "Flask",
        "FastAPI",
        "React",
        ".NET Core",
        "C#",
        "SQL Server",
        "Docker",
        " 【entity-Azure¦canonical_name=Azure】",
        "REST API",
    ]
    low = (jd_text or "").lower()
    for s in known:
        if s.lower() in low:
            skills.append(s)
    if not skills:
        skills = ["Python", "React", ".NET Core"]
    qs = [
        f"Tell me about yourself and your 8+ years experience — why {role} at {company}?",
        f"Explain your strongest project using {skills[0]} — what was your role, scale, impact?",
        f"How would you design a REST API for {company} using {skills[1] if len(skills) > 1 else skills[0]} + SQL Server?",
        f"A production bug comes at 11 PM in {skills[0]} service — how do you debug and fix it?",
        f"Why should we hire you for {role}? Current 20 LPA, Expected 30 LPA — justify your expectation.",
    ]
    return qs[: get_mock_config()["questions_per_session"]]


def start_session(job_id, company, role, jd_text):
    qs = build_questions(company, role, jd_text)
    SESSIONS[job_id] = {
        "company": company,
        "role": role,
        "questions": qs,
        "answers": [],
        "current": 0,
        "scores": [],
    }
    return {
        "job_id": job_id,
        "total": len(qs),
        "current": 0,
        "question": qs[0],
        "message": f"Mock Interview Started — {role} @ {company}. Q1/{len(qs)}",
    }


def evaluate_answer(answer):
    # Local scoring — keywords + length, no LLM
    text = (answer or "").lower()
    score = 0
    feedback = []
    if len(text) > 100:
        score += 30
        feedback.append("Good detail — answer lamba hai, example diya.")
    elif len(text) > 40:
        score += 20
        feedback.append("Okay detail — thoda aur example + numbers add karo.")
    else:
        score += 5
        feedback.append(
            "Too short — STAR format me answer do: Situation, Task, Action, Result."
        )
    keywords = [
        "project",
        "team",
        "scale",
        "impact",
        "api",
        "sql",
        "docker",
        "python",
        "result",
        "%",
        "12",
    ]
    found = sum(1 for k in keywords if k in text)
    score += min(found * 5, 40)
    if found >= 3:
        feedback.append(f"Good — {found} strong keywords mile.")
    else:
        feedback.append("Keywords kam hain — project, scale, impact, numbers add karo.")
    if any(w in text for w in ["i did", "i built", "i led", "my role"]):
        score += 20
        feedback.append("Good ownership — 'I built / I led' bola.")
    else:
        feedback.append("Ownership missing — 'I' se bolo, 'We' se nahi.")
    # STAR check
    if "result" in text or "impact" in text or "%" in text:
        score += 10
    return {"score": min(score, 100), "feedback": " ".join(feedback)}


def answer_question(job_id, answer):
    s = SESSIONS.get(job_id)
    if not s:
        return {"error": "Session not found. Start /mock_interview first."}
    ev = evaluate_answer(answer)
    s["answers"].append(answer)
    s["scores"].append(ev["score"])
    s["current"] += 1
    if s["current"] >= len(s["questions"]):
        avg = sum(s["scores"]) / len(s["scores"]) if s["scores"] else 0
        if avg >= 80:
            verdict = "Ready — Interview de sakte ho!"
        elif avg >= 60:
            verdict = "Almost Ready — 2-3 answers aur practice karo."
        else:
            verdict = "Not Ready — STAR + numbers + project stories revise karo."
        return {
            "finished": True,
            "score": round(avg, 1),
            "verdict": verdict,
            "per_question": s["scores"],
            "message": f"Mock Finished! Score: {round(avg, 1)}/100 — {verdict}",
        }
    return {
        "finished": False,
        "current": s["current"],
        "question": s["questions"][s["current"]],
        "last_score": ev["score"],
        "feedback": ev["feedback"],
        "message": f"Q{s['current'] + 1}/{len(s['questions'])}",
    }
