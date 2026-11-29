import os, requests

def send_telegram(msg: str):
    tok = os.getenv("TELEGRAM_BOT_TOKEN")
    chat = os.getenv("TELEGRAM_CHAT_ID")
    if not tok or not chat:
        print(f"[TELEGRAM-SKIP] {msg}")
        return
    try:
        requests.post(
            f"https://api.telegram.org/bot{tok}/sendMessage",
            json={"chat_id": chat, "text": msg, "parse_mode": "HTML"},
            timeout=15
        )
    except Exception as e:
        print(e)

def alert_otp(portal):
    send_telegram(
        f"⚠ <b>{portal}</b> session expired & needs OTP/Manual Login. Skipped gracefully."
    )