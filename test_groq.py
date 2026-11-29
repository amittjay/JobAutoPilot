import os, requests
from dotenv import load_dotenv
load_dotenv()
key = os.getenv("GROQ_API_KEY")
print(f"Key loaded: {bool(key)}")
for model in ["llama-3.3-70b-versatile", "llama-3.1-70b-versatile", "openai/gpt-oss-120b"]:
    print(f"Trying {model}...")
    r = requests.post("https://api.groq.com/openai/v1/chat/completions",
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        json={"model": model, "messages": [{"role": "user", "content": "Say hi, one line"}], "max_tokens": 50},
        timeout=15)
    print(f"Status: {r.status_code}")
    print(r.text[:300])
    if r.status_code == 200:
        print(f"OK - Groq works with {model}")
        break