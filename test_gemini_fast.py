import os, requests
from dotenv import load_dotenv
load_dotenv()
key = os.getenv("GEMINI_API_KEY")
for model in ["gemini-3.8-flash", "gemini-2.0-flash", "gemini-1.5-flash"]:
    print(f"Trying {model}...")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    try:
        r = requests.post(url, json={"contents": [{"parts": [{"text": "Say hi"}]}]}, timeout=15)
        print(f"Status: {r.status_code}")
        if r.status_code == 200:
            print(f"OK - Use {model}")
            print(r.json()['candidates'][0]['content']['parts'][0]['text'])
            break
        else:
            print(r.text[:200])
    except Exception as e:
        print(f"Error: {e}")