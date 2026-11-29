from ai_helper import evaluate_jd, load_profile
profile = load_profile()
jd = "8+ years in .NET (C#) and SQL development with expertise in WPF, WCF, Web API, T-SQL, and Python scripting"
r = evaluate_jd("Senior .NET Developer", jd, profile)
print(r)
print("APPLY?", "YES" if r["match"] else "NO")