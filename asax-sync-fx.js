/* ASAX PAY · themed loading screen. Load right AFTER asax-pay.js. */
(function(){
const acts=['send','till','mpesa','topup','receive'];

window.fsCard=function(){
  if(!FS.timer)fsBegin();
  setTimeout(fsPaint,0);
  return `<div class="bk" id="fsync" data-k="paysync" data-keep="1">
  <div class="card wal bk-main">
    <div class="bk-head"><div class="bk-logo">${PL}</div><div><span class="mono">ASAX PAY · KIAN ACCOUNT</span><div class="bk-status" role="status">Signing you in securely</div></div></div>
    <div class="bk-bal"><span>KES</span><div class="bk-dots">${[0,1,2,3,4,5].map(i=>`<i style="--i:${i}"></i>`).join('')}</div></div>
    <div class="bk-label">Available balance</div>
    <div class="bk-bar"><i></i></div>
    <p class="bk-tip"></p>
    <div class="bk-meta"><span class="bk-step">Step 1 of 3</span><span class="bk-pct">4%</span></div>
    <div class="bk-acts">${acts.map((k,i)=>`<div style="--i:${i}">${PI[k]}<span>${PK_TITLE[k]}</span></div>`).join('')}</div>
  </div>
  <div class="card bk-tx"><h3>Transactions</h3>${[0,1,2].map(i=>`<div class="bk-row" style="--i:${i}"><i class="bk-sh"></i><div><i class="bk-sh"></i><i class="bk-sh"></i></div><i class="bk-sh"></i></div>`).join('')}</div></div>`};

window.fsPaint=function(){
  const el=document.getElementById('fsync');if(!el)return;
  const done=FS.n>=3,cap=[30,62,95,100][FS.n],low=[4,32,64,100][FS.n],slow=!done&&Date.now()-FS.t0>9000;
  FS.p=done?100:Math.max(low,FS.p+(cap-FS.p)*.025);
  const set=(s,v)=>{const e=el.querySelector(s);if(e&&e.textContent!==v)e.textContent=v};
  el.classList.toggle('done',done);
  el.style.setProperty('--p',FS.p.toFixed(1)+'%');
  set('.bk-status',done?'Your wallet is ready':slow?'Still waiting for ASAX FINANCE…':['Signing you in securely','Connecting to ASAX FINANCE','Loading your wallet'][FS.n]);
  set('.bk-step',done?'Complete':'Step '+(FS.n+1)+' of 3');
  set('.bk-pct',Math.floor(FS.p)+'%');
  set('.bk-tip',FS_TIPS[Math.floor((Date.now()-FS.t0)/3200)%FS_TIPS.length]);
  el.querySelectorAll('.bk-acts div').forEach((x,i)=>x.classList.toggle('lit',done||FS.p>14+i*18))};

document.head.insertAdjacentHTML('beforeend',`<style>
.bk{max-width:760px;margin:0 auto}
.bk-main{padding:28px}.bk-tx{margin-top:14px}
.bk-head{display:flex;align-items:center;gap:12px}
.bk-logo{width:42px;height:42px;flex:none;border-radius:13px;border:1px solid var(--rim);overflow:hidden;display:grid;place-items:center}
.bk-status{font-size:13.5px;color:var(--text-2);margin-top:2px}
.bk-bal{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:28px;font-size:22px;font-weight:600;color:var(--text-3)}
.bk-bal i{width:180px;height:40px;border-radius:12px}
.bk-label{text-align:center;color:var(--text-2);margin-top:8px}
.bk-bar{height:4px;margin-top:24px;border-radius:4px;background:var(--rim);overflow:hidden}
.bk-bar i{display:block;height:100%;width:var(--p,4%);border-radius:4px;background:var(--lumen);transition:width .3s var(--ease),background .3s}
.bk-meta{display:flex;justify-content:space-between;margin-top:8px;font-size:12px;color:var(--text-3);font-variant-numeric:tabular-nums}
.bk-acts{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:20px}
.bk-acts div{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 4px;border-radius:15px;border:1px solid var(--rim);font-size:12px;text-align:center;color:var(--text-3);opacity:.6;transition:.4s var(--ease)}
.bk-acts svg{width:22px;height:22px}
.bk-row{display:flex;align-items:center;gap:14px;padding:14px 0;border-bottom:1px solid var(--rim);opacity:calc(1 - var(--i) * .25)}
.bk-row:last-child{border:0;padding-bottom:0}
.bk-row>i:first-child{width:42px;height:42px;flex:none;border-radius:13px}
.bk-row>div{flex:1}.bk-row>div i{display:block;width:55%;height:11px;border-radius:6px}.bk-row>div i+i{width:35%;height:9px;margin-top:8px}
.bk-row>i:last-child{width:72px;height:12px;border-radius:6px}
.bk-sh{display:block;background:linear-gradient(100deg,var(--rim) 30%,var(--rim-hi) 50%,var(--rim) 70%) 0 0/300% 100%;animation:bkSh 1.4s linear infinite}
.bk.done .bk-bar i{background:var(--ok)}.bk.done .bk-status{color:var(--ok)}.bk.done .bk-acts div{opacity:1;color:var(--text)}
/* life */
.bk-main{position:relative;overflow:hidden;animation:bkUp .5s var(--ease) backwards}
.bk-main::before{content:"";position:absolute;left:50%;top:-140px;width:420px;height:280px;margin-left:-210px;background:radial-gradient(closest-side,var(--ok),transparent);opacity:.1;pointer-events:none;animation:bkGlow 4s ease-in-out infinite}
.bk-tx{animation:bkUp .5s .12s var(--ease) backwards}
.bk-logo{position:relative;overflow:visible;animation:bkRing 1.8s ease-out infinite}.bk-logo img{border-radius:12px}
.bk-dots{display:flex;gap:9px;height:40px;align-items:center}
.bk-dots i{width:14px;height:14px;border-radius:50%;background:var(--text);animation:bkWave 1.2s ease-in-out calc(var(--i)*.1s) infinite}
.bk-bar i{position:relative;overflow:hidden}
.bk-bar i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--ok),transparent);animation:bkRun 1.1s linear infinite}
.bk-tip{min-height:40px;margin-top:14px;text-align:center;font-size:13px;color:var(--text-2)}
.bk-acts div{animation:bkUp .45s var(--ease) calc(var(--i)*.07s + .15s) backwards}
.bk-acts div.lit{opacity:1;color:var(--text);border-color:var(--rim-hi);transform:translateY(-3px)}
.bk.done .bk-dots i{background:var(--ok);animation:bkPop .5s var(--spring) calc(var(--i)*.05s)}
@keyframes bkUp{from{opacity:0;transform:translateY(16px)}}
@keyframes bkGlow{50%{opacity:.22;transform:scale(1.15)}}
@keyframes bkRing{from{box-shadow:0 0 0 0 var(--rim-hi)}to{box-shadow:0 0 0 14px transparent}}
@keyframes bkWave{30%{transform:translateY(-10px);opacity:1}0%,60%,100%{transform:none;opacity:.3}}
@keyframes bkRun{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@keyframes bkPop{50%{transform:scale(1.7)}}
@keyframes bkSh{to{background-position:-300% 0}}
@media(max-width:600px){.bk-main{padding:20px 16px}.bk-acts{grid-template-columns:repeat(3,1fr)}}
@media(prefers-reduced-motion:reduce){.bk *{animation:none!important;transition:none!important}}
</style>`);
})();
