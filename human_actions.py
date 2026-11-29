import random, time
from playwright.sync_api import Page

def jitter(a=10, b=120):
    time.sleep(random.uniform(a, b))

def human_type(page: Page, selector: str, text: str):
    page.click(selector)
    page.keyboard.press("Control+A")
    page.keyboard.press("Backspace")
    for ch in str(text):
        page.keyboard.type(ch, delay=random.randint(60, 100))

def read_jd(page: Page):
    time.sleep(random.uniform(8, 15))
    page.mouse.wheel(0, random.randint(400, 1200))
    time.sleep(random.uniform(2, 5))

def pause(a=18, b=35):
    time.sleep(random.uniform(a, b))