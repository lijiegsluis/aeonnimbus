/* ── Where every number comes from ───────────────────────── */
/* key: label, what it is, how it is worked out, format */
const YH='Yahoo Finance',ORIGIN={
 pe:['P/E, last 12 months','Price divided by earnings per share over the last 12 months.','Published by Yahoo. Left blank when the company made a loss.',v=>V(v,'×')],
 fpe:['P/E, next year','Price divided by the earnings analysts expect.','Published by Yahoo from analyst estimates. Left blank when a loss is expected.',v=>V(v,'×')],
 ev:['EV / EBITDA','The value of the business including debt, against operating profit before depreciation.','Published by Yahoo. Left blank when the accounts and the share price are in different currencies.',v=>V(v,'×')],
 pfcf:['Price / free cash flow','Market value against the cash left after investment.','We divide Yahoo’s market value by its free cash flow. Left blank when cash flow is negative or the currencies differ.',v=>V(v,'×')],
 gm:['Gross margin','Share of sales left after the direct cost of what was sold.','Published by Yahoo. Banks often have none.',v=>V(v,'%')],
 om:['Operating margin','Share of sales left after running costs.','Published by Yahoo.',v=>V(v,'%')],
 roe:['Return on equity','Profit against shareholders’ money in the business.','Published by Yahoo. Buybacks can push it very high.',v=>V(v,'%')],
 fy:['Free cash flow yield','Free cash flow as a share of market value.','We divide Yahoo’s free cash flow by its market value. Left blank when the currencies differ.',v=>V(v,'%')],
 rg:['Sales growth','Growth in the latest quarter against the same quarter a year earlier.','Published by Yahoo.',v=>V(v,'%')],
 ng:['Sales growth, next year est.','Growth analysts expect for next year.','Average of the analyst estimates on Yahoo. An opinion, not a result.',v=>V(v,'%')],
 nd:['Net debt / EBITDA','Years of operating profit needed to repay debt, after cash.','We take total debt minus cash and divide by EBITDA, all from Yahoo. Below zero means more cash than debt.',v=>V(v,'×')],
 dy:['Dividend','Yearly dividend as a share of the price.','Published by Yahoo.',v=>V(v,'%',2)],
 cap:['Market value','Share price times shares outstanding.','Published by Yahoo.',v=>cap(v)],
 tp:['Analyst average target','Average of the price targets set by analysts.','Published by Yahoo. An opinion, not a result.',v=>v==null?'–':usd(v)]};
/* A company whose last refresh failed keeps its older figures, so each carries its own date */
const LATE=4,factAt=t=>FX[t]?.at||null,ageOf=s=>s&&X.at?Math.floor((new Date(X.at)-new Date(s))/864e5):null,late=t=>{const a=ageOf(factAt(t));return a!=null&&a>=LATE};
const when=s=>s?new Date(s).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Not recorded for this company yet';
const srcBtn=(t,k,l)=>`<button class="srcb" data-src="${t}|${k}" aria-label="${esc(l)}: where it comes from">${l}</button>`;
const srcCard=(h,v,rows,link,l)=>show(`<span class="mute">${h[0]}</span><h2 style="font-size:24px;margin:2px 0 4px">${h[1]}</h2><div class="num" style="font-size:34px;margin-bottom:16px">${v}</div><dl class="kv srck">${rows.filter(Boolean).map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><div class="cta" style="margin-top:20px">${link?`<a class="btn s" href="${link}" target="_blank" rel="noopener">${l}</a>`:''}<a class="btn s" data-x href="#/sources">All sources</a></div>`);
function source(s){const[t,k]=s.split('|'),n=esc(nm(t)),p=CO[t]?posOf(t)[0]:null,px=PX[t],yl=`https://finance.yahoo.com/quote/${encodeURIComponent(t)}/`;
 if(ORIGIN[k]){const o=ORIGIN[k],f=FX[t]||{};return srcCard([n,o[0]],o[3](f[k]),[['What it is',o[1]],['How',o[2]],['Source',YH],['Collected',when(f.at)+(late(t)?' <span class="chip d">Older than the rest</span>':'')],f.cur&&['Accounts in',esc(f.cur)]],k==='tp'?yl:yl+'key-statistics/','Check it on Yahoo')}
 if(!p)return;const lots=p.lots.map(l=>`${l.z}% at ${usd(l.e)}, ${dt(l.p)}`).join('<br>'),own=p.l||CONFIG.site,
 D={e:['Average entry',usd(p.e),[['What it is','What we paid, averaged over every purchase.'],['How',p.lots.length>1?'Each purchase counts by its size in the book.':'One purchase, so no averaging.'],['Purchases',lots],['Source','Our published calls']],own,'Read the research'],
  last:[p.open?'Last close':'Exit',usd(p.last),p.open?[['What it is','Closing share price.'],['Date',px?.p===p.last?dt(px.d):CONFIG.book.date],['Source',px?.p===p.last?YH:'Our Q3 2026 letter']]:[['What it is','The price at which the position was closed.'],['Date',dt(p.xd)],['Source','Our published calls']],p.open?yl+'history/':own,p.open?'Check it on Yahoo':'Read the research'],
  ret:['Return',P(p.ret),[['What it is','Gain or loss since entry, before costs and tax.'],['How',`${usd(p.last)} ÷ ${usd(p.e)} − 1`],['Source',`Our calculation, from our entry and the ${p.open?'last close':'exit price'}`]]],
  up:['Upside to target',P(p.up),[['What it is','How far the price would rise to reach our target.'],['How',`${usd(p.g)} ÷ ${usd(p.last)} − 1`],['Source','Our calculation. The target is our opinion']]]}[k];
 if(D)srcCard([n,D[0]],D[1],D[2],D[3],D[4])}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-src]');if(b&&!EDIT.on)source(b.dataset.src)});
T.sources=()=>{const all=[...ALLT,...(X.etfs||[])].filter(t=>FX[t]),old=all.filter(late),un=all.filter(t=>!factAt(t)),pd=Object.values(PX).map(p=>p.d).sort().at(-1),nd=(X.news||[])[0]?.d,
 R=[['Share prices, indices, funds',YH,pd?dt(pd):'–','Three times each weekday','Closing prices. They can be corrected later.','https://finance.yahoo.com'],
 ['Company figures and estimates',YH,when(X.at),'Three times each weekday','Collected by machine, not checked by hand against the accounts.','https://finance.yahoo.com'],
 ['Entries, targets, stops, exits','Aeon Nimbus',CONFIG.book.date,'When we publish a call','Ours. The book is simulated.',CONFIG.site],
 ['Options trades','Market snapshot',dt(DATA.asof.slice(0,10)),'With each snapshot','A large trade can be a hedge.','#/signals'],
 ['Congress trades','House filings',dt(DATA.asof.slice(0,10)),'With each snapshot','Members can report weeks after they trade.','https://disclosures-clerk.house.gov/FinancialDisclosure'],
 ['Fear and greed','CNN',X.mood?dt(X.mood.d):'–','Three times each weekday','A mood reading, not a forecast.','https://edition.cnn.com/markets/fear-and-greed'],
 ['Headlines',[...new Set((X.news||[]).map(n=>n.o))].map(esc).join(', ')||'–',nd?dt(nd.slice(0,10)):'–','Three times each weekday','We show the headline and link to the publisher.','#/news']];
 return head('Sources','Where every number on the Desk comes from, and how fresh it is.')+`<div class="tw"><table class="srct"><thead><tr><th>What</th><th>Source</th><th>Latest</th><th>Refreshed</th><th>Keep in mind</th></tr></thead><tbody>${R.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[5].startsWith('#')?`<a class="link" href="${r[5]}">${r[1]}</a>`:`<a class="link" href="${r[5]}" target="_blank" rel="noopener">${r[1]}</a>`}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody></table></div>`+
 `<p class="note${old.length?' warn':''}" style="margin-top:16px">${old.length?`<b>Older figures.</b> The last refresh failed for ${old.map(t=>esc(nm(t))).join(', ')}, so their figures are at least ${LATE} days behind the rest.`:un.length===all.length?'Dates for each company start with the next refresh.':un.length?`${un.length} of ${all.length} companies have no collection date yet.`:`All ${all.length} companies were refreshed within the last ${LATE} days.`}</p>`+
 sec('What each figure means','Tap any underlined figure on a company page to see its own source')+`<div class="card"><dl class="kv srck">${Object.values(ORIGIN).map(o=>`<dt>${o[0]}</dt><dd>${o[1]} <span class="mute">${o[2]}</span></dd>`).join('')}</dl></div>`};
NAV.at(-1)[1].push(['sources','Sources','shield']);
