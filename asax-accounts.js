/* ASAX ACCOUNT — multi-account (Google-style) module
   Load AFTER the main inline script:  <script src="/asax-accounts.js"></script>
   Keeps several signed-in accounts per browser, lets people choose / switch / add / remove them. */
(function(){
const AK='asax_accounts';
const L=()=>{try{return JSON.parse(lsGet(AK)||'[]')||[]}catch(e){return[]}};
const S=a=>lsSet(AK,JSON.stringify(a.slice(0,8)));
/* one token can only ever belong to one account */
function remember(u,tok){if(!u||!u.uid||!tok)return;
  const a=L().map(x=>x.uid!==u.uid&&x.token===tok?Object.assign({},x,{token:'',out:true}):x),
  i=a.findIndex(x=>x.uid===u.uid),o={uid:u.uid,email:u.email||'',name:u.name||'',first:u.firstName||'',token:tok,out:false};
  if(i<0)a.push(o);else a[i]=o;S(a)}
function forget(tok){if(tok)S(L().filter(x=>!x.token||x.token!==tok))}
function markOut(tok){if(!tok)return;S(L().map(x=>x.token===tok?Object.assign({},x,{out:true}):x))}
const nm=a=>a.name||a.email;

/* ── keep the list in sync with the existing code ── */
const _setMe=setMe;setMe=function(d){
  const e=L().find(x=>x.token===TOKEN);
  if(e&&d&&d.user&&e.uid!==d.user.uid)return; /* late data from another account: ignore */
  _setMe(d);if(TOKEN&&d&&d.user)remember(d.user,TOKEN)};
const _adopt=adopt;adopt=function(r,t,s){if(r&&r.token&&r.user)remember(r.user,r.token);_adopt(r,t,s)};
const _drop=dropSession;dropSession=function(){markOut(TOKEN);_drop()}; /* expired / invalid session → shown as "Signed out" */
if(TOKEN&&ME&&ME.uid)remember(ME,TOKEN); /* migrate an already signed-in user */

/* ── switching ── */
window.switchTo=function(uid){const a=L().find(x=>x.uid===uid);if(!a)return;
  if(a.out||!a.token){pending={view:'signin',email:a.email};return renderAuth('signin')}
  if(a.token===TOKEN){pending={};return route()}
  clearStore();TOKEN=a.token;lsSet(TK,TOKEN);ME=null;pending={};ok('Switched account',a.first||a.email);route()};
window.pickAcct=window.switchTo;
window.addAcct=function(){amClose();TOKEN=null;lsSet(TK,null);ME=null;clearStore();pending={view:'signin',add:1};route()};
window.rmAcct=async function(uid){const a=L().find(x=>x.uid===uid);if(!a)return;if(a.token===TOKEN)return signOut();
  if(!a.out&&a.token)fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'logout',token:a.token,did:DID})}).catch(()=>{});
  S(L().filter(x=>x.uid!==uid));L().length?chooser():renderAuth('signin')};
signOut=async function(){const t=TOKEN;try{await api('logout')}catch(e){}forget(t);dropSession();pending={};
  const nx=L().find(a=>!a.out&&a.token);if(nx){ok('Signed out','Switching to '+(nx.first||nx.email));return switchTo(nx.uid)}
  clearInterval(pulseT);pulseT=null;ok('Signed out','See you soon');route()};
window.signOutAll=async function(){amClose();island('load','Signing out…');
  await Promise.all(L().filter(x=>!x.out&&x.token).map(x=>fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'logout',token:x.token,did:DID})}).catch(()=>{})));
  S([]);dropSession();pending={};clearInterval(pulseT);pulseT=null;ok('Signed out of all accounts');route()};

/* ── "Choose an account" screen ── */
const PLUS='<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
window.chooser=function(){
  const rows=L().sort((a,b)=>(b.token===TOKEN)-(a.token===TOKEN)).map(a=>`<div class="item am-row" onclick="pickAcct('${esc(a.uid)}')" style="cursor:pointer"><div class="avatar">${esc(ini(nm(a)))}</div><div class="meta"><b>${esc(nm(a))}</b><span>${esc(a.email)}${a.token===TOKEN?' · <span style="color:var(--ok)">Signed in</span>':a.out?' · <span class="warn">Signed out</span>':''}</span></div><button class="link" onclick="event.stopPropagation();rmAcct('${esc(a.uid)}')">Remove</button></div>`).join('');
  show(`<div class="auth">${banner()}<div class="card"><h1 style="font-size:32px">Choose an account</h1><p class="sub">${SVC?'to continue to '+esc(SVC.name):'to continue to ASAX ACCOUNT'}</p><div style="margin-top:20px">${rows}<div class="item" onclick="addAcct()" style="cursor:pointer"><div class="ic">${PLUS}</div><div class="meta"><b>Use another account</b><span>Sign in with a different ASAX ACCOUNT</span></div></div></div></div></div>`)};

/* ── route: show the chooser when nobody is signed in but accounts are remembered ── */
const _route=route;
route=async function(){
  const h=location.hash.slice(1),v=(h||'home').split('?')[0];
  if(!TOKEN&&!pending.view&&L().length&&!/^approve=/.test(h)&&v!=='developers'&&!(LOGOUT&&SERVICE&&RETURN)&&!(SERVICE&&PROMPT==='none'&&RETURN)){
    if(SERVICE&&!SVC){try{SVC=await api('serviceInfo',{service:SERVICE,returnUrl:RETURN||''},false)}catch(e){SVC={id:SERVICE,name:'ASAX system',description:'',bad:true}}}
    if(!(SVC&&(SVC.bad||(RETURN&&SVC.allowed===false)))){
      ['#nav','#bell','#so'].forEach(x=>$(x).classList.add('hide'));$('#hdrAv').classList.add('hide');$('#hdrChip').classList.remove('hide');$('#devLink').classList.remove('hide');
      return chooser()}}
  return _route()};
removeEventListener('hashchange',_route);addEventListener('hashchange',route);

/* ── sign-in screen: link back to the list; consent screen: "Switch account" ── */
const _ra=renderAuth;renderAuth=function(v){_ra(v);if(v==='signin'&&L().length){const f=document.querySelector('.auth .foot');if(f)f.insertAdjacentHTML('afterend','<div class="center mt"><button type="button" class="link" onclick="pending={};route()">Back to account list</button></div>')}};
const _rc=renderConsent;renderConsent=function(){_rc();const b=document.querySelector('.consent .btn.ghost');if(b){b.textContent='Switch account';b.onclick=()=>{cancelAuto();chooser()}}};

/* ── avatar menu (top right) ── */
const st=document.createElement('style');st.textContent=`#am{position:fixed;z-index:700;padding:10px;border-radius:24px;border:1px solid var(--rim-hi);background:var(--surface);background:color-mix(in srgb,var(--surface) 88%,transparent);-webkit-backdrop-filter:blur(28px) saturate(1.6);backdrop-filter:blur(28px) saturate(1.6);box-shadow:0 30px 70px -20px rgba(0,0,0,.6);max-height:80vh;overflow:auto;animation:rise .25s var(--ease) both}
#am .am-c{text-align:center;padding:16px 10px 14px;border-bottom:1px solid var(--rim);margin-bottom:6px}#am .am-c b{display:block;font-weight:600}#am .am-c span{color:var(--text-3);font-size:13px;word-break:break-all}
#am .am-i{display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:14px;cursor:pointer;font-size:14px}#am .am-i:hover{background:rgba(128,128,128,.14)}#am .am-i .avatar{width:34px;height:34px;font-size:12px}#am .am-i .ic{width:34px;height:34px;border-radius:50%;border:1px solid var(--rim);display:grid;place-items:center}#am .am-i small{display:block;color:var(--text-3);font-size:12px}#am hr{border:0;border-top:1px solid var(--rim);margin:6px 0}`;document.head.appendChild(st);
window.amClose=function(){const m=document.getElementById('am');if(m)m.remove()};
window.toggleAm=function(e){if(e)e.stopPropagation();if(document.getElementById('am'))return amClose();if(!ME)return;
  const others=L().filter(a=>a.token!==TOKEN),el=document.createElement('div');el.id='am';
  el.innerHTML=`<div class="am-c"><div class="avatar lg" style="margin:0 auto 10px;width:64px;height:64px;font-size:22px">${esc(ini(ME.name))}</div><b>${esc(ME.name)}</b><span>${esc(ME.email)}</span><br><button class="btn ghost mini" style="margin-top:12px" onclick="amClose();go('personal')">Manage your account</button></div>`
   +others.map(a=>`<div class="am-i" onclick="amClose();pickAcct('${esc(a.uid)}')"><div class="avatar">${esc(ini(nm(a)))}</div><div><b style="font-weight:550">${esc(nm(a))}</b><small>${esc(a.email)}${a.out?' · Signed out':''}</small></div></div>`).join('')
   +`<div class="am-i" onclick="addAcct()"><div class="ic">${PLUS}</div><div>Add another account</div></div><hr><div class="am-i" onclick="amClose();signOut()"><div class="ic"><svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg></div><div>Sign out</div></div>`
   +(others.length?`<div class="am-i" onclick="signOutAll()"><div class="ic"><svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg></div><div>Sign out of all accounts</div></div>`:'');
  document.body.appendChild(el);const b=$('#hdrAv').getBoundingClientRect(),w=Math.min(320,innerWidth-16);
  el.style.width=w+'px';el.style.left=Math.min(innerWidth-w-8,Math.max(8,b.right-w))+'px';el.style.top=(b.bottom+10)+'px';el.style.maxHeight=Math.max(240,innerHeight-b.bottom-24)+'px'};
$('#hdrAv').onclick=toggleAm;
document.addEventListener('pointerdown',e=>{const m=document.getElementById('am');if(m&&!m.contains(e.target)&&!e.target.closest('#hdrAv'))m.remove()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')amClose()});
window.addEventListener('hashchange',amClose);

route(); /* re-render now that the module is active */
})();
