from logger import get_logger
from quota_manager import per_run_cap
from human_actions import read_jd, pause
from portals._common import try_apply, clean

log = get_logger("naukri")
PORTAL = "naukri"

SEARCH_URLS = [
    "https://www.naukri.com/full-stack-developer-jobs?k=Full%20Stack%20Developer%20.NET%20Core%20Angular",
    "https://www.naukri.com/senior-full-stack-developer-jobs?k=Senior%20Full%20Stack%20Developer%20Python%20React",
    "https://www.naukri.com/python-flask-react-developer-jobs?k=Python%20Flask%20React%20Developer%20Remote",
]

def _do_apply(page, ans):
    for sel in ["button:has-text('Apply')", "text=Apply Now", "[id*='apply']"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=3000):
                btn.click()
                page.wait_for_timeout(2500)
                break
        except Exception:
            continue
    try:
        for inp in page.locator("input[type='text']").all():
            try:
                ph = (inp.get_attribute("placeholder") or "").lower()
                if "ctc" in ph or "expected" in ph:
                    inp.fill(ans.get("expected_ctc", "30 LPA"))
                if "notice" in ph:
                    inp.fill(ans.get("notice", "Immediate Joiner (0 Days)"))
            except Exception:
                pass
        submit = page.locator("button:has-text('Submit'), button:has-text('Apply'), button:has-text('Save')").first
        if submit.is_visible(timeout=3000):
            submit.click()
            page.wait_for_timeout(2000)
    except Exception as e:
        log.info(f"naukri questionnaire: {e}")
    return True

def _get_jd_text(page):
    """Get ONLY JD description, NOT whole page footer / related jobs."""
    # Try JD-specific containers first
    for sel in [
        "div.job-desc",
        "div.job-description",
        "div[class*='job-desc']",
        "div[class*='jd']",
        "section[class*='job']",
        "div.styles_job-desc",
    ]:
        try:
            if page.locator(sel).count() > 0:
                txt = clean(page.locator(sel).first.inner_text(timeout=3000))
                if len(txt) > 100:
                    return txt
        except:
            continue
    # Fallback: H1 + first 2000 chars of body (not full body)
    try:
        body = clean(page.locator("body").inner_text(timeout=3000))
        return body[:2000]
    except:
        return ""

def run(page, context):
    cap = per_run_cap(PORTAL)
    if cap <= 0:
        log.info("naukri: daily cap reached"); return 0
    applied = 0
    for url in SEARCH_URLS:
        if applied >= cap: break
        try:
            page.goto(url); page.wait_for_timeout(4000)
            # FIX 1: Only real job links with /job-listings-
            links = page.locator("a.title[href*='/job-listings-']").all()
            seen = set()
            jobs = []
            for a in links:
                try:
                    href = a.get_attribute("href") or ""
                    title = clean(a.inner_text())
                    if not href or href in seen: continue
                    if not title or len(title) < 5: continue
                    low = title.lower()
                    # Skip promo / ads / headers
                    if any(x in low for x in ["interview preparation", "start your", "premium", "sponsored", "register", "create profile", "download app"]):
                        continue
                    if title.strip().lower().endswith("jobs") and "developer" not in low and "engineer" not in low and "lead" not in low:
                        continue
                    seen.add(href)
                    jobs.append((title, href))
                except:
                    continue
            log.info(f"naukri: {len(jobs)} REAL jobs on {url} (filtered from {len(links)} links)")
            for title, href in jobs[:15]:
                if applied >= cap: break
                try:
                    full_url = href if href.startswith("http") else "https://www.naukri.com" + href
                    page.goto(full_url); page.wait_for_timeout(3000)
                    read_jd(page)
                    # Real title from H1
                    try:
                        h1 = page.locator("h1").first.inner_text(timeout=3000)
                        if h1 and len(h1) > 5 and "interview preparation" not in h1.lower():
                            title = clean(h1)
                    except:
                        pass
                    # FIX 2: Only JD section, not whole body
                    jd = _get_jd_text(page)
                    if not jd or len(jd) < 50:
                        print(f"[naukri] SKIP - no JD text: {title[:60]}")
                        continue
                    if "interview preparation" in jd.lower()[:300]:
                        print(f"[naukri] SKIP promo page: {title[:60]}")
                        continue
                    loc = "India"
                    if try_apply(page, PORTAL, title, jd, loc, _do_apply):
                        applied += 1
                    page.wait_for_timeout(1500)
                except Exception as e:
                    log.error(f"naukri card failed: {e}"); continue
        except Exception as e:
            log.error(f"naukri search failed {url}: {e}")
    return applied