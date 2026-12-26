(()=>{
// Sinkronisasi: hanya PERUBAHAN yang dikirim, dan data yang belum terkirim tidak pernah ditimpa.
const KEYS=['ump_products','ump_transactions','ump_customer_orders','ump_attendance','ump_employees','ump_wholesale_catalog','ump_customers','ump_chats','ump_reviews','ump_customer_admin_chats','ump_payment_settings','ump_stock_history'];
const NEWEST_FIRST=new Set(['ump_customer_orders','ump_transactions','ump_reviews','ump_attendance','ump_stock_history']);
const nativeSet=localStorage.setItem.bind(localStorage);
let version='',queue=Promise.resolve(true),timer;

const stable=v=>Array.isArray(v)?'['+v.map(stable).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}':JSON.stringify(v);
const hash=v=>{const s=stable(v);let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h+'.'+s.length};
const idOf=x=>x&&typeof x==='object'?String((x.items&&x.orderId)||x.id||stable(x)):stable(x);
const entries=v=>Array.isArray(v)?v.map(x=>[idOf(x),x]):Object.entries(v||{});
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const snapshot=v=>Object.fromEntries(entries(v).map(([id,x])=>[id,hash(x)]));

function diff(base,value){
  const now=entries(value),ids=new Set(now.map(e=>e[0]));
  const changed=now.filter(([id,x])=>base[id]!==hash(x));
  return {upsert:Array.isArray(value)?changed.map(e=>e[1]):Object.fromEntries(changed),remove:Object.keys(base).filter(id=>!ids.has(id))};
}
const isEmpty=d=>!d.remove.length&&!Object.keys(d.upsert).length;
function apply(key,server,d){
  const gone=new Set(d.remove);
  if(!Array.isArray(server)){const o={...server,...d.upsert};gone.forEach(id=>delete o[id]);return o}
  const out=server.filter(x=>!gone.has(idOf(x))),at=new Map(out.map((x,i)=>[idOf(x),i])),fresh=[];
  for(const x of d.upsert){const i=at.get(idOf(x));if(i===undefined)fresh.push(x);else out[i]=x}
  return NEWEST_FIRST.has(key)?fresh.concat(out):out.concat(fresh);
}
function store(key,value,base){
  const changed=stable(read(key))!==stable(value);
  try{
    if(changed)nativeSet(key,JSON.stringify(value));
    nativeSet('ump_base_'+key,JSON.stringify(base));
  }catch(e){console.warn('Penyimpanan browser penuh',e)}
  if(changed)window.dispatchEvent(new CustomEvent('ump:realtime',{detail:{key}}));
}
async function api(url,options){
  const r=await fetch(url,{cache:'no-store',...options});
  if(!r.ok)throw new Error((await r.json().catch(()=>({}))).message||'Server error '+r.status);
  return r.json();
}
async function send(key){
  const sent=read(key);if(sent===null)return;
  const d=diff(read('ump_base_'+key)||{},sent);if(isEmpty(d))return;
  const j=await api('/api/state/'+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
  // Perubahan yang dibuat selagi menunggu server tetap dipertahankan.
  const later=diff(snapshot(sent),read(key));
  store(key,apply(key,j.value,later),snapshot(j.value));
}
async function cycle(){
  const j=await api('/api/state'+(version?'?v='+encodeURIComponent(version):''));
  if(!j.unchanged){
    for(const key of KEYS){
      if(!(key in j.state))continue;
      const server=j.state[key],base=read('ump_base_'+key),local=read(key);
      const pending=base&&local!==null?diff(base,local):null;
      store(key,pending?apply(key,server,pending):server,snapshot(server));
    }
    version=j.version;
  }
  for(const key of KEYS)await send(key);
}
function banner(message){
  if(!document.body)return;
  let el=document.getElementById('ump-sync-warning');
  if(!message){el?.remove();return}
  if(!el){el=document.createElement('div');el.id='ump-sync-warning';el.setAttribute('role','alert');document.body.appendChild(el)}
  el.textContent='Belum tersambung ke server. Data baru tersimpan di perangkat ini saja. '+message;
}
function sync(){
  queue=queue.then(async()=>{
    try{await cycle();document.documentElement.dataset.realtime='online';banner('');return true}
    catch(e){document.documentElement.dataset.realtime='offline';banner(e.message);return false}
  });
  return queue;
}
localStorage.setItem=function(k,v){nativeSet(k,v);if(KEYS.includes(k)){clearTimeout(timer);timer=setTimeout(sync,50)}};
window.umpSync=window.umpRealtimePull=sync;
window.umpReady=sync();
setInterval(()=>{if(!document.hidden)sync()},3000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
})();
