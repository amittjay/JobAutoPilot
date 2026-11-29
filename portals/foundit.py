# portals/foundit.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("foundit")
PORTAL = "foundit"

SEARCH_URLS = [
    "https://www.foundit.in/srp/results?query=Full%20Stack%20Developer",
    "https://www.foundit.in/srp/results?query=Senior%20Full%20Stack%20Developer%20Python",
    "https://www.foundit.in/srp/results?query=.NET%20Core%20Angular%20Developer",
]

def _do_apply(page, ans):
    for sel in ["button:has-text('Apply')", "button:has-text('Apply Now')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click(); page.wait_for_timeout(2500); break
        except Exception: continue
    try:
        s = page.locator("button:has-text('Submit'), button:has-text('Apply')").first
        if s.is_visible(timeout=2000): s.click(); page.wait_for_timeout(1500)
    except Exception: pass
    return True

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0: return 0
    applied = 0
    for url in SEARCH_URLS:
        if applied >= cap: break
        page.goto(url); page.wait_for_timeout(4000)
        cards = page.locator("div[class*='jobTuple'], a[href*='/job']").all()
        log.info(f"foundit: {len(cards)} cards")
        for card in cards[:15]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h1").first.inner_text(timeout=3000) if page.locator("h1").count() else "Foundit Job"
                jd = clean(page.locator("body").inner_text(timeout=3000))
                if try_apply(page, PORTAL, title, jd, "India", _do_apply): applied += 1
                page.go_back(); page.wait_for_timeout(2000)
            except Exception as e: log.error(f"foundit card: {e}"); continue
    return applied