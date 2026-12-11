#!/usr/bin/env python3
"""Fetch attention (Wikipedia pageviews, summed over the article and its redirects so renames keep history)
and monthly prices for any tickers. Usage: python3 -I replayfetch.py "<trend or article>" TICKER [TICKER...] [--article "Exact title"]"""
import json, sys, time, datetime as dt, urllib.request, urllib.parse
UA = {"User-Agent": "Mozilla/5.0 (TrendToTicker class demo)"}
args = sys.argv[1:]; art = None
if "--article" in args: i = args.index("--article"); art = args[i + 1]; del args[i:i + 2]
q, tickers = args[0], [t.upper() for t in args[1:7]]
def get(u, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25) as r: return json.loads(r.read().decode())
        except Exception as e:
            err = e; time.sleep(3 * (k + 1))
    raise err
W = "https://en.wikipedia.org/w/api.php?"
notes = []
cands = [x["title"] for x in get(W + urllib.parse.urlencode({"action": "query", "list": "search", "srsearch": q, "srlimit": 5, "format": "json"}))["query"]["search"]]
title = art or (cands[0] if cands else q)
j = get(W + urllib.parse.urlencode({"action": "query", "titles": title, "redirects": 1, "prop": "redirects", "rdlimit": 50, "rdnamespace": 0, "format": "json"}))
page = next(iter(j["query"]["pages"].values()))
title = page.get("title", title)
titles = [title] + [r["title"] for r in page.get("redirects", [])][:30]
end = (dt.date.today().replace(day=1) - dt.timedelta(days=1)).strftime("%Y%m%d")
pv = {}; used = []
for t in titles:
    try:
        items = get(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{urllib.parse.quote(t.replace(' ', '_'), safe='')}/monthly/2015070100/{end}00", tries=2)["items"]
        tot = sum(i["views"] for i in items)
        if tot < 200 and t != title: continue
        used.append([t, tot])
        for i in items: pv[i["timestamp"][:6]] = pv.get(i["timestamp"][:6], 0) + i["views"]
    except Exception as e:
        if t == title: notes.append(f"pageviews {t}: {type(e).__name__}")
    time.sleep(0.15)
cur = dt.date.today().strftime("%Y%m"); px = {}; names = {}
for t in ["SPY"] + tickers:
    try:
        r = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(t)}?period1=1435708800&period2={int(time.time())}&interval=1mo&events=div,split")["chart"]["result"][0]
        ac = r["indicators"]["adjclose"][0]["adjclose"]
        px[t] = ",".join(f"{dt.datetime.fromtimestamp(ts, dt.UTC).strftime('%Y%m')}:{v:.2f}" for ts, v in zip(r["timestamp"], ac) if v is not None and dt.datetime.fromtimestamp(ts, dt.UTC).strftime('%Y%m') < cur)
        names[t] = r["meta"].get("longName") or r["meta"].get("shortName") or t
    except Exception as e: notes.append(f"price {t}: not found")
print(json.dumps({"query": q, "article": title, "candidates": cands, "titlesUsed": used, "pv": ",".join(f"{k}:{v}" for k, v in sorted(pv.items())), "px": px, "names": names, "notes": notes}))
