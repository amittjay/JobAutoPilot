# portals/linkedin.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("linkedin")
PORTAL = "linkedin"

# 50% India, 50% Global - alternate these URLs
SEARCH_URLS = [
    ("India", "https://www.linkedin.com/jobs/search/?keywords=Full%20Stack%20Developer%20.NET%20Core&location=India&f_AL=true"),
    ("Global Remote", "https://www.linkedin.com/jobs/search/?keywords=Senior%20Full%20Stack%20Developer%20Python%20React&location=Worldwide&f_WT=2&f_AL=true"),
    ("India", "https://www.linkedin.com/jobs/search/?keywords=Technical%20Lead%20.NET%20Full%20Stack&location=India&f_AL=true"),
    ("Global Remote", "https://www.linkedin.com/jobs/search/?keywords=Python%20Flask%20FastAPI%20React%20Developer&location=Worldwide&f_WT=2&f_AL=true"),
    ("UK", "https://www.linkedin.com/jobs/search/?keywords=Senior%20Software%20Engineer%20.NET&location=United%20Kingdom&f_AL=true"),
    ("UAE", "https://www.linkedin.com/jobs/search/?keywords=Full%20Stack%20Developer&location=United%20Arab%20Emirates&f_AL=true"),
]

def _do_apply(page, ans):
    # Click Easy Apply
    try:
        btn = page.locator("button:has-text('Easy Apply')").first
        if not btn.is_visible(timeout=3000):
            log.info("linkedin: no Easy Apply, skipping (do not use external Apply)")
            return False
        btn.click(); page.wait_for_timeout(2500)
    except Exception:
        return False
    # Fill wizard: Next -> Review -> Submit, fill text inputs with ans values
    for _ in range(5):
        try:
            for inp in page.locator("input[type='text']").all():
                try:
                    label = (inp.get_attribute("aria-label") or inp.get_attribute("placeholder") or "").lower()
                    if "salary" in label or "expected" in label or "compensation" in label:
                        inp.fill(ans.get("expected_salary", ans.get("expected_ctc", "30 LPA")))
                    if "notice" in label or "join" in label:
                        inp.fill(ans.get("notice", "Immediate Joiner"))
                except Exception: pass
            nxt = page.locator("button:has-text('Next'), button:has-text('Review')").first
            if nxt.is_visible(timeout=2000):
                nxt.click(); page.wait_for_timeout(2000); continue
            submit = page.locator("button:has-text('Submit application')").first
            if submit.is_visible(timeout=2000):
                submit.click(); page.wait_for_timeout(2000); return True
            break
        except Exception as e:
            log.error(f"linkedin wizard: {e}"); break
    # Close modal if stuck
    try:
        page.locator("button[aria-label='Dismiss']").first.click()
    except Exception: pass
    return False

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0: return 0
    applied = 0
    for location, url in SEARCH_URLS:
        if applied >= cap: break
        page.goto(url); page.wait_for_timeout(5000)
        cards = page.locator("ul.jobs-search__results-list li, div.job-search-card").all()
        log.info(f"linkedin {location}: {len(cards)} cards")
        for card in cards[:10]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h2.top-card-layout__title, h1").first.inner_text(timeout=3000) if page.locator("h2.top-card-layout__title, h1").count() else "LinkedIn Job"
                jd = clean(page.locator("div.jobs-description, div.show-more-less-html").first.inner_text(timeout=3000) if page.locator("div.jobs-description").count() else page.locator("body").inner_text(timeout=3000))
                if try_apply(page, PORTAL, title, jd, location, _do_apply): applied += 1
            except Exception as e: log.error(f"linkedin card: {e}"); continue
    return applied