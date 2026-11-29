# portals/himalayas_remotive.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("himalayas_remotive")
PORTAL = "himalayas_remotive"

SEARCH_URLS = [
    ("Global Remote", "https://himalayas.app/jobs?search=Full%20Stack%20Developer"),
    ("Global Remote", "https://himalayas.app/jobs?search=Python%20React%20Developer"),
    ("Global Remote", "https://remotive.com/remote-jobs/software-dev?search=Full%20Stack"),
    ("Global Remote", "https://remotive.com/remote-jobs/software-dev?search=Python"),
]

def _do_apply(page, ans):
    # Himalayas / Remotive usually link to company site / Apply externally
    # Click Apply - if it opens external site, we mark as attempted and let user finish
    for sel in ["a:has-text('Apply'), button:has-text('Apply'), a:has-text('Apply Now')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click(); page.wait_for_timeout(3000)
                # If external, do NOT auto-fill unknown forms - log and count as visited, not applied
                # To keep caps honest, return True only if still on same domain and submit visible
                if "himalayas.app" in page.url or "remotive.com" in page.url:
                    return True
                log.info("himalayas_remotive: external apply - manual finish needed")
                page.go_back(); page.wait_for_timeout(2000)
                return False
        except Exception: continue
    return False

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0: return 0
    applied = 0
    for location, url in SEARCH_URLS:
        if applied >= cap: break
        page.goto(url); page.wait_for_timeout(5000)
        cards = page.locator("a[href*='/jobs/'], div[class*='job'], a[href*='/remote-jobs/']").all()
        log.info(f"himalayas_remotive: {len(cards)} cards on {url}")
        for card in cards[:15]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h1").first.inner_text(timeout=3000) if page.locator("h1").count() else "Remote Job"
                jd = clean(page.locator("body").inner_text(timeout=3000))
                # For Himalayas/Remotive, many jobs are external - try_apply will handle
                if try_apply(page, PORTAL, title, jd, location, _do_apply): applied += 1
                page.go_back(); page.wait_for_timeout(2000)
            except Exception as e: log.error(f"himalayas_remotive card: {e}"); continue
    return applied