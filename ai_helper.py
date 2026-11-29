"""
Groq AI helper - fast, free, with template fallback.
If Groq fails / timeout, it instantly uses template, never hangs.
Matching: YOUR-SKILLS-ONLY + >80% - WPF/WCF/T-SQL you don't have are IGNORED, not counted.
"""
import os, requests, json
from dotenv import load_dotenv
load_dotenv()

GROQ_API_KEY = os.getenv("bot9055173842:AAFRj7RH-IDD8cGGXUNpM7F533gH8m13U-8", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
GROQ_FALLBACKS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile"]

# Skills you DON'T have - NEVER count these against you, just ignore them
DONT_HAVE_SKILLS = [
    "wpf", "wcf", "winforms", "t-sql", "sharepoint", "vb.net",
    "power bi", "salesforce", "sap", "oracle forms", "cobol",
]

def load_profile():
    with open("profile.json", "r", encoding="utf-8") as f:
        return json.load(f)

def ask_groq(prompt: str) -> str:
    if not GROQ_API_KEY:
        return ""
    models_to_try = [GROQ_MODEL] + [m for m in GROQ_FALLBACKS if m != GROQ_MODEL]
    for model in models_to_try:
        try:
            r = requests.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"},
                json={
                    "model": model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.3,
                    "max_tokens": 400,
                },
                timeout=15,
            )
            if r.status_code == 200:
                print(f"[Groq] Using model: {model}")
                return r.json()["choices"][0]["message"]["content"]
            print(f"[Groq] {model} failed {r.status_code}, trying next...")
        except Exception as e:
            print(f"[Groq] {model} error: {e}, trying next...")
            continue
    return ""

def template_cover_letter(profile: dict, job: dict) -> str:
    name = profile.get("name", "Amit Kumar Tiwari")
    title = job.get("title", "Full Stack Developer")
    company = job.get("company", "your company")
    skills = ", ".join(profile.get("core_skills", [])[:12])
    india = profile.get("india_compensation", {})
    intl = profile.get("international_compensation", {})
    return f"""Dear Hiring Manager at {company},

I am {name}, Senior Full Stack Developer (Python + .NET Core) / Technical Lead with 8+ years of experience, applying for {title}.

My core strengths: {skills}.

I have built and led production systems in Python (Flask, FastAPI), .NET Core (ASP.NET Core, Web API, MVC), React.js / Angular, SQL Server, and Azure, with JWT auth, REST APIs, and CI/CD.

India: Current CTC {india.get('current_ctc_lpa', 20)} LPA, Expected {india.get('expected_ctc_lpa', 30)} LPA, {india.get('notice_period', 'Immediate Joiner')}.
International: Expected {intl.get('expected_usd', '$150,000 - $200,000 USD')} / {intl.get('expected_eur', '100,000 - 150,000 EUR')}, {intl.get('visa_status', 'Requires Visa Sponsorship OR Direct Global Remote Contractor')}.

Regards,
{name}
tiwari.amiet.in@gmail.com | +91-7618913667 | linkedin.com/in/amiet-tripathi-201a78184
"""

def generate_cover_letter(profile: dict, job: dict) -> str:
    prompt = f"""Write a 120-word professional cover letter.
Candidate: {profile.get('name')}, Senior Full Stack Developer Python + .NET Core / Technical Lead, 8+ years.
Skills: {', '.join(profile.get('core_skills', [])[:12])}
Job: {job.get('title')} at {job.get('company')}
India: Current {profile.get('india_compensation', {}).get('current_ctc_lpa')} LPA, Expected {profile.get('india_compensation', {}).get('expected_ctc_lpa')} LPA, Immediate Joiner.
International: $150k-200k USD, Visa Sponsorship OR Remote Contractor.
No fake claims."""
    result = ask_groq(prompt)
    if result:
        return result
    return template_cover_letter(profile, job)

# --- YOUR FILLED ANSWERS - MASTER SHEET ---
_BUILTIN_ANSWERS = {
  "full_name": "Amit Kumar Tiwari",
  "dob": "20/08/1995",
  "gender": "Male",
  "marital_status": "Married",
  "current_location": "New Delhi, Delhi NCR",
  "open_cities": "Delhi NCR, Bengaluru, Hyderabad, Pune, Remote",
  "email": "tiwari.amiet.in@gmail.com",
  "phone": "+91-7618913667",
  "whatsapp": "+91-7618913667",
  "linkedin": "linkedin.com/in/amiet-tripathi-201a78184",
  "github": "",
  "willing_to_relocate": "Yes",
  "open_to_remote": "Yes",
  "open_to_hybrid": "Yes",
  "open_to_onsite": "Yes",
  "open_to_night_shift": "Yes if needed",
  "open_to_weekend": "Yes if needed",
  "open_to_rotational_shift": "No",
  "working_days": "5 days preferred, 6 days negotiable",
  "has_passport": "Yes",
  "visa_sponsorship": "Requires Visa Sponsorship for relocation OR Direct Global Remote Contractor for remote",
  "current_ctc": "20 LPA",
  "current_ctc_breakup": "Fixed 20 LPA",
  "expected_ctc": "30 LPA",
  "expected_ctc_negotiable": "Yes, Negotiable",
  "notice_period": "Immediate Joiner (0 Days)",
  "last_working_day": "30/11/25",
  "serving_notice": "No",
  "currently_working": "No",
  "current_company": "",
  "current_designation": "Senior Full Stack Developer / Technical Lead",
  "international_usd": "$150,000 - $200,000 USD",
  "international_eur": "100,000 - 150,000 EUR",
  "international_aed": "AED 25,000 - 40,000 / month",
  "open_to_contract": "No",
  "contract_rate_usd_hr": "$100 / hr",
  "total_experience": "8+ years",
  "exp_python": "1 years",
  "exp_dotnet_core": "4 years",
  "exp_react": "1 years",
  "exp_angular": "4 years",
  "exp_sql_server": "4 years",
  "exp_azure": "2 years",
  "exp_flask": "1 years",
  "exp_fastapi": "1 years",
  "exp_microservices": "4 years",
  "team_size": "12",
  "team_leading": "Yes, Technical Lead, 12 people",
  "agile_scrum": "Yes",
  "cicd_tools": "【entity-Azure DevOps¦canonical_name=Azure】 / GitLab / Jenkins",
  "jwt_auth": "Yes",
  "rest_api": "Yes",
  "current_project_desc": "Led production Full Stack systems in Python (Flask, FastAPI) + .NET Core (ASP.NET Core, Web API, MVC), React.js / Angular, SQL Server, 【entity-Azure¦canonical_name=Azure】, with JWT auth, REST APIs, CI/CD.",
  "current_project_stack": "Python + .NET Core + React + SQL Server + 【entity-Azure¦canonical_name=Azure】",
  "why_looking": "Better growth / New opportunity",
  "why_hire_you": "8+ years, Python + .NET Core + React, Led production systems, Immediate Joiner",
  "offers_in_hand": "In pipeline",
  "serving_bond": "No",
  "interviewed_before": "No",
  "joining": "Immediate (0 Days)"
}

def _load_answers():
    try:
        with open("answers.json", "r", encoding="utf-8") as f:
            data = json.load(f)
            if data:
                return data
    except:
        pass
    return _BUILTIN_ANSWERS

def generate_answer(question: str, profile: dict) -> str:
    q = question.lower()
    a = _load_answers()
    india = profile.get("india_compensation", {}) if profile else {}
    if "pan" in q or "aadhar" in q or "aadhaar" in q or "uan" in q:
        return ""
    if "full name" in q or "your name" in q:
        return a.get("full_name", "")
    if "date of birth" in q or "dob" in q or "birth" in q:
        return a.get("dob", "")
    if "gender" in q:
        return a.get("gender", "")
    if "marital" in q:
        return a.get("marital_status", "")
    if "current location" in q or "where are you located" in q or "current city" in q:
        return a.get("current_location", "")
    if "which cities" in q or "preferred location" in q or ("open to" in q and "cities" in q):
        return a.get("open_cities", "")
    if "willing to relocate" in q or "relocate" in q:
        return a.get("willing_to_relocate", "")
    if "remote" in q:
        return a.get("open_to_remote", "")
    if "hybrid" in q:
        return a.get("open_to_hybrid", "")
    if "onsite" in q or "on-site" in q:
        return a.get("open_to_onsite", "")
    if "night shift" in q:
        return a.get("open_to_night_shift", "")
    if "weekend" in q:
        return a.get("open_to_weekend", "")
    if "rotational" in q:
        return a.get("open_to_rotational_shift", "")
    if "working days" in q or "5 days" in q or "6 days" in q:
        return a.get("working_days", "")
    if "passport" in q:
        return a.get("has_passport", "")
    if "visa" in q or "sponsorship" in q or "work permit" in q:
        return a.get("visa_sponsorship", "")
    if "current ctc" in q or "current salary" in q:
        return a.get("current_ctc", f"{india.get('current_ctc_lpa', 20)} LPA")
    if "expected ctc" in q or "expected salary" in q:
        return a.get("expected_ctc", f"{india.get('expected_ctc_lpa', 30)} LPA")
    if "negotiable" in q:
        return a.get("expected_ctc_negotiable", "")
    if "notice" in q or "joining" in q or "available to join" in q or "when can you join" in q:
        return a.get("notice_period", "Immediate Joiner (0 Days)")
    if "last working day" in q or "last day" in q:
        return a.get("last_working_day", "")
    if "serving notice" in q:
        return a.get("serving_notice", "")
    if "currently working" in q or "are you working" in q:
        return a.get("currently_working", "")
    if "current company" in q:
        return a.get("current_company", "") or "Not working currently"
    if "current designation" in q or "current role" in q or "current title" in q:
        return a.get("current_designation", "")
    if "contract" in q and ("rate" in q or "hour" in q or "$" in q):
        return a.get("contract_rate_usd_hr", "")
    if "contract" in q or "c2h" in q:
        return a.get("open_to_contract", "")
    if "offer" in q and "hand" in q:
        return a.get("offers_in_hand", "")
    if "bond" in q:
        return a.get("serving_bond", "")
    if "interviewed" in q and "before" in q:
        return a.get("interviewed_before", "")
    if "total experience" in q or "total exp" in q:
        return a.get("total_experience", "8+ years")
    if "python" in q and ("year" in q or "experience" in q or "exp" in q):
        return a.get("exp_python", "")
    if (".net" in q or "dotnet" in q) and ("year" in q or "experience" in q or "exp" in q):
        return a.get("exp_dotnet_core", "")
    if "react" in q and ("year" in q or "experience" in q or "exp" in q):
        return a.get("exp_react", "")
    if "angular" in q and ("year" in q or "experience" in q or "exp" in q):
        return a.get("exp_angular", "")
    if "sql server" in q and ("year" in q or "experience" in q or "exp" in q):
        return a.get("exp_sql_server", "")
    if "azure" in q and ("year" in q or "experience" in q or "exp" in q):
        return a.get("exp_azure", "")
    if "flask" in q:
        return a.get("exp_flask", "")
    if "fastapi" in q:
        return a.get("exp_fastapi", "")
    if "microservice" in q:
        return a.get("exp_microservices", "")
    if "team" in q and ("manage" in q or "size" in q or "members" in q):
        return a.get("team_size", "")
    if "team lead" in q or "leading" in q:
        return a.get("team_leading", "")
    if "agile" in q or "scrum" in q:
        return a.get("agile_scrum", "")
    if "ci/cd" in q or "cicd" in q:
        return a.get("cicd_tools", "")
    if "jwt" in q:
        return a.get("jwt_auth", "")
    if "rest" in q or "web api" in q:
        return a.get("rest_api", "")
    if "describe" in q or "about yourself" in q or "current project" in q:
        return a.get("current_project_desc", "")
    if "tech stack" in q or "stack in current" in q:
        return a.get("current_project_stack", "")
    if "why are you looking" in q or "looking for change" in q:
        return a.get("why_looking", "")
    if "why should we hire" in q or "why hire" in q:
        return a.get("why_hire_you", "")
    if "experience" in q or "years" in q:
        return "8+ years"
    if "location" in q:
        return "New Delhi, Delhi NCR - Open to Remote / Relocation with Visa Sponsorship"
    return ask_groq(f"Answer this job application question in 1 line from this profile: {profile.get('name') if profile else 'Amit Kumar Tiwari'}, 8+ years, Python + .NET Core, React, Azure. Question: {question}") or ""

def evaluate_jd(job_title: str, job_desc: str, profile: dict = None) -> dict:
    if profile is None:
        try:
            profile = load_profile()
        except:
            profile = {"core_skills": []}
    jd_text = (job_title + " " + job_desc).lower()
    your_skills = [s.lower() for s in profile.get("core_skills", [])]
    ALL_SKILLS = [
        "c#", ".net", ".net core", "asp.net", "python", "flask", "fastapi",
        "react", "angular", "javascript", "typescript", "sql", "sql server",
        "t-sql", "stored procedures", "web api", "rest", "jwt", "azure",
        "wpf", "wcf", "winforms", "sharepoint", "vb.net", "java", "spring",
        "node", "django", "kubernetes", "docker", "aws", "gcp", "html", "css",
        "jquery", "bootstrap", "entity framework", "linq", "ado.net",
        "oop", "design patterns", "git", "ci/cd", "agile",
    ]
    jd_required = [s for s in ALL_SKILLS if s in jd_text]
    jd_considered = [s for s in jd_required if s not in DONT_HAVE_SKILLS]
    ignored = [s for s in jd_required if s in DONT_HAVE_SKILLS]
    if ignored:
        print(f"[MATCH] Ignored (you don't have): {ignored} - NOT counted")
    if not jd_considered:
        return {"match": False, "score": 0, "reason": "No relevant skills in JD after ignoring DON'T-HAVE"}
    matched = []
    missing = []
    for req in jd_considered:
        found = False
        for yours in your_skills:
            if req in yours or yours in req:
                found = True
                break
        if found:
            matched.append(req)
        else:
            missing.append(req)
    total = len(jd_considered)
    match_pct = (len(matched) / total * 100) if total else 0
    print(f"[MATCH] JD considered: {jd_considered}")
    print(f"[MATCH] You have: {matched}")
    print(f"[MATCH] Missing: {missing}")
    print(f"[MATCH] Score: {match_pct:.1f}% - Need >80% to apply")
    if match_pct > 80:
        return {"match": True, "score": int(match_pct), "reason": f"{match_pct:.1f}% - Matched: {matched}"}
    else:
        return {"match": False, "score": int(match_pct), "reason": f"Only {match_pct:.1f}% (need >80%) - Missing: {missing}"}

def answer_questions(questions: list, profile: dict = None) -> dict:
    if profile is None:
        try:
            profile = load_profile()
        except:
            profile = {}
    out = {}
    for q in questions:
        ans = generate_answer(q, profile)
        if ans:
            out[q] = ans
        else:
            g = ask_groq(f"Answer in 1 short line for job application. Profile: Amit Kumar Tiwari, 8+ years, Python + .NET Core, React, Azure, 20 LPA current, 30 LPA expected, Immediate Joiner. Question: {q}")
            out[q] = g or ""
    return out

evaluate_job = evaluate_jd