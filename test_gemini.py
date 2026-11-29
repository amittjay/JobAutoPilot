import os
from dotenv import load_dotenv
load_dotenv()
import google.generativeai as genai

key = os.getenv("GEMINI_API_KEY")
assert key, "GEMINI_API_KEY not set in .env"
genai.configure(api_key=key)

model_name = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
print(f"Testing model: {model_name}")
print(genai.GenerativeModel(model_name).generate_content("Say hi, one line").text)
print("OK - Gemini key works")