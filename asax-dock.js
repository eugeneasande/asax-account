/* ASAX DOCK v1.1 · capsule mode
   While an app is open (Mail, Notes, Echo, Finance, a mini app, or anything added later) the header and
   top strip fold into one capsule that knows what that app can do.
   Load LAST in index.html:  <script src="/asax-dock.js?v=1"></script>

   GOING BACK:  capsule > "Classic header"  ·  Settings > Capsule mode  ·  open with ?dock=0  (?dock=1 turns it on)
                or delete the script line in index.html.

   FOR YOUR OTHER SCRIPTS
     ASAX_DOCK.register('viewname',{name,actions:()=>[{label,run,badge}],status:()=>'text'})
     ASAX_DOCK.activity({text:'Uploading',progress:.4})      // ASAX_DOCK.activity(null) clears it
   FOR MINI APPS (iframe)
     parent.postMessage({type:'asax:dock',status:'3 drafts',actions:[{id:'new',label:'New invoice'}]},'https://accounts.asax.co.ke')
     and listen for {type:'asax:dock-action',id:'new'}                                                        */
(function () {
  'use strict';
  if (window.__axDock || typeof RV === 'undefined' || typeof curView !== 'function') return;
  window.__axDock = 1;

  const CORE = ['home', 'apps', 'personal', 'security', 'systems', 'developers', 'activity', 'notifications', 'settings'];
  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const put = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } };
  const e_ = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const flag = new URLSearchParams(location.search).get('dock');
  if (flag === '0') put('asax_dock', 'off');
  if (flag === '1') put('asax_dock', 'on');
  let on = get('asax_dock') !== 'off', zen = get('asax_dock_zen') === '1';

  const REG = {}, MINIX = new Map();
  let ACT = null, mode = null, open = false, sig = '', acts = [];

  /* ───────── styles ───────── */
  const css = document.createElement('style');
  css.id = 'ax-dock-css';
  css.textContent = `
#axd{position:fixed;left:50%;top:calc(6px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:150;display:none;overflow:hidden;
 background:#000;color:#eceef2;border-radius:20px;box-shadow:0 0 0 1px rgba(255,255,255,.13),0 18px 40px -14px rgba(0,0,0,.75);
 transition:width .5s cubic-bezier(.34,1.3,.5,1),height .5s cubic-bezier(.34,1.3,.5,1),border-radius .35s,opacity .2s,transform .35s cubic-bezier(.34,1.3,.5,1);font:500 13px var(--sans);user-select:none;-webkit-user-select:none}
body.axd #axd{display:block}
body.axd-mini #axd{z-index:440}
#axd.open{border-radius:26px}
#axd.away{opacity:0;pointer-events:none;transform:translateX(-50%) scale(.6)}
#axd-bd{position:fixed;inset:0;z-index:149;display:none}
body.axd #axd-bd.on{display:block}body.axd-mini #axd-bd{z-index:439}
#axd button{font:inherit;color:inherit;cursor:pointer;background:none;border:0}
#axd button:focus-visible{outline:2px solid #9be6b4;outline-offset:-2px}
.axd-ico .apic>img{width:100%;height:100%;object-fit:cover}
#axd svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.axd-pill{position:absolute;left:0;top:0;width:max-content;max-width:calc(100vw - 16px);height:40px;display:flex;align-items:center;gap:8px;padding:0 6px;box-sizing:border-box}
#axd.open .axd-pill{width:100%}
#axd.open .axd-main{flex:1;justify-content:center}
#axd .axd-main>svg{transition:transform .3s}#axd.open .axd-main>svg{transform:rotate(180deg)}
#axd .axd-main{display:flex;align-items:center;gap:9px;height:100%;padding:0 4px;min-width:0}
.axd-ico{display:grid;place-items:center;width:28px;height:28px;flex:none}
.axd-ico .apic{width:28px!important;height:28px!important;border-radius:9px!important}
.axd-name{font-weight:650;white-space:nowrap;max-width:34vw;overflow:hidden;text-overflow:ellipsis}
.axd-st{font:500 11px var(--mono);color:#8d93a1;white-space:nowrap;max-width:26vw;overflow:hidden;text-overflow:ellipsis}
.axd-bg{font:700 10.5px/18px var(--sans);min-width:18px;padding:0 5px;border-radius:9px;background:#fff;color:#000;text-align:center;font-style:normal}
.axd-bg:empty{display:none}
#axd .axd-r{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08)}
#axd .axd-r:hover{background:rgba(255,255,255,.18)}
.axd-pr{position:absolute;left:18px;right:18px;bottom:2px;height:2px;border-radius:2px;background:#9be6b4;transform-origin:left;transform:scaleX(0);box-shadow:0 0 8px #9be6b4}
.axd-panel{position:absolute;left:0;top:40px;width:min(520px,calc(100vw - 16px));max-height:calc(100dvh - 64px);box-sizing:border-box;overflow:auto;padding:6px 14px 14px;opacity:0;pointer-events:none;transition:opacity .25s}
#axd.open .axd-panel{opacity:1;pointer-events:auto;transition-delay:.08s}
.axd-grid:empty{display:none}
.axd-h{font:500 9.5px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:#6c7280;margin:12px 2px 7px}
.axd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:7px}
#axd .axd-a{display:flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:6px 10px;border-radius:13px;background:rgba(255,255,255,.07);line-height:1.25;transition:background .2s}
#axd .axd-a:hover{background:rgba(255,255,255,.16)}
#axd .axd-a.pri{background:#eceef2;color:#0c0d10}
.axd-apps{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}.axd-apps::-webkit-scrollbar{display:none}
#axd .axd-app{position:relative;flex:none;width:68px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 2px;border-radius:14px;font-size:11px;color:#a3a8b5}
#axd .axd-app:hover{background:rgba(255,255,255,.09);color:#fff}
.axd-app span{max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.axd-app .axd-bg{position:absolute;top:2px;right:8px}
.axd-ft{display:flex;flex-wrap:wrap;gap:4px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1)}
#axd .axd-ft button{padding:6px 10px;border-radius:99px;color:#a3a8b5;font-size:12px}
#axd .axd-ft button:hover{background:rgba(255,255,255,.1);color:#fff}
#axd.zen:not(.open){height:7px!important;width:90px!important;top:calc(3px + env(safe-area-inset-top,0px));background:linear-gradient(90deg,#5b6070,#eceef2,#9be6b4);cursor:pointer}
#axd.zen:not(.open) .axd-pill{opacity:0}
#axd.zen:not(.open)::after{content:"";position:absolute;inset:0}

/* ───────── room for the app ───────── */
body.axd>header,body.axd>#topbar,body.axd>footer{display:none!important}
body.axd>main{width:min(920px,calc(100% - 20px))!important;max-width:none!important;margin:0 auto!important;padding-bottom:8px!important}
body.axd.axd-wide>main{width:calc(100% - 20px)!important}
body.axd .bk{max-width:none}
body.axd-mini #pal{z-index:445}
body.axd #app>.view>.sechead:not(:has(input,select)),body.axd #app>.view>.nt-head{display:none}
body.axd-mini #mini{padding-top:calc(52px + env(safe-area-inset-top,0px))}
body.axd-mini #mini.ready .mn-cap{display:none}
body.axd-mini.axd-zen #mini{padding-top:calc(14px + env(safe-area-inset-top,0px))}
@media(min-width:1001px){
 body.axd .mx-app{height:calc(100dvh - var(--axd-top,52px) - 10px);grid-template-rows:minmax(0,1fr);align-items:stretch}
 body.axd .mx-side{position:static;overflow:auto;min-height:0}
 body.axd .mx-l{display:flex;flex-direction:column;min-height:0}
 body.axd .mx-app.lc .mx-l{display:none}
 body.axd .mx-ls{flex:1;min-height:0;max-height:none}
 body.axd .mx-r{overflow:auto;min-height:0}
 body.axd .mx-rd{min-height:100%}
}
@media(max-width:1000px){body.axd .mx-ls{max-height:calc(100dvh - 220px)}}
body.axd #echo{height:calc(100dvh - var(--axd-top,52px) - 10px);min-height:420px;grid-template-rows:minmax(0,1fr)}
body.axd .ec-l,body.axd .ec-r{min-height:0;max-height:none;height:100%}
@media(prefers-reduced-motion:reduce){#axd,#axd *{transition:none!important}}
`;
  document.head.appendChild(css);

  /* ───────── capsule ───────── */
  /* glow: soft aura in the app's colour; pulses and says what arrived when something new comes in */
  css.textContent += `#axd{--g:#9be6b4;box-shadow:0 0 0 1px color-mix(in srgb,var(--g) 45%,transparent),0 0 24px -6px var(--g),0 18px 40px -14px rgba(0,0,0,.75)}
#axd.ping{animation:axdping 1.1s ease-out 3}@keyframes axdping{40%{box-shadow:0 0 0 3px var(--g),0 0 44px 4px var(--g)}}
@media(prefers-reduced-motion:reduce){#axd.ping{animation:none;box-shadow:0 0 0 3px var(--g)}}`;
  let seen = null, news = '', newsT = 0;
  const count = id => { const e = q('#nav [data-v="' + id + '"] em'); return e && !e.classList.contains('hide') ? parseInt(e.textContent, 10) || 0 : 0 };
  function watch() {
    const now = { Mail: count('mail'), Echo: count('echo'), Notifications: (ST.notifs && ST.notifs.unread) || 0 };
    apps().forEach(a => { try { const n = appBadge(a); if (n) now[a.name] = n } catch (e) { } });
    if (seen) Object.keys(now).forEach(k => {
      if (now[k] <= (seen[k] || 0)) return;
      news = 'New in ' + k; clearTimeout(newsT); newsT = setTimeout(() => { news = '' }, 5000);
      box.classList.remove('ping'); void box.offsetWidth; box.classList.add('ping');
    });
    seen = now;
  }

  /* real logos: an app's own icon wins; otherwise its site's icon, with the drawn glyph underneath as fallback */
  css.textContent += '.apic{position:relative}.apic>img.axlogo-i{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#fff;z-index:2;border-radius:inherit}';
  const BAD = new Set();
  const logos = url => { try { const o = new URL(url, location.href).origin; if (o === location.origin) return []; return ['/icons/apple-touch-icon.png', '/apple-touch-icon.png', '/favicon.ico'].map(x => o + x) } catch (e) { return [] } };
  window.axLogoFail = img => {
    BAD.add(img.getAttribute('src'));
    const next = logos(img.getAttribute('src')).find(u => !BAD.has(u));
    if (next) img.src = next; else img.remove();
  };
  if (typeof appIc === 'function') {
    const draw = appIc;
    appIc = function (a, sz) {
      const html = draw(a, sz);
      if (!a || a.icon || !a.url) return html;
      const u = logos(a.url).find(x => !BAD.has(x));
      return u ? html.replace(/<\/div>$/, '<img class="axlogo-i" alt="" src="' + e_(u) + '" onerror="axLogoFail(this)"></div>') : html;
    };
    try { repaint() } catch (e) { }
  }

  const I = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>'
  };
  const box = document.createElement('div');
  box.id = 'axd'; box.setAttribute('role', 'navigation'); box.setAttribute('aria-label', 'App capsule');
  box.innerHTML = '<div class="axd-pill"><button type="button" class="axd-r" id="axdHome" aria-label="Home">' + I.home + '</button>' +
    '<button type="button" class="axd-main" id="axdMain" aria-expanded="false"><span class="axd-ico" id="axdIco"></span><span class="axd-name" id="axdName"></span><span class="axd-st" id="axdSt"></span><i class="axd-bg" id="axdBg"></i>' + I.down + '</button>' +
    '<button type="button" class="axd-r" id="axdFind" aria-label="Search">' + I.search + '</button></div><div class="axd-panel" id="axdPanel"></div><i class="axd-pr" id="axdPr"></i>';
  const bd = document.createElement('div'); bd.id = 'axd-bd';
  document.body.append(bd, box);
  const pill = q('.axd-pill', box), panel = q('#axdPanel', box);

  /* ───────── what is open right now ───────── */
  const mini = () => { try { return MINI } catch (e) { return null } };
  function current() {
    if (!TOKEN || !ME) return null;
    const M = mini();
    if (M) return { id: 'mini:' + M.a.id, app: M.a, mini: M };
    const v = q('#app>.view'), id = v && v.dataset.v;
    return id && CORE.indexOf(id) < 0 ? { id: id, view: v } : null;
  }
  const apps = () => { try { return appsAll() } catch (e) { return [] } };
  function meta(c) {
    const r = REG[c.id] || {};
    if (c.mini) return { name: c.app.name, app: c.app };
    const name = r.name || c.id.charAt(0).toUpperCase() + c.id.slice(1);
    const a = apps().find(x => x.id === c.id || x.id === 'nav-' + c.id || String(x.name).toLowerCase().replace(/^asax\s+/, '') === name.toLowerCase());
    return { name: name, app: a || { id: c.id, name: name } };
  }
  function badge(c) {
    if (c.mini) return apps().length ? (function () { try { return appBadge(c.app) } catch (e) { return 0 } })() : 0;
    const em = q('#nav [data-v="' + c.id + '"] em, #nav [data-v="' + c.id + '"] .navb:not(.hide)');
    return em && em.offsetParent !== undefined && !em.classList.contains('hide') ? parseInt(em.textContent, 10) || 0 : 0;
  }
  function status(c) {
    if (ACT && ACT.text) return ACT.text;
    if (news) return news;
    if (!navigator.onLine) return 'Offline';
    try {
      if (c.mini) { const x = MINIX.get(c.id); return (x && x.status) || (c.mini.done ? '' : 'Opening…') }
      const r = REG[c.id]; if (r && r.status) return r.status() || '';
    } catch (e) { }
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  /* ───────── actions: known apps get their own, every other app is read from the page ───────── */
  const label = b => { if (b.querySelector('#mxLvT')) return 'Pause / resume'; const t = (b.textContent || '').replace(/\s+/g, ' ').trim(); return (t.length > 1 ? t : b.title || b.getAttribute('aria-label') || t).slice(0, 26) };
  const focus = sel => () => { const i = q(sel); if (i) { i.scrollIntoView({ block: 'nearest' }); i.focus() } };
  /* the page may repaint between opening the panel and tapping, so buttons are looked up again at tap time */
  const proxy = (sel, n) => () => { const b = qa(sel)[n]; if (b) b.click() };
  const harvest = (sel, max) => qa(sel).slice(0, max || 6).map((b, n) => ({ label: label(b), run: proxy(sel, n) })).filter(a => a.label);

  function generic(c) {
    const out = [], root = '#app>.view';
    const search = root + ' input[type=search], ' + root + ' input[placeholder*="Search" i]';
    if (q(search)) out.push({ label: 'Search', run: focus(search) });
    out.push.apply(out, harvest(root + '>.sechead button, ' + root + '>.nt-head button'));
    out.push.apply(out, harvest(root + ' .tabs>button, ' + root + ' .ec-tabs>button'));
    if (!q(root + '>.sechead button.primary')) {
      const all = qa(root + ' .btn.primary'), n = all.findIndex(b => /^\s*(new|add|create|compose|send)\b/i.test(b.textContent));
      if (n >= 0) out.push({ label: label(all[n]), run: proxy(root + ' .btn.primary', n), primary: true });
    }
    return out;
  }
  function actions(c) {
    try {
      if (c.mini) {
        const x = MINIX.get(c.id), own = ((x && x.actions) || []).map(a => ({
          label: a.label, run: () => { const M = mini(); if (M) M.f.contentWindow.postMessage({ type: 'asax:dock-action', id: a.id }, M.origin) }
        }));
        return own.concat([
          { label: 'Reload', run: () => mnLoad() },
          { label: 'App menu', run: () => mnSheet('menu') },
          { label: 'Open in browser', run: () => window.open(c.app.url, '_blank', 'noopener,noreferrer') },
          { label: 'Close app', run: () => miniClose(), primary: true }
        ]);
      }
      const r = REG[c.id];
      const own = r && r.actions ? r.actions() || [] : [], seen = {};
      return own.concat(generic(c)).filter(a => { const k = a.label.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true }).slice(0, 12);
    } catch (e) { return [] }
  }

  REG.mail = {
    name: 'Mail',
    actions: () => !q('.mx-app') ? [] : [
      { label: 'Compose', run: () => mxCompose(), primary: true },
      { label: 'Search', run: focus('#mxq') },
      { label: 'Refresh', run: () => { const b = q('.mx-rf'); if (b) b.click() } },
      { label: 'Unread', run: () => { const b = qa('.mx-fb button').find(x => /unread/i.test(x.textContent)); if (b) b.click() } }
    ],
    status: () => { const t = q('#mxLvT'); return t ? t.textContent : '' }
  };
  REG.notes = { name: 'Notes', actions: () => [{ label: 'New note', run: () => axNote.new(), primary: true }, { label: 'Search', run: focus('.nt-search input') }] };
  REG.echo = { name: 'Echo', actions: () => q('.ec-q input') ? [{ label: 'Search', run: focus('.ec-q input') }] : [] };
  REG.mail.wide = REG.echo.wide = true;
  const MONEY = ['Send money', 'Pay a till', 'Send to M-Pesa', 'Top up', 'Receive money'];
  const money = t => qa('#app button, #app [role=button]').find(b => !b.disabled && b.textContent.replace(/\s+/g, ' ').trim() === t);
  REG.finance = { name: 'ASAX Pay', actions: () => MONEY.filter(money).map((t, i) => ({ label: t, primary: !i, run: () => { const b = money(t); if (b) b.click() } })) };

  /* ───────── panel ───────── */
  function theme() {
    toggleTheme();
    try { if (AP) { const w = parseFloat(AP.style.width) || 300; AP.style.left = Math.max(8, (innerWidth - w) / 2) + 'px'; AP.style.top = '56px'; AP.style.maxHeight = (innerHeight - 72) + 'px'; AP.style.transformOrigin = '50% 0' } } catch (e) { }
  }
  /* mnTeardown, not miniClose: miniClose steps history back, which would undo the page change that follows */
  function closeMini() { if (mini()) mnTeardown() }
  function leave(v) { closeMini(); go(v) }
  function find() {
    const c = current(), s = c && !c.mini && actions(c).find(a => a.label === 'Search');
    setOpen(false);
    if (s) return s.run();
    const k = q('#tbK'); if (k) k.click(); else bad('Search is not available here');
  }
  function paintPanel(c, force) {
    const m = meta(c);
    acts = actions(c);
    const rec = (function () { try { return JSON.parse(get('asax_apps_recent') || '[]') } catch (e) { return [] } })();
    const rank = a => { const i = rec.indexOf(a.id); return i < 0 ? 99 : i };
    const others = apps().filter(a => a.id !== m.app.id).sort((a, b) => rank(a) - rank(b)).slice(0, 10);
    const bdg = a => { try { return appBadge(a) || '' } catch (e) { return '' } };
    const next = JSON.stringify([c.id, acts.map(a => a.label), others.map(a => [a.id, bdg(a)])]);
    if (!force && next === sig) return;
    sig = next;
    panel.innerHTML =
      (acts.length ? '<div class="axd-grid">' + acts.map((a, i) => '<button type="button" class="axd-a' + (a.primary ? ' pri' : '') + '" data-d="act" data-i="' + i + '">' + e_(a.label) + (a.badge ? ' <i class="axd-bg">' + e_(a.badge) + '</i>' : '') + '</button>').join('') + '</div>' : '') +
      (others.length ? '<div class="axd-h">Switch app</div><div class="axd-apps">' + others.map(a => '<button type="button" class="axd-app" data-d="app" data-id="' + e_(a.id) + '">' + appIc(a, 34) + '<i class="axd-bg">' + bdg(a) + '</i><span>' + e_(a.name) + '</span></button>').join('') + '</div>' : '') +
      '<div class="axd-ft">' + [['home', 'Home'], ['apps', 'All apps'], ['security', 'Security'], ['settings', 'Settings'], ['notifications', 'Notifications']].map(x => '<button type="button" data-d="go" data-v="' + x[0] + '">' + x[1] + '</button>').join('') +
      '<button type="button" data-d="theme">Appearance</button><button type="button" data-d="zen">' + (zen ? 'Leave zen' : 'Zen mode') + '</button><button type="button" data-d="off">Classic header</button></div>';
  }

  /* ───────── size, open, close ───────── */
  function size() {
    if (!mode) return;
    box.style.width = (open ? panel : pill).offsetWidth + 'px';
    box.style.height = (open ? Math.min(40 + panel.offsetHeight, innerHeight - 24) : 40) + 'px';
  }
  function setOpen(v) {
    const c = current(); if (!c) v = false;
    if (v && !open) paintPanel(c, true);
    open = v;
    box.classList.toggle('open', open); bd.classList.toggle('on', open);
    q('#axdMain').setAttribute('aria-expanded', open);
    if (!open && panel.contains(document.activeElement)) document.activeElement.blur();
    panel.inert = !open;
    size();
  }

  function refresh() {
    const c = current();
    if (!c) return;
    watch();
    const m = meta(c), ic = q('#axdIco'), key = c.id + m.name;
    try { box.style.setProperty('--g', appClr(m.app) || '#9be6b4') } catch (e) { }
    if (ic.dataset.k !== key) { ic.dataset.k = key; ic.innerHTML = c.id === 'finance' && typeof PL !== 'undefined' ? '<div class="apic">' + PL + '</div>' : appIc(m.app, 28) }
    const set = (id, t) => { const el = q(id); if (el && el.textContent !== t) el.textContent = t };
    const st = status(c), n = badge(c);
    set('#axdName', m.name); set('#axdSt', st); set('#axdBg', n ? (n > 9 ? '9+' : String(n)) : '');
    q('#axdPr').style.transform = 'scaleX(' + (ACT && ACT.progress != null ? Math.max(0, Math.min(1, ACT.progress)) : 0) + ')';
    if (open) paintPanel(c);
    size();
  }

  /* asax-fit.js writes the padding inline with !important, so this has to do the same */
  function pad() {
    const main = q('#app'); if (!main || !mode || mini()) return;
    if (document.body.classList.contains('pay-app') && innerWidth <= 700) { if (main.style.getPropertyValue('padding-top') !== '0px') main.style.setProperty('padding-top', '0px', 'important'); return }
    const top = zen ? 'calc(14px + env(safe-area-inset-top,0px))' : 'calc(52px + env(safe-area-inset-top,0px))';
    document.documentElement.style.setProperty('--axd-top', zen ? '14px' : '52px');
    if (main.style.getPropertyValue('padding-top') !== top) main.style.setProperty('padding-top', top, 'important');
  }

  function sync() {
    const c = on ? current() : null, next = c ? c.id : null, b = document.body;
    b.classList.toggle('axd-wide', !!(c && REG[c.id] && REG[c.id].wide));
    b.classList.toggle('axd-mini', !!(c && c.mini));
    b.classList.toggle('axd-zen', !!c && zen);
    box.classList.toggle('zen', zen);
    if (next !== mode) {
      const was = mode, head = q('body>header'), from = !was && head ? head.getBoundingClientRect() : null;
      mode = next; sig = ''; setOpen(false);
      b.classList.toggle('axd', !!c);
      if (c) {
        if (from && from.width) {   // the header visibly folds into the capsule
          box.style.transition = 'none'; box.style.width = from.width + 'px'; box.style.height = from.height + 'px'; void box.offsetWidth; box.style.transition = '';
        }
        window.scrollTo({ top: 0 });
      } else {
        const main = q('#app'); if (main) main.style.removeProperty('padding-top');
        dispatchEvent(new Event('resize'));
      }
    }
    if (mode) { pad(); refresh() }
  }

  /* ───────── input ───────── */
  bd.onclick = () => setOpen(false);
  box.addEventListener('click', ev => {
    if (box.classList.contains('zen') && !open) return setOpen(true);
    const t = ev.target.closest('button');
    if (!t) return;
    if (t.id === 'axdHome') return leave('home');
    if (t.id === 'axdFind') return find();
    if (t.id === 'axdMain') return setOpen(!open);
    const d = t.dataset.d;
    if (d === 'act') { const a = acts[+t.dataset.i]; setOpen(false); try { a && a.run() } catch (e) { bad('That action is not available') } return }
    if (d === 'app') { const id = t.dataset.id; setOpen(false); closeMini(); return axTap(id) }
    if (d === 'go') { setOpen(false); return leave(t.dataset.v) }
    if (d === 'theme') { setOpen(false); return theme() }
    if (d === 'zen') { zen = !zen; put('asax_dock_zen', zen ? '1' : '0'); setOpen(false); return sync() }
    if (d === 'off') return toggle(false);
  });
  addEventListener('keydown', ev => {
    if (!mode) return;
    if (ev.key === 'Escape' && open) { ev.preventDefault(); ev.stopImmediatePropagation(); setOpen(false) }
    else if (ev.key === '.' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); setOpen(!open); if (open) { const b = q('.axd-a', panel); if (b) b.focus() } }
  }, true);

  addEventListener('hashchange', () => { setOpen(false); closeMini() });

  /* mini apps can put their own actions in the capsule */
  addEventListener('message', ev => {
    const M = mini(), d = ev.data;
    if (!M || ev.source !== M.f.contentWindow || ev.origin !== M.origin || !d || d.type !== 'asax:dock') return;
    MINIX.set('mini:' + M.a.id, {
      status: String(d.status || '').slice(0, 40),
      actions: (Array.isArray(d.actions) ? d.actions : []).slice(0, 6).filter(a => a && a.label).map(a => ({ id: String(a.id).slice(0, 40), label: String(a.label).slice(0, 26) }))
    });
    sig = ''; refresh();
  });

  /* ───────── settings switch ───────── */
  function toggle(v) {
    on = v; put('asax_dock', v ? 'on' : 'off');
    sync(); try { repaint() } catch (e) { }
    ok(v ? 'Capsule mode on' : 'Classic header is back', v ? 'Open any app to see it' : 'Turn capsule mode on again in Settings');
  }
  const prev = RV.settings;
  RV.settings = function () {
    return prev() + '<div class="card" data-k="axdset" style="margin-top:14px"><div class="item" style="border:0;padding:0"><div class="meta"><b>Capsule mode</b><span>Apps get the full screen and the header folds into a capsule</span></div>' +
      '<button class="tg ' + (on ? 'on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Capsule mode" onclick="ASAX_DOCK.enable(' + !on + ')"><i></i></button></div></div>';
  };

  window.ASAX_DOCK = {
    register: (id, def) => { REG[id] = def || {}; sig = ''; sync() },
    activity: a => { ACT = a || null; refresh() },
    enable: toggle,
    open: () => setOpen(true),
    close: () => setOpen(false)
  };

  /* ───────── keep up with the app ───────── */
  let raf = 0;
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync() }) };
  new MutationObserver(later).observe(q('#app'), { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'data-v'] });
  new MutationObserver(later).observe(document.body, { childList: true });
  /* notices grow out of the same spot, so the capsule steps aside while one is showing */
  const isl = q('#island');
  if (isl) new MutationObserver(() => box.classList.toggle('away', isl.classList.contains('show'))).observe(isl, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', later);
  setInterval(() => { if (!document.hidden) sync() }, 1000);
  setOpen(false); sync();
})();
