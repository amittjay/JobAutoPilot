"""
Auth manager - Session-first.
You login once via login_all.py tab -> saved to sessions/{portal}.json
No passwords in .env needed.
"""
import os, json
from dotenv import load_dotenv
load_dotenv()

def has_session(portal: str) -> bool:
    return os.path.exists(f"sessions/{portal}.json") and os.path.getsize(f"sessions/{portal}.json") > 50

def check_auth(portal: str) -> bool:
    return has_session(portal)

def ensure_login(page, portal: str, context=None) -> bool:
    """
    Called by main.py. Returns True if we have a saved session.
    If not, prints clear instruction and returns False (skip portal).
    Does NOT try to login with password.
    """
    # Map himalayas_remotive -> himalayas for session file
    session_name = portal
    if portal == "himalayas_remotive":
        session_name = "himalayas"
    # wellfound uses wellfound.json, etc.
    if has_session(session_name):
        print(f"[auth] {portal}: using saved session sessions/{session_name}.json")
        return True
    print(f"[auth] {portal}: NO saved session - SKIP. Run: python login_all.py and login for {portal}")
    return False

# Backwards compat
def get_auth(portal: str):
    return check_auth(portal)

def login_naukri_manual():
    print("Use: python login_all.py")