const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parse=s=>Object.fromEntries(s.split(',').map(p=>{const [k,v]=p.split(':');return [k,+v]}));
const PV={},PX={};
for(const k in PV_RAW)PV[k]=parse(PV_RAW[k]);
for(const k in PX_RAW)PX[k]=parse(PX_RAW[k]);
const U=[
["H&M","HNNMY","H&M","late Jan 2027"],["Crocs","CROX","Crocs","early Feb 2027"],["Abercrombie & Fitch","ANF","Abercrombie & Fitch","early Mar 2027"],
["Ralph Lauren","RL","Ralph Lauren","early Feb 2027"],["On (company)","ONON","On Holding","early Mar 2027"],["Duolingo","DUOL","Duolingo","late Feb 2027"],
["GameStop","GME","GameStop","late Mar 2027"],["Nvidia","NVDA","Nvidia","late Feb 2027"],["Nike","NKE","Nike","mid Dec 2026"],["Birkenstock","BIRK","Birkenstock","mid Dec 2026"],
["Mattel","MAT","Mattel","early Feb 2027"],["Eli Lilly","LLY","Eli Lilly","early Feb 2027"],
["Peloton","PTON","Peloton","early Feb 2027"],["Roblox","RBLX","Roblox","early Feb 2027"],["Chipotle","CMG","Chipotle","early Feb 2027"],
["Starbucks","SBUX","Starbucks","late Jan 2027"],["Costco","COST","Costco","mid Dec 2026"],["Ulta Beauty","ULTA","Ulta Beauty","early Mar 2027"],
["Urban Outfitters","URBN","Urban Outfitters","late Feb 2027"],["American Eagle","AEO","American Eagle","early Mar 2027"],["Netflix","NFLX","Netflix","mid Jan 2027"],
["Tesla","TSLA","Tesla","late Jan 2027"],["Spotify","SPOT","Spotify","early Feb 2027"]
].filter(([b,t])=>PV[b]&&PX[t]&&LAST[t]).map(([b,t,n,earn])=>({b,t,n,earn,src:'starter'}));
(WATCH.manual||[]).forEach(w=>{if(PV[w.b]&&PX[w.t]&&LAST[w.t]&&!U.some(u=>u.t===w.t))U.push({b:w.b,t:w.t,n:w.n,earn:'date not loaded',src:'added'})});
(WATCH.auto||[]).forEach(w=>{if(PV[w.b]&&PX[w.t]&&LAST[w.t]&&!U.some(u=>u.t===w.t))U.push({b:w.b,t:w.t,n:w.n,earn:'date not loaded',src:'auto',why:w.why,ex:w.ex})});
const NAMES={SPY:'S&P 500',NVO:'Novo Nordisk',LULU:'Lululemon',DECK:'Deckers (Hoka, Ugg)',ELF:'e.l.f. Beauty',CELH:'Celsius',CAVA:'Cava'};U.forEach(u=>NAMES[u.t]=u.n);
const ALIAS={HNNMY:/\bH&M\b|HNNMY|Hennes/i,CROX:/crocs|CROX|heydude/i,ANF:/abercrombie|\bANF\b|hollister/i,DUOL:/duolingo|DUOL/i,GME:/gamestop|\bGME\b/i,NVDA:/nvidia|NVDA/i,ONON:/\bOn Holding\b|ONON|\bOn Running\b/i,RL:/ralph lauren|\bRL\b/i,NKE:/\bnike\b|\bNKE\b/i,BIRK:/birkenstock|BIRK/i,MAT:/mattel|barbie|\bMAT\b/i,NVO:/novo nordisk|\bNVO\b|wegovy|ozempic/i,LLY:/eli lilly|\blilly\b|\bLLY\b|zepbound|mounjaro/i,PTON:/peloton|PTON/i,RBLX:/roblox|RBLX/i,CMG:/chipotle|\bCMG\b/i,SBUX:/starbucks|SBUX/i,COST:/costco|\bCOST\b/i,ULTA:/\bulta\b/i,URBN:/urban outfitters|URBN|anthropologie|free people/i,AEO:/american eagle|\bAEO\b|aerie/i,NFLX:/netflix|NFLX/i,TSLA:/tesla|TSLA/i,SPOT:/spotify|\bSPOT\b/i,LULU:/lululemon|LULU/i,DECK:/deckers|hoka|\bugg\b/i,ELF:/e\.l\.f|\bELF\b/i,CELH:/celsius/i,CAVA:/\bcava\b/i};
const pct=(x,d=1)=>(x>0?'+':x<0?'−':'')+Math.abs(x*100).toFixed(d)+'%';
const money=x=>x>=100?x.toFixed(0):x.toFixed(2);
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):NaN};
const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
const MS=Object.keys(PX.SPY);
const BASE3=MS[MS.length-4];
const mAdd=(m,n)=>MS[MS.indexOf(m)+n];
const mName=m=>new Date(+m.slice(0,4),+m.slice(4)-1,1).toLocaleString('en-US',{month:'short',year:'numeric'});
const mShort=m=>new Date(+m.slice(0,4),+m.slice(4)-1,1).toLocaleString('en-US',{month:'short'})+" '"+m.slice(2,4);
const fk=v=>v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e3?Math.round(v/1e3)+'k':String(Math.round(v));
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
function attn(b,m){const ks=Object.keys(PV[b]);const i=ks.indexOf(m);if(i<12)return null;return PV[b][m]/med(ks.slice(i-12,i).map(k=>PV[b][k]))}
function countUp(root){if(REDUCED)return;root.querySelectorAll('[data-cu]').forEach(el=>{const tgt=el.textContent,m=tgt.match(/^([+−]?)(\d+(?:\.\d+)?)(.*)$/);if(!m)return;const v=+m[2],dec=(m[2].split('.')[1]||'').length,t0=performance.now();
const step=t=>{const k=Math.min(1,(t-t0)/700),e=1-(1-k)**3;el.textContent=m[1]+(v*e).toFixed(dec)+m[3];if(k<1)requestAnimationFrame(step);else el.textContent=tgt};requestAnimationFrame(step)})}

// TAPE
$('tape').innerHTML=(()=>{const items=Object.keys(LAST).map(t=>`<span><b>${esc(t)}</b>${esc(money(LAST[t].last))} <span class="${LAST[t].m1>=0?'u':'d'}">${LAST[t].m1>=0?'▲':'▼'} ${Math.abs(LAST[t].m1).toFixed(1)}%</span></span>`).join('');return items+items})();

// HEADLINES DATA
function ruleTag(h){const s=h.title.toLowerCase();let v=0;
const neg=[/downgrad/,/cuts? .*to sell/,/plunge/,/\bdips?\b/,/probe/,/\brisks?\b/,/\bloss\b/,/offering/,/files to sell/,/insider sold/,/breaking point/,/pressure/,/down \d+(\.\d+)?%/,/discards/,/cuts outlook/,/soft demand/,/slump/,/falls?\b/,/lawsuit/,/recall/,/52-week low/];
const pos=[/better buy/,/\bbeats?\b/,/upgrad/,/milestone/,/cheap/,/up \d+%/,/\bwins?\b/,/rebound/,/best stocks/,/growth stocks?/,/forecast to grow/,/lifts? .*outlook/,/raises/,/record/,/surge/,/soar/];
neg.forEach(r=>{if(r.test(s))v-=.5});pos.forEach(r=>{if(r.test(s))v+=.4});
const cat=/earnings|q\d|outlook|guidance/.test(s)?'Earnings':/downgrad|upgrad|to sell|price target/.test(s)?'Analyst':/insider/.test(s)?'Insider':/offering|sell \d+ million|files to sell/.test(s)?'Capital raise':/probe|lawsuit|ban\b/.test(s)?'Legal or regulatory':/market forecast|market .*grow/.test(s)?'Industry':'Commentary';
return {sent:Math.max(-1,Math.min(1,v)),cat}}
const tickersIn=title=>{const hit=Object.keys(ALIAS).filter(t=>ALIAS[t].test(title));return hit.length?hit:['Sector']};
const HL=NEWS.map(([t,d,p,title,u,rel])=>{const h={t,d,p,title,u,src:'rule'};Object.assign(h,ruleTag(h));const a=tickersIn(title).filter(x=>x!=='Sector');h.tickers=a.length?a:(rel&&rel.length?rel.slice(0,3):['Sector']);return h});
const sentFor=t=>{const a=HL.filter(h=>h.tickers.includes(t));return a.length?mean(a.map(h=>h.sent)):0};

// METRICS
function metrics(u){const t=u.t,L=LAST[t],a=attn(u.b,SNAP.pvMonth)||1;
const base=PX[t][BASE3]||Object.values(PX[t])[0]||L.last,r3=L.last/base-1,s3=LAST.SPY.last/PX.SPY[BASE3]-1,ex=r3-s3;
const ks=Object.keys(PX[t]).slice(-13);const rets=ks.slice(1).map((k,i)=>PX[t][k]/PX[t][ks[i]]-1);const mu=mean(rets);
const vol=Math.sqrt(mean(rets.map(r=>(r-mu)**2)));const sent=sentFor(t);
let side=0,label='Neutral watch';
if(a>=1.5){if(sent<=-0.2){side=-1;label='Short bias: spike on bad news'}else if(ex<=0.05){side=1;label='Long: crowd early'}else{side=1;label='Long: crowd and price agree'}}
else if(a<1&&sent<=-0.4&&ex<=0){side=-1;label='Short bias: fading on bad news'}
else if(a<0.8){if(ex<0){side=-1;label='Short bias: attention fading'}else{side=0;label='Watch: price ahead of attention'}}
const risk=Math.min(.25,Math.max(.06,1.5*vol)),e=L.last,dir=side||1;
const stop=e*(1-dir*risk),target=e*(1+dir*2*risk);
const tone=sent>0.15?'positive':sent<-0.15?'negative':'mixed';
const thesis=`Attention is ${a.toFixed(2)}× its usual month and the stock is ${pct(ex)} against the S&P over 3 months. Headline tone is ${tone}.`;
const inval=side>0?`Close below ${money(stop)}, or pageviews drop back under their median before the ${u.earn} report.`:side<0?`Close above ${money(stop)}, or an upside surprise at the ${u.earn} report.`:`Act only if attention moves above 1.5× or below 0.8× its median.`;
const score=Math.abs(Math.log(a))+Math.abs(ex)+Math.abs(sent)*.5+(side?0.5:0);
return {...u,a,r3,ex,vol,sent,side,label,risk,entry:e,stop,target,thesis,inval,score,m1:L.m1/100}}
let M=[];const recompute=()=>{M=U.map(metrics).sort((x,y)=>y.score-x.score)};recompute();

// CLAUDE
const CL=window.claude;
const use=n=>CL&&typeof CL.use==='function'?CL.use(n).catch(()=>null):Promise.resolve(null);
const TIMES_KEY='t2t-times';
const times=()=>{try{return JSON.parse(localStorage.getItem(TIMES_KEY)||'{}')}catch(e){return {}}};
const typical=(kind,dflt)=>{const a=times()[kind];return a&&a.length?mean(a):dflt};
const noteTime=(kind,sec)=>{try{const t=times();t[kind]=[...(t[kind]||[]),sec].slice(-6);localStorage.setItem(TIMES_KEY,JSON.stringify(t))}catch(e){}};
function progress(el,frac){el.hidden=false;el.classList.toggle('ind',frac==null);el.firstElementChild.style.width=frac==null?'':Math.round(Math.min(1,frac)*100)+'%'}
// streaming call with a real progress bar: chars received vs expected size, and time vs typical
async function askJSON(prompt,{kind='memo',expect=900,bar=null,note=null,dflt=15}={}){const s=await use('sample');if(!s)throw new Error('Claude is not available in this view. Open the page on claude.ai while signed in.');
const t0=performance.now(),typ=typical(kind,dflt);let got=0;
const tick=()=>{const el=(performance.now()-t0)/1000;const f=Math.max(got/expect,Math.min(.9,el/typ*.85));if(bar)progress(bar,Math.min(.97,f));if(note)note.textContent=got>0?`Claude is writing… ${Math.round(Math.min(.97,f)*100)}%`:`Claude is thinking… usually about ${Math.round(typ)} s (${Math.round(el)} s so far)`};
const iv=setInterval(tick,250);tick();
try{const r=await s(prompt,{modelTier:'default',onText:({text})=>{if(text&&!/^Thinking/.test(text))got=text.length}});
const txt=r.text||'';const a=txt.indexOf(txt.match(/[\[{]/)?txt.match(/[\[{]/)[0]:'{'),b=Math.max(txt.lastIndexOf('}'),txt.lastIndexOf(']'));
const v=JSON.parse(txt.slice(a,b+1));noteTime(kind,(performance.now()-t0)/1000);if(bar)progress(bar,1);return v}
catch(e){if(bar)bar.hidden=true;if(e&&e.code==='not_granted')throw new Error('Claude access was not allowed for this page.');if(e&&e.code==='rate_limited')throw new Error('Claude is busy for your account right now. Try again in a minute.');if(e instanceof SyntaxError)throw new Error('Claude answered in an unexpected format. Try again.');throw new Error((e&&e.message)||'Claude could not answer.')}
finally{clearInterval(iv);if(bar)setTimeout(()=>{bar.hidden=true},900)}}
const dataLine=m=>`${m.n} (${m.t}): attention ${m.a.toFixed(2)}x its trailing 12-month median (${mName(SNAP.pvMonth)}), 3-month return ${pct(m.r3)} vs S&P ${pct(m.r3-m.ex)}, 1-month ${pct(m.m1)}, last close ${m.entry} on ${SNAP.asOf}, next report est. ${m.earn}, headline tone ${m.sent.toFixed(2)}`;

// RADAR
let rF='all',rQ='',rS='all',firstQuad=true;let PINS=new Set();
const PK='t2t-pins-v1';try{PINS=new Set(JSON.parse(localStorage.getItem(PK)||'[]'))}catch(e){}
const srcOf=m=>PINS.has(m.t)?'pinned':m.src;
const visible=()=>M.filter(m=>(rF==='all'||String(m.side)===rF)&&(rS==='all'||(rS==='pinned'?PINS.has(m.t):m.src===rS))&&(!rQ||(m.t+' '+m.n).toLowerCase().includes(rQ)));
function drawQuad(){const s=$('quad');const W=s.clientWidth,H=s.clientHeight;if(!W)return;const ml=W<520?36:48,mr=18,mt=18,mb=44;
const as=M.map(m=>m.a);let lo=Math.min(0.4,Math.min(...as)*.8),hi=Math.max(3,Math.max(...as)*1.3);
const Y=Math.max(.3,Math.max(...M.map(m=>Math.abs(m.ex)))*1.15);
const xs=v=>ml+(Math.log(v)-Math.log(lo))/(Math.log(hi)-Math.log(lo))*(W-ml-mr),ys=v=>mt+(Y-v)/(2*Y)*(H-mt-mb);
const x1=xs(1),y0=ys(0);let g='';
g+=`<rect x="${x1}" y="${y0}" width="${W-mr-x1}" height="${H-mb-y0}" fill="var(--emt)"/><rect x="${ml}" y="${y0}" width="${x1-ml}" height="${H-mb-y0}" fill="var(--pk)" opacity=".45"/>`;
g+=`<line x1="${x1}" x2="${x1}" y1="${mt}" y2="${H-mb}" stroke="var(--ink)" stroke-width="1.5"/><line x1="${ml}" x2="${W-mr}" y1="${y0}" y2="${y0}" stroke="var(--ink)" stroke-width="1.5"/>`;
[.25,.5,1,2,4,8,16,32].filter(v=>v>=lo&&v<=hi&&(W>=520||[.5,1,2,8].includes(v))).forEach(v=>{g+=`<text x="${xs(v)}" y="${H-mb+20}" text-anchor="middle">${v}×</text>`});
const st=Y>.6?.2:.1;for(let v=-Math.floor(Y/st)*st;v<=Y+1e-9;v+=st){const yy=ys(v);g+=`<line x1="${ml}" x2="${W-mr}" y1="${yy}" y2="${yy}" stroke="var(--rule)" stroke-dasharray="2 4"/><text x="${ml-6}" y="${yy+4}" text-anchor="end">${Math.round(v*100)}%</text>`}
g+=`<text x="${W-mr-6}" y="${H-mb-10}" text-anchor="end" font-weight="700">Crowd early</text><text x="${W-mr-6}" y="${mt+16}" text-anchor="end">Crowd and market agree</text><text x="${ml+8}" y="${mt+16}">Market ahead of crowd</text><text x="${ml+8}" y="${H-mb-10}">Fading</text>`;
g+=`<text x="${(ml+W-mr)/2}" y="${H-6}" text-anchor="middle" fill="var(--mut)">Attention vs usual month (log scale) →</text>`;
const vis=new Set(visible().map(m=>m.t)),placed=[];
M.forEach((m,i)=>{const cx=xs(m.a),cy=ys(Math.max(-Y,Math.min(Y,m.ex)));const c=m.side>0?'var(--em)':m.side<0?'var(--pkk)':'var(--mut)';const on=vis.has(m.t);
const right=cx<W-90;const lab=on&&(m.side!==0||i<10||PINS.has(m.t)||m.src!=='starter')&&!placed.some(p=>Math.abs(p[0]-cx)<46&&Math.abs(p[1]-cy)<15);if(lab)placed.push([cx,cy]);
g+=`<g data-t="${esc(m.t)}" style="cursor:pointer;opacity:${on?1:.18}"><circle class="${firstQuad?'pop':''}" style="animation-delay:${firstQuad?i*40:0}ms" cx="${cx}" cy="${cy}" r="${m.side?9:7}" fill="${c}" stroke="var(--card)" stroke-width="2"/>${PINS.has(m.t)?`<circle cx="${cx}" cy="${cy}" r="13" fill="none" stroke="var(--ink)" stroke-width="2"/>`:''}<circle cx="${cx}" cy="${cy}" r="16" fill="transparent"/>${lab?`<text x="${cx+(right?12:-12)}" y="${cy+4}" text-anchor="${right?'start':'end'}" font-weight="700">${esc(m.t)}</text>`:''}</g>`});
s.innerHTML=g;firstQuad=false}
const roQ=new ResizeObserver(()=>drawQuad());roQ.observe($('quad'));
function showTip(tip,fig,x,y,html){tip.innerHTML=html;tip.hidden=false;const fw=fig.clientWidth,tw=tip.offsetWidth,th=tip.offsetHeight;tip.style.left=Math.max(4,Math.min(fw-tw-4,x+14))+'px';tip.style.top=Math.max(4,y-th-10)+'px'}
$('quad').addEventListener('pointermove',e=>{const g=e.target.closest('g[data-t]');const tip=$('qtip');if(!g){tip.hidden=true;return}const m=M.find(x=>x.t===g.dataset.t);const r=$('quadFig').getBoundingClientRect();
showTip(tip,$('quadFig'),e.clientX-r.left,e.clientY-r.top,`<b>${esc(m.n)} · ${esc(m.t)}</b>${esc(m.label)}<br>Attention ${m.a.toFixed(2)}×, ${esc(pct(m.ex))} vs S&amp;P (3 mo)<br>Last ${esc(money(m.entry))}, ${esc(pct(m.m1))} in a month`)});
$('quad').addEventListener('pointerleave',()=>{$('qtip').hidden=true});
$('quad').addEventListener('click',e=>{const g=e.target.closest('g[data-t]');if(!g)return;const el=$('su-'+g.dataset.t);if(el){el.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'nearest'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}});
function renderSetups(){const top=M[0];$('radarTitle').textContent=`${top.n} tops the radar at ${top.a.toFixed(1)}× its usual attention`;
const list=visible();
$('setups').innerHTML=list.length?list.map(m=>{const i=M.indexOf(m);const k=m.side>0?'l':m.side<0?'s':'w';const tg=m.side>0?'tl':m.side<0?'ts':'tw';
const srcTxt=m.src==='auto'?`From the news: ${m.why||'recent headlines'}`:m.src==='added'?'Added to the watchlist':'Starter set';
return `<article class="su ${k}" id="su-${esc(m.t)}"><header><h3>${i+1}. ${esc(m.n)} <span class="muted">${esc(m.t)}</span></h3><span class="tag ${tg}">${esc(m.label)}</span></header>
<div class="srcline"><button class="pin ${PINS.has(m.t)?'on':''}" data-pin="${esc(m.t)}" aria-pressed="${PINS.has(m.t)}">${PINS.has(m.t)?'★ Pinned':'☆ Pin'}</button><span class="muted" ${m.ex?`title="${esc(m.ex)}"`:''}>${esc(srcTxt)}</span></div>
<div class="lv"><div>Attention<b class="num">${m.a.toFixed(2)}×</b></div><div>3 mo vs S&amp;P<b class="num">${pct(m.ex)}</b></div><div>Next report<b>${esc(m.earn.replace(/ 202\d/,''))}</b></div></div>
${m.side?`<div class="lv"><div>Entry<b class="num">${money(m.entry)}</b></div><div>Stop<b class="num">${money(m.stop)}</b></div><div>Target<b class="num">${money(m.target)}</b></div></div>`:''}
<p style="margin:0;font-size:15px">${esc(m.thesis)}</p><p class="muted" style="margin:0"><b>Invalidation:</b> ${esc(m.inval)}</p>
<div class="prog" id="mp-${esc(m.t)}" hidden><i></i></div><div class="ai" id="memo-${esc(m.t)}" hidden></div>
<div class="row"><button class="sm" data-memo="${esc(m.t)}">Claude memo</button>${m.side?`<button class="sm" data-log="${esc(m.t)}">Paper trade</button>`:''}<a class="sm" href="#signals" data-sig="${esc(m.b)}" style="font-size:14px;align-self:center">See signal</a></div></article>`}).join(''):'<p class="muted">No setups match. Clear the filter or search.</p>';
srcCounts();drawQuad()}
renderSetups();
$('rFilter').onclick=e=>{const b=e.target.closest('button');if(!b)return;rF=b.dataset.f;[...$('rFilter').children].forEach(x=>x.classList.toggle('on',x===b));renderSetups()};
$('rSrc').onclick=e=>{const b=e.target.closest('button');if(!b)return;rS=b.dataset.s;[...$('rSrc').children].forEach(x=>x.classList.toggle('on',x===b));renderSetups()};
function srcCounts(){const c={all:M.length,pinned:M.filter(m=>PINS.has(m.t)).length,added:M.filter(m=>m.src==='added').length,auto:M.filter(m=>m.src==='auto').length,starter:M.filter(m=>m.src==='starter').length};[...$('rSrc').children].forEach(b=>{b.querySelector('span').textContent=c[b.dataset.s]})}
function savePins(){try{localStorage.setItem(PK,JSON.stringify([...PINS]))}catch(e){}if(DB&&UID)DB.doc(`data/users/${UID}/prefs`).set({pins:[...PINS]}).catch(()=>{})}
function togglePin(t){if(PINS.has(t))PINS.delete(t);else PINS.add(t);savePins();renderSetups()}
$('addForm').addEventListener('submit',async e=>{e.preventDefault();const t=$('addT').value.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g,'').slice(0,8);if(!t)return;
if(M.some(m=>m.t===t)){PINS.add(t);savePins();renderSetups();$('addNote').textContent=`${t} is pinned to your watchlist.`;$('addT').value='';return}
if(CANSEND!=='available'){$('addNote').textContent=(CANSEND==='no_session'?'Adding new tickers is offline right now.':'Only the page owner can add a ticker that is not loaded yet.')+' You can pin any ticker already on the radar.';return}
const b=$('addGo');b.disabled=true;try{if(DB)await DB.doc('meta/refresh').set({status:'requested',stage:'Adding '+t,pct:5,at:Date.now()});
await askOwnerClaude(b,`ADD TICKER ${t}: add ${t} to the watchlist (fetch its Wikipedia attention, prices and news), update db doc meta/refresh as you go, and republish.`);$('addNote').textContent=`Sent. Claude is adding ${t}; the bar at the top shows progress, then reload the page.`;PINS.add(t);savePins();refreshUI()}
catch(err){$('addNote').textContent=ownerErr(err)}b.disabled=false});
$('rSearch').oninput=e=>{rQ=e.target.value.trim().toLowerCase();renderSetups()};
$('setups').addEventListener('click',async e=>{const b=e.target.closest('button,a');if(!b)return;
if(b.dataset.pin){togglePin(b.dataset.pin);return}
if(b.dataset.log){prefill(M.find(m=>m.t===b.dataset.log))}
if(b.dataset.sig){$('sigPick').value=b.dataset.sig;drawSig()}
if(b.dataset.memo){const m=M.find(x=>x.t===b.dataset.memo),box=$('memo-'+m.t);box.hidden=false;box.className='ai';box.textContent='';b.disabled=true;
const heads=HL.filter(h=>h.tickers.includes(m.t)).map(h=>`- ${h.d} ${h.title} (${h.p})`).join('\n')||'- none';
try{const r=await askJSON(`You are a cautious equity research assistant for a university classroom demo about attention data and swing trading. This is research, not advice. Use the data below; if you add background from general knowledge, keep it short and say it may be outdated. Our rule-based radar says: "${m.label}".\n\nDATA\n${dataLine(m)}\nHeadlines this week:\n${heads}\n\nReturn only JSON: {"thesis": string under 60 words, "bear_case": string under 40 words, "invalidation": string under 30 words, "watch": array of up to 3 short strings}`,{kind:'memo',expect:700,bar:$('mp-'+m.t),note:box,dflt:12});
box.innerHTML=`<p style="margin:0"><b>Thesis.</b> ${esc(r.thesis)}</p><p style="margin:4px 0 0"><b>Bear case.</b> ${esc(r.bear_case)}</p><p style="margin:4px 0 0"><b>Invalidation.</b> ${esc(r.invalidation)}</p>${Array.isArray(r.watch)&&r.watch.length?`<p style="margin:4px 0 0"><b>Watch:</b> ${r.watch.map(esc).join('; ')}</p>`:''}`}
catch(err){box.className='ai err';box.textContent=err.message}b.disabled=false}});

// HEADLINES
$('hlFilter').innerHTML+=[...new Set(HL.flatMap(h=>h.tickers))].sort().map(t=>`<option value="${esc(t)}">${esc(t)}${NAMES[t]?' · '+esc(NAMES[t]):''}</option>`).join('');
function renderHL(){const f=$('hlFilter').value;const sorted=HL.filter(h=>!f||h.tickers.includes(f)).sort((a,b)=>b.d.localeCompare(a.d));
$('hl').innerHTML=sorted.map(h=>{const s=h.sent>0.15?['tl','Positive']:h.sent<-0.15?['ts','Negative']:['tw','Neutral'];
const link=/^https:\/\//.test(h.u||'')?`<a href="${esc(h.u)}" target="_blank" rel="noopener">${esc(h.title)}</a>`:esc(h.title);
return `<article><span class="meta num">${esc(h.d.slice(5))}</span><div>${link}<div class="meta">${esc(h.p)} · ${esc(h.tickers.join(', '))} · ${esc(h.cat)}${h.note?' · '+esc(h.note):''}${h.src==='ai'?' · tagged by Claude':''}</div></div><span class="tag ${s[0]}">${s[1]}</span></article>`}).join('')||'<p class="muted">No headlines for that ticker in this snapshot.</p>'}
renderHL();$('hlFilter').onchange=renderHL;
async function tagWithClaude(items,bar,note){const list=items.map((h,i)=>`${i}. ${h.title}${h.p?' ('+h.p+')':''}`).join('\n');
const r=await askJSON(`Tag each financial headline for a classroom swing-trading demo. Tracked tickers: ${U.map(u=>u.t+' = '+u.n).join(', ')}. You may also name other US tickers if a headline is clearly about them (for example WWW for Wolverine). Use "Sector" if no single company. Sentiment is the likely short-term effect on that stock, from -1 to 1. Catalyst is one of: Earnings, Analyst, Insider, Capital raise, Legal or regulatory, Product, Industry, Macro, Commentary.\n\nHEADLINES\n${list}\n\nReturn only JSON: {"items":[{"i":number,"tickers":[string],"sentiment":number,"catalyst":string,"note":string under 12 words}]}`,{kind:'tag',expect:items.length*120,bar,note,dflt:25});
(r.items||[]).forEach(x=>{const h=items[x.i];if(!h)return;if(Array.isArray(x.tickers)&&x.tickers.length)h.tickers=x.tickers.map(t=>String(t).toUpperCase().slice(0,8));if(typeof x.sentiment==='number')h.sent=Math.max(-1,Math.min(1,x.sentiment));if(x.catalyst)h.cat=String(x.catalyst).slice(0,30);h.note=x.note?String(x.note).slice(0,90):'';h.src='ai'})}
$('tagAI').onclick=async e=>{const b=e.currentTarget;b.disabled=true;
try{await tagWithClaude(HL,$('tagProg'),$('tagNote'));$('tagNote').textContent='Tagged by Claude. The radar now uses these sentiments.';recompute();renderSetups();renderHL()}catch(err){$('tagNote').textContent=err.message}b.disabled=false};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
$('pasteGo').onclick=async e=>{const lines=$('pasteHl').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20);if(!lines.length)return;const b=e.currentTarget;b.disabled=true;
const items=lines.map(title=>{const h={t:'',d:today(),p:'Pasted',title,u:'',src:'rule'};Object.assign(h,ruleTag(h));h.tickers=tickersIn(title);return h});
try{await tagWithClaude(items,$('tagProg'),$('tagNote'));$('tagNote').textContent='Your headlines were tagged by Claude.'}catch(err){$('tagNote').textContent=err.message+' Keyword tags used instead.'}
HL.push(...items);$('pasteHl').value='';recompute();renderSetups();renderHL();b.disabled=false};

// TREND LAB
const PRESETS=["The old money look is all over TikTok and people keep recommending H&M basics","Everyone on my campus switched to On Cloud sneakers this fall","Labubu dolls clipped to every bag","Everyone at the gym is on a GLP-1 and eating less","Ballet flats and Mary Janes are back"];
$('presets').innerHTML=PRESETS.map((p,i)=>`<button type="button" data-p="${i}">${esc(p.split(' ').slice(0,4).join(' '))}…</button>`).join('');
$('presets').onclick=e=>{const b=e.target.closest('button');if(b){$('trendIn').value=PRESETS[+b.dataset.p]}};
const KEY=[[/old money|quiet luxury|preppy|polo|cable.?knit|loafer/i,['RL','HNNMY','ANF']],[/clog|croc|jibbitz|heydude/i,['CROX']],[/running|sneaker|on cloud|hoka|trainer/i,['ONON','NKE','DECK']],[/duolingo|owl|language/i,['DUOL']],[/gamestop|meme stock|collectible|trading card/i,['GME']],[/\bai\b|gpu|chip|nvidia|data cent/i,['NVDA']],[/h&m|fast fashion|basics/i,['HNNMY']],[/abercrombie|hollister|jeans|denim|wedding guest/i,['ANF','AEO']],[/glp|ozempic|wegovy|weight loss|semaglutide/i,['NVO','LLY']],[/barbie|doll|toy|labubu/i,['MAT']],[/birkenstock|sandal|clog/i,['BIRK','CROX']],[/coffee|latte|matcha/i,['SBUX']],[/burrito|bowl|fast casual/i,['CMG','CAVA']],[/makeup|skincare|beauty|sephora/i,['ULTA','ELF']],[/energy drink/i,['CELH']],[/roblox|game/i,['RBLX']],[/peloton|home workout/i,['PTON']],[/yoga|athleisure|leggings/i,['LULU','NKE']],[/bulk|warehouse|costco/i,['COST']],[/streaming|show|series/i,['NFLX','SPOT']]];
const ourLine=t=>{const m=M.find(x=>x.t===t);return m?`Our data: attention ${m.a.toFixed(2)}×, ${pct(m.ex)} vs S&P over 3 months, ${m.label.toLowerCase()}.`:LAST[t]?`Our data: last close ${money(LAST[t].last)}, ${pct(LAST[t].m1/100)} in a month.`:'Not in this snapshot, so no attention or price check yet.'};
function trendCard(x){const m=M.find(y=>y.t===x.ticker);const dir=(x.direction||'watch').toLowerCase();const tg=dir==='long'?'tl':dir==='short'?'ts':'tw';
return `<article class="su ${dir==='long'?'l':dir==='short'?'s':'w'}"><header><h3>${esc(x.brand)} <span class="muted">${esc(x.ticker||'private')}</span></h3><span class="tag ${tg}">${esc(dir)}${x.strength?' · '+esc(x.strength):''}</span></header>
<p style="margin:0;font-size:15px">${esc(x.link||'')}</p>${x.thesis?`<p style="margin:0;font-size:15px"><b>Setup.</b> ${esc(x.thesis)}</p>`:''}
${x.invalidation?`<p class="muted" style="margin:0"><b>Invalidation:</b> ${esc(x.invalidation)}</p>`:''}
<p class="muted" style="margin:0"><b>Next report:</b> ${esc(x.earnings||(m?m.earn+' (est.)':'check investor relations'))}</p>
<p style="margin:0;font-size:14px" class="${LAST[x.ticker]?'':'muted'}">${esc(ourLine(x.ticker))}</p>
${x.ticker&&x.is_public!==false?`<div class="row"><button class="sm" data-tlog="${esc(x.ticker)}" data-dir="${dir==='short'?-1:1}">Paper trade</button></div>`:''}</article>`}
$('trendOut').onclick=e=>{const b=e.target.closest('button[data-tlog]');if(!b)return;const t=b.dataset.tlog,d=+b.dataset.dir;const m=M.find(x=>x.t===t);
if(m)prefill({...m,side:d,stop:m.entry*(1-d*m.risk),target:m.entry*(1+d*2*m.risk)});else prefill({t,side:d,entry:LAST[t]?LAST[t].last:0,thesis:$('trendIn').value.slice(0,180)})};
let liveArts=[];
$('trendGo').onclick=async e=>{const q=$('trendIn').value.trim();if(!q){$('trendIn').focus();return}const b=e.currentTarget;b.disabled=true;$('trendOut').innerHTML='';
const rel=[...liveArts,...HL].filter(h=>q.toLowerCase().split(/\W+/).filter(w=>w.length>3).some(w=>h.title.toLowerCase().includes(w))).slice(0,12).map(h=>`- ${h.d} ${h.title}`).join('\n')||'- none';
try{const r=await askJSON(`A student sees this consumer or social trend: "${q.slice(0,600)}".\nMap it to the companies most likely to gain or lose sales. For each, give the public US-listed ticker (use the US ADR for foreign companies, e.g. HNNMY for H&M) or null if private, the link between the trend and sales, link strength (strong, medium, weak), a swing direction (long, short or watch), the expected next quarterly report window (say "est."), a one-sentence setup and an invalidation. Prefer 3 to 5 companies. Include a loser if there is a clear one. Our data snapshot:\n${M.map(dataLine).join('\n')}\nRecent articles that mention the trend:\n${rel}\nUse that data where it applies and do not invent prices.\n\nReturn only JSON: {"summary": string under 40 words, "brands":[{"brand":string,"ticker":string|null,"is_public":boolean,"link":string,"strength":string,"direction":string,"earnings":string,"thesis":string,"invalidation":string}],"caveat": string under 30 words}`,{kind:'trend',expect:2200,bar:$('trendProg'),note:$('trendNote'),dflt:25});
$('trendNote').textContent='';
$('trendOut').innerHTML=`<div class="ai" style="grid-column:1/-1">${esc(r.summary||'')} <span class="muted">${esc(r.caveat||'')}</span></div>`+(r.brands||[]).slice(0,6).map(x=>trendCard({...x,ticker:x.ticker?String(x.ticker).toUpperCase().slice(0,8):''})).join('')}
catch(err){const ts=[...new Set(KEY.filter(([r])=>r.test(q)).flatMap(([,t])=>t))];$('trendNote').textContent='';
$('trendOut').innerHTML=`<div class="ai err" style="grid-column:1/-1">${esc(err.message)} Showing the built-in keyword map instead.</div>`+(ts.length?ts.map(t=>{const m=M.find(x=>x.t===t);return m?trendCard({brand:m.n,ticker:t,link:'Keyword match.',direction:m.side>0?'long':m.side<0?'short':'watch',thesis:m.thesis,invalidation:m.inval}):trendCard({brand:NAMES[t]||t,ticker:t,link:'Keyword match.',direction:'watch'})}).join(''):'<p class="muted">No tracked brand matches those words. Try naming a brand or a style.</p>')}
b.disabled=false};

// OWNER CHANNEL: requests to Claude through the artifact's comments, results through the shared db
let CM=null,CANSEND='off',DB=null;
const ownerReady=use('comments').then(async c=>{CM=c;try{CANSEND=c?await c.canSendToClaude():'off'}catch(e){CANSEND='off'}return CANSEND});
async function askOwnerClaude(el,text){if(!CM)throw new Error('Not available in this view.');const anchor=await CM.anchorFor(el);return CM.sendToClaude({anchor,text})}
const ownerErr=e=>e&&e.code==='consent_required'?'Allow the page to comment for you, then press the button again.':e&&e.code==='claude_unavailable'?'Claude could not take the request right now. Ask Claude in the project instead.':e&&e.code==='thread_limit'?'Too many request threads on this page. Resolve some old ones in the comments panel.':'The request did not go through: '+((e&&e.message)||'unknown error');
const ago=ms=>{const s=Math.round(ms/1000);return s<90?s+' s':Math.round(s/60)+' min'};
function renderFetches(list){const now=Date.now();const avg=FETCH_AVG;
$('fetches').innerHTML=list.length?list.map(f=>{const done=f.status==='done',err=f.status==='error';const el=now-(f.at||now);
const frac=done?1:Math.max(f.pct||5,Math.min(90,el/1000/avg*90))/100;
const arts=(f.articles||[]).slice(0,10);
return `<article class="fx"><header><h3>“${esc(f.q)}”</h3><span class="muted num">${done?'fetched '+esc(new Date(f.doneAt||f.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})):err?'failed':`${esc(f.stage||'waiting for Claude')} <span class="dots"><i></i><i></i><i></i></span>`}</span></header>
${done||err?'':`<div class="prog"><i style="width:${Math.round(frac*100)}%"></i></div><p class="smallnote" style="margin-left:0">${ago(el)} so far, usually about ${Math.round(avg/60*10)/10} min${el/1000>avg*2.5?'. Taking longer than usual: the owner\'s Claude session may be busy or closed.':''}</p>`}
${err?`<p class="muted">${esc(f.error||'Claude could not finish this fetch.')}</p>`:''}
${f.summary?`<p style="margin:8px 0 0">${esc(f.summary)}</p>`:''}
${(f.tickers||[]).length?`<p class="muted" style="margin:4px 0 0">Tickers: ${(f.tickers||[]).map(t=>esc(t.t)+(t.tone?' ('+esc(t.tone)+')':'')).join(', ')}</p>`:''}
${arts.length?`<ul>${arts.map(a=>`<li><span class="muted num">${esc(String(a.d||'').slice(5))}</span> ${/^https:\/\//.test(a.u||'')?`<a href="${esc(a.u)}" target="_blank" rel="noopener">${esc(a.title)}</a>`:esc(a.title)} <span class="muted">· ${esc(a.p||'')}</span></li>`).join('')}</ul>`:''}</article>`}).join(''):'<p class="muted">No live fetches yet.</p>'}
let FETCH_AVG=150,FETCHES=[];
$('trendFetch').onclick=async e=>{const q=$('trendIn').value.trim().slice(0,200);if(!q){$('trendIn').focus();return}const b=e.currentTarget;
if(CANSEND!=='available'||!DB){$('trendNote').textContent=CANSEND==='no_session'?'Live fetch is offline right now. Mapping still works with the headlines already here.':'Only the page owner can start a live fetch. Recent fetches below are shared with everyone, and they usually take about '+Math.round(FETCH_AVG/60*10)/10+' minutes.';return}
b.disabled=true;const id='t'+Date.now().toString(36);
try{await DB.doc('trends/'+id).set({id,q,status:'requested',stage:'waiting for Claude',pct:5,at:Date.now()});
await askOwnerClaude(b,`TREND FETCH ${id}: fetch fresh articles about "${q}", tag them, and write the result to db doc trends/${id}.`);
$('trendNote').textContent='Sent to Claude. The progress bar below fills as it works.'}catch(err){$('trendNote').textContent=ownerErr(err)}
b.disabled=false};
setInterval(()=>{if(FETCHES.some(f=>f.status!=='done'&&f.status!=='error'))renderFetches(FETCHES)},1000);

// SIGNALS + generic combo chart with hover
function combo(svg,tip,fig,{months,bars,barCol,lines,marks=[],idxLabel}){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
const ml=W<520?40:54,mr=W<520?44:110,mt=16,mb=34,iw=W-ml-mr,ih=H-mt-mb,bw=iw/months.length;
const pmax=Math.max(...bars.filter(v=>v!=null),1)*1.1;const allv=lines.flatMap(l=>l.vals.filter(v=>v!=null));let qmin=Math.min(...allv),qmax=Math.max(...allv);const pad=(qmax-qmin)*.08||1;qmin-=pad;qmax+=pad;
const yq=v=>mt+ih-(v-qmin)/(qmax-qmin)*ih;let g='';
[.25,.5,.75,1].forEach(f=>{const y=mt+ih-f*ih;g+=`<line x1="${ml}" x2="${W-mr}" y1="${y}" y2="${y}" stroke="var(--rule)"/><text x="${ml-6}" y="${y+4}" text-anchor="end">${fk(f*pmax)}</text><text x="${W-mr+6}" y="${y+4}" fill="var(--mut)">${money(qmin+f*(qmax-qmin))}</text>`});
months.forEach((m,i)=>{const v=bars[i];if(v==null)return;const h=v/pmax*ih;g+=`<rect class="${REDUCED?'':'grow'}" style="transform-origin:${ml+i*bw}px ${mt+ih}px;animation-name:${REDUCED?'none':'rise'};animation-delay:${Math.min(i*8,500)}ms" x="${ml+i*bw+bw*.12}" y="${mt+ih-h}" width="${Math.max(1,bw*.76)}" height="${h}" fill="${barCol(i)}"/>`;
if(m.endsWith('01')&&(W>=520||months.length<40||+m.slice(0,4)%2===0))g+=`<text x="${ml+i*bw}" y="${H-10}">${m.slice(0,4)}</text>`});
marks.forEach(k=>{const i=months.indexOf(k.m);if(i<0)return;const x=ml+i*bw+bw/2;g+=`<line x1="${x}" x2="${x}" y1="${mt}" y2="${mt+ih}" stroke="${k.c}" stroke-dasharray="4 3" stroke-width="1.5"/><text x="${x+4}" y="${mt+12+k.row*16}" fill="${k.c}" font-weight="700">${esc(k.label)}</text>`});
const ends=[];lines.forEach(l=>{const pts=l.vals.map((v,i)=>v==null?null:[ml+i*bw+bw/2,yq(v)]).filter(Boolean);if(!pts.length)return;const d=pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
g+=`<polyline points="${d}" fill="none" stroke="${l.c}" stroke-width="${l.w||2.5}" ${l.dash?'stroke-dasharray="5 4"':''} ${l.dash||REDUCED?'':'pathLength="1" class="draw"'}/>`;let y=pts[pts.length-1][1];ends.sort((a,b)=>a-b).forEach(o=>{if(Math.abs(o-y)<15)y=o+15});ends.push(y);
g+=`<text x="${W-mr+6}" y="${y+4}" font-weight="700" fill="${l.c}">${esc(l.short&&l.short!=='SPY'?l.short:(W<520?'SPY':l.name))}</text>`});
if(idxLabel)g+=`<text x="${ml+4}" y="${mt+ih-6}" fill="var(--mut)">${esc(idxLabel)}</text>`;
g+=`<line id="${svg.id}-x" x1="0" x2="0" y1="${mt}" y2="${mt+ih}" stroke="var(--ink)" opacity="0"/><rect x="${ml}" y="${mt}" width="${iw}" height="${ih}" fill="transparent" data-hit="1"/>`;
svg.innerHTML=g;
svg.onpointermove=e=>{const r=svg.getBoundingClientRect();const x=e.clientX-r.left;const i=Math.floor((x-ml)/bw);if(i<0||i>=months.length){tip.hidden=true;return}const cx=ml+i*bw+bw/2;const ln=svg.querySelector('#'+svg.id+'-x');ln.setAttribute('x1',cx);ln.setAttribute('x2',cx);ln.setAttribute('opacity','.5');
showTip(tip,fig,x,e.clientY-r.top,`<b>${esc(mName(months[i]))}</b>${bars[i]!=null?esc(fk(bars[i]))+' views':''}${lines.map(l=>l.vals[i]!=null?`<br>${esc(l.name)}: ${esc(l.fmt?l.fmt(l.vals[i]):money(l.vals[i]))}`:'').join('')}`)};
svg.onpointerleave=()=>{tip.hidden=true;const ln=svg.querySelector('#'+svg.id+'-x');if(ln)ln.setAttribute('opacity','0')}}
$('sigPick').innerHTML=U.map(u=>`<option value="${esc(u.b)}">${esc(u.n)} (${esc(u.t)})</option>`).join('');$('sigPick').value='Crocs';
function drawSig(){const u=U.find(x=>x.b===$('sigPick').value),from=$('sigFrom').value;$('sigTitle').textContent=`${u.n}: attention vs price`;
const months=Object.keys(PV[u.b]).filter(m=>m>=from+'01'&&PX.SPY[m]);
combo($('sig'),$('stip'),$('sigFig'),{months,bars:months.map(m=>PV[u.b][m]),barCol:i=>{const a=attn(u.b,months[i]);return a&&a>=2?'var(--ink)':'var(--emt)'},lines:[{name:u.t+' price',short:u.t,c:'var(--emk)',vals:months.map(m=>PX[u.t][m]??null)}]})}
const roS=new ResizeObserver(()=>drawSig());roS.observe($('sig'));$('sigPick').onchange=drawSig;$('sigFrom').onchange=drawSig;

// BACKTEST
function runBT(k,h,lag){const tr=[];for(const u of U){const ms=Object.keys(PV[u.b]);let cool='';for(let i=12;i<ms.length;i++){const m=ms[i];if(m<=cool)continue;const a=attn(u.b,m);if(a>=k){const e=mAdd(m,lag),x=e&&mAdd(e,h);if(!e||!x||!PX[u.t][e]||!PX[u.t][x])continue;const r=PX[u.t][x]/PX[u.t][e]-1,sp=PX.SPY[x]/PX.SPY[e]-1;tr.push({u,m,e,x,a,r,sp,ex:r-sp});cool=x}}}return tr.sort((p,q)=>p.e.localeCompare(q.e))}
function renderBT(){const k=+$('btK').value,h=+$('btH').value,lag=+$('btL').value;const tr=runBT(k,h,lag);
if(!tr.length){$('btFigs').innerHTML='<div>No trades with these settings.</div>';$('btTable').innerHTML='';return}
const win=tr.filter(t=>t.r>0).length,beat=tr.filter(t=>t.ex>0).length,ax=mean(tr.map(t=>t.ex)),mx=med(tr.map(t=>t.ex));
$('btTitle').textContent=`Buying ${k}× attention spikes beat the S&P in ${beat} of ${tr.length} trades`;
$('btFigs').innerHTML=[['Trades',tr.length],['Stock went up',Math.round(win/tr.length*100)+'%'],['Beat S&P',Math.round(beat/tr.length*100)+'%'],['Average vs S&P',pct(ax)],['Median vs S&P',pct(mx)],['Average S&P',pct(mean(tr.map(t=>t.sp)))]].map(([l,v])=>`<div>${l}<b class="num" data-cu>${v}</b></div>`).join('');countUp($('btFigs'));
const R=Math.max(...tr.map(t=>Math.abs(t.ex)));
$('btTable').innerHTML=`<thead><tr><th>Brand</th><th>Spike</th><th>Bought</th><th class="r">Stock</th><th class="r">S&amp;P</th><th class="r">Excess</th><th style="width:26%">vs S&amp;P</th></tr></thead><tbody>`+tr.map((t,i)=>{const w=Math.abs(t.ex)/R*50;
return `<tr><td data-l="Brand">${esc(t.u.n)}</td><td data-l="Spike" class="num">${mShort(t.m)} (${t.a.toFixed(1)}×)</td><td data-l="Bought" class="num">${mShort(t.e)}</td><td data-l="Stock" class="r num">${pct(t.r)}</td><td data-l="S&amp;P" class="r num">${pct(t.sp)}</td><td data-l="Excess" class="r num"><b>${pct(t.ex)}</b></td><td data-l="vs S&amp;P"><div class="bar" style="min-width:90px"><s style="left:50%"></s><i class="${t.ex<0?'n':''} grow" style="${t.ex<0?'right:50%;transform-origin:right':'left:50%'};width:${w}%;animation-delay:${Math.min(i*30,600)}ms"></i></div></td></tr>`}).join('')+'</tbody>'}
['btK','btH','btL'].forEach(id=>$(id).onchange=renderBT);renderBT();

// REPLAY BUILDER
const RP_PRESETS=[
{n:'Old money → H&M, Ralph Lauren, Abercrombie',s:'Old money',t:['HNNMY','RL','ANF'],a:'202201',b:'202406'},
{n:'Barbie movie → Mattel',s:'Barbie (film)',t:['MAT'],a:'202206',b:'202406'},
{n:'Ozempic boom → Novo, Lilly',s:'Semaglutide',t:['NVO','LLY'],a:'202201',b:'202506'},
{n:'Sydney Sweeney jeans ad → American Eagle',s:'Sydney Sweeney',t:['AEO'],a:'202501',b:SNAP.pvMonth},
{n:'Pandemic Peloton',s:'Peloton',t:['PTON'],a:'201910',b:'202212'},
{n:'GameStop squeeze',s:'GameStop',t:['GME'],a:'202007',b:'202112'},
{n:'Athleisure → Lululemon, Nike',s:'Athleisure',t:['LULU','NKE'],a:'201801',b:'202412'},
{n:'Labubu craze (no US ticker) vs Mattel',s:'Labubu',t:['MAT'],a:'202411',b:SNAP.pvMonth}];
const RP={s:'Old money',t:['HNNMY','RL','ANF'],a:'202201',b:'202406'};
const LCOL=['var(--pkk)','var(--emk)','#3b6fd8','#b7791f','#7a4fd0'];
$('rpPresets').innerHTML=RP_PRESETS.map((p,i)=>`<button type="button" data-i="${i}" class="${i===0?'on':''}">${esc(p.n)}</button>`).join('');
const allTk=()=>Object.keys(PX).filter(t=>t!=='SPY').sort();
const fillSig=()=>{$('rpSig').innerHTML=Object.keys(PV).sort().map(k=>`<option>${esc(k)}</option>`).join('')};fillSig();
function rpControls(){$('rpSig').value=RP.s;$('rpQ').value=RP.s;$('rpT').value=RP.t.join(', ');const ms=MS.filter(m=>PV[RP.s][m]!=null||m>=Object.keys(PV[RP.s])[0]);
const opts=MS.map(m=>`<option value="${m}">${esc(mName(m))}</option>`).join('');$('rpFrom').innerHTML=opts;$('rpTo').innerHTML=opts;$('rpFrom').value=RP.a;$('rpTo').value=RP.b;
$('rpTk').innerHTML=allTk().map(t=>`<button type="button" data-t="${esc(t)}" class="${RP.t.includes(t)?'on':''}" title="${esc(NAMES[t]||t)}">${esc(t)}</button>`).join('')}
function rpRun(){let {s,t,a,b}=RP;if(a>b)[a,b]=[b,a];const k=+$('rpK').value;
const months=MS.filter(m=>m>=a&&m<=b);if(months.length<3){$('rpText').textContent='Pick a range of at least 3 months.';return}
const series=['SPY',...t].filter(x=>PX[x]);const base={};series.forEach(x=>{const m0=months.find(m=>PX[x][m]);base[x]=m0?PX[x][m0]:null});
// rules on the signal
const pvk=Object.keys(PV[s]);let spike=null,trend=null;
for(const m of months){const i=pvk.indexOf(m);if(i<12)continue;const prev=med(pvk.slice(i-12,i).map(x=>PV[s][x]));if(!spike&&PV[s][m]>=k*prev)spike=m;
const avg3=mean(pvk.slice(i-2,i+1).map(x=>PV[s][x]));if(!trend&&avg3>=1.3*prev)trend=m}
const marks=[];if(spike)marks.push({m:spike,c:'var(--ink)',label:`${k}× spike`,row:0});if(trend)marks.push({m:trend,c:'var(--emk)',label:'Trend rule',row:spike?1:0});
const lines=series.map((x,i)=>({name:x==='SPY'?'S&P 500':(NAMES[x]||x),short:x,c:x==='SPY'?'var(--mut)':LCOL[(i-1)%5],dash:x==='SPY',w:x==='SPY'?2:2.5,vals:months.map(m=>PX[x][m]&&base[x]?PX[x][m]/base[x]*100:null),fmt:v=>v.toFixed(0)}));
combo($('rp'),$('rtip'),$('rpFig'),{months,bars:months.map(m=>PV[s][m]??null),barCol:()=>'var(--card)',lines,marks,idxLabel:`Bars: "${s}" pageviews · lines: price, ${mName(months[0])} = 100`});
$('rp').querySelectorAll('rect[height]').forEach(r=>{if(r.getAttribute('fill')==='var(--card)')r.setAttribute('stroke','var(--mut)')});
const ret=(x,m1,m2)=>PX[x][m1]&&PX[x][m2]?PX[x][m2]/PX[x][m1]-1:null;
const firstM=x=>months.find(m=>PX[x][m]),lastM=months[months.length-1];
const entryAfter=m=>m?mAdd(m,1):null;
const rows=t.filter(x=>PX[x]).map(x=>{const f=firstM(x);const r=f?ret(x,f,lastM):null,sp=f?ret('SPY',f,lastM):null;
let peak=-1,dd=0;months.forEach(m=>{const v=PX[x][m];if(!v)return;peak=Math.max(peak,v);dd=Math.min(dd,v/peak-1)});
const es=entryAfter(spike),et=entryAfter(trend);
return {x,r,sp,dd,rs:es&&es<=lastM?ret(x,es,lastM):null,ss:es&&es<=lastM?ret('SPY',es,lastM):null,rt:et&&et<=lastM?ret(x,et,lastM):null,st:et&&et<=lastM?ret('SPY',et,lastM):null}});
const cell=(v,l)=>`<td data-l="${l}" class="r num">${v==null?'–':pct(v)}</td>`;
$('rpTable').innerHTML=`<thead><tr><th>Stock</th><th class="r">Whole period</th><th class="r">S&amp;P same</th><th class="r">Worst drop</th><th class="r">After spike rule</th><th class="r">After trend rule</th></tr></thead><tbody>`+rows.map(r=>`<tr><td data-l="Stock"><b>${esc(r.x)}</b> <span class="muted">${esc(NAMES[r.x]||'')}</span></td>${cell(r.r,'Whole period')}${cell(r.sp,'S&amp;P same')}${cell(r.dd,'Worst drop')}<td data-l="After spike rule" class="r num">${r.rs==null?'–':pct(r.rs)+' <span class="muted">vs '+pct(r.ss)+'</span>'}</td><td data-l="After trend rule" class="r num">${r.rt==null?'–':pct(r.rt)+' <span class="muted">vs '+pct(r.st)+'</span>'}</td></tr>`).join('')+'</tbody>';
const best=rows.filter(r=>r.r!=null).sort((p,q)=>q.r-p.r)[0];const pk=months.reduce((p,m)=>PV[s][m]>(PV[s][p]||0)?m:p,months[0]);
$('rpTitle').textContent=`Replay: "${s}" ${best?`and ${NAMES[best.x]||best.x}`:''}`;
$('rpText').textContent=`Attention on "${s}" peaked in ${mName(pk)} at ${fk(PV[s][pk]||0)} views. `+(spike?`The ${k}× spike rule first fired in ${mName(spike)}. `:`The ${k}× spike rule never fired in this window. `)+(trend?`The slower trend rule (3-month average at 1.3× the prior year's median) fired in ${mName(trend)}. `:'The trend rule never fired. ')+(best?`Best stock: ${NAMES[best.x]||best.x}, ${pct(best.r,0)} against ${pct(best.sp,0)} for the S&P 500.`:'')+' Rule entries buy at the close of the month after the signal.';
RP_LAST={s,t,a,b,k,spike,trend,rows}}
let RP_LAST=null;
$('rpPresets').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=RP_PRESETS[+b.dataset.i];Object.assign(RP,{s:p.s,t:[...p.t],a:p.a,b:p.b});[...$('rpPresets').children].forEach(x=>x.classList.toggle('on',x===b));rpControls();rpRun();$('rpAI').hidden=true};
const rpChanged=()=>{[...$('rpPresets').children].forEach(x=>x.classList.remove('on'));rpRun()};
$('rpSig').onchange=e=>{RP.s=e.target.value;const f=Object.keys(PV[RP.s])[0];if(RP.a<f){RP.a=f;$('rpFrom').value=f}rpChanged()};
$('rpFrom').onchange=e=>{RP.a=e.target.value;rpChanged()};$('rpTo').onchange=e=>{RP.b=e.target.value;rpChanged()};$('rpK').onchange=rpChanged;
$('rpTk').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(RP.t.includes(t))RP.t=RP.t.filter(x=>x!==t);else if(RP.t.length<5)RP.t.push(t);else return;b.classList.toggle('on',RP.t.includes(t));rpChanged()};
rpControls();
// REPLAY ANYTHING: local when the data is loaded, otherwise the owner's Claude fetches it
const RPDOCS={};let RP_PENDING=null,RP_AVG=90;
function loadReplayDoc(d){if(!d||d.status!=='done'||!d.pv)return false;const label=String(d.article||d.q).slice(0,80);PV[label]=parse(d.pv);
for(const t in (d.px||{})){if(d.px[t]){const v=parse(d.px[t]);if(!PX[t]||Object.keys(v).length>Object.keys(PX[t]).length)PX[t]=v}if(d.names&&d.names[t]&&!NAMES[t])NAMES[t]=String(d.names[t]).slice(0,40)}d.label=label;return true}
function runDoc(d){if(!loadReplayDoc(d))return;fillSig();Object.assign(RP,{s:d.label,t:(d.tickers||[]).filter(t=>PX[t]).slice(0,5),a:d.a||RP.a,b:d.b||RP.b});
const f=Object.keys(PV[RP.s])[0];if(RP.a<f)RP.a=f;[...$('rpPresets').children].forEach(x=>x.classList.remove('on'));rpControls();rpRun();$('rpAI').hidden=true}
function renderFetched(){const ds=Object.values(RPDOCS).filter(d=>d.status==='done').sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,12);$('rpFetchedWrap').hidden=!ds.length;
$('rpFetched').innerHTML=ds.map(d=>`<button type="button" data-id="${esc(d.id)}">${esc(d.q)} → ${esc((d.tickers||[]).join(', '))}</button>`).join('')}
$('rpFetched').onclick=e=>{const b=e.target.closest('button');if(b&&RPDOCS[b.dataset.id])runDoc(RPDOCS[b.dataset.id])};
function rpPendingUI(){const d=RP_PENDING&&RPDOCS[RP_PENDING];if(!d)return;const bar=$('rpFetchProg');
if(d.status==='done'){bar.hidden=true;$('rpNote').textContent=`Fetched: "${d.article}" pageviews${(d.titlesUsed||[]).length>1?' (including '+(d.titlesUsed.length-1)+' older or alternate titles)':''} and prices for ${(d.tickers||[]).join(', ')}.${d.missing&&d.missing.length?' Not found: '+d.missing.join(', ')+'.':''}`;RP_PENDING=null;runDoc(d);$('rpFig').scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'});return}
if(d.status==='error'){bar.hidden=true;$('rpNote').textContent=d.error||'Claude could not fetch that replay.';RP_PENDING=null;return}
const el=(Date.now()-(d.at||Date.now()))/1000;progress(bar,Math.max((d.pct||5)/100,Math.min(.9,el/RP_AVG*.9)));$('rpNote').textContent=`${d.stage||'Waiting for Claude'}… ${ago(el*1000)} so far, usually about ${Math.round(RP_AVG)} s.${el>RP_AVG*3?' Taking longer than usual: the owner\'s Claude session may be busy or closed.':''}`}
setInterval(()=>{if(RP_PENDING)rpPendingUI()},1000);
$('rpForm').addEventListener('submit',async e=>{e.preventDefault();const q=$('rpQ').value.trim().slice(0,120);const tk=[...new Set($('rpT').value.toUpperCase().split(/[^A-Z0-9.\-^]+/).filter(Boolean))].slice(0,5);
let a=$('rpFrom').value,b=$('rpTo').value;if(a>b)[a,b]=[b,a];if(!q||!tk.length)return;
const key=Object.keys(PV).find(k=>k.toLowerCase()===q.toLowerCase());const prior=Object.values(RPDOCS).find(d=>d.status==='done'&&d.q.toLowerCase()===q.toLowerCase()&&tk.every(t=>(d.tickers||[]).includes(t)));
if(key&&tk.every(t=>PX[t])){Object.assign(RP,{s:key,t:tk,a,b});[...$('rpPresets').children].forEach(x=>x.classList.remove('on'));rpControls();rpRun();$('rpNote').textContent='Replayed from data already in the page.';return}
if(prior){runDoc({...prior,a,b});$('rpNote').textContent='Replayed from an earlier fetch.';return}
if(CANSEND!=='available'||!DB){$('rpNote').textContent=(CANSEND==='no_session'?'Fetching new replays is offline right now.':'Only the page owner can fetch new trends and tickers. Pick one of the fetched replays or examples, or type a trend and tickers already in the page.')+' Loaded trends: '+Object.keys(PV).length+', loaded tickers: '+allTk().length+'.';return}
const id='r'+Date.now().toString(36);const btn=$('rpGo');btn.disabled=true;
try{await DB.doc('replays/'+id).set({id,q,tickers:tk,a,b,status:'requested',stage:'Waiting for Claude',pct:5,at:Date.now()});RP_PENDING=id;
await askOwnerClaude(btn,`REPLAY FETCH ${id}: trend "${q}", tickers ${tk.join(', ')}, ${a} to ${b}. Fetch Wikipedia attention history and monthly prices and write them to db doc replays/${id}.`);rpPendingUI()}
catch(err){RP_PENDING=null;$('rpFetchProg').hidden=true;$('rpNote').textContent=ownerErr(err)}btn.disabled=false});
const roR=new ResizeObserver(()=>rpRun());roR.observe($('rp'));
$('rpAsk').onclick=async e=>{if(!RP_LAST)return;const b=e.currentTarget,box=$('rpAI');b.disabled=true;box.hidden=false;box.className='ai';box.textContent='';const r=RP_LAST;
const pvLine=MS.filter(m=>m>=r.a&&m<=r.b&&PV[r.s][m]!=null).map(m=>`${m}:${PV[r.s][m]}`).join(', ');
try{const v=await askJSON(`Explain this historical replay for a classroom demo about attention data and stocks. Not advice. Signal: Wikipedia pageviews of "${r.s}" by month: ${pvLine}. Spike rule fired: ${r.spike||'never'}. Trend rule fired: ${r.trend||'never'}. Stocks over ${r.a} to ${r.b}: ${r.rows.map(x=>`${x.x} ${x.r==null?'n/a':pct(x.r)} (S&P ${x.sp==null?'n/a':pct(x.sp)}), after trend rule ${x.rt==null?'n/a':pct(x.rt)}`).join('; ')}. Explain what likely drove the attention and the stock moves (say when you rely on general knowledge), whether the attention signal led or lagged the price, and one lesson. Return only JSON: {"story": string under 90 words, "led_or_lagged": string under 30 words, "lesson": string under 30 words}`,{kind:'replay',expect:900,bar:$('rpProg'),note:box,dflt:15});
box.innerHTML=`<p style="margin:0">${esc(v.story)}</p><p style="margin:6px 0 0"><b>Led or lagged.</b> ${esc(v.led_or_lagged)}</p><p style="margin:6px 0 0"><b>Lesson.</b> ${esc(v.lesson)}</p>`}
catch(err){box.className='ai err';box.textContent=err.message}b.disabled=false};

// JOURNAL
let picks=[],store='local',UID=null;
const LK='t2t-picks-v1';
const loadLocal=()=>{try{return JSON.parse(localStorage.getItem(LK)||'[]')}catch(e){return []}};
const saveLocal=()=>{try{localStorage.setItem(LK,JSON.stringify(picks))}catch(e){}};
picks=loadLocal();
function prefill(m){$('jT').value=m.t;$('jS').value=String(m.side<0?-1:1);$('jE').value=m.entry?m.entry.toFixed(2):'';$('jSt').value=m.stop?m.stop.toFixed(2):'';$('jTg').value=m.target?m.target.toFixed(2):'';$('jN').value=(m.thesis||'').slice(0,200);$('journal').scrollIntoView({behavior:REDUCED?'auto':'smooth'});$('jE').focus({preventScroll:true})}
async function savePick(p){if(store==='db'){try{await DB.doc(`data/users/${UID}/lists/picks/${p.id}`).set(p);return}catch(e){$('jNote').textContent='Could not save to your Claude account just now; kept in this browser.'}}saveLocal()}
async function delPick(p){picks=picks.filter(x=>x.id!==p.id);if(store==='db'){try{await DB.doc(`data/users/${UID}/lists/picks/${p.id}`).delete()}catch(e){}}else saveLocal();renderJ()}
const EX=[{id:'ex1',t:'ANF',side:1,entry:149.69,stop:129.5,target:190,note:'Quiet-luxury knits trending again; attention steady',date:'2026-11-03',mark:LAST.ANF.last,ex:true},{id:'ex2',t:'NVDA',side:-1,entry:176.3,stop:200,target:130,note:'Attention spike on bad news',date:'2026-11-28',mark:LAST.NVDA.last,ex:true}];
function renderJ(){const rows=picks.length?picks:EX;
$('jEmpty').textContent=picks.length?'':'These two rows are examples. Log a pick to start your own journal.';
const pl=p=>p.side*((p.mark||p.entry)/p.entry-1);const real=picks.filter(p=>!p.ex);
$('jFigs').innerHTML=real.length?[['Open picks',real.length],['Average P&L',pct(mean(real.map(pl)))],['Winning',real.filter(p=>pl(p)>0).length+' of '+real.length]].map(([l,v])=>`<div>${l}<b class="num">${v}</b></div>`).join(''):'';$('jFigs').hidden=!real.length;
$('jTable').innerHTML=`<thead><tr><th>Ticker</th><th>Side</th><th>Logged</th><th class="r">Entry</th><th class="r">Stop / target</th><th class="r">Mark</th><th class="r">P&amp;L</th><th>Thesis</th><th></th></tr></thead><tbody>`+rows.map(p=>{const v=pl(p);const st=p.stop&&(p.side>0?p.mark<=p.stop:p.mark>=p.stop)?' · stopped':p.target&&(p.side>0?p.mark>=p.target:p.mark<=p.target)?' · target hit':'';
return `<tr><td data-l="Ticker"><b>${esc(p.t)}</b>${p.ex?' <span class="muted">example</span>':''}</td><td data-l="Side">${p.side>0?'Long':'Short'}</td><td data-l="Logged" class="num">${esc(p.date)}</td><td data-l="Entry" class="r num">${esc(money(+p.entry))}</td><td data-l="Stop / target" class="r num">${p.stop?esc(money(+p.stop)):'–'} / ${p.target?esc(money(+p.target)):'–'}</td><td data-l="Mark" class="r">${p.ex?esc(money(+p.mark)):`<input type="number" step="0.01" min="0" value="${esc(p.mark)}" data-mark="${esc(p.id)}" aria-label="Mark price for ${esc(p.t)}" style="width:6.5em;min-height:36px;padding:4px 6px">`}</td><td data-l="P&amp;L" class="r num"><b style="color:${v>=0?'var(--emk)':'var(--pkk)'}">${pct(v)}</b>${st}</td><td data-l="Thesis">${esc(p.note||'')}</td><td>${p.ex?'':`<button class="sm" data-del="${esc(p.id)}">Remove</button>`}</td></tr>`}).join('')+'</tbody>'}
$('jForm').addEventListener('submit',async e=>{e.preventDefault();const t=$('jT').value.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g,'');const entry=+$('jE').value;if(!t||!(entry>0))return;
const p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t,side:+$('jS').value,entry,stop:+$('jSt').value||null,target:+$('jTg').value||null,note:$('jN').value.trim(),date:today(),mark:LAST[t]?LAST[t].last:entry};
picks.push(p);renderJ();await savePick(p);e.target.reset()});
$('jTable').addEventListener('click',e=>{const b=e.target.closest('button[data-del]');if(b){const p=picks.find(x=>x.id===b.dataset.del);if(p)delPick(p)}});
$('jTable').addEventListener('change',async e=>{const i=e.target.closest('input[data-mark]');if(!i)return;const p=picks.find(x=>x.id===i.dataset.mark);const v=+i.value;if(p&&v>0){p.mark=v;renderJ();await savePick(p)}});
renderJ();

// DB: shared fetches, refresh status, private journal
(async()=>{const db=await use('db');if(!db)return;DB=db;
db.doc('meta/stats').onSnapshot(s=>{if(s.exists){const d=s.data();if(d.avgFetchSec)FETCH_AVG=d.avgFetchSec;if(d.avgRefreshSec)REFRESH_AVG=d.avgRefreshSec;if(d.avgReplaySec)RP_AVG=d.avgReplaySec}},()=>{});
db.collection('trends').onSnapshot(snap=>{FETCHES=snap.docs.map(d=>d.data()).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,6);
liveArts=FETCHES.flatMap(f=>(f.articles||[]).map(a=>({d:String(a.d||''),title:String(a.title||'')})));renderFetches(FETCHES)},()=>{});
db.collection('replays').onSnapshot(snap=>{snap.docs.forEach(d=>{const v=d.data();if(v&&v.id)RPDOCS[v.id]=v});renderFetched();if(RP_PENDING)rpPendingUI()},()=>{});
db.doc('meta/refresh').onSnapshot(s=>{if(s.exists)REFRESH=s.data();refreshUI()},()=>{});
const user=await use('user');if(!user)return;let id=null;try{id=await user.id()}catch(e){}if(!id)return;UID=id;
db.doc(`data/users/${id}/prefs`).onSnapshot(s=>{if(s.metadata&&s.metadata.fromCache)return;if(s.exists){const p=s.data().pins;if(Array.isArray(p)){const merged=new Set([...p,...PINS]);const changed=merged.size!==p.length;PINS=merged;try{localStorage.setItem(PK,JSON.stringify([...PINS]))}catch(e){}renderSetups();if(changed)savePins()}}else if(PINS.size)savePins()},()=>{});
let first=true;db.collection(`data/users/${id}/lists/picks`).onSnapshot(async snap=>{if(snap.metadata&&snap.metadata.fromCache&&first)return;
const remote=snap.docs.map(d=>({...d.data()}));
if(first){first=false;store='db';const local=loadLocal().filter(p=>!remote.some(r=>r.id===p.id));for(const p of local){try{await db.doc(`data/users/${id}/lists/picks/${p.id}`).set(p);remote.push(p)}catch(e){}}try{localStorage.removeItem(LK)}catch(e){}
$('jNote').textContent='Saved privately to your Claude account, so your picks follow you to any device. Update the mark price to track each pick forward.'}
picks=remote.sort((a,b)=>String(a.date).localeCompare(String(b.date)));renderJ()},()=>{})})();

// SNAPSHOT LABELS + REFRESH
let REFRESH=null,REFRESH_AVG=240;
const dn=s=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
$('snapDate').textContent=dn(SNAP.asOf)+' close';$('snapPv').textContent='pageviews through '+mName(SNAP.pvMonth);
$('entryDate').textContent=dn(SNAP.asOf);$('newsRange').textContent=SNAP.newsFrom?`${dn(SNAP.newsFrom)} to ${dn(SNAP.newsTo)}`:'recent days';
$('snapWhen').textContent='Refreshed '+new Date(SNAP.refreshed.replace('Z',':00Z')).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function refreshUI(){const msg=$('refreshMsg'),bar=$('refreshProg');const r=REFRESH;
const running=r&&r.status&&r.status!=='done'&&r.status!=='error'&&Date.now()-(r.at||0)<20*60e3;
if(running){const el=(Date.now()-r.at)/1000;progress(bar,Math.max((r.pct||5)/100,Math.min(.9,el/REFRESH_AVG*.9)));msg.textContent=`${r.stage||'Waiting for Claude'}… ${ago(el*1000)} so far, usually about ${Math.round(REFRESH_AVG/60)} min.`;$('refreshBtn').disabled=true;return}
bar.hidden=true;$('refreshBtn').disabled=false;
if(r&&r.status==='done'&&r.version&&r.doneAt>Date.parse(SNAP.refreshed.replace('Z',':00Z'))+60e3){msg.textContent='Fresh data is published. Reload the page to see it.';return}
msg.textContent=CANSEND==='available'?`Pulls fresh prices, news and pageviews, then republishes. Usually about ${Math.round(REFRESH_AVG/60)} min.`:CANSEND==='no_session'?'Refresh is offline right now: the page owner can ask Claude in the project to refresh.':`Only the page owner can refresh the data. A refresh usually takes about ${Math.round(REFRESH_AVG/60)} min.`}
setInterval(()=>{if(REFRESH&&REFRESH.status&&REFRESH.status!=='done'&&REFRESH.status!=='error')refreshUI()},1000);
ownerReady.then(st=>{$('refreshBtn').hidden=st!=='available';$('trendFetch').title=st==='available'?'Claude fetches new articles for this trend':'Only the page owner can start a live fetch';refreshUI()});
$('refreshBtn').onclick=async e=>{const b=e.currentTarget;b.disabled=true;$('refreshMsg').textContent='Sending the refresh request to Claude…';
try{if(DB)await DB.doc('meta/refresh').set({status:'requested',stage:'Waiting for Claude',pct:5,at:Date.now()});
await askOwnerClaude(b,'REFRESH DATA: re-run the Trend-to-Ticker refresh (prices, news, pageviews), update db doc meta/refresh as you go, rerun the analysis and republish this page.');refreshUI()}
catch(err){b.disabled=false;$('refreshMsg').textContent=ownerErr(err);if(DB)DB.doc('meta/refresh').set({status:'error',at:Date.now()}).catch(()=>{})}};

const goHash=()=>{const h=location.hash.slice(1);if(h&&/^[a-z-]+$/.test(h)&&$(h))$(h).scrollIntoView()};
window.addEventListener('hashchange',goHash);if(location.hash)setTimeout(goHash,50);
