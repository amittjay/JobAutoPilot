# portals/wellfound.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("wellfound")
PORTAL = "wellfound"

SEARCH_URLS = [
    ("Global Remote", "https://wellfound.com/jobs?query=Full%20Stack%20Developer&remote=true"),
    ("Global Remote", "https://wellfound.com/jobs?query=Senior%20Python%20React%20Developer&remote=true"),
    ("Global Remote", "https://wellfound.com/jobs?query=FastAPI%20Developer&remote=true"),
]

def _do_apply(page, ans):
    for sel in ["button:has-text('Apply')", "button:has-text('Apply Now')", "a:has-text('Apply')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click(); page.wait_for_timeout(3000); break
        except Exception: continue
    try:
        # Wellfound asks: expected salary, visa, remote
        for inp in page.locator("input[type='text'], textarea").all():
            try:
                label = (inp.get_attribute("placeholder") or inp.get_attribute("name") or "").lower()
                if "salary" in label or "expected" in label: inp.fill("$150,000 - $200,000 USD")
                if "visa" in label or "sponsorship" in label: inp.fill("Requires Visa Sponsorship for relocation OR Global Remote Contractor")
            except Exception: pass
        s = page.locator("button:has-text('Submit'), button:has-text('Apply')").first
        if s.is_visible(timeout=2000): s.click(); page.wait_for_timeout(1500)
    except Exception: pass
    return True

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0: return 0
    applied = 0
    for location, url in SEARCH_URLS:
        if applied >= cap: break
        page.goto(url); page.wait_for_timeout(5000)
        cards = page.locator("a[href*='/jobs/'], div[class*='job']").all()
        log.info(f"wellfound: {len(cards)} cards")
        for card in cards[:15]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h1").first.inner_text(timeout=3000) if page.locator("h1").count() else "Wellfound Job"
                jd = clean(page.locator("body").inner_text(timeout=3000))
                if try_apply(page, PORTAL, title, jd, location, _do_apply): applied += 1
                page.go_back(); page.wait_for_timeout(2000)
            except Exception as e: log.error(f"wellfound card: {e}"); continue
    return applied