/* ASAX MAIL v2 · multi-address, attachments. Visible only when ASAX FINANCE is linked and ASAX PAY is on. */
(function(){
if(window.__asaxMail)return;window.__asaxMail=1;
const css=`
.mx{display:grid;grid-template-columns:minmax(270px,340px) 1fr;gap:14px;align-items:start}
.mx-tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 14px}
.mx-tabs button,.mx-bx button{display:inline-flex;align-items:center;gap:7px;background:none;border:1px solid var(--rim);color:var(--text-2);padding:7px 13px;border-radius:999px;cursor:pointer;font-size:13px;transition:.2s var(--ease)}
.mx-tabs button:hover,.mx-bx button:hover{color:var(--text);border-color:var(--rim-hi)}.mx-tabs button.on,.mx-bx button.on{background:rgba(127,127,140,.16);color:var(--text);border-color:var(--rim-hi)}
.mx-tabs em,.mx-bx em{font:600 10px var(--mono);font-style:normal;padding:1px 6px;border-radius:99px;background:var(--lumen);color:var(--void)}
.mx-bx{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.mx-bx button{font:500 12px var(--mono);padding:6px 12px}.mx-bx .mx-mg{margin-left:auto;border-style:dashed}
.mx-tabs .mx-q{flex:1;min-width:150px;margin-left:auto;max-width:260px}.mx-tabs .mx-q input{padding:8px 14px;border-radius:999px;font-size:13px}
.mx-l{padding:8px;max-height:calc(100vh - 340px);min-height:300px;overflow:auto}
.mx-i{display:flex;gap:11px;padding:12px 10px;border-radius:14px;cursor:pointer;position:relative;transition:background .2s var(--ease)}
.mx-i:hover{background:rgba(127,127,140,.08)}.mx-i.on{background:rgba(127,127,140,.15);box-shadow:0 0 0 1px var(--rim) inset}
.mx-av{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid var(--rim-hi);background:linear-gradient(145deg,rgba(127,127,140,.3),rgba(127,127,140,.06));display:grid;place-items:center;font:600 12.5px var(--sans)}
.mx-m{min-width:0;flex:1}.mx-t{display:flex;justify-content:space-between;gap:8px}
.mx-t b{font-weight:500;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-2)}.mx-t span{font:400 11px var(--mono);color:var(--text-3);flex:none}
.mx-s,.mx-p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mx-s{font-size:13.5px;color:var(--text-2)}.mx-p{font-size:12.5px;color:var(--text-3)}
.mx-i.un .mx-t b,.mx-i.un .mx-s{color:var(--text);font-weight:650}
.mx-i.un::before{content:"";position:absolute;left:1px;top:50%;margin-top:-3px;width:6px;height:6px;border-radius:50%;background:var(--lumen);box-shadow:0 0 10px var(--lumen)}
.mx-st{position:absolute;right:10px;bottom:10px;font-style:normal;font-size:12px;color:#ffd98a}.mx-pc{font-style:normal;margin-left:4px;font-size:11px;color:var(--text-3)}
.mx-ad{display:inline-block;font:500 10px var(--mono);letter-spacing:.04em;padding:1px 7px;border-radius:99px;border:1px solid var(--rim);color:var(--text-3);margin-left:6px;vertical-align:2px}
.mx-rd{padding:26px;min-height:320px}.mx-rd h2{font-size:22px;line-height:1.25;word-break:break-word}
.mx-meta{display:flex;gap:12px;align-items:center;margin:16px 0;padding:14px 0;border-top:1px solid var(--rim);border-bottom:1px solid var(--rim)}
.mx-meta b{display:block;font-weight:600}.mx-meta span{font-size:13px;color:var(--text-3);word-break:break-all}
.mx-body{white-space:pre-wrap;word-break:break-word;line-height:1.7;font-size:15px;color:var(--text);margin-top:6px}.mx-body a{color:var(--text);text-decoration:underline;text-underline-offset:3px}
.mx-note{padding:14px 16px;border:1px dashed rgba(255,217,138,.45);border-radius:14px;color:#ffd98a;font-size:13.5px;margin:6px 0}.mx-note .btn{margin-top:10px}
.mx-att{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-top:20px}
.mx-atc{display:flex;align-items:center;gap:12px;padding:10px;border:1px solid var(--rim);border-radius:16px;background:rgba(127,127,140,.05)}
.mx-fi{flex:none;width:48px;height:48px;border-radius:12px;border:1px solid var(--rim-hi);display:grid;place-items:center;font:600 10.5px var(--mono);letter-spacing:.04em;color:var(--text-2);background:linear-gradient(145deg,rgba(127,127,140,.25),rgba(127,127,140,.05))}
.mx-th{flex:none;width:48px;height:48px;border-radius:12px;object-fit:cover;cursor:zoom-in;border:1px solid var(--rim-hi)}
.mx-an{min-width:0;flex:1}.mx-an b{display:block;font-weight:550;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mx-an span{font-size:12px;color:var(--text-3)}
.mx-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.mx-act .btn,.mx-ch .btn{padding:8px 14px;font-size:13px}.mx-act svg,.btn svg.mxi{width:15px;height:15px}
.mx-back{display:none}.mx-empty{display:grid;place-items:center;text-align:center;color:var(--text-3);min-height:300px}.mx-empty svg{width:46px;height:46px;margin-bottom:10px;opacity:.5}
.mx-claim{display:flex;align-items:center;gap:8px}.mx-claim span{font:500 13px var(--mono);color:var(--text-2);white-space:nowrap}
.mx-hd{display:flex;gap:12px;align-items:flex-end;justify-content:space-between}
.modal .card.mx-comp{max-width:680px;max-height:92vh;overflow:auto}
textarea.mx-ta{width:100%;min-height:200px;resize:vertical;background:color-mix(in srgb,var(--void) 55%,transparent);border:1px solid var(--rim);border-radius:13px;padding:13px 15px;outline:0;font:inherit;color:inherit;line-height:1.6;transition:.5s var(--ease)}
textarea.mx-ta:focus{border-color:var(--rim-hi);box-shadow:0 0 0 1px var(--rim-hi)}
select.mx-sel{width:100%;background:color-mix(in srgb,var(--void) 55%,transparent);border:1px solid var(--rim);border-radius:13px;padding:13px 15px;font:inherit;color:inherit;outline:0}
.mx-fl{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.mx-fc{display:inline-flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;border:1px solid var(--rim);border-radius:999px;font-size:12.5px;color:var(--text-2)}
.mx-fc button{background:none;border:0;color:var(--text-3);cursor:pointer;font-size:15px;line-height:1;padding:0 4px}
.mx-cf{display:flex;gap:10px;justify-content:flex-end;margin-top:20px;flex-wrap:wrap;align-items:center}.mx-cf .sp1{margin-right:auto}
.mx-mr{display:flex;gap:10px;align-items:flex-end;padding:12px 0;border-bottom:1px solid var(--rim)}.mx-mr input{margin-top:8px;padding:9px 12px;font-size:13.5px}
.mx-rpw{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
.mx-rpw select{width:auto;padding:8px 12px;font-size:13px}.mx-mr{flex-wrap:wrap}
.mx-pol{font:500 10.5px var(--mono);letter-spacing:.04em;margin-left:6px}.mx-pol.y{color:var(--ok)}.mx-pol.n{color:var(--danger)}
.mx-lb{max-width:min(92vw,900px);max-height:88vh;display:block;border-radius:16px}
#navMail em{font:600 9px var(--mono);font-style:normal;margin-left:6px;padding:1px 6px;border-radius:99px;background:var(--lumen);color:var(--void)}
@media(max-width:860px){.mx{grid-template-columns:1fr}.mx.open .mx-l,.mx:not(.open) .mx-r{display:none}.mx-back{display:inline-flex}.mx-l{max-height:none}.mx-rd{padding:20px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const S=d=>'<svg class="mxi" viewBox="0 0 24 24">'+d+'</svg>';
const I={pen:S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),mail:S('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>'),star:S('<path d="M12 3.5l2.7 5.600 6.100.8-4.500 4.300 1.100 6.100L12 17.300l-5.400 3 1.100-6.100L3.200 9.900l6.100-.8z"/>'),
 trash:S('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>'),back:S('<path d="M15 5l-7 7 7 7"/>'),reply:S('<path d="M10 8L4 13l6 5M4 13h10a6 6 0 016 6"/>'),undo:S('<path d="M9 8L4 13l5 5M4 13h11a5 5 0 010 10"/>'),clip:S('<path d="M20 11.500l-8.200 8.200a5 5 0 01-7-7L13.500 4a3.300 3.300 0 014.700 4.700L9.600 17.300a1.700 1.700 0 01-2.400-2.400L15 7"/>')};
const BOXES=[['in','Inbox'],['star','Starred'],['out','Sent'],['draft','Drafts'],['trash','Trash']];
const MS={ready:false,locked:false,err:'',handle:'',address:'',domain:'mail.asax.co.ke',admin:false,max:1,boxes:[],by:{},unread:0,counts:{},box:'in',addr:'',items:[],bl:false,hl:0,sel:null,cur:null,q:'',blobs:{},th:{}};

const allowed=()=>{try{return !!(ME&&TOKEN&&finLinked()&&payOn())}catch(e){return false}};
const ini2=s=>{const t=(s||'?').replace(/[<>"]/g,'').split(/[\s@.]+/).filter(Boolean);return ((t[0]||'?')[0]+(t[1]?t[1][0]:'')).toUpperCase()};
const peer=s=>{const m=/^(.*?)\s*<([^>]+)>\s*$/.exec(s||'');return m?{name:m[1].replace(/^"|"$/g,'').trim(),addr:m[2]}:{name:'',addr:(s||'').trim()}};
const tm=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(undefined,{day:'numeric',month:'short'})};
const who=i=>{if(i.box==='out'||i.box==='draft')return 'To: '+(i.peer||'(no recipient)');const p=peer(i.peer);return p.name||p.addr||'Unknown'};
const vis=()=>{const q=MS.q.trim().toLowerCase();return q?MS.items.filter(i=>((i.peer||'')+' '+i.subject+' '+(i.preview||'')).toLowerCase().includes(q)):MS.items};
const cnt=b=>b==='in'?MS.unread:(MS.counts[b]||0);
const fmt=n=>!n?'':n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const ext=n=>((/\.([a-z0-9]{1,5})$/i.exec(n||'')||[])[1]||'FILE').toUpperCase();
const isImg=t=>/^image\/(png|jpe?g|gif|webp)$/i.test(t||'');
const link=s=>esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
function replyInfo(c){
  if(c&&c.nr)return{ok:false,why:"This address doesn't accept replies"};
  const a=c&&c.addr;
  return{ok:true,addr:a};
}

function navBadge(){const b=document.getElementById('navMail');if(!b)return;const on=!!(ME&&allowed());b.classList.toggle('hide',!on);const e=b.querySelector('em');if(e){e.textContent=MS.unread>9?'9+':MS.unread;e.classList.toggle('hide',!MS.unread)}}
function paint(){try{navBadge();if(curView()==='mail')repaint()}catch(e){}}
function setUnread(n,by){if(MS.ready&&n>MS.unread&&!document.hidden)island('info','New mail',n+' unread message'+(n>1?'s':''));MS.unread=n;MS.counts.in=n;if(by)MS.by=by}
function applyState(s){MS.handle=s.handle;MS.address=s.address;MS.domain=s.domain;MS.admin=!!s.admin;MS.max=s.max||1;MS.boxes=s.boxes||[];MS.counts=Object.assign({},MS.counts,s.counts);setUnread(s.unread,s.by);if(MS.addr&&!MS.boxes.some(b=>b.h===MS.addr))MS.addr=''}

async function loadState(){try{applyState(await api('mailState'));MS.locked=false;MS.err=''}catch(e){if(e.code==='GATE')MS.locked=true;else if(e.code!=='STALE')MS.err=e.message}MS.ready=true;paint()}
async function loadBox(quiet){if(!MS.handle)return;const b=MS.box,ad=MS.addr;try{const r=await api('mailList',{box:b,addr:ad});if(b!==MS.box||ad!==MS.addr)return;MS.counts=Object.assign({},MS.counts,r.counts);setUnread(r.unread,r.by);const h=hsh(r.items);if(h!==MS.hl){MS.items=r.items;MS.hl=h}MS.bl=false;paint()}catch(e){MS.bl=false;if(e.code==='GATE'){MS.locked=true}else if(!quiet&&e.code!=='STALE')bad(e.message);paint()}}
function enter(){if(!allowed()){paint();return}MS.bl=!MS.items.length;(MS.ready?Promise.resolve():loadState()).then(()=>loadBox(true));paint()}

/* ── views ── */
function locked(){return `<div class="auth" style="max-width:480px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${ICONS.lock}</div><h1 style="font-size:26px">ASAX MAIL is part of ASAX PAY</h1><p class="sub">Connect <b style="color:var(--text)">ASAX FINANCE</b> and turn on <b style="color:var(--text)">ASAX PAY</b> to unlock your ASAX mailbox.</p><button class="btn primary block" onclick="go('settings')">Open settings</button><button class="btn ghost block" style="margin-top:10px" onclick="go('systems')">View systems</button></div></div>`}
function claim(){return `<div class="auth" style="max-width:500px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${I.mail}</div><h1 style="font-size:28px">Choose your ASAX address</h1><p class="sub">This is your permanent email on ASAX MAIL. Pick it carefully.</p>
 <label style="text-align:left">Address</label><div class="mx-claim"><input id="mxH" maxlength="24" placeholder="yourname" autocomplete="off" spellcheck="false" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')" onkeydown="if(event.key==='Enter')mxClaim()"><span>@${esc(MS.domain)}</span></div>
 <button class="btn primary block" id="mxCb" onclick="mxClaim()">Claim address</button></div></div>`}
function boxRow(){if(!MS.boxes.length||(MS.boxes.length<2&&!MS.admin))return '';
 return `<div class="mx-bx"><button class="${!MS.addr?'on':''}" onclick="mxAddr('')">All addresses${MS.unread?`<em>${MS.unread}</em>`:''}</button>${MS.boxes.map(b=>`<button class="${MS.addr===b.h?'on':''}" data-k="b${esc(b.h)}" onclick="mxAddr('${esc(b.h)}')">${esc(b.h)}@${b.open===false?' 🔒':''}${MS.by[b.h]?`<em>${MS.by[b.h]}</em>`:''}</button>`).join('')}${MS.admin?`<button class="mx-mg" onclick="mxManage()">⚙ Manage addresses</button>`:''}</div>`}
function list(){const v=vis();if(MS.bl&&!v.length)return '<div class="skel" style="margin:14px"></div><div class="skel" style="margin:14px;width:70%"></div><div class="skel" style="margin:14px;width:85%"></div>';
 if(!v.length)return `<div class="empty">${MS.q?'No messages match your search':MS.box==='in'?'Your inbox is empty':'Nothing here'}</div>`;
 const multi=MS.boxes.length>1&&!MS.addr;
 return v.map(i=>`<div class="mx-i${i.id===MS.sel?' on':''}${!i.read&&i.box==='in'?' un':''}" data-k="${esc(i.id)}" onclick="mxOpen('${esc(i.id)}')"><div class="mx-av">${esc(ini2(i.box==='in'?(peer(i.peer).name||peer(i.peer).addr):i.peer))}</div><div class="mx-m"><div class="mx-t"><b>${esc(who(i))}</b><span>${tm(i.at)}</span></div><div class="mx-s">${esc(i.subject||'(no subject)')}${i.na?`<i class="mx-pc">📎${i.na}</i>`:''}${multi&&i.addr?`<span class="mx-ad">${esc(i.addr)}@</span>`:''}</div><div class="mx-p">${esc(i.preview||'')}</div></div>${i.star?'<i class="mx-st">★</i>':''}</div>`).join('')}
function reader(){const c=MS.cur;if(!c)return `<div class="card mx-rd mx-empty"><div>${I.mail}<br>Select a message to read</div></div>`;
 const p=peer(c.peer),out=c.box==='out'||c.box==='draft',nm=out?'To':(p.name||p.addr);
 const acts=c.trash?`<button class="btn" onclick="mxDo('restore')">${I.undo} Restore</button><button class="btn danger" onclick="mxDo('delete')">${I.trash} Delete forever</button>`
  :`<button class="btn primary" onclick="mxReply()">${I.reply} Reply</button><button class="btn" onclick="mxDo('${c.star?'unstar':'star'}')">${I.star} ${c.star?'Unstar':'Star'}</button>${c.box==='in'?`<button class="btn" onclick="mxDo('unread')">Mark unread</button>`:''}<button class="btn danger" onclick="mxDo('trash')">${I.trash} Trash</button>`;
 const atts=(c.att&&c.att.length)?`<div class="mx-att">${c.att.map((a,i)=>{const th=MS.th[c.id+'|'+a.id];return `<div class="mx-atc" data-k="a${esc(a.id)}">${th?`<img class="mx-th" src="${th}" alt="" onclick="mxView(${i})">`:`<div class="mx-fi" onclick="mxView(${i})" style="cursor:pointer">${esc(ext(a.name))}</div>`}<div class="mx-an"><b>${esc(a.name)}</b><span>${esc(fmt(a.size)||a.type||'')}</span></div><button class="btn mini" onclick="mxDl(${i})">Download</button></div>`}).join('')}</div>`:'';
 const body=c.body==null?'<div class="skel"></div>':(c.loaded===false?`<div class="mx-note">${esc(c.error||'This message hasn\'t loaded yet.')}<br><button class="btn mini" onclick="mxReload()">Load message</button></div>`:`<div class="mx-body">${link(c.body)}</div>`);
 return `<div class="card mx-rd"><button class="btn ghost mini mx-back" style="margin-bottom:14px" onclick="mxBack()">${I.back} Back</button><h2>${esc(c.subject||'(no subject)')}</h2>
 <div class="mx-meta"><div class="mx-av" style="width:42px;height:42px">${esc(ini2(out?c.peer:(p.name||p.addr)))}</div><div style="min-width:0"><b>${esc(out?'To: '+c.peer:nm)}</b><span>${out?(c.addr?'From '+esc(c.addr)+'@'+esc(MS.domain)+' · ':''):esc(p.addr)+(c.addr?' → '+esc(c.addr)+'@'+esc(MS.domain):'')+' · '}${full(c.at)}</span></div></div>
 ${body}${atts}<div class="mx-act">${acts}</div></div>`}
function RMail(){
 const H=`<div class="sechead mx-hd"><div><span class="mono">ASAX MAIL</span><h1 style="margin-top:6px">Mail</h1><p class="sub">${MS.address?esc(MS.address):'Your ASAX address, sent securely from ASAX CLOUD.'}</p></div>${MS.handle&&!MS.locked&&allowed()?`<button class="btn primary" onclick="mxCompose()">${I.pen} Compose</button>`:''}</div>`;
 if(!allowed()||MS.locked)return H+locked();
 if(!MS.ready)return H+'<div class="card"><div class="skel"></div></div>';
 if(MS.err&&!MS.handle)return H+`<div class="card center"><p class="sub">${esc(MS.err)}</p><button class="btn primary" style="margin-top:14px" onclick="mxRetry()">Try again</button></div>`;
 if(!MS.handle)return H+claim();
 return H+boxRow()+`<div class="mx-tabs">${BOXES.map(b=>`<button class="${b[0]===MS.box?'on':''}" onclick="mxBox('${b[0]}')">${b[1]}${cnt(b[0])&&b[0]!=='star'&&b[0]!=='out'?`<em>${cnt(b[0])}</em>`:''}</button>`).join('')}<div class="mx-q"><input id="mxq" placeholder="Search mail" value="${esc(MS.q)}" oninput="mxSearch(this.value)" autocomplete="off"></div></div>
 <div class="mx${MS.sel?' open':''}"><div class="card mx-l">${list()}${MS.box==='trash'&&MS.items.length?`<div style="text-align:center;padding:10px"><button class="link" onclick="mxEmpty()">Empty trash</button><div class="mono" style="margin-top:6px">Deleted after 30 days</div></div>`:''}</div><div class="mx-r">${reader()}</div></div>`}
RV.mail=RMail;NEED.mail=['me','prefs'];

/* ── attachments ── */
function b2blob(r){const bin=atob(r.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:r.type||'application/octet-stream'})}
async function attGet(m,a){const k=m.id+'|'+a.id;if(MS.blobs[k])return MS.blobs[k];const r=await api('mailAtt',{id:m.id,att:a.id});MS.blobs[k]=r;return r}
function thumbs(m){(m.att||[]).forEach(a=>{if(!isImg(a.type)||(a.size&&a.size>3145728))return;const k=m.id+'|'+a.id;if(MS.th[k])return;attGet(m,a).then(r=>{MS.th[k]='data:'+r.type+';base64,'+r.data;if(MS.sel===m.id)paint()}).catch(()=>{})})}
async function mxDl(i){const c=MS.cur,a=c&&c.att[i];if(!a)return;try{island('load','Fetching '+a.name+'…');const r=await attGet(c,a),url=URL.createObjectURL(b2blob(r)),el=document.createElement('a');el.href=url;el.download=a.name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);ok('Downloaded',a.name)}catch(e){bad(e.message)}}
async function mxView(i){const c=MS.cur,a=c&&c.att[i];if(!a)return;
 if(!isImg(a.type)&&!/pdf/i.test(a.type))return mxDl(i);
 try{island('load','Opening '+a.name+'…');const r=await attGet(c,a);hideIsland();
  if(isImg(a.type)){const m=modal('<img class="mx-lb" src="data:'+r.type+';base64,'+r.data+'" alt="'+esc(a.name)+'"><div class="mx-cf"><span class="sp1 mono">'+esc(a.name)+'</span><button class="btn" id="lbD">Download</button><button class="btn primary" id="lbC">Close</button></div>');m.querySelector('.card').classList.add('mx-comp');$('#lbC').onclick=closeModal;$('#lbD').onclick=()=>mxDl(i)}
  else window.open(URL.createObjectURL(b2blob(r)),'_blank')}catch(e){bad(e.message)}}

/* ── actions ── */
function mxRetry(){MS.ready=false;MS.err='';paint();enter()}
function mxSearch(v){MS.q=v;paint()}
function mxBox(b){MS.box=b;MS.sel=null;MS.cur=null;MS.items=[];MS.hl=0;MS.bl=true;paint();loadBox()}
function mxAddr(a){MS.addr=a;MS.sel=null;MS.cur=null;MS.items=[];MS.hl=0;MS.bl=true;paint();loadBox()}
function mxBack(){MS.sel=null;MS.cur=null;paint()}
async function mxClaim(){const h=($('#mxH').value||'').trim();if(!/^[a-z][a-z0-9._-]{1,22}[a-z0-9]$/.test(h))return bad('Pick a valid address','3–24 letters, numbers, . - _ and start with a letter');
 const r=await busy($('#mxCb'),'Claiming address…',()=>api('mailClaim',{handle:h})).catch(()=>null);if(!r)return;applyState(r);ok('Address ready',r.address);MS.bl=true;paint();loadBox()}
async function openMsg(id,quiet){try{const r=await api('mailGet',{id});if(MS.sel!==id)return;MS.cur=r.item;const x=MS.items.find(z=>z.id===id);if(x)x.read=true;paint();thumbs(r.item);if(!quiet)loadState()}catch(e){bad(e.message)}}
async function mxOpen(id){const it=MS.items.find(x=>x.id===id);if(!it)return;
 if(it.box==='draft'&&!it.trash){try{const r=await api('mailGet',{id});return compose({id,to:r.item.peer,subject:r.item.subject,body:r.item.body,from:r.item.addr})}catch(e){return bad(e.message)}}
 MS.sel=id;MS.cur=Object.assign({},it,{body:null,att:[]});paint();openMsg(id)}
async function mxReload(){const c=MS.cur;if(!c)return;MS.cur=Object.assign({},c,{body:null});paint();await openMsg(c.id,true);if(MS.cur&&MS.cur.loaded===false)bad('Still couldn\'t load',MS.cur.error||'');else loadBox(true)}
async function mxDo(op){const c=MS.cur;if(!c)return;const id=c.id;
 if(op==='delete'&&!confirm('Delete this message forever?'))return;
 if(op==='star'||op==='unstar'){c.star=op==='star';const x=MS.items.find(z=>z.id===id);if(x)x.star=c.star}
 else if(op==='unread'){const x=MS.items.find(z=>z.id===id);if(x)x.read=false;MS.sel=null;MS.cur=null}
 else{MS.items=MS.items.filter(z=>z.id!==id);MS.sel=null;MS.cur=null}
 MS.hl=0;paint();try{await api('mailAct',{ids:[id],op});ok(({trash:'Moved to trash',restore:'Restored',delete:'Deleted',star:'Starred',unstar:'Unstarred',unread:'Marked unread'})[op]);loadBox(true)}catch(e){bad(e.message);loadBox(true)}}
async function mxEmpty(){if(!confirm('Permanently delete everything in Trash?'))return;try{await api('mailAct',{ids:MS.items.map(i=>i.id),op:'delete'});MS.items=[];MS.hl=0;ok('Trash emptied');paint();loadBox(true)}catch(e){bad(e.message)}}
function mxReply(){const c=MS.cur;if(!c)return;const ri=replyInfo(c);if(!ri.ok)return bad(ri.why);
 const p=peer(c.peer),q=(c.body||'').split('\n').map(l=>'> '+l).join('\n');
 compose({from:c.addr,to:c.box==='out'?c.peer:p.addr,subject:/^re:/i.test(c.subject)?c.subject:'Re: '+c.subject,body:'\n\nOn '+full(c.at)+', '+(p.name||p.addr)+' wrote:\n'+q})}
function mxCompose(){compose({from:MS.addr})}

/* ── compose (with From picker and attachments) ── */
const rd=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('Could not read '+f.name));r.readAsDataURL(f)});
function compose(o){
 const files=[],multi=MS.boxes.length>1,def=o.from&&MS.boxes.some(b=>b.h===o.from)?o.from:(MS.boxes[0]||{}).h;
 const m=modal(`<div class="mx-ch"><h2>New message</h2></div>${multi?`<label>From</label><select class="mx-sel" id="mxFr">${MS.boxes.map(b=>`<option value="${esc(b.h)}"${b.h===def?' selected':''}>${esc(b.n?b.n+' — ':'')}${esc(b.h)}@${esc(MS.domain)}</option>`).join('')}</select>`:`<span class="mono">From ${esc(def)}@${esc(MS.domain)}</span>`}
 <label>To</label><input id="mxTo" placeholder="name@example.com, another@example.com" autocomplete="off"><label>Subject</label><input id="mxSu" maxlength="150" placeholder="Subject"><label>Message</label><textarea class="mx-ta" id="mxBo" placeholder="Write your message…"></textarea>
 <div class="mx-fl" id="mxFl"></div><input type="file" id="mxFi" multiple hidden>
 <div class="mx-cf"><button class="btn sp1" id="mxAt">${I.clip} Attach</button><button class="btn ghost" id="mxX">Discard</button><button class="btn" id="mxD">Save draft</button><button class="btn primary" id="mxS">${I.pen} Send</button></div>`);
 m.querySelector('.card').classList.add('mx-comp');$('#mxTo').value=o.to||'';$('#mxSu').value=o.subject||'';$('#mxBo').value=o.body||'';(o.to?$('#mxBo'):$('#mxTo')).focus();
 const from=()=>($('#mxFr')?$('#mxFr').value:def),get=()=>({id:o.id,from:from(),to:$('#mxTo').value,subject:$('#mxSu').value,body:$('#mxBo').value});
 const draw=()=>{$('#mxFl').innerHTML=files.map((f,i)=>`<span class="mx-fc">${I.clip} ${esc(f.name)} <small class="mono">${esc(fmt(f.size))}</small><button data-i="${i}" title="Remove">×</button></span>`).join('');$('#mxFl').querySelectorAll('button').forEach(b=>b.onclick=()=>{files.splice(+b.dataset.i,1);draw()})};
 $('#mxAt').onclick=()=>$('#mxFi').click();
 $('#mxFi').onchange=async e=>{for(const f of e.target.files){if(files.length>=3){bad('Up to 3 attachments');break}
  if(/\.(exe|bat|cmd|scr|js|vbs|msi|jar|com|ps1|dll)$/i.test(f.name)){bad('Blocked file type',f.name);continue}
  if(f.size>5242880||files.reduce((s,x)=>s+x.size,0)+f.size>7340032){bad('File too large','5 MB per file, 7 MB total');continue}
  try{files.push({name:f.name,type:f.type,size:f.size,data:await rd(f)})}catch(x){bad(x.message)}}e.target.value='';draw()};
 $('#mxX').onclick=()=>{const g=get();closeModal();if(o.id)return;if(g.body.trim()||g.to.trim())island('info','Discarded')};
 $('#mxD').onclick=async()=>{const r=await busy($('#mxD'),'Saving draft…',()=>api('mailDraft',get())).catch(()=>null);if(r){o.id=r.id;ok('Draft saved',files.length?'Attachments aren\'t kept in drafts':'');if(MS.box==='draft')loadBox(true);loadState()}};
 const send=async()=>{const r=await busy($('#mxS'),'Sending…',()=>api('mailSend',Object.assign(get(),{files:files.map(f=>({name:f.name,type:f.type,data:f.data}))}))).catch(()=>null);if(!r)return;closeModal();ok('Message sent','Delivered to '+r.sent+' recipient'+(r.sent>1?'s':''));loadBox(true);loadState()};
 $('#mxS').onclick=send;$('#mxBo').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();send()}}}

/* ── manage addresses (admin) ── */
const polTxt=b=>b.rp==='closed'?'No replies':b.rp==='timed'?(b.open?'Replies until '+full(b.until):'Reply window ended'):'Accepts replies';
const polSel=(id,b)=>`<select class="mx-sel rp" id="${id}" onchange="this.parentNode.querySelector('.rh').style.display=this.value==='timed'?'':'none'"><option value="open"${(b.rp||'open')==='open'?' selected':''}>Accept replies</option><option value="closed"${b.rp==='closed'?' selected':''}>No replies</option><option value="timed"${b.rp==='timed'?' selected':''}>Replies for a set time</option></select><select class="mx-sel rh" style="${b.rp==='timed'?'':'display:none'}"><option value="1">1 hour</option><option value="24" selected>1 day</option><option value="72">3 days</option><option value="168">7 days</option><option value="720">30 days</option></select>`;
function mxManage(){
 const rows=MS.boxes.map((b,i)=>`<div class="mx-mr"><div style="flex:1;min-width:0"><b style="word-break:break-all">${esc(b.h)}@${esc(MS.domain)}</b>${i===0?' <span class="chip">PRIMARY</span>':''}<span class="mx-pol ${b.open===false?'n':'y'}">● ${esc(polTxt(b))}</span><input data-h="${esc(b.h)}" value="${esc(b.n||'')}" placeholder="Display name (e.g. ASAX Support)" maxlength="50"><div class="mx-rpw">${polSel('',b)}<button class="btn mini" onclick="mxPolicy('${esc(b.h)}',this)">Save replies</button></div></div><button class="btn mini" onclick="mxRename('${esc(b.h)}',this)">Save name</button>${i?`<button class="btn mini danger" onclick="mxRemove('${esc(b.h)}')">Remove</button>`:''}</div>`).join('');
 const m=modal(`<h2>Your addresses</h2><p class="sub">${MS.boxes.length} of ${MS.max} used. Mail to any of these arrives in your one inbox.</p>${rows}
 ${MS.boxes.length<MS.max?`<h3 style="margin-top:22px;font-size:15px">Add an address</h3><label>Address</label><div class="mx-claim"><input id="mxNh" maxlength="24" placeholder="support" autocomplete="off" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')"><span>@${esc(MS.domain)}</span></div><label>Display name</label><input id="mxNn" maxlength="50" placeholder="ASAX Support"><label>Replies</label><div class="mx-rpw" id="mxNr">${polSel('mxNrs',{})}</div><button class="btn primary block" id="mxNa" onclick="mxAdd()">Add address</button>`:''}
 <button class="btn ghost block" style="margin-top:12px" onclick="closeModal()">Done</button>`);m.querySelector('.card').classList.add('mx-comp')}
async function mxBoxOp(p,msg){try{const r=await api('mailBox',p);applyState(r);ok(msg);paint();return true}catch(e){bad(e.message);return false}}
async function mxAdd(){const h=($('#mxNh').value||'').trim(),n=($('#mxNn').value||'').trim(),w=$('#mxNr');if(!h)return bad('Enter an address');
 if(await mxBoxOp({op:'add',h,name:n,rp:w.querySelector('.rp').value,hours:w.querySelector('.rh').value},h+'@'+MS.domain+' added')){closeModal();mxManage()}}
async function mxPolicy(h,b){const w=b.closest('.mx-rpw');if(await mxBoxOp({op:'reply',h,rp:w.querySelector('.rp').value,hours:w.querySelector('.rh').value},'Reply setting saved')){closeModal();mxManage()}}
async function mxRename(h,b){const v=b.closest('.mx-mr').querySelector('input').value;await mxBoxOp({op:'name',h,name:v},'Name saved')}
async function mxRemove(h){if(!confirm('Remove '+h+'@'+MS.domain+'? Its messages stay in your inbox.'))return;if(await mxBoxOp({op:'del',h},'Address removed')){closeModal();mxManage()}}
Object.assign(window,{mxRetry,mxSearch,mxBox,mxAddr,mxBack,mxClaim,mxOpen,mxReload,mxDo,mxEmpty,mxReply,mxCompose,mxDl,mxView,mxManage,mxAdd,mxPolicy,mxRename,mxRemove});

/* ── wire into the app ── */
const nav=document.getElementById('nav');
if(nav&&!document.getElementById('navMail')){const b=document.createElement('button');b.id='navMail';b.dataset.v='mail';b.className='hide';b.innerHTML='Mail<em class="hide">0</em>';b.onclick=()=>go('mail');nav.insertBefore(b,nav.querySelector('[data-v=settings]'))}
try{ACT.mail_sent=['Mail sent'];ACT.mail_claimed=['ASAX address changed',1]}catch(e){}
const _ns=navSync;navSync=function(){_ns();navBadge();try{fitNav()}catch(e){}};
const _vw=view;view=function(v){_vw(v);if(v==='mail')enter()};
setInterval(()=>{if(document.hidden||!TOKEN||!ME||!allowed())return;if(curView()==='mail'&&MS.handle)loadBox(true);else loadState()},60000);
})();
