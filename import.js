// Reads a PhonePe statement PDF on this device. Nothing is uploaded.
const MONTHS='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function parseStatement(text){
  const re=new RegExp('^\\s*('+MONTHS.join('|')+')[a-z]* (\\d{1,2}), (\\d{4})','gm'),hits=[...text.matchAll(re)],seen={},out=[];
  hits.forEach((h,i)=>{
    const block=text.slice(h.index,hits[i+1]?.index),type=block.match(/\b(DEBIT|CREDIT)\b[^\d\n]*([\d,]+(?:\.\d+)?)/i);
    if(!type||type[1].toUpperCase()!=='DEBIT')return;
    const d=`${h[3]}-${String(MONTHS.indexOf(h[1])+1).padStart(2,'0')}-${h[2].padStart(2,'0')}`,a=+type[2].replace(/,/g,'');
    const name=block.split('\n')[0].slice(h[0].length).replace(/\b(DEBIT|CREDIT)\b.*$/i,'').trim()||'PhonePe payment';
    let ref=block.match(/Transaction ID\s*:?\s*([A-Za-z0-9]+)/i)?.[1];
    if(!ref){const k=[d,block.match(/\d{1,2}:\d{2}\s*[ap]m/i)?.[0],name,a].join('|');seen[k]=(seen[k]||0)+1;ref=k+'|'+seen[k]}
    if(a>0)out.push({d,a,n:name,ref});
  });
  return out;
}
async function readStatement(file){
  const lib=await import('./pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs';
  const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
  task.onPassword=(give,why)=>{const p=prompt(why===2?'Wrong password. Try again (your PhonePe mobile number).':'PDF password (your PhonePe mobile number)');p===null?task.destroy():give(p.trim())};
  const pdf=await task.promise;let text='';
  for(let n=1;n<=pdf.numPages;n++){
    const items=(await (await pdf.getPage(n)).getTextContent()).items.filter(i=>i.str.trim()),lines=[];
    items.sort((a,b)=>b.transform[5]-a.transform[5]);
    for(const i of items){const l=lines.at(-1);l&&Math.abs(l.y-i.transform[5])<4?l.items.push(i):lines.push({y:i.transform[5],items:[i]})}
    text+=lines.map(l=>l.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str.trim()).join(' ')).join('\n')+'\n';
  }
  return parseStatement(text);
}
