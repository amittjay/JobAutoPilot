import json, os, re

BASE = os.path.dirname(__file__)
ROOT = os.path.join(BASE, "..")
CONFIG_PATH = os.path.join(ROOT, "config.json")

# --- Your projects - Edit links to your real repos ---
DEFAULT_PROJECTS = [
    {
        "id": "jobautopilot",
        "title": "JobAutoPilot - Autonomous Job Application System",
        "url": "https://github.com/amitktiwari/jobautopilot",
        "stack": ["python", "flask", "react", "sql server", "selenium", "automation"],
        "impact": "Auto-applied 500+ jobs with 80%+ match, duplicate + shield filters, Telegram alerts.",
    },
    {
        "id": "ecommerce-api",
        "title": "E-commerce API - FastAPI + React",
        "url": "https://github.com/amitktiwari/ecommerce-api",
        "stack": ["python", "fastapi", "react", "postgresql", "docker", "rest api"],
        "impact": "Built REST API handling 10k+ orders/day, JWT auth, 40% faster checkout.",
    },
    {
        "id": "dotnet-erp",
        "title": "ERP System - .NET Core + Angular",
        "url": "https://github.com/amitktiwari/dotnet-erp",
        "stack": [".net core", "c#", "angular", "sql server", "entity framework"],
        "impact": "Built ERP for 12-member team, reduced manual reporting by 60%.",
    },
    {
        "id": "ai-chatbot",
        "title": "AI Support Chatbot",
        "url": "https://github.com/amitktiwari/ai-chatbot",
        "stack": ["python", "openai", "flask", "react", "langchain"],
        "impact": "AI chatbot answering 80% queries automatically, integrated with Telegram.",
    },
    {
        "id": "banking-dashboard",
        "title": "Banking Dashboard - .NET + React",
        "url": "https://github.com/amitktiwari/banking-dashboard",
        "stack": [
            ".net core",
            "c#",
            "react",
            "sql server",
            "【entity-azure¦canonical_name=Azure】",
        ],
        "impact": "Real-time banking dashboard, 99.9% uptime, used by 500+ users.",
    },
]


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}


def get_projects():
    cfg = load_config()
    projs = cfg.get("portfolio_projects", None)
    if projs and len(projs) > 0:
        return projs
    return DEFAULT_PROJECTS


def match_projects(jd_text, top_n=2):
    """
    Returns top N projects sorted by stack hits in JD.
    jd_text: JD string
    """
    jd_low = str(jd_text or "").lower()
    projects = get_projects()
    scored = []
    for p in projects:
        stack = [s.lower() for s in p.get("stack", [])]
        hits = []
        for s in stack:
            # Match whole word / phrase
            if s and s in jd_low:
                hits.append(s)
        score = len(hits)
        # Bonus: if title keywords in JD
        scored.append({"project": p, "score": score, "matched_stack": hits})
    scored.sort(key=lambda x: x["score"], reverse=True)
    # If no hits, return first 2 as fallback (your best projects)
    top = scored[:top_n]
    # If top score is 0, still return top 2 but mark fallback
    return top


def build_portfolio_block(jd_text, top_n=2):
    """Returns text block to inject into Cover Letter / Email"""
    matches = match_projects(jd_text, top_n=top_n)
    if not matches:
        return ""
    lines = ["\nRelevant Projects:"]
    for m in matches:
        p = m["project"]
        lines.append(f"- {p['title']}: {p['impact']} Link: {p['url']}")
    return "\n".join(lines)


def inject_into_cover_letter(cover_letter, jd_text):
    """Append portfolio block if not already present"""
    if "Relevant Projects:" in str(cover_letter or ""):
        return cover_letter
    block = build_portfolio_block(jd_text, top_n=2)
    if not block:
        return cover_letter
    return f"{cover_letter}\n{block}\n"
