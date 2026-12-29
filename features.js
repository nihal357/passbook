// Recurring expenses, search, budget alerts, savings goals, trends and app lock.
const card=(h)=>`<div class="card">${h}</div>`;
let query='';
function alerts(){const l=inM(db.exp,M());return CATS.map(c=>{const b=db.bud[c],s=sum(l.filter(x=>x.c===c));
  return b&&s>=b*.8?`<div class="row ${s>b?'bad':''}">⚠️ ${c}: ${s>b?'over limit':Math.round(s/b*100)+'% used'} (${R(s)} of ${R(b)})</div>`:''}).join('')}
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
  return base.Summary()+'<h2>Last six months</h2>'+card(`<div style="display:flex;gap:8px;align-items:flex-end">${data.map(d=>`<div style="flex:1;text-align:center"><div style="display:flex;gap:2px;height:120px;align-items:flex-end">${d.v.map((v,i)=>`<div style="flex:1;height:${Math.max(0,v)/max*100}%;background:${col[i]}"></div>`).join('')}</div><small>${d.label}</small></div>`).join('')}</div><p>${names.map((n,i)=>`<span style="border-left:10px solid ${col[i]};padding:0 10px 0 4px">${n}</span>`).join('')}</p>`
    +data.filter(d=>d.v.some(Boolean)).map(d=>row(d.label,`<small>${d.v.map((v,i)=>names[i]+' '+R(v)).join('<br>')}</small>`)).join(''))};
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
render=()=>{plain();$('#view').insertAdjacentHTML('beforeend',`<h2>App lock</h2>${card(btn('pin','',getPin()?'Turn off PIN':'Set PIN'))}`)};
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;$('#found').innerHTML=found()}});
document.addEventListener('submit',e=>{const f=e.target,d=Object.fromEntries(new FormData(f));
  if(f.id==='rec')(db.rec=db.rec||[]).push({id:uid(),n:d.n.trim(),a:+d.a,c:d.c,day:+d.day});
  else if(f.id==='goal')(db.goals=db.goals||[]).push({id:uid(),n:d.n.trim(),target:+d.target,saved:0});
  else return;save();render()});
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b)return;const {act,id}=b.dataset;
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
render();lock();
