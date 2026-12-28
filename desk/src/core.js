/* Closing prices printed in the Q3 2026 letter (30 Nov 2026) */
const LAST={ORCL:110.44,NVDA:152.55,AVGO:324.30,MU:690.46,NFLX:61.58,NU:12.97,MELI:1542};
/* …replaced by the latest market close when the snapshot has one */
for(const t in LAST)if(X.px?.[t])LAST[t]=X.px[t].p;
const PXD=X.px?.NVDA?.d;if(PXD)CONFIG.book.date=new Date(PXD+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const SEMI=['ORCL','NVDA','MU','AVGO'];        // the letter counts these four as semis / AI infrastructure
const CO={ // name, exchange, country, sector, sub-industry, type
 ORCL:['Oracle','NYSE','United States','Software','Cloud infrastructure','AI infrastructure'],NVDA:['NVIDIA','NASDAQ','United States','Semiconductors','Accelerators','AI infrastructure'],
 AVGO:['Broadcom','NASDAQ','United States','Semiconductors','Custom silicon, networking','AI infrastructure'],MU:['Micron','NASDAQ','United States','Semiconductors','Memory','AI infrastructure'],
 MELI:['MercadoLibre','NASDAQ','Uruguay','Consumer','E-commerce, payments','Fintech & LatAm'],NFLX:['Netflix','NASDAQ','United States','Media','Streaming','Platforms'],
 NU:['Nu Holdings','NYSE','Brazil','Financials','Digital banking','Fintech & LatAm'],MRVL:['Marvell','NASDAQ','United States','Semiconductors','Custom silicon, networking','AI infrastructure'],
 SNDK:['SanDisk','NASDAQ','United States','Semiconductors','Memory','AI infrastructure'],FN:['Fabrinet','NYSE','Thailand','Semiconductors','Optical packaging','AI infrastructure'],
 IREN:['IREN','NASDAQ','Australia','Data centres','Power and compute','AI infrastructure'],IBM:['IBM','NYSE','United States','Software','Hybrid cloud','AI infrastructure'],
 RDDT:['Reddit','NYSE','United States','Media','Social, data licensing','Platforms'],LMND:['Lemonade','NYSE','United States','Financials','Insurance','Platforms'],
 ADEA:['Adeia','NASDAQ','United States','Technology','IP licensing','Special situations'],ASTS:['AST SpaceMobile','NASDAQ','United States','Communications','Satellite broadband','Special situations']};
const NUTHESIS='The most efficient large digital bank in Latin America, priced as a regional fintech. The gap closes as the Brazil model scales to Mexico.';
const NFLXTHESIS='Bought near its 52-week low, after a broker downgrade had taken the shares down about 26% this year. The target sits 39% above entry.';
const ORCLTHESIS='Demand is intact, with a contracted backlog of $638 billion. The market is pricing the cash burn and the debt, not the demand.';
/* Stop changes while a position was open, from the site history and letters */
const STOPS=[['2026-07-19','IREN',32,28.91,'Re-set when the second lot was added.'],['2026-10-17','IREN',28.91,20,'Lowered while the position was open. It fired at $20.00 on 20 November.'],
 ['2026-07-17','MRVL',176,159.42,'Re-set when the second lot was added.'],['2026-07-17','ORCL',113.60,102.50,'Re-set when the second lot was added.'],['2026-07-24','ORCL',102.50,96,'Re-set when the third lot was added.'],
 ['2026-11-10','MELI',1420,1305,'Moved down when the second lot was added.'],['2026-11-19','MELI',1305,1143,'Moved down when the third lot was added.']];
const LISTS=[['Theme','AI compute and memory','The chips and memory that every new data centre has to buy.',['NVDA','AVGO','MRVL','MU','SNDK','FN']],
 ['Theme','Cloud and power','Companies that rent out compute, and the power behind it.',['ORCL','IBM','IREN']],['Region','Latin America','Payments, credit and commerce where cash still dominates.',['MELI','NU']],
 ['Sector','Consumer platforms','Audiences and data the market priced as something smaller.',['NFLX','RDDT','LMND']],['Style','Special situations','One clear event or asset the market had not counted.',['ADEA','ASTS']]];
const SCORE=[['Cloud infrastructure',10],['GPU pricing and use',10],['Revenue growth',9],['Contracted demand',9],['AI monetisation',9],['Data centre execution',8],['Software and apps',7],['Operating margin',7],['Gross margin',4],['Debt and dilution',3],['Free cash flow',2],['Capital spending',2]];
const EVENTS=[['2026-12-09','macro','Fed decision and projections','Federal Reserve'],['2026-12-09','earn','Broadcom fiscal Q4 results','AVGO is 10% of the book','AVGO'],['2026-12-17','earn','Micron fiscal Q1 results','MU is 10% of the book','MU'],['2026-11-17','earn','NVIDIA results','NVDA was bought on 20 November, after the report','NVDA'],
 ['2027-01-05','macro','US job openings (JOLTS)','Bureau of Labor Statistics'],['2027-01-08','macro','US jobs report, December','Bureau of Labor Statistics, 8:30 ET'],['2027-01-13','macro','US consumer prices, December','Bureau of Labor Statistics, 8:30 ET'],['2027-01-14','macro','US producer prices, December','Bureau of Labor Statistics'],
 ['2027-01-27','macro','Fed decision','Federal Reserve, tentative schedule'],['2027-03-17','macro','Fed decision','Federal Reserve, tentative schedule'],['2027-04-28','macro','Fed decision','Federal Reserve, tentative schedule'],['2027-06-09','macro','Fed decision','Federal Reserve, tentative schedule'],['2027-07-28','macro','Fed decision','Federal Reserve, tentative schedule'],['2027-09-15','macro','Fed decision','Federal Reserve, tentative schedule'],['2027-11-17','macro','Fed decision','Federal Reserve, tentative schedule']];
const FAQ=[['What is the difference between the Substack and the Desk?','Substack sends the research to your inbox. The Desk is where you look things up: every call, the open book, the stops, the signals and the tools.'],
 ['Is it really free?','Yes. The research has no paywall. Some tabs ask for the email you use on Substack. The software on our Products page is separate, and some of it is paid.'],
 ['Is the portfolio real money?','No, it is a simulated $10 million book. LiJie Guo may personally hold some of the same companies, and the reports say when. Returns are before trading costs, slippage and tax.'],
 ['Do stops ever move?','Yes, and the Moves tab shows it when they do: the old level, the new one and the date. IREN is the clearest case. Its stop was lowered twice before the position closed at −46.2%.'],
 ['How is the average return calculated?','Each closed position counts once, whatever its size. Positions bought in several lots use their size-weighted average entry.'],
 ['Is this investment advice?','No. Everything here is for information and education. Aeon Nimbus Research is not a regulated investment firm.']];

/* ── Helpers ─────────────────────────────────────────────── */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('an_'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('an_'+k,JSON.stringify(v))}catch{}}};
const usd=(n,d=2)=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(n,d=1)=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(d)+'%';
const cls=n=>n>0?'up':n<0?'down':'';const P=(n,d)=>`<span class="num ${cls(n)}">${pct(n,d)}</span>`;
const money=n=>(n<0?'−':'+')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const big=n=>n>=1e9?'$'+(n/1e9).toFixed(1)+'B':n>=1e6?'$'+(n/1e6).toFixed(1)+'M':'$'+Math.round(n/1e3)+'K';
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dt=(s,o={day:'numeric',month:'short',year:'numeric'})=>new Date(s+'T12:00').toLocaleDateString('en-GB',o);
const I={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',doc:'M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h7',mail:'M3 5h18v14H3zM3 6l9 7 9-7',pulse:'M2 12h5l3-8 4 16 3-8h5',chart:'M3 3v18h18M7 15l4-5 3 3 6-7',book:'M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14',cal:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',chat:'M4 4h16v12H10l-5 5v-5H4z',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',filter:'M3 5h18l-7 8v7l-4-2v-5z',list:'M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2',file:'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',pie:'M12 3v9h9A9 9 0 1112 3zM16 3a9 9 0 015 5h-5z',table:'M3 4h18v16H3zM3 10h18M9 4v16',swap:'M4 8h15l-4-4M20 16H5l4 4',shield:'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z',video:'M3 6h12v12H3zM15 10l6-3v10l-6-3',mic:'M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v4',calc:'M5 2h14v20H5zM8 6h8M8 11h1M12 11h1M16 11h0M8 15h1M12 15h1M16 15h0M8 18h1M12 18h5',lock:'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',arrow:'M5 12h14M13 6l6 6-6 6',check:'M4 12l5 6L20 6',x:'M5 5l14 14M19 5L5 19',star:'M12 3l2.7 6 6.3.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.300 1.300-6.300L3 9.700 9.300 9z',globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',menu:'M4 7h16M4 12h16M4 17h16',sun:'M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const logo=(sub,to='#/')=>`<a class="logo" href="${to}" aria-label="Aeon Nimbus"><b>A</b><span>Aeon Nimbus<small>${sub}</small></span></a>`;

/* ── Positions built from individual lots ────────────────── */
DATA.calls.forEach(c=>{if(c.t==='NU')c.th=NUTHESIS;if(c.t==='ORCL'&&!c.x)c.th=ORCLTHESIS;if(c.t==='NFLX')c.th=NFLXTHESIS});
/* First close at or beyond a level since the position took its present form */
const reached=(t,s,g,from)=>{const y=X.px?.[t]?.y,D=X.days;if(!y)return null;const f=STOPS.filter(c=>c[1]===t).map(c=>c[0]).concat(from).sort().at(-1),o=D.length-y.length;for(let i=0;i<y.length;i++){const d=D[i+o];if(d>f&&y[i]!=null&&(y[i]<=s||y[i]>=g))return{d,v:y[i],k:y[i]<=s?'stop':'target'}}return null};
const POS=(()=>{const g={};DATA.calls.forEach(c=>{(g[c.x?(c.b||c.k):'open-'+c.t]??=[]).push(c)});
 return Object.values(g).map(L=>{const z=L.reduce((a,c)=>a+c.z,0),e=L.reduce((a,c)=>a+c.e*c.z,0)/z,f=L[0],o=!f.x,last=o?LAST[f.t]:f.x,ret=(last/e-1)*100;
  return{t:f.t,n:CO[f.t][0],lots:L,open:o,z,e,g:f.g,s:f.s,last,ret,pnl:ret*z*CONFIG.book.aum/1e4,hit:o&&!CONFIG.kept.includes(f.t)?reached(f.t,f.s,f.g,L.map(c=>c.p).sort().at(-1)):null,p:L.map(c=>c.p).sort()[0],xd:f.xd,h:f.h,th:f.th,l:L.map(c=>c.l).find(Boolean),up:(f.g/last-1)*100}})})();
const OPEN=POS.filter(p=>p.open).sort((a,b)=>b.z-a.z||b.ret-a.ret),SHUT=POS.filter(p=>!p.open).sort((a,b)=>a.xd<b.xd?1:-1);
const inv=OPEN.reduce((a,p)=>a+p.z,0),cash=100-inv,semi=OPEN.filter(p=>SEMI.includes(p.t)).reduce((a,p)=>a+p.z,0);
const wins=SHUT.filter(p=>p.ret>0).length,avg=SHUT.reduce((a,p)=>a+p.ret,0)/SHUT.length,real=SHUT.reduce((a,p)=>a+p.pnl,0),unreal=OPEN.reduce((a,p)=>a+p.pnl,0);
const stopRisk=OPEN.reduce((a,p)=>a+p.z*(p.s/p.e-1),0);
const TK=Object.keys(CO).sort((a,b)=>{const w=t=>OPEN.find(p=>p.t===t)?.z||0;return w(b)-w(a)||CO[a][0].localeCompare(CO[b][0])});
const isOpen=t=>OPEN.some(p=>p.t===t),posOf=t=>POS.filter(p=>p.t===t).sort((a,b)=>b.open-a.open||(a.p<b.p?1:-1));
const cat=t=>/letter/i.test(t)?'Letters':/IBM Is Closed|Active Calls/.test(t)?'Portfolio':/Smart Money|discount|AI Dance|WAR OF|Cannot Decide|Regime/i.test(t)?'Macro':'Companies';
const POSTS=DATA.posts.map(p=>({...p,c:cat(p.t),t:p.t.replace(/^THE WAR OF WORRY — AND WHAT CONFIRMED IT/,'The War of Worry, and What Confirmed It').replace('LEMONADE The','Lemonade: The').replace('MARVELL TECHNOLOGY','Marvell Technology').replace('REDDIT INC -','Reddit:').replace('IREN LIMITED -','IREN:').replace('Investors Letter · Q3 2026 A quarter','Investor Letter Q3 2026: A quarter')}));
const WORDS={ORCL:/oracle/i,MELI:/mercado/i,NU:/nu hold/i,ADEA:/adeia/i,IREN:/iren/i,RDDT:/reddit/i,MRVL:/marvell/i,LMND:/lemonade/i,FN:/fabrinet/i,IBM:/ibm/i};
const postsOf=t=>POSTS.filter(p=>WORDS[t]?.test(p.t));

/* ── Drawing ─────────────────────────────────────────────── */
function treemap(items,h=400){ // squarified: returns boxes in percent
  const W=1000,H=h>450?1600:460,tot=items.reduce((a,i)=>a+i.v,0);let L=items.map(i=>({...i,a:i.v/tot*W*H})).sort((a,b)=>b.a-a.a),x=0,y=0,w=W,hh=H,out=[];
  const worst=(r,s)=>{const S=r.reduce((a,i)=>a+i.a,0);return Math.max(...r.map(i=>Math.max(s*s*i.a/(S*S),S*S/(s*s*i.a))))};
  while(L.length){const s=Math.min(w,hh);let r=[L.shift()];while(L.length&&worst([...r,L[0]],s)<=worst(r,s))r.push(L.shift());
    const S=r.reduce((a,i)=>a+i.a,0),d=S/s;let o=0;r.forEach(i=>{const len=i.a/d;out.push(w>=hh?{...i,x,y:y+o,w:d,h:len}:{...i,x:x+o,y,w:len,h:d});o+=len});if(w>=hh){x+=d;w-=d}else{y+=d;hh-=d}}
  return out.map(i=>({...i,x:i.x/W*100,w:i.w/W*100,y:i.y/H*100,h:i.h/H*100}))}
const mapHTML=(items,cap)=>`<div class="map">${treemap(items,innerWidth<821?520:400).map(i=>{const a=Math.min(.75,.14+Math.abs(i.c)/cap*.6).toFixed(2);const tiny=i.w<11||i.h<14;return`<button ${i.no?"disabled":i.go?`data-go="#/company/${i.k}"`:`data-sig="${esc(i.k)}"`} aria-label="${esc(i.k+' '+i.big+' '+i.sm)}" title="${esc(i.k+' · '+i.big+' · '+i.sm)}" style="left:${i.x}%;top:${i.y}%;width:${i.w}%;height:${i.h}%;background:rgba(var(${i.c>=0?'--up-bg':'--down-bg'}),${a});${tiny?'padding:5px 7px':''}"><b style="${tiny?'font-size:12px':''}">${esc(i.k)}</b>${tiny?'':`<span><span class="num">${i.big}</span><br><small>${i.sm}</small></span>`}</button>`}).join('')}</div>`;
function rangeBar(p){const lo=Math.min(p.s,p.last)*.96,hi=Math.max(p.g,p.last)*1.02,f=v=>(v-lo)/(hi-lo)*100,a=f(Math.min(p.e,p.last)),b=f(Math.max(p.e,p.last)),near=(x,y)=>Math.abs(f(x)-f(y))<24;
  const edge=v=>{const q=f(v);return q<9?'transform:translateX(-10%)':q>91?'transform:translateX(-90%)':''};const m=(v,l,k)=>`<span class="${k}" style="left:${f(v)}%;${edge(v)}">${usd(v,v>=1000?0:2)}<small>${l}</small></span>`;
  const up2=near(p.e,p.s)&&Math.abs(f(p.e)-f(p.last))<30;return`<div class="range${up2?' two':''}"><i style="left:${a}%;width:${b-a}%;background:var(${p.ret>=0?'--up':'--down'})"></i>${[p.s,p.e,p.g,p.last].map(v=>`<b style="left:${f(v)}%"></b>`).join('')}${m(p.s,'Stop','b')}${m(p.e,'Entry',near(p.e,p.s)?(up2?'t t2':'t'):'b')}${m(p.g,'Target','b')}${m(p.last,p.open?'Last':'Exit','t')}</div>`}
function curve(){const S=[...SHUT].reverse();let c=0;const pts=S.map(p=>({p,v:c+=p.pnl/1e3}));const W=700,H=230,t0=+new Date('2026-05-25'),t1=+new Date('2026-12-05'),mx=2700,X=d=>48+(+new Date(d)-t0)/(t1-t0)*(W-60),Y=v=>H-28-v/mx*(H-48);
  let d=`M${X('2026-05-25')},${Y(0)}`,pv=0;pts.forEach(q=>{d+=`H${X(q.p.xd)}V${Y(q.v)}`;pv=q.v});d+=`H${W-12}`;
  return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block" role="img" aria-label="Realised profit by closing date, ending at ${money(real)}">${[0,1000,2000].map(v=>`<line x1="48" x2="${W-12}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="0" y="${Y(v)+4}" fill="var(--ink3)" font-size="12">$${v/1000}M</text>`).join('')}<path d="${d}" fill="none" stroke="var(--gold2)" stroke-width="2"/>${pts.map(q=>`<circle cx="${X(q.p.xd)}" cy="${Y(q.v)}" r="4.500" fill="var(${q.p.ret>0?'--up':'--down'})" stroke="var(--bg1)" stroke-width="1.500"><title>${q.p.t} closed ${dt(q.p.xd)}: ${money(q.p.pnl)}</title></circle>`).join('')}${['06','08','10','12'].map((m,i)=>`<text x="${X('2026-'+m+'-01')}" y="${H-6}" fill="var(--ink3)" font-size="12" text-anchor="middle">${['Jun','Aug','Oct','Dec'][i]}</text>`).join('')}</svg>`}
