// Trip budgets. Stored in db.trips and never counted in the monthly tracker.
const TCATS=['Travel','Stay','Food','Activities','Shopping','Other'];
let trip=null; // null = not in Trips, '' = list, id = one trip
const trips=()=>db.trips||(db.trips=[]);
function tally(t){const paid={},share={};t.people.forEach(p=>paid[p]=share[p]=0);
  t.exp.forEach(x=>{const c=Math.round(x.a*100),n=x.split.length;paid[x.by]+=c;x.split.forEach((p,i)=>share[p]+=Math.floor(c/n)+(i<c%n?1:0))});
  const bal=t.people.map(p=>[p,paid[p]-share[p]]),owe=bal.filter(b=>b[1]<0).map(b=>[b[0],-b[1]]),get=bal.filter(b=>b[1]>0).map(b=>[...b]),pay=[];
  for(let i=0,j=0;i<owe.length&&j<get.length;){const v=Math.min(owe[i][1],get[j][1]);pay.push([owe[i][0],get[j][0],v/100]);owe[i][1]-=v;get[j][1]-=v;if(!owe[i][1])i++;if(!get[j][1])j++}
  return {total:sum(t.exp),mine:share.You/100,pay,share}}
const mineIn=(t,c)=>t.exp.filter(x=>x.c===c).reduce((s,x)=>{const i=x.split.indexOf('You'),v=Math.round(x.a*100),n=x.split.length;return i<0?s:s+Math.floor(v/n)+(i<v%n?1:0)},0)/100;
const who=([a,b,v])=>`${a==='You'?'You pay':esc(a)+' pays'} ${b==='You'?'you':esc(b)}`;
const limits=t=>TCATS.map(c=>field(c+' limit (optional)','c_'+c,money,t?.cats[c]||'')).join('');
// Works out who paid and who shares, without changing the trip.
function readExp(t,d){const split=t.group?t.people.filter((p,i)=>d['p'+i]):['You'];
  let by='You',isNew=false;
  if(t.group){const typed=d.by.trim();if(!typed)return{error:'Type who paid.'};
    by=['me','i','you'].includes(typed.toLowerCase())?'You':t.people.find(p=>p.toLowerCase()===typed.toLowerCase());
    if(!by){by=typed;isNew=true;split.push(by)}}
  if(!(+d.a>0)||!split.length)return{error:'Enter an amount and tick at least one person.'};
  return{by,split,isNew}}
// Rejects a backup whose trip data would break the Trips screen. Backups without trips are fine.
function okTrips(list){if(list==null)return true;
  const str=v=>typeof v==='string',obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  return Array.isArray(list)&&list.every(t=>obj(t)&&str(t.id)&&str(t.n)&&Number.isFinite(t.budget)&&obj(t.cats)
    &&Array.isArray(t.people)&&t.people.includes('You')&&t.people.every(str)
    &&Array.isArray(t.exp)&&t.exp.every(x=>obj(x)&&str(x.id)&&str(x.d)&&Number.isFinite(x.a)&&t.people.includes(x.by)
      &&Array.isArray(x.split)&&x.split.length>0&&x.split.every(p=>t.people.includes(p))))}
// One row per expense with each person's share, then totals and who pays whom.
function reportRows(t){const r=tally(t);
  const share=(x,p)=>{const i=x.split.indexOf(p),c=Math.round(x.a*100),n=x.split.length;return i<0?0:(Math.floor(c/n)+(i<c%n?1:0))/100};
  return [['Date','Category','Paid by','Amount','Payment method','Note',...t.people.map(p=>p+' share')],
    ...[...t.exp].sort((a,b)=>a.d.localeCompare(b.d)).map(x=>[x.d,x.c,x.by,x.a,x.m,x.n,...t.people.map(p=>share(x,p))]),
    ['Total','','',r.total,'','',...t.people.map(p=>r.share[p]/100)],
    ...(r.pay.length?[[],['Who pays','Whom','','Amount'],...r.pay.map(([a,b,v])=>[a,b,'',v])]:[])]}
const HUES=['#7048e8','#1971c2','#c2410c','#c92a5a','#2b8a3e','#8a6d00'];
const face=(t,p)=>`<i class="face" style="background:${HUES[Math.max(t.people.indexOf(p)-1,0)%HUES.length]}">${esc([...p][0]||'?')}</i>`;
function tripList(){const all=[...trips()].sort((a,b)=>!!a.closed-!!b.closed);
  return `<div class="row"><b>Trips</b>${btn('tclose','','✕ Close')}</div>`+all.map((t,i)=>{const s=tally(t).mine,left=t.budget-s;
    const when=[[nice(t.from),nice(t.to)].filter(Boolean).join(' to '),t.group?t.people.length+(t.people.length>1?' people':' person'):'Solo'].filter(Boolean).join(' · ');
    return `${t.closed&&!all[i-1]?.closed?'<h2>Past trips</h2>':''}<button type="button" class="tk" data-trip="${esc(t.id)}"><span><b>${esc(t.n)}</b><small>${esc(when)}</small></span><span><small>${left<0?'Over budget by':'Left to spend'}</small><strong>${R(Math.abs(left))}</strong>${meter(s,t.budget,left<0?'over':'')}<small>${R(s)} of ${R(t.budget)}</small></span></button>`}).join('')
  +(newTrip||!all.length?`<h2>New trip</h2><form id="trip">${field('Trip name','n','required')}${field('Your budget (₹)','budget',money+' required')}${field('Start date','from','type="date"')}${field('End date','to','type="date"')}<label class="wide">Friends’ names, separated by commas (leave empty for a solo trip)<input name="people"></label><details class="wide"><summary>Category limits</summary>${limits()}</details><button class="main wide">Create trip</button></form>`
    :'<button type="button" class="main tadd" data-act="tmake">+ New trip</button>')}
function tripPage(t){const r=tally(t),left=t.budget-r.mine,x=t.exp.find(e=>e.id===editing)||{};
  const top=`<div class="row"><b>${esc(t.n)}</b><button type="button" class="mini" data-trip="">‹ All trips</button></div>`;
  if(adding&&!t.closed)return `<div class="row"><b>${x.id?'Edit':'Add'} expense: ${esc(t.n)}</b>${btn('tback','','✕ Close')}</div>
  <form id="texp">${field('Amount (₹)','a',money+' required',x.a)}<label>Category<select name="c">${opts(TCATS,x.c)}</select></label>
  ${t.group?`<label class="wide">Who paid (type a name)<input name="by" list="names" required autocomplete="off" placeholder="You or a friend’s name" value="${esc(x.by)}"></label><datalist id="names">${t.people.map(p=>`<option value="${esc(p)}">`).join('')}</datalist><div class="wide chips">${t.people.map((p,i)=>`<label><input type="checkbox" name="p${i}" ${!x.id||x.split.includes(p)?'checked':''}><span>${esc(p)}</span></label>`).join('')}</div><small class="wide">Tap a name to leave them out.</small><b id="each" class="wide" aria-live="polite"></b>`:''}
  <details class="wide" ${x.id?'open':''}><summary>More details</summary><label>Payment method<select name="m">${opts(METHODS,x.m)}</select></label>${field('Date','d','type="date" required',x.d||today())}<label>Note<input name="n" value="${esc(x.n)}"></label></details>
  <button class="main wide">${x.id?'Save changes':'Add expense'}</button></form>`;
  const when=[[nice(t.from),nice(t.to)].filter(Boolean).join(' to '),t.group?t.people.length+(t.people.length>1?' people':' person'):'Solo'].filter(Boolean).join(', ');
  const tab=!t.group&&view==='s'?'o':view;
  const tabs=`<div class="tabs">${[['o','Overview'],['e','Expenses'],...(t.group?[['s','Settle up']]:[])].map(([k,n])=>`<button type="button" data-act="ttab" data-id="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</div>`;
  const add=t.closed?`<div class="card"><p>This trip is closed. Reopen it to make changes.</p>${btn('topen','','Reopen trip')}</div>`:'<button type="button" class="main tadd" data-act="tnew">Add trip expense</button>';
  if(tab==='e')return `${top}${tabs}<div class="card">${[...new Set(t.exp.map(e=>e.d))].sort().reverse().map(d=>{const g=t.exp.filter(e=>e.d===d).reverse();return `<div class="row"><b>${esc(day(d))}</b><small>${R(sum(g))}</small></div>`+g.map(e=>row(`${ICON[e.c]||ICON.Other} ${esc(e.c)} <small>${esc([t.group?(e.by==='You'?'You paid':e.by+' paid'):'',e.m,e.n].filter(Boolean).join(' · '))}</small>${t.closed?'':`<br>${btn('txedit',e.id,'Edit')}${btn('txdel',e.id,'Delete')}`}`,R(e.a))).join('')}).join('')||'<p>No trip expenses yet.</p>'}</div>${add}`;
  if(tab==='s'){const net=r.pay.reduce((n,[a,b,v])=>n+(b==='You'?v:a==='You'?-v:0),0);
    return `${top}${tabs}<div class="card">${row('Group spent',R(r.total))}<div class="big ${net>0?'get':net<0?'owe':''}">${net>0?'You get back '+R(net):net<0?'You owe '+R(-net):'You’re all settled'}</div></div>
    <div class="card">${r.pay.map(p=>row(face(t,p[0]==='You'?p[1]:p[0])+who(p),`<span class="${p[1]==='You'?'get':p[0]==='You'?'owe':''}">${R(p[2])}</span>`)).join('')||'<p>Nothing to settle.</p>'}${btn('tshare','','Share summary')}</div>
    ${t.people.length>1?`<h2>Friends</h2><div class="card">${t.people.filter(p=>p!=='You').map(p=>row(face(t,p)+esc(p),t.closed?'':btn('prm',p,'Remove'))).join('')}</div>`:''}`}
  const cats=TCATS.map(c=>[c,mineIn(t,c),t.cats[c]||0]).filter(a=>a[1]||a[2]);
  return `${top}${tabs}<div class="ticket"><div><b>${esc(t.n)}</b><span>${esc(when)}</span></div><div>${left<0?'Over your budget by':'You can still spend'}<div class="big">${R(Math.abs(left))}</div>${meter(r.mine,t.budget,left<0?'over':'')}${t.group?'Your share':'Spent'} ${R(r.mine)} of ${R(t.budget)}</div></div>
  ${cats.length?`<h2>Where it went</h2><div class="card">${cats.map(([c,s,l])=>row(`${ICON[c]||ICON.Other} ${c}`,R(s)+(l?` <small>of ${R(l)}</small>`:''))+(l?meter(s,l,s>l?'over':s>=l*.8?'near':'ok'):'')).join('')}</div>`:''}
  ${add}
  <div class="pair">${btn('tcsv','','Download report')}${t.closed?'':btn('tfinish','','Close trip')}</div>
  ${t.closed?'':`<details class="card"><summary>Edit trip</summary><form id="tbud">${field('Trip name','n','required',t.n)}${field('Start date','from','type="date"',t.from)}${field('End date','to','type="date"',t.to)}${field('Your budget (₹)','budget',money+' required',t.budget)}${limits(t)}<button class="main wide">Save changes</button></form></details>`}
  <div class="danger">${btn('tdel',t.id,'Delete trip')}</div>`}
const go=document.createElement('button');go.type='button';go.dataset.trip='';go.setAttribute('aria-label','Trips');
go.innerHTML=svg('M4 8h16v12H4z|M9 8V4h6v4|M8 8v12|M16 8v12')+'<span>Trips</span>';$('#bar [data-act=settings]').before(go);
const under=render;render=()=>{if(trip!==null){sheet=false;settings=false}under();document.body.classList.toggle('trip',trip!==null);
  // Remembered for this session only, so a refresh stays on the same trip screen.
  try{trip===null?sessionStorage.removeItem('bb-trip'):sessionStorage.setItem('bb-trip',JSON.stringify([trip,view]))}catch{}
  if(trip===null)return;const t=trips().find(x=>x.id===trip);$('#view').innerHTML=t?tripPage(t):tripList();each();
  document.querySelectorAll('nav [aria-current]').forEach(b=>b.removeAttribute('aria-current'))};
ICON.Stay=svg('M3 6v14|M3 16h18v4|M3 11h14a4 4 0 0 1 4 4v1');ICON.Activities=svg('M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z');
for(const k in ICON)ICON[k]=ICON[k].replace('<svg ',`<svg data-cat="${k}" `); // lets styles.css colour each category
const nice=d=>d?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';
let adding=false,editing=null,view='o',newTrip=false;
const day=d=>new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',weekday:'short'});
function each(){const f=$('#texp'),o=$('#each');if(!f||!o)return;const n=f.querySelectorAll('.chips input:checked').length;
  o.textContent=n?`${R((+f.elements.a.value||0)/n)} each, ${n} ${n>1?'people':'person'}`:'Pick at least one person.'}
document.addEventListener('input',e=>{if(e.target.closest('#texp'))each()});
// Runs first, so a rejected trip edit stays filled in.
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='tbud')return;const d=Object.fromEntries(new FormData(f));
  const error=!d.n.trim()?'Enter a trip name.':d.from&&d.to&&d.to<d.from?'The end date is before the start date.':'';
  if(error){e.preventDefault();e.stopImmediatePropagation();alert(error)}},true);
// Runs first, so a rejected or cancelled expense stays filled in.
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='texp')return;
  const r=readExp(trips().find(x=>x.id===trip),Object.fromEntries(new FormData(f)));
  if(!r.error&&(!r.isNew||confirm(`Add ${r.by} to this trip?`)))return;
  e.preventDefault();e.stopImmediatePropagation();if(r.error)alert(r.error)},true);
document.addEventListener('submit',e=>{const f=e.target,d=Object.fromEntries(new FormData(f)),t=trips().find(x=>x.id===trip);
  const cl=()=>Object.fromEntries(TCATS.map(c=>[c,+d['c_'+c]||0]));
  if(f.id==='trip'){const names=[...new Set(d.people.split(',').map(s=>s.trim()).filter(s=>s&&s.toLowerCase()!=='you'))];
    trip=uid();view='o';newTrip=false;trips().push({id:trip,n:d.n.trim(),budget:+d.budget,from:d.from,to:d.to,group:names.length>0,people:['You',...names],cats:cl(),exp:[]})}
  else if(f.id==='tbud'){t.n=d.n.trim();t.from=d.from;t.to=d.to;t.budget=+d.budget;t.cats=cl()}
  else if(f.id==='texp'){const {by,split,isNew}=readExp(t,d);if(isNew)t.people.push(by);
    const x={id:editing||uid(),a:+d.a,c:d.c,m:d.m,d:d.d,n:d.n.trim(),by,split},i=t.exp.findIndex(e=>e.id===x.id);
    if(i<0)t.exp.push(x);else t.exp[i]=x;adding=false;editing=null}
  else return;save();render()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const {act,id,tab:tb}=b.dataset;
  if('trip' in b.dataset){trip=b.dataset.trip;adding=false;editing=null;view='o';newTrip=false;render();return scrollTo(0,0)}
  if(trip===null)return;const t=trips().find(x=>x.id===trip);
  if(tb||act==='settings'||act==='tclose'){trip=null;if(act==='settings')settings=true;return render()}
  if(act==='ttab'||act==='tmake'){if(act==='ttab')view=id;else newTrip=true;render();return act==='ttab'?scrollTo(0,0):$('#trip').scrollIntoView()}
  if(act==='tnew'||act==='tback'||act==='txedit'){adding=act!=='tback';editing=act==='txedit'?id:null;render();return scrollTo(0,0)}
  if(act==='txdel'&&confirm('Delete this trip expense?'))t.exp=t.exp.filter(x=>x.id!==id);
  else if(act==='tdel'&&confirm('Delete this trip and its expenses?')){db.trips=trips().filter(x=>x.id!==id);trip=''}
  else if(act==='prm'){if(t.exp.some(x=>x.by===id||x.split.includes(id)))return alert(`${id} is part of an expense. Delete those expenses first.`);
    if(!confirm(`Remove ${id} from this trip?`))return;t.people=t.people.filter(p=>p!==id)}
  else if(act==='tcsv')return download(new File(['\ufeff'+reportRows(t).map(r=>r.map(cell).join(',')).join('\r\n')],`trip-${t.n.replace(/[^\p{L}\p{M}\p{N}]+/gu,'-')}-${today()}.csv`,{type:'text/csv'}))
  else if(act==='tfinish'){const due=tally(t).pay.length?'Money is still owed in Settle up. ':'';if(!confirm(due+'Close this trip?'))return;t.closed=true}
  else if(act==='topen')delete t.closed;
  else if(act==='tshare'){const r=tally(t),text=[t.n,'Total: '+R(r.total),...t.people.map(p=>`${p==='You'?'Me':p}: share ${R(r.share[p]/100)}`),...r.pay.map(([a,c,v])=>`${a==='You'?'I':a} → ${c==='You'?'me':c}: ${R(v)}`)].join('\n');
    try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toast('Summary copied')}}catch(x){}return}
  else return;save();render()});
try{const at=JSON.parse(sessionStorage.getItem('bb-trip'));if(at)[trip,view]=at}catch{}
render();
