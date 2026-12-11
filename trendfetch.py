#!/usr/bin/env python3
"""Fresh article fetch for a trend query. Usage: python3 -I trendfetch.py "query words" > out.json"""
import json, sys, time, datetime as dt, urllib.request, urllib.parse
q = sys.argv[1][:200]; extra = sys.argv[2:6]; UA = {"User-Agent": "Mozilla/5.0"}; out = []; notes = []; seen = set()
def get(u, t=25):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t) as r: return json.loads(r.read().decode())
t0 = time.time()
quotes = []
for term in [q] + extra:
  try:
    j = get("https://query1.finance.yahoo.com/v1/finance/search?" + urllib.parse.urlencode({"q": term, "newsCount": 6, "quotesCount": 3}))
    quotes += [x.get("symbol") for x in j.get("quotes", []) if x.get("quoteType") == "EQUITY"][:2]
    for n in j.get("news", []):
        if n["title"] in seen: continue
        seen.add(n["title"])
        out.append({"d": dt.datetime.fromtimestamp(n["providerPublishTime"], dt.UTC).strftime("%Y-%m-%d"), "p": n.get("publisher", ""), "title": n["title"], "u": n.get("link", ""), "via": "Yahoo Finance"})
  except Exception as e: notes.append(f"yahoo {term}: {e}")
for attempt in range(2):
    try:
        j = get("https://api.gdeltproject.org/api/v2/doc/doc?" + urllib.parse.urlencode({"query": (f'"{q}"' if " " in q else q) + " sourcelang:english", "mode": "artlist", "format": "json", "maxrecords": 15, "timespan": "14d", "sort": "datedesc"}))
        for a in j.get("articles", []):
            if a["title"] in seen: continue
            seen.add(a["title"])
            out.append({"d": f"{a['seendate'][:4]}-{a['seendate'][4:6]}-{a['seendate'][6:8]}", "p": a.get("domain", ""), "title": a["title"], "u": a.get("url", ""), "via": "GDELT"})
        break
    except Exception as e:
        notes.append(f"gdelt: {type(e).__name__}"); time.sleep(6)
out.sort(key=lambda a: a["d"], reverse=True)
print(json.dumps({"query": q, "quotes": quotes, "articles": out[:24], "seconds": round(time.time() - t0, 1), "notes": notes}))
