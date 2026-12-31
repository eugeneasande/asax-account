/* ASAX ACCOUNT — profile photo (Google Drive) + multi-account polish
   Load AFTER asax-accounts.js:  <script src="/asax-profile.js"></script>
   Adds: profile photo upload/remove, photos + per-account colours in the chooser and menu, auto sign-out when idle. */
(function(){
const L=()=>{try{return JSON.parse(lsGet('asax_accounts')||'[]')||[]}catch(e){return[]}};
const COL=['#5b8def','#e0607e','#f2a33a','#3fbf8f','#9b6bdf','#2fb5c9','#d9694a','#7a8794'];
const colMap=()=>{try{return JSON.parse(lsGet('asax_acol')||'{}')||{}}catch(e){return{}}};
const colOf=u=>colMap()[u]||COL[[...String(u)].reduce((s,c)=>s+c.charCodeAt(0),0)%COL.length];
const phGet=u=>{try{return JSON.parse(lsGet('asax_ph_'+u)||'null')}catch(e){return null}};
const phUrl=u=>{const p=phGet(u);return(p&&p.d)||''};
const nm=a=>a.name||a.email;
function av(uid,name,cls,st){const u=phUrl(uid);return `<div class="avatar ${cls||''}" data-ph="${esc(uid)}" style="${u?`background:url('${u}') center/cover;color:transparent;`:`background:${colOf(uid)};color:#fff;`}${st||''}">${esc(ini(name))}</div>`}
ACT.photo_updated=['Profile photo changed'];

/* ── photo on the signed-in user's own avatars everywhere in the app ── */
function paint(){if(!ME||!ME.uid)return;const u=phUrl(ME.uid),custom=colMap()[ME.uid],init=ini(ME.name),sig=(u?u.length:'n')+'|'+(custom||'');
  document.querySelectorAll('.avatar:not([data-ph])').forEach(el=>{if(el.textContent.trim()!==init)return;if(el.dataset.pp===sig&&(el.style.background||el.style.backgroundImage))return;el.dataset.pp=sig;
    if(u){el.style.background="url('"+u+"') center/cover";el.style.color='transparent'}else if(custom){el.style.background=custom;el.style.color='#fff'}})}
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
let busyPh=0;
function phSync(){if(!ME||!ME.uid)return;const c=phGet(ME.uid);if(!ME.ph){if(c){lsSet('asax_ph_'+ME.uid,null);paint()}return}
  if((c&&c.v===ME.ph)||busyPh)return;busyPh=1;api('photoGet').then(r=>{if(r&&r.data)lsSet('asax_ph_'+ME.uid,JSON.stringify({v:r.ph,d:r.data}));paint()}).catch(()=>{}).then(()=>{busyPh=0})}
const _sm=setMe;setMe=function(d){_sm(d);setTimeout(phSync,0)};
if(ME)phSync();

/* ── upload / remove ── */
function toJpeg(f){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,512,512);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.82).split(',')[1])};im.onerror=()=>rej({message:'That file is not an image.'});im.src=u})}
window.pickPhoto=function(){const i=document.createElement('input');i.type='file';i.accept='image/*';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>1.7*1024*1024)return bad('Photo is too large','Choose a photo up to 1.7 MB (yours is '+(f.size/1048576).toFixed(1)+' MB)');try{island('load','Uploading photo…');const d=await toJpeg(f),r=await api('photoSet',{data:d});
    lsSet('asax_ph_'+ME.uid,JSON.stringify({v:r.ph,d:'data:image/jpeg;base64,'+d}));patchSec('me',x=>Object.assign({},x,{user:Object.assign({},x.user,{ph:r.ph})}));amClose();paint();ok('Photo updated','Saved privately to your ASAX Drive folder')}catch(e){bad(e.message||'Could not use that photo')}};i.click()};
window.rmPhoto=async function(){try{await api('photoDel');lsSet('asax_ph_'+ME.uid,null);patchSec('me',x=>Object.assign({},x,{user:Object.assign({},x.user,{ph:''})}));amClose();document.querySelectorAll('.avatar').forEach(e=>{delete e.dataset.pp;if(!e.dataset.ph){e.style.background='';e.style.color=''}});paint();ok('Photo removed')}catch(e){bad(e.message)}};
window.setCol=function(c){const m=colMap();m[ME.uid]=c;lsSet('asax_acol',JSON.stringify(m));amClose();paint();toggleAm()};

/* ── chooser with photos + colours ── */
const PLUS='<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
window.chooser=function(){
  const rows=L().sort((a,b)=>(b.token===TOKEN)-(a.token===TOKEN)).map(a=>`<div class="item am-row" onclick="pickAcct('${esc(a.uid)}')" style="cursor:pointer">${av(a.uid,nm(a),'','')}<div class="meta"><b>${esc(nm(a))}</b><span>${esc(a.email)}${a.token===TOKEN?' · <span style="color:var(--ok)">Signed in</span>':a.out?' · <span class="warn">Signed out</span>':''}</span></div><button class="link" onclick="event.stopPropagation();rmAcct('${esc(a.uid)}')">Remove</button></div>`).join('');
  show(`<div class="auth">${banner()}<div class="card"><h1 style="font-size:32px">Choose an account</h1><p class="sub">${SVC?'to continue to '+esc(SVC.name):'to continue to ASAX ACCOUNT'}</p><div style="margin-top:20px">${rows}<div class="item" onclick="addAcct()" style="cursor:pointer"><div class="ic">${PLUS}</div><div class="meta"><b>Use another account</b><span>Sign in with a different ASAX ACCOUNT</span></div></div></div></div></div>`)};

/* ── avatar menu: photo, colour, idle sign-out ── */
const IDLE=[0,1,24,168,720],idleTxt=h=>!h?'Off':h<24?h+' hour':h<168?(h/24)+' day':(h/24)+' days';
const st=document.createElement('style');st.textContent=`#am .am-cam{position:relative;width:64px;margin:0 auto;cursor:pointer}#am .am-cam .avatar{margin:0 auto 10px!important}#am .am-bd{position:absolute;right:-4px;bottom:6px;width:24px;height:24px;border-radius:50%;background:var(--text);color:var(--void);display:grid;place-items:center;border:2px solid var(--surface)}#am .am-bd svg{width:12px;height:12px}
#am .am-sw{display:flex;gap:8px;justify-content:center;margin-top:12px}#am .am-sw i{width:18px;height:18px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:transform .15s}#am .am-sw i:hover{transform:scale(1.18)}#am .am-sw i.on{border-color:var(--text)}`;document.head.appendChild(st);
const OUT='<svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>';
window.toggleAm=function(e){if(e)e.stopPropagation();if(document.getElementById('am'))return amClose();if(!ME)return;
  const others=L().filter(a=>a.token!==TOKEN),el=document.createElement('div'),cur=colOf(ME.uid),idle=+lsGet('asax_idle')||0;el.id='am';
  el.innerHTML=`<div class="am-c"><div class="am-cam" onclick="pickPhoto()" title="Change photo">${av(ME.uid,ME.name,'lg','width:64px;height:64px;font-size:22px;')}<span class="am-bd"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z"/></svg></span></div><b>${esc(ME.name)}</b><span>${esc(ME.email)}</span><br>${phUrl(ME.uid)?'<button class="link" style="font-size:12.5px" onclick="rmPhoto()">Remove photo</button><br>':''}<button class="btn ghost mini" style="margin-top:10px" onclick="amClose();go('personal')">Manage your account</button><div class="am-sw">${COL.map(c=>`<i style="background:${c}" class="${c===cur?'on':''}" onclick="setCol('${c}')"></i>`).join('')}</div></div>`
   +others.map(a=>`<div class="am-i" onclick="amClose();pickAcct('${esc(a.uid)}')">${av(a.uid,nm(a),'','')}<div><b style="font-weight:550">${esc(nm(a))}</b><small>${esc(a.email)}${a.out?' · Signed out':''}</small></div></div>`).join('')
   +`<div class="am-i" onclick="addAcct()"><div class="ic">${PLUS}</div><div>Add another account</div></div>`
   +`<div class="am-i" onclick="cycIdle()"><div class="ic"><svg viewBox="0 0 24 24" style="width:16px;height:16px"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg></div><div>Auto sign-out when idle<small>${idleTxt(idle)} · tap to change</small></div></div><hr>`
   +`<div class="am-i" onclick="amClose();signOut()"><div class="ic">${OUT}</div><div>Sign out</div></div>`
   +(others.length?`<div class="am-i" onclick="signOutAll()"><div class="ic">${OUT}</div><div>Sign out of all accounts</div></div>`:'');
  document.body.appendChild(el);const b=$('#hdrAv').getBoundingClientRect(),w=Math.min(320,innerWidth-16);
  el.style.width=w+'px';el.style.left=Math.min(innerWidth-w-8,Math.max(8,b.right-w))+'px';el.style.top=(b.bottom+10)+'px';el.style.maxHeight=Math.max(240,innerHeight-b.bottom-24)+'px'};
$('#hdrAv').onclick=toggleAm;
window.cycIdle=function(){const n=IDLE[(IDLE.indexOf(+lsGet('asax_idle')||0)+1)%IDLE.length];lsSet('asax_idle',String(n));lsSet('asax_last',String(Date.now()));amClose();toggleAm();ok('Auto sign-out',n?'After '+idleTxt(n)+' without use on this device':'Off')};

/* ── idle sign-out (this browser only) ── */
function idleCheck(){const h=+lsGet('asax_idle')||0,last=+lsGet('asax_last')||Date.now();if(h&&TOKEN&&Date.now()-last>h*3600000){lsSet('asax_last',String(Date.now()));signOutAll()}}
let lt=0;const touch=()=>{const n=Date.now();if(n-lt>30000){lt=n;lsSet('asax_last',String(n))}};
idleCheck();['pointerdown','keydown','touchstart'].forEach(k=>addEventListener(k,touch,{passive:true}));
setInterval(idleCheck,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)idleCheck()});touch();
paint();
})();
