/* ASAX NOTES v1 — drop-in module for ASAX ACCOUNT.
   Add AFTER the last <script> in index.html:  <script src="/asax-notes.js?v=1"></script>
   Needs the backend block in asax-notes-backend.gs (deploy a new version). */
(function(){
if(window.__axNotes)return;window.__axNotes=1;
if(typeof RV==='undefined'||typeof api==='undefined'||typeof NEED==='undefined')return;

const Q=(s,r)=>(r||document).querySelector(s);
const COL=['150,156,170','255,120,140','255,184,92','108,222,150','96,178,255','170,140,255','84,220,208'];
const CN=['Default','Rose','Amber','Mint','Sky','Violet','Teal'];
const I={
 pin:'<svg viewBox="0 0 24 24"><path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/></svg>',
 list:'<svg viewBox="0 0 24 24"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
 text:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
 trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
 undo:'<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg>',
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 note:'<svg viewBox="0 0 24 24" style="width:54px;height:54px;stroke-width:1.2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>'
};

/* ───────── styles ───────── */
const css=`
.nt-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.nt-head .btn{white-space:nowrap}.nt-head .btn svg{width:17px;height:17px;stroke-width:2.2}
.nt-tools{display:flex;flex-direction:column;gap:10px;margin-bottom:20px}
.nt-search{position:relative}.nt-search svg{position:absolute;left:15px;top:50%;transform:translateY(-50%);width:17px;height:17px;color:var(--text-3);pointer-events:none;transition:color .3s}
.nt-search input{padding-left:44px;border-radius:999px}.nt-search:focus-within svg{color:var(--text)}
.nt-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 0}.nt-chips::-webkit-scrollbar{display:none}
.nt-chip{flex:none;border:1px solid var(--rim);background:transparent;color:var(--text-2);padding:7px 13px;border-radius:999px;cursor:pointer;font-size:13px;white-space:nowrap;transition:.3s var(--ease)}
.nt-chip:hover{border-color:var(--rim-hi);color:var(--text)}.nt-chip.on{background:var(--text);color:var(--void);border-color:transparent;transform:scale(1.04)}
.nt-chip small{font:500 10.5px var(--mono);opacity:.6;margin-left:6px}.nt-chip.tg{font-family:var(--mono);font-size:11.5px}
.nt-lbl{margin:6px 2px 10px;display:flex;align-items:center;gap:10px}.nt-lbl::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--rim-hi),transparent)}
.nt-grid{columns:230px;column-gap:14px;margin-bottom:10px}
.nt-card{--nc:150,156,170;display:block;position:relative;break-inside:avoid;margin:0 0 14px;padding:17px 16px 12px;border-radius:20px;border:1px solid var(--rim);
 background:linear-gradient(180deg,rgba(var(--nc),.17),rgba(var(--nc),.03) 72%),var(--grad);box-shadow:var(--shadow);cursor:pointer;overflow:hidden;
 transition:transform .4s var(--spring),border-color .3s,box-shadow .3s;animation:ntIn .6s var(--spring) both;animation-delay:calc(var(--i,0)*38ms)}
.nt-card::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,transparent,rgb(var(--nc)),transparent);opacity:.75}
.nt-card:hover{transform:translateY(-4px) rotate(-.35deg);border-color:rgba(var(--nc),.65);box-shadow:var(--shadow),0 18px 40px -18px rgba(var(--nc),.55)}
.nt-card:active{transform:scale(.97)}
.nt-card h3{font-size:16px;margin:0 28px 6px 0;overflow-wrap:anywhere}
.nt-p{color:var(--text-2);font-size:14px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:9;-webkit-box-orient:vertical;overflow:hidden}
.nt-pin{position:absolute;top:9px;right:9px;width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:var(--text-3);display:grid;place-items:center;cursor:pointer;opacity:.55;transition:.35s var(--spring)}
.nt-pin svg{width:16px;height:16px}.nt-card:hover .nt-pin{opacity:1}.nt-pin:hover{background:rgba(var(--nc),.2);color:var(--text)}
.nt-pin.on{opacity:1;color:rgb(var(--nc));transform:rotate(35deg)}.nt-pin.on svg{fill:currentColor}
.nt-lst{display:flex;flex-direction:column;gap:7px;margin-top:2px}
.nt-li{display:flex;gap:9px;align-items:flex-start;font-size:14px;color:var(--text);overflow-wrap:anywhere;transition:.3s}.nt-li.d{color:var(--text-3);text-decoration:line-through}
.nt-more{font:500 11px var(--mono);color:var(--text-3);padding-left:27px}
.nt-prog{height:3px;border-radius:3px;background:rgba(var(--nc),.18);margin-top:12px;overflow:hidden}.nt-prog i{display:block;height:100%;border-radius:3px;background:rgb(var(--nc));box-shadow:0 0 8px rgb(var(--nc));transition:width .6s var(--ease)}
.nt-bx{flex:none;position:relative;width:18px;height:18px;margin-top:2px;padding:0;border-radius:6px;border:1.5px solid var(--rim-hi);background:transparent;display:inline-grid;place-items:center;cursor:pointer;transition:.35s var(--spring)}
.nt-bx.on{background:rgb(var(--nc));border-color:rgb(var(--nc));transform:scale(1.1)}
.nt-bx.on::after{content:"";width:9px;height:5px;border-left:2px solid #0c0d10;border-bottom:2px solid #0c0d10;transform:rotate(-45deg) translate(1px,-1px);animation:ntTick .35s var(--spring)}
.nt-tg{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.nt-tag{font:500 10px var(--mono);letter-spacing:.04em;padding:2px 8px;border-radius:999px;border:1px solid rgba(var(--nc),.4);color:var(--text-2)}
.nt-meta{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;font:400 10.5px var(--mono);color:var(--text-3);letter-spacing:.04em;flex-wrap:wrap}
.nt-meta .link{font-size:11.5px}
.nt-empty{text-align:center;padding:46px 10px;color:var(--text-3)}.nt-empty svg{animation:ntFloat 3.6s ease-in-out infinite;color:var(--text-3);margin-bottom:10px}.nt-empty b{display:block;color:var(--text);font-size:17px;margin-bottom:4px}
.nt-sk{height:120px;border-radius:20px;margin-bottom:14px;break-inside:avoid;background:linear-gradient(90deg,rgba(128,128,140,.06),rgba(128,128,140,.16),rgba(128,128,140,.06));background-size:200% 100%;animation:sh 1.4s infinite}
.nt-fab{position:fixed;z-index:90;right:max(16px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;
 background:var(--text);color:var(--void);box-shadow:0 14px 34px -8px rgba(0,0,0,.6);transform:scale(0) rotate(-90deg);opacity:0;pointer-events:none;transition:transform .5s var(--spring),opacity .25s}
.nt-fab svg{width:24px;height:24px;stroke-width:2.4}.nt-fab.on{transform:none;opacity:1;pointer-events:auto}.nt-fab:active{transform:scale(.9)}
/* editor */
.nt-ov{position:fixed;inset:0;z-index:210;display:flex;align-items:flex-end;justify-content:center;animation:ntFade .25s both}
.nt-bg{position:absolute;inset:0;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.nt-sheet{--nc:150,156,170;position:relative;width:min(700px,100%);max-height:min(94dvh,880px);height:min(94dvh,880px);display:flex;flex-direction:column;border-radius:26px 26px 0 0;border:1px solid var(--rim-hi);border-bottom:0;
 background:linear-gradient(180deg,rgba(var(--nc),.16),transparent 38%),var(--surface);box-shadow:0 -20px 80px -20px rgba(0,0,0,.7),0 0 60px -30px rgba(var(--nc),.8);animation:ntUp .55s var(--spring) both;padding-bottom:env(safe-area-inset-bottom);transition:background .5s,box-shadow .5s}
.nt-sheet::before{content:"";position:absolute;left:50%;top:7px;width:38px;height:4px;margin-left:-19px;border-radius:4px;background:var(--rim-hi)}
.nt-ov.out{animation:ntFadeOut .26s both}.nt-ov.out .nt-sheet{animation:ntDown .26s cubic-bezier(.5,0,.9,.4) both}
@media(min-width:720px){.nt-ov{align-items:center;padding:20px}.nt-sheet{height:auto;min-height:420px;border-radius:26px;border-bottom:1px solid var(--rim-hi)}.nt-sheet::before{display:none}}
.nt-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:20px 16px 6px 20px}
.nt-st{transition:.3s}.nt-act{display:flex;align-items:center;gap:6px}
.nt-ib{width:38px;height:38px;border-radius:50%;border:1px solid var(--rim);background:transparent;color:var(--text-2);display:grid;place-items:center;cursor:pointer;padding:0;transition:.3s var(--spring)}
.nt-ib:hover{color:var(--text);border-color:var(--rim-hi);transform:translateY(-1px)}.nt-ib:active{transform:scale(.9)}.nt-ib svg{width:18px;height:18px}
.nt-ib.on{color:rgb(var(--nc));border-color:rgba(var(--nc),.6);background:rgba(var(--nc),.14)}.nt-ib.on svg{fill:currentColor}
.nt-scroll{flex:1;min-height:0;overflow-y:auto;padding:4px 20px 12px;overscroll-behavior:contain}
#nted input.nt-t{display:block;width:100%;background:transparent;border:0;border-radius:0;box-shadow:none;padding:8px 0;font-size:24px;font-weight:650;letter-spacing:-.025em;color:var(--text)}
#nted input.nt-t:focus,#nted input.nt-lin:focus,#nted input.nt-tg-in:focus{background:transparent;box-shadow:none;border-color:transparent}
#nted textarea{display:block;width:100%;min-height:180px;resize:none;background:transparent;border:0;outline:0;color:var(--text);font:400 16px/1.65 var(--sans);padding:6px 0;overflow:hidden}
#nted textarea::placeholder,#nted input::placeholder{color:var(--text-3)}
.nt-l{display:flex;flex-direction:column;gap:2px;padding-top:4px}
.nt-r{display:flex;align-items:center;gap:10px;animation:ntRow .35s var(--spring) both;border-radius:12px;padding:2px 0}.nt-r .nt-bx{margin-top:0;width:22px;height:22px;border-radius:8px}
#nted input.nt-lin{flex:1;min-width:0;background:transparent;border:0;border-radius:0;box-shadow:none;padding:9px 0;font-size:16px;color:var(--text)}
.nt-r.d input.nt-lin{color:var(--text-3);text-decoration:line-through}
.nt-x{flex:none;width:28px;height:28px;border-radius:50%;border:0;background:transparent;color:var(--text-3);cursor:pointer;opacity:0;transition:.2s;font-size:16px;line-height:1}.nt-r:hover .nt-x,.nt-r:focus-within .nt-x{opacity:1}
@media(hover:none){.nt-x{opacity:.6}}
.nt-add{margin-top:6px;border:1px dashed var(--rim-hi);background:transparent;color:var(--text-2);padding:9px 14px;border-radius:12px;cursor:pointer;font-size:14px;transition:.3s}.nt-add:hover{color:var(--text);border-color:rgb(var(--nc))}
.nt-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:14px}
.nt-tags .nt-tag{display:inline-flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;font-size:11px}.nt-tags .nt-tag button{border:0;background:none;color:var(--text-3);cursor:pointer;padding:0 3px;font-size:14px;line-height:1}
#nted input.nt-tg-in{flex:1;min-width:90px;background:transparent;border:0;box-shadow:none;border-radius:0;padding:6px 2px;font:400 16px var(--mono);color:var(--text)}
.nt-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 20px 16px;border-top:1px solid var(--rim);flex-wrap:wrap}
.nt-dots{display:flex;gap:8px;flex-wrap:wrap}
.nt-dot{width:26px;height:26px;border-radius:50%;border:2px solid transparent;background:rgb(var(--d));cursor:pointer;padding:0;transition:.35s var(--spring);box-shadow:inset 0 0 0 2px var(--surface)}
.nt-dot:hover{transform:scale(1.15)}.nt-dot.on{border-color:var(--text);transform:scale(1.15)}
@keyframes ntIn{from{opacity:0;transform:translateY(22px) scale(.93)}to{opacity:1;transform:none}}
@keyframes ntFade{from{opacity:0}}@keyframes ntFadeOut{to{opacity:0}}
@keyframes ntUp{from{opacity:0;transform:translateY(90px) scale(.96)}to{opacity:1;transform:none}}
@keyframes ntDown{to{opacity:0;transform:translateY(90px) scale(.97)}}
@keyframes ntRow{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
@keyframes ntTick{from{transform:rotate(-45deg) translate(1px,-1px) scale(0)}}
@keyframes ntFloat{50%{transform:translateY(-8px) rotate(2deg)}}
@media(prefers-reduced-motion:reduce){.nt-card,.nt-sheet,.nt-ov,.nt-r,.nt-empty svg{animation-duration:.01s!important}}
`;
const st=document.createElement('style');st.id='ax-notes-css';st.textContent=css;document.head.appendChild(st);

/* ───────── state ───────── */
const S={items:[],dirty:{},loaded:false,busy:false,pushing:false,at:0,uid:null,q:'',f:'all',tag:''};
let ED=null,TM=0;
const key=()=>'asax_notes_'+S.uid;
const rid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const find=id=>S.items.find(x=>x.id===id);
const clone=o=>JSON.parse(JSON.stringify(o));
const parse=n=>{try{const a=JSON.parse(n.body);return Array.isArray(a)?a:[]}catch(e){return[]}};
const txt=n=>n.kind==='list'?parse(n).map(i=>i.t).join(' '):n.body;
const words=s=>(String(s).trim().match(/\S+/g)||[]).length;
function persist(){try{lsSet(key(),JSON.stringify({items:S.items,dirty:S.dirty}))}catch(e){}}
function ensure(){
  if(!ME)return;
  if(S.uid!==ME.uid){S.uid=ME.uid;S.items=[];S.dirty={};S.loaded=false;S.at=0;
    try{const c=JSON.parse(lsGet(key())||'null');if(c){S.items=c.items||[];S.dirty=c.dirty||{};S.loaded=true}}catch(e){}}
  if(Date.now()-S.at>20000&&!S.busy){S.at=Date.now();load()}
  if(Object.keys(S.dirty).length&&!S.pushing)push();
}
function merge(srv){
  const loc=new Map(S.items.map(x=>[x.id,x])),out=[];
  srv.forEach(s=>{const l=loc.get(s.id);out.push(S.dirty[s.id]&&l&&l.up>=s.up?l:s);loc.delete(s.id)});
  loc.forEach(l=>{if(S.dirty[l.id])out.push(l)});S.items=out;
}
async function load(){
  if(S.busy||!TOKEN)return;S.busy=true;
  try{const d=await api('noteList');merge(d.items||[]);S.loaded=true;S.at=Date.now();persist();repaint()}
  catch(e){}finally{S.busy=false}
}
function setSt(s){const el=Q('#ntSt');if(el)el.textContent=s}
async function push(){
  if(S.pushing||!TOKEN)return;S.pushing=true;
  try{
    for(;;){
      const id=Object.keys(S.dirty)[0];if(!id)break;
      const n=find(id);if(!n){delete S.dirty[id];continue}
      const sent=n.up;
      try{
        await api('noteSave',{note:{id:n.id,title:n.title,body:n.body,kind:n.kind,color:n.color,pinned:n.pinned,tags:n.tags,trash:n.trash?1:0}});
        const cur=find(id);if(cur&&cur.up===sent)delete S.dirty[id];
      }catch(e){
        if(e.code==='NET'||e.code==='STALE'||e.code==='AUTH'){setSt('Offline · will retry');persist();return}
        delete S.dirty[id];bad(e.message||'Could not save note');
      }
    }
    persist();setSt('Saved ✓');
  }finally{S.pushing=false}
}
addEventListener('online',()=>{if(Object.keys(S.dirty).length)push()});
setInterval(()=>{if(TOKEN&&ME&&Object.keys(S.dirty).length&&!S.pushing)push()},15000);

/* wipe local notes whenever the app wipes its own store (sign-out / new sign-in) */
const _cs=window.clearStore;
window.clearStore=function(){try{if(S.uid)lsSet(key(),null);S.items=[];S.dirty={};S.uid=null;S.loaded=false;S.at=0}catch(e){}return _cs.apply(this,arguments)};

/* ───────── list view ───────── */
function vis(){
  const q=S.q.trim().toLowerCase();
  let a=S.items.filter(n=>S.f==='trash'?n.trash:!n.trash);
  if(S.f==='pinned')a=a.filter(n=>n.pinned);
  if(S.f==='lists')a=a.filter(n=>n.kind==='list');
  if(S.tag)a=a.filter(n=>n.tags.indexOf(S.tag)>=0);
  if(q)a=a.filter(n=>(n.title+' '+txt(n)+' '+n.tags.join(' ')).toLowerCase().indexOf(q)>=0);
  return a.sort((x,y)=>S.f==='trash'?y.trash-x.trash:((y.pinned?1:0)-(x.pinned?1:0))||y.up-x.up);
}
function card(n,i){
  let body='';
  if(n.kind==='list'){
    const it=parse(n),dn=it.filter(x=>x.d).length;
    body=`<div class="nt-lst">${it.slice(0,6).map((x,k)=>`<div class="nt-li ${x.d?'d':''}" ${S.f==='trash'?'':`onclick="event.stopPropagation();axNote.tick('${n.id}',${k})"`}><i class="nt-bx ${x.d?'on':''}"></i><span>${esc(x.t)||'&nbsp;'}</span></div>`).join('')}${it.length>6?`<div class="nt-more">+${it.length-6} more</div>`:''}</div>${it.length?`<div class="nt-prog"><i style="width:${Math.round(dn/it.length*100)}%"></i></div>`:''}`;
  }else if(n.body.trim())body=`<p class="nt-p">${esc(n.body.slice(0,600))}</p>`;
  return `<div class="nt-card" data-k="${n.id}" style="--i:${Math.min(i,14)};--nc:${COL[n.color]||COL[0]}" onclick="axNote.open('${n.id}')">`+
   (S.f==='trash'?'':`<button type="button" class="nt-pin ${n.pinned?'on':''}" aria-label="Pin note" onclick="event.stopPropagation();axNote.pin('${n.id}')">${I.pin}</button>`)+
   (n.title?`<h3>${esc(n.title)}</h3>`:'')+(body||(n.title?'':'<p class="nt-p" style="opacity:.5">Empty note</p>'))+
   (n.tags.length?`<div class="nt-tg">${n.tags.map(t=>`<span class="nt-tag">#${esc(t)}</span>`).join('')}</div>`:'')+
   `<div class="nt-meta"><span>${ago(n.up)}</span>${S.f==='trash'?`<span><button type="button" class="link" onclick="event.stopPropagation();axNote.restore('${n.id}')">Restore</button> · <button type="button" class="link" onclick="event.stopPropagation();axNote.purge('${n.id}')">Delete</button></span>`:''}</div></div>`;
}
function RN(){
  ensure();
  const live=S.items.filter(n=>!n.trash),tr=S.items.filter(n=>n.trash),tags=[...new Set(live.flatMap(n=>n.tags))].slice(0,12),list=vis();
  let grid;
  if(!S.loaded&&!S.items.length)grid='<div class="nt-grid"><div class="nt-sk"></div><div class="nt-sk" style="height:160px"></div><div class="nt-sk"></div></div>';
  else if(!list.length){
    const m=S.q?['No matches','Try a different search.']:S.f==='trash'?['Trash is empty','Deleted notes stay here for 30 days.']:S.f==='pinned'?['Nothing pinned','Pin a note to keep it on top.']:['No notes yet','Capture a thought, a to-do list or an idea.'];
    grid=`<div class="nt-empty">${I.note}<b>${m[0]}</b>${m[1]}${!S.q&&S.f==='all'?'<div style="margin-top:18px"><button class="btn primary" onclick="axNote.new()">Create your first note</button></div>':''}</div>`;
  }else if(S.f==='all'&&!S.q&&!S.tag&&list.some(n=>n.pinned)&&list.some(n=>!n.pinned)){
    const p=list.filter(n=>n.pinned),o=list.filter(n=>!n.pinned);
    grid=`<div class="nt-lbl mono" data-k="lp">Pinned</div><div class="nt-grid" data-k="gp">${p.map(card).join('')}</div><div class="nt-lbl mono" data-k="lo">Others</div><div class="nt-grid" data-k="go">${o.map((n,i)=>card(n,i+p.length)).join('')}</div>`;
  }else grid=`<div class="nt-grid" data-k="gx">${list.map(card).join('')}</div>`;
  const chip=(f,l,c)=>`<button type="button" class="nt-chip ${S.f===f?'on':''}" onclick="axNote.setF('${f}')">${l}<small>${c}</small></button>`;
  return `<div class="nt-head"><div><h1>Notes</h1><p class="sub">Private, synced across all your ASAX devices.</p></div><button class="btn primary" onclick="axNote.new()">${I.plus} New note</button></div>
  <div class="nt-tools"><div class="nt-search">${I.search}<input type="search" placeholder="Search notes, lists and tags…" value="${esc(S.q)}" oninput="axNote.setQ(this.value)" autocomplete="off"></div>
  <div class="nt-chips">${chip('all','All',live.length)}${chip('pinned','Pinned',live.filter(n=>n.pinned).length)}${chip('lists','Checklists',live.filter(n=>n.kind==='list').length)}${chip('trash','Trash',tr.length)}${tags.map(t=>`<button type="button" class="nt-chip tg ${S.tag===t?'on':''}" onclick="axNote.setTag('${esc(t)}')">#${esc(t)}</button>`).join('')}</div>
  ${S.f==='trash'&&tr.length?'<div style="text-align:right"><button class="link" onclick="axNote.empty()">Empty trash</button></div>':''}</div>${grid}`;
}
RV.notes=RN;NEED.notes=[];

/* ───────── mutations ───────── */
function touch(n){n.up=Date.now();S.dirty[n.id]=1;persist();repaint();push()}
function upsert(n){const c=clone(n),i=S.items.findIndex(x=>x.id===n.id);if(i<0)S.items.unshift(c);else S.items[i]=c}
function confirmDel(t,s,c){return new Promise(res=>{modal(`<h2>${t}</h2><p class="sub">${s}</p><div style="display:flex;gap:10px;margin-top:22px"><button class="btn ghost" style="flex:1" id="ntCn">Cancel</button><button class="btn danger" style="flex:1" id="ntCo">${c}</button></div>`);Q('#ntCn').onclick=()=>{closeModal();res(false)};Q('#ntCo').onclick=()=>{closeModal();res(true)}})}

window.axNote={
  new(){openEd()},open(id){openEd(id)},
  pin(id){const n=find(id);if(n){n.pinned=!n.pinned;touch(n)}},
  tick(id,k){const n=find(id);if(!n||n.trash)return;const it=parse(n);if(!it[k])return;it[k].d=!it[k].d;n.body=JSON.stringify(it);touch(n)},
  restore(id){const n=find(id);if(n){n.trash=0;touch(n);ok('Note restored')}},
  async purge(id){
    if(!await confirmDel('Delete forever?','This note will be permanently removed.','Delete'))return;
    S.items=S.items.filter(x=>x.id!==id);delete S.dirty[id];persist();repaint();
    try{await api('noteDel',{ids:[id]});ok('Note deleted')}catch(e){bad(e.message);load()}
  },
  async empty(){
    if(!await confirmDel('Empty trash?','Every note in the trash will be permanently removed.','Empty trash'))return;
    S.items=S.items.filter(x=>!x.trash);persist();repaint();
    try{await api('noteDel',{empty:true});ok('Trash emptied')}catch(e){bad(e.message);load()}
  },
  setF(f){S.f=f;S.tag='';repaint()},setTag(t){S.tag=S.tag===t?'':t;repaint()},setQ(v){S.q=v;repaint()}
};

/* ───────── editor ───────── */
function openEd(id){
  if(ED)closeEd(true);
  const ex=id?find(id):null,fresh=!ex;
  const n=ex?clone(ex):{id:rid(),title:'',body:'',kind:'text',color:0,pinned:false,tags:[],at:Date.now(),up:Date.now(),trash:0};
  ED={n,fresh,saved:!fresh,items:n.kind==='list'?parse(n):[]};
  const ov=document.createElement('div');ov.id='nted';ov.className='nt-ov';
  ov.innerHTML=`<div class="nt-bg"></div><div class="nt-sheet" role="dialog" aria-modal="true" aria-label="Note editor" style="--nc:${COL[n.color]}">
   <div class="nt-top"><span class="nt-st mono" id="ntSt">${fresh?'New note':'Synced'}</span><div class="nt-act">
    <button type="button" class="nt-ib ${n.pinned?'on':''}" id="ntPin" aria-label="Pin">${I.pin}</button>
    <button type="button" class="nt-ib" id="ntKind" aria-label="Toggle checklist">${n.kind==='list'?I.text:I.list}</button>
    <button type="button" class="nt-ib" id="ntTr" aria-label="Trash or restore">${n.trash?I.undo:I.trash}</button>
    <button type="button" class="btn primary mini" id="ntDone">Done</button></div></div>
   <div class="nt-scroll"><input class="nt-t" id="ntT" placeholder="Title" maxlength="120" value="${esc(n.title)}" autocomplete="off"><div id="ntB"></div><div class="nt-tags" id="ntTags"></div></div>
   <div class="nt-foot"><div class="nt-dots">${COL.map((c,i)=>`<button type="button" class="nt-dot ${i===n.color?'on':''}" data-c="${i}" style="--d:${c}" aria-label="${CN[i]}"></button>`).join('')}</div><span class="mono" id="ntW"></span></div></div>`;
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  paintBody();paintTags();syncFab();
  ov.addEventListener('input',onInput);ov.addEventListener('click',onClick);ov.addEventListener('keydown',onKey);
  setTimeout(()=>{const f=fresh?Q('#ntT'):(Q('#ntX')||null);if(f&&innerWidth>700||fresh&&f)f.focus()},320);
}
function collect(){
  const n=ED.n,t=Q('#ntT');if(t)n.title=t.value;
  if(n.kind==='list')n.body=JSON.stringify(ED.items.filter(i=>i.t.trim()).map(i=>({t:i.t.slice(0,200),d:!!i.d})));
  else{const x=Q('#ntX');if(x)n.body=x.value}
}
function isEmpty(n){return !n.title.trim()&&(n.kind==='list'?!parse(n).length:!n.body.trim())}
function dirty(){setSt('Editing…');clearTimeout(TM);TM=setTimeout(commit,700)}
function commit(){
  clearTimeout(TM);if(!ED)return;collect();const n=ED.n;
  if(isEmpty(n)&&ED.fresh&&!ED.saved){setSt('');return}
  n.up=Date.now();ED.saved=true;upsert(n);S.dirty[n.id]=1;persist();repaint();setSt('Saving…');push();
}
function closeEd(quick){
  if(!ED)return;commit();const el=Q('#nted');ED=null;document.body.style.overflow='';
  if(el){if(quick)el.remove();else{el.classList.add('out');setTimeout(()=>el.remove(),270)}}
  syncFab();
}
function grow(){const x=Q('#ntX');if(x){x.style.height='auto';x.style.height=Math.max(180,x.scrollHeight)+'px'}}
function stat(){
  const w=Q('#ntW');if(!w||!ED)return;
  if(ED.n.kind==='list')w.textContent=ED.items.filter(i=>i.d).length+'/'+ED.items.length+' done';
  else{const x=Q('#ntX');w.textContent=words(x?x.value:ED.n.body)+' words'}
}
function paintBody(){
  const n=ED.n,B=Q('#ntB');
  if(n.kind==='list'){if(!ED.items.length)ED.items=[{t:'',d:false}];B.innerHTML='<div class="nt-l" id="ntL"></div>';paintList()}
  else{B.innerHTML=`<textarea id="ntX" placeholder="Start typing…" maxlength="20000">${esc(n.body)}</textarea>`;grow()}
  stat();
}
function paintList(focus){
  const L=Q('#ntL');if(!L)return;
  L.innerHTML=ED.items.map((it,i)=>`<div class="nt-r ${it.d?'d':''}" data-i="${i}"><button type="button" class="nt-bx ${it.d?'on':''}" aria-label="Done"></button><input class="nt-lin" value="${esc(it.t)}" placeholder="List item" maxlength="200" autocomplete="off"><button type="button" class="nt-x" aria-label="Remove">✕</button></div>`).join('')+'<button type="button" class="nt-add">+ Add item</button>';
  if(focus!=null){const f=L.querySelectorAll('.nt-lin')[focus];if(f){f.focus();try{f.setSelectionRange(f.value.length,f.value.length)}catch(e){}}}
  stat();
}
function paintTags(focus){
  const T=Q('#ntTags');if(!T)return;
  T.innerHTML=ED.n.tags.map((t,i)=>`<span class="nt-tag">#${esc(t)}<button type="button" data-ti="${i}" aria-label="Remove tag">✕</button></span>`).join('')+(ED.n.tags.length<8?'<input class="nt-tg-in" id="ntTg" placeholder="+ tag" maxlength="21" autocomplete="off">':'');
  if(focus){const f=Q('#ntTg');if(f)f.focus()}
}
function addTag(v){
  v=String(v).replace(/[,#\s]/g,'').toLowerCase().slice(0,20);const t=ED.n.tags;
  if(v&&t.indexOf(v)<0&&t.length<8){t.push(v);paintTags(true);dirty()}else{const f=Q('#ntTg');if(f)f.value=''}
}
function onInput(e){
  if(!ED)return;const t=e.target;
  if(t.id==='ntT'){ED.n.title=t.value;dirty()}
  else if(t.id==='ntX'){grow();stat();dirty()}
  else if(t.classList.contains('nt-lin')){const r=t.closest('.nt-r');ED.items[+r.dataset.i].t=t.value;dirty()}
  else if(t.id==='ntTg'&&/[,\s]$/.test(t.value))addTag(t.value);
}
function onKey(e){
  if(!ED)return;const t=e.target;
  if(t.classList.contains('nt-lin')){
    const i=+t.closest('.nt-r').dataset.i;
    if(e.key==='Enter'){e.preventDefault();if(ED.items.length<200){ED.items.splice(i+1,0,{t:'',d:false});paintList(i+1);dirty()}}
    else if(e.key==='Backspace'&&!t.value&&ED.items.length>1){e.preventDefault();ED.items.splice(i,1);paintList(Math.max(0,i-1));dirty()}
  }else if(t.id==='ntTg'){
    if(e.key==='Enter'){e.preventDefault();addTag(t.value)}
    else if(e.key==='Backspace'&&!t.value&&ED.n.tags.length){ED.n.tags.pop();paintTags(true);dirty()}
  }else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();closeEd()}
}
function onClick(e){
  if(!ED)return;const t=e.target;
  if(t.classList.contains('nt-bg')){closeEd();return}
  const b=t.closest('button');if(!b)return;const n=ED.n;
  if(b.id==='ntDone')closeEd();
  else if(b.id==='ntPin'){n.pinned=!n.pinned;b.classList.toggle('on',n.pinned);dirty()}
  else if(b.id==='ntKind'){
    collect();
    if(n.kind==='text'){
      const ls=(n.body||'').split('\n').map(s=>s.replace(/^\s*[-*•]\s*(\[[ xX]\]\s*)?/,'').trim()).filter(Boolean);
      ED.items=ls.slice(0,200).map(s=>({t:s.slice(0,200),d:false}));n.kind='list';
    }else{n.body=ED.items.map(i=>i.t).filter(s=>s.trim()).join('\n');n.kind='text'}
    b.innerHTML=n.kind==='list'?I.text:I.list;paintBody();dirty();
  }
  else if(b.id==='ntTr'){
    collect();const was=n.trash;n.trash=was?0:Date.now();commit();
    if(!was){closeEd();ok('Moved to trash','Restore it from the Trash tab')}else{b.innerHTML=I.trash;ok('Note restored')}
  }
  else if(b.classList.contains('nt-dot')){
    n.color=+b.dataset.c;ov().querySelectorAll('.nt-dot').forEach(d=>d.classList.toggle('on',d===b));
    Q('.nt-sheet').style.setProperty('--nc',COL[n.color]);dirty();
  }
  else if(b.classList.contains('nt-bx')){
    const r=b.closest('.nt-r'),i=+r.dataset.i;ED.items[i].d=!ED.items[i].d;b.classList.toggle('on',ED.items[i].d);r.classList.toggle('d',ED.items[i].d);stat();dirty();
  }
  else if(b.classList.contains('nt-x')){const i=+b.closest('.nt-r').dataset.i;ED.items.splice(i,1);if(!ED.items.length)ED.items=[{t:'',d:false}];paintList(Math.max(0,i-1));dirty()}
  else if(b.classList.contains('nt-add')){ED.items.push({t:'',d:false});paintList(ED.items.length-1);dirty()}
  else if(b.dataset.ti!=null){n.tags.splice(+b.dataset.ti,1);paintTags();dirty()}
}
const ov=()=>Q('#nted');

/* ───────── shortcuts, FAB, nav ───────── */
document.addEventListener('keydown',e=>{
  if(ED&&e.key==='Escape'){e.preventDefault();closeEd();return}
  if(e.key==='n'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!ED&&TOKEN&&ME&&curView()==='notes'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')&&!e.target.isContentEditable&&Q('#pal')&&Q('#pal').classList.contains('hide')&&!Q('#modal')){e.preventDefault();openEd()}
});
const fab=document.createElement('button');fab.type='button';fab.className='nt-fab';fab.setAttribute('aria-label','New note');fab.innerHTML=I.plus;fab.onclick=()=>openEd();document.body.appendChild(fab);
function syncFab(){fab.classList.toggle('on',!!(TOKEN&&ME)&&curView()==='notes'&&!ED&&!Q('#modal'))}
setInterval(syncFab,300);addEventListener('hashchange',syncFab);

const nav=document.getElementById('nav');
if(nav&&!nav.querySelector('[data-v="notes"]')){
  const b=document.createElement('button');b.dataset.v='notes';b.textContent='Notes';b.onclick=()=>go('notes');
  nav.insertBefore(b,nav.querySelector('[data-v="settings"]'));
}
if(/^#notes/.test(location.hash)&&TOKEN)route();else if(typeof fitNav==='function')fitNav();
})();
