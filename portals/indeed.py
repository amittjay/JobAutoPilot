# portals/indeed.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("indeed")
PORTAL = "indeed"

SEARCH_URLS = [
    ("India", "https://in.indeed.com/jobs?q=Full+Stack+Developer+.NET+Core+Angular&l=Remote"),
    ("India", "https://in.indeed.com/jobs?q=Senior+Full+Stack+Developer+Python+React&l=Bangalore"),
    ("Global Remote", "https://www.indeed.com/jobs?q=Senior+Full+Stack+Developer+Python+React&l=Remote"),
    ("UK", "https://uk.indeed.com/jobs?q=Senior+Software+Engineer+.NET&l=Remote"),
    ("Global Remote", "https://www.indeed.com/jobs?q=Python+Flask+FastAPI+React+Developer&l=Remote"),
]

def _do_apply(page, ans):
    for sel in ["button:has-text('Apply now')", "a:has-text('Apply now')", "button:has-text('Apply')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click(); page.wait_for_timeout(3000); break
        except Exception: continue
    # Indeed Apply modal - fill salary / availability if asked
    try:
        for inp in page.locator("input[type='text'], textarea").all():
            try:
                label = (inp.get_attribute("aria-label") or inp.get_attribute("placeholder") or "").lower()
                if "salary" in label or "expected" in label:
                    inp.fill(ans.get("expected_salary", ans.get("expected_ctc", "30 LPA")))
                if "available" in label or "join" in label:
                    inp.fill("Immediate Joiner")
            except Exception: pass
        s = page.locator("button:has-text('Continue'), button:has-text('Submit'), button:has-text('Apply')").first
        if s.is_visible(timeout=2000): s.click(); page.wait_for_timeout(1500)
    except Exception: pass
    return True

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0: return 0
    applied = 0
    for location, url in SEARCH_URLS:
        if applied >= cap: break
        page.goto(url); page.wait_for_timeout(4000)
        cards = page.locator("div.job_seen_beacon, a.jcs-JobTitle, div[class*='jobCard']").all()
        log.info(f"indeed {location}: {len(cards)} cards")
        for card in cards[:12]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h1").first.inner_text(timeout=3000) if page.locator("h1").count() else "Indeed Job"
                jd = clean(page.locator("body").inner_text(timeout=3000))
                if try_apply(page, PORTAL, title, jd, location, _do_apply): applied += 1
                page.go_back(); page.wait_for_timeout(2000)
            except Exception as e: log.error(f"indeed card: {e}"); continue
    return applied