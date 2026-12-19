/* ASAX MAIL · connects to ASAX ACCOUNT. Visible only when ASAX FINANCE is linked and ASAX PAY is on. */
(function(){
if(window.__asaxMail)return;window.__asaxMail=1;
const css=`
.mx{display:grid;grid-template-columns:minmax(270px,340px) 1fr;gap:14px;align-items:start}
.mx-tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 14px}
.mx-tabs button{display:inline-flex;align-items:center;gap:7px;background:none;border:1px solid var(--rim);color:var(--text-2);padding:7px 13px;border-radius:999px;cursor:pointer;font-size:13px;transition:.2s var(--ease)}
.mx-tabs button:hover{color:var(--text);border-color:var(--rim-hi)}.mx-tabs button.on{background:rgba(127,127,140,.16);color:var(--text);border-color:var(--rim-hi)}
.mx-tabs em{font:600 10px var(--mono);font-style:normal;padding:1px 6px;border-radius:99px;background:var(--lumen);color:var(--void)}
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
.mx-st{position:absolute;right:10px;bottom:10px;font-style:normal;font-size:12px;color:#ffd98a}
.mx-rd{padding:26px;min-height:320px}.mx-rd h2{font-size:22px;line-height:1.25;word-break:break-word}
.mx-meta{display:flex;gap:12px;align-items:center;margin:16px 0;padding:14px 0;border-top:1px solid var(--rim);border-bottom:1px solid var(--rim)}
.mx-meta b{display:block;font-weight:600}.mx-meta span{font-size:13px;color:var(--text-3);word-break:break-all}
.mx-body{white-space:pre-wrap;word-break:break-word;line-height:1.7;font-size:15px;color:var(--text);margin-top:6px}
.mx-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.mx-act .btn,.mx-ch .btn{padding:8px 14px;font-size:13px}.mx-act svg,.btn svg.mxi{width:15px;height:15px}
.mx-back{display:none}.mx-empty{display:grid;place-items:center;text-align:center;color:var(--text-3);min-height:300px}.mx-empty svg{width:46px;height:46px;margin-bottom:10px;opacity:.5}
.mx-claim{display:flex;align-items:center;gap:8px}.mx-claim span{font:500 13px var(--mono);color:var(--text-2);white-space:nowrap}
.mx-hd{display:flex;gap:12px;align-items:flex-end;justify-content:space-between}
.modal .card.mx-comp{max-width:680px}
.mx-comp textarea,.mx-comp input{width:100%}
textarea.mx-ta{width:100%;min-height:220px;resize:vertical;background:color-mix(in srgb,var(--void) 55%,transparent);border:1px solid var(--rim);border-radius:13px;padding:13px 15px;outline:0;font:inherit;color:inherit;line-height:1.6;transition:.5s var(--ease)}
textarea.mx-ta:focus{border-color:var(--rim-hi);box-shadow:0 0 0 1px var(--rim-hi)}
.mx-cf{display:flex;gap:10px;justify-content:flex-end;margin-top:20px;flex-wrap:wrap}
#navMail em{font:600 9px var(--mono);font-style:normal;margin-left:6px;padding:1px 6px;border-radius:99px;background:var(--lumen);color:var(--void)}
@media(max-width:860px){.mx{grid-template-columns:1fr}.mx.open .mx-l,.mx:not(.open) .mx-r{display:none}.mx-back{display:inline-flex}.mx-l{max-height:none}.mx-rd{padding:20px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const S=d=>'<svg class="mxi" viewBox="0 0 24 24">'+d+'</svg>';
const I={pen:S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),mail:S('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>'),star:S('<path d="M12 3.5l2.7 5.600 6.100.8-4.500 4.300 1.100 6.100L12 17.300l-5.400 3 1.100-6.100L3.200 9.900l6.100-.8z"/>'),
 trash:S('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>'),back:S('<path d="M15 5l-7 7 7 7"/>'),reply:S('<path d="M10 8L4 13l6 5M4 13h10a6 6 0 016 6"/>'),undo:S('<path d="M9 8L4 13l5 5M4 13h11a5 5 0 010 10"/>'),dot:S('<circle cx="12" cy="12" r="4"/>')};
const BOXES=[['in','Inbox'],['star','Starred'],['out','Sent'],['draft','Drafts'],['trash','Trash']];
const MS={ready:false,locked:false,err:'',handle:'',address:'',domain:'mail.asax.co.ke',unread:0,counts:{},box:'in',items:[],bl:false,hl:0,sel:null,cur:null,q:''};

const allowed=()=>{try{return !!(ME&&TOKEN&&finLinked()&&payOn())}catch(e){return false}};
const ini2=s=>{const t=(s||'?').replace(/[<>"]/g,'').split(/[\s@.]+/).filter(Boolean);return ((t[0]||'?')[0]+(t[1]?t[1][0]:'')).toUpperCase()};
const peer=s=>{const m=/^(.*?)\s*<([^>]+)>\s*$/.exec(s||'');return m?{name:m[1].replace(/^"|"$/g,'').trim(),addr:m[2]}:{name:'',addr:(s||'').trim()}};
const tm=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(undefined,{day:'numeric',month:'short'})};
const who=i=>{if(i.box==='out'||i.box==='draft')return 'To: '+(i.peer||'(no recipient)');const p=peer(i.peer);return p.name||p.addr||'Unknown'};
const vis=()=>{const q=MS.q.trim().toLowerCase();return q?MS.items.filter(i=>((i.peer||'')+' '+i.subject+' '+(i.preview||'')).toLowerCase().includes(q)):MS.items};
const cnt=b=>b==='in'?MS.unread:(MS.counts[b]||0);

function navBadge(){const b=document.getElementById('navMail');if(!b)return;const on=!!(ME&&allowed());b.classList.toggle('hide',!on);const e=b.querySelector('em');if(e){e.textContent=MS.unread>9?'9+':MS.unread;e.classList.toggle('hide',!MS.unread)}}
function paint(){try{navBadge();if(curView()==='mail')repaint()}catch(e){}}
function setUnread(n){if(MS.ready&&n>MS.unread&&!document.hidden)island('info','New mail',n+' unread message'+(n>1?'s':''));MS.unread=n;MS.counts.in=n}

async function loadState(){try{const s=await api('mailState');MS.locked=false;MS.err='';MS.handle=s.handle;MS.address=s.address;MS.domain=s.domain;MS.counts=Object.assign({},MS.counts,s.counts);setUnread(s.unread)}catch(e){if(e.code==='GATE')MS.locked=true;else if(e.code!=='STALE')MS.err=e.message}MS.ready=true;paint()}
async function loadBox(quiet){if(!MS.handle)return;const b=MS.box;try{const r=await api('mailList',{box:b});if(b!==MS.box)return;MS.counts=Object.assign({},MS.counts,r.counts);setUnread(r.unread);const h=hsh(r.items);if(h!==MS.hl){MS.items=r.items;MS.hl=h}MS.bl=false;paint()}catch(e){MS.bl=false;if(e.code==='GATE'){MS.locked=true}else if(!quiet&&e.code!=='STALE')bad(e.message);paint()}}
function enter(){if(!allowed()){paint();return}MS.bl=!MS.items.length;(MS.ready?Promise.resolve():loadState()).then(()=>loadBox(true));paint()}

/* ── views ── */
function locked(){return `<div class="auth" style="max-width:480px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${ICONS.lock}</div><h1 style="font-size:26px">ASAX MAIL is part of ASAX PAY</h1><p class="sub">Connect <b style="color:var(--text)">ASAX FINANCE</b> and turn on <b style="color:var(--text)">ASAX PAY</b> to unlock your ASAX mailbox.</p><button class="btn primary block" onclick="go('settings')">Open settings</button><button class="btn ghost block" style="margin-top:10px" onclick="go('systems')">View systems</button></div></div>`}
function claim(){return `<div class="auth" style="max-width:500px"><div class="card center"><div class="tile" style="margin:0 auto 16px">${I.mail}</div><h1 style="font-size:28px">Choose your ASAX address</h1><p class="sub">This is your permanent email on ASAX MAIL. Pick it carefully.</p>
 <label style="text-align:left">Address</label><div class="mx-claim"><input id="mxH" maxlength="24" placeholder="yourname" autocomplete="off" spellcheck="false" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9._-]/g,'')" onkeydown="if(event.key==='Enter')mxClaim()"><span>@${esc(MS.domain)}</span></div>
 <button class="btn primary block" id="mxCb" onclick="mxClaim()">Claim address</button></div></div>`}
function list(){const v=vis();if(MS.bl&&!v.length)return '<div class="skel" style="margin:14px"></div><div class="skel" style="margin:14px;width:70%"></div><div class="skel" style="margin:14px;width:85%"></div>';
 if(!v.length)return `<div class="empty">${MS.q?'No messages match your search':MS.box==='in'?'Your inbox is empty':'Nothing here'}</div>`;
 return v.map(i=>`<div class="mx-i${i.id===MS.sel?' on':''}${!i.read&&i.box==='in'?' un':''}" data-k="${esc(i.id)}" onclick="mxOpen('${esc(i.id)}')"><div class="mx-av">${esc(ini2(i.box==='in'?(peer(i.peer).name||peer(i.peer).addr):i.peer))}</div><div class="mx-m"><div class="mx-t"><b>${esc(who(i))}</b><span>${tm(i.at)}</span></div><div class="mx-s">${esc(i.subject||'(no subject)')}</div><div class="mx-p">${esc(i.preview||'')}</div></div>${i.star?'<i class="mx-st">★</i>':''}</div>`).join('')}
function reader(){const c=MS.cur;if(!c)return `<div class="card mx-rd mx-empty"><div>${I.mail}<br>Select a message to read</div></div>`;
 const p=peer(c.peer),out=c.box==='out'||c.box==='draft',nm=out?'To':(p.name||p.addr);
 const acts=c.trash?`<button class="btn" onclick="mxDo('restore')">${I.undo} Restore</button><button class="btn danger" onclick="mxDo('delete')">${I.trash} Delete forever</button>`
  :`<button class="btn primary" onclick="mxReply()">${I.reply} Reply</button><button class="btn" onclick="mxDo('${c.star?'unstar':'star'}')">${I.star} ${c.star?'Unstar':'Star'}</button>${c.box==='in'?`<button class="btn" onclick="mxDo('unread')">Mark unread</button>`:''}<button class="btn danger" onclick="mxDo('trash')">${I.trash} Trash</button>`;
 return `<div class="card mx-rd"><button class="btn ghost mini mx-back" style="margin-bottom:14px" onclick="mxBack()">${I.back} Back</button><h2>${esc(c.subject||'(no subject)')}</h2>
 <div class="mx-meta"><div class="mx-av" style="width:42px;height:42px">${esc(ini2(out?c.peer:(p.name||p.addr)))}</div><div style="min-width:0"><b>${esc(out?'To: '+c.peer:nm)}</b><span>${out?'':esc(p.addr)+' · '}${full(c.at)}</span></div></div>
 ${c.body==null?'<div class="skel"></div>':`<div class="mx-body">${esc(c.body)}</div>`}<div class="mx-act">${acts}</div></div>`}
function RMail(){
 const H=`<div class="sechead mx-hd"><div><span class="mono">ASAX MAIL</span><h1 style="margin-top:6px">Mail</h1><p class="sub">${MS.address?esc(MS.address):'Your ASAX address, sent securely from ASAX CLOUD.'}</p></div>${MS.handle&&!MS.locked&&allowed()?`<button class="btn primary" onclick="mxCompose()">${I.pen} Compose</button>`:''}</div>`;
 if(!allowed()||MS.locked)return H+locked();
 if(!MS.ready)return H+'<div class="card"><div class="skel"></div></div>';
 if(MS.err&&!MS.handle)return H+`<div class="card center"><p class="sub">${esc(MS.err)}</p><button class="btn primary" style="margin-top:14px" onclick="mxRetry()">Try again</button></div>`;
 if(!MS.handle)return H+claim();
 return H+`<div class="mx-tabs">${BOXES.map(b=>`<button class="${b[0]===MS.box?'on':''}" onclick="mxBox('${b[0]}')">${b[1]}${cnt(b[0])&&b[0]!=='star'&&b[0]!=='out'?`<em>${cnt(b[0])}</em>`:''}</button>`).join('')}<div class="mx-q"><input id="mxq" placeholder="Search mail" value="${esc(MS.q)}" oninput="mxSearch(this.value)" autocomplete="off"></div></div>
 <div class="mx${MS.sel?' open':''}"><div class="card mx-l">${list()}${MS.box==='trash'&&MS.items.length?`<div style="text-align:center;padding:10px"><button class="link" onclick="mxEmpty()">Empty trash</button><div class="mono" style="margin-top:6px">Deleted after ${30} days</div></div>`:''}</div><div class="mx-r">${reader()}</div></div>`}
RV.mail=RMail;NEED.mail=['me','prefs'];

/* ── actions ── */
function mxRetry(){MS.ready=false;MS.err='';paint();enter()}
function mxSearch(v){MS.q=v;paint()}
function mxBox(b){MS.box=b;MS.sel=null;MS.cur=null;MS.items=[];MS.hl=0;MS.bl=true;paint();loadBox()}
function mxBack(){MS.sel=null;MS.cur=null;paint()}
async function mxClaim(){const h=($('#mxH').value||'').trim();if(!/^[a-z][a-z0-9._-]{1,22}[a-z0-9]$/.test(h))return bad('Pick a valid address','3–24 letters, numbers, . - _ and start with a letter');
 const r=await busy($('#mxCb'),'Claiming address…',()=>api('mailClaim',{handle:h})).catch(()=>null);if(!r)return;Object.assign(MS,{handle:r.handle,address:r.address,domain:r.domain});setUnread(r.unread);ok('Address ready',r.address);MS.bl=true;paint();loadBox()}
async function mxOpen(id){const it=MS.items.find(x=>x.id===id);if(!it)return;
 if(it.box==='draft'&&!it.trash){try{const r=await api('mailGet',{id});return compose({id,to:r.item.peer,subject:r.item.subject,body:r.item.body})}catch(e){return bad(e.message)}}
 MS.sel=id;MS.cur=Object.assign({},it,{body:null});paint();
 try{const r=await api('mailGet',{id});if(MS.sel!==id)return;MS.cur=r.item;const x=MS.items.find(z=>z.id===id);if(x){x.read=true}paint();loadState()}catch(e){bad(e.message)}}
async function mxDo(op){const c=MS.cur;if(!c)return;const id=c.id;
 if(op==='delete'&&!confirm('Delete this message forever?'))return;
 if(op==='star'||op==='unstar'){c.star=op==='star';const x=MS.items.find(z=>z.id===id);if(x)x.star=c.star}
 else if(op==='unread'){const x=MS.items.find(z=>z.id===id);if(x)x.read=false;MS.sel=null;MS.cur=null}
 else{MS.items=MS.items.filter(z=>z.id!==id);MS.sel=null;MS.cur=null}
 MS.hl=0;paint();try{await api('mailAct',{ids:[id],op});ok(({trash:'Moved to trash',restore:'Restored',delete:'Deleted',star:'Starred',unstar:'Unstarred',unread:'Marked unread'})[op]);loadBox(true)}catch(e){bad(e.message);loadBox(true)}}
async function mxEmpty(){if(!confirm('Permanently delete everything in Trash?'))return;try{await api('mailAct',{ids:MS.items.map(i=>i.id),op:'delete'});MS.items=[];MS.hl=0;ok('Trash emptied');paint();loadBox(true)}catch(e){bad(e.message)}}
function mxReply(){const c=MS.cur;if(!c)return;const p=peer(c.peer),q=(c.body||'').split('\n').map(l=>'> '+l).join('\n');
 compose({to:p.addr,subject:/^re:/i.test(c.subject)?c.subject:'Re: '+c.subject,body:'\n\nOn '+full(c.at)+', '+(p.name||p.addr)+' wrote:\n'+q})}
function mxCompose(){compose({})}
function compose(o){
 const m=modal(`<div class="mx-ch"><h2>New message</h2><span class="mono">From ${esc(MS.address)}</span></div><label>To</label><input id="mxTo" placeholder="name@example.com, another@example.com" autocomplete="off"><label>Subject</label><input id="mxSu" maxlength="150" placeholder="Subject"><label>Message</label><textarea class="mx-ta" id="mxBo" placeholder="Write your message…"></textarea>
 <div class="mx-cf"><button class="btn ghost" id="mxX">Discard</button><button class="btn" id="mxD">Save draft</button><button class="btn primary" id="mxS">${I.pen} Send</button></div>`);
 m.querySelector('.card').classList.add('mx-comp');$('#mxTo').value=o.to||'';$('#mxSu').value=o.subject||'';$('#mxBo').value=o.body||'';(o.to?$('#mxBo'):$('#mxTo')).focus();
 const get=()=>({id:o.id,to:$('#mxTo').value,subject:$('#mxSu').value,body:$('#mxBo').value});
 $('#mxX').onclick=()=>{const g=get();closeModal();if(o.id)return;if(g.body.trim()||g.to.trim())island('info','Discarded')};
 $('#mxD').onclick=async()=>{const r=await busy($('#mxD'),'Saving draft…',()=>api('mailDraft',get())).catch(()=>null);if(r){o.id=r.id;ok('Draft saved');if(MS.box==='draft')loadBox(true);loadState()}};
 const send=async()=>{const r=await busy($('#mxS'),'Sending…',()=>api('mailSend',get())).catch(()=>null);if(!r)return;closeModal();ok('Message sent','Delivered to '+r.sent+' recipient'+(r.sent>1?'s':''));if(MS.box==='out'||MS.box==='draft'||MS.box==='in')loadBox(true);loadState()};
 $('#mxS').onclick=send;$('#mxBo').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();send()}}}
Object.assign(window,{mxRetry,mxSearch,mxBox,mxBack,mxClaim,mxOpen,mxDo,mxEmpty,mxReply,mxCompose});

/* ── wire into the app: nav tab (hidden until ASAX FINANCE + ASAX PAY), activity labels, polling ── */
const nav=document.getElementById('nav');
if(nav&&!document.getElementById('navMail')){const b=document.createElement('button');b.id='navMail';b.dataset.v='mail';b.className='hide';b.innerHTML='Mail<em class="hide">0</em>';b.onclick=()=>go('mail');nav.insertBefore(b,nav.querySelector('[data-v=settings]'))}
try{ACT.mail_sent=['Mail sent'];ACT.mail_claimed=['ASAX address created',1]}catch(e){}
const _ns=navSync;navSync=function(){_ns();navBadge();try{fitNav()}catch(e){}};
const _vw=view;view=function(v){_vw(v);if(v==='mail')enter()};
setInterval(()=>{if(document.hidden||!TOKEN||!ME||!allowed())return;if(curView()==='mail'&&MS.handle)loadBox(true);else loadState()},30000);
setTimeout(()=>{if(TOKEN&&ME&&allowed()&&!MS.ready)loadState()},2500);
if(location.hash.slice(1).split('?')[0]==='mail')setTimeout(()=>{try{route()}catch(e){}},500);
navBadge();
})();
