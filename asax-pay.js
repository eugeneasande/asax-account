/* ASAX PAY for ASAX ACCOUNT. Load this BEFORE the page's main script.
   Uses from the page: api, ST, ME, esc, ago, full, device, sleep, head, ICONS, island, ok, bad, copy, need, patchSec, hsh, HS, lsGet, lsSet, repaint, curView. */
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
  FIN.busy=1;FIN.t0=Date.now();const pin=FIN.pin,gen=PGEN,first=!FIN.data;if(first)fsBegin();try{repaint()}catch(e){}
  try{const call=()=>{fsStage(2);return finPost({action:'payLite',token:FIN.token,pin})};let r;
    try{if(!FIN.token)await finLogin();r=await call()}
    catch(e){if(FIN.token&&(e.code==='AUTH'||/session|sign in|expired/i.test(e.message||''))){FIN.token=null;await finLogin();r=await call()}else throw e}
    if(first&&FIN.pin===pin){fsStage(3);await sleep(750)}
    if(gen!==PGEN||FIN.pin!==pin)return; /* locked or signed out while waiting */
    const k=r.kian||{};FIN.data={bal:k.bal||0,tx:k.tx||[]};FIN.at=Date.now();FIN.err='';FIN.unl=false}
  catch(e){const m=String(e.message||'');if(e&&(e.code==='PIN'||e.code==='LOCK')){FIN.pin=null;FIN.data=null;FIN.err='';FIN.perr=m;if(!silent)bad(e.code==='LOCK'?'ASAX Pay locked':'Wrong PIN',m)}else if(/ASAX_UNLINKED/.test(m)){FIN.unl=true;FIN.err=m.split('::')[2]||'Link your ASAX ACCOUNT inside ASAX FINANCE first.'}else{FIN.unl=false;FIN.err=(m||'Something went wrong.')+(e&&e.code&&e.code!=='NET'?' ['+e.code+']':'')}if(!silent&&FIN.err)bad(FIN.unl?'Link ASAX FINANCE first':'ASAX FINANCE',FIN.err)}
  finally{FIN.busy=0;fsEnd();try{repaint()}catch(e){}}}
async function finRefresh(){if(FIN.err||!FIN.data){FIN.token=null;try{sessionStorage.removeItem('asax_fin')}catch(e){}}PS.home=null;FIN.err='';FIN.busy=0;await finLoad(true);if(!FIN.err)ok('ASAX Pay updated')}
async function finUnlock(){const el=$('#fpin'),v=el?el.value.trim():'';if(!/^\d{4,8}$/.test(v))return bad('Enter your ASAX PAY PIN','4 to 8 digits');
  FIN.pin=v;FIN.perr='';await finLoad(true);const e2=$('#fpin');if(e2)e2.value='';if(FIN.data)ok('ASAX Pay unlocked','Balance and transactions are visible')}
function finLock(quiet){payClose();payEnd();FIN.pin=null;FIN.data=null;FIN.err='';FIN.perr='';FIN.unl=false;if(!quiet)island('info','ASAX Pay locked','Enter your PIN to view it again');repaint()}
function lockCard(){const b=FIN.busy;return `<div class="card wal" data-k="pay" style="padding:30px 24px"><div style="max-width:340px;margin:0 auto;text-align:center"><div class="tile" style="margin:0 auto 16px">${PL}</div><h2>ASAX PAY is locked</h2><p class="sub" style="font-size:14px">Enter your ASAX PAY PIN to see your balance and transactions.</p>
  <label style="text-align:left">PIN</label><input id="fpin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" style="text-align:center;font:500 22px var(--mono);letter-spacing:.3em" onkeydown="if(event.key==='Enter')finUnlock()">
  ${FIN.perr?`<div style="color:var(--danger);font-size:13px;margin-top:10px">${esc(FIN.perr)}</div>`:''}<button class="btn primary block" onclick="finUnlock()" ${b?'disabled':''}>${b?'Unlocking…':'Unlock'}</button></div></div>`}
/* ═════════════════════════════ SYNC SCREEN ═════════════════════════════
   Shown while ASAX Pay is fetched. The card is marked data-keep so page repaints don't
   restart the animation; fsPaint() updates it in place. Steps follow the real requests. */
const FS_STEPS=['Secure ticket','ASAX FINANCE','Wallet & history','Ready'];
const FS_HEAD=['Requesting a secure ticket','Connecting to ASAX FINANCE','Fetching your wallet','Synced'];
const FS_TIPS=['Your PIN is checked by ASAX FINANCE before anything is shown.','Sending money to another ASAX PAY account is free.','Share your Pay ID to get paid. Find it under Receive money.','ASAX Pay locks itself when you leave this tab.','Check the recipient’s name before you enter your PIN.','Paying a business? Use its 7-digit till number.'];
let FS={n:0,t0:0,at:0,p:0,score:0,timer:0};
function fsBegin(){clearInterval(FS.timer);FS={n:0,t0:Date.now(),at:Date.now(),p:4,score:0,timer:setInterval(fsPaint,120)}}
function fsStage(n){FS.n=n;FS.at=Date.now();fsPaint()}
function fsEnd(){clearInterval(FS.timer);FS.timer=0}
function fsHex(){let r='';for(let i=0;i<24;i++)r+='0123456789abcdef'[Math.random()*16|0];return r}
/* progress creeps toward the end of the current step and only completes when the data is really here */
function fsPaint(){const el=document.getElementById('fsync');if(!el)return;const done=FS.n>=3,cap=[30,62,95,100][FS.n],floor=[4,32,64,100][FS.n],sec=(Date.now()-FS.t0)/1000;
  FS.p=done?100:Math.max(floor,FS.p+(cap-FS.p)*.025);
  const q=s=>el.querySelector(s),set=(s,v)=>{const e=q(s);if(e&&e.textContent!==v)e.textContent=v};
  el.classList.toggle('done',done);el.style.setProperty('--p',FS.p.toFixed(1));
  set('.fs-pct',Math.floor(FS.p)+'%');set('.fs-title',FS_HEAD[FS.n]);set('.fs-time',sec.toFixed(1)+'s');
  set('.fs-hex',done?'channel closed · data received':'sync · '+fsHex());
  set('.fs-tip',!done&&sec>9?'Taking longer than usual. Still waiting for ASAX FINANCE…':FS_TIPS[Math.floor(sec/3.6)%FS_TIPS.length]);
  set('.fs-score',FS.score?'Sparks caught · '+FS.score:'Tap the sparks while you wait');
  el.querySelectorAll('.fs-steps div').forEach((x,i)=>{x.classList.toggle('done',i<FS.n||done);x.classList.toggle('on',i===FS.n&&!done)})}
function fsCatch(b,ev){if(ev)ev.preventDefault();if(b.classList.contains('pop'))return;FS.score++;b.classList.add('pop');try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}setTimeout(()=>b.classList.remove('pop'),700);fsPaint()}
function fsCard(){if(!FS.timer)fsBegin();setTimeout(fsPaint,0);
  const sparks=[[0,94,7,-.4],[1,94,7,-2.1],[2,116,11,-6.3],[3,116,11,-9.8]].map(x=>`<span class="fs-orbit${x[0]%2?' rev':''}" style="--r:${x[1]}px;--d:${x[2]}s;--o:${x[3]}s"><button type="button" class="fs-spark" aria-label="Catch spark" onpointerdown="fsCatch(this,event)" onclick="fsCatch(this)"><i></i></button></span>`).join('');
  return `<div class="card wal fsync" id="fsync" data-k="paysync" data-keep="1" style="--p:4">
  <div class="fs-top"><span class="mono">ASAX PAY · SYNC</span><span class="mono fs-time">0.0s</span></div>
  <div class="fs-stage"><svg class="fs-ring" viewBox="0 0 200 200" aria-hidden="true"><circle class="a" cx="100" cy="100" r="92"/><circle class="b" cx="100" cy="100" r="78"/><circle class="t" cx="100" cy="100" r="62"/><circle class="v" cx="100" cy="100" r="62" pathLength="100"/></svg>
    <div class="fs-core">${PL}<svg class="fs-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>${sparks}</div>
  <div class="fs-pct mono">4%</div><h2 class="fs-title" role="status">${FS_HEAD[0]}</h2><div class="fs-hex mono"></div>
  <div class="fs-link"><span class="mono">ACCOUNT</span><div class="fs-wire"><i></i><i></i><i></i></div><span class="mono">FINANCE</span></div>
  <div class="fs-steps">${FS_STEPS.map(x=>`<div><i></i><span>${x}</span></div>`).join('')}</div>
  <p class="fs-tip"></p><div class="fs-score mono"></div></div>`}
function finEye(){FHIDE=!FHIDE;lsSet('asax_pay_hide',FHIDE?'1':'0');repaint()}
async function setPay(on){lsSet('asax_pay',on?'1':'0');if(!ST.prefs){ST.prefs={pay:on?1:0};HS.prefs=hsh(ST.prefs)}patchSec('prefs',()=>({pay:on?1:0}));
  try{await api('prefSet',{key:'pay',val:on?1:0})}catch(e){}
  if(on){ok('ASAX Pay enabled','Showing in your Finance menu');if(curView()==='finance')finLoad(true)}else island('info','ASAX Pay disabled','Hidden until you turn it back on')}
function RFinance(){const H=head('Finance','Your ASAX FINANCE services, right inside your ASAX ACCOUNT.');if(!ST.me)return H+'<div class="card"><div class="skel"></div></div>';
  const s=finSys();if(!s)return H+'<div class="card"><div class="empty">ASAX FINANCE isn\'t connected yet.<br>Choose <b style="color:var(--text)">Sign in with ASAX ACCOUNT</b> in ASAX FINANCE and this menu will unlock.</div></div>';
  return H+`<div class="card" data-k="fsrc" style="padding:18px 22px;margin-bottom:14px"><div class="item" style="border:0;padding:0"><div class="ic" style="font-weight:700">F</div><div class="meta"><b>ASAX FINANCE</b><span>${esc(s.description||'Payments, ledgers and staff operations')} · last used ${ago(s.lastAt)} · ${s.count} sign-in${s.count>1?'s':''}</span></div><span class="chip ok">● CONNECTED</span></div></div>`+payCard()}
function payCard(){
  if(!payOn())return `<div class="card" data-k="pay"><div class="item" style="border:0;padding:0"><div class="ic">${PL}</div><div class="meta"><b>ASAX PAY is off</b><span>Your wallet and transactions are hidden. Turn it back on any time.</span></div><button class="btn primary mini" onclick="setPay(true)">Enable ASAX Pay</button></div></div>`;
  const d=FIN.data;
  if(!d&&!FIN.pin)return lockCard();
  if(!d&&FIN.err&&!FIN.busy)return `<div class="card" data-k="pay"><div class="item" style="border:0;padding:0"><div class="ic">${ICONS.shield}</div><div class="meta"><b>${FIN.unl?'Link your staff account first':/LOCKDOWN/.test(FIN.err)?'Account under security lockdown':'Couldn\'t load ASAX Pay'}</b><span>${esc(FIN.err)}</span></div><button class="btn primary mini" onclick="finRefresh()" ${FIN.busy?'disabled':''}>${FIN.busy?'Retrying…':FIN.unl?'Check again':'Retry'}</button></div></div>`;
  if(!d)return fsCard();
  const H=v=>FHIDE?'••••••':v,now=Date.now(),m30=d.tx.filter(t=>txSt(t)==='done'&&now-t.d<2592e6),tin=m30.filter(txIn).reduce((a,t)=>a+(+t.amt||0),0),tout=m30.filter(t=>!txIn(t)).reduce((a,t)=>a+(+t.amt||0),0);
  const L=d.tx.filter(t=>FTAB==='all'||(FTAB==='in'?txIn(t):!txIn(t))).slice(0,60);
  const rows=L.length?L.map((t,i)=>{const st=txSt(t),inn=txIn(t);return `<div class="item" data-k="t${i}${esc(t.ref)}"><div class="ic" style="color:${st==='failed'?'var(--danger)':inn?'var(--ok)':'var(--text-2)'}">${t.m==='mpesa'||t.m==='mpesa_b2c'?MPI:inn?IIN:IOUT}</div><div class="meta"><b>${esc(txTitle(t))}</b><span>${esc(t.ref)} · ${full(t.d)}</span></div><div class="amt" style="color:${st==='failed'?'var(--text-3)':inn?'var(--ok)':'var(--text)'};${st==='failed'?'text-decoration:line-through':''}">${H((inn?'+':'−')+mny(t.amt,t.cur))}<small style="color:${st==='failed'?'var(--danger)':st==='pending'?'#ffd98a':'var(--text-3)'}">${st==='failed'?'FAILED':st==='pending'?'PENDING':'COMPLETED'}</small></div></div>`}).join(''):'<div class="empty">No transactions here yet</div>';
  return `<div class="card wal" data-k="pay" style="padding:28px">${FIN.busy?'<div class="fs-bar" data-k="fsbar"><i></i></div>':''}<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div style="display:flex;align-items:center;gap:12px"><div class="ic" style="width:42px;height:42px;border-radius:13px;border:1px solid var(--rim);display:grid;place-items:center">${PL}</div><div><span class="mono">ASAX PAY · KIAN ACCOUNT</span><div style="color:var(--text-3);font-size:12.5px;margin-top:2px">Connected from ASAX FINANCE · updated ${ago(FIN.at)}</div></div></div>
    <div style="display:flex;gap:8px"><button class="btn ghost mini" onclick="finEye()">${FHIDE?'Show':'Hide'}</button><button class="btn ghost mini" onclick="finLock()">Lock</button><button class="btn ghost mini" onclick="finRefresh()" ${FIN.busy?'disabled':''}>${FIN.busy?'Updating…':'Refresh'}</button></div></div>
    <div class="stat" style="font-size:44px;margin-top:24px">${H(mny(d.bal))}</div><div style="color:var(--text-2)">Available balance</div>
    ${payActions()}
    <div style="display:flex;gap:34px;flex-wrap:wrap;margin-top:22px"><div><span class="mono">In · 30 days</span><div style="font-size:18px;font-weight:600;margin-top:4px;color:var(--ok)">${H('+'+mny(tin))}</div></div><div><span class="mono">Out · 30 days</span><div style="font-size:18px;font-weight:600;margin-top:4px">${H('−'+mny(tout))}</div></div><div><span class="mono">Transactions</span><div style="font-size:18px;font-weight:600;margin-top:4px">${d.tx.length}</div></div></div>
    <div style="margin-top:22px"><a class="btn ghost mini" style="text-decoration:none" href="${FIN_HOME}/" target="_blank" rel="noopener">Open ASAX FINANCE ${ICONS.arrow.replace('<svg','<svg style="width:14px;height:14px"')}</a></div></div>
  <div class="card" data-k="ptx" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h3>Transactions</h3><div class="tabs" style="margin:0">${[['all','All'],['in','Money in'],['out','Money out']].map(x=>`<button class="${FTAB===x[0]?'on':''}" onclick="FTAB='${x[0]}';repaint()">${x[1]}</button>`).join('')}</div></div><div style="margin-top:14px">${rows}</div></div>`}

/* ═════════════════════════════ PAYMENTS ═════════════════════════════
   Uses the ASAX PAY app session (payAsaxLogin). That session can only use ASAX PAY,
   and ASAX FINANCE checks the PIN on the server for every payment. The PIN is never stored. */
let PS={token:null,home:null},PX=null,PGEN=0,PPOLL=0;
const PK_TITLE={send:'Send money',till:'Pay a till',mpesa:'Send to M-Pesa',topup:'Top up',receive:'Receive money'};
/* M-PESA logo. Falls back to a phone icon if it can't load. */
const MPESA_LOGO='https://upload.wikimedia.org/wikipedia/commons/1/15/M-PESA_LOGO-01.svg';
const PHONE_IC='<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="3"/><path d="M11 18.5h2"/></svg>';
const MPI=`<img class="mp-logo" src="${MPESA_LOGO}" alt="M-PESA" onerror="this.outerHTML=PHONE_IC">`;
const PI={send:'<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',till:'<svg viewBox="0 0 24 24"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/></svg>',
  mpesa:MPI,topup:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',receive:'<svg viewBox="0 0 24 24"><path d="M12 4v12M6 11l6 6 6-6M5 21h14"/></svg>'};
const kes=n=>mny(n,'KES');
const payRef=k=>({send:'ACS',till:'ACT',mpesa:'ACM'}[k]||'AC')+Date.now().toString(36).toUpperCase()+Array.from(crypto.getRandomValues(new Uint8Array(3))).map(b=>(b%36).toString(36)).join('').toUpperCase();
const phoneOk=v=>/^(?:\+?254|0)?[17]\d{8}$/.test(String(v).replace(/[\s-]/g,''));
const fmtPayId=v=>String(v||'').replace(/^(\d{4})(\d{4})$/,'$1 $2');

/* saved recipients: per account, this browser only */
const rcKey=()=>'asax_pay_to_'+(ME?ME.uid:'');
function rcList(){try{return JSON.parse(localStorage.getItem(rcKey())||'[]')}catch(e){return []}}
function rcSave(r){try{localStorage.setItem(rcKey(),JSON.stringify([r].concat(rcList().filter(x=>x.k!==r.k||x.v!==r.v)).slice(0,8)))}catch(e){}}

/* session */
async function paySignIn(){const g=PGEN,t=await api('issueTicket',{service:'finance',returnUrl:FIN_HOME+'/'});const r=await finPost({action:'payAsaxLogin',ticket:t.ticket});
  if(g!==PGEN)throw{code:'GONE',message:'Signed out.'};
  if(!r.user||!r.user.staff)throw{code:'UNLINKED',message:'Link your ASAX ACCOUNT inside ASAX FINANCE first.'};
  PS.token=r.token;PS.home=null}
/* retries once only on AUTH, which the server raises before doing anything */
async function payCall(action,data){if(!PS.token)await paySignIn();const go1=()=>finPost(Object.assign({action,token:PS.token},data||{}));
  try{return await go1()}catch(e){if(e.code!=='AUTH')throw e;PS.token=null;await paySignIn();return go1()}}
async function payHomeLoad(){const r=await payCall('payHome');PS.home=r;payApply(r.kian);return r}
function payApply(k){if(!k||!FIN.pin)return;FIN.data={bal:k.bal||0,tx:k.tx||[]};FIN.at=Date.now();try{repaint()}catch(e){}}
function payEnd(){const t=PS.token;PS={token:null,home:null};if(t&&!PPOLL)finPost({action:'logout',token:t}).catch(()=>{})}
function payClose(){PX=null;const m=document.getElementById('paym');if(m)m.remove()}
function finReset(){PGEN++;fsEnd();payClose();payEnd();FIN.pin=null;FIN.perr='';FIN.token=null;FIN.data=null;FIN.err='';FIN.unl=false;try{sessionStorage.removeItem('asax_fin')}catch(e){}}

/* sheet */
function paySheet(body){let m=document.getElementById('paym');if(!m){m=document.createElement('div');m.id='paym';m.className='modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML='<div class="card"></div>';document.body.appendChild(m)}
  m.firstChild.innerHTML=`<div class="pay-h"><div><span class="mono">ASAX PAY</span><h2>${PK_TITLE[PX.kind]}</h2></div>${PX.step==='busy'?'':'<button class="link" onclick="payClose()">Close</button>'}</div>${body}`;
  const f=m.querySelector('[data-focus]');if(f)f.focus()}
const payErr=()=>PX.err?`<div class="pay-err" role="alert">${esc(PX.err)}</div>`:'';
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
  const lab={send:['Pay ID, ASAX email or staff code','4821 7305 or name@example.com','text'],till:['Till number','7 digits','numeric'],mpesa:['Safaricom number','0712 345 678','tel'],topup:['M-Pesa number to charge','0712 345 678','tel']}[k];
  const rc=rcList().filter(r=>r.k===k);
  const hint={send:'Free between ASAX PAY accounts.',till:'No charge to you. The business pays the till fee.',mpesa:(c.b2cFee!=null?c.b2cFee+'% M-Pesa fee applies. ':'')+'Whole shillings, KES 10 or more.',topup:'You’ll get an M-Pesa prompt on that phone. Enter your M-Pesa PIN there.'}[k];
  paySheet(`${k==='mpesa'||k==='topup'?'<div class="mp-band">'+MPI+'</div>':''}<div class="pay-bal"><span class="mono">Available</span><b>${esc(FHIDE?'••••••':kes(FIN.data?FIN.data.bal:0))}</b></div>
  <form onsubmit="payReview(event)">${rc.length?`<div class="tabs">${rc.map((r,i)=>`<button type="button" onclick="payPick(${i})">${esc(r.name)}</button>`).join('')}</div>`:''}
  <label for="pyTo">${lab[0]}</label><input id="pyTo" inputmode="${lab[2]}" placeholder="${lab[1]}" autocomplete="off" value="${esc(x.to)}" ${x.to?'':'data-focus'}>
  <label for="pyAmt">Amount (KES)</label><input id="pyAmt" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(x.amt)}" ${x.to?'data-focus':''}>
  ${k==='send'||k==='till'?`<label for="pyNote">Note (optional)</label><input id="pyNote" maxlength="80" value="${esc(x.note)}">`:''}
  <p class="sub pay-hint">${esc(hint)}</p>${payErr()}<button class="btn primary block">${k==='topup'?'Send M-Pesa prompt':'Continue'}</button></form>`)}
function payPick(i){const r=rcList().filter(r=>r.k===PX.kind)[i];if(!r)return;payRead();PX.to=r.v;PX.err='';payForm()}
function payRead(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};PX.to=g('pyTo');PX.amt=g('pyAmt').replace(/,/g,'');PX.note=g('pyNote')}

async function payReview(ev){ev.preventDefault();const x=PX;if(!x||x.step!=='form')return;payRead();x.err='';
  const k=x.kind,c=PS.home.cfg||{},a=Number(x.amt),whole=k==='mpesa'||k==='topup',min=k==='mpesa'?10:(c.min||1),max=c.max||250000;
  const fee=k==='mpesa'?Math.round(a*(c.b2cFee||0))/100:0,fail=m=>{x.err=m;payForm()};
  if(!x.to)return fail('Enter who you’re paying.');
  if(whole&&!phoneOk(x.to))return fail('Enter a valid Safaricom number, e.g. 0712 345 678.');
  if(k==='till'&&!/^\d{7}$/.test(x.to.replace(/[\s-]/g,'')))return fail('A till number has 7 digits.');
  if(!/^\d+(\.\d{1,2})?$/.test(x.amt)||!(a>=min)||a>max)return fail('Enter an amount from '+kes(min)+' to '+kes(max)+'.');
  if(whole&&!Number.isInteger(a))return fail('M-Pesa only takes whole shillings.');
  if(k!=='topup'&&FIN.data&&a+fee>FIN.data.bal)return fail('Not enough balance'+(fee?' for the amount plus the '+kes(fee)+' fee':'')+'.');
  x.a=a;x.fee=fee;if(k==='topup')return payTopUp();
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
  try{const r=await payCall(act,d);if(g!==PGEN)return;payApply(r.kian);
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
  if(good){payApply(res.kian);ok(title,text)}else if(res)bad(title,text);else island('info',title,text);
  if(PX===x){x.step='done';paySheet(`<h3>${title}</h3><p class="sub">${esc(text)}</p><button class="btn primary block" onclick="payClose()">Done</button>`)}}

function payActions(){return `<div class="pay-acts">${['send','till','mpesa','topup','receive'].map(k=>`<button onclick="payOpen('${k}')">${PI[k]}<span>${PK_TITLE[k]}</span></button>`).join('')}</div>`}

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&PX&&PX.step!=='busy'&&document.getElementById('paym'))payClose()});
document.addEventListener('visibilitychange',()=>{clearTimeout(FIN.ht);if(document.hidden&&(FIN.pin||FIN.data))FIN.ht=setTimeout(()=>finLock(true),60000)});

document.head.insertAdjacentHTML('beforeend',`<style id="asax-pay-css">
.pay-acts{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:24px}
.pay-acts button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 6px;border-radius:15px;border:1px solid var(--rim);background:rgba(127,127,140,.07);color:var(--text);cursor:pointer;font-size:12.5px;text-align:center;transition:.2s var(--ease)}
.pay-acts button:hover{border-color:var(--rim-hi);transform:translateY(-2px)}
.pay-acts svg,.pay-who svg,.pay-ok svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#paym .card{max-height:calc(100dvh - 32px);overflow:auto}
.pay-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}.pay-h h2{margin-top:4px}
.pay-bal{display:flex;justify-content:space-between;align-items:center;padding:12px 15px;border:1px solid var(--rim);border-radius:13px}
.pay-hint{font-size:13px;margin-top:12px}.pay-err{color:var(--danger);font-size:13.5px;margin-top:12px}
.pay-b{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}.pay-b .btn{flex:1}
.pay-wait{text-align:center;padding:26px 0}.pay-wait .spinr{margin:0 auto 16px}
.pay-who{display:flex;align-items:center;gap:14px;margin-bottom:8px}.pay-who .ic{width:42px;height:42px;border-radius:13px;border:1px solid var(--rim);display:grid;place-items:center;flex:none}.pay-who b{display:block}.pay-who span{font-size:13px;color:var(--text-3);overflow-wrap:anywhere}
#paym .stat{margin:16px 0 4px}.pay-pin{text-align:center;font:500 22px var(--mono)!important;letter-spacing:.3em}
.pay-id{font:600 34px var(--mono);letter-spacing:.08em;text-align:center;margin:20px 0 6px}
.pay-ok{width:58px;height:58px;margin:4px auto 14px;border-radius:50%;display:grid;place-items:center;color:var(--ok);border:1px solid var(--ok)}.pay-ok svg{width:28px;height:28px}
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
@media(max-width:600px){.pay-acts{grid-template-columns:repeat(3,1fr)}}
</style>`);
