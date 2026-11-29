import os
os.environ["HEADLESS"] = "false"  # Show browser so you can see it
from playwright.sync_api import sync_playwright
from portals import naukri

print("=== TESTING NAUKRI ONLY ===")
print("Checking sessions/naukri.json...")
if not os.path.exists("sessions/naukri.json"):
    print("❌ NO saved session!")
    print("Run this first: python login_all.py")
    print("Login Naukri in tab, press ENTER, then type stop")
    exit()

print("✅ Found sessions/【entity-naukri¦canonical_name=Naukri】.json - opening 【entity-Naukri¦canonical_name=Naukri】...")
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=False, args=["--no-sandbox"])
    ctx = browser.new_context(storage_state="sessions/naukri.json")
    page = ctx.new_page()
    print("Opening Naukri...")
    page.goto("https://www.naukri.com/mnjuser/homepage")
    print(f"Title: {page.title()}")
    print(f"URL: {page.url}")
    print("Browser should be OPEN now. Check it.")
    input("Press ENTER here to start applying... ")
    total = naukri.run(page, ctx)
    print(f"Done! Applied: {total}")
    input("Press ENTER to close browser... ")
    browser.close()