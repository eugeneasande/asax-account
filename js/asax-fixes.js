/* ASAX ACCOUNT — fixes  ·  load LAST:  <script src="/asax-fixes.js"></script>
   1. Stops late replies from the previous account from corrupting / signing out the account you just switched to.
   2. Themed scrollbars (follow Dark / OLED / Light / Warm). */
(function(){

/* ── 1. stale-response guard ── */
api=async function(action,data={},auth=true){
  const tk=TOKEN;
  const body=JSON.stringify(Object.assign({action,geo:GEO,did:DID,fp:FP()},data,auth&&TOKEN?{token:TOKEN}:{}));let r;
  try{r=await fetch(API,{method:'POST',body,headers:{'Content-Type':'text/plain;charset=utf-8'}}).then(x=>x.json())}catch(e){throw{code:'NET',message:'No connection. Check your internet and try again.'}}
  if(!r.ok){
    if(r.code==='AUTH'&&auth){
      if(tk!==TOKEN)throw{code:'STALE',message:'Account changed'};
      dropSession();route()}
    throw{code:r.code,message:r.error}}
  return r.data};

run=async function(want){
  if(!TOKEN)return;
  const tk=TOKEN;let d;
  try{d=await Promise.race([api('sync',{want}),sleep(20000).then(()=>{throw{code:'NET',message:'timeout'}})])}
  catch(e){if(e&&e.code==='STALE')return;throw e}
  if(tk!==TOKEN)return; /* account changed while waiting: ignore this reply */
  let ch=false;
  want.forEach(k=>{if(d[k]!==undefined&&applySec(k,d[k]))ch=true});
  if(d.pulse)handlePulse(d.pulse);
  if(ch){repaint();saveCache()}};

/* ── refunds tile: the tile key is "refunds" but the icon was only defined as "refund" (shown as "undefined") ── */
if(typeof PI!=='undefined'&&!PI.refunds)PI.refunds=PI.refund||'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8"/><path d="M3 3v5h5"/></svg>';
if(typeof PK_TITLE!=='undefined'&&!PK_TITLE.refunds)PK_TITLE.refunds='Refunds';
try{if(typeof dashSync==='function')dashSync()}catch(e){}

/* ── 2. themed scrollbars ── */
const old=document.getElementById('ax-scroll');if(old)old.remove();
const st=document.createElement('style');st.id='ax-scroll';
st.textContent=`
::-webkit-scrollbar{width:12px;height:12px}
::-webkit-scrollbar-button{display:none}
::-webkit-scrollbar-corner{background:transparent}
::-webkit-scrollbar-track{background:rgba(127,127,140,.1);background-clip:padding-box;border:3px solid transparent;border-radius:12px}
::-webkit-scrollbar-thumb{min-height:48px;border:3px solid transparent;border-radius:12px;background:linear-gradient(180deg,var(--lumen),var(--ok)) padding-box;box-shadow:inset 0 0 6px var(--lumen)}
::-webkit-scrollbar-thumb:hover{border-width:2px}
::-webkit-scrollbar-thumb:active{border-width:1px}
nav::-webkit-scrollbar{display:none}
@supports not selector(::-webkit-scrollbar){*{scrollbar-width:thin;scrollbar-color:var(--lumen) transparent}}`;
document.head.appendChild(st);
})();
