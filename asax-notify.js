/* ASAX ACCOUNT · notification sources, categories and deep links. Load after asax-push.js. */
(function () {
  'use strict';
  var NAMES = { mail: 'Mail', echo: 'Echo', pay: 'Pay', finance: 'Finance', geo: 'Location', security: 'Security', developers: 'Developers', systems: 'Systems', account: 'Account' };
  var VIEW = { mail: 'mail', echo: 'echo', pay: 'finance', finance: 'finance', security: 'security', developers: 'developers', systems: 'systems', account: 'notifications' };
  var KEY = 'asax_open', filter = 'all';

  /* wait for something a module renders later (mail list, echo sidebar) */
  function when(test, run) { var n = 0, t = setInterval(function () { var x = test(); if (x || ++n > 40) { clearInterval(t); if (x) run(x); } }, 250); }
  function markRead(id) {
    if (!ST.notifs || !ST.notifs.items.some(function (n) { return n.id === id && !n.read; })) { if (!ST.notifs) api('notifRead', { id: id }).catch(function () {}); return; }
    patchSec('notifs', function (d) { return { items: d.items.map(function (n) { return n.id === id ? Object.assign({}, n, { read: true }) : n; }), unread: Math.max(0, d.unread - 1) }; });
    api('notifRead', { id: id }).catch(function () {});
  }
  function openSource(src, ref) {
    if (src === 'geo') return location.assign('location.html');
    go(VIEW[src] || 'notifications');
    if (!ref) return;
    if (ref.charAt(0) === 'N') return markRead(ref);
    if (src === 'mail') when(function () { return document.querySelector('.mx-i[data-k="' + ref + '"]'); }, function (el) { el.click(); });
    if (src === 'echo') when(function () { return document.querySelector('#echo .ec-l') && window.Echo; }, function (E) { E.openG(ref); });
  }

  /* #open=mail.<id> comes from a push tap; keep it until the person is signed in */
  function take() {
    var m = /^#open=([a-z]+)(?:\.([A-Za-z0-9]+))?$/.exec(location.hash); if (!m) return;
    try { sessionStorage.setItem(KEY, JSON.stringify([m[1], m[2] || ''])); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.search);
  }
  addEventListener('hashchange', take); take();
  setInterval(function () {
    var v = null; try { v = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (!v || !TOKEN || !ME) return;
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    openSource(v[0], v[1]);
  }, 300);

  window.ntFilter = function (s) { filter = s; repaint(); };
  window.ntOpen = function (id) {
    var n = ST.notifs.items.filter(function (x) { return x.id === id; })[0]; if (!n) return;
    markRead(id); if (n.src && n.src !== 'account') openSource(n.src);
  };

  var css = document.createElement('style');
  css.textContent = '.nt-f{display:flex;gap:8px;overflow-x:auto;padding-bottom:12px}.nt-f button{flex:none;border:1px solid var(--rim);background:transparent;color:var(--text-2);border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;cursor:pointer}.nt-f button.on{background:#f4f6fb;color:#0c0d10}.nt-d{font:11px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--text-3);padding:14px 0 2px}#nl .nitem{cursor:pointer}';
  document.head.appendChild(css);

  function day(t) { var d = new Date(t).toDateString(); return d === new Date().toDateString() ? 'Today' : d === new Date(Date.now() - 864e5).toDateString() ? 'Yesterday' : 'Earlier'; }
  RV.notifications = function () {
    var d = ST.notifs, H = head('Notifications', 'Sorted by where they came from.');
    if (!d) return H + '<div class="card" id="nl"><div class="skel"></div></div>';
    var count = {}; d.items.forEach(function (n) { var s = n.src || 'account'; count[s] = count[s] || 0; if (!n.read) count[s]++; });
    if (filter !== 'all' && !(filter in count)) filter = 'all';
    var tab = function (s, label, c) { return '<button data-k="f-' + s + '" class="' + (filter === s ? 'on' : '') + '" onclick="ntFilter(\'' + s + '\')">' + label + (c ? ' · ' + c : '') + '</button>'; };
    var bar = '<div class="nt-f">' + tab('all', 'All', d.unread) + Object.keys(NAMES).filter(function (s) { return s in count; }).map(function (s) { return tab(s, NAMES[s], count[s]); }).join('') + '</div>';
    var last = '', rows = d.items.filter(function (n) { return filter === 'all' || (n.src || 'account') === filter; }).map(function (n) {
      var g = day(n.at), h = g !== last ? '<div class="nt-d" data-k="d-' + g + '">' + g + '</div>' : ''; last = g;
      return h + '<div class="nitem" data-k="' + esc(n.id) + '" onclick="ntOpen(\'' + esc(n.id) + '\')"><span class="dot ' + (n.read ? 'r' : '') + '"></span><div style="flex:1"><span class="chip">' + esc(n.from || 'ASAX Account') + '</span><div style="font-weight:550;margin-top:4px">' + esc(String(n.title).replace(/^[^·]{2,40} · /, '')) + '</div><div style="color:var(--text-2);font-size:14px;white-space:pre-wrap;word-break:break-word">' + esc(n.body) + '</div><div style="color:var(--text-3);font-size:12.5px;margin-top:2px">' + ago(n.at) + '</div></div></div>';
    }).join('');
    return H + bar + '<div class="card" id="nl">' + (d.unread ? '<div style="text-align:right"><button class="link" onclick="readAll()">Mark all as read</button></div>' : '') + (rows || '<div class="empty">You\'re all caught up</div>') + '</div>';
  };
  if (curView() === 'notifications' && TOKEN && ME) route();
})();
