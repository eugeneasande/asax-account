/* ASAX APPS: guided Apps page that adapts with use, app dock, and a mini app bar that never covers content. ?apps=classic restores the old page */
(()=>{'use strict';
if(typeof RV==='undefined'||typeof appsAll!=='function'||/[?&]apps=classic/.test(location.search))return;
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const x=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let q='',edit=false;
const state=()=>Object.assign({n:{},total:0,days:[],hide:false},J('asax_apps_learn',{}));
const GROUPS=[['Talk to people',/mail|echo|chat|message|call/i],['Manage money',/pay|financ|money|ledger|wallet|invoice|receipt/i],['Plan and explore',/./]];
const css=document.createElement('style');css.textContent=`
.ap{max-width:900px;margin:0 auto;padding-bottom:104px;display:flex;flex-direction:column;gap:14px}.ap h1{font-size:38px;letter-spacing:-.025em;margin:0}.ap h2{font-size:19px;margin:8px 0 0}
.ap input{height:46px;border:0;border-radius:14px;padding:0 16px;font:inherit;background:var(--surface);color:var(--text)}
.ap-card{background:var(--surface);border-radius:22px;padding:6px 16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));column-gap:22px}
.ap-row{display:flex;align-items:center;gap:13px;padding:12px 0}.ap-row>div{flex:1;min-width:0}.ap-row b{display:block}.ap-row small{display:block;color:var(--text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;transition:transform .15s}.ap button:active,.ap-dock button:active{transform:scale(.94)}
.ap button.ap-pill{min-height:40px;padding:0 18px;border-radius:99px;background:color-mix(in srgb,var(--text) 9%,transparent);font-weight:600}
.ap-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:18px 8px;background:var(--surface);border-radius:28px;padding:22px 10px}.ap-grid button{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12.5px;position:relative;overflow-wrap:anywhere}
.ap-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:120;display:flex;gap:14px;padding:11px 15px;border-radius:28px;background:color-mix(in srgb,var(--surface) 75%,transparent);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 14px 34px -12px #0007;animation:apup .5s cubic-bezier(.3,1.4,.5,1)}
.ap-dock button{border:0;background:none;padding:0;cursor:pointer;position:relative;transition:transform .15s}.ap-dock em,.ap-grid em{position:absolute;top:-5px;right:-5px;background:#e5484d;color:#fff;border-radius:99px;font:700 11px system-ui;padding:2px 6px}
@keyframes apup{from{opacity:0;transform:translate(-50%,30px)}}
#mini .mn-cap{position:static;order:-1;flex:none;justify-content:flex-end;margin:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;height:38px;padding:0 4px 0 16px;background:#000;color:#fff;border:0;box-shadow:none}
#mini .mn-cap::before{content:attr(data-name);flex:1;font:600 13px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mini .mn-cap u{background:#fff3}
body.axd-mini #axd,body.axd-mini #axp-fab{display:none!important}@media(prefers-reduced-motion:reduce){.ap-dock{animation:none}}`;css.textContent+=`body #mini{padding-top:0!important}body #mini .mn-cap,body #mini.ready .mn-cap{display:flex!important}
.ap-md{order:9;flex:none;display:flex;gap:8px;align-items:center;justify-content:safe center;overflow-x:auto;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#000;color:#fff;position:relative;z-index:7}
.ap-md button{flex:none;min-width:44px;height:44px;border:0;border-radius:13px;background:#1c1e24;color:#fff;font:600 12px system-ui;padding:0 10px;cursor:pointer}.ap-md button.ic{padding:0;background:none}`;document.head.append(css);

/* the mini app's own dock: home, the app's own actions, then other apps */
let acts=[],actsFor=null;
function miniDock(){const m=document.getElementById('mini'),f=document.getElementById('mnF');if(!m||!f)return;
 if(actsFor!==f){actsFor=f;acts=[]}let d=m.querySelector('.ap-md');if(!d){d=document.createElement('nav');d.className='ap-md';d.setAttribute('aria-label','Mini app dock');m.append(d)}else if(d.dataset.n==String(acts.length))return;
 d.dataset.n=acts.length;const others=ranked().top.filter(a=>a.name!==f.title).slice(0,5);
 d.innerHTML='<button data-h>Home</button><button data-r>Reload</button>'+acts.map((a,i)=>`<button data-a="${i}">${x(a.label)}</button>`).join('')+others.map(a=>`<button class="ic" data-o="${x(a.id)}" aria-label="${x(a.name)}">${appIc(a,40)}</button>`).join('');
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const h=()=>{miniClose()};
  if('h' in b.dataset){h();setTimeout(()=>go('home'),350)}else if('r' in b.dataset)mnLoad();
  else if(b.dataset.a!==undefined)f.contentWindow.postMessage({type:'asax:dock-action',id:acts[b.dataset.a].id},new URL(f.src).origin);
  else{const a=appsAll().find(y=>y.id===b.dataset.o);if(a&&a.url&&!a.run)A.open(a.id);else{h();setTimeout(()=>A.open(b.dataset.o),350)}}}}
addEventListener('message',e=>{const f=document.getElementById('mnF');if(!f||e.source!==f.contentWindow||e.data?.type!=='asax:dock'||!Array.isArray(e.data.actions))return;
 try{if(e.origin!==new URL(f.src).origin)return}catch(_){return}miniDock();acts=e.data.actions.slice(0,4);const d=document.querySelector('.ap-md');if(d)d.dataset.n='x';miniDock()});

const badge=a=>{try{const n=appBadge(a);return n?`<em>${x(n)}</em>`:''}catch(e){return''}};
const A=window.AXA={
 open(id){const s=state(),d=new Date().toDateString();s.n[id]=(s.n[id]||0)+1;s.total++;if(!s.days.includes(d))s.days=s.days.concat(d).slice(-30);W('asax_apps_learn',s);axTap(id)},
 search(v){q=v;const b=document.getElementById('apb');if(b)b.innerHTML=body()},
 guide(h){const s=state();s.hide=h;W('asax_apps_learn',s);route()},
 edit(){edit=!edit;route()},
 pin(id){let p=J('asax_apps_pins',[]);p=p.includes(id)?p.filter(i=>i!==id):p.concat(id);W('asax_apps_pins',p);route()}};
const call=(fn,id)=>`onclick="AXA.${fn}(${x(JSON.stringify(id))})"`;
function ranked(){const s=state(),p=J('asax_apps_pins',[]);return{s,p,all:appsAll(),top:appsAll().sort((a,b)=>(p.includes(b.id)-p.includes(a.id))||((s.n[b.id]||0)-(s.n[a.id]||0)))}}
const rows=l=>`<div class="ap-card">${l.map(a=>`<div class="ap-row">${appIc(a,48)}<div><b>${x(a.name)}</b><small>${x(a.desc||'Open '+a.name)}</small></div><button class="ap-pill" ${call(edit?'pin':'open',a.id)}>${edit?(J('asax_apps_pins',[]).includes(a.id)?'Unpin':'Pin'):'Open'}</button></div>`).join('')}</div>`;
const grid=l=>`<div class="ap-grid">${l.map(a=>`<button ${call(edit?'pin':'open',a.id)}>${appIc(a,60)}${badge(a)}<span>${edit&&J('asax_apps_pins',[]).includes(a.id)?'Pinned: ':''}${x(a.name)}</span></button>`).join('')}</div>`;
function body(){const{s,p,all,top}=ranked(),k=q.trim().toLowerCase();
 if(k){const f=all.filter(a=>(a.name+' '+(a.desc||'')).toLowerCase().includes(k));return f.length?rows(f):'<p>No app matches that.</p>'}
 const regular=s.total>=40&&s.days.length>=7,fresh=s.total<10&&!s.hide;
 if(regular&&!edit)return grid(top);
 let h=fresh?`<div class="ap-card" style="display:block;padding:16px"><div class="ap-row"><div><b>New here? Start with these</b></div><button class="ap-pill" onclick="AXA.guide(true)">Hide</button></div>${[['Set up your profile','personal'],['Secure your account','security'],['See all your notifications','notifications']].map((t,i)=>`<button class="ap-row" onclick="go('${t[1]}')">${i+1}. ${t[0]} ›</button>`).join('')}</div>`:'';
 if(!fresh&&s.total)h+='<h2>Continue</h2>'+rows(top.slice(0,3));
 const seen=new Set();GROUPS.forEach(([t,re])=>{const l=all.filter(a=>!seen.has(a.id)&&re.test(a.id+' '+a.name+' '+(a.cat||'')));l.forEach(a=>seen.add(a.id));if(l.length)h+=`<h2>${t}</h2>`+rows(l)});
 return h+(fresh?'':'<button class="ap-pill" style="align-self:flex-start" onclick="AXA.guide(false)">Show getting started</button>')}
RV.apps=()=>{const{top}=ranked();return`<div class="ap"><div style="display:flex;justify-content:space-between;align-items:center"><h1>Apps</h1><button class="ap-pill" onclick="AXA.edit()">${edit?'Done':'Edit pins'}</button></div><input aria-label="Search apps" placeholder="What do you want to do?" value="${x(q)}" oninput="AXA.search(this.value)"><div id="apb" style="display:flex;flex-direction:column;gap:14px">${body()}</div></div><nav class="ap-dock" aria-label="Favourite apps">${top.slice(0,4).map(a=>`<button aria-label="${x(a.name)}" ${call('open',a.id)}>${appIc(a,50)}${badge(a)}</button>`).join('')}</nav>`};

new MutationObserver(()=>{const c=document.querySelector('#mini .mn-cap:not([data-name])'),f=document.getElementById('mnF');if(c&&f)c.dataset.name=f.title;miniDock()}).observe(document.body,{childList:true,subtree:true});
addEventListener('load',()=>{if(location.hash==='#apps')route()});
})();
