# auto_reply.py - Auto-reply to recruiter messages
# Uses YOUR filled answers from ai_helper.py + profile.json
# Saves to SQL + Telegram
import os
import re
import time
import requests
from dotenv import load_dotenv

load_dotenv()

# Import your answers
from ai_helper import generate_answer, load_profile
from telegram import send_telegram

BACKEND = "http://localhost:5000/api"

def save_invite(company, title, message, reply, portal="Naukri"):
    """Save recruiter message + reply to SQL"""
    try:
        r = requests.post(f"{BACKEND}/invites/add", json={
            "company": company,
            "title": title,
            "message": message,
            "reply": reply,
            "portal": portal,
            "status": "REPLIED"
        }, timeout=3)
        print(f"[AutoReply] Saved invite: {company} - {title}")
        return r.status_code == 200
    except Exception as e:
        print(f"[AutoReply] Backend not running: {e}")
        return False

def build_reply(recruiter_msg: str, job_title: str = "", company: str = "") -> str:
    """Build reply from YOUR answers - no fake claims"""
    profile = load_profile()
    msg_lower = recruiter_msg.lower()

    # 1. If recruiter asks specific question - answer it from your sheet
    # Example: "What is your current CTC?" -> "20 LPA"
    # We try to extract questions from message
    lines = [l.strip() for l in recruiter_msg.split("\n") if "?" in l]
    answers = []
    for q in lines:
        ans = generate_answer(q, profile)
        if ans:
            answers.append(f"{q} -> {ans}")

    # 2. Base template - always include key info
    base = f"""Hi,

Thank you for reaching out for {job_title or 'this opportunity'} at {company or 'your company'}.

I am Amit Kumar Tiwari, Senior Full Stack Developer (Python + .NET Core) / Technical Lead with 8+ years of experience.

Key details:
- Current CTC: 20 LPA | Expected CTC: 30 LPA (Negotiable)
- Notice Period: Immediate Joiner (0 Days) | Last Working Day: 30/11/25 | Currently Not Working
- Location: New Delhi, Delhi NCR | Open to: Delhi NCR, Bengaluru, Hyderabad, Pune, Remote
- Willing to Relocate: Yes | Passport: Yes | Visa: Requires Visa Sponsorship for relocation OR Direct Global Remote Contractor for remote
- Experience: Python 1 yr, .NET Core 4 yrs, React 1 yr, Angular 4 yrs, 【entity-Azure¦canonical_name=Azure】 2 yrs, Flask 1 yr, FastAPI 1 yr, Microservices 4 yrs | Team Size Led: 12
- Stack: Python (Flask, FastAPI), .NET Core (ASP.NET Core, Web API, MVC), React.js / Angular, SQL Server, 【entity-Azure¦canonical_name=Azure】, JWT, REST APIs, CI/CD (【entity-Azure¦canonical_name=Azure】 DevOps / GitLab / Jenkins)

International: $150,000 - $200,000 USD / 100,000 - 150,000 EUR / AED 25,000 - 40,000/month, Negotiable.
"""

    if answers:
        base += "\nYour questions:\n" + "\n".join(answers) + "\n"

    base += """
Please share JD / next steps. Happy to share resume / join interview immediately.

Regards,
Amit Kumar Tiwari
tiwari.amiet.in@gmail.com | +91-7618913667 | linkedin.com/in/amiet-tripathi-201a78184
"""
    return base

def run_auto_reply(page=None, portal="【entity-Naukri¦canonical_name=Naukri】"):
    """
    Scans 【entity-Naukri¦canonical_name=Naukri】 inbox for unread recruiter messages and replies.
    Call this from main.py after applying, or run standalone:
      python auto_reply.py
    """
    from playwright.sync_api import sync_playwright
    import json

    # If page not given, open browser with saved session
    own_browser = False
    if page is None:
        own_browser = True
        p = sync_playwright().start()
        browser = p.chromium.launch(headless=False)
        context = browser.new_context()
        # Load Naukri session
        try:
            with open("sessions/naukri.json", "r") as f:
                storage = json.load(f)
            context = browser.new_context(storage_state=storage)
        except Exception as e:
            print(f"[AutoReply] No Naukri session found: {e} - Run login_all.py first")
            return 0
        page = context.new_page()

    replied = 0
    try:
        print(f"[AutoReply] Opening Naukri messages...")
        page.goto("https://www.naukri.com/mnjuser/inbox", timeout=30000)
        page.wait_for_timeout(4000)

        # Find unread messages - Naukri shows chat list
        # Try multiple selectors - Naukri changes UI often
        chat_items = page.locator("[class*='chat'], [class*='message'], [class*='conversation']").all()
        print(f"[AutoReply] Found {len(chat_items)} chat items")

        # For each chat, try to open and reply if unread
        # We limit to 10 per run to avoid spam
        for i in range(min(10, len(chat_items))):
            try:
                chat_items[i].click(timeout=5000)
                page.wait_for_timeout(3000)

                # Get recruiter message text
                body = page.inner_text("body", timeout=5000)
                # Extract company / title from page
                company = ""
                title = ""
                try:
                    # Company often in header
                    h = page.locator("h1, h2").first.inner_text(timeout=2000)
                    company = h[:100]
                except:
                    pass

                # Check if already replied - if last message is from you, skip
                # Simple check: if page has "You:" or your name as last sender, skip
                # For now, we reply only if message contains "?" or keywords
                if "?" not in body and "ctc" not in body.lower() and "notice" not in body.lower() and "interview" not in body.lower():
                    print(f"[AutoReply] Chat {i} - No question, skipping")
                    continue

                # Build reply
                reply_text = build_reply(body, title, company)
                print(f"[AutoReply] Replying to: {company} - {title[:50]}")

                # Find reply box and send
                # Naukri reply box selectors - try multiple
                sent = False
                for selector in ["textarea", "[contenteditable='true']", "input[type='text']"]:
                    try:
                        if page.locator(selector).count() > 0:
                            box = page.locator(selector).last
                            box.click(timeout=3000)
                            box.fill(reply_text)
                            page.wait_for_timeout(1000)
                            # Click Send
                            if page.locator("button:has-text('Send')").count() > 0:
                                page.locator("button:has-text('Send')").first.click(timeout=5000)
                                sent = True
                                break
                            elif page.keyboard:
                                page.keyboard.press("Enter")
                                sent = True
                                break
                    except Exception as e:
                        print(f"[AutoReply] Send try failed {selector}: {e}")
                        continue

                if sent:
                    replied += 1
                    save_invite(company, title, body[:500], reply_text[:500], portal)
                    send_telegram(f"💬 AUTO-REPLIED: {company}\nTitle: {title}\nReply sent with CTC 20->30 LPA, Immediate Joiner")
                    print(f"[AutoReply] ✅ Replied {replied}")
                    page.wait_for_timeout(3000)
                else:
                    print(f"[AutoReply] Could not find reply box for chat {i}")

            except Exception as e:
                print(f"[AutoReply] Chat {i} error: {e}")
                continue

        print(f"[AutoReply] Done. Replied to {replied} chats.")
        return replied

    except Exception as e:
        print(f"[AutoReply] Error: {e}")
        return replied
    finally:
        if own_browser:
            try:
                page.context.browser.close()
            except:
                pass

if __name__ == "__main__":
    # Test reply builder without browser
    test_msg = "Hi Amit, What is your current CTC and expected CTC? When can you join? Are you open to Bengaluru?"
    print("=== TEST REPLY ===")
    print(build_reply(test_msg, "Senior Python Developer", "Test Company"))
    print("\n=== To run live (needs Naukri login) ===")
    print("python auto_reply.py --live")
    import sys
    if "--live" in sys.argv:
        run_auto_reply()