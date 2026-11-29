import os, random, time
from playwright.sync_api import sync_playwright
from logger import get_logger
from auth_manager import ensure_login, has_session
from notifier import send_telegram
from quota_manager import load
from portals import naukri, hirist, instahyre, foundit, linkedin, indeed, wellfound, himalayas_remotive

log = get_logger("main")
PORTALS = [
    ("naukri", naukri),
    ("hirist", hirist),
    ("instahyre", instahyre),
    ("foundit", foundit),
    ("linkedin", linkedin),
    ("indeed", indeed),
    ("wellfound", wellfound),
    ("himalayas_remotive", himalayas_remotive),
]

def session_file_for(name: str) -> str:
    # himalayas_remotive portal uses sessions/himalayas.json from login_all.py
    if name == "himalayas_remotive":
        return "sessions/himalayas.json"
    return f"sessions/{name}.json"

def main():
    # On laptop, show browser. On cloud, headless=True via env.
    headless = os.getenv("HEADLESS", "false").lower() == "true"
    send_telegram("🚀 <b>JobAutoPilot</b> run started")
    total = 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=headless, args=["--no-sandbox"])
        for name, mod in PORTALS:
            # SKIP if no saved tab-login session - don't try password login
            if not has_session("himalayas" if name == "himalayas_remotive" else name):
                print(f"[SKIP] {name} - no saved session. Run python login_all.py and login for {name}")
                continue
            try:
                print(f"\n=== RUNNING {name.upper()} ===")
                # Fresh context per portal with its own saved session
                ctx = browser.new_context(storage_state=session_file_for(name))
                page = ctx.new_page()
                # ensure_login just verifies session exists
                if not ensure_login(page, name, ctx):
                    ctx.close()
                    continue
                total += mod.run(page, ctx)
                ctx.close()
                # Human-like gap between portals
                time.sleep(random.uniform(5, 15))
            except Exception as e:
                log.error(f"{name} failed: {e}")
                print(f"[ERROR] {name} failed: {e}")
        browser.close()
    q = load()
    send_telegram(f"✅ Done. This run: {total} | Today: {q['total']} | {q['portals']}")

if __name__ == "__main__":
    main()