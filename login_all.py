import os
from playwright.sync_api import sync_playwright
PORTALS = [
    ("naukri", "https://www.naukri.com/nlogin/login"),
    ("hirist", "https://www.hirist.com/login"),
    ("instahyre", "https://www.instahyre.com/login"),
    ("foundit", "https://www.foundit.in/login"),
    ("linkedin", "https://www.linkedin.com/login"),
    ("indeed", "https://in.indeed.com/account/login"),
    ("wellfound", "https://wellfound.com/login"),
    ("himalayas", "https://himalayas.app/login"),
]
os.makedirs("sessions", exist_ok=True)
def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context()
        page = context.new_page()
        for name, url in PORTALS:
            f = f"sessions/{name}.json"
            if os.path.exists(f):
                print(f"SKIP {name} - already logged in")
                continue
            print(f"\n=== LOGIN: {name.upper()} ===")
            print(f"Login in browser window, then come back here")
            page.goto(url)
            input("Press ENTER after you logged in... ")
            context.storage_state(path=f)
            print(f"Saved {f}")
            nxt = input("ENTER for next, or type stop: ").strip().lower()
            if nxt == "stop":
                break
        browser.close()
        print("Done! Now run python main.py")
if __name__ == "__main__":
    main()