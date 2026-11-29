# portals/instahyre.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("instahyre")
PORTAL = "instahyre"

SEARCH_URLS = [
    "https://www.instahyre.com/search-jobs/?q=Full%20Stack%20Developer",
    "https://www.instahyre.com/search-jobs/?q=Senior%20Python%20React%20Developer",
]

def _do_apply(page, ans):
    # Instahyre: Like / Apply / Interested button
    for sel in ["button:has-text('Apply')", "button:has-text('Interested')", "button:has-text('I am Interested')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click(); page.wait_for_timeout(2500); return True
        except Exception: continue
    return True

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0: return 0
    applied = 0
    for url in SEARCH_URLS:
        if applied >= cap: break
        page.goto(url); page.wait_for_timeout(4000)
        cards = page.locator("div[class*='job'], a[href*='/job']").all()
        log.info(f"instahyre: {len(cards)} cards")
        for card in cards[:15]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h1").first.inner_text(timeout=3000) if page.locator("h1").count() else "Instahyre Job"
                jd = clean(page.locator("body").inner_text(timeout=3000))
                if try_apply(page, PORTAL, title, jd, "India", _do_apply): applied += 1
                page.go_back(); page.wait_for_timeout(2000)
            except Exception as e: log.error(f"instahyre card: {e}"); continue
    return applied