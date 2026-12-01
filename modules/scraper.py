import os, json, time, random, datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(BASE, "config.json")

try:
    from db_helper import fetch_all, execute
except Exception:
    fetch_all = None
    execute = None

try:
    from modules.module1_shield import check_job, log_blocked
except Exception:
    check_job = None
    log_blocked = None


def load_config():
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def is_duplicate(company, title):
    if fetch_all is None:
        return False
    try:
        rows = fetch_all(
            "SELECT * FROM Jobs WHERE company = ? AND title = ?", (company, title)
        )
        return len(rows) > 0
    except Exception:
        try:
            rows = fetch_all(
                "SELECT * FROM Jobs WHERE Company = ? AND Title = ?", (company, title)
            )
            return len(rows) > 0
        except Exception:
            return False


def save_job(job):
    if execute is None:
        return False
    if is_duplicate(job.get("company", ""), job.get("title", "")):
        return False
    try:
        execute(
            "INSERT INTO Jobs (company, title, location, ctc, applicants, posted_date, jd_text, portal, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, GETDATE())",
            (
                job.get("company", ""),
                job.get("title", ""),
                job.get("location", ""),
                job.get("ctc", 0),
                job.get("applicants", 0),
                job.get("posted_date", ""),
                job.get("jd_text", ""),
                job.get("portal", ""),
            ),
        )
        return True
    except Exception as e:
        print("Jobs insert error:", e)
        try:
            execute(
                "INSERT INTO Jobs (company, title) VALUES (?, ?)",
                (job.get("company", ""), job.get("title", "")),
            )
            return True
        except Exception as e2:
            print("Jobs fallback error:", e2)
            return False


def scrape_naukri(driver, limit=10):
    jobs = []
    cards = driver.find_elements("css selector", ".srp-jobTuple-wrapper")
    print(f" Naukri: {len(cards)} cards mile")
    for card in cards[:limit]:
        try:
            job_id = card.get_attribute("data-job-id") or ""
            title_el = card.find_element("css selector", "a.title")
            title = (title_el.get_attribute("title") or title_el.text or "").strip()
            link = title_el.get_attribute("href") or ""
            company = ""
            try:
                company = card.find_element("css selector", "a.comp-name").text.strip()
            except Exception:
                pass
            exp_text = ""
            loc_text = ""
            try:
                exp_text = card.find_element("css selector", ".exp-wrap").text.strip()
            except Exception:
                pass
            try:
                loc_text = card.find_element("css selector", ".loc-wrap").text.strip()
            except Exception:
                pass
            jd_snippet = ""
            try:
                jd_snippet = card.find_element("css selector", ".job-desc").text.strip()
            except Exception:
                pass
            skills = []
            try:
                tag_els = card.find_elements(
                    "css selector", "ul.tags-gt li.dot-gt.tag-li"
                )
                skills = [t.text.strip() for t in tag_els if t.text.strip()]
            except Exception:
                pass
            posted = ""
            try:
                posted = card.find_element("css selector", ".job-post-day").text.strip()
            except Exception:
                pass
            jd_text = f"{title} | {jd_snippet} | Skills: {', '.join(skills)} | Exp: {exp_text} | Location: {loc_text}"
            jobs.append(
                {
                    "job_id": job_id,
                    "company": company,
                    "title": title,
                    "link": link,
                    "location": loc_text,
                    "exp": exp_text,
                    "ctc": 0,
                    "applicants": 0,
                    "posted_text": posted,
                    "skills": skills,
                    "jd_text": jd_text,
                    "portal": " naukri",
                }
            )
        except Exception as e:
            print("Card skip:", e)
            continue
    return jobs


def scrape_portal(portal, limit):
    jobs = []
    try:
        from selenium import webdriver
        from selenium.webdriver.chrome.options import Options

        opts = Options()
        opts.add_argument(r"--user-data-dir=C:\Users\Admin\ChromeProfileJobAutoPilot")
        opts.add_argument("--start-maximized")
        driver = webdriver.Chrome(options=opts)
        urls = {
            " naukri": "https://www.naukri.com/python-developer-jobs-in-delhi?experience=8",
            " indeed": "https://in.indeed.com/jobs?q=Senior+Python+Developer&l=Delhi",
            "hirist": "https://www.hirist.tech/jobs?search=Python",
            "foundit": "https://www.foundit.in/srp/results?query=Python+Developer",
            "instahyre": "https://www.instahyre.com/jobs/?search=Python",
            "wellfound": "https://wellfound.com/jobs?query=Python",
            "himalayas": "https://himalayas.app/jobs?search=Python",
        }
        url = urls.get(portal, urls[" naukri"])
        driver.get(url)
        time.sleep(random.randint(5, 8))
        if portal == " naukri":
            jobs = scrape_naukri(driver, limit)
        else:
            print(
                f"[{portal}] Scraper abhi sirf Naukri ke liye pakka hai, {portal} next round me"
            )
            jobs = []
        driver.quit()
    except Exception as e:
        print(f"Scraper {portal} error:", e)
    return jobs


def run_scraper(total_limit=20):
    # Pehle round: Sirf Naukri se 10 — Baaki portals ka selector abhi nahi bana
    # Total 20 ka plan baad me, pehle 【entity-Naukri¦canonical_name=naukri】 pakka karte hain
    plan = [(" 【entity-naukri¦canonical_name=naukri】", 10)]
    all_jobs = []
    saved = 0
    blocked = 0
    for portal, limit in plan:
        jobs = scrape_portal(portal, limit)
        for job in jobs:
            if check_job:
                res = check_job(job)
                if not res["passed"]:
                    if log_blocked:
                        log_blocked(job, res["reason"])
                    blocked += 1
                    continue
            if save_job(job):
                saved += 1
                all_jobs.append(job)
            time.sleep(2)
    return {
        "total_scraped": len(all_jobs),
        "saved": saved,
        "blocked": blocked,
        "jobs": all_jobs,
    }
