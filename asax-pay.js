/* ASAX PAY for ASAX ACCOUNT  ·  v3 (SolidJS live dashboard, AG Grid, silent sync, daily check-in, Earn, Insights, Receipts, Request, Alerts, Business)
   Load this BEFORE the page's main script.
   Uses from the page: api, ST, ME, esc, ago, full, device, sleep, head, ICONS, island, ok, bad, copy, need, patchSec, hsh, HS, lsGet, lsSet, repaint, curView, $, TOKEN.
   BACKEND: add 'econMine','econCheckin','econStake','econUnstake' to PAY_APP_ACTIONS in the ASAX FINANCE script, then redeploy a New version. */
/* ── Finance menu · ASAX PAY (connected from ASAX FINANCE) ── */
const FIN_API='https://script.google.com/macros/s/AKfycbxYUAqclRg8QeqmK1OWlKwoJEbHD-mVjE8y96vsopIU55yJXwHXbrUHfwjGFsuyfny7Zw/exec',FIN_HOME='https://finance.asax.co.ke';
var FIN={busy:0,token:null,data:null,err:'',unl:false,at:0,pin:null,perr:''};try{FIN.token=sessionStorage.getItem('asax_fin')}catch(e){}
let FTAB='all',FHIDE=false;try{FHIDE=localStorage.getItem('asax_pay_hide')==='1'}catch(e){}
const PL=`<img src="https://finance.asax.co.ke/asax-pay.jpeg" alt="ASAX PAY" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block" onerror="this.outerHTML=IW">`,IW='<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 012-2h13v3"/><path d="M3 7v10a2 2 0 002 2h15a1 1 0 001-1V9a1 1 0 00-1-1H5a2 2 0 01-2-2z"/><circle cx="16.5" cy="13.5" r="1.1"/></svg>',
  IIN='<svg viewBox="0 0 24 24"><path d="M17 7L7 17M7 9v8h8"/></svg>',IOUT='<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>';
const finSys=()=>ST.me&&(ST.me.systems||[]).find(x=>x.id==='finance'),finLinked=()=>!!finSys();
function payOn(){const p=ST.prefs;if(p&&!p.local&&p.pay!==undefined)return !!+p.pay;return lsGet('asax_pay')!=='0'}
const mny=(n,c)=>{n=Number(n)||0;c=c||'KES';try{return new Intl.NumberFormat(undefined,{style:'currency',currency:c,maximumFractionDigits:2}).format(n)}catch(e){return c+' '+n.toFixed(2)}};
const txIn=t=>t.mode==='deposit'||t.mode==='in',txSt=t=>{const x=String(t.status||'').toUpperCase();return /FAIL|ERR|CANCEL|REJECT|INSUFF|DECLIN/.test(x)?'failed':/PEND|PROCESS|QUEUE|INIT|WAIT/.test(x)?'pending':'done'};
const txTitle=t=>{const n=t.name||'ASAX PAY';return t.mode==='deposit'?'Top-up · '+n:t.mode==='in'?'Received from '+n:t.mode==='withdraw'?'Withdrawal · '+n:'Sent to '+n};
async function finPost(body){let r;const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),30000);try{r=await fetch(FIN_API,{method:'POST',body:JSON.stringify(body),signal:ac.signal,headers:{'Content-Type':'text/plain;charset=utf-8'}}).then(x=>x.json())}catch(e){throw{code:'NET',message:e&&e.name==='AbortError'?'ASAX FINANCE took too long to answer. Try again.':'Could not reach ASAX FINANCE. Check your connection.'}}finally{clearTimeout(tm)}
  if(!r||!r.ok)throw{code:r&&r.code,message:(r&&(r.error||r.message))||'ASAX FINANCE did not respond.'};return r}
async function finLogin(){const t=await api('issueTicket',{service:'finance',returnUrl:FIN_HOME+'/'});fsStage(1);const r=await finPost({action:'asaxLogin',ticket:t.ticket,scope:'pay',device:device()});
  FIN.token=r.token;try{sessionStorage.setItem('asax_fin',r.token)}catch(e){}ok('Connected to ASAX FINANCE','ASAX Pay is ready');return r}
async function finLoad(force,silent){
  if(FIN.busy&&Date.now()-(FIN.t0||0)<45000)return;await need(['me','prefs']);if(!TOKEN||!finLinked()||!payOn()||!FIN.pin)return;
  if(!force&&FIN.data&&Date.now()-FIN.at<20000)return;
  FIN.busy=1;FIN.t0=Date.now();const pin=FIN.pin,gen=PGEN,first=!FIN.data,seq=++PSEQ;if(first)fsBegin();try{repaint()}catch(e){}
  try{const call=()=>{fsStage(2);return finPost({action:'payLite',token:FIN.token,pin})};let r;
    try{if(!FIN.token)await finLogin();r=await call()}
    catch(e){if(FIN.token&&(e.code==='AUTH'||/session|sign in|expired/i.test(e.message||''))){FIN.token=null;await finLogin();r=await call()}else throw e}
    if(first&&FIN.pin===pin){fsStage(3);await sleep(900)}
    if(gen!==PGEN||FIN.pin!==pin)return; /* locked or signed out while waiting */
    const k=r.kian||{};if(seq>PDONE||!FIN.data){PDONE=seq;FIN.data={bal:k.bal||0,tx:k.tx||[]};FIN.at=Date.now()}FIN.err='';FIN.unl=false}
  catch(e){const m=String(e.message||'');if(e&&(e.code==='PIN'||e.code==='LOCK')){FIN.pin=null;FIN.data=null;FIN.err='';FIN.perr=m;if(!silent)bad(e.code==='LOCK'?'ASAX Pay locked':'Wrong PIN',m)}else if(/ASAX_UNLINKED/.test(m)){FIN.unl=true;FIN.err=m.split('::')[2]||'Link your ASAX ACCOUNT inside ASAX FINANCE first.'}else{FIN.unl=false;FIN.err=(m||'Something went wrong.')+(e&&e.code&&e.code!=='NET'?' ['+e.code+']':'')}if(!silent&&FIN.err)bad(FIN.unl?'Link ASAX FINANCE first':'ASAX FINANCE',FIN.err)}
  finally{FIN.busy=0;fsEnd();try{repaint()}catch(e){}}}
async function finRefresh(){if(FIN.data&&!FIN.err){FIN.spin=1;dashSync();const done=await paySync(true);FIN.spin=0;dashSync();if(done)ok('ASAX Pay updated');return}if(FIN.err||!FIN.data){FIN.token=null;try{sessionStorage.removeItem('asax_fin')}catch(e){}}PS.home=null;ecReset();FIN.err='';FIN.busy=0;await finLoad(true);if(!FIN.err)ok('ASAX Pay updated')}
async function finUnlock(){const el=$('#fpin'),v=el?el.value.trim():'';if(!/^\d{4,8}$/.test(v))return bad('Enter your ASAX PAY PIN','4 to 8 digits');
  FIN.pin=v;FIN.perr='';await finLoad(true);const e2=$('#fpin');if(e2)e2.value='';if(FIN.data)ok('ASAX Pay unlocked','Balance and transactions are visible')}
function finLock(quiet){dashDrop();payClose();payEnd();ecReset();FIN.pin=null;FIN.data=null;FIN.err='';FIN.perr='';FIN.unl=false;if(!quiet)island('info','ASAX Pay locked','Enter your PIN to view it again');repaint()}
function lockCard(){const b=FIN.busy;return `<div class="card wal" data-k="pay" style="padding:30px 24px"><div style="max-width:340px;margin:0 auto;text-align:center"><div class="tile" style="margin:0 auto 16px">${PL}</div><h2>ASAX PAY is locked</h2><p class="sub" style="font-size:14px">Enter your ASAX PAY PIN to see your balance and transactions.</p>
  <label style="text-align:left">PIN</label><input id="fpin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" style="text-align:center;font:500 22px var(--mono);letter-spacing:.3em" onkeydown="if(event.key==='Enter')finUnlock()">
  ${FIN.perr?`<div style="color:var(--danger);font-size:13px;margin-top:10px">${esc(FIN.perr)}</div>`:''}<button class="btn primary block" onclick="finUnlock()" ${b?'disabled':''}>${b?'Unlocking…':'Unlock'}</button><button class="link" style="margin-top:14px" onclick="payUpdate(this)">Update app</button></div></div>`}
/* ═════════════════════════════ SYNC SCREEN ═════════════════════════════
   Shown while ASAX Pay is fetched. The card is marked data-keep so page repaints don't
   restart the animation; fsPaint() updates it in place. Steps follow the real requests. */
const FS_STEPS=['Secure ticket','ASAX FINANCE','Wallet & history','Ready'];
const FS_HEAD=['Requesting a secure ticket','Connecting to ASAX FINANCE','Fetching your wallet','Synced'];
const FS_TIPS=['Your PIN is checked by ASAX FINANCE before anything is shown.','Sending money to another ASAX PAY account is free.','Share your Pay ID to get paid. Find it under Receive money.','ASAX Pay locks itself when you leave this tab.','Check the recipient’s name before you enter your PIN.','Paying a business? Use its 7-digit till number.','Claim your daily check-in to grow your streak and bonus.'];
let FS={n:0,t0:0,at:0,p:0,score:0,timer:0};
function fsBegin(){clearInterval(FS.timer);FS={n:0,t0:Date.now(),at:Date.now(),p:4,score:0,timer:setInterval(fsPaint,120)}}
function fsStage(n){FS.n=n;FS.at=Date.now();fsPaint()}
function fsEnd(){clearInterval(FS.timer);FS.timer=0}
function fsHex(){let r='';for(let i=0;i<24;i++)r+='0123456789abcdef'[Math.random()*16|0];return r}
/* progress creeps toward the end of the current step and only completes when the data is really here */
function fsPaint(){const el=document.getElementById('fsync');if(!el)return;const done=FS.n>=3,cap=[30,62,95,100][FS.n],floor=[4,32,64,100][FS.n],sec=(Date.now()-FS.t0)/1000;
  FS.p=done?100:Math.max(floor,FS.p+(cap-FS.p)*.025);
  const q=s=>el.querySelector(s),set=(s,v)=>{const e=q(s);if(e&&e.textContent!==v)e.textContent=v};
  el.classList.toggle('done',done);el.style.setProperty('--p',FS.p.toFixed(1));el.style.setProperty('--door-rot',[0,22,55,110][FS.n]+'deg');el.querySelector('.door-pin')?.classList.toggle('lifted',done);
  set('.fs-pct',Math.floor(FS.p)+'%');set('.fs-title',FS_HEAD[FS.n]);set('.fs-time',sec.toFixed(1)+'s');
  set('.fs-hex',done?'channel closed · data received':'sync · '+fsHex());
  set('.fs-tip',!done&&sec>9?'Taking longer than usual. Still waiting for ASAX FINANCE…':FS_TIPS[Math.floor(sec/3.6)%FS_TIPS.length]);
  set('.fs-score',FS.score?'Sparks caught · '+FS.score:'Tap the sparks while you wait');
  el.querySelectorAll('.fs-steps div').forEach((x,i)=>{x.classList.toggle('done',i<FS.n||done);x.classList.toggle('on',i===FS.n&&!done)})}
function fsCatch(b,ev){if(ev)ev.preventDefault();if(b.classList.contains('pop'))return;FS.score++;b.classList.add('pop');try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}setTimeout(()=>b.classList.remove('pop'),700);fsPaint()}
function fsCard(){if(!FS.timer)fsBegin();setTimeout(fsPaint,0);
  const sparks=[[0,94,7,-.4],[1,94,7,-2.1],[2,116,11,-6.3],[3,116,11,-9.8]].map(x=>`<span class="fs-orbit${x[0]%2?' rev':''}" style="--r:${x[1]}px;--d:${x[2]}s;--o:${x[3]}s"><button type="button" class="fs-spark" aria-label="Catch spark" onpointerdown="fsCatch(this,event)" onclick="fsCatch(this)"><i></i></button></span>`).join('');
  return `<div class="card wal fsync pay-sync syncing" id="fsync" data-k="paysync" data-keep="1" style="--p:4">
  <div class="fs-top"><span class="mono">ASAX PAY · SYNC</span></div>
  <div class="vault-scene">
    <div class="vault-door" style="--door-rot:0deg">
      <div class="door-face">${PL}</div>
      <div class="door-thickness"></div>
      <div class="door-pin"></div>
    </div>
  </div>
  <div class="fs-data"><div class="fs-pct">4%</div><div class="fs-time">0.0s</div></div>
  <div class="fs-ch mono"></div>${sparks}
  <h2 class="fs-title" role="status">${FS_HEAD[0]}</h2>
  <div class="fs-link"><span class="mono">ACCOUNT</span><div class="fs-wire"><i></i><i></i><i></i></div><span class="mono">FINANCE</span></div>
  <div class="fs-steps">${FS_STEPS.map(x=>`<div><i></i><span>${x}</span></div>`).join('')}</div>
  <p class="fs-tip"></p><div class="fs-score mono"></div></div>`}
function finEye(){FHIDE=!FHIDE;lsSet('asax_pay_hide',FHIDE?'1':'0');repaint()}
async function setPay(on){if(!on)dashDrop();lsSet('asax_pay',on?'1':'0');if(!ST.prefs){ST.prefs={pay:on?1:0};HS.prefs=hsh(ST.prefs)}patchSec('prefs',()=>({pay:on?1:0}));
  try{await api('prefSet',{key:'pay',val:on?1:0})}catch(e){}
  if(on){ok('ASAX Pay enabled','Showing in your Finance menu');if(curView()==='finance')finLoad(true)}else island('info','ASAX Pay disabled','Hidden until you turn it back on')}
function RFinance(){const H=head('Finance','Your ASAX FINANCE services, right inside your ASAX ACCOUNT.');if(!ST.me)return H+'<div class="card"><div class="skel"></div></div>';
  const s=finSys();if(!s)return H+'<div class="card"><div class="empty">ASAX FINANCE isn\'t connected yet.<br>Choose <b style="color:var(--text)">Sign in with ASAX ACCOUNT</b> in ASAX FINANCE and this menu will unlock.</div></div>';
  return H+`<div class="fin-chip" data-k="fsrc" title="Last used ${ago(s.lastAt)} · ${s.count} sign-ins"><i></i><b>ASAX FINANCE</b><span>Connected · used ${ago(s.lastAt)}</span></div>`+payCard()}
function payCard(){
  if(!payOn())return `<div class="card" data-k="pay"><div class="item" style="border:0;padding:0"><div class="ic">${PL}</div><div class="meta"><b>ASAX PAY is off</b><span>Your wallet and transactions are hidden. Turn it back on any time.</span></div><button class="btn primary mini" onclick="setPay(true)">Enable ASAX Pay</button></div></div>`;
  const d=FIN.data;
  if(!d&&!FIN.pin)return lockCard();
  if(!d&&FIN.err&&!FIN.busy)return `<div class="card" data-k="pay"><div class="item" style="border:0;padding:0"><div class="ic">${ICONS.shield}</div><div class="meta"><b>${FIN.unl?'Link your staff account first':/LOCKDOWN/.test(FIN.err)?'Account under security lockdown':'Couldn\'t load ASAX Pay'}</b><span>${esc(FIN.err)}</span></div><button class="btn primary mini" onclick="finRefresh()" ${FIN.busy?'disabled':''}>${FIN.busy?'Retrying…':FIN.unl?'Check again':'Retry'}</button></div></div>`;
  if(!d)return fsCard();
  setTimeout(warm,0);
  if(SOL){dashSync();queueMicrotask(dashAttach);return '<div data-k="payd" data-keep="1" id="payd"></div>'}
  const H=v=>FHIDE?'••••••':v,now=Date.now(),m30=d.tx.filter(t=>txSt(t)==='done'&&now-t.d<2592e6),tin=m30.filter(txIn).reduce((a,t)=>a+(+t.amt||0),0),tout=m30.filter(t=>!txIn(t)).reduce((a,t)=>a+(+t.amt||0),0);
  const L=d.tx.filter(t=>FTAB==='all'||(FTAB==='in'?txIn(t):!txIn(t))).slice(0,60);
  const rows=L.length?L.map((t,i)=>{const st=txSt(t),inn=txIn(t);return `<div class="item" data-k="t${i}${esc(t.ref)}" data-ref="${esc(t.ref)}" onclick="txOpen(this.dataset.ref)" style="cursor:pointer" role="button" tabindex="0"><div class="ic" style="color:${st==='failed'?'var(--danger)':inn?'var(--ok)':'var(--text-2)'}">${t.m==='mpesa'||t.m==='mpesa_b2c'?MPI:inn?IIN:IOUT}</div><div class="meta"><b>${esc(txTitle(t))}</b><span>${esc(t.ref)} · ${full(t.d)}</span></div><div class="amt" style="color:${st==='failed'?'var(--text-3)':inn?'var(--ok)':'var(--text)'};${st==='failed'?'text-decoration:line-through':''}">${H((inn?'+':'−')+mny(t.amt,t.cur))}<small style="color:${st==='failed'?'var(--danger)':st==='pending'?'#ffd98a':'var(--text-3)'}">${st==='failed'?'FAILED':st==='pending'?'PENDING':'COMPLETED'}</small></div></div>`}).join(''):'<div class="empty">No transactions here yet</div>';
  return `<div class="card wal pay-metal" data-k="pay" style="padding:28px">${FIN.busy?'<div class="fs-bar" data-k="fsbar"><i></i></div>':''}<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div style="display:flex;align-items:center;gap:12px"><div class="ic" style="width:42px;height:42px;border-radius:13px;border:1px solid var(--rim);display:grid;place-items:center">${PL}</div><div><span class="mono">ASAX PAY · KIAN ACCOUNT</span><div style="color:var(--text-3);font-size:12.5px;margin-top:2px">Connected from ASAX FINANCE · updated ${ago(FIN.at)}</div></div></div>
    <div style="display:flex;gap:8px"><button class="btn ghost mini" onclick="finEye()">${FHIDE?'Show':'Hide'}</button><button class="btn ghost mini" onclick="finLock()">Lock</button><button class="btn ghost mini" onclick="finRefresh()" ${FIN.busy?'disabled':''}>${FIN.busy?'Updating…':'Refresh'}</button></div></div>
    <div class="stat bal-glow" style="font-size:44px;margin-top:24px">${H(mny(d.bal))}</div><div style="color:var(--text-2)">Available balance</div>
    ${ckStrip()}
    ${payActions()}
    <div style="display:flex;gap:34px;flex-wrap:wrap;margin-top:22px"><div><span class="mono">In · 30 days</span><div style="font-size:18px;font-weight:600;margin-top:4px;color:var(--ok)">${H('+'+mny(tin))}</div></div><div><span class="mono">Out · 30 days</span><div style="font-size:18px;font-weight:600;margin-top:4px">${H('−'+mny(tout))}</div></div><div><span class="mono">Transactions</span><div style="font-size:18px;font-weight:600;margin-top:4px">${d.tx.length}</div></div></div>
    <div style="margin-top:22px"><a class="btn ghost mini" style="text-decoration:none" href="${FIN_HOME}/" target="_blank" rel="noopener">Open ASAX FINANCE ${ICONS.arrow.replace('<svg','<svg style="width:14px;height:14px"')}</a></div></div>
  <div class="card" data-k="ptx" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h3>Transactions</h3><div class="tabs" style="margin:0">${[['all','All'],['in','Money in'],['out','Money out']].map(x=>`<button class="${FTAB===x[0]?'on':''}" onclick="FTAB='${x[0]}';repaint()">${x[1]}</button>`).join('')}</div></div><div style="margin-top:14px">${rows}</div></div>`}

/* ═════════════════════════════ PAYMENTS ═════════════════════════════
   Uses the ASAX PAY app session (payAsaxLogin). That session can only use ASAX PAY,
   and ASAX FINANCE checks the PIN on the server for every payment. The PIN is never stored. */
let PS={token:null,home:null},PX=null,PGEN=0,PPOLL=0,PSEQ=0,PDONE=0,PVC={ins:{},biz:null};
let EC={data:null,at:0,busy:0,err:'',cki:0},WM={busy:0,at:0};   /* EC = Earn / check-in data from ASAX FINANCE, WM = background warm-up */
function ecReset(){LN={data:null};EC={data:null,at:0,busy:0,err:'',cki:0};WM.at=0;PVC={ins:{},biz:null}}
const PK_TITLE={send:'Send money',till:'Pay a till',mpesa:'Send to M‑Pesa',topup:'Top up',tuma:'Tuma Top-up',receive:'Receive money',request:'Request money',earn:'Earn',insights:'Insights',business:'My business',alerts:'Alerts',receipt:'Receipt',card:'ASAX Volt'};
/* M-PESA logo. Falls back to a phone icon if it can't load. */
const MPESA_LOGO='https://upload.wikimedia.org/wikipedia/commons/1/15/M-PESA_LOGO-01.svg';
const PHONE_IC='<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="3"/><path d="M11 18.5h2"/></svg>';
const MPI=`<img class="mp-logo" src="${MPESA_LOGO}" alt="M-PESA" onerror="this.outerHTML=PHONE_IC">`;
const PI={card:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',send:'<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',till:'<svg viewBox="0 0 24 24"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/></svg>',
  mpesa:MPI,topup:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',tuma:'<svg viewBox="0 0 24 24"><path d="M12 3L3 12l2.83 2.83L12 14.66l6.17-1.83L21 12l-2.83-2.83L12 5.34z"/><path d="M12 15l-2-3h4l-2 3z"/></svg>',receive:'<svg viewBox="0 0 24 24"><path d="M12 4v12M6 11l6 6 6-6M5 21h14"/></svg>',
  request:'<svg viewBox="0 0 24 24"><path d="M12 20V8M6 13l6-6 6 6M5 3h14"/></svg>',
  earn:'<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
  insights:'<svg viewBox="0 0 24 24"><path d="M5 20V11M11 20V4M17 20v-6M3 21h18"/></svg>',
  business:'<svg viewBox="0 0 24 24"><path d="M3 8h18v12H3zM9 8V5h6v3M3 13h18"/></svg>',
  alerts:'<svg viewBox="0 0 24 24"><path d="M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 21h4"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>'};
const kes=n=>mny(n,'KES');
const payRef=k=>({send:'ACS',till:'ACT',mpesa:'ACM'}[k]||'AC')+Date.now().toString(36).toUpperCase()+Array.from(crypto.getRandomValues(new Uint8Array(3))).map(b=>(b%36).toString(36)).join('').toUpperCase();
const phoneOk=v=>/^(?:\+?254|0)?[17]\d{8}$/.test(String(v).replace(/[\s-]/g,''));
const fmtPayId=v=>String(v||'').replace(/^(\d{4})(\d{4})$/,'$1 $2');

/* saved recipients: per account, this browser only */
const rcKey=()=>'asax_pay_to_'+(ME?ME.uid:'');
function rcList(){try{return JSON.parse(localStorage.getItem(rcKey())||'[]')}catch(e){return[]}}
function rcSave(r){try{localStorage.setItem(rcKey(),JSON.stringify([r].concat(rcList().filter(x=>x.k!==r.k||x.v!==r.v)).slice(0,8)))}catch(e){}}

/* session */
async function paySignIn(){const g=PGEN,t=await api('issueTicket',{service:'finance',returnUrl:FIN_HOME+'/'});const r=await finPost({action:'payAsaxLogin',ticket:t.ticket});
  if(g!==PGEN)throw{code:'GONE',message:'Signed out.'};
  if(!r.user||!r.user.staff)throw{code:'UNLINKED',message:'Link your ASAX ACCOUNT inside ASAX FINANCE first.'};
  PS.token=r.token;PS.home=null}
/* retries once only on AUTH, which the server raises before doing anything */
async function payCall(action,data){if(!PS.token)await paySignIn();const go1=()=>finPost(Object.assign({action,token:PS.token},data||{}));
  try{return await go1()}catch(e){if(e.code!=='AUTH')throw e;PS.token=null;await paySignIn();return go1()}}
async function payHomeLoad(){const q=++PSEQ,g=PGEN,r=await payCall('payHome');if(g===PGEN&&(q>PDONE||!PS.home)){PDONE=q;PS.home=r;payApply(r.kian)}return r}
function payApply(k,wrote){if(!k||!FIN.pin)return;if(wrote)PDONE=++PSEQ;FIN.data={bal:k.bal||0,tx:k.tx||[]};FIN.at=Date.now();dashSync();try{repaint()}catch(e){}}
function payEnd(){const t=PS.token;PS={token:null,home:null};if(t&&!PPOLL)finPost({action:'logout',token:t}).catch(()=>{})}
function payClose(){PX=null;const m=document.getElementById('paym');if(!m)return;m.removeAttribute('id');m.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));m.classList.add('pay-out');setTimeout(()=>m.remove(),220)}
function finReset(){PGEN++;dashDrop();fsEnd();payClose();payEnd();ecReset();FIN.pin=null;FIN.perr='';FIN.token=null;FIN.data=null;FIN.err='';FIN.unl=false;try{sessionStorage.removeItem('asax_fin')}catch(e){}}

/* sheet */
function paySheet(body){let m=document.getElementById('paym');if(!m){m=document.createElement('div');m.id='paym';m.className='modal paym';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML='<div class="card"></div>';document.body.appendChild(m)}
  const c=m.firstChild,v=PX.kind+':'+PX.step,h=`<div class="pay-h"><div><span class="mono">ASAX PAY</span><h2>${PK_TITLE[PX.kind]}</h2></div>${PX.step==='busy'?'':'<button class="link" onclick="payClose()">Close</button>'}</div>${body}`;
  if(m.dataset.v===v)return payMorph(c,h); /* same screen: patch only what changed */
  m.dataset.v=v;c.innerHTML=h;c.scrollTop=0;c.classList.remove('pay-in');void c.offsetWidth;c.classList.add('pay-in');
  const f=m.querySelector('[data-focus]');if(f)f.focus({preventScroll:true})}
/* updates the live DOM to match new markup, keeping focus, typed values and scroll */
function payMorph(el,html){const t=el.cloneNode(false);t.innerHTML=html;morphKids(el,t)}
function morphKids(a,b){const x=Array.from(a.childNodes),y=Array.from(b.childNodes);
  y.forEach((n,i)=>{const o=x[i];if(!o)return a.appendChild(n);if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName)return a.replaceChild(n,o);
    if(o.nodeType!==1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
    for(const at of Array.from(o.attributes))if(!n.hasAttribute(at.name))o.removeAttribute(at.name);
    for(const at of Array.from(n.attributes))if(o.getAttribute(at.name)!==at.value){o.setAttribute(at.name,at.value);if(at.name==='value')o.value=at.value}
    morphKids(o,n)});
  x.slice(y.length).forEach(n=>n.remove())}
const payErr=()=>PX&&PX.err?`<div class="pay-err" role="alert">${esc(PX.err)}</div>`:'';
const payWait=t=>`<div class="pay-wait"><div class="fs-mini"><i></i><i></i><b></b></div><p class="sub">${esc(t)}</p></div>`;
const payRows=L=>L.map(x=>`<div class="kv"><span>${esc(x[0])}</span><span style="text-align:right;overflow-wrap:anywhere">${esc(x[1])}</span></div>`).join('');

async function payOpen(kind,preset){
  if(!FIN.pin||!FIN.data)return bad('ASAX Pay is locked','Unlock it first');
  const x=PX={kind,step:'load',to:preset||'',amt:'',note:'',err:'',ref:'',who:null};paySheet(payWait('Connecting to ASAX PAY…'));
  try{if(!PS.home)await payHomeLoad()}catch(e){if(PX===x){x.step='fail';x.err=e.message||'Could not connect.';paySheet(payErr()+`<button class="btn primary block" onclick="payOpen('${kind}')">Try again</button>`)}return}
  if(PX!==x)return;x.step='form';payForm()}

function payForm(){const x=PX,k=x.kind,c=PS.home.cfg||{};x.step='form';
  if(k==='receive'){const u=PS.home.user||{},id=fmtPayId(u.payId),em=ME.email;
    return paySheet(`<p class="sub">Share either of these with the person paying you.</p><div class="pay-id">${esc(id)}</div><div class="mono" style="text-align:center">Your Pay ID</div>
    <div style="margin-top:18px">${payRows([['Name',u.name||ME.name],['Email',em]])}</div><div class="pay-b"><button class="btn ghost" data-v="${esc(em)}" onclick="copy(this.dataset.v,this)">Copy email</button><button class="btn primary" data-v="${esc(u.payId||'')}" onclick="copy(this.dataset.v,this)">Copy Pay ID</button></div>`)}
  const lab={send:['Pay ID, ASAX email or staff code','4821 7305 or name@example.com','text'],till:['Till number','7 digits','numeric'],mpesa:['Safaricom number','0712 345 678','tel'],topup:['M-Pesa number to charge','0712 345 678','tel'],tuma:['Safaricom number to charge','0712 345 678','tel']}[k];
  const rc=rcList().filter(r=>r.k===k);
  const hint={send:'Free between ASAX PAY accounts.',till:'No charge to you. The business pays the till fee.',mpesa:(c.b2cFee!=null?c.b2cFee+'% M-Pesa fee applies. ':'')+'Whole shillings, KES 10 or more.',topup:'You’ll get an M-Pesa prompt on that phone. Enter your M-Pesa PIN there.',tuma:'You’ll get an M-Pesa prompt on that phone. Enter your M-Pesa PIN there.'}[k];
  paySheet(`${k==='mpesa'||k==='topup'?'<div class="mp-band">'+MPI+'</div>':''}<div class="pay-bal"><span class="mono">Available</span><b>${esc(FHIDE?'••••••':kes(FIN.data?FIN.data.bal:0))}</b></div>
  <form onsubmit="payReview(event)">${rc.length?`<div class="tabs">${rc.map((r,i)=>`<button type="button" onclick="payPick(${i})">${esc(r.name)}</button>`).join('')}</div>`:''}
  <label for="pyTo">${lab[0]}</label><input id="pyTo" inputmode="${lab[2]}" placeholder="${lab[1]}" autocomplete="off" value="${esc(x.to)}" ${x.to?'':'data-focus'}>
  <label for="pyAmt">Amount (KES)</label><input id="pyAmt" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(x.amt)}" ${x.to?'data-focus':''}>
  ${k==='send'||k==='till'?`<label for="pyNote">Note (optional)</label><input id="pyNote" maxlength="80" value="${esc(x.note)}">`:''}
  <p class="sub pay-hint">${esc(hint)}</p>${payErr()}<button class="btn primary block">${k==='topup'?'Send M-Pesa prompt':'Continue'}</button></form>`)}
function payPick(i){const r=rcList().filter(r=>r.k===PX.kind)[i];if(!r)return;payRead();PX.to=r.v;PX.err='';payForm()}
function payRead(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};PX.to=g('pyTo');PX.amt=g('pyAmt').replace(/,/g,'');PX.note=g('pyNote')}

async function payReview(ev){ev.preventDefault();const x=PX;if(!x||x.step!=='form')return;payRead();x.err='';
  const k=x.kind,c=PS.home.cfg||{},a=Number(x.amt),whole=k==='mpesa'||k==='topup'||k==='tuma',min=k==='mpesa'?10:(k==='tuma'?1:(c.min||1)),max=c.max||250000;
  const fee=k==='mpesa'?Math.round(a*(c.b2cFee||0))/100:0,fail=m=>{x.err=m;payForm()};
  if(!x.to)return fail('Enter who you’re paying.');
  if(whole&&!phoneOk(x.to))return fail('Enter a valid Safaricom number, e.g. 0712 345 678.');
  if(k==='till'&&!/^\d{7}$/.test(x.to.replace(/[\s-]/g,'')))return fail('A till number has 7 digits.');
  if(!/^\d+(\.\d{1,2})?$/.test(x.amt)||!(a>=min)||a>max)return fail('Enter an amount from '+kes(min)+' to '+kes(max)+'.');
  if(whole&&!Number.isInteger(a))return fail('M-Pesa only takes whole shillings.');
  if(k!=='topup'&&k!=='tuma'&&FIN.data&&a+fee>FIN.data.bal)return fail('Not enough balance'+(fee?' for the amount plus the '+kes(fee)+' fee':'')+'.');
  x.a=a;x.fee=fee;if(k==='topup')return payTopUp();
  if(k==='tuma')return payTumaTopUp();
  if(k==='mpesa'){x.who={name:'M-Pesa '+x.to,sub:x.to};return payConfirm()}
  x.step='busy';paySheet(payWait('Checking the recipient…'));
  try{if(k==='send'){const r=await payCall('payLookup',{code:x.to});x.who={name:r.name,sub:r.payId?'Pay ID '+fmtPayId(r.payId):r.email||x.to}}
    else{const r=await payCall('merchantLookup',{till:x.to.replace(/[\s-]/g,'')});if(r.own)throw{message:'You can’t pay your own till.'};x.who={name:r.biz,sub:'Till '+r.till+' · '+r.cat}}}
  catch(e){if(PX!==x)return;x.step='form';return fail(e.message||'Could not find that recipient.')}
  if(PX===x)payConfirm()}

function payConfirm(){const x=PX;x.step='confirm';if(!x.ref)x.ref=payRef(x.kind);
  paySheet(`<div class="pay-who"><div class="ic">${PI[x.kind]}</div><div><b>${esc(x.who.name)}</b><span>${esc(x.who.sub)}</span></div></div><div class="stat" style="text-align:center">${esc(kes(x.a))}</div>
  <div style="margin-top:8px">${payRows([['Fee',kes(x.fee)],['Total',kes(x.a+x.fee)]].concat(x.note?[['Note',x.note]]:[]))}</div>
  <form onsubmit="payGo(event)"><label for="pyPin">ASAX PAY PIN</label><input id="pyPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" data-focus>${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="${x.unsure?'payClose()':'payBack()'}">${x.unsure?'Close':'Back'}</button><button class="btn primary">Pay ${esc(kes(x.a+x.fee))}</button></div></form>`)}
/* editing the payment makes it a new one, so it gets a new reference */
function payBack(){PX.ref='';PX.err='';payForm()}

async function payGo(ev){ev.preventDefault();const x=PX;if(!x||x.step!=='confirm')return;
  const pin=document.getElementById('pyPin').value.trim();if(!/^\d{4,8}$/.test(pin)){x.err='Enter your ASAX PAY PIN.';return payConfirm()}
  x.step='busy';x.err='';paySheet(payWait('Sending '+kes(x.a)+'…'));
  const g=PGEN,d={pin,amount:x.a,ref:x.ref},act={send:'paySend',till:'merchantPay',mpesa:'payToMpesa'}[x.kind];
  if(x.kind==='send'){d.to=x.to;d.note=x.note}else if(x.kind==='till'){d.till=x.to.replace(/[\s-]/g,'');d.note=x.note}else d.phone=x.to.replace(/[\s-]/g,'');
  try{const r=await payCall(act,d);if(g!==PGEN)return;payApply(r.kian,true);
    const t=r.duplicate&&((r.kian&&r.kian.tx)||[]).find(t=>t.ref===x.ref);if(t&&txSt(t)==='failed')throw{code:'FAILED',message:t.err||'That payment failed.'};
    payDone(x,r)}
  catch(e){if(g!==PGEN)return;payFail(x,e)}}
function payFail(x,e){const m=e.message||'The payment didn’t go through.';
  if(e.code==='NET'||e.code==='SERVER'){x.step='unknown';x.err=m;if(PX===x)payUnknown();else bad('Payment not confirmed','Check your transactions before paying again');return}
  if(e.code==='LOCK'){payClose();finLock(true);FIN.perr=m;repaint();return bad('ASAX Pay locked',m)}
  if(PX!==x)return bad('Payment failed',m);
  x.err=m;if(e.code==='PIN'||e.code==='BUSY')return payConfirm();
  x.ref='';x.unsure=false;x.step='fail';payHomeLoad().catch(()=>{});
  paySheet(payErr()+`<p class="sub">Nothing was sent.</p><div class="pay-b"><button class="btn ghost" onclick="payClose()">Close</button><button class="btn primary" onclick="payBack()">Edit payment</button></div>`)}
function payUnknown(note){const x=PX;x.step='unknown';x.unsure=true;
  paySheet(`<h3 class="warn">We couldn’t confirm this payment</h3><p class="sub">${esc(note||x.err)} It may or may not have gone through, so don’t start a new one yet.</p>${payRows([['To',x.who.name],['Amount',kes(x.a)],['Reference',x.ref]])}
  <div class="pay-b"><button class="btn ghost" onclick="payClose()">Close</button>${note&&x.kind!=='mpesa'?'<button class="btn ghost" onclick="payConfirm()">Retry safely</button>':''}<button class="btn primary" onclick="payCheck()">Check status</button></div>`)}
async function payCheck(){const x=PX;if(!x)return;x.step='busy';paySheet(payWait('Checking your transactions…'));
  try{const h=await payHomeLoad();if(PX!==x)return;const t=((h.kian&&h.kian.tx)||[]).find(t=>t.ref===x.ref);
    if(!t)return payUnknown(x.kind==='mpesa'?'It isn’t in your transactions yet. Check your M-Pesa messages.':'It isn’t in your transactions. Retrying uses the same reference, so you won’t be charged twice.');
    if(txSt(t)==='failed')return payFail(x,{code:'FAILED',message:t.err||'That payment failed.'});payDone(x,{})}
  catch(e){if(PX===x)payUnknown(e.message)}}

function payDone(x,r){rcSave({k:x.kind,v:x.to,name:x.who.name});const pend=x.kind==='mpesa',title=pend?'On its way':'Payment sent';
  ok(title,kes(x.a)+' to '+x.who.name);if(PX!==x)return;x.step='done';
  paySheet(`<div class="pay-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3 style="text-align:center">${title}</h3>${pend?'<p class="sub" style="text-align:center">M-Pesa is processing it. It shows as pending until Safaricom confirms.</p>':''}
  ${payRows([['To',x.who.name],['Amount',kes(x.a)],['Fee',kes(r.fee!=null?r.fee:x.fee)],['Reference',x.ref],['When',full(Date.now())]])}
  <div class="pay-b"><button class="btn ghost" data-v="${esc(x.ref)}" onclick="copy(this.dataset.v,this)">Copy reference</button><button class="btn primary" onclick="payClose()">Done</button></div>`)}

/* top up: STK push, then poll until Safaricom answers */
async function payTopUp(){const x=PX,g=PGEN;x.step='busy';paySheet(payWait('Contacting M-Pesa…'));let id;
  try{const r=await payCall('payTopup',{phone:x.to.replace(/[\s-]/g,''),amount:x.a});id=r.checkoutId}
  catch(e){if(g!==PGEN||PX!==x)return;x.step='form';x.err=(e.message||'M-Pesa could not start the payment.')+(e.code==='NET'?' Check your phone before trying again.':'');return payForm()}
  if(g!==PGEN)return;rcSave({k:'topup',v:x.to,name:x.to});x.step='wait';
  const show=()=>{if(PX===x)paySheet(payWait('Approve '+kes(x.a)+' on '+x.to+' by entering your M-Pesa PIN. You can close this and we’ll tell you the result.'))};show();
  PPOLL++;let res=null;
  try{for(let i=0;i<35&&!res&&g===PGEN;i++){await sleep(3000);if(g!==PGEN)break;try{const s=await payCall('payTopupStatus',{checkoutId:id});if(s.status&&s.status!=='PENDING')res=s}catch(e){}}}
  finally{PPOLL--}
  if(g!==PGEN)return;
  const good=res&&res.status==='SUCCESS',title=!res?'Still waiting':good?'Top-up received':res.status==='CANCELLED'?'Top-up cancelled':'Top-up failed';
  const text=!res?'M-Pesa hasn’t answered yet. If you approved it, your balance will update shortly.':good?kes(x.a)+' added'+(res.receipt?' · '+res.receipt:''):res.desc||'M-Pesa did not complete it.';
  if(good){payApply(res.kian,true);ok(title,text)}else if(res)bad(title,text);else island('info',title,text);
  if(PX===x){x.step='done';paySheet(`<h3>${title}</h3><p class="sub">${esc(text)}</p><button class="btn primary block" onclick="payClose()">Done</button>`)}}

/* top up via Tuma STK push: admin only, then poll until Tuma answers */
async function payTumaTopUp(){const x=PX,g=PGEN;x.step='busy';paySheet(payWait('Contacting Tuma…'));let id;
  try{const r=await payCall('tumaTopup',{phone:x.to.replace(/[\s-]/g,''),amount:x.a});id=r.checkoutId}
  catch(e){if(g!==PGEN||PX!==x)return;x.step='form';x.err=(e.message||'Tuma could not start the payment.')+(e.code==='NET'?' Check your phone before trying again.':'');return payForm()}
  if(g!==PGEN)return;rcSave({k:'tuma',v:x.to,name:x.to});x.step='wait';
  const show=()=>{if(PX===x)paySheet(payWait('Approve '+kes(x.a)+' on '+x.to+' by entering your M-Pesa PIN. You can close this and we’ll tell you the result.'))};show();
  PPOLL++;let res=null;
  try{for(let i=0;i<35&&!res&&g===PGEN;i++){await sleep(3000);if(g!==PGEN)break;try{const s=await payCall('tumaTopupStatus',{checkoutId:id});if(s.status&&s.status!=='PENDING')res=s}catch(e){}}}
  finally{PPOLL--}
  if(g!==PGEN)return;
  const good=res&&res.status==='SUCCESS',title=!res?'Still waiting':good?'Top-up received':res.status==='CANCELLED'?'Top-up cancelled':'Top-up failed';
  const text=!res?'Tuma hasn’t answered yet. If you approved it, your balance will update shortly.':good?kes(x.a)+' added'+(res.receipt?' · '+res.receipt:''):res.desc||'Tuma did not complete it.';
  if(good){payApply(res.kian,true);ok(title,text)}else if(res)bad(title,text);else island('info',title,text);
  if(PX===x){x.step='done';paySheet(`<h3>${title}</h3><p class="sub">${esc(text)}</p><button class="btn primary block" onclick="payClose()">Done</button>`)}}

/* ═════════════════════════════ ACTION TILES ═════════════════════════════ */
const PV_KINDS=['request','earn','insights','business','alerts'],ACT_ORDER=['send','till','mpesa','topup','receive','request','earn','insights','business','alerts'];
function payIsAdmin(){const r=PS.home&&PS.home.user;if(!r)return false;const roles=(r.roles||[]).concat(r.role?[r.role]:[]);return roles.some(function(x){return x.toLowerCase()==='ceo'||x.toLowerCase()==='admin'})}
function payTile(k){const u=(PS.home&&PS.home.unread)||0,f=k==='forex'?'fxOpen()':k==='tuma'?"payOpen('tuma')":PV_KINDS.indexOf(k)>=0?`payView('${k}')`:`payOpen('${k}')`;
  return `<button type="button" onclick="${f}"><i>${PI[k]}</i><span>${PK_TITLE[k]}</span>${k==='alerts'&&u?`<em class="pay-badge">${u>9?'9+':u}</em>`:''}</button>`}
function payActions(){const tiles=['send','till','mpesa','topup'].concat(payIsAdmin()?['tuma']:[]);return `<div class="bk-q">${tiles.map(payTile).join('')}</div>`}
/* The dashboard builds its own four tiles, so add-on scripts that wrap payActions() can't change them */
function bkQuick(){const adm=payIsAdmin();return `<div class="bk-q"${adm?' style="grid-template-columns:repeat(5,minmax(0,1fr))"':''}>${['send','till','mpesa','topup'].concat(adm?['tuma']:[]).map(k=>`<button type="button" onclick="payOpen('${k}')"><i>${PI[k]}</i><span>${PK_TITLE[k]}</span></button>`).join('')}</div>`}
function earnSum(){const e=EC.data;if(!e)return `<span class="s">${EC.err?'Could not load · tap to open':'Loading your locked funds…'}</span>`;
  const a=(e.stakes||[]).filter(x=>x.status==='active');if(!a.length)return '<span class="s">Nothing locked yet · tap to start earning</span>';
  const sum=k=>a.reduce((n,x)=>n+(+x[k]||0),0),acc=sum('acc'),d=Math.max(0,Math.ceil((Math.min(...a.map(x=>+new Date(x.end)))-Date.now())/864e5));
  return `<span class="s">${esc(kes(sum('amt')))} locked · ${acc<0?'−':'+'}${esc(kes(Math.abs(acc)))} yield</span><span class="s">${d?'Matures in '+d+' day'+(d>1?'s':''):'Matures today'}</span>`}
/* once an issuer approves it, put the official network logo URL (from their brand kit) here */
const VC_NETWORK_LOGO='';
function cardSoon(){if(!FIN.pin||!FIN.data)return bad('ASAX Pay is locked','Unlock it first');PX={kind:'card',step:'show',err:''};
  const sparks=Array.from({length:14},(_,i)=>`<i class="vc-spark" style="--a:${i*360/14}deg;--r:${120+(i%3)*30}px"></i>`).join('');
  const feats=[['till','Pay online','Check out using the money in your Kian account.'],['insights','Track every payment','Card spending shows in your transactions.'],['alerts','Stay in control','Set spending limits and freeze your card any time.']];
  paySheet(`<div class="vcx"><div class="vc-stage"><i class="vc-glow"></i><i class="vc-wave"></i><i class="vc-wave two"></i>${sparks}
  <div class="vc3"><div class="vc-flip" data-a="0" role="button" tabindex="0" aria-label="Flip card" onpointerdown="vcDown(this,event)" onpointermove="vcMove(this,event)" onpointerup="vcUp(this,event)" onpointercancel="vcUp(this,event)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();vcFlip()}">
  <div class="vc vc-front"><div class="vc-top"><b>ASAX VOLT</b><span>VIRTUAL · SAMPLE</span></div><i class="vc-chip"></i><div class="vc-no">0000 0000 0000 0000</div><div class="vc-bot"><span>${esc((ME&&ME.name)||'Your name')}</span><span>EXP 00/00</span>${VC_NETWORK_LOGO?`<img class="vc-net" src="${VC_NETWORK_LOGO}" alt="Card network">`:''}</div></div>
  <div class="vc vc-back"><i class="vc-stripe"></i><div class="vc-sign"><span>${esc((ME&&ME.name)||'Your name')}</span><b>CVV 000</b></div><p>Sample card for preview only. It cannot be used to pay.</p><div class="vc-top"><b>ASAX VOLT</b><span>KIAN ACCOUNT</span></div></div></div></div></div>
  <button type="button" class="btn ghost mini vc-turn" onclick="vcFlip()">Flip card</button>
  <div class="vc-title"><span class="pay-soon">COMING SOON</span><h3>Your Kian balance, on a card</h3><p class="sub">Here’s what we’re planning for ASAX Volt, your ASAX PAY virtual card.</p></div>
  <div class="vc-feats">${feats.map((f,i)=>`<div style="--i:${i}"><div class="vc-ic">${PI[f[0]]}</div><div><b>${f[1]}</b><span>${f[2]}</span></div></div>`).join('')}</div>
  <h3 class="pay-sec">How shopping online will work</h3>${payRows([['1. Shop','Choose card payment at checkout'],['2. Enter','Your card number, expiry and CVV'],['3. Confirm','Approve the payment securely'],['4. Done','The money leaves your Kian account']])}
  <p class="sub pay-hint">Planned for shopping sites, app stores and subscriptions that accept the card’s network. Never share your card number or CVV.</p>
  <button class="btn primary block vc-done" onclick="payClose()">Can’t wait</button></div>`);try{navigator.vibrate&&navigator.vibrate([12,60,20])}catch(e){}}
let VCD=null;
function vcSet(el,a){el.dataset.a=a;el.style.transform='rotateY('+a+'deg)'}
function vcFlip(){const el=document.querySelector('#paym .vc-flip');if(el)vcSet(el,Math.round(+el.dataset.a/180)*180+180)}
function vcDown(el,e){VCD={x:e.clientX,a:+el.dataset.a,m:0};el.classList.add('drag');try{el.setPointerCapture(e.pointerId)}catch(x){}}
function vcMove(el,e){if(!VCD)return;const d=e.clientX-VCD.x;VCD.m=Math.max(VCD.m,Math.abs(d));vcSet(el,VCD.a+d*.8)}
function vcUp(el,e){if(!VCD)return;const tap=VCD.m<6&&e.type==='pointerup';VCD=null;el.classList.remove('drag');if(tap)vcFlip();else vcSet(el,Math.round(+el.dataset.a/180)*180)}

/* ═════════════════════════════ BACKGROUND WARM-UP ═════════════════════════════
   After unlock, quietly loads the home data (alerts badge) and the check-in / Earn data about once a minute.
   A failure here never shows an error toast; the check-in strip shows it with a Retry button. */
function warm(){if(WM.busy||!FIN.pin||!FIN.data||FIN.busy)return;if(Date.now()-WM.at<60000)return;WM.busy=1;WM.at=Date.now();const g=PGEN;
  (async()=>{try{await payHomeLoad().catch(()=>{});await ecoLoad().catch(()=>{})}finally{WM.busy=0;if(g===PGEN){try{repaint()}catch(e){}}}})()}
async function ecoLoad(){const g=PGEN;EC.busy=1;
  try{const r=await payCall('econMine');if(g!==PGEN||!FIN.pin)return;EC.data=r;EC.at=Date.now();EC.err=''}
  catch(e){if(g===PGEN){EC.err=e&&e.message||'Could not load your check-in.';EC.at=Date.now()}throw e}
  finally{if(g===PGEN)EC.busy=0}}

/* ═════════════════════════════ DAILY CHECK-IN ═════════════════════════════ */
const CK_MAX=200;   /* mirrors ECON.CHECKIN_MAX on the server; only used to show tomorrow's reward */
function ckStrip(){const e=EC.data;
  if(!e)return `<div class="ck" data-k="ck"><div class="ck-l"><div class="ck-ic">${PI.cal}</div><div><b>Daily check-in</b><span class="s">${EC.err?esc(EC.err):'Loading your streak…'}</span></div></div>${EC.err?'<button class="btn ghost mini" onclick="ckRetry()">Retry</button>':''}</div>`;
  const s=e.streak||{n:0,done:false,reward:50},live=(s.done||s.reward>50)?s.n:0,filled=live?((live-1)%7)+1:0,nx=Math.min(CK_MAX,(s.reward||50)+10);
  const sub=s.done?'Day '+s.n+' streak · tomorrow +'+kes(nx):live?live+'-day streak · keep it going':'Start a streak: the bonus grows every day';
  const pips=Array.from({length:7},(_,i)=>`<i class="${i<filled?'on':''}"></i>`).join('');
  return `<div class="ck${s.done?' done':''}" data-k="ck"><div class="ck-l"><div class="ck-ic">${s.done?PI.check:PI.cal}</div><div><b>Daily check-in</b><span class="s">${esc(sub)}</span><div class="ck-pips">${pips}</div></div></div>${s.done?`<span class="ck-done">${PI.check}Done today</span>`:`<button class="btn primary mini" onclick="ckGo()" ${EC.cki?'disabled':''}>${EC.cki?'Claiming…':'Claim KES '+(+s.reward).toLocaleString()}</button>`}</div>`}
function ckRetry(){EC.err='';EC.at=0;WM.at=0;repaint()}
async function ckGo(){if(EC.cki||!FIN.pin)return;EC.cki=1;const g=PGEN;try{repaint()}catch(e){}
  try{const r=await payCall('econCheckin');if(g!==PGEN)return;
    ok('Checked in · day '+r.streak,'+'+kes(r.reward)+' added to your Kian account');
    if(EC.data)EC.data.streak={n:r.streak,done:true,reward:r.reward};
    payHomeLoad().catch(()=>{});ecoLoad().catch(()=>{})}
  catch(e){if(g!==PGEN)return;const m=e&&e.message||'';
    if(/already/i.test(m)){bad('Already checked in','Come back tomorrow for the next bonus');ecoLoad().catch(()=>{})}
    else bad('Check-in failed',m||'Try again in a moment.')}
  finally{if(g===PGEN){EC.cki=0;try{repaint()}catch(e){}}}}

/* ═════════════════════════════ SHARED HELPERS FOR THE NEW SHEETS ═════════════════════════════ */
async function payView(kind){
  if(!FIN.pin||!FIN.data)return bad('ASAX Pay is locked','Unlock it first');
  const x=PX={kind,step:'load',err:''};if(kind==='insights'){x.range=30;x.ins=Object.assign({},PVC.ins)}
  const has=kind==='earn'?!!EC.data:kind==='insights'?!!PVC.ins[30]:kind==='business'?!!(PVC.biz&&PS.home):kind==='loan'?!!LN.data:!!PS.home;
  if(has){if(kind==='business')Object.assign(x,PVC.biz);x.step='form';pvRender(x)}else paySheet(paySkel());
  try{await pvLoad(x)}catch(e){if(PX!==x||pvLock(e)||has)return;x.step='fail';x.err=e.message||'Could not load.';paySheet(payErr()+`<button class="btn primary block" onclick="payView('${kind}')">Try again</button>`);return}
  if(PX===x&&(!has||x.step==='form'))pvDraw(x)}
const paySkel=()=>'<div class="sk"><i></i><i></i><i></i><i></i></div>';
/* re-render without losing what is being typed */
function pvDraw(x){if(x.kind==='request'&&document.getElementById('rqAmt'))return reqPrev();if(x.kind==='earn')earnRead();if(x.kind==='business'&&document.getElementById('bzBiz'))bizRead();pvRender(x)}
async function pvLoad(x){
  if(x.kind==='earn')await ecoLoad();
  else if(x.kind==='insights')await insLoad(x,true);
  else if(x.kind==='alerts')await payHomeLoad();
  else if(x.kind==='loan')await loanLoad();
  else if(x.kind==='business'){if(!PS.home)await payHomeLoad();const m=(await payCall('merchantMine')).merchant,sales=m&&m.status==='APPROVED'&&m.till?await payCall('merchantSales'):null;x.m=m;x.sales=sales;PVC.biz={m,sales}}
  else if(x.kind==='request'){if(!PS.home)await payHomeLoad()}}
function pvRender(x){({earn:rEarn,insights:rIns,alerts:rAlerts,business:rBiz,request:rReq,loan:rLoan})[x.kind](x)}
async function pvReload(){const x=PX;if(!x)return;x.err='';
  try{await pvLoad(x)}catch(e){if(PX!==x||pvLock(e))return;x.err=e.message||'Could not refresh.'}
  if(PX===x&&x.step==='form')pvDraw(x)}
function pvLock(e){if(e&&e.code==='LOCK'){const m=e.message;payClose();finLock(true);FIN.perr=m;repaint();bad('ASAX Pay locked',m);return true}return false}
function pvFail(x,e,back){if(pvLock(e))return;const m=e&&e.message||'Something went wrong.';if(PX!==x)return bad('Failed',m);
  x.err=(e&&(e.code==='NET'||e.code==='SERVER'))?m+' We couldn’t confirm the result, so check before trying again.':m;back()}
/* ═════ SHARE LINKS (expire after 15 minutes) ═════ */
function shareDoc(){const x=PX;if(!x)return null;
  if(x.kind==='receipt'){const t=x.t,st=txSt(t);return {kind:'Transaction receipt',title:txTitle(t),amount:(txIn(t)?'+':'−')+mny(t.amt,t.cur),status:st==='failed'?'Failed':st==='pending'?'Pending':'Completed',rows:[[txIn(t)?'From':'To',t.name||'—'],['Method',METH[t.m]||t.m||'—'],['Reference',t.ref],['Date',full(t.d)]]}}
  if(x.kind==='request'){const u=PS.home.user||{},g=i=>((document.getElementById(i)||{}).value||'').trim(),a=Number(g('rqAmt').replace(/,/g,''));return {kind:'Payment request',title:'Send money to '+(u.name||ME.name),amount:a>0?kes(a):'',status:'',rows:[['Pay ID',fmtPayId(u.payId)],['Name',u.name||ME.name]].concat(g('rqNote')?[['For',g('rqNote')]]:[])}}
  if(x.kind==='business'&&x.m)return {kind:'Business till',title:x.m.biz,amount:fmtTill(x.m.till),status:'',rows:[['Till number',x.m.till],['How to pay','ASAX PAY → Pay a till']]};
  return null}
async function shareTxt(t,b){const doc=shareDoc();if(!doc||(b&&b.classList.contains('loading')))return;if(b)b.classList.add('loading');const g=PGEN;
  try{const r=await api('shareMake',{doc});if(g===PGEN)shareShow(r.doc,location.origin+location.pathname+'#share='+r.token)}
  catch(e){bad('Could not create the link',e.message||'Try again.')}
  finally{if(b)b.classList.remove('loading')}}
function shareShow(d,url,gone){let o=document.getElementById('pshare');if(o){clearInterval(o.t);o.remove()}
  o=document.createElement('div');o.id='pshare';
  o.innerHTML=`<div class="card"><div class="sh-h"><div class="sh-logo">${PL}</div><div><span class="mono">ASAX PAY</span><b>${esc(d?d.kind:'Shared link')}</b></div></div>${d?`${d.amount?`<div class="sh-amt">${esc(d.amount)}</div>`:''}<h3>${esc(d.title)}</h3>${d.status?`<span class="chip ${d.status==='Completed'?'ok':''}">${esc(d.status.toUpperCase())}</span>`:''}<div class="sh-rows">${payRows(d.rows)}</div><p class="sh-note">Shared by ${esc(d.by)}. This is not proof of payment; confirm it in ASAX PAY.</p><p class="sh-time mono"></p>`:`<p class="sub">${esc(gone)}</p>`}<div class="pay-b">${url?'<button class="btn ghost" data-a="copy">Copy link</button><button class="btn ghost" data-a="send">Send</button>':''}<button class="btn primary" data-a="close">Close</button></div></div>`;
  document.body.appendChild(o);
  o.onclick=ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='close'){clearInterval(o.t);o.remove()}else if(a==='send'&&navigator.share)navigator.share({title:'ASAX PAY · '+d.kind,url}).catch(()=>{});else copy(url,b)};
  if(!d)return;const end=Date.now()+d.left,tick=()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));if(!s){clearInterval(o.t);return shareShow(null,'', 'This link has expired.')}o.querySelector('.sh-time').textContent='Link expires in '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};o.t=setInterval(tick,1000);tick()}
/* anyone opening a share link sees the card */
(function(){const open=()=>{const m=/^#share=([a-f0-9]{64})$/.exec(location.hash);if(!m)return;
  const go=()=>api('shareView',{share:m[1]}).then(r=>shareShow(r.doc,'')).catch(e=>shareShow(null,'',e.message||'This link has expired.'));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0)};open();window.addEventListener('hashchange',open)})();
document.addEventListener('visibilitychange',()=>{const o=document.getElementById('pshare');if(document.hidden&&o&&!location.hash.startsWith('#share=')){clearInterval(o.t);o.remove()}});
const dd=(n)=>String(n).slice(8);
function barsHtml(rows){const mx=Math.max(1,...rows.map(r=>Math.max(r.i,r.o)));
  return `<div class="ins-bars">${rows.map(r=>`<div class="ins-col" title="${esc(r.l)}"><div class="ins-pair"><i class="in" style="height:${r.i?Math.max(3,r.i/mx*100):0}%"></i><i class="out" style="height:${r.o?Math.max(3,r.o/mx*100):0}%"></i></div><span>${esc(r.l)}</span></div>`).join('')}</div>`}
function catHtml(o,cls){o=o||{};const ks=Object.keys(o).sort((a,b)=>o[b]-o[a]),t=ks.reduce((a,k)=>a+o[k],0)||1;
  return ks.length?ks.map(k=>`<div class="cat"><div><span>${esc(k)}</span><b>${esc(kes(o[k]))}</b></div><div class="cat-bar"><i class="${cls}" style="width:${(o[k]/t*100).toFixed(1)}%"></i></div></div>`).join(''):'<p class="sub">Nothing here yet.</p>'}

/* ═════════════════════════════ RECEIPTS + PAY AGAIN ═════════════════════════════ */
const METH={staff:'ASAX PAY transfer',till:'Business till',mpesa:'M-Pesa',mpesa_b2c:'M-Pesa',pool:'Trading pool',award:'Reward or fee',bank:'Bank',card:'Card'};
function txAgain(t){if(txIn(t)||txSt(t)!=='done'||t.mode==='withdraw')return null;const n=String(t.name||'');
  if(t.m==='till'){const x=/Till (\d{7})/.exec(n);return x?{k:'till',v:x[1]}:null}
  if(t.m==='mpesa'||t.m==='mpesa_b2c'){const d=n.replace(/\D/g,'');return d.length>=9?{k:'mpesa',v:'0'+d.slice(-9)}:null}
  if(t.m==='staff'){const r=rcList().find(r=>r.k==='send'&&r.name===n);return r?{k:'send',v:r.v}:null}
  return null}
function txOpen(ref){const t=FIN.data&&FIN.data.tx.find(x=>x.ref===ref);if(!t)return;PX={kind:'receipt',step:'show',err:'',t:t,again:txAgain(t)};rRcpt(PX)}
function txRepay(){const a=PX&&PX.again;if(!a)return;payOpen(a.k,a.v)}
function rRcpt(x){const t=x.t,st=txSt(t),inn=txIn(t),stTxt=st==='failed'?'Failed':st==='pending'?'Pending':'Completed';
  const icon=st==='failed'?PI.x:st==='pending'?PI.clock:PI.check,amt=(inn?'+':'−')+mny(t.amt,t.cur);
  x.share='ASAX PAY receipt\n'+txTitle(t)+'\nAmount: '+mny(t.amt,t.cur)+'\nStatus: '+stTxt+'\nReference: '+t.ref+'\nDate: '+full(t.d);
  paySheet(`<div class="pay-ok ${st}">${icon}</div><div class="stat" style="text-align:center">${esc(amt)}</div><p class="sub" style="text-align:center">${esc(txTitle(t))}</p>
  ${payRows([['Status',stTxt],['Type',inn?'Money in':'Money out'],[inn?'From':'To',t.name||'—'],['Method',METH[t.m]||t.m||'—'],['Reference',t.ref],['Date',full(t.d)]].concat(t.err?[['Reason',t.err]]:[]))}
  <div class="pay-b"><button class="btn ghost" data-v="${esc(t.ref)}" onclick="copy(this.dataset.v,this)">Copy reference</button><button class="btn ghost" onclick="shareTxt(PX.share,this)">Share</button>${x.again?'<button class="btn primary" onclick="txRepay()">Pay again</button>':'<button class="btn primary" onclick="payClose()">Done</button>'}</div>`)}

/* ═════════════════════════════ REQUEST MONEY ═════════════════════════════ */
function reqText(){const u=PS.home.user||{},g=id=>{const e=document.getElementById(id);return e?e.value.trim():''},a=Number(g('rqAmt').replace(/,/g,'')),n=g('rqNote'),m=PS.home.merchant;
  let t='Hi! Please send '+(a>0?kes(a):'money')+' to me on ASAX PAY'+(n?' for '+n:'')+'.\nPay ID: '+fmtPayId(u.payId)+'\nName: '+(u.name||ME.name)+(ME.email?'\nASAX email: '+ME.email:'');
  if(m&&m.status==='APPROVED'&&m.till)t+='\nOr pay my business '+m.biz+' on Till '+m.till+'.';return t}
function reqPrev(){const e=document.getElementById('rqPrev');if(e&&PX)e.textContent=PX.share=reqText()}
function rReq(x){x.step='form';
  paySheet(`<p class="sub">Make a message with your Pay ID and send it on WhatsApp, SMS or anywhere. Sending money between ASAX PAY accounts is free.</p>
  <label for="rqAmt">Amount (optional)</label><input id="rqAmt" inputmode="decimal" placeholder="0" autocomplete="off" oninput="reqPrev()">
  <label for="rqNote">What it’s for (optional)</label><input id="rqNote" maxlength="80" oninput="reqPrev()" data-focus>
  <pre id="rqPrev" class="pay-pre"></pre><div class="pay-b"><button class="btn ghost" onclick="copy(PX.share,this)">Copy</button><button class="btn primary" onclick="shareTxt(PX.share,this)">Share</button></div>`);reqPrev()}

/* ═════════════════════════════ ALERTS ═════════════════════════════ */
function rAlerts(x){x.step='form';const L=((PS.home&&PS.home.notifs)||[]).slice(0,30),un=L.filter(n=>!n.read).length;
  const col=n=>n.ty==='success'?'var(--ok)':n.ty==='error'?'var(--danger)':n.ty==='warn'?'#ffd98a':'var(--text-2)';
  paySheet((L.length?L.map(n=>`<div class="item"><div class="ic" style="color:${col(n)}">${PI.alerts}</div><div class="meta"><b>${esc(n.t)}</b><span>${esc(n.b)} · ${ago(n.ts)}</span></div>${n.read?'':'<span class="chip ok">NEW</span>'}</div>`).join(''):'<div class="empty">No alerts yet</div>')+'<button class="btn primary block" style="margin-top:16px" onclick="payClose()">Done</button>');
  if(un)payCall('notifMark',{all:true}).then(()=>{if(PS.home){(PS.home.notifs||[]).forEach(n=>n.read=true);PS.home.unread=0}try{repaint()}catch(e){}}).catch(()=>{})}

/* ═════════════════════════════ INSIGHTS + STATEMENT ═════════════════════════════ */
async function insLoad(x,force){const d=x.range,to=Date.now();x.ins=x.ins||{};if(x.ins[d]&&!force)return;x.ins[d]=PVC.ins[d]=await payCall('payHistory',{from:to-d*864e5,to})}
async function insRange(d){const x=PX;if(!x||x.kind!=='insights')return;x.want=d;x.err='';
  if(!x.ins[d]){document.querySelectorAll('#paym [onclick^="insRange"]').forEach(b=>b.classList.toggle('loading',b.getAttribute('onclick')==='insRange('+d+')'));
    try{const to=Date.now();x.ins[d]=PVC.ins[d]=await payCall('payHistory',{from:to-d*864e5,to})}catch(e){if(PX!==x||pvLock(e))return;document.querySelectorAll('#paym .loading').forEach(b=>b.classList.remove('loading'));return bad('Could not load',e.message||'Try again.')}}
  if(PX===x&&x.want===d){x.range=d;rIns(x)}}
function rIns(x){x.step='form';const r=x.ins[x.range],net=(r.inn||0)-(r.out||0),rows=(r.days||[]).slice(-31).map(d=>({l:dd(d.d),i:d.i||0,o:d.o||0}));
  paySheet(`<div class="tabs">${[7,30,90].map(d=>`<button class="${x.range===d?'on':''}" onclick="insRange(${d})">${d} days</button>`).join('')}</div>
  <div class="ins-sum"><div><span class="mono">In</span><b style="color:var(--ok)">${esc(kes(r.inn))}</b></div><div><span class="mono">Out</span><b>${esc(kes(r.out))}</b></div><div><span class="mono">Net</span><b style="color:${net<0?'var(--danger)':'var(--ok)'}">${esc((net<0?'−':'+')+kes(Math.abs(net)))}</b></div></div>
  ${rows.length?barsHtml(rows)+'<div class="ins-leg"><span><i class="in"></i>In</span><span><i class="out"></i>Out</span></div>':'<p class="sub" style="margin-top:14px">No completed activity in this period.</p>'}
  <h3 class="pay-sec">Where it went</h3>${catHtml(r.catOut,'out')}
  <h3 class="pay-sec">Where it came from</h3>${catHtml(r.catIn,'in')}
  ${(r.top&&r.top.length)?`<h3 class="pay-sec">Top recipients</h3>${payRows(r.top.map(t=>[t.n,kes(t.v)]))}`:''}
  <p class="sub pay-hint">${r.n} transaction${r.n===1?'':'s'} in this period${r.n>400?' (the statement holds the latest 400)':''}.</p>
  <div class="pay-b"><button class="btn ghost" onclick="insCsv()">Download statement</button><button class="btn primary" onclick="payClose()">Done</button></div>`)}
function csvCell(v){v=String(v==null?'':v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function insCsv(){const x=PX,r=x&&x.ins&&x.ins[x.range];if(!r)return;
  const rows=[['Date','Reference','Type','Description','Status','Amount','Currency']].concat((r.tx||[]).map(t=>[new Date(t.d).toISOString(),t.ref,txIn(t)?'In':'Out',txTitle(t),txSt(t),(txIn(t)?'':'-')+(Number(t.amt)||0).toFixed(2),t.cur||'KES']));
  const csv='\ufeff'+rows.map(a=>a.map(csvCell).join(',')).join('\r\n'),b=new Blob([csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='asax-pay-statement-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600);
  ok('Statement downloaded',(r.tx||[]).length+' transactions')}

/* ═════════════════════════════ EARN (staking, yield, dividends) ═════════════════════════════ */
function earnRead(){const e=document.getElementById('ekAmt');if(e)PX.amt=e.value.trim().replace(/,/g,'')}
function earnTerm(d){earnRead();PX.days=d;PX.err='';rEarn(PX)}
function tierTxt(t){return t?t.gain+'× yield on gains · '+Math.round((1-t.shield)*100)+'% protection on dips':''}
function rEarn(x){x.step='form';const e=EC.data,T=e.tiers||{},days=x.days||30,pen=Math.round((e.penalty||0.02)*100);
  const act=(e.stakes||[]).filter(s=>s.status==='active'),past=(e.stakes||[]).filter(s=>s.status!=='active').slice(0,3);
  const locked=act.reduce((a,s)=>a+s.amt,0),acc=act.reduce((a,s)=>a+(s.acc||0),0);
  const hist=(e.hist||[]).map(h=>({l:dd(h.d),i:Math.max(0,h.amt),o:Math.max(0,-h.amt)})),h14=(e.hist||[]).reduce((a,h)=>a+h.amt,0),dv=(e.divHist||[])[0];
  const sRow=s=>`<div class="item"><div class="ic">${PI.earn}</div><div class="meta"><b>${esc(kes(s.amt))} · ${s.days} days</b><span>${s.status==='active'?'Ends '+full(s.end)+' · so far '+(s.acc>=0?'+':'−')+kes(Math.abs(s.acc||0)):(s.status==='matured'?'Matured ':'Broken early ')+full(s.end)}</span></div>${s.status==='active'?`<button class="btn ghost mini" data-id="${esc(s.id)}" onclick="earnBreak(this.dataset.id)">Break early</button>`:''}</div>`;
  paySheet(`<div class="ins-sum"><div><span class="mono">Available</span><b>${esc(FHIDE?'••••••':kes(FIN.data?FIN.data.bal:0))}</b></div><div><span class="mono">Locked</span><b>${esc(kes(locked))}</b></div><div><span class="mono">Earned</span><b style="color:${acc<0?'var(--danger)':'var(--ok)'}">${esc((acc<0?'−':'+')+kes(Math.abs(acc)))}</b></div></div>
  <h3 class="pay-sec">Daily yield · last ${hist.length||14} days</h3>${hist.length?barsHtml(hist)+`<p class="sub pay-hint">Total ${h14<0?'−':'+'}${esc(kes(Math.abs(h14)))}. Your Kian balance grows or dips with the company return every day.</p>`:'<p class="sub">No yield yet. It is paid once a day.</p>'}
  ${dv?`<p class="sub pay-hint">Last weekly dividend: ${esc(kes(dv.amt))} · ${esc(full(dv.t))}</p>`:''}
  ${(e.events&&e.events.length)?`<h3 class="pay-sec">Market events right now</h3>${e.events.slice(0,4).map(v=>`<div class="kv"><span>${esc(v.t)}</span><span style="color:${v.imp<0?'var(--danger)':'var(--ok)'}">${v.imp>0?'+':''}${Number(v.imp).toFixed(2)}%/day</span></div>`).join('')}`:''}
  ${act.length?`<h3 class="pay-sec">Your stakes</h3>${act.map(sRow).join('')}`:''}
  <h3 class="pay-sec">Lock money to earn more</h3>
  <form onsubmit="earnGo(event)"><label for="ekAmt">Amount to lock (KES)</label><input id="ekAmt" inputmode="decimal" placeholder="${e.min||1000}" autocomplete="off" value="${esc(x.amt||'')}">
  <div class="tabs" style="margin-top:12px">${[7,30,90].map(d=>`<button type="button" class="${days===d?'on':''}" onclick="earnTerm(${d})">${d} days</button>`).join('')}</div>
  <p class="sub pay-hint">${esc(tierTxt(T[days]))}. Minimum ${esc(kes(e.min||1000))}. Breaking early costs ${pen}% and forfeits rewards.</p>
  <label for="ekPin">ASAX PAY PIN</label><input id="ekPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••">${payErr()}
  <button class="btn primary block">Lock for ${days} days</button></form>
  ${past.length?`<h3 class="pay-sec">Recent</h3>${past.map(sRow).join('')}`:''}`)}
async function earnGo(ev){ev.preventDefault();const x=PX;if(!x||x.kind!=='earn'||x.step!=='form')return;earnRead();
  const e=EC.data,a=Number(x.amt),pin=((document.getElementById('ekPin')||{}).value||'').trim(),fail=m=>{x.err=m;rEarn(x)};x.err='';
  if(!/^\d+(\.\d{1,2})?$/.test(x.amt)||!(a>=(e.min||1000)))return fail('Enter at least '+kes(e.min||1000)+'.');
  if(FIN.data&&a>FIN.data.bal)return fail('Not enough balance.');
  if(!/^\d{4,8}$/.test(pin))return fail('Enter your ASAX PAY PIN.');
  const days=x.days||30,g=PGEN;x.step='busy';paySheet(payWait('Locking '+kes(a)+'…'));
  try{await payCall('econStake',{pin,amount:a,days});if(g!==PGEN)return;x.amt='';ok('Stake started',kes(a)+' locked for '+days+' days');
    await Promise.all([payHomeLoad().catch(()=>{}),ecoLoad().catch(()=>{})]);if(PX===x)rEarn(x)}
  catch(err){if(g!==PGEN)return;x.step='form';pvFail(x,err,()=>rEarn(x))}}
function earnBreak(id){const x=PX;if(!x||x.kind!=='earn')return;earnRead();const s=(EC.data.stakes||[]).find(s=>s.id===id);if(!s)return;x.sid=id;x.step='break';x.err='';rBreak(x,s)}
function rBreak(x,s){const e=EC.data,pen=Math.round(s.amt*(e.penalty||0.02)*100)/100,loss=Math.min(0,s.acc||0),back=Math.round((s.amt-pen+loss)*100)/100;
  paySheet(`<p class="sub">Breaking this stake early costs a ${Math.round((e.penalty||0.02)*100)}% penalty and you forfeit rewards earned so far.</p>
  ${payRows([['Locked',kes(s.amt)],['Penalty',kes(pen)]].concat(loss<0?[['Market loss so far',kes(-loss)]]:[]).concat([['You get back',kes(back)]]))}
  <form onsubmit="earnBreakGo(event)"><label for="ekPin2">ASAX PAY PIN</label><input id="ekPin2" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" data-focus>${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="PX.step='form';PX.err='';rEarn(PX)">Keep stake</button><button class="btn primary">Break stake</button></div></form>`)}
async function earnBreakGo(ev){ev.preventDefault();const x=PX;if(!x||x.kind!=='earn'||x.step!=='break')return;
  const pin=((document.getElementById('ekPin2')||{}).value||'').trim(),s=(EC.data.stakes||[]).find(s=>s.id===x.sid);
  if(!s){x.step='form';return rEarn(x)}
  if(!/^\d{4,8}$/.test(pin)){x.err='Enter your ASAX PAY PIN.';return rBreak(x,s)}
  const g=PGEN;x.err='';x.step='busy';paySheet(payWait('Closing your stake…'));
  try{const r=await payCall('econUnstake',{pin,id:x.sid});if(g!==PGEN)return;ok('Stake closed',kes(r.back)+' returned to your Kian account');
    await Promise.all([payHomeLoad().catch(()=>{}),ecoLoad().catch(()=>{})]);if(PX===x){x.step='form';rEarn(x)}}
  catch(err){if(g!==PGEN)return;x.step='break';pvFail(x,err,()=>{const s2=(EC.data.stakes||[]).find(q=>q.id===x.sid);if(s2)rBreak(x,s2);else{x.step='form';rEarn(x)}})}}

/* ═════════════════════════════ MY BUSINESS (till number) ═════════════════════════════ */
const fmtTill=v=>String(v||'').replace(/^(\d{3})(\d{4})$/,'$1 $2');
function bizRead(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};PX.f={biz:g('bzBiz'),cat:g('bzCat'),phone:g('bzPhone'),address:g('bzAddr'),desc:g('bzDesc')}}
function rBiz(x){x.step='form';const m=x.m,c=PS.home.cfg||{},done='<button class="btn primary block" style="margin-top:16px" onclick="payClose()">Done</button>';
  if(m&&m.status==='PENDING')return paySheet(`<h3>Application under review</h3><p class="sub">${esc(m.biz)} was submitted ${ago(m.createdAt)}. You’ll get an alert as soon as Finance decides.</p>${payRows([['Business',m.biz],['Category',m.cat],['Phone',m.phone],['Location',m.address]])}${done}`);
  if(m&&m.status==='SUSPENDED')return paySheet(`<h3 class="warn">Your till is suspended</h3><p class="sub">Till ${esc(fmtTill(m.till))} can’t receive payments right now.${m.note?' Reason: '+esc(m.note):''} Contact the Finance team to get it reinstated.</p>${done}`);
  if(m&&m.status==='APPROVED'){const T=(x.sales&&x.sales.totals)||{today:{n:0,gross:0,net:0},all:{n:0,gross:0,net:0}},S=(x.sales&&x.sales.sales)||[];
    x.share='Pay '+m.biz+' on ASAX PAY: Till '+m.till+'. Open ASAX PAY, tap Pay a till and enter the number.';
    return paySheet(`<div class="pay-id">${esc(fmtTill(m.till))}</div><div class="mono" style="text-align:center">${esc(m.biz)} · till number</div>
    <div class="ins-sum"><div><span class="mono">Today</span><b>${esc(kes(T.today.gross))}</b><small>${T.today.n} sale${T.today.n===1?'':'s'}</small></div><div><span class="mono">All time</span><b>${esc(kes(T.all.gross))}</b><small>${T.all.n} sale${T.all.n===1?'':'s'}</small></div><div><span class="mono">You kept</span><b style="color:var(--ok)">${esc(kes(T.all.net))}</b><small>after fees</small></div></div>
    <p class="sub pay-hint">Customers pay nothing extra. Each sale costs the business ${c.feePct!=null?c.feePct:0.5}% (max ${esc(kes(c.feeCap||200))}).</p>${payErr()}
    <h3 class="pay-sec">Recent sales</h3>${S.length?S.slice(0,15).map(s=>`<div class="item"><div class="ic" style="color:var(--ok)">${IIN}</div><div class="meta"><b>${esc(s.payer||'Customer')}</b><span>${esc(s.ref)} · ${full(s.at)}${s.note?' · '+esc(s.note):''}</span></div><div class="amt" style="color:var(--ok)">+${esc(kes(s.net))}<small style="color:var(--text-3)">of ${esc(kes(s.amt))}</small></div></div>`).join(''):'<div class="empty">No sales yet. Share your till number to get paid.</div>'}
    <div class="pay-b"><button class="btn ghost" data-v="${esc(m.till)}" onclick="copy(this.dataset.v,this)">Copy till</button><button class="btn ghost" onclick="pvReload()">Refresh</button><button class="btn primary" onclick="shareTxt(PX.share,this)">Share</button></div>`)}
  const f=x.f||{biz:'',cat:'',phone:'',address:'',desc:''},cats=c.cats||[];
  paySheet(`${m&&m.status==='REJECTED'?`<div class="pay-err" style="margin:0 0 12px">Your last application was declined${m.note?': '+esc(m.note):'.'} You can fix it and apply again.</div>`:'<p class="sub">Get a 7-digit till number so customers can pay you from their ASAX PAY. A Finance admin reviews every application.</p>'}
  <form onsubmit="bizApply(event)"><label for="bzBiz">Business name</label><input id="bzBiz" maxlength="60" autocomplete="off" value="${esc(f.biz)}" data-focus>
  <label for="bzCat">Category</label><select id="bzCat"><option value="">Choose…</option>${cats.map(k=>`<option ${f.cat===k?'selected':''}>${esc(k)}</option>`).join('')}</select>
  <label for="bzPhone">Business phone</label><input id="bzPhone" inputmode="tel" maxlength="20" autocomplete="off" value="${esc(f.phone)}">
  <label for="bzAddr">Where is it located?</label><input id="bzAddr" maxlength="120" autocomplete="off" value="${esc(f.address)}">
  <label for="bzDesc">What do you sell? (optional)</label><input id="bzDesc" maxlength="240" autocomplete="off" value="${esc(f.desc)}">${payErr()}
  <button class="btn primary block">Apply for a till</button></form>`)}
async function bizApply(ev){ev.preventDefault();const x=PX;if(!x||x.kind!=='business'||x.step!=='form')return;bizRead();const f=x.f,fail=m=>{x.err=m;rBiz(x)};x.err='';
  if(f.biz.length<2)return fail('Enter your business name.');if(!f.cat)return fail('Choose a business category.');
  if(!/^[0-9+ ]{9,16}$/.test(f.phone))return fail('Enter a valid business phone number.');if(f.address.length<3)return fail('Enter where the business is located.');
  const g=PGEN;x.step='busy';paySheet(payWait('Sending your application…'));
  try{const r=await payCall('merchantApply',f);if(g!==PGEN)return;x.m=r.merchant;x.f=null;ok('Application sent','Finance will review it shortly');if(PX===x)rBiz(x)}
  catch(e){if(g!==PGEN)return;x.step='form';pvFail(x,e,()=>rBiz(x))}}

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&PX&&PX.step!=='busy'&&document.getElementById('paym'))payClose()});
document.addEventListener('visibilitychange',()=>{clearTimeout(FIN.ht);if(document.hidden&&(FIN.pin||FIN.data))FIN.ht=setTimeout(()=>finLock(true),60000)});

/* ═════════════════════════════ LIVE ENGINE (SolidJS signals) ═════════════════════════════
   The dashboard DOM is built once. Each value has its own memo and effect, so a sync only
   touches the text that changed. If a CDN can't be reached, the plain HTML view is used. */
const SOLID_URL='https://esm.sh/solid-js@1.9.20',AG_URL='https://cdn.jsdelivr.net/npm/ag-grid-community@34.3.1/dist/ag-grid-community.min.js';
let SOL=null,DS=null,SETDS=null,DASH=null,AGP=null;
import(SOLID_URL).then(m=>{SOL=m;[DS,SETDS]=m.createSignal(null,{equals:false});if(FIN.data){try{repaint()}catch(e){}}}).catch(()=>{});
function agLoad(){return AGP||(AGP=new Promise((res,rej)=>{if(window.agGrid)return res(window.agGrid);const s=document.createElement('script');s.src=AG_URL;s.onload=()=>res(window.agGrid);s.onerror=()=>{AGP=null;s.remove();rej(new Error('grid'))};document.head.appendChild(s)}))}
function dashSync(){const d=FIN.data;if(!SOL||!d)return;const now=Date.now();let tin=0,tout=0;
  for(const t of d.tx){if(txSt(t)!=='done'||now-t.d>=2592e6)continue;if(txIn(t))tin+=+t.amt||0;else tout+=+t.amt||0}
  SETDS({bal:+d.bal||0,tx:d.tx,tin,tout,hide:FHIDE,tab:FTAB,spin:!!FIN.spin,when:'Updated '+ago(FIN.at),hi:bkHi(),who:bkWho(),ck:ckStrip(),acts:bkQuick(),earn:earnSum(),unread:(PS.home&&PS.home.unread)||0})}
function dashAttach(){const h=document.getElementById('payd');if(!h||!SOL||!FIN.data)return;if(!DASH)dashBuild();if(DASH&&DASH.el.parentNode!==h)h.replaceChildren(DASH.el);payShell()}
function dashDrop(){const D=DASH;if(!D)return;DASH=null;D.dead=true;txExpand(false,D);cancelAnimationFrame(D.raf);if(D.dispose)D.dispose();if(D.grid)D.grid.destroy();D.el.remove();if(D.dock)D.dock.remove();payShell();if(SETDS)SETDS(null)}
function txExpand(on,D){D=D||DASH;let o=document.getElementById('pdx');
  if(!on){if(!o)return;o.remove();document.body.style.overflow='';if(D){D.tx.classList.remove('open');D.el.querySelector('.bk-sheet').appendChild(D.tx)}return}
  if(o||!D)return;o=document.createElement('div');o.id='pdx';o.onclick=e=>{if(e.target===o)txExpand(false)};D.tx.classList.add('open');o.appendChild(D.tx);document.body.appendChild(o);document.body.style.overflow='hidden'}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('paym'))txExpand(false)},true);
window.addEventListener('popstate',()=>txExpand(false));window.addEventListener('hashchange',()=>txExpand(false));
function dashBuild(){if(!DS())dashSync();const el=document.createElement('div');el.className='pd pd-in';setTimeout(()=>el.classList.remove('pd-in'),900);
  el.innerHTML=`<div class="card wal bk-main">
  <div class="bk-hero"><div class="bk-head"><div data-b="hi"></div><button type="button" class="bk-pill" onclick="fxOpen()">Forex</button></div>
  <div class="bk-card"><div class="bk-ct"><div class="bk-logo">${PL}</div><span>Kian account</span><button type="button" class="bk-ib" data-b="eye" aria-label="Show or hide balance" onclick="finEye()"></button></div>
  <div data-b="who"></div><div class="bk-bal"><span>Available balance</span><div class="stat pd-bal" data-b="bal"></div></div></div>
  <div class="bk-meta"><div class="pd-when" data-b="when"></div><button type="button" class="bk-pill" data-b="ref" onclick="finRefresh()">${BKI.ref}Refresh</button><button type="button" class="bk-pill" onclick="finLock()">${BKI.lock}Lock</button></div></div></div>
  <div class="bk-sheet"><div data-b="ck"></div><div data-b="acts"></div>
  <div class="bk-sum"><h3>30-Day Activity Summary</h3><div class="bk-kpi"><div><span>IN</span><b data-b="tin" class="in"></b></div><div><span>OUT</span><b data-b="tout" class="out"></b></div><div><span>NET</span><b data-b="net" class="net"></b></div></div></div>
  <button type="button" class="bk-sum bk-earn" onclick="payView('earn')"><i>${BKI.trend}</i><div><b>Earn &amp; Locked Funds</b><div data-b="earn"></div></div><em>›</em></button>
  <div class="card pd-tx"><button type="button" class="pd-open" onclick="txExpand(true)"><span><b>Recent Transactions</b><small data-b="sum"></small></span><em>Open</em></button><div class="pd-full"><div class="pd-th"><h3>Transactions</h3><button class="btn ghost mini" onclick="txExpand(false)">Close</button><div class="tabs" style="margin:0">${[['all','All'],['in','Money in'],['out','Money out']].map(x=>`<button data-t="${x[0]}">${x[1]}</button>`).join('')}</div></div><div class="pd-grid">${paySkel()}</div></div></div></div><div class="bk-dock" role="navigation" aria-label="ASAX Pay"><i class="bk-lens" aria-hidden="true"></i>${[['house','Dashboard','bkHome()'],['card','Cards','cardSoon()'],['swap','Payments',"bkSheet('hub')"],['dots','More',"bkSheet('more')"]].map((x,i)=>`<button type="button" class="${i?'':'on'}" onclick="${x[2]}">${BKI[x[0]]||PI[x[0]]}<span>${x[1]}</span>${i===3?'<em class="bk-dot" hidden></em>':''}</button>`).join('')}</div>`;
  const D=DASH={el,grid:null,raf:0,dead:false,shown:null},q=n=>el.querySelector('[data-b="'+n+'"]'),box=el.querySelector('.pd-grid'),tabs=Array.from(el.querySelectorAll('[data-t]'));D.box=box;D.tx=el.querySelector('.pd-tx');D.dock=el.querySelector('.bk-dock');D.dock.id='bkdock';D.dock.oncontextmenu=e=>e.preventDefault();document.body.appendChild(D.dock);dockInit(D.dock);payShell();
  tabs.forEach(b=>b.onclick=()=>{FTAB=b.dataset.t;dashSync()});
  SOL.createRoot(dispose=>{D.dispose=dispose;const {createMemo:memo,createRenderEffect:fx}=SOL;
    const pick=f=>memo(p=>{const v=DS();return v?f(v):p}),bind=(f,w)=>{const m=pick(f);fx(()=>{const v=m();if(v!==undefined)w(v)})},text=(n,f)=>{const e=q(n);bind(f,v=>e.textContent=v)};
    const H=(v,x)=>v.hide?'••••••':x;
    text('when',v=>v.when);bind(v=>v.hide,v=>q('eye').innerHTML=v?PI.eyeoff:PI.eye);
    bind(v=>v.hi,v=>payMorph(q('hi'),v));bind(v=>v.who,v=>payMorph(q('who'),v));text('tin',v=>H(v,'+'+mny(v.tin)));text('tout',v=>H(v,'−'+mny(v.tout)));text('net',v=>H(v,(v.tin<v.tout?'−':'+')+mny(Math.abs(v.tin-v.tout))));bind(v=>v.earn,v=>payMorph(q('earn'),v));
    bind(v=>v.unread,u=>{const d=D.dock.querySelector('.bk-dot');d.hidden=!u;d.textContent=u>9?'9+':u});text('sum',v=>v.tx.length+' in your history · tap to view');
    bind(v=>v.spin,v=>q('ref').classList.toggle('loading',v));
    bind(v=>v.ck,v=>payMorph(q('ck'),v));bind(v=>v.acts,v=>payMorph(q('acts'),v));
    const bal=pick(v=>v.bal),hide=pick(v=>v.hide);
    fx(()=>{const to=bal(),h=hide(),e=q('bal');cancelAnimationFrame(D.raf);if(to===undefined)return;
      if(h){e.textContent='••••••';return}
      const from=D.shown==null?0:D.shown,t0=performance.now();
      if(D.shown!=null&&to!==from){e.classList.remove('up','down');void e.offsetWidth;e.classList.add(to>from?'up':'down')}
      const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/700)),v=from+(to-from)*(1-Math.pow(1-k,3));D.shown=k<1?v:to;e.textContent=mny(D.shown);if(k<1)D.raf=requestAnimationFrame(step)};
      if(from===to){D.shown=to;e.textContent=mny(to)}else D.raf=requestAnimationFrame(step)});
    bind(v=>v.tab,v=>tabs.forEach(b=>b.classList.toggle('on',b.dataset.t===v)));
    const sig=pick(v=>v.tab+'|'+v.tx.map(t=>t.ref+t.status+t.amt+t.d).join()),mask=pick(v=>v.hide);
    fx(()=>{sig();dashRows(D)});fx(()=>{mask();if(D.grid)D.grid.refreshCells({force:true});else dashRows(D)})});
  agLoad().then(ag=>{if(!D.dead)dashGrid(D,ag,box)}).catch(()=>{if(!D.dead){D.plain=true;dashRows(D)}})}
const dashList=()=>((FIN.data&&FIN.data.tx)||[]).filter(t=>FTAB==='all'||(FTAB==='in'?txIn(t):!txIn(t)));
function dashRows(D){const box=D.box,L=dashList();
  if(D.grid){box.style.height=Math.min(560,Math.max(180,52+L.length*60))+'px';D.grid.setGridOption('rowData',L.slice());return}
  if(D.plain)payMorph(box,L.length?L.slice(0,60).map(t=>`<div class="item" data-ref="${esc(t.ref)}" onclick="txOpen(this.dataset.ref)" style="cursor:pointer"><div class="meta"><b>${esc(txTitle(t))}</b><span>${esc(t.ref)} · ${full(t.d)}</span></div><div class="amt">${FHIDE?'••••••':(txIn(t)?'+':'−')+esc(mny(t.amt,t.cur))}<small>${txSt(t).toUpperCase()}</small></div></div>`).join(''):'<div class="empty">No transactions here yet</div>')}
function dashGrid(D,ag,box){const mq=window.matchMedia('(max-width:700px)'),wide=['when','ref','st'],ST_TXT={done:'COMPLETED',pending:'PENDING',failed:'FAILED'};
  const col=t=>txSt(t)==='failed'?'var(--danger)':txIn(t)?'var(--ok)':'var(--text)';
  box.innerHTML='';
  D.grid=ag.createGrid(box,{
    theme:ag.themeQuartz.withParams({backgroundColor:'transparent',foregroundColor:'var(--text)',borderColor:'var(--rim)',accentColor:'var(--lumen)',headerBackgroundColor:'transparent',rowHoverColor:'rgba(127,127,140,.12)',wrapperBorder:false,fontFamily:'inherit'}),
    rowData:[],rowHeight:60,headerHeight:40,animateRows:true,suppressCellFocus:false,overlayNoRowsTemplate:'<span>No transactions here yet</span>',
    getRowId:p=>[p.data.ref,p.data.mode,p.data.d].join('|'),
    defaultColDef:{sortable:true,resizable:false,suppressMovable:true},
    columnDefs:[
      {colId:'title',headerName:'Transaction',flex:2,minWidth:150,valueGetter:p=>txTitle(p.data),cellRenderer:p=>`<div class="pd-c"><b>${esc(p.value)}</b><span>${esc(full(p.data.d))}</span></div>`},
      {colId:'when',headerName:'Date',field:'d',width:170,sort:'desc',valueFormatter:p=>full(p.value),hide:mq.matches},
      {colId:'ref',headerName:'Reference',field:'ref',width:170,hide:mq.matches},
      {colId:'st',headerName:'Status',width:120,valueGetter:p=>ST_TXT[txSt(p.data)],hide:mq.matches},
      {colId:'amt',headerName:'Amount',width:145,type:'rightAligned',enableCellChangeFlash:true,valueGetter:p=>(txIn(p.data)?1:-1)*(+p.data.amt||0),
        cellRenderer:p=>{const t=p.data,st=txSt(t);return `<span style="font-weight:600;color:${col(t)};${st==='failed'?'text-decoration:line-through':''}">${FHIDE?'••••••':(txIn(t)?'+':'−')+esc(mny(t.amt,t.cur))}</span>`}}],
    onRowClicked:e=>txOpen(e.data.ref),onCellKeyDown:e=>{if(e.event&&e.event.key==='Enter')txOpen(e.data.ref)}});
  const fit=()=>{if(D.dead)return mq.removeEventListener('change',fit);D.grid.setColumnsVisible(wide,!mq.matches)};mq.addEventListener('change',fit);
  dashRows(D)}

/* ═════════════════════════════ SILENT SYNC ═════════════════════════════
   Every 20s while visible and unlocked, and on return or reconnect. One request at a time. */
const SY={busy:0,slow:0};
async function paySync(manual){if(SY.busy||FIN.busy||!FIN.pin||!FIN.data)return false;SY.busy=1;const g=PGEN;
  try{await payHomeLoad();if(g!==PGEN||!FIN.pin)return false;
    const slow=manual||Date.now()-SY.slow>60000;if(slow){SY.slow=Date.now();await ecoLoad().catch(()=>{})}
    await sheetSync(slow);return true}
  catch(e){if(g===PGEN&&!pvLock(e)&&manual)bad('Could not refresh',e.message||'Try again.');return false}
  finally{SY.busy=0;if(g===PGEN&&FIN.pin){dashSync();try{repaint()}catch(e){}}}}
async function sheetSync(slow){const x=PX;if(!x||!FIN.data)return;
  if(x.kind==='receipt'){const t=FIN.data.tx.find(t=>t.ref===x.t.ref);if(t){x.t=t;x.again=txAgain(t);rRcpt(x)}return}
  if(x.step!=='form')return;
  if(['send','till','mpesa','topup'].includes(x.kind)){const b=document.querySelector('#paym .pay-bal b');if(b)b.textContent=FHIDE?'••••••':kes(FIN.data.bal);return}
  if((x.kind==='insights'||x.kind==='business')&&!slow)return;
  if(x.kind==='insights'||x.kind==='business'){try{await pvLoad(x)}catch(e){return}}
  if(PX===x&&x.step==='form'&&x.kind!=='request')pvDraw(x)}
setInterval(()=>{if(!document.hidden)paySync()},20000);
window.addEventListener('online',()=>paySync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(paySync,300)});

/* ═════ UPDATE APP: fetch the newest files past the browser cache and reload.
   The PIN is never stored, so Pay comes back locked. */
const PAY_SRC=(document.currentScript&&document.currentScript.src)||'';
async function payUpdate(b){if(PX&&PX.step==='busy')return;if(PPOLL)return bad('Top-up in progress','Update after it finishes');if(b){b.classList.add('loading');b.textContent='Updating…'}
  try{const urls=PAY_SRC?[PAY_SRC]:[location.pathname+location.search];
    const res=await Promise.all(urls.map(u=>fetch(u,{cache:'reload'})));if(res.some(r=>!r.ok))throw 0;
    if(window.caches)for(const k of await caches.keys()){const c=await caches.open(k);for(const u of urls)await c.delete(u)}}
  catch(e){if(b){b.classList.remove('loading');b.textContent='Update app'}return bad('Could not update','Check your connection and try again.')}
  try{sessionStorage.setItem('asax_upd',UPD.ready?'new':'same')}catch(e){} /* a flag only, no secrets */
  try{if(window.mxLeave)await window.mxLeave()}catch(e){} /* smooth exit animation from asax-motion.js */
  location.reload()}
/* after reloading: say what happened and put the cursor in the PIN box */
(function(){let f=null;try{f=sessionStorage.getItem('asax_upd');sessionStorage.removeItem('asax_upd')}catch(e){}if(!f)return;
  const say=()=>setTimeout(()=>{try{ok(f==='new'?'ASAX Pay has been updated':'ASAX Pay reloaded',f==='new'?'There was an update and it is now installed':'You have the latest version')}catch(e){}},900);
  if(document.readyState==='complete')say();else window.addEventListener('load',say);
  let n=0;const timer=setInterval(()=>{const el=document.getElementById('fpin');if(el)el.focus();if(el||++n>60)clearInterval(timer)},500)})();

/* ═════ AUTOMATIC UPDATE CHECK ═════
   Every 2 minutes and on return to the tab. A change installs by itself while Pay is locked and nothing
   is being typed; while unlocked the user is told, and it installs after Pay locks. */
const UPD={base:null,ready:false,told:false,busy:false},UPD_URL=PAY_SRC||location.pathname+location.search;
const updGet=mode=>fetch(UPD_URL,{cache:mode}).then(r=>{if(!r.ok)throw 0;return r.text()});
updGet('force-cache').then(t=>{UPD.base=t}).catch(()=>{});
async function updCheck(){if(UPD.busy||UPD.ready||document.hidden)return;UPD.busy=true;
  try{const t=await updGet('no-cache');if(UPD.base==null)UPD.base=t;else if(t!==UPD.base){UPD.ready=true;updApply()}}catch(e){}finally{UPD.busy=false}}
function updApply(){if(!UPD.ready||UPD.busy&&UPD.going)return;
  const typing=Array.from(document.querySelectorAll('input,textarea')).some(e=>e.offsetParent&&!/checkbox|radio|button|submit|file/.test(e.type)&&e.value!==e.defaultValue);
  if(FIN.pin||FIN.data||PX||PPOLL||typing||document.getElementById('pshare')){if(!UPD.told&&FIN.data){UPD.told=true;island('info','Update available','It installs when ASAX Pay locks, or tap Update app')}return}
  if(!UPD.going){UPD.going=true;payUpdate().finally(()=>setTimeout(()=>{UPD.going=false},60000))}}
setInterval(updCheck,120000);setInterval(updApply,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updCheck()});

document.head.insertAdjacentHTML('beforeend',`<style id="asax-pay-css">
.pay-badge{position:absolute;top:6px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--danger);color:#fff;font:600 11px/18px var(--mono);font-style:normal;text-align:center}
html .paym .card{max-height:calc(100dvh - 32px);overflow:auto}
html .paym select{width:100%;font:inherit;color:var(--text);background:transparent;border:1px solid var(--rim);border-radius:12px;padding:12px 14px}
html .paym select option{color:#111}
.pay-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}.pay-h h2{margin-top:4px}
.pay-bal{display:flex;justify-content:space-between;align-items:center;padding:12px 15px;border:1px solid var(--rim);border-radius:13px}
.pay-hint{font-size:13px;margin-top:12px}.pay-err{color:var(--danger);font-size:13.5px;margin-top:12px}
.pay-b{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}.pay-b .btn{flex:1}
.pay-sec{margin:22px 0 4px;font-size:15px}
.pay-pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.55 var(--mono);border:1px solid var(--rim);border-radius:12px;padding:12px 14px;margin-top:14px;color:var(--text-2)}
.pay-wait{text-align:center;padding:26px 0}.pay-wait .spinr{margin:0 auto 16px}
.pay-who{display:flex;align-items:center;gap:14px;margin-bottom:8px}.pay-who .ic{width:42px;height:42px;border-radius:13px;border:1px solid var(--rim);display:grid;place-items:center;flex:none}.pay-who b{display:block}.pay-who span{font-size:13px;color:var(--text-3);overflow-wrap:anywhere}
html .paym .stat{margin:16px 0 4px}.pay-pin{text-align:center;font:500 22px var(--mono)!important;letter-spacing:.3em}
.pay-id{font:600 34px var(--mono);letter-spacing:.08em;text-align:center;margin:20px 0 6px}
.pay-ok{width:58px;height:58px;margin:4px auto 14px;border-radius:50%;display:grid;place-items:center;color:var(--ok);border:1px solid var(--ok)}.pay-ok svg{width:28px;height:28px}
.pay-ok.failed{color:var(--danger);border-color:var(--danger)}.pay-ok.pending{color:#ffd98a;border-color:#ffd98a}
.ck{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:22px;padding:14px 16px;border:1px solid var(--rim);border-radius:16px;background:rgba(127,127,140,.06)}
.ck-l{display:flex;align-items:center;gap:12px;min-width:0}
.ck-ic{width:42px;height:42px;border-radius:13px;border:1px solid var(--rim);display:grid;place-items:center;flex:none;color:var(--lumen)}.ck-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.ck b{display:block}.ck .s{display:block;font-size:12.5px;color:var(--text-3);margin-top:2px}
.ck-pips{display:flex;gap:5px;margin-top:8px}.ck-pips i{width:20px;height:6px;border-radius:4px;background:var(--rim);transition:.3s}.ck-pips i.on{background:var(--ok)}
.ck.done .ck-ic{color:var(--ok);border-color:var(--ok)}
.ins-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.ins-sum div{border:1px solid var(--rim);border-radius:13px;padding:10px 12px;min-width:0}.ins-sum b{display:block;font-size:15px;margin-top:3px;overflow-wrap:anywhere}.ins-sum small{display:block;font-size:11px;color:var(--text-3);margin-top:2px}
.ins-bars{display:flex;align-items:flex-end;gap:3px;height:120px;margin-top:16px}
.ins-col{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;height:100%}
.ins-pair{flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:1px}
.ins-pair i{flex:1;max-width:9px;border-radius:3px 3px 0 0;min-height:0}.ins-pair .in{background:var(--ok)}.ins-pair .out{background:var(--danger);opacity:.8}
.ins-col span{font:9px var(--mono);color:var(--text-3);margin-top:4px}
.ins-leg{display:flex;gap:16px;margin-top:8px;font-size:12px;color:var(--text-3)}.ins-leg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px}.ins-leg .in{background:var(--ok)}.ins-leg .out{background:var(--danger)}
.cat{margin-top:10px}.cat>div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:13px}
.cat-bar{height:6px;border-radius:4px;background:var(--rim);margin-top:5px;overflow:hidden}.cat-bar i{display:block;height:100%;border-radius:4px}.cat-bar .in{background:var(--ok)}.cat-bar .out{background:var(--lumen)}
img.mp-logo{height:22px;width:auto;max-width:56px;object-fit:contain;background:#fff;border-radius:6px;padding:2px 4px;box-sizing:border-box}
.item .ic img.mp-logo,.pay-who .ic img.mp-logo{max-width:36px;padding:2px}
.mp-band{display:flex;justify-content:center;margin-bottom:14px}.mp-band img.mp-logo{height:46px;max-width:150px;padding:6px 14px;border-radius:11px}.mp-band svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.7}
.fsync{text-align:center;padding:18px 22px 20px;overflow:hidden}
.fs-top{display:flex;justify-content:space-between}
.fs-stage{position:relative;width:250px;height:250px;max-width:100%;margin:2px auto 0}
.fs-ring{position:absolute;inset:25px;width:200px;height:200px;fill:none;stroke:var(--lumen)}
.fs-ring circle{transform-origin:100px 100px}
.fs-ring .a{opacity:.22;stroke-dasharray:2 9;animation:fsSpin 18s linear infinite}
.fs-ring .b{opacity:.4;stroke-dasharray:60 30 8 30;animation:fsSpin 6s linear infinite reverse}
.fs-ring .t{opacity:.1;stroke-width:4}
.fs-ring .v{stroke-width:4;stroke-linecap:round;transform:rotate(-90deg);stroke-dasharray:100;stroke-dashoffset:calc(100 - var(--p));transition:stroke-dashoffset .25s linear,stroke .4s;filter:drop-shadow(0 0 6px var(--lumen))}
.fs-core{position:absolute;left:50%;top:50%;width:74px;height:74px;margin:-37px;border-radius:24px;border:1px solid var(--rim-hi);background:var(--surface);display:grid;place-items:center;overflow:hidden;animation:fsBreathe 2.4s ease-in-out infinite}
.fs-core>svg:not(.fs-check){width:30px;height:30px;fill:none;stroke:var(--lumen);stroke-width:1.6}
.fs-core::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.38) 50%,transparent 58%);animation:fsShine 2.4s ease-in-out infinite}
.fs-check{position:absolute;inset:0;margin:auto;width:40px;height:40px;fill:none;stroke:var(--ok);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:0;transform:scale(.4);transition:.4s var(--spring);z-index:1}
.fs-orbit{position:absolute;left:50%;top:50%;width:0;height:0;animation:fsSpin var(--d) linear var(--o) infinite}.fs-orbit.rev{animation-direction:reverse}
.fs-spark{position:absolute;left:-18px;top:calc(var(--r) * -1 - 18px);width:36px;height:36px;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation;display:grid;place-items:center}
.fs-spark i{width:9px;height:9px;border-radius:50%;background:var(--lumen);box-shadow:0 0 12px 2px var(--lumen)}
.fs-spark.pop i{background:var(--ok);animation:fsPop .7s ease-out forwards}
.fs-pct{font-size:12px;margin-top:2px}.fs-title{margin:6px 0 4px}.fs-hex{text-transform:none;letter-spacing:.06em;font-size:10.5px;min-height:16px;overflow:hidden;white-space:nowrap}
.fs-link{display:flex;align-items:center;gap:12px;max-width:360px;margin:20px auto 0}.fs-link span{font-size:9.5px}
.fs-wire{position:relative;flex:1;height:1px;background:var(--rim-hi)}
.fs-wire i{position:absolute;top:-2px;width:18px;height:5px;margin-left:-9px;border-radius:5px;background:linear-gradient(90deg,transparent,var(--lumen),transparent);animation:fsRun 1.5s linear infinite}
.fs-wire i:nth-child(2){animation-delay:-.5s}.fs-wire i:nth-child(3){animation-delay:-1s;animation-direction:reverse}
.fs-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:520px;margin:20px auto 0}
.fs-steps div{font-size:11.5px;color:var(--text-3);transition:.3s}.fs-steps i{display:block;height:3px;border-radius:3px;background:var(--rim);margin-bottom:8px;overflow:hidden;position:relative}
.fs-steps .on{color:var(--text)}.fs-steps .on i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--lumen),transparent);animation:fsSlide 1.1s linear infinite}
.fs-steps .done{color:var(--text-2)}.fs-steps .done i{background:var(--ok)}
.fs-tip{color:var(--text-2);font-size:13.5px;min-height:42px;margin:18px auto 4px;max-width:420px}.fs-score{font-size:10px}
.fsync.done .fs-ring .v{stroke:var(--ok)}.fsync.done .fs-check{opacity:1;transform:scale(1)}.fsync.done .fs-core>:not(.fs-check){opacity:.12}.fsync.done .fs-orbit{opacity:0;transition:opacity .3s}
.fs-bar{height:2px;margin:-14px 0 14px;overflow:hidden;position:relative;background:var(--rim);border-radius:2px}.fs-bar i{position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--lumen),transparent);animation:fsSlide 1.1s linear infinite}
.fs-mini{position:relative;width:64px;height:64px;margin:0 auto 16px}.fs-mini i{position:absolute;inset:0;border-radius:50%;border:1px solid var(--rim);border-top-color:var(--lumen);animation:fsSpin 1s linear infinite}.fs-mini i+i{inset:10px;animation:fsSpin 1.6s linear infinite reverse}.fs-mini b{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;background:var(--lumen);box-shadow:0 0 14px var(--lumen);animation:fsBreathe 1.4s ease-in-out infinite}
@keyframes fsSpin{to{transform:rotate(360deg)}}@keyframes fsBreathe{50%{transform:scale(1.08)}}@keyframes fsShine{0%{transform:translateX(-60%)}60%,100%{transform:translateX(60%)}}
@keyframes fsRun{from{left:0}to{left:100%}}@keyframes fsSlide{from{transform:translateX(-100%)}to{transform:translateX(100%)}}@keyframes fsPop{40%{transform:scale(3)}100%{transform:scale(0);opacity:0}}
@media(max-width:600px){.fs-steps div span{font-size:10px}}
@media(prefers-reduced-motion:reduce){.fsync *,.fs-mini *,.fs-bar i{animation:none!important}}
@media(max-width:600px){.ins-sum{grid-template-columns:repeat(3,1fr)}.ins-sum b{font-size:13px}}
/* v3: layout fit, mobile, motion */
html .paym .card{width:min(580px,calc(100vw - 24px));max-width:none;box-sizing:border-box;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--rim-hi) transparent}
.ins-sum{grid-template-columns:repeat(3,minmax(0,1fr))}
.ins-sum div{container-type:inline-size}
.ins-sum b{font-size:15px;font-size:clamp(12px,10cqi,19px);white-space:nowrap;overflow-wrap:normal;font-variant-numeric:tabular-nums}
.pay-id{font-size:clamp(24px,8vw,34px);white-space:nowrap}
.pd-top,.pd-th{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.pd-id{display:flex;align-items:center;gap:12px;min-width:0}.pd-id .ic{width:42px;height:42px;flex:none;border-radius:13px;border:1px solid var(--rim);display:grid;place-items:center;overflow:hidden}
.pd-when{color:var(--text-3);font-size:12.5px;margin-top:2px}.pd-tools{display:flex;gap:8px;flex-wrap:wrap}
html .pd .pd-bal{font-size:clamp(28px,8.5vw,44px);margin-top:24px;white-space:nowrap;font-variant-numeric:tabular-nums}
.pd-bal.up{animation:pdUp 1.2s ease-out}.pd-bal.down{animation:pdDown 1.2s ease-out}
.pd-kpi{display:flex;gap:18px 34px;flex-wrap:wrap;margin-top:22px}.pd-kpi b{display:block;font-size:18px;margin-top:4px;white-space:nowrap}
.pd-grid{margin-top:14px;min-height:180px}.pd-grid .ag-row{cursor:pointer}
.pd-c{display:flex;flex-direction:column;justify-content:center;height:100%;line-height:1.35;min-width:0}.pd-c b,.pd-c span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pd-c span{font-size:12px;color:var(--text-3)}
.pd-in>.card{animation:pdRise .55s cubic-bezier(.2,.8,.2,1) backwards}.pd-in>.card+.card{animation-delay:.1s}
.paym{animation:pdFade .2s ease-out}.paym.pay-out{opacity:0;transition:opacity .2s;pointer-events:none}.paym.pay-out .card{transform:translateY(18px) scale(.98);transition:transform .2s}
.paym .card.pay-in>*:not(.pay-ok){animation:pdRise .38s cubic-bezier(.2,.8,.2,1) backwards}
.paym .card.pay-in>:nth-child(2){animation-delay:.04s}.paym .card.pay-in>:nth-child(3){animation-delay:.08s}.paym .card.pay-in>:nth-child(n+4){animation-delay:.12s}
.ins-pair i{transition:height .5s cubic-bezier(.2,.8,.2,1);transform-origin:bottom;animation:pdBar .6s cubic-bezier(.2,.8,.2,1) backwards}
.cat-bar i{transition:width .6s cubic-bezier(.2,.8,.2,1);transform-origin:left;animation:pdWide .7s cubic-bezier(.2,.8,.2,1) backwards}
.pay-ok{animation:pdPop .55s cubic-bezier(.3,1.6,.5,1) backwards,pdRing 1.1s ease-out .35s}
.pay-ok svg path{stroke-dasharray:40;animation:pdDraw .6s ease-out .2s backwards}
.ck-pips i.on{animation:pdPop .4s backwards}
button.loading{position:relative;pointer-events:none;overflow:hidden}button.loading::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:100%;background:linear-gradient(90deg,transparent,var(--lumen),transparent);animation:fsSlide .9s linear infinite}
.sk i{display:block;height:46px;margin-top:12px;border-radius:12px;background:linear-gradient(100deg,var(--rim) 30%,var(--rim-hi) 50%,var(--rim) 70%) 0 0/300% 100%;animation:pdShim 1.2s linear infinite;opacity:.6}
@keyframes pdRise{from{opacity:0;transform:translateY(14px)}}@keyframes pdFade{from{opacity:0}}@keyframes pdBar{from{transform:scaleY(0)}}@keyframes pdWide{from{transform:scaleX(0)}}
@keyframes pdPop{from{opacity:0;transform:scale(.4)}}@keyframes pdRing{from{box-shadow:0 0 0 0 currentColor}to{box-shadow:0 0 0 22px transparent}}@keyframes pdDraw{from{stroke-dashoffset:40}}
@keyframes pdUp{20%{color:var(--ok);text-shadow:0 0 18px var(--ok)}}@keyframes pdDown{20%{color:var(--danger)}}@keyframes pdNudge{50%{transform:translateY(-3px) scale(1.12)}}@keyframes pdShim{to{background-position:-300% 0}}
@media(max-width:600px){
 html .paym{align-items:flex-end;justify-content:center;padding:0}
 html .paym .card{width:100vw;margin:0;max-height:92dvh;border-radius:22px 22px 0 0;padding:20px 16px calc(20px + env(safe-area-inset-bottom))}
 .paym input,.paym select{font-size:16px}
 .ins-sum{grid-template-columns:1fr;gap:8px}.ins-sum div{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 10px}.ins-sum b{font-size:16px;margin:0}.ins-sum small{width:100%;text-align:right}
 .ins-bars{gap:1px}.ins-col:nth-child(even) span{visibility:hidden}
 html .pd>.card{padding:18px 16px!important}.pd-tools{width:100%}.pd-tools .btn{flex:1}
}
/* centred dashboard + expandable transactions */
.pd{max-width:760px;margin:0 auto}
.pd>.card.wal{text-align:center}.pd .pd-top{text-align:left}.pd .pd-kpi{justify-content:center}.pd .ck{text-align:left}
.pd-open{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;background:none;border:0;padding:0;color:var(--text);font:inherit;text-align:left;cursor:pointer}
.pd-open b{display:block;font-size:16px}.pd-open small{display:block;color:var(--text-3);margin-top:2px}.pd-open em{font-style:normal;border:1px solid var(--rim-hi);border-radius:10px;padding:7px 16px}
.pd-full,.pd-tx.open .pd-open{display:none}
#pdx{position:fixed;inset:0;z-index:900;display:grid;place-items:center;background:rgba(0,0,0,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);animation:pdFade .2s}
html #pdx .pd-tx{width:min(1000px,calc(100vw - 24px));height:min(86dvh,820px);margin:0!important;box-sizing:border-box;display:flex;flex-direction:column;background:var(--surface);animation:pdRise .35s cubic-bezier(.2,.8,.2,1)}
#pdx .pd-full{display:flex;flex-direction:column;flex:1;min-height:0}#pdx .pd-th>.btn{margin-left:auto}#pdx .pd-th>.tabs{order:3;width:100%}#pdx .pd-grid{flex:1;min-height:0;height:auto!important;overflow:auto}
html .paym{z-index:1000}
/* themed glowing scrollbar */
#pdx .pd-grid::-webkit-scrollbar,#pdx .pd-grid *::-webkit-scrollbar,html .paym .card::-webkit-scrollbar{width:12px;height:12px}
#pdx .pd-grid::-webkit-scrollbar-button,#pdx .pd-grid *::-webkit-scrollbar-button,html .paym .card::-webkit-scrollbar-button{display:none}
#pdx .pd-grid::-webkit-scrollbar-corner,#pdx .pd-grid *::-webkit-scrollbar-corner,html .paym .card::-webkit-scrollbar-corner{background:transparent}
#pdx .pd-grid::-webkit-scrollbar-track,#pdx .pd-grid *::-webkit-scrollbar-track,html .paym .card::-webkit-scrollbar-track{background:rgba(127,127,140,.1);background-clip:padding-box;border:3px solid transparent;border-radius:12px}
#pdx .pd-grid::-webkit-scrollbar-thumb,#pdx .pd-grid *::-webkit-scrollbar-thumb,html .paym .card::-webkit-scrollbar-thumb{min-height:48px;border:3px solid transparent;border-radius:12px;background:linear-gradient(180deg,var(--lumen),var(--ok)) padding-box;box-shadow:inset 0 0 6px var(--lumen)}
#pdx .pd-grid::-webkit-scrollbar-thumb:hover,#pdx .pd-grid *::-webkit-scrollbar-thumb:hover,html .paym .card::-webkit-scrollbar-thumb:hover{border-width:2px}
#pdx .pd-grid::-webkit-scrollbar-thumb:active,#pdx .pd-grid *::-webkit-scrollbar-thumb:active,html .paym .card::-webkit-scrollbar-thumb:active{border-width:1px}
@supports selector(::-webkit-scrollbar){#pdx .pd-grid,#pdx .pd-grid *,html .paym .card{scrollbar-width:auto;scrollbar-color:auto}}
@supports not selector(::-webkit-scrollbar){#pdx .pd-grid,#pdx .pd-grid *,html .paym .card{scrollbar-width:thin;scrollbar-color:var(--lumen) transparent}}
#pshare{position:fixed;inset:0;z-index:2000;display:flex;overflow:auto;padding:16px;background:rgba(0,0,0,.7);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:pdFade .2s}
#pshare .card{margin:auto;width:min(420px,100%);box-sizing:border-box;background:var(--surface);text-align:center;animation:pdRise .35s}
.sh-h{display:flex;align-items:center;gap:12px;text-align:left}.sh-logo{width:44px;height:44px;flex:none;border-radius:13px;overflow:hidden;display:grid;place-items:center}.sh-logo svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7}.sh-h b{display:block}
.sh-amt{font-size:clamp(28px,9vw,40px);font-weight:700;margin:18px 0 4px}.sh-rows{margin-top:16px;text-align:left}.sh-note{font-size:12px;color:var(--text-3);margin-top:16px}
.pay-soon{font:600 10px/18px var(--mono);font-style:normal;padding:0 7px;border-radius:9px;border:1px solid var(--lumen);color:var(--lumen)}
.vc{position:relative;overflow:hidden;width:min(360px,100%);aspect-ratio:1.586;margin:6px auto 0;box-sizing:border-box;padding:20px 22px;display:flex;flex-direction:column;justify-content:space-between;border-radius:18px;border:1px solid var(--rim-hi);background:linear-gradient(135deg,#252936,#0d0e12 60%,#1b2a27);color:#f2f4f8;text-align:left;box-shadow:0 18px 44px -18px rgba(0,0,0,.8)}
.vc::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.16) 50%,transparent 58%);animation:fsShine 3s ease-in-out infinite;pointer-events:none}
.vc-top,.vc-bot{display:flex;justify-content:space-between;gap:10px;font:500 11px var(--mono);letter-spacing:.14em;text-transform:uppercase}.vc-top b{font-size:15px}
.vc-chip{width:38px;height:28px;border-radius:7px;background:linear-gradient(135deg,#d9c48a,#8f7a45)}
.vc-no{font:500 clamp(15px,5vw,21px) var(--mono);letter-spacing:.12em;white-space:nowrap}
.vc-stage{position:relative;overflow:hidden;padding:30px 12px;perspective:900px;border-radius:20px;background:radial-gradient(90% 80% at 50% 50%,rgba(127,127,160,.14),transparent 70%)}
.vc-tilt{position:relative;z-index:2;transition:transform .18s ease-out;transform-style:preserve-3d}
.vc3{position:relative;z-index:2;animation:vcLaunch 1.3s cubic-bezier(.2,.9,.25,1.15) .15s backwards,vcFloat 4s ease-in-out 1.5s infinite}
.vc-glow{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px;border-radius:50%;background:radial-gradient(circle,var(--lumen),transparent 65%);opacity:.18;animation:vcGlow 1.6s ease-out backwards}
.vc-wave{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px;border-radius:50%;border:2px solid var(--lumen);opacity:0;animation:vcWave 1.2s ease-out .7s}.vc-wave.two{border-color:var(--ok);animation-delay:.95s}
.vc-spark{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--lumen);box-shadow:0 0 10px 2px var(--lumen);opacity:0;animation:vcSpark 1.1s cubic-bezier(.15,.8,.3,1) .85s}
.vc-flip{position:relative;width:min(360px,100%);aspect-ratio:1.586;margin:0 auto;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.8,.2,1);cursor:grab;touch-action:pan-y;user-select:none}
.vc-flip.drag{transition:none;cursor:grabbing}
.vc-flip .vc{position:absolute;inset:0;width:100%;height:100%;margin:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.vc-flip .vc-back{transform:rotateY(180deg);padding:18px 0}
.vc-stripe{display:block;height:38px;background:#050506}.vc-sign{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 22px;padding:7px 10px;border-radius:6px;background:#e9ebf0;color:#14161c;font:italic 13px var(--mono)}.vc-sign b{font-style:normal;white-space:nowrap}
.vc-back p{margin:0 22px;font-size:10.5px;opacity:.7}.vc-back .vc-top{padding:0 22px}.vc-net{height:26px;width:auto}
.vc-turn{display:block;margin:0 auto}
.vc-title{text-align:center;margin-top:12px;animation:pdRise .5s 1.1s backwards}.vc-title h3{margin:10px 0 4px;font-size:20px}
.vc-feats>div{display:flex;gap:12px;align-items:center;margin-top:10px;padding:12px 14px;border:1px solid var(--rim);border-radius:14px;text-align:left;animation:pdRise .5s calc(1.3s + var(--i) * .14s) backwards}
.vc-feats b{display:block}.vc-feats span{display:block;font-size:12.5px;color:var(--text-3)}
.vc-ic{width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:12px;border:1px solid var(--rim);color:var(--lumen)}.vc-ic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.vc-done{animation:pdRise .5s 1.75s backwards}
@keyframes vcLaunch{0%{opacity:0;transform:translateY(220px) rotateX(55deg) rotateY(-360deg) scale(.4)}25%{opacity:1}100%{transform:none}}
@keyframes vcFloat{50%{transform:translateY(-8px)}}@keyframes vcGlow{from{opacity:0;transform:scale(.2)}60%{opacity:.4}}
@keyframes vcWave{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(4)}}
@keyframes vcSpark{0%{opacity:1;transform:rotate(var(--a)) translateY(0)}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--r) * -1))}}
@media(prefers-reduced-motion:reduce){#pdx,#pdx *,.pd *,.paym,.paym *,.sk i{animation:none!important;transition:none!important}}
</style>`);

/* ═════════════════════════════ WITHDRAW TO M-PESA (Paystack) ═════════════════════════════
*/
const WD_LIVE=true;   
const WD_SOON='ASAX PAY withdrawals are currently in development and will be available soon. An email will be sent to you when ready.';
const WD_NOTE=`<div class="wd-note" role="note">${WD_SOON}</div>`;
PK_TITLE.withdraw='Withdraw';METH.paystack='M-Pesa withdrawal';ACT_ORDER.push('withdraw');
PI.withdraw='<svg viewBox="0 0 24 24"><path d="M4 9V6a2 2 0 012-2h12a2 2 0 012 2v3M12 9v11M7 15l5 5 5-5"/></svg>';
const wdFee=a=>a<=1500?20:a<=20000?40:60;   /* mirrors the server */
const wdRef=()=>'asax-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');

/* notice stays on the dashboard, above the action tiles */

const wdForm0=payForm;
payForm=function(){const x=PX;if(x.kind!=='withdraw')return wdForm0();x.step='form';
  paySheet(`${WD_NOTE}<div class="mp-band">${MPI}</div><div class="pay-bal"><span class="mono">Available</span><b>${esc(FHIDE?'••••••':kes(FIN.data?FIN.data.bal:0))}</b></div>
  <form onsubmit="wdReview(event)"><label for="pyTo">M-Pesa number</label><input id="pyTo" inputmode="tel" placeholder="0712 345 678" autocomplete="off" value="${esc(x.to)}" data-focus>
  <label for="pyAmt">Amount (KES)</label><input id="pyAmt" inputmode="numeric" placeholder="0" autocomplete="off" value="${esc(x.amt)}">
  <p class="sub pay-hint">KES 10 to 150,000, whole shillings. Fee: KES 20 up to 1,500, KES 40 up to 20,000, KES 60 above that.</p>${payErr()}
  <button class="btn primary block" ${WD_LIVE?'':'disabled'}>${WD_LIVE?'Continue':'Coming soon'}</button></form>`)};

function wdReview(ev){ev.preventDefault();const x=PX;if(!WD_LIVE||!x||x.step!=='form')return;payRead();x.err='';
  const a=Number(x.amt),fail=m=>{x.err=m;payForm()};
  if(!phoneOk(x.to))return fail('Enter a valid Safaricom number, e.g. 0712 345 678.');
  if(!Number.isInteger(a)||a<10||a>150000)return fail('Enter a whole amount from KES 10 to KES 150,000.');
  const fee=wdFee(a);if(FIN.data&&a+fee>FIN.data.bal)return fail('Not enough balance for the amount plus the '+kes(fee)+' fee.');
  x.a=a;x.fee=fee;x.who={name:'M-Pesa '+x.to,sub:x.to};if(!x.ref)x.ref=wdRef();payConfirm()}

const wdGo0=payGo;
payGo=async function(ev){const x=PX;if(!x||x.kind!=='withdraw')return wdGo0(ev);ev.preventDefault();if(x.step!=='confirm')return;
  const pin=document.getElementById('pyPin').value.trim();if(!/^\d{4,8}$/.test(pin)){x.err='Enter your ASAX PAY PIN.';return payConfirm()}
  x.step='busy';x.err='';paySheet(payWait('Requesting your withdrawal…'));const g=PGEN;
  try{const r=await payCall('paystackWithdraw',{pin,amount:x.a,phone:x.to.replace(/[\s-]/g,''),rid:x.ref});if(g!==PGEN)return;payApply(r.kian,true);
    const t=((r.kian&&r.kian.tx)||[]).find(t=>t.ref===x.ref);
    if(r.status==='FAILED'||(t&&txSt(t)==='failed'))throw{code:'FAILED',message:(t&&t.err)||'Paystack did not accept this withdrawal. The money is back in your account.'};
    rcSave({k:'withdraw',v:x.to,name:x.to});ok('Withdrawal requested',kes(x.a)+' to '+x.to);if(PX!==x)return;x.step='done';
    paySheet(`<div class="pay-ok pending">${PI.clock}</div><h3 style="text-align:center">On its way</h3><p class="sub" style="text-align:center">It shows as pending until Paystack confirms it.</p>
    ${payRows([['To',x.to],['Amount',kes(x.a)],['Fee',kes(x.fee)],['Reference',x.ref]])}<button class="btn primary block" style="margin-top:18px" onclick="payClose()">Done</button>`)}
  catch(e){if(g!==PGEN)return;payFail(x,e)}};

/* the 20-second sync only needs to refresh the balance on this sheet */
const wdSync0=sheetSync;
sheetSync=async function(slow){const x=PX;if(!x||x.kind!=='withdraw')return wdSync0(slow);
  const b=document.querySelector('#paym .pay-bal b');if(b&&FIN.data)b.textContent=FHIDE?'••••••':kes(FIN.data.bal)};

document.head.insertAdjacentHTML('beforeend',`<style id="asax-wd-css">
.wd-note{margin:18px 0 0;padding:12px 14px;border-radius:12px;border:1px solid #c99a2e;background:rgba(201,154,46,.12);color:var(--text);font-size:13.5px;line-height:1.5;text-align:left}
.paym .wd-note{margin:0 0 14px}
</style>`);

/* ───────── phone fit (iPhone 11 Pro and other narrow screens): smaller, 4 tiles per row ───────── */
document.head.insertAdjacentHTML('beforeend',`<style id="asax-pay-fit-css">
@media(max-width:430px){
 html .card.wal{padding:14px!important}
 html .pd .pd-bal,html .card.wal .stat{font-size:clamp(26px,8vw,32px)!important;margin-top:14px!important}
 html .wal .ck{margin-top:14px;padding:11px 12px;gap:10px;border-radius:14px}
 html .wal .ck-l{gap:10px}
 html .wal .ck-ic{width:34px;height:34px;border-radius:11px}
 html .wal .ck-ic svg{width:18px;height:18px}
 html .wal .ck b{font-size:14px}
 html .wal .ck .s{font-size:11.5px}
 html .wal .ck-pips{margin-top:6px;gap:4px}
 html .wal .ck-pips i{width:16px;height:5px}
 
 
 
 
 
 html .wal .pay-badge{top:4px;right:5px;min-width:15px;height:15px;font-size:9.5px;line-height:15px}
}
/* keep scrolled content from showing behind the iPhone clock and battery */
@supports(padding-top:env(safe-area-inset-top)){
 body::after{content:"";position:fixed;left:0;right:0;top:0;height:env(safe-area-inset-top);background:var(--bg,#0a0a0c);z-index:40;pointer-events:none}
}
</style>`);


/* ───────── LOANS (not for the Staff-only role) ───────── */
let LN={data:null};
PV_KINDS.push('loan');ACT_ORDER.push('loan');PK_TITLE.loan='Loans';
PI.loan='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5C9.5 8.4 10.6 8 12 8s2.5.6 2.5 1.7c0 2.4-5 1.3-5 3.8 0 1.1 1.2 1.8 2.5 1.8s2.5-.6 2.5-1.8"/></svg>';
const loanOk=()=>!!(PS.home&&PS.home.loan&&PS.home.loan.allowed);
async function loanLoad(){if(!PS.home)await payHomeLoad();if(!loanOk())throw{message:'Loans are not available for your role yet.'};LN.data=await payCall('poolState')}
function loanRead(){const a=document.getElementById('lnAmt'),b=document.getElementById('lnAuto');if(a)PX.amt=a.value.trim().replace(/,/g,'');if(b)PX.auto=b.value.trim()}
function loanTab(m){loanRead();PX.mode=m;PX.err='';rLoan(PX)}
function rLoan(x){const d=LN.data;if(!d)return paySheet(paySkel());x.step='form';
  const P=d.pool||{},owed=P.loan||0,room=Math.max(0,Math.min((d.loanLimit||0)-owed,(d.fund||0)*0.2)),req=P.req&&P.req.status==='pending'?P.req:null,mode=x.mode||(owed>0?'repay':'borrow'),x2=x;x2.mode=mode;
  const hist=(P.feed||[]).filter(f=>/loan|repa/i.test(f.m)).slice(0,6);
  const body=mode==='borrow'?`<label for="lnAmt">Amount to borrow (KES)</label><input id="lnAmt" inputmode="decimal" placeholder="${Math.max(5000,0)}" autocomplete="off" value="${esc(x.amt||'')}">
    <p class="sub pay-hint">You can borrow up to ${esc(kes(room))} now. A 5% fee is added to what you owe. The money is paid into your trading pool. Requests above your limit wait for an admin.</p>`
    :mode==='repay'?`<label for="lnAmt">Amount to repay (KES)</label><input id="lnAmt" inputmode="decimal" placeholder="${esc(String(owed))}" autocomplete="off" value="${esc(x.amt||'')}">
    <p class="sub pay-hint">${owed>0?'You owe '+esc(kes(owed))+'. Repayment comes from your Kian balance. Leave blank to repay everything you can.':'You have no loan to repay.'}</p>`
    :`<label for="lnAuto">Share of every earning used to repay (%)</label><input id="lnAuto" inputmode="numeric" placeholder="40" autocomplete="off" value="${esc(x.auto!=null?x.auto:(P.auto!=null?P.auto:40))}">
    <p class="sub pay-hint">Daily yield, check-in bonuses and trading profit pay your loan down automatically. Now: ${esc(String(P.auto!=null?P.auto:40))}%.</p>`;
  paySheet(`<div class="ins-sum"><div><span class="mono">You owe</span><b>${esc(kes(owed))}</b></div><div><span class="mono">Repaid</span><b>${esc(kes(P.repaid||0))}</b></div><div><span class="mono">Can borrow</span><b>${esc(kes(room))}</b></div></div>
  ${(P.cap||0)>0?`<p class="sub pay-hint">${esc(kes(P.cap))} is in your trading pool. <button type="button" class="btn ghost mini" onclick="loanRecall()">Move to Kian</button> (enter your PIN below first)</p>`:''}
  ${req?`<p class="sub pay-hint">Your request for ${esc(kes(req.amt))} is waiting for admin approval.</p>`:''}
  <div class="tabs" style="margin-top:12px">${[['borrow','Borrow'],['repay','Repay'],['auto','Auto-repay']].map(t=>`<button type="button" class="${mode===t[0]?'on':''}" onclick="loanTab('${t[0]}')">${t[1]}</button>`).join('')}</div>
  <form onsubmit="loanGo(event)">${body}<label for="lnPin">ASAX PAY PIN</label><input id="lnPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••">${payErr()}
  <button class="btn primary block">${mode==='borrow'?'Request loan':mode==='repay'?'Repay now':'Save auto-repay'}</button></form>
  ${hist.length?`<h3 class="pay-sec">Loan activity</h3>${hist.map(f=>`<div class="kv"><span>${esc(f.m)}</span><span>${esc(full(f.t))}</span></div>`).join('')}`:''}`)}
async function loanGo(ev){ev.preventDefault();const x=PX;if(!x||x.kind!=='loan'||x.step!=='form')return;loanRead();
  const d=LN.data,P=d.pool||{},mode=x.mode||'borrow',pin=((document.getElementById('lnPin')||{}).value||'').trim(),fail=m=>{x.err=m;rLoan(x)};x.err='';
  let act,data;
  if(mode==='borrow'){const a=Number(x.amt);if(!/^\d+(\.\d{1,2})?$/.test(x.amt||'')||!(a>0))return fail('Enter the amount to borrow.');act='poolLoan';data={amount:a}}
  else if(mode==='repay'){const owed=P.loan||0;if(!(owed>0))return fail('You have no loan to repay.');let a=x.amt?Number(x.amt):Math.min(owed,FIN.data?FIN.data.bal:owed);if(!(a>0)||(x.amt&&!/^\d+(\.\d{1,2})?$/.test(x.amt)))return fail('Enter a valid amount.');a=Math.min(a,owed);if(FIN.data&&a>FIN.data.bal)return fail('Not enough balance. You have '+kes(FIN.data.bal)+'.');act='poolRepay';data={amount:a,from:'kian'}}
  else{const a=Number(x.auto);if(!/^\d+$/.test(x.auto||'')||a>100)return fail('Enter a percentage from 0 to 100.');act='poolSetup';data={auto:a}}
  if(!/^\d{4,8}$/.test(pin))return fail('Enter your ASAX PAY PIN.');
  const g=PGEN;x.step='busy';paySheet(payWait(mode==='borrow'?'Sending your request…':mode==='repay'?'Repaying…':'Saving…'));
  try{await payCall(act,Object.assign({pin},data));if(g!==PGEN)return;x.amt='';
    ok(mode==='borrow'?'Loan requested':mode==='repay'?'Loan repaid':'Auto-repay saved',mode==='repay'?kes(data.amount)+' paid back':mode==='auto'?data.auto+'% of earnings':'Check the status below');
    await Promise.all([payHomeLoad().catch(()=>{}),loanLoad().catch(()=>{})]);if(PX===x)rLoan(x)}
  catch(err){if(g!==PGEN)return;x.step='form';pvFail(x,err,()=>rLoan(x))}}

async function loanRecall(){const x=PX;if(!x||x.kind!=='loan'||x.step!=='form')return;loanRead();const P=(LN.data||{}).pool||{},pin=((document.getElementById('lnPin')||{}).value||'').trim();
  if(!/^\d{4,8}$/.test(pin)){x.err='Enter your ASAX PAY PIN, then tap Move to Kian.';return rLoan(x)}
  const g=PGEN;x.step='busy';paySheet(payWait('Moving money…'));
  try{await payCall('poolRecall',{pin,amount:P.cap});if(g!==PGEN)return;ok('Moved to Kian',kes(P.cap)+' is now in your balance');await Promise.all([payHomeLoad().catch(()=>{}),loanLoad().catch(()=>{})]);if(PX===x)rLoan(x)}
  catch(err){if(g!==PGEN)return;x.step='form';pvFail(x,err,()=>rLoan(x))}}

/* ───────── Balance blur guard: the Hide / Show button is the ONLY thing allowed to hide the balance (it shows •••••• itself) ───────── */
(function(){
  const st=document.createElement('style');
  st.textContent='.pd-bal,[data-b="bal"],[data-b="tin"],[data-b="tout"],[data-b="tn"]{filter:none!important;-webkit-filter:none!important;text-shadow:none!important;opacity:1!important;user-select:text!important}';
  document.head.appendChild(st);
  let told=false;
  function clear(){
    document.querySelectorAll('[data-b="bal"],[data-b="tin"],[data-b="tout"]').forEach(e=>{
      for(let n=e;n&&n!==document.body;n=n.parentElement){const c=getComputedStyle(n);
        if(c.filter&&c.filter!=='none'){if(!told){told=true;console.info('ASAX PAY: removed a blur from',n.className||n.tagName,c.filter)}n.style.setProperty('filter','none','important');n.style.setProperty('-webkit-filter','none','important')}
        if(n!==e&&c.opacity==='0')n.style.setProperty('opacity','1','important')}
      const c=getComputedStyle(e);if(/rgba\(0, 0, 0, 0\)|transparent/.test(c.color)||c.webkitTextFillColor==='rgba(0, 0, 0, 0)'){e.style.setProperty('color',e.dataset.b==='tin'?'#6ee7a8':e.dataset.b==='tout'?'#f4f6fb':'#fff','important');e.style.setProperty('-webkit-text-fill-color','currentColor','important')}
    });
  }
  setInterval(clear,800);addEventListener('focus',clear);document.addEventListener('visibilitychange',clear);
})();

/* ═════════════════════════════ BANK-STYLE LAYOUT + FOREX ═════════════════════════════ */
const bkSvg=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
Object.assign(PI,{forex:bkSvg('M4 8h15l-4-4M20 16H5l4 4'),go:bkSvg('M9 5l7 7-7 7'),eye:bkSvg('M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 100 6 3 3 0 000-6z'),
  eyeoff:bkSvg('M4 4l16 16M9.500 6a10 10 0 012.500-.5c6 0 9.500 6.500 9.500 6.500a17 17 0 01-3 3.700M6 7.500A17 17 0 002.500 12S6 18.500 12 18.500a10 10 0 004-.8'),
  home:bkSvg('M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z'),pay:bkSvg('M8 20V4L4 8M16 4v16l4-4'),list:bkSvg('M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'),dots:bkSvg('M5 12h.01M12 12h.01M19 12h.01')});
PK_TITLE.forex='Forex';PK_TITLE.hub='Payments';PK_TITLE.more='More';
const bkUser=()=>(PS.home&&PS.home.user)||{},bkName=()=>bkUser().name||(ME&&ME.name)||'';
const phImg=(uid)=>{try{const p=JSON.parse(localStorage.getItem('asax_ph_'+uid)||'null');return(p&&p.d)||''}catch(e){return''}};
const bkHi=()=>{const w=(bkName()||'there').trim().split(/\s+/);const u=ME&&ME.uid?phImg(ME.uid):'';const av=u?`<i class="bk-av" style="background:url('${u}') center/cover no-repeat;color:transparent;"></i>`:`<i class="bk-av">${esc((w[0][0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase())}</i>`;return `${av}<div><b>Hi ${esc(w[0])}</b><span>You’re viewing your wallet</span></div>`};
const bkWho=()=>{const id=bkUser().payId;return `<div class="bk-name">${esc(bkName()||'ASAX PAY')}</div><div class="bk-id">${id?`<span>Pay ID ${esc(fmtPayId(id))}</span><button type="button" data-v="${esc(id)}" onclick="copy(this.dataset.v,this)">Copy</button>`:'<span>Loading Pay ID…</span>'}</div>`};
const BKI={house:'<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',swap:'<svg viewBox="0 0 24 24"><path d="M8 20V4L4 8M16 4v16l4-4"/></svg>',wallet:'<svg viewBox="0 0 24 24"><path d="M4 7a2 2 0 012-2h12v4M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2zM16 14h.01"/></svg>',trend:'<svg viewBox="0 0 24 24"><path d="M4 17l6-6 4 4 6-8M15 7h5v5"/></svg>',ref:'<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 00-14-4L4 9M4 4v5h5M4 13a8 8 0 0014 4l2-2M20 20v-5h-5"/></svg>',lock:'<svg viewBox="0 0 24 24"><path d="M6 11h12v9H6zM9 11V8a3 3 0 016 0v3"/></svg>'};
function bkHome(){txExpand(false);window.scrollTo({top:0,behavior:'smooth'})}
function payShell(){const on=!!(DASH&&!DASH.dead&&document.getElementById('payd'));const was=document.body.classList.contains('pay-app');document.body.classList.toggle('pay-app',on);const d=document.getElementById('bkdock');if(d)d.hidden=!on;
  const m=document.getElementById('app');if(m&&on&&innerWidth<=700)m.style.setProperty('padding-top','0px','important');if(was&&!on)dispatchEvent(new Event('resize'))}
addEventListener('resize',()=>{if(document.body.classList.contains('pay-app'))payShell()});
new MutationObserver(payShell).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
function bkSheet(kind){if(!FIN.pin||!FIN.data)return bad('ASAX Pay is locked','Unlock it first');PX={kind,step:'show',err:''};
  if(kind==='hub'){const g=(t,L)=>`<h3 class="pay-sec">${t}</h3><div class="bk-acts">${L.map(payTile).join('')}</div>`;
    return paySheet(g('Mobile money',['mpesa','topup','withdraw'])+g('ASAX Pay',['send','till','receive','request'])+g('More',(loanOk()?['loan','forex']:['forex']).concat(ACT_ORDER.filter(k=>!['send','till','mpesa','topup','receive','request','withdraw','earn','insights','business','alerts','loan','forex','card','volt'].includes(k)))))}
  const u=(PS.home&&PS.home.unread)||0;
  const row=(t,f,i,b)=>`<button type="button" class="bk-row${b?' alert-row':''}" onclick="${f}">${PI[i]}<span style="flex:1;min-width:0">${t}</span>${b?`<em class="pay-badge">${b>9?'9+':b}</em>`:''}${PI.go}</button>`;
  paySheet(row('Insights and statement',"payView('insights')",'insights')+row('Alerts',"payView('alerts')",'alerts',u)+row('My business',"payView('business')",'business')+row('Earn',"payView('earn')",'earn')+row('Update app','payUpdate(this)','clock')+row('Lock ASAX Pay','finLock()','x')+`<a class="bk-row" href="${FIN_HOME}/" target="_blank" rel="noopener">${PI.send}<span>Open ASAX FINANCE</span>${PI.go}</a>`)}
/* Forex: indicative mid-market rates. Coinbase first, open.er-api.com (daily) as backup. */
const FX_CUR=['KES','USD','EUR','GBP','UGX','TZS','RWF','ZAR','AED','CNY','INR','JPY'];
const FX={r:null,at:0,src:'',busy:false,err:false,from:'USD',to:'KES',amt:'1',timer:0};
async function fxGet(url){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),10000);try{const r=await fetch(url,{signal:ac.signal,cache:'no-store'});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}}
async function fxLoad(){if(FX.busy)return;FX.busy=true;fxPaint();
  const ok_=r=>r&&FX_CUR.every(c=>+r[c]>0);
  try{let r,src='Coinbase';try{r=(await fxGet('https://api.coinbase.com/v2/exchange-rates?currency=KES')).data.rates;if(!ok_(r))throw 0}
    catch(e){src='open.er-api.com (daily)';r=(await fxGet('https://open.er-api.com/v6/latest/KES')).rates;if(!ok_(r))throw 0}
    FX.r=r;FX.src=src;FX.at=Date.now();FX.err=false}catch(e){FX.err=true}finally{FX.busy=false;fxPaint()}}
const fxRate=(a,b)=>FX.r[b]/FX.r[a],fxNum=(n,d)=>n.toLocaleString(undefined,{maximumFractionDigits:d});
function fxPaint(){const o=document.getElementById('fxOut');if(!o)return;const set=(id,v)=>{const e=document.getElementById(id);if(e)e.innerHTML=v};
  if(!FX.r){o.textContent=FX.busy?'Loading…':'—';set('fxInfo',FX.err?'Could not load rates. Check your connection and tap Refresh.':'');set('fxList','');return}
  const a=Number(FX.amt.replace(/,/g,''));o.textContent=a>0?fxNum(a*fxRate(FX.from,FX.to),2)+' '+FX.to:'0 '+FX.to;
  set('fxInfo',(FX.err?'Refresh failed, showing older rates. ':'')+'1 '+FX.from+' = '+fxNum(fxRate(FX.from,FX.to),4)+' '+FX.to+'<br>'+esc(FX.src)+' · fetched '+new Date(FX.at).toLocaleTimeString()+' · indicative, not a bank rate');
  set('fxList',FX_CUR.filter(c=>c!=='KES').map(c=>`<div class="kv"><span>1 ${c}</span><span>${fxNum(fxRate(c,'KES'),c==='UGX'||c==='TZS'||c==='RWF'?4:2)} KES</span></div>`).join(''))}
function fxSet(){const g=id=>document.getElementById(id);FX.amt=g('fxAmt').value;FX.from=g('fxFrom').value;FX.to=g('fxTo').value;fxPaint()}
function fxSwap(){const a=document.getElementById('fxFrom'),b=document.getElementById('fxTo'),t=a.value;a.value=b.value;b.value=t;fxSet()}
function fxOpen(){PX={kind:'forex',step:'show',err:''};const opt=s=>FX_CUR.map(c=>`<option ${c===s?'selected':''}>${c}</option>`).join('');
  paySheet(`<label for="fxFrom">From</label><select id="fxFrom" onchange="fxSet()">${opt(FX.from)}</select><label for="fxAmt">Amount</label><input id="fxAmt" inputmode="decimal" autocomplete="off" value="${esc(FX.amt)}" oninput="fxSet()">
  <button type="button" class="bk-pill bk-swap" onclick="fxSwap()">⇅ Swap</button><label for="fxTo">To</label><select id="fxTo" onchange="fxSet()">${opt(FX.to)}</select><div id="fxOut" class="bk-out"></div><p id="fxInfo" class="sub pay-hint"></p>
  <h3 class="pay-sec">Rates in shillings</h3><div id="fxList"></div><div class="pay-b"><button type="button" class="btn ghost" onclick="fxLoad()">Refresh</button><button type="button" class="btn primary" onclick="payClose()">Done</button></div>`);
  fxPaint();fxLoad();clearInterval(FX.timer);FX.timer=setInterval(()=>{if(!PX||PX.kind!=='forex')return clearInterval(FX.timer);if(!document.hidden)fxLoad()},60000)}
document.head.insertAdjacentHTML('beforeend',`<style id="asax-bank-css">
.pd{max-width:620px}html .pd>.card.bk-main{padding:18px!important;text-align:left}



.bk-dock svg,.bk-row svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}














.bk-dock{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom));z-index:20;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin-top:14px;padding:6px;border-radius:22px;border:1px solid var(--rim-hi);background:var(--surface);box-shadow:0 12px 30px -14px rgba(0,0,0,.7)}
.bk-dock button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;border:0;border-radius:16px;background:none;color:var(--text-2);font-family:inherit;font-size:10.5px;cursor:pointer}.bk-dock button.on{color:var(--lumen);background:rgba(127,127,140,.14)}
.bk-row{position:relative;display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;padding:15px 2px;border:0;border-bottom:1px solid var(--rim);background:none;color:var(--text);font:inherit;text-align:left;text-decoration:none;cursor:pointer}.bk-row span{flex:1}.bk-row.alert-row span{color:var(--danger);font-weight:600}.bk-row.alert-row .pay-badge{position:relative;right:auto;top:auto}
.bk-out{font:600 clamp(22px,7vw,30px) var(--mono);margin-top:14px;overflow-wrap:anywhere}.bk-swap{display:block;margin:12px auto 0}

@media(max-width:360px){html .pd>.card.bk-main{padding:12px!important}}
</style>`);


/* ═════════════════════════════ v4 · FULL-SCREEN BANK LAYOUT + LIQUID-GLASS DOCK ═════════════════════════════ */
function dockInit(nav){
  if(!nav||nav._init)return;nav._init=1;
  const btns=[...nav.querySelectorAll('button')],lens=nav.querySelector('.bk-lens');
  let cur=0,hot=-1,drag=null,swallow=0;
  const geo=i=>({x:btns[i].offsetLeft,w:btns[i].offsetWidth});
  const near=cx=>{let bi=0,bd=1e9;btns.forEach((b,k)=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-cx);if(d<bd){bd=d;bi=k}});return bi};
  const mark=i=>btns.forEach((b,k)=>{b.classList.toggle('on',k===i);b.classList.remove('hot')});
  nav._set=(i,instant)=>{cur=i;mark(i);let n=0;
    const go=()=>{if(!nav.isConnected||!nav.offsetWidth){if(++n<90)requestAnimationFrame(go);return}
      const g=geo(i);if(instant)nav.classList.add('snap');
      lens.style.width=g.w+'px';lens.style.setProperty('--lx',g.x+'px');
      if(instant){void nav.offsetWidth;nav.classList.remove('snap')}};go()};
  nav._set(0,true);
  try{new ResizeObserver(()=>nav._set(cur,true)).observe(nav)}catch(e){addEventListener('resize',()=>nav._set(cur,true))}
  btns.forEach((b,k)=>b.addEventListener('click',()=>{nav._set(k);if(k===1)setTimeout(()=>{if(!document.getElementById('paym')&&!document.getElementById('pdx'))nav._set(0)},1600)}));
  nav.addEventListener('click',e=>{if(swallow){e.stopPropagation();e.preventDefault();swallow=0}},true);
  nav.addEventListener('pointerdown',e=>{if(e.button>0)return;drag={id:e.pointerId,x0:e.clientX,moved:false};const d=drag;
    d.t=setTimeout(()=>{if(drag!==d||d.moved)return;d.moved=true;nav.classList.add('drag');try{nav.setPointerCapture(d.id)}catch(_){}
      const r=nav.getBoundingClientRect(),w=geo(cur).w,x=d.x0-r.left-w/2;lens.style.setProperty('--lx',x+'px');hot=near(x+w/2);btns.forEach((b,j)=>b.classList.toggle('hot',j===hot));try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}},280)});
  nav.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved){if(Math.abs(e.clientX-drag.x0)<8)return;drag.moved=true;nav.classList.add('drag');try{nav.setPointerCapture(e.pointerId)}catch(_){}}
    const w=geo(cur).w,r=nav.getBoundingClientRect(),last=btns[btns.length-1],min=btns[0].offsetLeft,max=last.offsetLeft+last.offsetWidth-w;
    const x=Math.max(min-8,Math.min(max+8,e.clientX-r.left-w/2));lens.style.setProperty('--lx',x+'px');
    const k=near(x+w/2);if(k!==hot){hot=k;btns.forEach((b,j)=>b.classList.toggle('hot',j===k));try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}}});
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;const d=drag;clearTimeout(d.t);drag=null;nav.classList.remove('drag');
    if(!d.moved)return;
    swallow=1;setTimeout(()=>{swallow=0},120);
    const k=e.type==='pointerup'&&hot>=0?hot:cur,prev=cur;hot=-1;nav._set(k);
    if(e.type==='pointerup'&&typeof btns[k].onclick==='function')btns[k].onclick.call(btns[k]);
    if(k===1)setTimeout(()=>{if(!document.getElementById('paym')&&!document.getElementById('pdx'))nav._set(0)},1600)};
  nav.addEventListener('pointerup',end);nav.addEventListener('pointercancel',end);
}
/* when a sheet or the history view closes, the glass slides back to Home (and to History while it is open) */
(function(){
  const dk=()=>{const n=document.querySelector('.bk-dock');return n&&n._set?n:null};
  const pc=payClose;payClose=function(){const r=pc.apply(this,arguments);const n=dk();if(n)n._set(0);return r};
  const te=txExpand;txExpand=function(on){const r=te.apply(this,arguments);const n=dk();if(n)n._set(0);return r};
})();

document.head.insertAdjacentHTML('beforeend',`<style id="asax-bank-css2">
/* logo: always a small rounded tile, never stretched */



html .fs-core{width:74px!important;height:74px!important}html .fs-core img{width:100%!important;height:100%!important;object-fit:contain;background:#fff}
html .wal .tile{max-width:72px;max-height:72px;overflow:hidden}html .wal .tile img{width:100%!important;height:100%!important;object-fit:contain}

/* greeting row */



/* the wallet card, laid out like the bank card */










/* actions: bigger glass tiles */



/* keep the last content clear of the floating dock */
html .pd{padding-bottom:calc(112px + env(safe-area-inset-bottom))}

/* ───────── liquid-glass dock ───────── */
html .bk-dock{position:fixed!important;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));margin:0 auto!important;width:auto;max-width:560px;z-index:60;isolation:isolate;
 display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:7px;border-radius:36px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
 border:1px solid rgba(255,255,255,.18);
 background:rgba(127,127,140,.24);background:color-mix(in srgb,var(--surface,#14161c) 40%,transparent);
 -webkit-backdrop-filter:blur(28px) saturate(200%) brightness(1.04);backdrop-filter:blur(28px) saturate(200%) brightness(1.04);
 box-shadow:inset 0 1.5px 0 rgba(255,255,255,.34),inset 0 -1px 0 rgba(255,255,255,.06),inset 0 0 26px rgba(255,255,255,.06),0 22px 44px -16px rgba(0,0,0,.7),0 3px 10px rgba(0,0,0,.28)}
html .bk-dock button{position:relative;z-index:1;gap:4px;padding:10px 0 8px;border-radius:28px;background:none!important;font-size:11px;font-weight:500;color:var(--text-2);-webkit-tap-highlight-color:transparent;transition:color .25s}
html .bk-dock button svg{width:24px;height:24px;transition:transform .35s cubic-bezier(.34,1.56,.5,1)}
html .bk-dock button.on,html .bk-dock button.hot{color:var(--lumen)}
html .bk-dock.drag button.on:not(.hot){color:var(--text-2)}
html .bk-dock button.hot svg{transform:scale(1.16)}
.bk-lens{position:absolute;z-index:0;top:6px;bottom:6px;left:0;width:0;border-radius:30px;pointer-events:none;
 translate:var(--lx,0px) 0;scale:1;transform-origin:50% 50%;
 background:linear-gradient(180deg,rgba(255,255,255,.30),rgba(255,255,255,.10) 55%,rgba(255,255,255,.18));
 -webkit-backdrop-filter:blur(3px) saturate(200%) brightness(1.18);backdrop-filter:blur(3px) saturate(200%) brightness(1.18);
 box-shadow:inset 0 1.5px 1px rgba(255,255,255,.65),inset 0 -1.5px 1px rgba(255,255,255,.2),inset 0 0 14px rgba(255,255,255,.16),0 8px 20px -8px rgba(0,0,0,.5);
 transition:translate .5s cubic-bezier(.3,1.5,.5,1),width .35s cubic-bezier(.3,1.3,.5,1),scale .3s cubic-bezier(.3,1.5,.5,1)}
.bk-lens::after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(120% 70% at 30% 0%,rgba(255,255,255,.55),transparent 55%);opacity:.55}
html .bk-dock.drag .bk-lens{translate:var(--lx,0px) 0;scale:1.22 1.14;transition:translate 0s,width .2s,scale .3s cubic-bezier(.3,1.5,.5,1);box-shadow:inset 0 1.5px 1px rgba(255,255,255,.8),inset 0 -2px 2px rgba(255,255,255,.28),inset 0 0 20px rgba(255,255,255,.24),0 14px 28px -10px rgba(0,0,0,.6)}
html .bk-dock.snap .bk-lens{transition:none}
@media(prefers-reduced-motion:reduce){.bk-lens{transition-duration:.01s!important}}

/* ───────── phones: use the whole screen, edge to edge ───────── */
@media(max-width:700px){
 html{overflow-x:clip}
 html .pd{width:100vw!important;max-width:100vw!important;box-sizing:border-box;margin-left:calc(50% - 50vw)!important;margin-right:0!important}
 html .pd>.card.bk-main{padding:12px 16px 0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
 html .pd>.card.pd-tx{margin:16px 16px 0!important}
 
 
}
@media(max-width:360px){}
</style>`);

document.head.insertAdjacentHTML('beforeend',`<style id="asax-dash-css">
.bk-acts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px 8px}
.bk-acts button,.bk-q button{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;border:0;background:none;color:var(--text);font:inherit;font-size:11.5px;line-height:1.25;cursor:pointer;padding:0}
.bk-acts i,.bk-q i{display:grid;place-items:center;height:26px;font-style:normal}
.bk-acts i{width:52px;height:52px;border-radius:17px;border:1px solid var(--rim)}
.bk-acts svg,.bk-q svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.bk-q img{max-width:46px;max-height:18px}
.bk-pill{flex:none;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--rim-hi);background:rgba(127,127,140,.1);color:var(--text);border-radius:99px;padding:8px 14px;font-weight:600;font-size:13px;line-height:1.2;font-family:inherit;cursor:pointer}
.bk-pill svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
html .pd{max-width:620px;padding:0}
html .pd>.card.bk-main{padding:0!important;border:0!important;border-radius:28px!important;overflow:hidden;text-align:left;background:linear-gradient(135deg,#0b2244 0%,#0d4b5e 55%,#0e7c7b 100%) top/100% 420px no-repeat #0e7c7b!important;color:#fff}
html .pd .bk-head{display:flex;align-items:center;gap:10px;padding:14px 16px 0}
html .pd .bk-head [data-b=hi]{flex:1;min-width:0;display:flex;align-items:center;gap:12px}
html .pd .bk-av{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);font-weight:700;font-size:16px;font-style:normal}
html .pd .bk-head b{display:block;font-size:21px}html .pd .bk-head span{display:block;font-size:13px;color:rgba(255,255,255,.75)}
html .pd .bk-main .bk-pill{color:#fff;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25)}
html .pd .bk-card{margin:12px 16px 0;border-radius:22px;overflow:hidden;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
html .pd .bk-ct{display:flex;align-items:center;gap:12px;padding:14px 16px 0;font-size:14px}html .pd .bk-ct>span{flex:1}
html .pd .bk-ib{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.25);color:#fff;display:grid;place-items:center;padding:0;cursor:pointer}
html .pd .bk-ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6}
html .pd .bk-name{margin:12px 16px 0;font-size:20px;font-weight:700;overflow-wrap:anywhere}
html .pd .bk-id{display:flex;align-items:center;gap:10px;margin:4px 16px 12px;font:14px var(--mono,monospace)}
html .pd .bk-id button{border:0;border-radius:10px;padding:4px 10px;background:rgba(255,255,255,.16);color:#fff;font:600 12px sans-serif;cursor:pointer}
html .pd .bk-card .bk-bal{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;background:rgba(0,0,0,.28)}
html .pd .bk-bal>span{font-size:13px;color:rgba(255,255,255,.75);white-space:nowrap}
html .pd .bk-card .bk-bal .pd-bal{margin:0!important;padding-right:2px;font-size:clamp(18px,5.2vw,24px)!important;font-weight:700;color:#fff!important;white-space:nowrap;font-variant-numeric:tabular-nums}
html .pd .bk-meta{display:flex;align-items:center;gap:8px;padding:11px 16px 39px}html .pd .bk-meta .pd-when{flex:1;margin:0;font-size:12.5px;color:rgba(255,255,255,.65)}
html .pd .bk-sheet{position:relative;margin-top:-28px;background:var(--void);color:var(--text);border-radius:28px 28px 0 0;padding:14px 16px calc(92px + env(safe-area-inset-bottom));}
html .pd .bk-sheet .ck{display:flex;flex-wrap:nowrap;justify-content:space-between;align-items:center;gap:12px;margin:0;padding:12px 14px;background:var(--surface);border:1px solid var(--rim);border-radius:18px}
html .pd .bk-sheet .ck-l{display:flex;align-items:center;gap:12px;min-width:0}
html .pd .bk-sheet .ck-ic{flex:none;width:38px;height:38px;border-radius:11px;background:var(--surface);border:1px solid var(--rim);color:var(--text)}
html .pd .bk-sheet .ck b{font-size:14px}html .pd .bk-sheet .ck .s{font-size:11.5px;color:var(--text-3)}
html .pd .bk-sheet .ck-pips{display:flex;gap:4px;margin-top:7px}html .pd .bk-sheet .ck-pips i{width:17px;height:5px;background:var(--rim-hi)}html .pd .bk-sheet .ck-pips i.on{background:#0f9d58}
html .pd .bk-sheet .ck .btn{flex:none;width:auto;margin:0;padding:8px 13px;border-radius:10px;background:var(--surface);border:1px solid var(--tl);color:var(--tl);font-size:12.5px;box-shadow:none}
html .pd .bk-q{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:10px}
html .pd .bk-q button span{text-wrap:balance}
html .pd .bk-q button{background:var(--surface);border:1px solid var(--rim);border-radius:14px;padding:12px 4px;font-size:11px;color:var(--text)}
html .pd .bk-sum,html .pd .bk-sheet .pd-tx{display:block;width:100%;box-sizing:border-box;margin:10px 0 0!important;padding:12px 14px;background:var(--surface)!important;border:1px solid var(--rim)!important;border-radius:16px;box-shadow:none!important;color:var(--text);font-family:inherit;text-align:left}
html .pd .bk-sum h3{margin:0 0 10px;font-size:14px}
html .pd .bk-kpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
html .pd .bk-kpi>div{min-width:0;padding:0 8px;border-left:1px solid var(--rim)}html .pd .bk-kpi>div:first-child{padding-left:0;border:0}
html .pd .bk-kpi span{display:block;font-size:11px;color:var(--text-3)}
html .pd .bk-kpi b{display:block;margin-top:3px;font-size:clamp(9.5px,2.9vw,14px);white-space:nowrap;font-variant-numeric:tabular-nums}
html .pd .bk-kpi .in{color:#0f9d58}html .pd .bk-kpi .out{color:#d93025}html .pd .bk-kpi .net{color:var(--tl)}
html .pd .bk-earn{display:flex;align-items:center;gap:12px;cursor:pointer}
html .pd .bk-earn i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:11px;border:1px solid var(--rim);background:var(--surface)}
html .pd .bk-earn svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7}
html .pd .bk-earn>div{flex:1;min-width:0;font-size:14px}html .pd .bk-earn .s{display:block;font-size:11.5px;color:var(--text-3);margin-top:2px}
html .pd .bk-earn em{font:24px sans-serif;color:#9aa3af}
html .pd .bk-sheet .pd-open{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;padding:0;border:0;background:none;color:var(--text);text-align:left}
html .pd .bk-sheet .pd-open b{display:block;font-size:14px}html .pd .bk-sheet .pd-open small{display:block;font-size:11.5px;color:var(--text-3)}
html .pd .bk-sheet .pd-open em{font-weight:600;font-size:13px;font-style:normal;border:1px solid var(--rim-hi);border-radius:99px;padding:7px 14px}
@media(max-width:700px){html .pd{width:100vw!important;max-width:100vw!important}html .pd>.card.bk-main{border-radius:0!important}html .pd .bk-card{margin-top:12px}}
@media(min-width:701px){html .pd{margin-top:8px;border:1px solid var(--rim-hi);border-radius:28px;background:var(--void);box-shadow:0 0 0 1px color-mix(in srgb,var(--rim) 60%,transparent),0 30px 70px -30px rgba(0,0,0,.45);overflow:clip}html .pd>.card.bk-main{border-radius:27px 27px 0 0!important}}
@media(max-width:360px){html .pd .bk-q{gap:6px}html .pd .bk-sheet .ck-pips i{width:12px}html .pd .bk-bal>span{font-size:11px}}
#bkdock{--tl:#3fd0c9;grid-template-columns:repeat(4,minmax(0,1fr));max-width:520px;background:color-mix(in srgb,var(--surface) 78%,transparent);border:1px solid var(--rim-hi);box-shadow:0 12px 30px -10px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%)}
#bkdock[hidden]{display:none!important}
html #bkdock button{color:var(--text-2)}html #bkdock button.on,html #bkdock button.hot{color:var(--tl)}
html #bkdock:not(.drag) .bk-lens{background:color-mix(in srgb,var(--tl) 15%,transparent);box-shadow:none}
html #bkdock:not(.drag) .bk-lens::after{display:none}
html #bkdock.drag{overflow:visible}
html #bkdock.drag .bk-lens{border:1px solid rgba(255,255,255,.5);background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.08) 55%,rgba(63,208,201,.22));box-shadow:inset 0 2px 2px rgba(255,255,255,.7),inset 0 -2px 3px rgba(255,255,255,.3),0 12px 26px -8px rgba(0,0,0,.5);-webkit-backdrop-filter:blur(2px) saturate(220%) brightness(1.2);backdrop-filter:blur(2px) saturate(220%) brightness(1.2)}
#bkdock svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#bkdock button:last-of-type svg{stroke-width:3.2}
#bkdock .bk-dot{position:absolute;top:3px;right:22%;min-width:17px;height:17px;border-radius:9px;background:#d93025;color:#fff;font:700 10px/17px sans-serif;text-align:center}
#bkdock .bk-dot[hidden]{display:none}
.bk-fin{display:flex;align-items:center;gap:6px;font-style:normal;font-size:11.5px;color:rgba(255,255,255,.75);white-space:nowrap}.bk-fin i{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80}
.fin-chip{display:flex;align-items:center;gap:8px;margin:0 0 12px;padding:10px 14px;border:1px solid var(--rim);border-radius:99px;background:var(--surface);font-size:12.5px;white-space:nowrap;overflow:hidden}
.fin-chip i{width:8px;height:8px;border-radius:50%;background:var(--ok);box-shadow:0 0 8px var(--ok);flex:none}.fin-chip span{margin-left:auto;color:var(--text-3);overflow:hidden;text-overflow:ellipsis}
.pay-app{overscroll-behavior-y:none}
.pd .bk-sheet{--tl:#3fd0c9}[data-theme=light] .pd .bk-sheet,[data-theme=light] #bkdock{--tl:#0e7c7b}
html .pd .bk-sheet .ck-done{flex:none;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;padding:7px 12px 7px 9px;border-radius:99px;background:linear-gradient(135deg,#17b26a,#0e7c7b);color:#fff;font-weight:700;font-size:12px;box-shadow:0 6px 14px -6px rgba(15,157,88,.7)}
html .pd .bk-sheet .ck-done svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
html .pd .bk-sheet .ck.done{background:linear-gradient(120deg,color-mix(in srgb,#17b26a 9%,var(--surface)),var(--surface) 60%)}
html .pd .bk-sheet .ck.done .ck-ic{color:#17b26a;border-color:rgba(23,178,106,.4);background:rgba(23,178,106,.12)}
/* slimmer bottom bar */
html #bkdock{left:22px;right:22px;max-width:420px;padding:4px;border-radius:30px;bottom:calc(8px + env(safe-area-inset-bottom))}
html #bkdock button{gap:2px;padding:6px 0 5px;font-size:10px;border-radius:24px}
html #bkdock button svg{width:20px;height:20px}
html #bkdock .bk-lens{top:4px;bottom:4px;border-radius:26px}
html #bkdock .bk-dot{top:0;right:24%;min-width:15px;height:15px;font-size:9px;line-height:15px}
@media(max-width:700px){
 html body.pay-app main{width:100%!important;max-width:100%!important;margin:0!important;padding:0!important}
 html body.pay-app main .sechead,html body.pay-app .fin-chip{display:none!important}
 html body.pay-app::after{background:#0b2244}
 html body.pay-app .view{animation:none;transform:none}
 html body.pay-app .view{margin:0!important;padding:0!important}
 html body.pay-app .pd{margin-top:0!important}
 html body.pay-app .bk-head{padding-top:var(--herotop,calc(env(safe-area-inset-top,0px) + 14px))!important}
 html body.pay-app .pd>.card.bk-main{overflow:visible;background:var(--void)!important}
 html body.pay-app .bk-hero{position:sticky;top:0;z-index:0;padding-bottom:1px;background:linear-gradient(170deg,#0b2244 0%,#0d4b5e 55%,#0e7c7b 100%);color:#fff}
 html body.pay-app .bk-sheet{z-index:1;min-height:70vh;box-shadow:0 -10px 30px -12px rgba(0,0,0,.4)}
}
</style>`);


/* ───── greeting height: sit just under whatever floats at the top (the ASAX Pay pill), or right at the top if nothing does ───── */
function payTop(){if(!document.body.classList.contains('pay-app'))return;let bottom=0;
  for(const y of [24,48,72,96])for(const el of document.elementsFromPoint(innerWidth/2,y)){
    let n=el;while(n&&n!==document.body&&getComputedStyle(n).position!=='fixed')n=n.parentElement;
    if(!n||n===document.body||n===document.documentElement)continue;
    const r=n.getBoundingClientRect();if(r.height<=120&&r.top<100)bottom=Math.max(bottom,r.bottom)}
  if(bottom)document.body.style.setProperty('--herotop',Math.round(bottom+8)+'px');else document.body.style.removeProperty('--herotop')}
setInterval(payTop,700);
new MutationObserver(()=>requestAnimationFrame(payTop)).observe(document.body,{attributes:true,attributeFilter:['class']});
