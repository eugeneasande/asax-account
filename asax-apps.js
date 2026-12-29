/* ASAX APPS: professional app launcher — guided onboarding, usage-aware pins/recent, category sections, mini app dock. ?apps=classic restores the old page */
(()=>{'use strict';
if(typeof RV==='undefined'||typeof appsAll!=='function'||/[?&]apps=classic/.test(location.search))return;
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const x=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let q='',edit=false,apFilter='',apView='grid';
const state=()=>Object.assign({n:{},total:0,days:[],hide:false},J('asax_apps_learn',{}));
const GROUPS=[['Talk to people',/mail|echo|chat|message|call/i],['Manage money',/pay|financ|money|ledger|wallet|invoice|receipt/i],['Plan and explore',/./]];
const css=document.createElement('style');css.textContent=`
/* ── ASAX Apps — professional launcher ── */
.apps-wrap{max-width:920px;margin:0 auto;padding-bottom:114px}
.apps{display:flex;flex-direction:column;gap:16px}
.apps-hero{display:flex;flex-direction:column;gap:8px}
.apps-hero h1{font-size:clamp(26px,5.5vw,40px);font-weight:650;letter-spacing:-.035em;line-height:1.12;margin:0}
.apps-hero p{margin:0;color:var(--text-2);font-size:15px}
.apps-search{position:relative;margin:6px 0 2px}
.apps-search input{width:100%;height:50px;border-radius:14px;border:1px solid var(--rim);background:var(--surface);color:var(--text);padding:0 18px 0 46px;font:inherit;font-size:15px;transition:border-color .3s var(--ease),box-shadow .3s var(--ease)}
.apps-search input:focus{border-color:var(--rim-hi);outline:0;box-shadow:0 0 0 3px rgba(255,255,255,.08)}
.apps-search svg{position:absolute;left:16px;top:50%;transform:translateY(-50%);width:19px;height:19px;color:var(--text-3)}
.apps-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 0}
.apps-chip{display:inline-flex;align-items:center;gap:7px;height:32px;border-radius:999px;border:1px solid var(--rim);background:rgba(255,255,255,.04);color:var(--text-2);font-size:12.5px;font-weight:500;padding:0 12px;cursor:pointer;transition:.3s var(--ease);white-space:nowrap}
.apps-chip:hover{border-color:var(--rim-hi);color:var(--text)}
.apps-chip.on{border-color:var(--c,var(--rim-hi));color:var(--c,var(--lumen));background:color-mix(in srgb,var(--c,var(--text)) 14%,transparent)}
.apps-chip em{font:700 11px var(--sans);font-style:normal;color:var(--text-3);margin-left:6px}
.apps-chip.on em{color:inherit}
.apps-section{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:30px 0 12px}
.apps-section h2{font-size:15px;font-weight:600;letter-spacing:-.01em;color:var(--text)}
.apps-section em{font:500 11px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--text-3)}
.apps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(152px,1fr));gap:14px}
.apps-list{display:flex;flex-direction:column;gap:9px}
.apps-tile{position:relative;display:flex;flex-direction:column;gap:10px;padding:17px 14px 16px;border-radius:17px;border:1px solid var(--rim);background:var(--grad);color:var(--text);transition:border-color .3s var(--ease),transform .3s var(--ease),box-shadow .3s var(--ease);box-shadow:var(--shadow);text-align:left}
.apps-tile:hover{border-color:var(--rim-hi);transform:translateY(-3px);box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 26px 64px -22px rgba(0,0,0,.75)}
.apps-tile:active{transform:scale(.97)}
.apps-tile .apic{width:46px;height:46px;border-radius:13px;flex:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 24px -10px var(--c)}
.apps-tile b{font-size:14px;font-weight:600;display:block;margin-top:1px;letter-spacing:-.01em}
.apps-tile span{font-size:12.5px;color:var(--text-3);line-height:1.4;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.apps-badge{position:absolute;top:12px;right:12px;min-width:20px;height:20px;border-radius:10px;background:#ff4d4d;color:#fff;font:700 11px/20px var(--sans);text-align:center;padding:0 6px;box-shadow:0 0 0 2px var(--void)}
.apps-pin{position:absolute;top:12px;left:12px;width:28px;height:28px;border-radius:9px;border:0;background:rgba(0,0,0,.4);color:var(--text-2);cursor:pointer;display:grid;place-items:center;font-size:13px;transition:.3s var(--ease);opacity:0}
.apps-tile:hover .apps-pin{opacity:1}
.apps-pin.on{background:var(--c,var(--lumen));color:#0b0d10}
.apps-empty{padding:46px 16px;text-align:center;color:var(--text-2)}
.apps-empty b{display:block;color:var(--text);font-size:16px;margin-bottom:6px;letter-spacing:-.01em}
.apps-empty p{font-size:14px;max-width:260px;margin:0 auto}
.apps-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:120;display:flex;gap:10px;padding:10px 14px;border-radius:26px;background:color-mix(in srgb,var(--surface) 80%,transparent);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--rim);box-shadow:0 14px 36px -14px rgba(0,0,0,.6)}
.apps-dock button{width:46px;height:46px;border-radius:12px;border:0;background:rgba(255,255,255,.07);color:var(--text);cursor:pointer;display:grid;place-items:center;transition:.3s var(--ease);position:relative}
.apps-dock button:hover{background:rgba(255,255,255,.13);transform:translateY(-2px)}
.apps-dock button .apps-badge{top:8px;right:8px}
.apps-view{display:flex;align-items:center;gap:6px}
.apps-view button{width:34px;height:34px;border-radius:9px;border:1px solid var(--rim);background:rgba(255,255,255,.04);color:var(--text-2);cursor:pointer;display:grid;place-items:center;font-size:15px;transition:.3s var(--ease)}
.apps-view button.on{background:var(--grad);border-color:var(--rim-hi);color:var(--lumen)}
.apps-pill{border:0;border-radius:10px;padding:7px 16px;background:rgba(255,255,255,.1);color:var(--text);font:600 12.5px var(--sans);cursor:pointer;transition:.3s var(--ease)}
.apps-pill:hover{background:rgba(255,255,255,.16)}
@media(max-width:640px){.apps-wrap{width:100%;padding:0 12px}.apps-grid{grid-template-columns:repeat(auto-fill,minmax(132px,1fr))}}
@media(prefers-reduced-motion:reduce){.apps-tile,.apps-dock button{transition:none}}
`;document.head.append(css);
css.textContent+=`body #mini{padding-top:0!important}
.ap-md{order:9;flex:none;display:flex;gap:8px;align-items:center;justify-content:safe center;overflow-x:auto;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#000;color:#fff;position:relative;z-index:7}
.ap-md button{flex:none;min-width:44px;height:44px;border:0;border-radius:13px;background:#1c1e24;color:#fff;font:600 12px system-ui;padding:0 10px;cursor:pointer}.ap-md button.ic{padding:0;background:none}`;

const badge=a=>{try{const n=appBadge(a);return n?`<em class="apps-badge">${n>9?'9+':n}</em>`:''}catch(e){return''}};
const AXA=window.AXA={
 open(id){const s=state(),d=new Date().toDateString();s.n[id]=(s.n[id]||0)+1;s.total++;if(!s.days.includes(d))s.days=s.days.concat(d).slice(-30);W('asax_apps_learn',s);axTap(id)},
 search(v){q=v;const b=document.getElementById('apb');if(b)b.innerHTML=body();try{route()}catch(e){}},
 guide(h){const s=state();s.hide=h;W('asax_apps_learn',s);route()},
 edit(){edit=!edit;route()},
 pin(id){let p=J('asax_apps_pins',[]);p=p.includes(id)?p.filter(i=>i!==id):p.concat(id);W('asax_apps_pins',p);route()}};
function axFilter(v){apFilter=v;route();}
function axView(v){apView=v;route();}
const call=(fn,id)=>`onclick="AXA.${fn}(${x(JSON.stringify(id))})"`;
function ranked(){const s=state(),p=J('asax_apps_pins',[]);return{s,p,all:appsAll(),top:appsAll().sort((a,b)=>(p.includes(b.id)-p.includes(a.id))||((s.n[b.id]||0)-(s.n[a.id]||0)))}}
const section=(t,cnt,html)=>`<div class="apps-section"><h2>${x(t)}</h2>${cnt!=null?`<em>${cnt}</em>`:''}</div>${html}`;
const empty=(t,s)=>`<div class="apps-empty"><b>${x(t)}</b><p>${x(s||'')}</p></div>`;
const tile=(a)=>{const pin=J('asax_apps_pins',[]).includes(a.id),n=appBadge(a);
 return `<div class="apps-tile" role="button" tabindex="0" aria-label="Open ${x(a.name)}" ${call('open',a.id)} style="--c:${appClr(a)}">
  <button type="button" class="apps-pin${pin?' on':''}" onclick="event.stopPropagation();AXA.pin(${x(JSON.stringify(a.id))})" aria-label="${pin?'Unpin':'Pin'} ${x(a.name)}" aria-pressed="${pin}">${AXI.pin}</button>
  ${appIc(a)}${badge(a)}
  <b>${x(a.name)}</b><span>${x(a.desc||'')}</span>
 </div>`};
const grid=l=>`<div class="apps-grid${apView==='list'?' apps-list':''}">${l.map(a=>tile(a)).join('')}</div>`;
const rows=l=>`<div class="apps-list">${l.map(a=>`<div class="apps-tile" role="button" tabindex="0" ${call('open',a.id)} style="--c:${appClr(a)};flex-direction:row;align-items:center;justify-content:space-between;padding:12px 14px">${appIc(a,40)}${badge(a)}<div style="min-width:0"><b>${x(a.name)}</b><span style="display:block;font-size:12px;color:var(--text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x(a.desc||'Open '+a.name)}</span></div><button type="button" class="apps-pill" onclick="event.stopPropagation();AXA.pin(${x(JSON.stringify(a.id))})">${J('asax_apps_pins',[]).includes(a.id)?'Unpin':'Pin'}</button></div>`).join('')}</div>`;
function body(){const{s,p,all,top}=ranked(),k=q.trim().toLowerCase(),st=state(),P=J('asax_apps_pins',[]);
 if(k){const f=all.filter(a=>(a.name+' '+(a.desc||'')).toLowerCase().includes(k));return f.length?section('Results',f.length,grid(f)):empty('No apps match','Try a different word, or browse everything.');}
 if(edit)return rows(all);
 const regular=st.total>=40&&st.days.length>=7;
 const fresh=st.total<10&&!st.hide;
 if(regular)return grid(top);
 if(apFilter==='pinned'){const l=P.map(id=>all.find(a=>a.id===id)).filter(Boolean);return l.length?section('Pinned',l.length,grid(l)):empty('No pinned apps','Open an app\u2019s tile and tap the pin icon to pin it.');}
 if(apFilter==='recent'){const r=axJ('asax_apps_recent',[]).map(id=>all.find(a=>a.id===id)).filter(Boolean).slice(0,8);return r.length?section('Recently used',r.length,grid(r)):empty('No recent apps','Start opening apps and they\u2019ll appear here.');}
 if(apFilter&&apFilter!=='all'){const l=all.filter(a=>a.cat===apFilter);return l.length?section(apFilter,l.length,grid(l)):empty('No apps in this category','');}
 let h='';
 if(fresh){
  h+=`<div class="apps-tile" style="flex-direction:row;align-items:center;justify-content:space-between;padding:16px 18px;border:1px solid var(--rim);background:var(--surface-2)"><div><b>New here? Start with these</b><span>Set up your profile, secure your account, and check your notifications.</span></div><button type="button" class="apps-pill" onclick="AXA.guide(true)">Hide</button></div>`;
  const starters=[['personal','Set up your profile'],['security','Secure your account'],['notifications','See all notifications']];
  h+=`<div class="apps-section"><h2>Starter apps</h2><em>3</em></div>`+grid(starters.map(([id,t])=>{const a=all.find(x=>x.id===id);return a?Object.assign({},a,{desc:t}):null}).filter(Boolean));
  h+=`<div style="text-align:center;margin-top:12px"><button type="button" class="apps-pill" onclick="AXA.guide(false)">Not now</button></div>`;
  return h;
 }
 if(!fresh&&st.total){const r=axJ('asax_apps_recent',[]).map(id=>all.find(a=>a.id===id)).filter(Boolean).slice(0,6);if(r.length)h+=section('Continue',r.length,grid(r));}
 const seen=new Set();GROUPS.forEach(([t,re])=>{const l=all.filter(a=>!seen.has(a.id)&&re.test(a.id+' '+a.name+' '+(a.cat||'')));l.forEach(a=>seen.add(a.id));if(l.length)h+=section(t,l.length,grid(l));});
 return h+(fresh?`<div style="text-align:center;margin-top:12px"><button type="button" class="apps-pill" onclick="AXA.guide(false)">Show getting started</button></div>`:'');
}
RV.apps=()=>{const{top}=ranked(),P=J('asax_apps_pins',[]),all=appsAll();
 const cats={};all.forEach(a=>{cats[a.cat]=(cats[a.cat]||0)+1});
 const chips=[['all','All',all.length]];if(P.length)chips.push(['pinned','Pinned',P.length]);
 Object.keys(cats).sort().forEach(c=>chips.push([c,c,cats[c]]));
 return `<div class="apps-wrap"><div class="apps">
  <div class="apps-hero"><h1>Apps</h1><p>Everything connected to your ASAX ACCOUNT, in one place.</p></div>
  <div class="apps-search">${AXI.q}<input id="axQ" type="text" inputmode="search" placeholder="Search apps" value="${x(q)}" oninput="AXA.search(this.value)" aria-label="Search apps"></div>
  <div class="apps-bar">${chips.map(c=>`<button type="button" class="apps-chip${apFilter===c[0]?' on':''}" style="--c:${appClr({id:c[0]||'all'})}" onclick="axFilter('${c[0]}')">${x(c[1])}<em>${c[2]}</em></button>`).join('')}<div class="apps-view"><button type="button" class="${apView==='grid'?'on':''}" onclick="axView('grid')" aria-label="Grid view">${AXI.grid}</button><button type="button" class="${apView==='list'?'on':''}" onclick="axView('list')" aria-label="List view">${AXI.list}</button></div></div>
  <div id="apb">${body()}</div>
 </div><nav class="apps-dock" aria-label="Favourite apps">${top.slice(0,4).map(a=>`<button type="button" aria-label="${x(a.name)}" ${call('open',a.id)}>${appIc(a,40)}${badge(a)}</button>`).join('')}</nav></div>`;
};

new MutationObserver(()=>{const c=document.querySelector('#mini .mn-cap:not([data-name])'),f=document.getElementById('mnF');if(c&&f)c.dataset.name=f.title;miniDock()}).observe(document.body,{childList:true,subtree:true});
addEventListener('load',()=>{if(location.hash==='#apps')route()});
})();
