const KEY='passbook-v1',CATS=['Food','Groceries','Rent','Travel','Bills','Shopping','Health','Education','EMI','Other'],TYPES=['SIP / Mutual fund','Stocks','FD','RD','PPF','NPS','Gold','Other'];
const ICON={Food:'🍛',Groceries:'🛒',Rent:'🏠',Travel:'🛺',Bills:'💡',Shopping:'🛍️',Health:'💊',Education:'📚',EMI:'🏦',Other:'✨',Expenses:'🧾',Summary:'📊',Budget:'🎯',Savings:'💰',Invest:'📈'};
const CATC={Food:'#c2520a',Groceries:'#237a35',Rent:'#8a5a36',Travel:'#1767b3',Bills:'#8a6d00',Shopping:'#b0307a',Health:'#c92a5a',Education:'#0b7285',EMI:'#4c5fd5',Other:'#5f6b7a',Stay:'#7048e8',Activities:'#a03aa8'}; // one colour per category
const COL=['#2a9d70','#3b7dd8','#e9a23b','#d9534f','#8a63d2','#16a3b5','#d8649a','#7a8f2a','#a0704f','#7b8794'];
let filter='',timer,imp=null;const opened={};
document.addEventListener('toggle',e=>{if(e.target.dataset?.d)opened[e.target.dataset.d]=e.target.open},true);const toast=t=>{const e=document.querySelector('#toast');e.textContent=t;e.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>e.classList.remove('on'),2000)};
const hero=(label,n,extra='')=>`<div class="hero">${label}<div class="big">${R(n)}</div>${extra}</div>`;
const METHODS=['UPI','Cash','Debit card','Credit card','Bank transfer','Other'];
const blank=()=>({v:1,exp:[],inc:{},bud:{},inv:[],tx:[],backup:0});
const $=s=>document.querySelector(s),today=()=>new Date().toLocaleDateString('en-CA'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const R=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2}).format(n);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sum=a=>a.reduce((t,x)=>t+Math.round(x.a*100),0)/100;
let db=blank(),broken=false,tab='Expenses',edit=null;
try{const s=localStorage.getItem(KEY);if(s)db={...blank(),...JSON.parse(s)}}catch(e){broken=true}
function save(){if(broken){alert('Saved data could not be read, so nothing was changed. Import a backup.');return}
try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Could not save. Check phone storage.')}}
const M=()=>$('#month').value,inM=(l,m)=>l.filter(x=>x.d.startsWith(m));
const opts=(l,v)=>l.map(c=>`<option ${c===v?'selected':''}>${c}</option>`).join('');
const field=(label,name,attr,val='')=>`<label>${label}<input name="${name}" ${attr} value="${esc(val)}"></label>`;
const money='type="number" step="0.01" min="0" inputmode="decimal"';
const row=(l,r,c='')=>`<div class="row"><span>${l}</span><b class="${c}">${r}</b></div>`;
const btn=(act,id,text)=>`<button type="button" class="mini" data-act="${act}" data-id="${esc(id)}">${text}</button>`;
const tone=n=>n<0?'bad':'good';
const views={
Expenses(){if(imp)return `<h2>Check ${imp.length} payments</h2><p><small>Untick own-account transfers and SIPs tracked in Invest. Possible repeats of entries you typed start unticked.</small></p><form id="pick">${imp.map((x,i)=>`<div class="card wide"><div class="row"><span><input type="checkbox" name="use${i}" ${x.use?'checked':''} aria-label="Include"> ${esc(x.n)} <small>${x.d}</small></span><b>${R(x.a)}</b></div><select name="cat${i}" aria-label="Category">${opts(CATS,x.c)}</select></div>`).join('')}<button class="main">Add ticked</button><button type="button" data-act="cancel">Cancel</button></form>`;
const l=inM(db.exp,M()).sort((a,b)=>b.d.localeCompare(a.d)),e=db.exp.find(x=>x.id===edit)||{};
const bt=CATS.reduce((t,c)=>t+(db.bud[c]||0),0),sp=sum(l),shown=filter?l.filter(x=>x.c===filter):l;
return hero('Spent this month',sp,bt?`<progress max="${bt}" value="${sp}"></progress>${sp>bt?'Over budget by '+R(sp-bt):R(bt-sp)+' left to spend'}`:'Set a budget to track what is left.')+`<div class="card">${btn('pdfpick','','Import PhonePe statement')}<input type="file" id="pdf" accept=".pdf,application/pdf" hidden></div><form id="exp">${field('Amount (₹)','a',money+' required',e.a)}${field('Date','d','type="date" required',e.d||today())}<div class="chips wide" role="radiogroup" aria-label="Category">${CATS.map(c=>`<label><input type="radio" name="c" value="${c}" ${c===(e.c||'Food')?'checked':''}><span>${ICON[c]} ${c}</span></label>`).join('')}</div><label>Paid by<select name="m">${e.id&&!e.m?'<option value="">Not set</option>':''}${opts(METHODS,e.m)}</select></label>${field('Note','n','',e.n)}<button class="main wide">${e.id?'Save changes':'Add expense'}</button></form>
<div class="card">${filter?`Showing ${esc(filter)} ${btn('all','','Show all')}`:''}${[...new Set(shown.map(x=>x.d))].map((d,i)=>{const g=shown.filter(x=>x.d===d);return `<details data-d="${esc(d)}" ${filter||(opened[d]??i===0)?'open':''}><summary class="row"><span>${new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',weekday:'short'})} <small>(${g.length})</small></span><b>${R(sum(g))}</b></summary>${g.map(x=>row(`${ICON[x.c]||'✨'} ${esc(x.c)} <small>${esc([x.m,x.n].filter(Boolean).join(' · '))}</small><br>${btn('edit',x.id,'Edit')}${btn('del',x.id,'Delete')}`,R(x.a))).join('')}</details>`}).join('')||'<p>No expenses yet. Add your first one above.</p>'}</div>`},
Summary(){const l=inM(db.exp,M()),t=sum(l),by=CATS.map(c=>[c,sum(l.filter(x=>x.c===c))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),inc=db.inc[M()]||0;
let at=0;const slices=by.map(([c,a],i)=>`${CATC[c]||COL[i]} ${at/t*100}% ${(at+=a)/t*100}%`).join();
return hero('Spent this month',t)+`<div class="card">${row('Income',R(inc))}${row('Expenses',R(t))}${row('Saved',R(inc-t),tone(inc-t))}${row('Invested',R(sum(inM(db.tx,M()))))}${row('Left after investing',R(inc-t-sum(inM(db.tx,M()))),tone(inc-t-sum(inM(db.tx,M()))))}</div><h2>Where it went</h2><div class="card">${by.length?`<div class="donut" style="background:conic-gradient(${slices})"></div><small>Tap a category to see its expenses.</small>`:''}${by.map(([c,a],i)=>`<button class="legend" data-act="cat" data-id="${c}"><span style="border-left:6px solid ${CATC[c]||COL[i]};padding-left:8px">${ICON[c]} ${c} <small>${Math.round(a/t*100)}%</small></span><b>${R(a)}</b></button>`).join('')||'No expenses this month.'}</div>`},
Budget(){const l=inM(db.exp,M()),total=CATS.reduce((s,c)=>s+(db.bud[c]||0),0);
return `<div class="card">${row('Total budget',R(total))}${row('Spent',R(sum(l)))}${total?row('Remaining',R(total-sum(l)),tone(total-sum(l))):''}</div><p><small>Limits apply to every month. Leave blank for no limit.</small></p>
<form id="bud">${CATS.map(c=>{const s=sum(l.filter(x=>x.c===c)),b=db.bud[c]||0;return `<label>${c}<input name="${c}" ${money} value="${b||''}"><span class="${b&&s>b?'bad':''}">${R(s)} spent${b&&s>b?', over limit':''}</span>${b?`<progress max="${b}" value="${s}"></progress>`:''}</label>`}).join('')}<button class="main wide">Save budget</button></form>`},
Savings(){const inc=db.inc[M()]||0,saved=inc-sum(inM(db.exp,M())),iv=sum(inM(db.tx,M()));
const months=[...new Set([...Object.keys(db.inc),...db.exp.map(x=>x.d.slice(0,7))])].sort().reverse();
return `<form id="inc">${field('Income for this month (₹)','a',money+' required',inc||'')}<button class="main">Save income</button></form>
<div class="card">${inc?`Saved this month<div class="big ${tone(saved)}">${R(saved)}</div>${row('Invested out of this',R(iv))}${row('Left over',R(saved-iv),tone(saved-iv))}`:'Enter this month’s income to see your savings.'}</div>
<h2>Month by month</h2><div class="card">${months.map(m=>{const i=db.inc[m],s=(i||0)-sum(inM(db.exp,m));return row(m,i?R(s):'Income not entered',i?tone(s):'')}).join('')||'Nothing yet.'}</div>`},
Invest(){const m=M(),kind=x=>x.type||db.inv.find(i=>i.id===x.inv)?.type||'Other',list=inM(db.tx,m).sort((a,b)=>b.d.localeCompare(a.d)),before=db.inv.reduce((s,i)=>s+(i.open||0),0);
const [y,mo]=m.split('-').map(Number),prev=new Date(y,mo-2,1).toLocaleDateString('en-CA').slice(0,7),key=x=>kind(x)+'|'+x.a,left=list.map(key);
const again=inM(db.tx,prev).filter(x=>{const k=left.indexOf(key(x));if(k<0)return x.a>0;left.splice(k,1);return false});
return hero('Invested this month',sum(list),'Total so far: '+R(sum(db.tx)+before))
+`<form id="invest">${field('Amount (₹)','a',money+' required')}<label>Type<select name="type">${opts(TYPES)}</select></label>${field('Date','d','type="date" required',m===today().slice(0,7)?today():m+'-01')}<button class="main">Add</button></form>`
+(again.length?`<h2>Same as last month?</h2><div class="card">${again.map(x=>row(`${esc(kind(x))}<br>${btn('again',x.id,'Add')}`,R(x.a))).join('')}</div>`:'')
+`<h2>This month</h2><div class="card">${list.map(x=>row(`${esc(kind(x))} <small>${x.d}</small><br>${btn('deltx',x.id,'Remove')}`,R(x.a))).join('')||'Nothing added for this month.'}</div>`}};
const dq=matchMedia('(prefers-color-scheme: dark)');
function theme(){const t=['Light','Dark'].includes(db.theme)?db.theme:'Auto';$('#theme').value=t;document.documentElement.dataset.theme=t==='Dark'||(t==='Auto'&&dq.matches)?'dark':'light'}
dq.addEventListener('change',theme);
function render(){theme();$('#view').innerHTML=(broken?'<p class="bad">Saved data could not be read. Import a backup.</p>':'')+views[tab]();
$('#nav').innerHTML=Object.keys(views).map(n=>`<button data-tab="${n}" ${n===tab?'aria-current="page"':''}><i aria-hidden="true">${ICON[n]}</i>${n}</button>`).join('')}
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,d=Object.fromEntries(new FormData(f));
if(f.id==='exp'){const x={id:edit||uid(),a:+d.a,d:d.d,c:d.c,m:d.m,n:d.n.trim()};if(!(x.a>0))return alert('Enter an amount above zero.');const old=db.exp.find(y=>y.id===x.id);db.exp=db.exp.filter(y=>y.id!==x.id).concat({...old,...x});$('#month').value=x.d.slice(0,7)}
if(f.id==='pick'){db.payee=db.payee||{};let last;imp.forEach((x,i)=>{if(!d['use'+i])return;const c=d['cat'+i];db.payee[x.n]=c;db.exp.push({id:uid(),a:x.a,d:x.d,c,m:'UPI',n:x.n,ref:x.ref});last=x.d});if(last)$('#month').value=last.slice(0,7);imp=null}
if(f.id==='inc')db.inc[M()]=+d.a;
if(f.id==='bud')CATS.forEach(c=>db.bud[c]=+d[c]||0);
if(f.id==='invest'){if(!(+d.a>0))return alert('Enter an amount above zero.');db.tx.push({id:uid(),d:d.d,a:+d.a,type:d.type});$('#month').value=d.d.slice(0,7)}
edit=null;filter='';save();render();toast('Saved ✓')});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
if(b.dataset.tab){tab=b.dataset.tab;imp=null;edit=null;filter='';render();return scrollTo(0,0)}
const {act,id}=b.dataset;if(!act)return;
if(act==='pdfpick')return $('#pdf').click();
if(act==='cancel'){imp=null;return render()}
if(act==='cat'){filter=id;tab='Expenses';render();return scrollTo(0,0)}
if(act==='all'){filter='';return render()}
if(act==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`passbook-backup-${today()}.json`;a.click();db.backup=Date.now();save();return render()}
if(act==='import')return $('#file').click();
if(act==='edit'){edit=id;render();return $('#view form').scrollIntoView()}
if(act==='del'&&confirm('Delete this expense?'))db.exp=db.exp.filter(x=>x.id!==id);
if(act==='deltx'&&confirm('Remove this entry?'))db.tx=db.tx.filter(x=>x.id!==id);
if(act==='again'){const x=db.tx.find(t=>t.id===id),[y,mo]=M().split('-').map(Number),day=Math.min(+x.d.slice(8),new Date(y,mo,0).getDate());
db.tx.push({id:uid(),d:`${M()}-${String(day).padStart(2,'0')}`,a:x.a,type:x.type||db.inv.find(i=>i.id===x.inv)?.type||'Other'});toast('Added ✓')}
save();render()});
document.addEventListener('change',async ev=>{if(ev.target.id==='month'){edit=null;if(!M())$('#month').value=today().slice(0,7);return render()}
if(ev.target.id==='theme'){db.theme=ev.target.value;if(!broken)save();return theme()}
if(ev.target.id==='pdf'&&ev.target.files[0]){const file=ev.target.files[0];ev.target.value='';toast('Reading statement…');
try{const all=await readStatement(file),have=new Set(db.exp.map(x=>x.ref)),fresh=all.filter(x=>!have.has(x.ref));
if(!fresh.length)return alert(all.length?'All these payments are already added.':'No payments found in this PDF.');
imp=fresh.map(x=>({...x,c:CATS.includes(db.payee?.[x.n])?db.payee[x.n]:'Other',use:!db.exp.some(e=>!e.ref&&e.d===x.d&&e.a===x.a)}));tab='Expenses';render()}catch(e){alert('Could not read this PDF.')}return}
if(ev.target.id!=='file'||!ev.target.files[0])return;
try{const n=JSON.parse(await ev.target.files[0].text());
if(n.v!==1||![n.exp,n.inv,n.tx].every(Array.isArray)||![...n.exp,...n.tx].every(x=>typeof x.d==='string'&&Number.isFinite(x.a))||!okTrips(n.trips))throw 0;
if(!confirm('Replace everything on this phone with this backup?'))return;
db={...blank(),...n};broken=false;save();render();alert('Backup imported.')}catch(e){alert('This is not a valid Bachat Book backup.')}});
$('#month').value=today().slice(0,7);render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();

// Slim header once scrolled. Two different limits stop it flickering.
addEventListener('scroll',()=>{const h=document.querySelector('header'),slim=h.classList.contains('slim');
  if(scrollY>70&&!slim)h.classList.add('slim');else if(scrollY<10&&slim)h.classList.remove('slim')},{passive:true});
