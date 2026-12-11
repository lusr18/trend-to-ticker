# Trend-to-Ticker kit
Artifact slug: 6650b97e-caa0-44d3-9da9-2dec8fce59f3 (https://claude.ai/artifact/Ddnu255rinyYtdJNfQkNs4)
Files: head.html, body.html, app.js (page), data.js + snap.js (generated data), refresh.py, trendfetch.py, build.sh.
Cloud environment must allow query1.finance.yahoo.com, wikimedia.org, api.gdeltproject.org.

## Owner requests arrive as artifact comments sent to Claude
REFRESH DATA:
1. db_write meta/refresh {status:'running', stage:'Fetching prices and news', pct:20, at:<ms>} (merge).
2. Copy kit to a scratch dir; `python3 -I refresh.py <dir>`; `sh build.sh`.
   Wikimedia rate-limits cloud IPs: refresh.py keeps old pageviews (monthly data). The device browser can fetch them if linked.
3. db merge meta/refresh stage 'Publishing', pct 80. publish_files index.html to the slug (base_version from get_artifact).
4. db merge meta/refresh {status:'done', pct:100, doneAt:<ms>, version:<new version>}; copy changed files back here.

TREND FETCH <id>: "<query>":
1. db merge trends/<id> {status:'running', stage:'Searching news', pct:25}.
2. `python3 -I trendfetch.py "<core phrase>" "<brand 1>" "<brand 2>"` (about 35 s).
3. Keep relevant articles only (GDELT is noisy), write trends/<id> merge {status:'done', pct:100, doneAt, summary, tickers:[{t,tone}], articles:[{d,p,title,u}]}.
4. On failure: {status:'error', error:'...'}. Update meta/stats avgFetchSec if useful.

REPLAY FETCH <id>: trend "<q>", tickers ..., <a> to <b>:
1. db merge replays/<id> {status:'running', stage:'Finding the Wikipedia article', pct:20}.
2. `python3 -I replayfetch.py "<q>" T1 T2 ... [--article "Exact title"]` (about 15 s). Check the article picked is right (candidates list); rerun with --article if not. Drop odd redirect titles.
3. db merge replays/<id> {status:'done', pct:100, doneAt, article, titlesUsed, pv, px (drop SPY; trim to 2021+ if large), names, missing:[tickers not found]}.

ADD TICKER <T>:
1. db merge meta/refresh {status:'running', stage:'Adding <T>', pct:20}.
2. Add {"t":"<T>"} to watch.json "manual" (kit copy in project files too), then run the REFRESH DATA steps (refresh.py also re-picks the auto "From the news" tickers).
Auto-discovery: refresh.py counts relatedTickers across fetched news + Yahoo trending (counts double), keeps US equities with a Wikipedia article (14+ months of views), top auto_n (watch.json).
