# portals/hirist.py
from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd
from portals._common import try_apply, clean

log = get_logger("hirist")
PORTAL = "hirist"

SEARCH_URLS = [
    "https://www.hirist.tech/jobs?query=Full%20Stack%20Developer",
    "https://www.hirist.tech/jobs?query=Senior%20Full%20Stack%20Developer%20Python",
    "https://www.hirist.tech/jobs?query=.NET%20Core%20Angular",
]

def _do_apply(page, ans):
    for sel in ["button:has-text('Apply')", "button:has-text('Apply Now')", "a:has-text('Apply')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click(); page.wait_for_timeout(2500); break
        except Exception: continue
    # Hirist often asks Expected CTC / Notice in modal
    try:
        for inp in page.locator("input").all():
            try:
                label = (inp.get_attribute("placeholder") or inp.get_attribute("name") or "").lower()
                if "expected" in label or "ctc" in label: inp.fill("30 LPA")
                if "notice" in label: inp.fill("Immediate Joiner")
            except Exception: pass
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
        cards = page.locator("a[href*='/job/'], div[class*='job-card']").all()
        log.info(f"hirist: {len(cards)} cards")
        for card in cards[:15]:
            if applied >= cap: break
            try:
                card.click(); page.wait_for_timeout(3000); read_jd(page)
                title = page.locator("h1").first.inner_text(timeout=3000) if page.locator("h1").count() else "Hirist Job"
                jd = clean(page.locator("body").inner_text(timeout=3000))
                if try_apply(page, PORTAL, title, jd, "India", _do_apply): applied += 1
                page.go_back(); page.wait_for_timeout(2000)
            except Exception as e: log.error(f"hirist card: {e}"); continue
    return applied