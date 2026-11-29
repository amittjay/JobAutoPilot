# telegram.py - Reads from .env like ai_helper.py reads GROQ
import os
import requests
from dotenv import load_dotenv

load_dotenv()

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")

def send_telegram(message: str):
    """Send message to your Telegram. Returns True if sent."""
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        print("[Telegram] Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in .env")
        return False
    try:
        url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
        r = requests.post(url, json={
            "chat_id": TELEGRAM_CHAT_ID,
            "text": message
        }, timeout=10)
        if r.status_code == 200:
            print(f"[Telegram] Sent: {message[:60]}")
            return True
        else:
            print(f"[Telegram] Failed: {r.text[:200]}")
            return False
    except Exception as e:
        print(f"[Telegram] Error: {e}")
        return False

# Test function
if __name__ == "__main__":
    send_telegram("✅ JobAutoPilot Telegram Connected! Bot will send APPLY/SKIP here.")