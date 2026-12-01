import os, json, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def get_prep_config():
    cfg = load_config()
    prep = cfg.get("prep", {})
    return {
        "enabled": cfg.get("modules", {}).get("module7_prep", False),
        "questions_count": 20,
        "include_system_design": True,
        "include_company_summary": True,
    }


def extract_skills(jd_text):
    known = [
        "Python",
        "Flask",
        "FastAPI",
        "React",
        "Angular",
        ".NET Core",
        "C#",
        "SQL Server",
        "PostgreSQL",
        "Docker",
        " Azure",
        "Selenium",
        "REST API",
        "Microservices",
        "System Design",
        "JWT",
        "Redis",
        "Kafka",
    ]
    found = []
    low = (jd_text or "").lower()
    for s in known:
        if s.lower() in low:
            found.append(s)
    if not found:
        found = ["Python", "React", ".NET Core", "SQL Server"]
    return found[:8]


def generate_prep(company, role, jd_text):
    skills = extract_skills(jd_text)
    cfg = get_prep_config()

    # 20 Q&A
    templates = [
        (
            "Explain {skill} in your last project — what problem did you solve?",
            "STAR: Situation -> Task -> Action -> Result. Mention scale, team of 12, impact %.",
        ),
        (
            "Difference between {skill} and its alternative?",
            "Give 2 pros, 2 cons, and when you would choose {skill}.",
        ),
        (
            "How do you handle performance / scaling in {skill}?",
            "Caching, indexing, async, load testing, monitoring.",
        ),
        (
            "Design a REST API for {skill} feature — endpoints, auth, errors?",
            "Endpoints, JWT auth, pagination, validation, status codes.",
        ),
        (
            "How do you debug production issue in {skill}?",
            "Logs -> Reproduce -> Isolate -> Fix -> Test -> Monitor. Give real example.",
        ),
        (
            "How do you write clean, testable code in {skill}?",
            "SOLID, separation of concerns, unit tests, code review.",
        ),
        (
            "How do you handle security in {skill}?",
            "JWT, input validation, SQL injection prevention, secrets in env.",
        ),
        (
            "Explain async / threading in {skill}?",
            "When to use async vs threads, race conditions, locks.",
        ),
        (
            "How do you do code review for {skill} PR?",
            "Check logic, edge cases, performance, naming, tests.",
        ),
        (
            "What would you improve in your last {skill} project if you redo it?",
            "Show learning, mention tradeoff, new approach.",
        ),
    ]
    qa = []
    i = 0
    while len(qa) < 20:
        skill = skills[i % len(skills)]
        q_tpl, a_tpl = templates[i % len(templates)]
        qa.append({"q": q_tpl.format(skill=skill), "a": a_tpl.format(skill=skill)})
        i += 1

    # 5 Scenarios
    scenarios = [
        {
            "title": "System Design 1: Design E-commerce API handling 10k orders/day",
            "points": [
                "API Gateway + Load Balancer",
                "PostgreSQL + Redis cache",
                "Queue for orders (RabbitMQ/Kafka)",
                "JWT + Rate limiting",
                "Monitoring + Logs",
            ],
        },
        {
            "title": "System Design 2: Design URL Shortener + Analytics",
            "points": [
                "Hash + Base62 encoding",
                "DB sharding",
                "Cache hot URLs",
                "Analytics aggregation",
                "Rate limit + Abuse prevention",
            ],
        },
        {
            "title": "Coding 1: Implement Rate Limiter + LRU Cache in Python",
            "points": [
                "Token bucket algorithm",
                "Thread-safe dict + OrderedDict",
                "Time complexity O(1)",
                "Edge cases: burst, expiry",
            ],
        },
        {
            "title": "Coding 2: Design Parking Lot / Splitwise in OOP",
            "points": [
                "Classes: User, Vehicle, Slot, Payment",
                "SOLID principles",
                "Concurrency handling",
                "DB schema + API design",
            ],
        },
        {
            "title": "System Design 3: Design Chat System like WhatsApp",
            "points": [
                "WebSocket + Message Queue",
                "Message ordering + Delivery receipts",
                "Offline sync",
                "Media storage (S3)",
                "Scaling to 1M users",
            ],
        },
    ]

    # 10-bullet Company Summary
    company_summary = [
        f"{company} hiring for {role} — focus on {', '.join(skills[:3])}.",
        f"JD core stack: {', '.join(skills)} — revise each with 1 project story.",
        "Research: Recent products, tech blog, Glassdoor reviews before interview.",
        "Prepare 2 questions to ask interviewer about team + growth + tech stack.",
        "Keep CTC story ready: Current 20 LPA, Expected 30 LPA, Immediate Joiner (0 Days).",
        "Carry 2 project stories: ERP (12-member team, 60% manual reporting cut) + E-commerce API (10k orders/day).",
        "Carry 1 failure story: What went wrong, what you learned, what you changed.",
        "System Design: Be ready to draw architecture on whiteboard / explain tradeoffs.",
        "HR Round: Why this company, why this role, where in 3 years, notice period.",
        "Last 30 mins before interview: Re-read JD + this cheat sheet + breathe, no new topics.",
    ]

    markdown = f"# Interview Prep - {role} - {company}\n\n"
    markdown += f"**Skills from JD:** {', '.join(skills)}\n\n"
    markdown += "## Top 20 Q&A\n\n"
    for idx, item in enumerate(qa, 1):
        markdown += f"**Q{idx}: {item['q']}**\n{item['a']}\n\n"
    markdown += "## 5 System Design / Coding Scenarios\n\n"
    for s in scenarios:
        markdown += (
            f"### {s['title']}\n" + "\n".join([f"- {p}" for p in s["points"]]) + "\n\n"
        )
    markdown += (
        "## Company Summary (10 Points)\n\n"
        + "\n".join([f"- {c}" for c in company_summary])
        + "\n"
    )

    return {
        "company": company,
        "role": role,
        "skills": skills,
        "qa": qa,
        "scenarios": scenarios,
        "company_summary": company_summary,
        "markdown": markdown,
    }
