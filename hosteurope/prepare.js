const el=id=>document.getElementById(id), pretty=x=>JSON.stringify(x,null,2);
const statusLine=el('status');
async function post(action,input={}){
 const r=await fetch('/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
 if(!r.ok)throw Error('Check the session and input. A missing rate blocks export.');
 return action==='export'?r.blob():r.json();
}
function on(id,fn,event='onclick'){
 el(id)[event]=async e=>{
  e.preventDefault();statusLine.textContent='';
  try{await fn(e)}catch(err){statusLine.textContent=err instanceof SyntaxError?'Check the JSON format.':err.message;statusLine.scrollIntoView()}
 };
}
async function refresh(){
 const ids=await post('list');
 el('packs').replaceChildren(...ids.map(x=>new Option(x,x)));
 el('account').hidden=true;document.querySelector('main').hidden=false;
}
on('account',async e=>{await post('api/account/'+e.submitter.value,Object.fromEntries(new FormData(e.target)));e.target.reset();await refresh()},'onsubmit');
on('logout',async()=>{await post('api/account/logout');location.reload()});
on('file',async()=>{
 const file=el('file').files[0];el('csv').value='';
 if(!file||file.name!=='synthetic.csv'||file.size>16384||!['text/csv','application/vnd.ms-excel',''].includes(file.type))throw Error('Use only synthetic.csv up to 16 KB.');
 el('csv').value=(await file.text()).replace(/\r\n/g,'\n').trimEnd()+'\n';
},'onchange');
on('match',async()=>{
 el('output').textContent='';
 const r=await post('prepare',{name:'synthetic.csv',mime:'text/csv',csv:el('csv').value.trimEnd()+'\n',base:el('base').value,ledger:JSON.parse(el('ledger').value),automatic:el('automatic').checked,rates:el('automatic').checked?[]:JSON.parse(el('rates').value)});
 el('output').textContent=pretty(r);await refresh();
});
on('export',async()=>{
 const blob=await post('export',{id:el('packs').value});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='synthetic-review.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
});
on('reuse',async()=>{el('rates').value=pretty(await post('rates',{id:el('packs').value}))});
function sample(){
 const market=el('market').value,currency={MA:'USD',MI:'USD',TX:'USD',GE:'GEL',EE:'EUR',GB:'GBP',DE:'EUR',DK:'DKK',PL:'PLN',SE:'SEK'}[market]||'EUR';
 el('evidence').value=pretty({market,period:'2026-04',sales:[{id:'inv-1',date:'2026-04-04',net:24000,currency,invoice:'demo-1',decision:'example sign-off',registered:true,domestic:true,category:currency==='USD'?'standard-retail-goods':'standard-domestic',marketplace:false,...(currency==='USD'?{nexus:'confirmed',locality:'synthetic',localSource:'example only',localBps:market==='TX'?200:0,localFrom:'2026-04-01',localThrough:'2026-04-30'}:{}),collected:0}],remittances:[]});
 el('taxout').textContent='';
}
el('market').onchange=sample;sample();
on('tax',async()=>{el('taxout').textContent='';const data=JSON.parse(el('evidence').value);if(data.market!==el('market').value)throw Error('Choose the matching market.');el('taxout').textContent=pretty((await post('tax',data)).result)});
refresh().catch(()=>{});
