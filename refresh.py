#!/usr/bin/env python3
"""Refresh Trend-to-Ticker data: prices + news from Yahoo, pageviews from Wikimedia (kept if blocked).
Writes data.js (PV_RAW, PX_RAW) and snap.js (SNAP, LAST, NEWS). Usage: python3 -I refresh.py <dir>"""
import json, sys, time, datetime as dt, urllib.request, urllib.parse, re, os
D = sys.argv[1]
UA = {"User-Agent": "Mozilla/5.0 (TrendToTicker class demo)"}
ART = {"H&M":"H&M","Crocs":"Crocs","Abercrombie & Fitch":"Abercrombie_&_Fitch","Duolingo":"Duolingo","GameStop":"GameStop",
       "Nvidia":"Nvidia","On (company)":"On_(company)","Ralph Lauren":"Ralph_Lauren_Corporation","Old money":"Old_money",
 "Nike":"Nike,_Inc.","Birkenstock":"Birkenstock","Mattel":"Mattel","Barbie (film)":"Barbie_(film)","Semaglutide":"Semaglutide","Novo Nordisk":"Novo_Nordisk",
 "Eli Lilly":"Eli_Lilly_and_Company","Peloton":"Peloton_Interactive","Roblox":"Roblox","Chipotle":"Chipotle_Mexican_Grill","Starbucks":"Starbucks","Costco":"Costco",
 "Ulta Beauty":"Ulta_Beauty","Urban Outfitters":"Urban_Outfitters","American Eagle":"American_Eagle_Outfitters","Sydney Sweeney":"Sydney_Sweeney","Taylor Swift":"Taylor_Swift",
 "Pickleball":"Pickleball","Quiet luxury":"Quiet_luxury","Athleisure":"Athleisure","Netflix":"Netflix","Tesla":"Tesla,_Inc.","Spotify":"Spotify","Labubu":"Labubu"}
TK = ["SPY","HNNMY","CROX","ANF","DUOL","GME","NVDA","ONON","RL","LULU","NKE","DECK","BIRK","ELF","CELH","CAVA","MAT","NVO","LLY","PTON","RBLX","CMG","SBUX","COST","ULTA","URBN","AEO","NFLX","TSLA","SPOT"]
def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25) as r:
                return json.loads(r.read().decode())
        except Exception as e:
            err = e; time.sleep(4 * (i + 1))
    raise err
src = open(os.path.join(D, "data.js")).read()
def old(name):
    m = re.search(r"const %s=(\{.*?\n\});" % name, src, re.S)
    return json.loads(m.group(1))
PV, PX = old("PV_RAW"), old("PX_RAW")
today = dt.date.today()
cur = today.strftime("%Y%m")
notes = []
# prices: complete months only
px_ok = 0
for t in TK:
    try:
        j = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{t}?period1=1435708800&period2={int(time.time())}&interval=1mo&events=div,split")
        r = j["chart"]["result"][0]; ac = r["indicators"]["adjclose"][0]["adjclose"]
        pts = []
        for ts, v in zip(r["timestamp"], ac):
            m = dt.datetime.fromtimestamp(ts, dt.UTC).strftime("%Y%m")
            if v is not None and m < cur: pts.append(f"{m}:{v:.2f}")
        PX[t] = ",".join(pts); px_ok += 1
    except Exception as e: notes.append(f"monthly {t}: {e}")
LAST = {}
for t in TK:
    j = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{t}?range=1mo&interval=1d")
    r = j["chart"]["result"][0]; c = [x for x in r["indicators"]["quote"][0]["close"]]
    ts = r["timestamp"]; idx = [i for i, x in enumerate(c) if x is not None]
    last, first = idx[-1], idx[0]
    LAST[t] = {"last": round(c[last], 2), "m1": round((c[last] / c[first] - 1) * 100, 1),
               "date": dt.datetime.fromtimestamp(ts[last], dt.UTC).strftime("%Y-%m-%d")}
# pageviews (monthly; Wikimedia often rate-limits shared cloud IPs, so keep old data if blocked)
endm = (today.replace(day=1) - dt.timedelta(days=1)).strftime("%Y%m%d")
pv_ok = 0
for b, a in ART.items():
    try:
        j = get(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{urllib.parse.quote(a, safe='')}/monthly/2015070100/{endm}00", tries=2)
        PV[b] = ",".join(f"{i['timestamp'][:6]}:{i['views']}" for i in j["items"]); pv_ok += 1
        time.sleep(1.0)
    except Exception as e:
        notes.append(f"pageviews {b}: kept previous ({type(e).__name__})"); time.sleep(5)
# news
NEWS, seen = [], set()
for t in TK[1:]:
    try:
        j = get(f"https://query1.finance.yahoo.com/v1/finance/search?q={t}&newsCount=4&quotesCount=0")
        for n in j.get("news", [])[:3]:
            if n["title"] in seen: continue
            seen.add(n["title"])
            NEWS.append([t, dt.datetime.fromtimestamp(n["providerPublishTime"], dt.UTC).strftime("%Y-%m-%d"), n.get("publisher", ""), n["title"], n.get("link", ""), [x for x in n.get("relatedTickers", []) if re.fullmatch(r"[A-Z]{1,5}", x)][:6]])
    except Exception as e: notes.append(f"news {t}: {e}")
# ---- dynamic watchlist: manual adds (watch.json) + auto-discovered tickers from the news
W = json.load(open(os.path.join(D, "watch.json")))
STARTER = set(TK)
def wiki_pv(name):
    import urllib.parse as up
    clean = re.sub(r"[,.]? (Inc|Corp|Corporation|Holdings?|Ltd|plc|PBC|Co|Company|Group|S\.A|N\.V|A/S|Technologies|Brands)\.?$", "", name, flags=re.I)
    r = get("https://en.wikipedia.org/w/api.php?" + up.urlencode({"action": "query", "list": "search", "srsearch": clean + " company", "srlimit": 1, "format": "json"}))["query"]["search"]
    if not r: return None, None
    title = r[0]["title"]
    pg = next(iter(get("https://en.wikipedia.org/w/api.php?" + up.urlencode({"action": "query", "titles": title, "redirects": 1, "prop": "redirects", "rdlimit": 20, "rdnamespace": 0, "format": "json"}))["query"]["pages"].values()))
    title = pg.get("title", title); tot = {}
    for t in [title] + [x["title"] for x in pg.get("redirects", [])][:4]:
        try:
            items = get(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{up.quote(t.replace(' ', '_'), safe='')}/monthly/2015070100/{endm}00", tries=1)["items"]
            for i in items: tot[i["timestamp"][:6]] = tot.get(i["timestamp"][:6], 0) + i["views"]
        except Exception: pass
        time.sleep(0.4)
    return title, tot
def add_ticker(t):
    j = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{t}?period1=1435708800&period2={int(time.time())}&interval=1mo&events=div,split")
    r = j["chart"]["result"][0]; meta = r["meta"]
    if meta.get("instrumentType") != "EQUITY": return None
    name = meta.get("longName") or meta.get("shortName") or t
    title, tot = wiki_pv(name)
    if not tot or len(tot) < 14: return None
    ac = r["indicators"]["adjclose"][0]["adjclose"]
    PX[t] = ",".join(f"{dt.datetime.fromtimestamp(ts, dt.UTC).strftime('%Y%m')}:{v:.2f}" for ts, v in zip(r["timestamp"], ac) if v is not None and dt.datetime.fromtimestamp(ts, dt.UTC).strftime('%Y%m') < cur)
    key = title if title not in PV or title in ART else title + " (" + t + ")"
    PV[key] = ",".join(f"{k}:{v}" for k, v in sorted(tot.items()) if k <= endm[:6])
    d = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{t}?range=1mo&interval=1d")["chart"]["result"][0]
    c = d["indicators"]["quote"][0]["close"]; idx = [i for i, x in enumerate(c) if x is not None]
    LAST[t] = {"last": round(c[idx[-1]], 2), "m1": round((c[idx[-1]] / c[idx[0]] - 1) * 100, 1), "date": dt.datetime.fromtimestamp(d["timestamp"][idx[-1]], dt.UTC).strftime("%Y-%m-%d")}
    try:
        for n in get(f"https://query1.finance.yahoo.com/v1/finance/search?q={t}&newsCount=3&quotesCount=0").get("news", [])[:3]:
            if n["title"] not in seen:
                seen.add(n["title"]); NEWS.append([t, dt.datetime.fromtimestamp(n["providerPublishTime"], dt.UTC).strftime("%Y-%m-%d"), n.get("publisher", ""), n["title"], n.get("link", ""), [x for x in n.get("relatedTickers", []) if re.fullmatch(r"[A-Z]{1,5}", x)][:6]])
    except Exception: pass
    return {"t": t, "n": re.sub(r",? (Inc|Corp|Corporation|Ltd|plc|PBC)\.?$", "", name), "b": key}
WATCH = {"manual": [], "auto": []}
for m in W.get("manual", []):
    t = m if isinstance(m, str) else m["t"]
    if t in STARTER: continue
    try:
        x = add_ticker(t)
        if x: WATCH["manual"].append(x)
        else: notes.append(f"manual {t}: no Wikipedia history or not a stock")
    except Exception as e: notes.append(f"manual {t}: {type(e).__name__}")
from collections import Counter
cnt = Counter(); ex = {}
for n in NEWS:
    for x in (n[5] if len(n) > 5 else []):
        cnt[x] += 1; ex.setdefault(x, n[3])
trend = []
try: trend = [q["symbol"] for q in get("https://query1.finance.yahoo.com/v1/finance/trending/US?count=25")["finance"]["result"][0]["quotes"] if re.fullmatch(r"[A-Z]{1,5}", q["symbol"])]
except Exception as e: notes.append(f"trending: {e}")
for x in trend: cnt[x] += 2
have = STARTER | {m["t"] for m in WATCH["manual"]} | {"SPY", "QQQ", "DIA", "IWM", "VOO", "USO", "GLD"}
for t, c in cnt.most_common(40):
    if len(WATCH["auto"]) >= W.get("auto_n", 8): break
    if t in have: continue
    try:
        x = add_ticker(t)
    except Exception as e:
        notes.append(f"auto {t}: {type(e).__name__}"); continue
    if not x: continue
    heads = cnt[t] - (2 if t in trend else 0)
    x["why"] = (f"In {heads} recent headline{'s' if heads != 1 else ''}" if heads else "") + (" and " if heads and t in trend else "") + ("trending on Yahoo Finance" if t in trend else "")
    x["ex"] = ex.get(t, "")
    WATCH["auto"].append(x)
pvm = max(k.split(":")[0] for k in PV["H&M"].split(","))
SNAP = {"asOf": LAST["SPY"]["date"], "pvMonth": pvm, "refreshed": dt.datetime.now(dt.UTC).strftime("%Y-%m-%dT%H:%MZ"),
        "newsFrom": min(n[1] for n in NEWS) if NEWS else "", "newsTo": max(n[1] for n in NEWS) if NEWS else ""}
dump = lambda o: json.dumps(o, ensure_ascii=False, indent=0).replace("<", "\\u003c")
open(os.path.join(D, "data.js"), "w").write("const PV_RAW=" + dump(PV) + ";\nconst PX_RAW=" + dump(PX) + ";\n")
open(os.path.join(D, "snap.js"), "w").write("const SNAP=" + dump(SNAP) + ";\nconst LAST=" + dump(LAST) + ";\nconst NEWS=" + dump(NEWS) + ";\nconst WATCH=" + dump(WATCH) + ";\n")
print(json.dumps({"watch": {"manual": [m["t"] for m in WATCH["manual"]], "auto": [(a["t"], a["why"]) for a in WATCH["auto"]]}, "snap": SNAP, "prices_monthly_ok": px_ok, "pageviews_ok": pv_ok, "news": len(NEWS), "notes": notes}))
