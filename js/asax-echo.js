/* ASAX ECHO v2 (app shell, platform-adaptive, profile photos) — chat, voice notes, voice/video calls, call log, dialer + usernames for ASAX ACCOUNT.
   Load AFTER the main script:  <script src="/asax-echo.js"></script>
   Uses the page globals: api, ST, ME, TOKEN, RV, NEED, go, ok, bad, esc, ini, ago, full, modal, closeModal, sleep, island.
   Backend actions it calls on your Apps Script (all take the normal token):
     echoMe {}                       -> {username, dial}
     echoClaim {username}            -> {username, dial}
     echoSearch {q}                  -> {people:[{uid,name,username,dial}]}   (match name/email/username/dial)
     echoInbox {}                    -> {convos:[{peer:{uid,name,username},last,unread}], calls:[...], dials:[...]}
     echoHistory {peer,before}       -> {msgs:[...]}
     echoSend {to,type,text|data,mime,secs} -> {msg}
     echoMedia {id}                  -> {b64,mime}
     echoRead {peer}                 -> {}
     echoPoll {since,peer}           -> {msgs:[...],typing:bool,call:{id,peer:{uid,name},kind,status,offer,answer,role}|null,now}
     echoTyping {to}  echoCallStart {to,kind,offer} -> {id}  echoCallAnswer {id,answer}  echoCallEnd {id,secs}
     echoDial {q,kind}               -> {peer}   (resolve username/email/dial number, logs to dial log)
   msg = {id,from,to,type:'text'|'voice',text,media,secs,ts,read}  call = {id,peer:{uid,name,username},kind,dir:'in'|'out',status:'done'|'missed'|'declined',secs,ts} */
(function(){
if(window.__echo)return;window.__echo=1;
const $$=(s,r=document)=>r.querySelector(s);
const E={prof:null,tab:'chats',peer:null,convos:[],calls:[],dials:[],msgs:{},since:0,typing:false,q:'',res:[],dq:'',poll:0,rec:null};
const I=(p,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="width:${s}px;height:${s}px">${p}</svg>`;
const P={chat:'<path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-8l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z"/>',phone:'<path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',cam:'<path d="M3 7h12a2 2 0 012 2v6a2 2 0 01-2 2H3zM17 11l4-3v8l-4-3"/>',mic:'<path d="M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3"/>',send:'<path d="M4 12l16-8-6 16-3-7z"/>',play:'<path d="M8 5l11 7-11 7z" style="fill:currentColor"/>',pause:'<path d="M7 5h3v14H7zM14 5h3v14h-3z" style="fill:currentColor"/>',stop:'<path d="M7 7h10v10H7z" style="fill:currentColor"/>',dial:'<circle cx="6" cy="5" r="1.500"/><circle cx="12" cy="5" r="1.500"/><circle cx="18" cy="5" r="1.500"/><circle cx="6" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="18" cy="12" r="1.500"/><circle cx="12" cy="19" r="1.500"/>',log:'<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>',back:'<path d="M15 5l-7 7 7 7"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.500-4.500"/>',in:'<path d="M19 5L6 18M6 8v10h10"/>',out:'<path d="M6 18L19 5M9 5h10v10"/>',off:'<path d="M3 3l18 18M12 3a3 3 0 013 3v6M9 9v3a3 3 0 005 2M5 11a7 7 0 0011 5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',users:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19c.8-3.300 3.200-5 6.500-5s5.700 1.700 6.500 5M16 5a3.500 3.500 0 010 7M18 14c2 .6 3.200 2.300 3.500 5"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12l5 5 9-10"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.1"/>'};
const ic=(k,s)=>I(P[k],s);
const nm=p=>(p&&(p.name||p.username))||'Member';
const PH={},PV={},PF=new Set();
const directPh=p=>{if(!p)return '';for(const k of ['photo','picture','avatar','img','photoUrl','pic']){const v=p[k];if(typeof v==='string'&&/^(https?:|data:image|blob:)/.test(v))return v}return ''};
const acol=n=>{let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))>>>0;return 'hsl('+(h%360)+',48%,40%)'};
const av=(p,s=40)=>{if(p&&p.uid&&p.ph!==undefined)PV[p.uid]=p.ph;const d=directPh(p);return `<span class="avatar ecav" data-u="${esc(p&&!p.group?p.uid||'':'')}"${d?` data-d="${esc(d)}"`:''} style="width:${s}px;height:${s}px;font-size:${Math.round(s*.36)}px;flex:none;background:${p&&p.group?'#3a3f4d':acol(nm(p))};color:#fff"><b style="font-weight:600">${esc(ini(nm(p)))}</b>${p&&p.online?'<i class="ecd"></i>':''}</span>`};
const PQ=[];let pq=0;
function pump(){while(pq<3&&PQ.length){const u=PQ.shift();pq++;api('echoPhoto',{uid:u}).then(r=>{PH[u]={v:r.ph,url:r.data||''}}).catch(()=>{PH[u]=PH[u]||{}}).then(()=>{pq--;pump();hydratePhotos()})}}
const phUrl=u=>/^(https?:|data:|blob:)/.test(u)?u:'data:image/jpeg;base64,'+u;
function hydratePhotos(){document.querySelectorAll('.ecav[data-u]').forEach(el=>{const u=el.dataset.u;if(!u)return;
  const show=url=>{el.style.backgroundImage='url("'+phUrl(url)+'")';el.classList.add('has')};
  const d=el.dataset.d||(u===ME.uid?directPh(ME):'');const c=PH[u];
  if(c&&c.url){show(c.url);if(!(PV[u]&&c.v&&PV[u]!==c.v))return}else if(d){show(d);return}
  const key=u+'|'+(PV[u]||'');if(PV[u]===''||PF.has(key))return;PF.add(key);PQ.push(u);pump()})}
const hdrTxt=p=>p.group?(p.members||0)+' members · tap for info':'@'+(p.username||'')+(p.online?' · Online':' · Offline');
const dur=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
/* ── platform detection + helpers ── */
const UA=navigator.userAgent,IOS=/iP(hone|ad|od)/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),AND=/Android/i.test(UA),TOUCH=matchMedia('(pointer:coarse)').matches,PWA=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const isM=()=>matchMedia('(max-width:860px)').matches;
const plat=el=>{el.classList.toggle('ec-ios',IOS);el.classList.toggle('ec-and',AND);el.classList.toggle('ec-touch',TOUCH);el.classList.toggle('ec-desk',!TOUCH);el.classList.toggle('ec-pwa',PWA)};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let WL=null;const wake=async on=>{try{if(on&&navigator.wakeLock&&!WL)WL=await navigator.wakeLock.request('screen');else if(!on&&WL){WL.release();WL=null}}catch(e){WL=null}};
P.flip='<path d="M4 8V5h3M20 16v3h-3M5.500 8a8 8 0 0112.500-2M18.500 16a8 8 0 01-12.500 2"/>';
const convs=()=>E.flt==='un'?E.convos.filter(c=>c.unread):E.convos;
const chipsH=()=>`<div class="ec-fl">${[['all','All'],['un','Unread']].map(f=>`<button class="${(E.flt||'all')===f[0]?'on':''}" onclick="Echo.flt('${f[0]}')">${f[1]}</button>`).join('')}</div>`;
const stamp=ts=>{const d=new Date(ts),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);if(d.toDateString()===n.toDateString())return d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});if(d.toDateString()===y.toDateString())return 'Yesterday';return d.toLocaleDateString([],{day:'numeric',month:'short'})};
const rtime=c=>`<span class="ec-rt">${c.last?stamp(c.last.ts):''}${c.unread?`<i class="ec-bd">${c.unread}</i>`:''}</span>`;
const dayLbl=ts=>{const d=new Date(ts),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);return d.toDateString()===n.toDateString()?'Today':d.toDateString()===y.toDateString()?'Yesterday':d.toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'})};
const callEv=c=>{const miss=c.status==='missed',t=new Date(c.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return `<div class="ec-ce${miss?' miss':''}">${ic(c.kind==='video'?'cam':'phone',15)}<span>${c.dir==='in'?'Incoming':'Outgoing'} ${c.kind==='video'?'video':'voice'} call · ${c.status==='done'?dur(c.secs||0):c.status}</span><small>${t}</small></div>`};
function tl(L,p){const evs=p.group?[]:E.calls.filter(c=>c.peer&&c.peer.uid===p.uid);
  const all=L.map(m=>({m,ts:m.ts})).concat(evs.map(c=>({c,ts:c.ts}))).sort((a,b)=>a.ts-b.ts);
  if(!all.length)return '<div class="ec-empty">No messages yet. Say hello.</div>';
  let out='',day='';
  all.forEach((x,i)=>{const dd=new Date(x.ts).toDateString();if(dd!==day){day=dd;out+=`<div class="ec-sys">${dayLbl(x.ts)}</div>`}
    if(x.c){out+=callEv(x.c);return}
    const n=all[i+1],same=n&&n.m&&n.m.type!=='sys'&&!n.m.del&&!x.m.del&&x.m.type!=='sys'&&n.m.from===x.m.from&&Math.abs(n.ts-x.ts)<180000&&new Date(n.ts).toDateString()===dd;
    out+=bub(x.m,same?'mid':'')});
  return out}
function typeB(on){const m=$$('#ecm');if(!m)return;const b=$$('#ectb');if(on&&!b){const near=m.scrollHeight-m.scrollTop-m.clientHeight<140;m.insertAdjacentHTML('beforeend','<div class="ec-ty" id="ectb"><i></i><i></i><i></i></div>');if(near)m.scrollTop=m.scrollHeight}else if(!on&&b)b.remove()}
function infoPanel(){const p=E.peer;if(!p)return '';const L=E.msgs[p.uid]||[],v=L.filter(m=>m.type==='voice').length,cl=E.calls.filter(c=>c.peer&&c.peer.uid===p.uid).length;
  return `<aside class="ec-i" id="eci2">${av(p,96)}<h3>${esc(nm(p))}</h3><p>${esc(hdrTxt(p))}</p>${p.group?`<button class="ec-ib go" onclick="Echo.ginfo()" aria-label="Group info">${ic('users',18)}</button>`:`<div class="acts"><button class="ec-ib" onclick="Echo.call('${p.uid}','voice')" aria-label="Voice call">${ic('phone',18)}</button><button class="ec-ib" onclick="Echo.call('${p.uid}','video')" aria-label="Video call">${ic('cam',18)}</button></div>${p.dial?`<div class="kv"><span class="mono">ECHO NUMBER</span>${esc(p.dial)}</div>`:''}<div class="kv"><span class="mono">SHARED</span>${v} voice note${v===1?'':'s'} · ${cl} call${cl===1?'':'s'}</div>`}</aside>`}
let _top=0;
function fitM(el){if(!el)return;const r=document.documentElement.style;
  if(!isM()){r.removeProperty('--ectop');r.removeProperty('--ecbot');_top=0;return}
  if(!_top&&!el.classList.contains('in')){if(scrollY)scrollTo(0,0);const h=$$('.sechead');_top=Math.round(Math.max(56,Math.min(h?h.getBoundingClientRect().bottom+6:96,innerHeight*.4)));r.setProperty('--ectop',_top+'px')}
  let b=0;document.querySelectorAll('#nav,nav,[id*=dock],[class*=dock],[class*=bottom],[class*=tabbar]').forEach(n=>{if(n.closest('#echo,#ecall'))return;const cs=getComputedStyle(n);if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden')return;const q=n.getBoundingClientRect();if(q.height>0&&q.height<170&&q.bottom>=innerHeight-4&&q.top>innerHeight*.5)b=Math.max(b,q.height)});
  r.setProperty('--ecbot',b+'px')}
['resize','orientationchange'].forEach(ev=>addEventListener(ev,()=>{const e=$$('#echo');if(e){_top=0;setTimeout(()=>fitM(e),150)}}));
addEventListener('popstate',()=>{if(E.peer&&$$('#echo')){E.peer=null;draw()}});
if(window.visualViewport){const f=()=>{const r=document.documentElement.style;r.setProperty('--ecvh',visualViewport.height+'px');r.setProperty('--ecvt',visualViewport.offsetTop+'px');const m=$$('#ecm'),a=document.activeElement;if(m&&a&&a.id==='eci')m.scrollTop=m.scrollHeight};visualViewport.addEventListener('resize',f);visualViewport.addEventListener('scroll',f);f()}

/* ── styles (inherit ASAX skins via CSS vars) ── */
const css=document.createElement('style');css.textContent=`
#echo{display:grid;grid-template-columns:330px 1fr;gap:14px;min-height:calc(100vh - 250px)}
.ec-l,.ec-r{background:var(--grad);border:1px solid var(--rim);border-radius:22px;box-shadow:var(--shadow);overflow:hidden;display:flex;flex-direction:column;min-height:560px;max-height:calc(100vh - 220px)}
.ec-tabs{display:flex;gap:4px;padding:10px;border-bottom:1px solid var(--rim)}
.ec-tabs button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:9px 6px;border-radius:999px;border:0;background:none;color:var(--text-2);cursor:pointer;font-size:13px;font-weight:550;transition:.2s var(--ease)}
.ec-tabs button.on{background:rgba(128,128,128,.16);color:var(--text);box-shadow:0 0 0 1px var(--rim) inset}
.ec-sc{overflow-y:auto;flex:1;min-height:0}
.ec-me{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--rim)}
.ec-me b{display:block;font-size:14px}.ec-me span{font:500 10.5px var(--mono);letter-spacing:.08em;color:var(--text-3)}
.ec-q{display:flex;align-items:center;gap:8px;margin:10px;padding:0 12px;border-radius:999px;border:1px solid var(--rim);background:rgba(0,0,0,.18);color:var(--text-3)}
.ec-q input{border:0;background:none;box-shadow:none!important;padding:11px 0}
.ec-row{display:flex;align-items:center;gap:12px;padding:11px 14px;cursor:pointer;transition:.15s;border-bottom:1px solid var(--rim);width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;color:inherit}
.ec-row:hover,.ec-row.on{background:rgba(128,128,128,.1)}
.ec-row .m{flex:1;min-width:0}.ec-row .m b{display:block;font-weight:550;font-size:14px}.ec-row .m span{display:block;color:var(--text-3);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ec-bd{background:var(--text);color:var(--void);border-radius:99px;font:700 10.5px var(--sans);padding:1px 7px}
.ec-ib{width:38px;height:38px;border-radius:50%;border:1px solid var(--rim-hi);background:rgba(128,128,128,.08);display:grid;place-items:center;cursor:pointer;color:var(--text);flex:none;transition:.2s var(--ease)}
.ec-ib:hover{transform:translateY(-1px);border-color:var(--text-2)}.ec-ib.go{background:var(--text);color:var(--void);border-color:transparent}.ec-ib.rec{background:var(--danger);color:#fff;animation:ecb 1s infinite}.ec-ib.ok{background:var(--ok);color:#06100a;border-color:transparent}.ec-ib.no{background:var(--danger);color:#fff;border-color:transparent}
@keyframes ecb{50%{opacity:.55}}
.ec-h{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--rim)}.ec-h .m{flex:1;min-width:0}.ec-h b{display:block}.ec-h small{color:var(--text-3);font-size:12px}
.ec-ms{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:6px;min-height:0}
.ec-b{max-width:78%;padding:9px 14px;border-radius:18px 18px 18px 5px;background:rgba(128,128,128,.14);border:1px solid var(--rim);overflow-wrap:anywhere;align-self:flex-start;font-size:14.5px;animation:rise .25s var(--ease) both}
.ec-b.me{align-self:flex-end;border-radius:18px 18px 5px 18px;background:var(--text);color:var(--void);border-color:transparent}
.ec-b small{display:block;font:400 10px var(--mono);opacity:.55;margin-top:3px;text-align:right}
.ec-vn{display:flex;align-items:center;gap:10px;min-width:190px}.ec-vn .pb{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:currentColor;flex:none;cursor:pointer;border:0}.ec-vn .pb svg{color:var(--void)}.ec-b:not(.me) .ec-vn .pb svg{color:var(--surface)}
.ec-wv{display:flex;align-items:center;gap:2px;height:26px;flex:1}.ec-wv i{flex:1;min-width:2px;border-radius:2px;background:currentColor;opacity:.3}.ec-wv i.on{opacity:1}
.ec-sys{align-self:center;font:500 11px var(--mono);color:var(--text-3);border:1px solid var(--rim);border-radius:99px;padding:3px 12px;letter-spacing:.06em}
.ec-cb{display:flex;gap:8px;padding:12px;border-top:1px solid var(--rim);align-items:center}.ec-cb input{flex:1;border-radius:999px}
.ec-empty{margin:auto;text-align:center;color:var(--text-3);padding:30px}.ec-empty .ec-ic{width:68px;height:68px;border-radius:22px;border:1px solid var(--rim-hi);display:grid;place-items:center;margin:0 auto 14px;color:var(--text)}
.ec-pad{padding:18px;overflow-y:auto}
.ec-dp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:300px;margin:14px auto}.ec-dp button{aspect-ratio:1.4;border-radius:18px;border:1px solid var(--rim);background:rgba(128,128,128,.08);font:600 22px var(--sans);cursor:pointer;color:var(--text);transition:.15s}.ec-dp button:active{transform:scale(.94);background:rgba(128,128,128,.22)}.ec-dp small{display:block;font:500 8px var(--mono);letter-spacing:.2em;color:var(--text-3)}
.ec-disp{width:100%;text-align:center;font:500 24px var(--mono);letter-spacing:.04em;background:none;border:0;border-bottom:1px solid var(--rim);border-radius:0;box-shadow:none!important;padding:12px 0}
#ecall{position:fixed;inset:0;z-index:400;display:none;background:radial-gradient(60% 50% at 50% 35%,rgba(150,165,215,.22),transparent 70%),#07080b;color:#fff;flex-direction:column;align-items:center;justify-content:center}
#ecall.open{display:flex;animation:rise .3s var(--ease)}#ecall video#erv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}#ecall.voice video#erv{display:none}
#ecall video#elv{position:absolute;right:16px;top:16px;width:110px;border-radius:16px;border:2px solid rgba(255,255,255,.25);transform:scaleX(-1);z-index:2;background:#222}#ecall.voice video#elv{display:none}
.ec-o{position:relative;z-index:2;text-align:center;text-shadow:0 2px 12px #000}.ec-o .avatar{width:120px;height:120px;font-size:40px;margin:0 auto 18px;animation:ecp 2s infinite}.ec-o h2{font-size:30px}.ec-o p{color:#cfd3dc;margin-top:4px;font:500 13px var(--mono);letter-spacing:.14em}
@keyframes ecp{0%{box-shadow:0 0 0 0 rgba(155,230,180,.5)}100%{box-shadow:0 0 0 60px rgba(155,230,180,0)}}
#ecall.video .ec-o{position:absolute;top:26px;left:0;right:0}#ecall.video .ec-o .avatar{display:none}
.ec-ct{position:absolute;bottom:36px;z-index:3;display:flex;gap:16px}.ec-ct .ec-ib{width:62px;height:62px;color:#fff;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.25)}.ec-ct .ec-ib.no{background:var(--danger)}.ec-ct .ec-ib.ok{background:var(--ok);color:#06100a}
@media(max-width:860px){#echo{grid-template-columns:1fr}#echo.in .ec-l{display:none}#echo:not(.in) .ec-r{display:none}.ec-l,.ec-r{max-height:none;height:calc(100vh - 230px)}.ec-bk{display:grid!important}}
.ec-bk{display:none}
.ec-b{position:relative}.ec-ma{position:absolute;top:-16px;right:6px;display:none;gap:2px;padding:2px;border-radius:10px;background:var(--surface);border:1px solid var(--rim-hi);color:var(--text);z-index:2}.ec-b:hover .ec-ma,.ec-b:focus .ec-ma,.ec-b:focus-within .ec-ma{display:flex}
.ec-ma button{width:28px;height:28px;border:0;background:none;color:inherit;cursor:pointer;border-radius:8px;display:grid;place-items:center}.ec-ma button:hover{background:rgba(128,128,128,.22)}
.ec-b.del{font-style:italic;opacity:.6}.ec-sn{font:600 12px var(--sans);margin-bottom:2px}.ec-eb{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;border-top:1px solid var(--rim);font-size:13px;color:var(--text-2)}
.ec-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.ec-chips span{display:inline-flex;gap:4px;align-items:center;padding:3px 4px 3px 12px;border-radius:99px;border:1px solid var(--rim-hi);font-size:13px}.ec-chips button{border:0;background:none;color:inherit;cursor:pointer;opacity:.6;padding:0 6px}
.ec-pk{max-height:210px;overflow-y:auto;border:1px solid var(--rim);border-radius:14px}
.ec-seg{display:flex;gap:6px}.ec-seg button{flex:1;padding:10px;border-radius:12px;border:1px solid var(--rim);background:none;color:var(--text-2);cursor:pointer;font-size:13px}.ec-seg button.on{border-color:var(--text);color:var(--text);background:rgba(128,128,128,.12)}
.ec-tag{font:600 9px var(--mono);letter-spacing:.08em;padding:2px 7px;border-radius:99px;border:1px solid var(--rim-hi);color:var(--text-2);text-transform:uppercase}
.ec-ck{width:20px;height:20px;border-radius:7px;border:1.5px solid var(--rim-hi);display:grid;place-items:center;flex:none}.ec-ck.on{background:var(--text);color:var(--void)}
.modal .card{max-height:90vh;overflow-y:auto}.ec-ng{display:flex;align-items:center;gap:8px;margin:0 10px 6px;padding:10px 14px;border-radius:14px;border:1px dashed var(--rim-hi);background:none;color:var(--text);cursor:pointer;width:calc(100% - 20px);font-size:13.5px;font-weight:550}.ec-ng:hover{border-color:var(--text-2)}
.ecav{position:relative;background-size:cover;background-position:center}.ecav .ecd{position:absolute;right:-1px;bottom:-1px;width:28%;height:28%;min-width:9px;min-height:9px;border-radius:50%;background:var(--ok);border:2px solid var(--surface);box-shadow:0 0 8px var(--ok)}
.ec-av{position:relative;display:flex;align-items:center;justify-content:center;margin:0 auto 22px;height:150px}
.ec-av .side{position:relative;display:grid;justify-items:center;gap:6px}.ec-av .side small{font:500 10px var(--mono);letter-spacing:.14em;color:#aab}
.ec-av .rp{position:absolute;left:50%;top:44%;width:104px;height:104px;margin:-52px;border-radius:50%;border:2px solid rgba(155,230,180,.55);opacity:0;pointer-events:none}
#ecall.calling .rp,#ecall.ringing .rp,#ecall.incoming .rp{animation:ecrp 2.4s ease-out infinite}.ec-av .rp:nth-child(2){animation-delay:.8s!important}.ec-av .rp:nth-child(3){animation-delay:1.6s!important}
@keyframes ecrp{0%{transform:scale(.9);opacity:.8}100%{transform:scale(2.3);opacity:0}}
.ec-ln{position:relative;width:90px;height:2px;margin:0 8px 18px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 6px,transparent 6px 12px);background-size:24px 2px;animation:ecln 1s linear infinite}
.ec-ln::after{content:"";position:absolute;top:-3px;left:0;width:8px;height:8px;border-radius:50%;background:#9be6b4;box-shadow:0 0 12px #9be6b4;animation:ecdt 1.6s ease-in-out infinite}
@keyframes ecln{to{background-position:24px 0}}@keyframes ecdt{0%{left:0;opacity:0}20%{opacity:1}100%{left:calc(100% - 8px);opacity:0}}
#ecall.live .ec-ln{animation:none;background:linear-gradient(90deg,#9be6b4,#fff,#9be6b4);box-shadow:0 0 14px rgba(155,230,180,.7)}#ecall.live .ec-ln::after{display:none}
#ecall.live .side:last-child .avatar{box-shadow:0 0 0 3px #9be6b4,0 0 30px rgba(155,230,180,.5)}
#ecall.incoming .ec-ln{opacity:.35}#ecall.incoming .ec-ib.ok{animation:ecsh 1s ease-in-out infinite}@keyframes ecsh{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}}
.ec-chip{display:inline-flex;gap:6px;align-items:center;margin-top:12px;padding:4px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.2);font:500 10px var(--mono);letter-spacing:.12em;color:#cfd3dc}.ec-chip i{width:6px;height:6px;border-radius:50%;background:#9be6b4;box-shadow:0 0 8px #9be6b4}
.ec-dots span{display:inline-block;animation:ecdd 1.2s infinite}.ec-dots span:nth-child(2){animation-delay:.2s}.ec-dots span:nth-child(3){animation-delay:.4s}@keyframes ecdd{0%,60%,100%{opacity:.2}30%{opacity:1}}
#ecall.video .ec-av{display:none}.ec-av .avatar{box-shadow:0 0 0 3px rgba(255,255,255,.15)}`;
document.head.appendChild(css);
const css2=document.createElement('style');css2.textContent=`
/* ── v2: app shell, platform adaptive ── */
#echo{height:calc(100dvh - 230px);min-height:560px;--ecr:22px}
.ec-l,.ec-r{height:100%;max-height:none;min-height:0;border-radius:var(--ecr)}
.ecav{background-size:cover;background-position:center;letter-spacing:.02em}.ecav.has b{display:none}.ecav .ecd{border-color:var(--surface)}
.ec-me{padding:14px 16px;gap:12px}.ec-me b{font-size:15px}
.ec-fl{display:flex;gap:6px;padding:0 10px 8px}.ec-fl button{border:1px solid var(--rim);background:none;color:var(--text-2);border-radius:99px;padding:5px 14px;font-size:12.5px;cursor:pointer}.ec-fl button.on{border-color:var(--text);color:var(--text);background:rgba(128,128,128,.12)}
.ec-row{padding:12px 14px 12px 11px;border-left:3px solid transparent}.ec-row.on{border-left-color:var(--text)}.ec-row .m b{font-size:14.5px}
.ec-rt{display:grid;justify-items:end;gap:5px;font:500 10.5px var(--mono);color:var(--text-3);flex:none}
.ec-ms{gap:2px;padding:18px 20px}
.ec-b{border-radius:18px;margin:0}.ec-b:not(.mid){border-bottom-left-radius:5px}.ec-b.me:not(.mid){border-bottom-left-radius:18px;border-bottom-right-radius:5px}
.ec-b:not(.mid)+.ec-b,.ec-sys+.ec-b,.ec-ce+.ec-b{margin-top:8px}
.ec-sys{margin:12px 0 6px}
.ec-ce{align-self:center;display:flex;align-items:center;gap:8px;margin:8px 0;padding:7px 14px;border-radius:14px;border:1px solid var(--rim);font-size:13px;color:var(--text-2)}.ec-ce svg{stroke:var(--ok);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ec-ce.miss{color:var(--danger)}.ec-ce.miss svg{stroke:var(--danger)}.ec-ce small{font:400 10.5px var(--mono);color:var(--text-3)}
.ec-ty{align-self:flex-start;display:flex;gap:4px;padding:13px 15px;border-radius:18px 18px 18px 5px;background:rgba(128,128,128,.14);border:1px solid var(--rim);margin-top:8px}.ec-ty i{width:6px;height:6px;border-radius:50%;background:var(--text-3);animation:ecdd 1.2s infinite}.ec-ty i:nth-child(2){animation-delay:.2s}.ec-ty i:nth-child(3){animation-delay:.4s}
.ec-cb{padding:12px 14px calc(12px + env(safe-area-inset-bottom,0px))}
.ec-i{display:none;background:var(--grad);border:1px solid var(--rim);border-radius:var(--ecr);box-shadow:var(--shadow);padding:30px 20px;text-align:center;flex-direction:column;align-items:center;gap:6px;overflow-y:auto}
.ec-i h3{margin:12px 0 0;font-size:18px}.ec-i p{margin:0 0 10px;color:var(--text-3);font-size:13px}.ec-i .acts{display:flex;gap:10px;margin-bottom:14px}.ec-i .kv{width:100%;text-align:left;border-top:1px solid var(--rim);padding:12px 0;font-size:13px;color:var(--text-2)}.ec-i .kv .mono{display:block;margin-bottom:3px}
@media(min-width:1200px){#echo{grid-template-columns:350px 1fr}#echo.in{grid-template-columns:350px 1fr 290px}#echo.in .ec-i{display:flex}}
@media(min-width:861px) and (max-width:1100px){#echo{grid-template-columns:290px 1fr}}
@media(pointer:coarse){.ec-ib{width:44px;height:44px}.ec-ma button{width:36px;height:36px}.ec-row{padding-top:13px;padding-bottom:13px}.ec-cb input,.ec-q input,.ec-disp{font-size:16px}.ec-tabs button{min-height:44px}}
.ec-ios .ec-ms,.ec-ios .ec-sc,.ec-and .ec-ms{-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
@keyframes ecin{from{transform:translateX(28px);opacity:0}}
@media(max-width:860px){
#echo:not(.in){display:block;position:fixed;left:10px;right:10px;top:var(--ectop,110px);bottom:calc(var(--ecbot,0px) + env(safe-area-inset-bottom,0px) + 8px);height:auto;min-height:0;z-index:20}.ec-l,.ec-r{height:100%;border-radius:18px}
.ec-tabs{order:3;border-bottom:0;border-top:1px solid var(--rim);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px))}
.ec-tabs button{flex-direction:column;gap:3px;font-size:11px;border-radius:14px;padding:7px 4px}
#echo.in{height:auto;min-height:0}
#echo.in .ec-r{position:fixed;left:0;right:0;top:var(--ecvt,0px);height:var(--ecvh,100dvh);z-index:300;border-radius:0;border:0;padding-top:env(safe-area-inset-top,0px);animation:ecin .25s var(--ease)}
.ec-b{max-width:84%}}
#ecall{height:var(--ecvh,100dvh);padding:env(safe-area-inset-top,0px) 20px env(safe-area-inset-bottom,0px)}
.ec-ct{bottom:calc(34px + env(safe-area-inset-bottom,0px));gap:20px;align-items:flex-start;flex-wrap:wrap;justify-content:center;left:0;right:0}
.ec-cw{display:grid;justify-items:center;gap:8px;font:500 11.5px var(--sans);color:#d5d9e2;text-shadow:0 1px 6px #000}
.ec-ct .ec-ib.on{background:#fff;color:#111}.ec-ct .ec-ib.no,.ec-ct .ec-ib.ok{width:70px;height:70px}
@media(max-width:860px){#ecall video#elv{width:96px;top:calc(14px + env(safe-area-inset-top,0px));right:14px}}
@media(max-height:480px){.ec-av{height:110px;margin-bottom:6px}.ec-o h2{font-size:22px}.ec-ct{bottom:12px}}
@media(prefers-reduced-motion:reduce){.ec-ty i,.ec-b,#echo.in .ec-r,.ec-o .avatar{animation:none!important}}
`;document.head.appendChild(css2);

/* ── glue into ASAX ACCOUNT ── */
NEED.echo=[];
RV.echo=()=>{setTimeout(()=>{const e=$$('#echo');if(e&&!e.dataset.b){e.dataset.b=1;boot()}},0);return `<div class="sechead"><div><span class="mono">ASAX ECHO</span><h1 style="margin-top:6px">Echo</h1><p class="sub">Chat, voice notes and calls with anyone on ASAX.</p></div></div><div id="echo" data-keep="1"></div>`};
const nav=$$('#nav');if(nav&&!$$('[data-v=echo]')){const b=document.createElement('button');b.dataset.v='echo';b.textContent='Echo';b.onclick=()=>go('echo');const s=nav.querySelector('[data-v=settings]');nav.insertBefore(b,s)}
if(window.fitNav)fitNav();

/* ── data ── */
async function boot(){
  const el=$$('#echo');el.innerHTML='<div class="ec-r" style="grid-column:1/-1"><div class="ec-empty"><div class="spinr"></div></div></div>';
  try{E.prof=await api('echoMe')}catch(e){E.prof={}}
  if(!E.prof.username)return claimUI();
  await inbox();draw();afterBoot()}
async function inbox(){try{const r=await api('echoInbox');E.convos=r.convos||[];E.calls=r.calls||[];E.dials=r.dials||[];E.since=r.now||Date.now()}catch(e){}}
function claimUI(msg){
  const el=$$('#echo');el.style.display='block';
  el.innerHTML=`<div class="auth"><div class="card center"><div class="tile" style="margin:0 auto 16px">@</div><h1 style="font-size:28px">Pick your Echo username</h1><p class="sub">People can find you by username or email, and dial you with your Echo number.</p><label>Username</label><input id="ecu" maxlength="20" placeholder="e.g. kamau_254" autocomplete="off" value="${esc((ME.firstName||'').toLowerCase())}"><p class="err" style="color:var(--danger);font-size:13px;margin-top:8px;min-height:18px">${esc(msg||'')}</p><button class="btn primary block" id="ecg">Claim username</button></div></div>`;
  const go1=async()=>{const u=$$('#ecu').value.trim().toLowerCase();if(!/^[a-z0-9_.]{3,20}$/.test(u))return claimUI('3–20 letters, numbers, _ or .');
    try{E.prof=await busy($$('#ecg'),'Claiming…',()=>api('echoClaim',{username:u}));el.style.display='';ok('You are @'+E.prof.username,'Echo number '+E.prof.dial);await inbox();draw();afterBoot()}catch(e){claimUI(e.message)}};
  $$('#ecg').onclick=go1;$$('#ecu').onkeydown=e=>{if(e.key==='Enter')go1()}}

/* ── drawing ── */
function draw(){const el=$$('#echo');if(!el||!E.prof||!E.prof.username)return;el.style.display='';el.classList.toggle('in',!!E.peer);
  const un=E.convos.reduce((a,c)=>a+(c.unread||0),0);
  el.innerHTML=`<div class="ec-l"><div class="ec-me">${av(Object.assign({},ME,{online:true}),44)}<div style="flex:1;min-width:0"><b>@${esc(E.prof.username)}</b><span>ECHO ${esc(E.prof.dial||'')}</span></div></div>
  <div class="ec-tabs">${[['chats','chat','Chats'+(un?' · '+un:'')],['calls','phone','Calls'],['dial','dial','Dial']].map(t=>`<button class="${E.tab===t[0]?'on':''}" onclick="Echo.tab('${t[0]}')">${ic(t[1],16)}${t[2]}</button>`).join('')}</div>
  <div class="ec-sc" id="ecl">${left()}</div></div><div class="ec-r" id="ecr">${right()}</div>${infoPanel()}`;plat(el);fitM(el);setTimeout(()=>fitM($$('#echo')),800);
  hydratePhotos();const m=$$('#ecm');if(m)m.scrollTop=m.scrollHeight}
function left(){
  if(E.tab==='chats'){
    const q=`<label class="ec-q">${ic('search',16)}<input id="ecq" placeholder="Search name, email, @username" value="${esc(E.q)}" oninput="Echo.search(this.value)" autocomplete="off"></label>`;
    if(E.q.trim())return q+(E.res.length?E.res.map(p=>row(p,esc('@'+(p.username||'')+(p.dial?' · '+p.dial:'')),'',`Echo.open('${p.uid}')`)).join(''):'<div class="empty">No one found</div>');
    return `<button class="ec-ng" onclick="Echo.newGroup()">${ic('users',18)} New group</button>`+q+chipsH()+(E.convos.length?convs().map(c=>row(c.peer,prev(c),rtime(c),`Echo.open('${c.peer.uid}')`,E.peer&&E.peer.uid===c.peer.uid)).join(''):'<div class="empty">No chats yet.<br>Search someone above.</div>')}
  if(E.tab==='calls')return E.calls.length?E.calls.map(c=>row(c.peer,`<span style="color:${c.status==='missed'?'var(--danger)':'var(--text-3)'}">${ic(c.dir==='in'?'in':'out',12)} ${c.kind==='video'?'Video':'Voice'} · ${c.status==='done'?dur(c.secs||0):c.status} · ${ago(c.ts)}</span>`,`<button class="ec-ib" onclick="event.stopPropagation();Echo.call('${c.peer.uid}','${c.kind}')">${ic(c.kind==='video'?'cam':'phone',16)}</button>`,`Echo.open('${c.peer.uid}')`)).join(''):'<div class="empty">No calls yet</div>';
  return `<div class="ec-pad"><input class="ec-disp" id="ecd" placeholder="username, email or number" value="${esc(E.dq)}" oninput="E_dq(this.value)" onkeydown="if(event.key==='Enter')Echo.dial('voice')" autocomplete="off"><div class="ec-dp">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k=>`<button onclick="Echo.key('${k}')">${k}</button>`).join('')}</div><div style="display:flex;gap:12px;justify-content:center;align-items:center"><button class="ec-ib" onclick="Echo.key('<')" aria-label="Delete">${ic('back',18)}</button><button class="ec-ib ok" style="width:60px;height:60px" onclick="Echo.dial('voice')" aria-label="Voice call">${ic('phone',24)}</button><button class="ec-ib go" style="width:60px;height:60px" onclick="Echo.dial('video')" aria-label="Video call">${ic('cam',24)}</button></div>
  <div class="mono" style="margin:22px 0 6px">Dial log</div>${E.dials.length?E.dials.map(d=>`<div class="ec-row" style="padding:9px 0" onclick="Echo.fill('${esc(d.q)}')"><div class="m"><b>${esc(d.q)}</b><span>${esc(d.kind)} · ${ago(d.ts)}</span></div></div>`).join(''):'<div class="empty" style="padding:8px 0">Nothing dialled yet</div>'}</div>`}
const prev=c=>{const m=c.last;if(!m)return 'Say hello';if(m.del)return '🚫 Message deleted';let t=m.type==='voice'?'🎤 Voice note':m.text;if(c.peer.group&&m.type!=='sys')t=(m.from===ME.uid?'You':String(m.fromName||'').split(' ')[0])+': '+t;return esc(t)+(c.peer.requests?' · <b>'+c.peer.requests+' request'+(c.peer.requests>1?'s':'')+'</b>':'')};
function row(p,sub,end,on,sel){return `<div class="ec-row${sel?' on':''}" role="button" tabindex="0" onclick="${on}" onkeydown="if(event.key==='Enter')${on}">${av(p,46)}<span class="m"><b>${esc(nm(p))}</b><span>${sub}</span></span>${end||''}</div>`}
function right(){
  const p=E.peer;if(!p)return `<div class="ec-empty"><div class="ec-ic">${ic('chat',30)}</div><h3>Echo</h3><p>Pick a chat or dial someone.</p></div>`;
  const L=E.msgs[p.uid]||[];
  return `<div class="ec-h"><button class="ec-ib ec-bk" onclick="Echo.close()">${ic('back',18)}</button>${av(p,44)}<div class="m" style="cursor:pointer" onclick="Echo.${p.group?'ginfo':'pinfo'}()"><b>${esc(nm(p))}</b><small id="ect">${esc(hdrTxt(p))}</small></div>${p.group?`<button class="ec-ib" onclick="Echo.ginfo()" aria-label="Group info">${ic('info',17)}</button>`:`<button class="ec-ib" onclick="Echo.call('${p.uid}','voice')" aria-label="Voice call">${ic('phone',17)}</button><button class="ec-ib" onclick="Echo.call('${p.uid}','video')" aria-label="Video call">${ic('cam',17)}</button>`}</div>
  <div class="ec-ms" id="ecm">${tl(L,p)}</div>
  ${E.edit?`<div class="ec-eb"><span>${ic('edit',13)} Editing message</span><button class="ec-ib" style="width:28px;height:28px" onclick="Echo.cancelEdit()">${ic('x',13)}</button></div>`:''}<div class="ec-cb"><input id="eci" placeholder="Message" enterkeyhint="send" maxlength="1000" autocomplete="off" oninput="Echo.typing()" onkeydown="if(event.key==='Enter')Echo.send()"><button class="ec-ib${E.rec?' rec':''}" id="ecmic" onclick="Echo.rec()" aria-label="Voice note">${ic(E.rec?'stop':'mic',17)}</button><button class="ec-ib go" onclick="Echo.send()" aria-label="Send">${ic('send',17)}</button></div>`}
const isG=x=>x&&x[0]==='G',gcol=n=>{let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))>>>0;return 'hsl('+(h%360)+',70%,62%)'};
function bub(m,k){const me=m.from===ME.uid,t=new Date(m.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),gr=isG(m.to);
  if(m.type==='sys')return `<div class="ec-sys">${esc(m.text)}</div>`;
  if(m.del)return `<div class="ec-b del${me?' me':''}">🚫 ${me?'You deleted this message':'This message was deleted'}<small>${t}</small></div>`;
  const sn=gr&&!me?`<div class="ec-sn" style="color:${gcol(m.fromName)}">${esc(m.fromName||'Member')}</div>`:'';
  const acts=me&&!m.pending&&m.id[0]!=='t'?`<div class="ec-ma">${m.type==='text'?`<button onclick="Echo.edit('${m.id}')" aria-label="Edit">${ic('edit',14)}</button>`:''}<button onclick="Echo.del('${m.id}')" aria-label="Delete">${ic('trash',14)}</button></div>`:'';
  const tick=me&&!gr?(m.pending?' …':m.read?' ✓✓':' ✓'):'';
  if(m.type==='voice'){const pk=peaks(m.id);return `<div class="ec-b${me?' me':''}${k?' '+k:''}" tabindex="0">${acts}${sn}<div class="ec-vn"><button class="pb" onclick="Echo.play('${esc(m.media)}',this)">${ic('play',14)}</button><div class="ec-wv" data-m="${esc(m.media)}">${pk.map(v=>`<i style="height:${Math.max(18,v*100)}%"></i>`).join('')}</div><span style="font:11px var(--mono)">${dur(m.secs||0)}</span></div><small>${t}${tick}</small></div>`}
  return `<div class="ec-b${me?' me':''}${k?' '+k:''}" tabindex="0">${acts}${sn}${esc(m.text).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">$1</a>')}<small>${m.edited?'edited · ':''}${t}${tick}</small></div>`}
function peaks(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return Array.from({length:30},(_,i)=>{h=(h*1664525+1013904223)>>>0;return .25+.75*Math.abs(Math.sin(i*.5+(h%100)/30))})}
function hydrateWV(){}
window.E_dq=v=>{E.dq=v};

/* ── actions ── */
let st;const Echo=window.Echo={
  tab(t){E.tab=t;E.peer=null;draw();if(t!=='chats')inbox().then(()=>{const l=$$('#ecl');if(l&&E.tab===t)l.innerHTML=left()})},
  search(v){E.q=v;clearTimeout(st);st=setTimeout(async()=>{if(!v.trim()){E.res=[];return rl()}try{E.res=(await api('echoSearch',{q:v.trim()})).people||[]}catch(e){E.res=[]}rl()},250);if(!v.trim()){E.res=[];rl()}},
  async open(uid){let p=(E.convos.find(c=>c.peer.uid===uid)||{}).peer||E.res.find(x=>x.uid===uid)||(E.calls.find(c=>c.peer.uid===uid)||{}).peer;if(!p)return;
    E.tab='chats';E.peer=p;E.q='';E.res=[];if(isM()&&!(history.state&&history.state.ec))try{history.pushState({ec:1},'')}catch(e){}draw();
    try{const r=await api('echoHistory',{peer:uid,before:0});E.msgs[uid]=(r.msgs||[]).sort((a,b)=>a.ts-b.ts)}catch(e){E.msgs[uid]=E.msgs[uid]||[]}
    const c=E.convos.find(c=>c.peer.uid===uid);if(c){c.unread=0;api('echoRead',{peer:uid}).catch(()=>{})}draw();setTimeout(()=>{const i=$$('#eci');i&&i.focus()},50)},
  close(){if(isM()&&history.state&&history.state.ec)history.back();else{E.peer=null;draw()}},
  edit(id){const m=(E.msgs[E.peer.uid]||[]).find(x=>x.id===id);if(!m)return;E.edit=id;rr();const i=$$('#eci');i.value=m.text;i.focus()},
  cancelEdit(){E.edit=null;rr();const i=$$('#eci');if(i)i.value=''},
  async del(id){if(!confirm('Delete this message for everyone?'))return;try{const r=await api('echoDel',{id});swap(r.msg)}catch(e){bad(e.message)}},
  async send(){const i=$$('#eci'),text=i&&i.value.trim();if(!text||!E.peer)return;
    if(E.edit){const id=E.edit;E.edit=null;i.value='';try{const r=await api('echoEdit',{id,text});swap(r.msg)}catch(e){bad(e.message)}rr();return}
    i.value='';const to=E.peer.uid,tmp={id:'t'+Date.now(),from:ME.uid,to,type:'text',text,ts:Date.now(),pending:1};
    (E.msgs[to]=E.msgs[to]||[]).push(tmp);rr();try{const r=await api('echoSend',{to,type:'text',text});E.msgs[to]=E.msgs[to].filter(x=>x!==tmp).concat(r.msg);bump(to,r.msg)}catch(e){E.msgs[to]=E.msgs[to].filter(x=>x!==tmp);i.value=text;bad(e.message)}rr()},
  typing(){if(Date.now()-(Echo._t||0)>2500&&E.peer&&!E.peer.group){Echo._t=Date.now();api('echoTyping',{to:E.peer.uid}).catch(()=>{})}},
  async rec(){
    if(E.rec){E.rec.stop();return}
    if(!E.peer)return;const to=E.peer.uid;let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return bad('Allow microphone access')}
    const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||'',r=new MediaRecorder(s,mime?{mimeType:mime,audioBitsPerSecond:24000}:{}),ch=[],t0=Date.now();
    r.ondataavailable=e=>ch.push(e.data);
    r.onstop=async()=>{s.getTracks().forEach(t=>t.stop());E.rec=null;clearTimeout(Echo._rt);rr();const secs=Math.round((Date.now()-t0)/1000);if(secs<1)return island('info','Too short','Hold a little longer');
      const data=await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result.split(',')[1]);f.readAsDataURL(new Blob(ch,{type:r.mimeType}))});
      try{const x=await api('echoSend',{to,type:'voice',data,mime:r.mimeType,secs});(E.msgs[to]=E.msgs[to]||[]).push(x.msg);bump(to,x.msg);rr();ok('Voice note sent')}catch(e){bad(e.message)}};
    r.start();E.rec=r;Echo._rt=setTimeout(()=>r.stop(),90000);rr();island('info','Recording…','Tap the button again to send')},
  async play(id,btn){
    try{if(Echo._a){Echo._a.pause();Echo._a=null}const wv=btn.parentNode.querySelector('.ec-wv'),bars=[...wv.children];
      if(!Echo._u)Echo._u={};if(!Echo._u[id]){const r=await api('echoMedia',{id});Echo._u[id]=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.b64),c=>c.charCodeAt(0))],{type:r.mime}))}
      const a=Echo._a=new Audio(Echo._u[id]);btn.innerHTML=ic('pause',14);a.ontimeupdate=()=>{const k=Math.round(bars.length*a.currentTime/(a.duration||1));bars.forEach((b,i)=>b.classList.toggle('on',i<k))};
      a.onended=()=>{btn.innerHTML=ic('play',14);bars.forEach(b=>b.classList.remove('on'));Echo._a=null};await a.play()}catch(e){bad('Could not play voice note')}},
  key(k){if(k==='<')E.dq=E.dq.slice(0,-1);else E.dq+=k;const d=$$('#ecd');if(d)d.value=E.dq},
  fill(q){E.dq=q;const d=$$('#ecd');if(d)d.value=q},
  async dial(kind){const q=(E.dq||'').trim();if(!q)return island('info','Enter a username, email or number');
    try{const r=await api('echoDial',{q,kind});E.dials.unshift({q,kind,ts:Date.now()});E.dials=E.dials.slice(0,15);Echo.call(r.peer.uid,kind,r.peer)}catch(e){bad(e.message)}},
  call:startCall,
  flt(v){E.flt=v;rl()},
  pinfo(){const p=E.peer;if(!p)return;modal(`<div style="text-align:center">${av(p,120)}<h2 style="margin-top:14px">${esc(nm(p))}</h2><p class="sub">@${esc(p.username||'')}${p.dial?' · '+esc(p.dial):''}</p></div><div style="display:flex;gap:10px;margin-top:20px"><button class="btn primary" style="flex:1" onclick="closeModal();Echo.call('${p.uid}','voice')">Voice call</button><button class="btn ghost" style="flex:1" onclick="closeModal();Echo.call('${p.uid}','video')">Video call</button></div>`);hydratePhotos()}
};
function swap(m){const k=isG(m.to)?m.to:(m.from===ME.uid?m.to:m.from),L=E.msgs[k]||[],i=L.findIndex(x=>x.id===m.id);if(i>=0)L[i]=m;const c=E.convos.find(c=>c.peer.uid===k);if(c&&c.last&&c.last.id===m.id)c.last=m;rr();rl()}
function rl(){const l=$$('#ecl');if(l&&E.tab!=='dial'){const q=$$('#ecq');const v=q?q.value:'',f=document.activeElement===q;l.innerHTML=left();const n=$$('#ecq');if(n){n.value=v;if(f)n.focus()}hydratePhotos()}}
function rr(){const r=$$('#ecr');if(!r)return;const i=$$('#eci'),v=i?i.value:'',f=document.activeElement===i;r.innerHTML=right();const n=$$('#eci');if(n){n.value=v;if(f)n.focus()}const m=$$('#ecm');if(m)m.scrollTop=m.scrollHeight;hydratePhotos()}
function bump(uid,msg){let c=E.convos.find(c=>c.peer.uid===uid);if(!c){c={peer:E.peer,last:msg,unread:0};E.convos.unshift(c)}c.last=msg;E.convos.sort((a,b)=>(b.last?b.last.ts:0)-(a.last?a.last.ts:0));if(E.tab==='chats')rl()}

/* ── calls (WebRTC) ── */
const ov=document.createElement('div');ov.id='ecall';
ov.innerHTML=`<video id="erv" autoplay playsinline></video><video id="elv" autoplay playsinline muted></video><div class="ec-o"><div class="ec-av" id="ecav"></div><h2 id="ecn"></h2><p id="ecs"></p><div class="ec-chip"><i></i>PEER-TO-PEER · ENCRYPTED</div></div><div class="ec-ct" id="ecc"></div>`;document.body.appendChild(ov);
let pc,loc,call=null,inc=null,answered=false,ct,ringI,ctx;
const beep=()=>{try{ctx=ctx||new AudioContext();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=720;g.gain.value=.06;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.3)}catch(e){}};
const ring=on=>{clearInterval(ringI);if(on){beep();ringI=setInterval(beep,1500)}else buzz(0)};
const gathered=p=>new Promise(r=>{if(p.iceGatheringState==='complete')return r();const f=()=>{if(p.iceGatheringState==='complete'){p.removeEventListener('icegatheringstatechange',f);r()}};p.addEventListener('icegatheringstatechange',f);setTimeout(r,3500)});
function ctl(html){$$('#ecc').innerHTML=html}
function showCall(p,stat,kind,controls,state){wake(true);ov.className='open '+kind+' '+(state||'calling')+(TOUCH?' ec-touch':'');
  $$('#ecav').innerHTML='<div class="side">'+av(ME,84)+'<small>YOU</small></div><div class="ec-ln"></div><div class="side"><i class="rp"></i><i class="rp"></i><i class="rp"></i>'+av(p,104)+'<small>'+(p.online?'ONLINE':'ASAX')+'</small></div>';
  hydratePhotos();$$('#ecn').textContent=nm(p);setStat(stat);$$('#elv').srcObject=kind==='video'?loc:null;ctl(controls)}
function setStat(t,st){const e=$$('#ecs');e.innerHTML=/…$/.test(t)?esc(t.slice(0,-1))+'<span class="ec-dots"><span>.</span><span>.</span><span>.</span></span>':esc(t);if(st)ov.className=ov.className.replace(/\b(calling|ringing|incoming|connecting|live)\b/g,'').replace(/\s+/g,' ').trim()+' '+st}
let tmr,rb;const ringback=on=>{clearInterval(rb);if(on){const f=()=>{beep();setTimeout(beep,260)};f();rb=setInterval(f,2600)}};
function startTimer(){clearInterval(tmr);const t0=Date.now();tmr=setInterval(()=>{const e=$$('#ecs');if(e)e.textContent=dur(Math.round((Date.now()-t0)/1000))},1000)}
const cw=(b,l)=>`<div class="ec-cw">${b}<span>${l}</span></div>`;
const live=cw(`<button class="ec-ib" onclick="Echo.mute('a',this)" aria-label="Mute">${ic('mic',24)}</button>`,'Mute');
const endB=cw(`<button class="ec-ib no" onclick="Echo.hang()" aria-label="End call">${ic('phone',24)}</button>`,'End');
const camB=()=>cw(`<button class="ec-ib" onclick="Echo.mute('v',this)" aria-label="Camera">${ic('cam',24)}</button>`,'Camera')+(TOUCH?cw(`<button class="ec-ib" onclick="Echo.flip(this)" aria-label="Flip camera">${ic('flip',24)}</button>`,'Flip'):'');
Echo.mute=(k,b)=>{if(!loc)return;const ts=k==='a'?loc.getAudioTracks():loc.getVideoTracks();ts.forEach(t=>t.enabled=!t.enabled);const off=!!(ts[0]&&!ts[0].enabled);b.classList.toggle('on',off);b.setAttribute('aria-pressed',off);const l=b.parentNode.querySelector('span');if(l)l.textContent=k==='a'?(off?'Unmute':'Mute'):(off?'Camera off':'Camera');buzz(8)};
let face='user';Echo.flip=async()=>{if(!loc||!pc)return;const nf=face==='user'?'environment':'user';try{const x=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:nf}}}),nt=x.getVideoTracks()[0],ot=loc.getVideoTracks()[0],sn=pc.getSenders().find(q=>q.track&&q.track.kind==='video');if(sn)await sn.replaceTrack(nt);if(ot){loc.removeTrack(ot);ot.stop()}loc.addTrack(nt);face=nf;const lv=$$('#elv');lv.srcObject=loc;lv.style.transform=nf==='user'?'scaleX(-1)':'none'}catch(e){bad('Couldn’t switch camera')}};
Echo.hang=()=>{if(call)api('echoCallEnd',{id:call.id,secs:call.t0?Math.round((Date.now()-call.t0)/1000):0}).catch(()=>{});cleanup()};
async function media(kind){try{return await navigator.mediaDevices.getUserMedia({audio:true,video:kind==='video'?{facingMode:'user'}:false})}catch(e){bad('Allow microphone'+(kind==='video'?' and camera':'')+' access');return null}}
function newPC(){pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.ontrack=e=>{$$('#erv').srcObject=e.streams[0]};loc.getTracks().forEach(t=>pc.addTrack(t,loc));
  pc.onconnectionstatechange=()=>{if(!pc)return;if(pc.connectionState==='connected'){if(call)call.t0=call.t0||Date.now();setStat('CONNECTED','live');setTimeout(startTimer,900)}if(pc.connectionState==='failed'){bad('Call failed','This network may block peer-to-peer calls');Echo.hang()}}}
async function startCall(uid,kind,peer){
  if(call||inc)return;if(!window.RTCPeerConnection)return bad('Calls aren’t supported in this browser');
  const p=peer||(E.convos.find(c=>c.peer.uid===uid)||{}).peer||E.res.find(x=>x.uid===uid)||(E.calls.find(c=>c.peer.uid===uid)||{}).peer||{uid,name:'Member'};
  loc=await media(kind);if(!loc)return;showCall(p,'CALLING…',kind,endB,'calling');newPC();
  try{await pc.setLocalDescription(await pc.createOffer());await gathered(pc);const r=await api('echoCallStart',{to:uid,kind,offer:JSON.stringify(pc.localDescription)});
    call={id:r.id,role:'caller',peer:p,kind};answered=false;ringback(true);ct=setTimeout(()=>{if(call&&!answered){island('info','No answer');Echo.hang()}},45000)}catch(e){bad(e.message);cleanup()}}
function handleCall(c){
  if(!c)return;
  if(call&&c.id===call.id){
    if(c.status==='ringing'&&c.role==='caller'&&c.ringing&&!answered)setStat('RINGING…','ringing');
    if(c.status==='active'&&c.role==='caller'&&c.answer&&!answered){answered=true;clearTimeout(ct);ringback(false);setStat('CONNECTING…','connecting');ctl(live+(call.kind==='video'?camB():'')+endB);pc.setRemoteDescription(JSON.parse(c.answer)).catch(()=>Echo.hang())}
    if(c.status==='ended'||c.status==='declined'){island('info',c.status==='declined'?'Call declined':'Call ended');cleanup()}
  }else if(!call&&!inc&&c.role==='callee'&&c.status==='ringing'){
    inc=c;ring(true);buzz([300,200,300,200,300]);showCall(c.peer,(c.kind==='video'?'INCOMING VIDEO CALL':'INCOMING VOICE CALL'),'voice',cw(`<button class="ec-ib no" onclick="Echo.decline()" aria-label="Decline">${ic('x',24)}</button>`,'Decline')+cw(`<button class="ec-ib ok" onclick="Echo.accept()" aria-label="Accept">${ic('phone',24)}</button>`,'Accept'),'incoming');
    try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(nm(c.peer)+' is calling')}catch(e){}
  }else if(inc&&c.id===inc.id&&c.status!=='ringing'){inc=null;ring(false);ov.className=''}}
Echo.decline=()=>{wake(false);ring(false);if(inc)api('echoCallEnd',{id:inc.id}).catch(()=>{});inc=null;ov.className=''};
Echo.accept=async()=>{const c=inc;ring(false);inc=null;loc=await media(c.kind);if(!loc){api('echoCallEnd',{id:c.id}).catch(()=>{});ov.className='';return}
  showCall(c.peer,'CONNECTING…',c.kind,live+(c.kind==='video'?camB():'')+endB,'connecting');newPC();
  try{await pc.setRemoteDescription(JSON.parse(c.offer));await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);await api('echoCallAnswer',{id:c.id,answer:JSON.stringify(pc.localDescription)});call={id:c.id,role:'callee',peer:c.peer,kind:c.kind}}catch(e){bad('Couldn’t join the call');cleanup()}};
function cleanup(){wake(false);clearTimeout(ct);clearInterval(tmr);ringback(false);ring(false);try{pc&&pc.close()}catch(e){}if(loc)loc.getTracks().forEach(t=>t.stop());pc=loc=call=null;answered=false;$$('#erv').srcObject=null;ov.className='';inbox().then(()=>{if(E.tab==='calls')rl();else if(E.peer&&$$('#ecm'))rr()})}


/* ── groups ── */
let GP={};
function gpOpen(mode,gid){GP={mode,gid,join:'approve',sel:{},res:[],pool:{},q:''};
  modal(`<h2>${mode==='new'?'New group':'Add people'}</h2>${mode==='new'?`<label>Group name</label><input id="gn" maxlength="40" placeholder="e.g. Family, Team ASAX" autocomplete="off"><label>Who can join with the link</label><div class="ec-seg" id="gj"><button class="on" onclick="Echo.gj('approve')">Admin approval</button><button onclick="Echo.gj('open')">Anyone with the link</button></div>`:''}<label>Add people</label><input id="gq" placeholder="Search name, email or @username" oninput="Echo.gs(this.value)" autocomplete="off"><div class="ec-chips" id="gch"></div><div class="ec-pk" id="gl"></div><div style="display:flex;gap:10px;margin-top:18px"><button class="btn ghost" style="flex:1" onclick="closeModal()">Cancel</button><button class="btn primary" style="flex:1" id="gok" onclick="Echo.gdone()">${mode==='new'?'Create group':'Add'}</button></div>`);gpList();setTimeout(()=>{const n=$$('#gn')||$$('#gq');n&&n.focus()},60)}
function gpList(){const l=$$('#gl');if(!l)return;const base=GP.q?GP.res:E.convos.filter(c=>!c.peer.group).map(c=>c.peer);GP.pool={};base.forEach(p=>GP.pool[p.uid]=p);Object.values(GP.sel).forEach(p=>GP.pool[p.uid]=p);
  l.innerHTML=base.filter(p=>p.uid!==ME.uid).map(p=>`<div class="ec-row" role="button" tabindex="0" onclick="Echo.gt('${p.uid}')"><span class="ec-ck${GP.sel[p.uid]?' on':''}">${GP.sel[p.uid]?ic('check',13):''}</span>${av(p,36)}<span class="m"><b>${esc(nm(p))}</b><span>${esc('@'+(p.username||''))}</span></span></div>`).join('')||'<div class="empty" style="padding:14px 0">'+(GP.q?'No one found':'Search to add people')+'</div>';
  $$('#gch').innerHTML=Object.values(GP.sel).map(p=>`<span>${esc(nm(p))}<button onclick="Echo.gt('${p.uid}')" aria-label="Remove">✕</button></span>`).join('');hydratePhotos()}
let GI=null;
function ginfoUI(d){const g=d.group,admin=g.role==='owner'||g.role==='admin',link=location.origin+location.pathname+'#echojoin='+g.code;GI={g,link};
  const mem=d.members.map(p=>{const me=p.uid===ME.uid,own=g.role==='owner';return `<div class="ec-row" style="cursor:default">${av(p,38)}<span class="m"><b>${esc(nm(p))}${me?' (you)':''}</b><span>${esc('@'+(p.username||''))}${p.online?' · online':''}</span></span>${p.role!=='member'?`<span class="ec-tag">${p.role}</span>`:''}${!me&&own&&p.role!=='owner'?`<button class="btn ghost mini" onclick="Echo.grole('${g.id}','${p.uid}',${p.role==='admin'?0:1})">${p.role==='admin'?'Demote':'Make admin'}</button>`:''}${!me&&admin&&p.role!=='owner'&&(own||p.role==='member')?`<button class="ec-ib" style="width:30px;height:30px" onclick="Echo.grm('${g.id}','${p.uid}')" aria-label="Remove">${ic('x',14)}</button>`:''}</div>`}).join('');
  const req=d.pending.length?`<label>Join requests (${d.pending.length})</label>`+d.pending.map(p=>`<div class="ec-row" style="cursor:default">${av(p,38)}<span class="m"><b>${esc(nm(p))}</b><span>${esc('@'+(p.username||''))}</span></span><button class="ec-ib ok" style="width:32px;height:32px" onclick="Echo.gap('${g.id}','${p.uid}',1)" aria-label="Approve">${ic('check',15)}</button><button class="ec-ib no" style="width:32px;height:32px" onclick="Echo.gap('${g.id}','${p.uid}',0)" aria-label="Decline">${ic('x',15)}</button></div>`).join(''):'';
  modal(`<div style="text-align:center">${av(g,80)}<h2 style="margin-top:12px">${esc(g.name)}</h2><p class="sub">${g.count} members · ${g.join==='open'?'Anyone with the link can join':'Joining needs admin approval'}</p></div>
  ${admin?`<label>Group name</label><div style="display:flex;gap:8px"><input id="grn" value="${esc(g.name)}" maxlength="40"><button class="btn mini" onclick="Echo.gset('${g.id}',{name:document.querySelector('#grn').value})">Save</button></div><label>Join setting</label><div class="ec-seg"><button class="${g.join==='approve'?'on':''}" onclick="Echo.gset('${g.id}',{join:'approve'})">Admin approval</button><button class="${g.join==='open'?'on':''}" onclick="Echo.gset('${g.id}',{join:'open'})">Anyone with the link</button></div>`:''}
  <label>Invite link</label><input readonly value="${esc(link)}" onclick="this.select()"><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn mini" onclick="Echo.gcopy(this)">Copy</button><button class="btn ghost mini" onclick="Echo.gshare()">Share</button>${admin?`<button class="btn ghost mini" onclick="Echo.gset('${g.id}',{reset:1})">Reset link</button>`:''}</div>
  ${req}<label>Members</label><div class="ec-pk" style="max-height:260px">${mem}</div>
  <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">${admin?`<button class="btn primary" style="flex:1" onclick="Echo.addPeople('${g.id}')">Add people</button>`:''}<button class="btn danger ghost" style="flex:1" onclick="Echo.gleave('${g.id}')">Leave group</button><button class="btn ghost" style="flex:1" onclick="closeModal()">Close</button></div>`);hydratePhotos();
  const c=E.convos.find(c=>c.peer.uid===g.id);if(c){c.peer=Object.assign(c.peer,{name:g.name,members:g.count,join:g.join,requests:d.pending.length});if(E.peer&&E.peer.uid===g.id){E.peer=c.peer;const t=$$('#ect');if(t)t.textContent=hdrTxt(E.peer)}rl()}}
Object.assign(Echo,{
  newGroup(){gpOpen('new')},addPeople(gid){gpOpen('add',gid)},
  gj(v){GP.join=v;document.querySelectorAll('#gj button').forEach((b,i)=>b.classList.toggle('on',(i===0)===(v==='approve')))},
  gt(uid){if(GP.sel[uid])delete GP.sel[uid];else if(GP.pool[uid])GP.sel[uid]=GP.pool[uid];gpList()},
  gs(v){GP.q=v.trim();clearTimeout(GP.t);if(!GP.q){GP.res=[];return gpList()}GP.t=setTimeout(async()=>{try{GP.res=(await api('echoSearch',{q:GP.q})).people||[]}catch(e){GP.res=[]}gpList()},250)},
  async gdone(){const uids=Object.keys(GP.sel),b=$$('#gok');
    try{if(GP.mode==='new'){const name=($$('#gn').value||'').trim();if(!name)return bad('Give the group a name');b.disabled=true;const r=await api('echoGroupCreate',{name,uids,join:GP.join});closeModal();E.convos.unshift({peer:r.group,last:r.last,unread:0});ok('Group created',name);await Echo.open(r.group.uid)}
      else{if(!uids.length)return bad('Pick at least one person');b.disabled=true;await api('echoGroupAdd',{id:GP.gid,uids});ok('Added',uids.length+' '+(uids.length>1?'people':'person'));Echo.ginfo(GP.gid)}}catch(e){bad(e.message);if(b)b.disabled=false}},
  async ginfo(gid){gid=gid||(E.peer&&E.peer.uid);if(!gid)return;try{ginfoUI(await api('echoGroupInfo',{id:gid}))}catch(e){bad(e.message)}},
  async gset(id,o){try{await api('echoGroupSet',Object.assign({id},o));if(o.reset)ok('Invite link reset','The old link no longer works');Echo.ginfo(id);inbox().then(rl)}catch(e){bad(e.message)}},
  async grole(id,uid,admin){try{await api('echoGroupRole',{id,uid,admin});Echo.ginfo(id)}catch(e){bad(e.message)}},
  async gap(id,uid,yes){try{await api('echoGroupApprove',{id,uid,yes});ok(yes?'Approved':'Declined');Echo.ginfo(id)}catch(e){bad(e.message)}},
  async grm(id,uid){if(!confirm('Remove this person from the group?'))return;try{await api('echoGroupRemove',{id,uid});Echo.ginfo(id)}catch(e){bad(e.message)}},
  async gleave(id){if(!confirm('Leave this group?'))return;try{await api('echoGroupRemove',{id,uid:ME.uid});closeModal();E.convos=E.convos.filter(c=>c.peer.uid!==id);delete E.msgs[id];if(E.peer&&E.peer.uid===id)E.peer=null;draw();ok('You left the group')}catch(e){bad(e.message)}},
  gcopy(b){copy(GI.link,b)},
  gshare(){if(navigator.share)navigator.share({title:'Join '+GI.g.name+' on ASAX Echo',url:GI.link}).catch(()=>{});else copy(GI.link)},
  async joinPreview(code){try{const r=await api('echoGroupPreview',{code});
    modal(`<div style="text-align:center">${av({name:r.name,group:true},80)}<h2 style="margin-top:12px">${esc(r.name)}</h2><p class="sub">Group · ${r.count} members<br>${r.join==='open'?'Anyone with the link can join':'An admin approves new members'}</p></div><div style="display:flex;gap:10px;margin-top:20px"><button class="btn ghost" style="flex:1" onclick="closeModal()">Not now</button>${r.state==='member'?`<button class="btn primary" style="flex:1" onclick="closeModal();Echo.openG('${r.id}')">Open chat</button>`:r.state==='pending'?`<button class="btn primary" style="flex:1" disabled>Request sent</button>`:`<button class="btn primary" style="flex:1" onclick="Echo.joinGo('${esc(code)}')">${r.join==='open'?'Join group':'Request to join'}</button>`}</div>`)}catch(e){bad(e.message)}},
  async joinGo(code){try{const r=await api('echoGroupJoin',{code});closeModal();if(r.status==='requested')return island('ok','Request sent','An admin will approve you');ok('You joined the group');await inbox();Echo.openG(r.id)}catch(e){bad(e.message)}},
  async openG(id){if(!E.convos.some(c=>c.peer.uid===id))await inbox();draw();Echo.open(id)}
});
let PJ=null;
setInterval(()=>{const m=/^#echojoin=([a-f0-9]{8,32})$/i.exec(location.hash);if(!m||!TOKEN||!ME)return;PJ=m[1].toLowerCase();history.replaceState(null,'','#echo');if(E.prof&&E.prof.username&&$$('#echo')){const c=PJ;PJ=null;Echo.joinPreview(c)}else go('echo')},700);
function afterBoot(){if(PJ&&E.prof&&E.prof.username){const c=PJ;PJ=null;setTimeout(()=>Echo.joinPreview(c),300)}}

/* ── polling: always on while signed in (so incoming calls ring anywhere), faster inside Echo ── */
let busyP=false;
async function poll(){
  if(!TOKEN||!ME||busyP||!E.prof||!E.prof.username)return;busyP=true;
  try{const r=await api('echoPoll',{since:E.since,peer:E.peer?E.peer.uid:''});
    (r.msgs||[]).forEach(m=>{const other=isG(m.to)?m.to:(m.from===ME.uid?m.to:m.from);const L=E.msgs[other]=E.msgs[other]||[];const i=L.findIndex(x=>x.id===m.id);if(i>=0)L[i]=m;else if(m.from!==ME.uid||!L.some(x=>x.pending)){L.push(m)}
      
      if(m.from!==ME.uid){let c=E.convos.find(c=>c.peer.uid===other);const open=E.peer&&E.peer.uid===other&&$$('#echo')&&!document.hidden;if(!c){c={peer:m.peer||{uid:other,name:'Member'},last:m,unread:0};E.convos.unshift(c)}if(i<0||(c.last&&c.last.id===m.id)){c.last=m;if(m.peer)c.peer=m.peer}
        if(!open&&i<0&&m.type!=='sys'){c.unread=(c.unread||0)+1;island('info',nm(c.peer)+(m.fromName?' · '+m.fromName.split(' ')[0]:''),m.type==='voice'?'🎤 Voice note':m.text)}else if(open&&i<0)api('echoRead',{peer:other}).catch(()=>{})}});
    if(r.msgs&&r.msgs.length){E.convos.sort((a,b)=>(b.last?b.last.ts:0)-(a.last?a.last.ts:0));if($$('#echo')){rl();rr()}}
    const t=$$('#ect');if(t&&E.peer){if(r.peerOnline!==undefined)E.peer.online=r.peerOnline;t.textContent=r.typing?'typing…':hdrTxt(E.peer);typeB(!!r.typing)}
    if(r.now)E.since=r.now;handleCall(r.call)}catch(e){}busyP=false}
let pT=0;setInterval(()=>{if(document.hidden&&!inc&&!call)return;if(!inc&&!call&&!$$('#echo')&&(++pT%4))return;poll()},2200);   /* fast inside Echo or a call, ~9 s elsewhere; a push triggers an instant poll */
addEventListener('asax-push',e=>{const k=e.detail&&e.detail.kind;if(k==='call'||k==='callend'||k==='echo')poll()});
setInterval(async()=>{if(!$$('#echo')||!E.prof||!E.prof.username||document.hidden)return;const ids=[...new Set(E.convos.map(c=>c.peer.uid).concat(E.calls.map(c=>c.peer.uid)).concat(E.peer?[E.peer.uid]:[]))].filter(u=>u[0]!=='G').slice(0,40);if(!ids.length)return;
  try{const r=(await api('echoPresence',{uids:ids})).online||{};E.convos.forEach(c=>{if(r[c.peer.uid]!==undefined)c.peer.online=r[c.peer.uid]});E.calls.forEach(c=>{if(r[c.peer.uid]!==undefined)c.peer.online=r[c.peer.uid]});if(E.peer&&r[E.peer.uid]!==undefined){E.peer.online=r[E.peer.uid];const t=$$('#ect');if(t)t.textContent=hdrTxt(E.peer)}if(E.tab!=='dial'&&!E.q)rl()}catch(e){}},12000);
})();
