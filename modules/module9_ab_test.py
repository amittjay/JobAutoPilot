import os, json, datetime, collections

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")

# Demo data — Real me ye DB ke Applications table se aayega
# Har apply: resume_variant, replied, interviewed, rejected_reason
DEMO_APPLICATIONS = [
    {
        "variant": "resume_python",
        "replied": True,
        "interviewed": True,
        "rejection_skill": "",
    },
    {
        "variant": "resume_python",
        "replied": True,
        "interviewed": False,
        "rejection_skill": "Azure",
    },
    {
        "variant": "resume_python",
        "replied": False,
        "interviewed": False,
        "rejection_skill": "Docker",
    },
    {
        "variant": "resume_dotnet",
        "replied": True,
        "interviewed": True,
        "rejection_skill": "",
    },
    {
        "variant": "resume_dotnet",
        "replied": False,
        "interviewed": False,
        "rejection_skill": "Angular",
    },
    {
        "variant": "resume_lead",
        "replied": True,
        "interviewed": True,
        "rejection_skill": "",
    },
    {
        "variant": "resume_lead",
        "replied": True,
        "interviewed": False,
        "rejection_skill": "System Design",
    },
    {
        "variant": "resume_lead",
        "replied": False,
        "interviewed": False,
        "rejection_skill": "Microservices",
    },
]


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def get_ab_config():
    cfg = load_config()
    ab = cfg.get("ab_test", {})
    return {
        "enabled": cfg.get("modules", {}).get("module9_ab_test", False),
        "variants": ab.get(
            "variants", ["resume_python", "resume_dotnet", "resume_lead"]
        ),
        "report_day": ab.get("report_day", "Sunday"),
    }


def calculate_report(applications=None):
    apps = applications if applications is not None else DEMO_APPLICATIONS
    cfg = get_ab_config()
    by_variant = {}
    missing = collections.Counter()
    for app in apps:
        v = app.get("variant", "unknown")
        if v not in by_variant:
            by_variant[v] = {"total": 0, "replied": 0, "interviewed": 0}
        by_variant[v]["total"] += 1
        if app.get("replied"):
            by_variant[v]["replied"] += 1
        if app.get("interviewed"):
            by_variant[v]["interviewed"] += 1
        if app.get("rejection_skill"):
            missing[app["rejection_skill"]] += 1

    results = []
    for v in cfg["variants"]:
        d = by_variant.get(v, {"total": 0, "replied": 0, "interviewed": 0})
        total = d["total"] or 1
        reply_rate = round(d["replied"] / total * 100, 1)
        interview_rate = round(d["interviewed"] / total * 100, 1)
        results.append(
            {
                "variant": v,
                "total": d["total"],
                "replied": d["replied"],
                "interviewed": d["interviewed"],
                "reply_rate": reply_rate,
                "interview_rate": interview_rate,
            }
        )

    # Best variant = highest interview rate
    best = max(results, key=lambda x: x["interview_rate"]) if results else None
    missing_skills = [{"skill": k, "count": v} for k, v in missing.most_common(5)]

    recommendation = (
        f"Best resume: {best['variant']} ({best['interview_rate']}% interview rate). Use it for next week."
        if best
        else "No data yet."
    )
    if missing_skills:
        recommendation += f" Missing skills in rejections: {', '.join([m['skill'] for m in missing_skills[:3]])} — Add these to Skills + Resume."

    return {
        "generated_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "report_day": cfg["report_day"],
        "variants": results,
        "best_variant": best["variant"] if best else None,
        "missing_skills": missing_skills,
        "recommendation": recommendation,
        "total_applications": len(apps),
    }
