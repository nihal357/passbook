// Recurring expenses, search, budget alerts, savings goals, trends and app lock.
const card=(h)=>`<div class="card">${h}</div>`;
let query='';
function alerts(){const l=inM(db.exp,M());return CATS.map(c=>{const b=db.bud[c],s=sum(l.filter(x=>x.c===c));
  return b&&s>=b*.8?`<div class="row ${s>b?'bad':''}">${svg('M12 3l10 18H2z|M12 10v4|M12 18h.1')} ${c}: ${s>b?'over limit':Math.round(s/b*100)+'% used'} (${R(s)} of ${R(b)})</div>`:''}).join('')}
function found(){const q=query.trim().toLowerCase();if(!q)return'';
  const l=db.exp.filter(x=>`${x.n} ${x.c} ${x.a} ${x.d}`.toLowerCase().includes(q.replace(/[₹,]/g,''))).sort((a,b)=>b.d.localeCompare(a.d));
  return `<p><small>${l.length} found, total ${R(sum(l))}${l.length>50?', showing latest 50':''}</small></p>`+l.slice(0,50).map(x=>row(`${esc(x.n||x.c)} <small>${esc(x.d)} ${esc(x.c)}</small><br>${btn('edit',x.id,'Edit')}${btn('del',x.id,'Delete')}`,R(x.a))).join('')}
const base={...views};
views.Expenses=()=>{let h=base.Expenses();if(imp)return h;
  const m=M(),rec=db.rec||[],due=m<=today().slice(0,7)?rec.filter(r=>!db.exp.some(x=>x.rid===r.id&&x.d.startsWith(m))):[],a=alerts();
  const top=(a?card(a):'')+(due.length?card('<b>Recurring, not yet added</b>'+due.map(r=>row(`${esc(r.n)} <small>day ${+r.day}</small><br>${btn('recadd',r.id,'Add')}`,R(r.a))).join('')):'')
    +card(`<label>Search all months<input id="q" type="search" placeholder="Name, note or amount" value="${esc(query)}"></label><div id="found">${found()}</div>`);
  return h.replace('<form id="exp">',()=>top+'<form id="exp">')+`<h2>Recurring expenses</h2>`+(rec.length?card(rec.map(r=>row(`${esc(r.n)} <small>${esc(r.c)}, day ${+r.day}</small><br>${btn('recdel',r.id,'Stop')}`,R(r.a))).join('')):'')
    +`<form id="rec">${field('Name (rent, EMI, bill)','n','required')}${field('Amount (₹)','a',money+' required')}<label>Category<select name="c">${opts(CATS,'Rent')}</select></label>${field('Day of month','day','type="number" min="1" max="31" required')}<button class="main wide">Add recurring</button></form>`};
views.Budget=()=>{const a=alerts();return (a?card(a):'')+base.Budget()};
views.Savings=()=>base.Savings()+'<h2>Goals</h2>'+(db.goals||[]).map(g=>card(row(esc(g.n),`${R(g.saved)} of ${R(g.target)}`)+`<progress max="${+g.target}" value="${+g.saved}"></progress>${g.saved>=g.target?'<p class="good">Goal reached 🎉</p>':''}${btn('goaladd',g.id,'Add money')}${btn('goaldel',g.id,'Delete')}`)).join('')
  +`<form id="goal">${field('Goal name','n','required')}${field('Target (₹)','target',money+' required')}<button class="main wide">Add goal</button></form>`;
views.Summary=()=>{const [y,mo]=M().split('-').map(Number);
  const data=[5,4,3,2,1,0].map(k=>{const d=new Date(y,mo-1-k,1),m=d.toLocaleDateString('en-CA').slice(0,7),spent=sum(inM(db.exp,m)),inc=db.inc[m]||0;return{label:d.toLocaleDateString('en-IN',{month:'short'}),v:[inc,spent,inc?inc-spent:0]}});
  const max=Math.max(1,...data.flatMap(d=>d.v)),col=['#3b7dd8','#e9a23b','#2a9d70'],names=['Income','Spent','Saved'];
  return base.Summary()+report()+'<h2>Last six months</h2>'+card(`<div style="display:flex;gap:8px;align-items:flex-end">${data.map(d=>`<div style="flex:1;text-align:center"><div style="display:flex;gap:2px;height:120px;align-items:flex-end">${d.v.map((v,i)=>`<div style="flex:1;height:${Math.max(0,v)/max*100}%;background:${col[i]}"></div>`).join('')}</div><small>${d.label}</small></div>`).join('')}</div><p>${names.map((n,i)=>`<span style="border-left:10px solid ${col[i]};padding:0 10px 0 4px">${n}</span>`).join('')}</p>`
    +data.filter(d=>d.v.some(Boolean)).map(d=>row(d.label,`<small>${d.v.map((v,i)=>names[i]+' '+R(v)).join('<br>')}</small>`)).join(''))};
// CSV export, backup sharing and month-end report.
function download(file){const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click()}
function csv(){const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const rows=[['Date','Category','Note','Amount'],...[...db.exp].sort((a,b)=>a.d.localeCompare(b.d)).map(x=>[x.d,x.c,x.n,x.a])];
  download(new File(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],`bachat-expenses-${today()}.csv`,{type:'text/csv'}))}
async function share(){const done=()=>{db.backup=Date.now();save();render()};
  const file=new File([JSON.stringify(db)],`bachat-backup-${today()}.txt`,{type:'text/plain'});
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Bachat Book backup'});done()}catch(e){if(e.name!=='AbortError'){download(file);done()}}}
  else{download(file);done();toast('Backup downloaded')}}
function report(){const m=M(),[y,mo]=m.split('-').map(Number),prev=new Date(y,mo-2,1).toLocaleDateString('en-CA').slice(0,7);
  const now=inM(db.exp,m),old=inM(db.exp,prev),t=sum(now),p=sum(old);if(!t)return'';
  const top=CATS.map(c=>[c,sum(now.filter(x=>x.c===c)),sum(old.filter(x=>x.c===c))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3),big=now.reduce((a,b)=>b.a>a.a?b:a);
  const diff=(a,b)=>a===b?'same as last month':R(Math.abs(a-b))+(a>b?' more':' less')+' than last month';
  return `<h2>${m===today().slice(0,7)?'Month so far':'Month-end report'}</h2>`+card(`<p>Spent <b>${R(t)}</b>${p?', '+diff(t,p):'. No expenses last month to compare.'}</p><b>Top spending</b>`
    +top.map(([c,a,b])=>row(`${ICON[c]} ${c}${p?` <small>${diff(a,b)}</small>`:''}`,R(a))).join('')+row(`Biggest payment <small>${esc(big.n||big.c)}, ${esc(big.d)}</small>`,R(big.a)))}
// App lock. The PIN hash stays on this device and is not part of backups.
const PIN='bachat-pin';
const hash=async p=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bachat:'+p)))].join('.');
const getPin=()=>{try{return localStorage.getItem(PIN)}catch(e){return null}};
function lock(){if(!getPin()||$('#lock'))return;const d=document.createElement('div');d.id='lock';
  d.style.cssText='position:fixed;inset:0;z-index:99;background:#173a5e;color:#fff;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center';
  d.innerHTML='<b>Bachat Book is locked</b><input type="password" inputmode="numeric" maxlength="6" aria-label="PIN" placeholder="PIN"><span role="status"></span>';
  document.body.append(d);const i=d.querySelector('input'),apart=on=>['header','main','nav'].forEach(s=>$(s).inert=on);apart(true);i.focus();
  i.oninput=async()=>{if(i.value.length<4)return;if(await hash(i.value)===getPin()){d.remove();apart(false)}else if(i.value.length===6){i.value='';d.querySelector('span').textContent='Wrong PIN'}}}
let away=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else if(away&&Date.now()-away>60000)lock()});
const plain=render;
render=()=>{plain();
  if(Date.now()-db.backup>30*864e5&&(db.exp.length||db.tx.length))$('#view').insertAdjacentHTML('afterbegin',card(`${svg('M12 3l10 18H2z|M12 10v4|M12 18h.1')} ${db.backup?'Last backup was '+Math.floor((Date.now()-db.backup)/864e5)+' days ago.':'You have not backed up yet.'}<br>${btn('share','','Share backup')}`));  if(!settings)return;
  const group=(title,h,note='')=>`<h2>${title}</h2>${note?`<p><small>${note}</small></p>`:''}${card(h)}`;
  $('#view').innerHTML=`<div class="row"><b>Settings</b>${btn('closeset','','✕ Close')}</div>`
    +group('Backup',btn('share','','Share backup')+btn('export','','Export backup')+btn('import','','Import backup')+'<input type="file" id="file" accept=".json,.txt,application/json,text/plain" hidden>','Saves all your data, except the PIN.')
    +group('Excel',btn('csv','','Export expenses as CSV'))+group('Privacy',btn('pin','',getPin()?'Turn off PIN':'Set PIN'));
  document.querySelectorAll('nav [aria-current]').forEach(b=>b.removeAttribute('aria-current'))};
let settings=false;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tab&&settings){settings=false;render()}
  else if(b.dataset.act==='settings'||b.dataset.act==='closeset'){settings=b.dataset.act==='settings';render();scrollTo(0,0)}});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;$('#found').innerHTML=found()}});
document.addEventListener('submit',e=>{const f=e.target,d=Object.fromEntries(new FormData(f));
  if(f.id==='rec')(db.rec=db.rec||[]).push({id:uid(),n:d.n.trim(),a:+d.a,c:d.c,day:+d.day});
  else if(f.id==='goal')(db.goals=db.goals||[]).push({id:uid(),n:d.n.trim(),target:+d.target,saved:0});
  else return;save();render()});
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b)return;const {act,id}=b.dataset;
  if(act==='share')return share();
  if(act==='csv')return csv();
  if(act==='recadd'){const r=db.rec.find(x=>x.id===id),m=M(),[y,mo]=m.split('-').map(Number),day=Math.min(r.day,new Date(y,mo,0).getDate());
    if(db.exp.some(x=>x.rid===id&&x.d.startsWith(m)))return;db.exp.push({id:uid(),a:r.a,c:r.c,n:r.n,d:`${m}-${String(day).padStart(2,'0')}`,rid:id});toast('Added ✓')}
  else if(act==='recdel'&&confirm('Stop this recurring expense? Past entries stay.'))db.rec=db.rec.filter(x=>x.id!==id);
  else if(act==='goaladd'){const n=+prompt('Amount to add in ₹ (minus to take out)');if(!n)return;const g=db.goals.find(x=>x.id===id);g.saved=Math.max(0,g.saved+n)}
  else if(act==='goaldel'&&confirm('Delete this goal?'))db.goals=db.goals.filter(x=>x.id!==id);
  else if(act==='pin'){
    if(getPin()){const p=prompt('Enter your current PIN to turn it off');if(p===null)return;if(await hash(p)!==getPin())return alert('Wrong PIN.');localStorage.removeItem(PIN)}
    else{const p=prompt('Choose a PIN of 4 to 6 digits. There is no way to recover it.');if(p===null)return;if(!/^\d{4,6}$/.test(p))return alert('Use 4 to 6 digits.');if(prompt('Enter the PIN again')!==p)return alert('The PINs did not match.');localStorage.setItem(PIN,await hash(p))}
    return render()}
  else return;save();render()});
// Design: matching icons, + button sheet, compact header, tap-to-edit, colours, empty screens.
const svg=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p.split('|').map(d=>`<path d="${d}"/>`).join('')}</svg>`;
Object.entries({Food:'M7 3v18|M4 3v5a3 3 0 0 0 6 0V3|M18 21V3c-3 2-4 6-3 10h3',Groceries:'M3 4h3l2 11h10l2-8H7|M9 20h.1|M17 20h.1',Rent:'M3 11l9-8 9 8|M5 10v11h14V10',
Travel:'M5 17V6c0-4 14-4 14 0v11z|M5 11h14|M8 20v-3|M16 20v-3',Bills:'M13 2L4 14h7l-1 8 9-12h-7z',Shopping:'M5 8h14l-1 13H6z|M9 8V6a3 3 0 0 1 6 0v2',Health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
Education:'M2 9l10-5 10 5-10 5z|M6 11v5c3 3 9 3 12 0v-5',EMI:'M3 9l9-6 9 6z|M6 12v6|M12 12v6|M18 12v6|M3 21h18',Other:'M5 12h.1|M12 12h.1|M19 12h.1',
Expenses:'M6 3h12v18l-3-2-3 2-3-2-3 2z|M9 8h6|M9 12h6',Summary:'M5 21V11|M12 21V4|M19 21v-7',Budget:'M12 3a9 9 0 1 0 9 9|M12 8a4 4 0 1 0 4 4|M12 12l8-8',
Savings:'M4 7h16v13H4z|M4 7l11-4v4|M16 13h.1',Invest:'M3 17l6-6 4 4 8-8|M15 7h6v6'}).forEach(([k,p])=>ICON[k]=svg(p));
const GEAR=svg('M4 7h16|M4 17h16|M9 4v6|M15 14v6');
let sheet=false;
const bar=document.createElement('span');bar.id='bar';
bar.innerHTML=`<span class="step"><button type="button" data-step="-1" aria-label="Previous month">${svg('M15 5l-7 7 7 7')}</button><b id="mlabel"></b><button type="button" data-step="1" aria-label="Next month">${svg('M9 5l7 7-7 7')}</button></span><button type="button" data-act="settings" aria-label="Settings">${GEAR}</button>`;
document.querySelector('header [data-act=settings]')?.remove();$('header>span').hidden=true;$('header').append(bar);
function empty(text,label,go){const el=[...document.querySelectorAll('#view .card, #view p')].find(e=>e.textContent.trim()===text);if(!el)return;
  el.classList.add('empty');el.innerHTML=`${svg('M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z|M5 19a2 2 0 0 1 2-2h12|M9 8h6')}<p>${text.replace(' above','')}</p><button type="button" class="main" data-go="${go}">${label}</button>`}
function decorate(){const [y,m]=M().split('-').map(Number);
  $('#mlabel').textContent=new Date(y,m-1,1).toLocaleDateString('en-IN',{month:'short',year:'numeric'});
  document.documentElement.dataset.accent=db.accent||'Blue';
  const form=$('#exp'),on=tab==='Expenses'&&!settings&&!imp;if(!on||!form)sheet=false;
  document.body.classList.toggle('sheet',sheet);
  if(form)form.insertAdjacentHTML('afterbegin',`<div class="wide row"><b>${edit?'Edit expense':'Add expense'}</b><button type="button" class="mini" data-go="close">✕ Close</button></div>`);
  if(on)$('#view').insertAdjacentHTML('beforeend','<button type="button" class="fab" data-go="add" aria-label="Add expense">+</button>');
  document.querySelectorAll('#view .row').forEach(r=>{if(r.querySelector('[data-act=edit]'))r.tabIndex=0});
  empty('No expenses yet. Add your first one above.','Add expense','add');
  empty('No expenses this month.','Add expense','add');
  empty('Nothing added for this month.','Add investment','invest');
  empty('Enter this month’s income to see your savings.','Enter income','inc');
  if(settings){const pick=(title,attr,list,cur)=>`<h2>${title}</h2><div class="card">${list.map(v=>`<button type="button" class="mini" data-${attr}="${v}" aria-pressed="${v===cur}">${v}</button>`).join('')}</div>`;
    $('#view').insertAdjacentHTML('beforeend',pick('Appearance','look',['Auto','Light','Dark'],db.theme||'Auto')+pick('Colour','accent',['Blue','Green','Purple'],db.accent||'Blue'))}}
const before=render;render=()=>{before();decorate()};
const toRow=e=>e.target.closest('.row')?.querySelector('[data-act=edit]')&&e.target.closest('.row');
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('row'))toRow(e).classList.toggle('show');
  if(e.key==='Escape'&&sheet){sheet=false;edit=null;render()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');
  if(!b){const r=toRow(e);if(r)r.classList.toggle('show');return}
  const {step,go,look,accent,act,tab:t}=b.dataset;
  if(step){const [y,m]=M().split('-').map(Number);$('#month').value=new Date(y,m-1+ +step,1).toLocaleDateString('en-CA').slice(0,7);$('#month').dispatchEvent(new Event('change',{bubbles:true}))}
  else if(look||accent){if(look)db.theme=look;else db.accent=accent;save();render()}
  else if(go==='add'){if(tab!=='Expenses'){tab='Expenses'}edit=null;sheet=true;render();$('#exp [name=a]').focus()}
  else if(go==='close'){sheet=false;edit=null;render()}
  else if(go){$(`#${go} [name=a]`).focus()}
  else if(act==='edit'&&tab==='Expenses'){sheet=true;render()}
  else if(t&&sheet){sheet=false;render()}});
document.addEventListener('submit',e=>{if(e.target.id==='exp'&&+new FormData(e.target).get('a')>0){sheet=false;render()}});
// Budget and Savings layouts.
const meter=(v,max,tone='')=>`<div class="meter ${tone}"><i style="width:${max>0?Math.min(100,Math.max(0,v/max*100)):0}%"></i></div>`;
const tile=(label,n)=>`<div class="tile"><small>${label}</small><b>${R(n)}</b></div>`;
views.Budget=()=>{const m=M(),l=inM(db.exp,m),spent=sum(l),total=CATS.reduce((t,c)=>t+(db.bud[c]||0),0),left=total-spent;
  const [y,mo]=m.split('-').map(Number),days=new Date(y,mo,0).getDate()-+today().slice(8)+1;
  const note=!total?'Set limits below to start.':left<0?`Over budget by ${R(-left)}`:`${R(left)} left`+(m===today().slice(0,7)?`, about ${R(Math.floor(left/days))} a day`:'');
  const state=(s,b)=>!b?'':s>b?'over':s>=b*.8?'near':'ok';
  const order=[...CATS].sort((a,b)=>(db.bud[b]?1:0)-(db.bud[a]?1:0));
  return `<div class="hero">Spent of ${R(total)} budget<div class="big">${R(spent)}</div>${meter(spent,total,left<0?'over':'')}${note}</div>
  <form id="bud">${order.map(c=>{const s=sum(l.filter(x=>x.c===c)),b=db.bud[c]||0,st=state(s,b);
    return `<div class="wide line"><span class="dot">${ICON[c]}</span><div><b>${c}</b><small class="${st}">${R(s)} spent${st==='over'?', over by '+R(s-b):b?', '+R(b-s)+' left':''}</small></div><input name="${c}" ${money} value="${b||''}" placeholder="Limit" aria-label="${c} limit">${b?meter(s,b,st):''}</div>`}).join('')}<button class="main wide">Save budget</button></form>`};
views.Savings=()=>{const m=M(),inc=db.inc[m]||0,spent=sum(inM(db.exp,m)),saved=inc-spent,inv=sum(inM(db.tx,m)),pct=inc?Math.round(saved/inc*100):0;
  const months=[...new Set([...Object.keys(db.inc),...db.exp.map(x=>x.d.slice(0,7))])].filter(k=>db.inc[k]).sort().reverse().slice(0,6);
  const name=k=>new Date(k+'-01T00:00').toLocaleDateString('en-IN',{month:'short',year:'numeric'});
  return `<div class="hero center">${inc?`<div class="ring" style="--p:${Math.max(0,Math.min(100,pct))}"><span>${pct}%</span></div>Saved this month<div class="big">${R(saved)}</div>${saved<0?'You spent more than you earned.':'Left after investing: '+R(saved-inv)}`:'Add this month’s income below to see your savings.'}</div>
  <div class="tiles">${tile('Income',inc)}${tile('Spent',spent)}${tile('Invested',inv)}</div>
  <details class="card" ${inc?'':'open'}><summary>${inc?'Change income':'Add income'}</summary><form id="inc">${field('Income for this month (₹)','a',money+' required',inc||'')}<button class="main">Save income</button></form></details>
  ${months.length?`<h2>Month by month</h2><div class="card">${months.map(k=>{const s=db.inc[k]-sum(inM(db.exp,k));return row(name(k),R(s),tone(s))+meter(s,db.inc[k],'ok')}).join('')}</div>`:''}
  <h2>Goals</h2>${(db.goals||[]).map(g=>{const p=g.target?Math.min(100,Math.round(g.saved/g.target*100)):0;return `<div class="card">${row(`<b>${esc(g.n)}</b>`,p+'%')}${meter(g.saved,g.target,'ok')}<small>${R(g.saved)} of ${R(g.target)}${g.saved>=g.target?', goal reached':', '+R(g.target-g.saved)+' to go'}</small><br>${btn('goaladd',g.id,'Add money')}${btn('goaldel',g.id,'Delete')}</div>`}).join('')}
  <details class="card" ${(db.goals||[]).length?'':'open'}><summary>New goal</summary><form id="goal">${field('Goal name','n','required')}${field('Target (₹)','target',money+' required')}<button class="main wide">Add goal</button></form></details>`};
render();lock();
