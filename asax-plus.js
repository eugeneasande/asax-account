/* ASAX PLUS: refresh fix, live activities, inbox, quick actions, search, privacy blur. Load after asax-dock.js */
(()=>{'use strict';
const $q=s=>document.querySelector(s),x=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const css=document.createElement('style');css.textContent=`
.axp-bar{display:flex;gap:6px;padding:8px 4px}.axp-bar button,#axp-fab{flex:1;padding:9px 6px;border-radius:14px;background:#17191e!important;color:#eceef2;border:0;font:600 12px var(--sans,system-ui);cursor:pointer}
#axp-fab{position:fixed;right:14px;bottom:86px;z-index:460;box-shadow:0 8px 24px #0008}body.axd #axp-fab{display:none}
#axp-live,#axp-sheet{position:fixed;left:50%;transform:translateX(-50%);z-index:470;width:min(360px,94vw);box-sizing:border-box;background:#000;color:#eceef2;border:1px solid #ffffff22;border-radius:24px;font:500 13px var(--sans,system-ui);box-shadow:0 20px 50px -12px #000c;animation:axp .45s cubic-bezier(.34,1.4,.5,1)}
#axp-live{top:54px;padding:12px 14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}#axp-live b{flex:1}#axp-live button,#axp-sheet .go{border:0;border-radius:99px;padding:8px 14px;color:#fff;background:#2563eb;cursor:pointer}
#axp-live .no{background:#dc2626}#axp-live .yes{background:#16a34a}#axp-live i{width:100%;height:4px;border-radius:4px;background:linear-gradient(90deg,#222 20%,#9be6b4,#222 80%) 0/200% 100%;animation:axf 1s linear infinite}
#axp-sheet{top:54px;padding:12px;max-height:72vh;overflow:auto}#axp-sheet input,#axp-sheet textarea,#axp-sheet select{width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border-radius:12px;border:1px solid #333;background:#111;color:#fff;font:inherit}
.axp-row{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #ffffff14;color:inherit;padding:10px 4px;cursor:pointer}.axp-row small{display:block;color:#8d93a1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
body.axp-blur .axp-s,body.axp-blur .axp-row small,body.axp-blur [class*=bal],body.axp-blur [class*=snip],body.axp-blur [class*=prev],body.axp-blur [class*=amt]{filter:blur(6px)!important;user-select:none}
@keyframes axp{from{opacity:0;transform:translateX(-50%) translateY(-14px) scale(.85)}}@keyframes axf{to{background-position:-200% 0}}
@media(prefers-reduced-motion:reduce){#axp-live,#axp-sheet,#axp-live i{animation:none}}`;css.textContent+=`.axp-bar{display:grid!important;grid-template-columns:repeat(4,1fr)}.axp-bar button{display:flex;flex-direction:column;align-items:center;gap:6px}.axp-x{display:flex;margin:0 0 8px auto;border:0;border-radius:99px;padding:6px;background:#23262d;color:#fff;cursor:pointer}#axp-fab{display:flex;align-items:center;justify-content:center;width:48px;height:48px;padding:0;border-radius:99px}body.axd #axp-fab{display:none}`;document.head.append(css);

/* index of whatever the apps have loaded; wiped when the account changes */
const IDX=new Map();let owner=null;
const mine=()=>{const t=typeof TOKEN!=='undefined'?TOKEN:null;if(t!==owner){IDX.clear();owner=t;close()}};
function walk(o,src,d=0){if(!o||typeof o!=='object'||d>4)return;
  if(Array.isArray(o))return o.slice(0,300).forEach(v=>walk(v,src,d+1));
  const t=o.subject||o.title||o.peer?.name||o.name||o.label||o.note;
  if(typeof t==='string'){let s=o.snippet||o.preview||o.last?.text||o.body||o.text||o.amount||o.email||o.from||'';
    s=typeof s==='object'?s.name||s.email||'':String(s).replace(/<[^>]*>/g,' ').slice(0,100);
    IDX.set(src+'|'+(o.id||o.peer?.uid||t+s),{src,t,s,uid:o.peer?.uid,unread:o.unread||o.read===false,at:+new Date(o.at||o.ts||o.date||o.updated||o.last?.at||0)||0})}
  for(const k in o)if(typeof o[k]==='object')walk(o[k],/mail/i.test(k)?'mail':/note/i.test(k)&&!/notif/i.test(k)?'notes':/tx|trans|pay|wallet/i.test(k)?'pay':/contact/i.test(k)?'contacts':src,d+1)}
const srcOf=a=>/^mail/.test(a)?'mail':/^note/.test(a)?'notes':/^echo/.test(a)?'echo':/pay|wallet|transfer|tx/i.test(a)?'pay':/contact/i.test(a)?'contacts':'activity';

/* live activities */
let live,ringing=false;
function show(html){if(!live){live=document.createElement('div');live.id='axp-live';document.body.append(live)}live.innerHTML=html}
function hide(){live?.remove();live=null}
const dock=a=>window.ASAX_DOCK?.activity(a);
if(typeof api==='function'){const real=api;api=async function(action,data={},...r){
  mine();
  const pay=/(pay|wallet|money|cash).*(send|transfer|out)|^(send|transfer)(Money|Pay)/i.test(action);
  const up=/^(echoSend|mailSend)$/.test(action)&&(data.data||data.files?.length);
  const label=pay?'Sending payment…':up?'Uploading…':action==='mailSend'?'Sending mail…':null;
  if(label&&!ringing){dock({text:label,progress:.6});show('<b>'+label+'</b><i></i>')}
  try{const res=await real.call(this,action,data,...r);mine();walk(res,srcOf(action));
    if(label&&!ringing){show('<b>'+(pay?'Payment sent':up?'Uploaded':'Sent')+'</b>');setTimeout(hide,1600);dock(null)}return res}
  catch(e){if(label&&!ringing){hide();dock(null)}throw e}}}
new MutationObserver(()=>{const c=$q('#ecall'),inc=!!c&&c.classList.contains('incoming');if(inc===ringing)return;ringing=inc;
  if(inc){const who=(c.querySelector('h2,h3,b')?.textContent||'Someone').trim();dock({text:'Incoming call'});
    show('<b>'+x(who)+'</b><button class="no">Decline</button><button class="yes">Answer</button>');
    live.querySelector('.no').onclick=()=>Echo.decline();live.querySelector('.yes').onclick=()=>Echo.accept()}
  else{hide();dock(null)}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});

/* sheets */
let sheet;
function close(){document.getElementById('axp-sheet')?.remove();sheet=null}
function open(html){close();window.ASAX_DOCK?.close();const w=document.createElement('div');w.id='axp-sheet';w.innerHTML='<button class="axp-x" aria-label="Close">'+svg('M6 6l12 12M18 6L6 18')+'</button><div></div>';sheet=w.lastChild;sheet.innerHTML=html;w.firstChild.onclick=close;document.body.append(w)}
const svg=d=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
addEventListener('pointerdown',e=>{if(sheet&&!e.target.closest('#axp-sheet,#axp-fab,.axp-bar'))close()});
const all=()=>{mine();if(typeof ST!=='undefined')walk(ST,'activity');return[...IDX.values()].sort((a,b)=>b.at-a.at)};
function list(el,items){el.innerHTML=items.slice(0,40).map((i,n)=>`<button class="axp-row" data-n="${n}"><b>${i.unread?'':''}${x(i.t)}</b><small>${x(i.src)} · <span class="axp-s">${x(i.s)}</span></small></button>`).join('')||'<small>Nothing here yet.</small>';
  el.onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;const i=items[b.dataset.n],v={pay:'pay',contacts:'mail'}[i.src]||i.src;close();go(RV[v]?v:'activity')}}
const pull=()=>Promise.allSettled(['noteList','echoInbox'].map(a=>api(a)));
function inbox(){open('<h3>Inbox</h3><div></div>');const d=sheet.lastChild,draw=()=>list(d,all().filter(i=>i.unread||['mail','echo','pay'].includes(i.src)));draw();pull().then(()=>sheet&&d.isConnected&&draw())}
function search(){open('<input placeholder="Search mail, notes, contacts, payments"><div></div>');const[i,d]=sheet.children;const draw=()=>{const k=i.value.toLowerCase();list(d,k?all().filter(r=>(r.t+' '+r.s).toLowerCase().includes(k)):[])};i.oninput=draw;i.focus();pull().then(draw)}
function quick(){open('<textarea rows="3" placeholder="Jot a note or reply…"></textarea><select><option value="">Save as note</option></select><button class="go">Send</button>');
  const[t,s,b]=sheet.children;const fill=()=>all().filter(i=>i.uid).forEach(i=>{if(![...s.options].some(o=>o.value===i.uid))s.add(new Option('Reply to '+i.t,i.uid))});fill();pull().then(fill);
  b.onclick=async()=>{const v=t.value.trim();if(!v)return;b.disabled=true;try{
    if(s.value)await api('echoSend',{to:s.value,type:'text',text:v});
    else await api('noteSave',{note:{id:'n'+Date.now().toString(36),title:v.split('\n')[0].slice(0,60),body:v,kind:'note'}});
    close();ok(s.value?'Reply sent':'Note saved')}catch(e){b.disabled=false;bad(e.message)}}}

/* privacy blur */
function blur(on){document.body.classList.toggle('axp-blur',on);try{localStorage.setItem('asax_blur',on?'1':'')}catch(e){}tag()}
function tag(){document.querySelectorAll('#app *,#axd *').forEach(e=>{if(!e.children.length&&/(KES|KSh|USD|\$|€|£)\s?\d/i.test(e.textContent))e.classList.add('axp-s')})}
try{if(localStorage.getItem('asax_blur'))document.body.classList.add('axp-blur')}catch(e){}

/* buttons: inside the capsule, plus a floating one on pages without it */
const view=v=>()=>{close();go(RV[v]?v:'home')};
const ACT=[['Inbox','M4 13h5l1 3h4l1-3h5M4 13l3-8h10l3 8v6H4z',inbox],['New note','M5 19h4L19 9l-4-4L5 15zM13 7l4 4',quick],['Search','M11 5a6 6 0 100 12 6 6 0 000-12zM20 20l-4.5-4.5',search],
['Blur','M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6zM4 4l16 16',()=>{close();blur(!document.body.classList.contains('axp-blur'))}],
['Home','M4 11l8-7 8 7v9H4z',view('home')],['Apps','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',view('apps')],['Alerts','M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4',view('notifications')],['Security','M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',view('security')],
['Activity','M3 12h4l3-7 4 14 3-7h4',view('activity')],['Settings','M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6',view('settings')],
['Copy link','M9 15l6-6M8 12l-3 3a3 3 0 004 4l3-3M16 12l3-3a3 3 0 00-4-4l-3 3',()=>{close();navigator.clipboard?.writeText(location.href).then(()=>ok('Link copied'),()=>bad('Could not copy'))}],
['Reload','M20 11a8 8 0 10-2 6M20 4v7h-7',()=>location.reload()]];
function bar(){const d=document.createElement('div');d.className='axp-bar';ACT.forEach(([n,i,f])=>{const b=document.createElement('button');b.type='button';b.innerHTML=svg(i)+'<span>'+n+'</span>';b.onclick=e=>{e.stopPropagation();f()};d.append(b)});return d}
function mount(){const ft=$q('#axd .axd-ft');if(ft&&!ft.parentNode.querySelector('.axp-bar')){ft.before(bar());window.dispatchEvent(new Event('resize'))}if(document.body.classList.contains('axp-blur'))tag()}
new MutationObserver(mount).observe(document.body,{subtree:true,childList:true});
const fab=document.createElement('button');fab.id='axp-fab';fab.innerHTML=svg('M5 12h.01M12 12h.01M19 12h.01');fab.setAttribute('aria-label','Quick menu');fab.style.flex='none';fab.onclick=()=>{if(sheet)return close();open('');sheet.append(bar())};document.body.append(fab);
addEventListener('keydown',e=>{if(e.key==='Escape')close();if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();search()}});
addEventListener('hashchange',()=>{close();mine()});

/* refresh fix: app views register after the first route(), so route again once they exist */
addEventListener('load',()=>{const v=location.hash.slice(1).split('?')[0];if(v&&v!=='home'&&RV[v]&&!SERVICE)route()});
})();
