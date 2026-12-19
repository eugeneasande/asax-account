/* ASAX ECHO — chat, voice notes, voice/video calls, call log, dialer + usernames for ASAX ACCOUNT.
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
const P={chat:'<path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-8l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z"/>',phone:'<path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',cam:'<path d="M3 7h12a2 2 0 012 2v6a2 2 0 01-2 2H3zM17 11l4-3v8l-4-3"/>',mic:'<path d="M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3"/>',send:'<path d="M4 12l16-8-6 16-3-7z"/>',play:'<path d="M8 5l11 7-11 7z" style="fill:currentColor"/>',pause:'<path d="M7 5h3v14H7zM14 5h3v14h-3z" style="fill:currentColor"/>',stop:'<path d="M7 7h10v10H7z" style="fill:currentColor"/>',dial:'<circle cx="6" cy="5" r="1.500"/><circle cx="12" cy="5" r="1.500"/><circle cx="18" cy="5" r="1.500"/><circle cx="6" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="18" cy="12" r="1.500"/><circle cx="12" cy="19" r="1.500"/>',log:'<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>',back:'<path d="M15 5l-7 7 7 7"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.500-4.500"/>',in:'<path d="M19 5L6 18M6 8v10h10"/>',out:'<path d="M6 18L19 5M9 5h10v10"/>',off:'<path d="M3 3l18 18M12 3a3 3 0 013 3v6M9 9v3a3 3 0 005 2M5 11a7 7 0 0011 5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
const ic=(k,s)=>I(P[k],s);
const nm=p=>(p&&(p.name||p.username))||'Member';
const PH={},PV={},PF=new Set();
const av=(p,s=40)=>{if(p&&p.uid&&p.ph!==undefined)PV[p.uid]=p.ph;return `<span class="avatar ecav" data-u="${esc((p&&p.uid)||'')}" style="width:${s}px;height:${s}px;font-size:${Math.round(s*.36)}px;flex:none"><b style="font-weight:600">${esc(ini(nm(p)))}</b>${p&&p.online?'<i class="ecd"></i>':''}</span>`};
function hydratePhotos(){document.querySelectorAll('.ecav[data-u]').forEach(el=>{const u=el.dataset.u;if(!u)return;if(u===ME.uid&&PV[u]===undefined)PV[u]=ME.ph||'';const c=PH[u];
  if(c&&c.url){el.style.backgroundImage='url('+c.url+')';const b=el.querySelector('b');if(b)b.style.display='none'}
  else if(PV[u]&&!PF.has(u)){PF.add(u);api('echoPhoto',{uid:u}).then(r=>{PH[u]={v:r.ph,url:r.data};hydratePhotos()}).catch(()=>{PH[u]={}})}})}
const hdrTxt=p=>'@'+(p.username||'')+(p.online?' · Online':' · Offline');
const dur=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');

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
  await inbox();draw()}
async function inbox(){try{const r=await api('echoInbox');E.convos=r.convos||[];E.calls=r.calls||[];E.dials=r.dials||[];E.since=r.now||Date.now()}catch(e){}}
function claimUI(msg){
  const el=$$('#echo');el.style.display='block';
  el.innerHTML=`<div class="auth"><div class="card center"><div class="tile" style="margin:0 auto 16px">@</div><h1 style="font-size:28px">Pick your Echo username</h1><p class="sub">People can find you by username or email, and dial you with your Echo number.</p><label>Username</label><input id="ecu" maxlength="20" placeholder="e.g. kamau_254" autocomplete="off" value="${esc((ME.firstName||'').toLowerCase())}"><p class="err" style="color:var(--danger);font-size:13px;margin-top:8px;min-height:18px">${esc(msg||'')}</p><button class="btn primary block" id="ecg">Claim username</button></div></div>`;
  const go1=async()=>{const u=$$('#ecu').value.trim().toLowerCase();if(!/^[a-z0-9_.]{3,20}$/.test(u))return claimUI('3–20 letters, numbers, _ or .');
    try{E.prof=await busy($$('#ecg'),'Claiming…',()=>api('echoClaim',{username:u}));el.style.display='';ok('You are @'+E.prof.username,'Echo number '+E.prof.dial);await inbox();draw()}catch(e){claimUI(e.message)}};
  $$('#ecg').onclick=go1;$$('#ecu').onkeydown=e=>{if(e.key==='Enter')go1()}}

/* ── drawing ── */
function draw(){const el=$$('#echo');if(!el||!E.prof||!E.prof.username)return;el.style.display='';el.classList.toggle('in',!!E.peer);
  const un=E.convos.reduce((a,c)=>a+(c.unread||0),0);
  el.innerHTML=`<div class="ec-l"><div class="ec-me">${av(ME,38)}<div style="flex:1;min-width:0"><b>@${esc(E.prof.username)}</b><span>ECHO ${esc(E.prof.dial||'')}</span></div></div>
  <div class="ec-tabs">${[['chats','chat','Chats'+(un?' · '+un:'')],['calls','log','Calls'],['dial','dial','Dial']].map(t=>`<button class="${E.tab===t[0]?'on':''}" onclick="Echo.tab('${t[0]}')">${ic(t[1],16)}${t[2]}</button>`).join('')}</div>
  <div class="ec-sc" id="ecl">${left()}</div></div><div class="ec-r" id="ecr">${right()}</div>`;
  hydratePhotos();const m=$$('#ecm');if(m)m.scrollTop=m.scrollHeight}
function left(){
  if(E.tab==='chats'){
    const q=`<label class="ec-q">${ic('search',16)}<input id="ecq" placeholder="Search name, email, @username" value="${esc(E.q)}" oninput="Echo.search(this.value)" autocomplete="off"></label>`;
    if(E.q.trim())return q+(E.res.length?E.res.map(p=>row(p,'@'+(p.username||'')+(p.dial?' · '+p.dial:''),'',`Echo.open('${p.uid}')`)).join(''):'<div class="empty">No one found</div>');
    return q+(E.convos.length?E.convos.map(c=>row(c.peer,c.last?(c.last.type==='voice'?'🎤 Voice note':c.last.text):'Say hello',c.unread?`<i class="ec-bd">${c.unread}</i>`:'',`Echo.open('${c.peer.uid}')`,E.peer&&E.peer.uid===c.peer.uid)).join(''):'<div class="empty">No chats yet.<br>Search someone above.</div>')}
  if(E.tab==='calls')return E.calls.length?E.calls.map(c=>row(c.peer,`<span style="color:${c.status==='missed'?'var(--danger)':'var(--text-3)'}">${ic(c.dir==='in'?'in':'out',12)} ${c.kind==='video'?'Video':'Voice'} · ${c.status==='done'?dur(c.secs||0):c.status} · ${ago(c.ts)}</span>`,`<button class="ec-ib" onclick="event.stopPropagation();Echo.call('${c.peer.uid}','${c.kind}')">${ic(c.kind==='video'?'cam':'phone',16)}</button>`,`Echo.open('${c.peer.uid}')`)).join(''):'<div class="empty">No calls yet</div>';
  return `<div class="ec-pad"><input class="ec-disp" id="ecd" placeholder="username, email or number" value="${esc(E.dq)}" oninput="E_dq(this.value)" onkeydown="if(event.key==='Enter')Echo.dial('voice')" autocomplete="off"><div class="ec-dp">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k=>`<button onclick="Echo.key('${k}')">${k}</button>`).join('')}</div><div style="display:flex;gap:12px;justify-content:center;align-items:center"><button class="ec-ib" onclick="Echo.key('<')" aria-label="Delete">${ic('back',18)}</button><button class="ec-ib ok" style="width:60px;height:60px" onclick="Echo.dial('voice')" aria-label="Voice call">${ic('phone',24)}</button><button class="ec-ib go" style="width:60px;height:60px" onclick="Echo.dial('video')" aria-label="Video call">${ic('cam',24)}</button></div>
  <div class="mono" style="margin:22px 0 6px">Dial log</div>${E.dials.length?E.dials.map(d=>`<div class="ec-row" style="padding:9px 0" onclick="Echo.fill('${esc(d.q)}')"><div class="m"><b>${esc(d.q)}</b><span>${esc(d.kind)} · ${ago(d.ts)}</span></div></div>`).join(''):'<div class="empty" style="padding:8px 0">Nothing dialled yet</div>'}</div>`}
function row(p,sub,end,on,sel){return `<div class="ec-row${sel?' on':''}" role="button" tabindex="0" onclick="${on}" onkeydown="if(event.key==='Enter')${on}">${av(p,42)}<span class="m"><b>${esc(nm(p))}</b><span>${sub}</span></span>${end||''}</div>`}
function right(){
  const p=E.peer;if(!p)return `<div class="ec-empty"><div class="ec-ic">${ic('chat',30)}</div><h3>Echo</h3><p>Pick a chat or dial someone.</p></div>`;
  const L=E.msgs[p.uid]||[];
  return `<div class="ec-h"><button class="ec-ib ec-bk" onclick="Echo.close()">${ic('back',18)}</button>${av(p,40)}<div class="m"><b>${esc(nm(p))}</b><small id="ect">${esc(hdrTxt(p))}</small></div><button class="ec-ib" onclick="Echo.call('${p.uid}','voice')" aria-label="Voice call">${ic('phone',17)}</button><button class="ec-ib" onclick="Echo.call('${p.uid}','video')" aria-label="Video call">${ic('cam',17)}</button></div>
  <div class="ec-ms" id="ecm">${L.length?L.map(bub).join(''):'<div class="ec-empty">No messages yet. Say hello.</div>'}</div>
  <div class="ec-cb"><input id="eci" placeholder="Message" maxlength="1000" autocomplete="off" oninput="Echo.typing()" onkeydown="if(event.key==='Enter')Echo.send()"><button class="ec-ib${E.rec?' rec':''}" id="ecmic" onclick="Echo.rec()" aria-label="Voice note">${ic(E.rec?'stop':'mic',17)}</button><button class="ec-ib go" onclick="Echo.send()" aria-label="Send">${ic('send',17)}</button></div>`}
function bub(m){const me=m.from===ME.uid,t=new Date(m.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  if(m.type==='sys')return `<div class="ec-sys">${esc(m.text)}</div>`;
  if(m.type==='voice'){const pk=peaks(m.id);return `<div class="ec-b${me?' me':''}"><div class="ec-vn"><button class="pb" onclick="Echo.play('${esc(m.media)}',this)">${ic('play',14)}</button><div class="ec-wv" data-m="${esc(m.media)}">${pk.map(v=>`<i style="height:${Math.max(18,v*100)}%"></i>`).join('')}</div><span style="font:11px var(--mono)">${dur(m.secs||0)}</span></div><small>${t}${me&&m.read?' ✓✓':''}</small></div>`}
  return `<div class="ec-b${me?' me':''}">${esc(m.text).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">$1</a>')}<small>${t}${me?(m.pending?' …':m.read?' ✓✓':' ✓'):''}</small></div>`}
function peaks(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return Array.from({length:30},(_,i)=>{h=(h*1664525+1013904223)>>>0;return .25+.75*Math.abs(Math.sin(i*.5+(h%100)/30))})}
function hydrateWV(){}
window.E_dq=v=>{E.dq=v};

/* ── actions ── */
let st;const Echo=window.Echo={
  tab(t){E.tab=t;E.peer=null;draw();if(t!=='chats')inbox().then(()=>{const l=$$('#ecl');if(l&&E.tab===t)l.innerHTML=left()})},
  search(v){E.q=v;clearTimeout(st);st=setTimeout(async()=>{if(!v.trim()){E.res=[];return rl()}try{E.res=(await api('echoSearch',{q:v.trim()})).people||[]}catch(e){E.res=[]}rl()},250);if(!v.trim()){E.res=[];rl()}},
  async open(uid){let p=(E.convos.find(c=>c.peer.uid===uid)||{}).peer||E.res.find(x=>x.uid===uid)||(E.calls.find(c=>c.peer.uid===uid)||{}).peer;if(!p)return;
    E.tab='chats';E.peer=p;E.q='';E.res=[];draw();
    try{const r=await api('echoHistory',{peer:uid,before:0});E.msgs[uid]=(r.msgs||[]).sort((a,b)=>a.ts-b.ts)}catch(e){E.msgs[uid]=E.msgs[uid]||[]}
    const c=E.convos.find(c=>c.peer.uid===uid);if(c){c.unread=0;api('echoRead',{peer:uid}).catch(()=>{})}draw();setTimeout(()=>{const i=$$('#eci');i&&i.focus()},50)},
  close(){E.peer=null;draw()},
  async send(){const i=$$('#eci'),text=i&&i.value.trim();if(!text||!E.peer)return;i.value='';const to=E.peer.uid,tmp={id:'t'+Date.now(),from:ME.uid,to,type:'text',text,ts:Date.now(),pending:1};
    (E.msgs[to]=E.msgs[to]||[]).push(tmp);rr();try{const r=await api('echoSend',{to,type:'text',text});E.msgs[to]=E.msgs[to].filter(x=>x!==tmp).concat(r.msg);bump(to,r.msg)}catch(e){E.msgs[to]=E.msgs[to].filter(x=>x!==tmp);i.value=text;bad(e.message)}rr()},
  typing(){if(Date.now()-(Echo._t||0)>2500&&E.peer){Echo._t=Date.now();api('echoTyping',{to:E.peer.uid}).catch(()=>{})}},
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
  call:startCall
};
function rl(){const l=$$('#ecl');if(l&&E.tab!=='dial'){const q=$$('#ecq');const v=q?q.value:'',f=document.activeElement===q;l.innerHTML=left();const n=$$('#ecq');if(n){n.value=v;if(f)n.focus()}hydratePhotos()}}
function rr(){const r=$$('#ecr');if(!r)return;const i=$$('#eci'),v=i?i.value:'',f=document.activeElement===i;r.innerHTML=right();const n=$$('#eci');if(n){n.value=v;if(f)n.focus()}const m=$$('#ecm');if(m)m.scrollTop=m.scrollHeight;hydratePhotos()}
function bump(uid,msg){let c=E.convos.find(c=>c.peer.uid===uid);if(!c){c={peer:E.peer,last:msg,unread:0};E.convos.unshift(c)}c.last=msg;E.convos.sort((a,b)=>(b.last?b.last.ts:0)-(a.last?a.last.ts:0));if(E.tab==='chats')rl()}

/* ── calls (WebRTC) ── */
const ov=document.createElement('div');ov.id='ecall';
ov.innerHTML=`<video id="erv" autoplay playsinline></video><video id="elv" autoplay playsinline muted></video><div class="ec-o"><div class="ec-av" id="ecav"></div><h2 id="ecn"></h2><p id="ecs"></p><div class="ec-chip"><i></i>PEER-TO-PEER · ENCRYPTED</div></div><div class="ec-ct" id="ecc"></div>`;document.body.appendChild(ov);
let pc,loc,call=null,inc=null,answered=false,ct,ringI,ctx;
const beep=()=>{try{ctx=ctx||new AudioContext();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=720;g.gain.value=.06;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.3)}catch(e){}};
const ring=on=>{clearInterval(ringI);if(on){beep();ringI=setInterval(beep,1500)}};
const gathered=p=>new Promise(r=>{if(p.iceGatheringState==='complete')return r();const f=()=>{if(p.iceGatheringState==='complete'){p.removeEventListener('icegatheringstatechange',f);r()}};p.addEventListener('icegatheringstatechange',f);setTimeout(r,3500)});
function ctl(html){$$('#ecc').innerHTML=html}
function showCall(p,stat,kind,controls,state){ov.className='open '+kind+' '+(state||'calling');
  $$('#ecav').innerHTML='<div class="side">'+av(ME,84)+'<small>YOU</small></div><div class="ec-ln"></div><div class="side"><i class="rp"></i><i class="rp"></i><i class="rp"></i>'+av(p,104)+'<small>'+(p.online?'ONLINE':'ASAX')+'</small></div>';
  hydratePhotos();$$('#ecn').textContent=nm(p);setStat(stat);$$('#elv').srcObject=kind==='video'?loc:null;ctl(controls)}
function setStat(t,st){const e=$$('#ecs');e.innerHTML=/…$/.test(t)?esc(t.slice(0,-1))+'<span class="ec-dots"><span>.</span><span>.</span><span>.</span></span>':esc(t);if(st)ov.className=ov.className.replace(/\b(calling|ringing|incoming|connecting|live)\b/g,'').replace(/\s+/g,' ').trim()+' '+st}
let tmr,rb;const ringback=on=>{clearInterval(rb);if(on){const f=()=>{beep();setTimeout(beep,260)};f();rb=setInterval(f,2600)}};
function startTimer(){clearInterval(tmr);const t0=Date.now();tmr=setInterval(()=>{const e=$$('#ecs');if(e)e.textContent=dur(Math.round((Date.now()-t0)/1000))},1000)}
const live=`<button class="ec-ib" onclick="Echo.mute('a',this)" aria-label="Mute">${ic('mic',24)}</button>`;
const endB=`<button class="ec-ib no" onclick="Echo.hang()" aria-label="End">${ic('phone',24)}</button>`;
Echo.mute=(k,b)=>{if(!loc)return;const ts=k==='a'?loc.getAudioTracks():loc.getVideoTracks();ts.forEach(t=>t.enabled=!t.enabled);b.style.opacity=ts[0]&&ts[0].enabled?1:.45};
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
    if(c.status==='active'&&c.role==='caller'&&c.answer&&!answered){answered=true;clearTimeout(ct);ringback(false);setStat('CONNECTING…','connecting');ctl(live+(call.kind==='video'?`<button class="ec-ib" onclick="Echo.mute('v',this)">${ic('cam',24)}</button>`:'')+endB);pc.setRemoteDescription(JSON.parse(c.answer)).catch(()=>Echo.hang())}
    if(c.status==='ended'||c.status==='declined'){island('info',c.status==='declined'?'Call declined':'Call ended');cleanup()}
  }else if(!call&&!inc&&c.role==='callee'&&c.status==='ringing'){
    inc=c;ring(true);showCall(c.peer,(c.kind==='video'?'INCOMING VIDEO CALL':'INCOMING VOICE CALL'),'voice',`<button class="ec-ib no" onclick="Echo.decline()">${ic('x',24)}</button><button class="ec-ib ok" onclick="Echo.accept()">${ic('phone',24)}</button>`,'incoming');
    try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(nm(c.peer)+' is calling')}catch(e){}
  }else if(inc&&c.id===inc.id&&c.status!=='ringing'){inc=null;ring(false);ov.className=''}}
Echo.decline=()=>{ring(false);if(inc)api('echoCallEnd',{id:inc.id}).catch(()=>{});inc=null;ov.className=''};
Echo.accept=async()=>{const c=inc;ring(false);inc=null;loc=await media(c.kind);if(!loc){api('echoCallEnd',{id:c.id}).catch(()=>{});ov.className='';return}
  showCall(c.peer,'CONNECTING…',c.kind,live+(c.kind==='video'?`<button class="ec-ib" onclick="Echo.mute('v',this)">${ic('cam',24)}</button>`:'')+endB,'connecting');newPC();
  try{await pc.setRemoteDescription(JSON.parse(c.offer));await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);await api('echoCallAnswer',{id:c.id,answer:JSON.stringify(pc.localDescription)});call={id:c.id,role:'callee',peer:c.peer,kind:c.kind}}catch(e){bad('Couldn’t join the call');cleanup()}};
function cleanup(){clearTimeout(ct);clearInterval(tmr);ringback(false);ring(false);try{pc&&pc.close()}catch(e){}if(loc)loc.getTracks().forEach(t=>t.stop());pc=loc=call=null;answered=false;$$('#erv').srcObject=null;ov.className='';inbox().then(()=>{if(E.tab==='calls')rl()})}

/* ── polling: always on while signed in (so incoming calls ring anywhere), faster inside Echo ── */
let busyP=false;
async function poll(){
  if(!TOKEN||!ME||busyP||!E.prof||!E.prof.username)return;busyP=true;
  try{const r=await api('echoPoll',{since:E.since,peer:E.peer?E.peer.uid:''});
    (r.msgs||[]).forEach(m=>{const other=m.from===ME.uid?m.to:m.from;const L=E.msgs[other]=E.msgs[other]||[];const i=L.findIndex(x=>x.id===m.id);if(i>=0)L[i]=m;else if(m.from!==ME.uid||!L.some(x=>x.pending)){L.push(m)}
      
      if(m.from!==ME.uid){let c=E.convos.find(c=>c.peer.uid===other);const open=E.peer&&E.peer.uid===other&&$$('#echo')&&!document.hidden;if(!c){c={peer:m.peer||{uid:other,name:'Member'},last:m,unread:0};E.convos.unshift(c)}c.last=m;if(!open&&i<0){c.unread=(c.unread||0)+1;island('info',nm(c.peer),m.type==='voice'?'🎤 Voice note':m.text)}else if(open)api('echoRead',{peer:other}).catch(()=>{})}});
    if(r.msgs&&r.msgs.length){E.convos.sort((a,b)=>(b.last?b.last.ts:0)-(a.last?a.last.ts:0));if($$('#echo')){rl();rr()}}
    const t=$$('#ect');if(t&&E.peer)if(r.peerOnline!==undefined)E.peer.online=r.peerOnline;t.textContent=r.typing?'typing…':hdrTxt(E.peer);
    if(r.now)E.since=r.now;handleCall(r.call)}catch(e){}busyP=false}
setInterval(()=>{if(!document.hidden||inc||call)poll()},2200);
setInterval(async()=>{if(!$$('#echo')||!E.prof||!E.prof.username||document.hidden)return;const ids=[...new Set(E.convos.map(c=>c.peer.uid).concat(E.calls.map(c=>c.peer.uid)).concat(E.peer?[E.peer.uid]:[]))].slice(0,40);if(!ids.length)return;
  try{const r=(await api('echoPresence',{uids:ids})).online||{};E.convos.forEach(c=>{if(r[c.peer.uid]!==undefined)c.peer.online=r[c.peer.uid]});E.calls.forEach(c=>{if(r[c.peer.uid]!==undefined)c.peer.online=r[c.peer.uid]});if(E.peer&&r[E.peer.uid]!==undefined){E.peer.online=r[E.peer.uid];const t=$$('#ect');if(t)t.textContent=hdrTxt(E.peer)}if(E.tab!=='dial'&&!E.q)rl()}catch(e){}},12000);
})();
