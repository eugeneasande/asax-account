/* ASAX ACCOUNT · asax-secure.js
   Runs in BOTH places:
   - Service worker (importScripts): handles "That was me" / "Block it" notification buttons.
   - Page (<script src="/asax-secure.js">): shows action notifications + "Sign in with QR code".  */
(function () {
  'use strict';
  var IS_SW = typeof ServiceWorkerGlobalScope !== 'undefined' && self instanceof ServiceWorkerGlobalScope;

  /* ── tiny IndexedDB store so the service worker can read the session ── */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('asax-secure', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function kvSet(k, v) {
    return idb().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function () { res(); }; t.onerror = function () { res(); };
      });
    }).catch(function () {});
  }
  function kvGet(k) {
    return idb().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }

  /* ═════════════════ SERVICE WORKER SIDE ═════════════════ */
  if (IS_SW) {
    self.addEventListener('notificationclick', function (e) {
      var n = e.notification, d = n.data || {};
      if (!d.cid) return;                       // not one of ours
      n.close();
      e.waitUntil((async function () {
        var openApp = async function () {
          var cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
          if (cs.length) { try { await cs[0].focus(); } catch (x) {} return; }
          await self.clients.openWindow('/');
        };
        if (e.action !== 'approve' && e.action !== 'deny') return openApp();   // tapped the body
        var cfg = await kvGet('cfg');
        if (!cfg || !cfg.token) return openApp();
        var yes = e.action === 'approve';
        try {
          var r = await fetch(cfg.api, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'answerChallenge', id: d.cid, yes: yes, pick: d.pick || 0, did: cfg.did, token: cfg.token })
          }).then(function (x) { return x.json(); });
          if (!r.ok) throw new Error(r.error || 'failed');
          var cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
          cs.forEach(function (c) { c.postMessage({ type: 'asax-ch-done', id: d.cid, yes: yes }); });
          await self.registration.showNotification(yes ? 'Sign-in approved' : 'Sign-in blocked', {
            body: yes ? 'The new device is signing in.' : 'All devices were signed out for safety.', tag: 'chres' + d.cid, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png'
          });
        } catch (err) {
          // approval may need number matching: finish it inside the app
          await openApp();
        }
      })());
    });
    return;
  }

  /* ═════════════════ PAGE SIDE ═════════════════ */
  if (typeof document === 'undefined') return;
  var P = function () { return window; };

  /* keep the SW supplied with the current session */
  function pushCfg() {
    try { kvSet('cfg', { token: window.TOKEN || null, api: window.API, did: window.DID }); } catch (e) {}
  }
  pushCfg(); setInterval(pushCfg, 15000);
  document.addEventListener('visibilitychange', pushCfg);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'asax-ch-done') { try { window.closeModal(); } catch (x) {} }
    });
  }

  /* wrap handlePulse: send challenges as notifications WITH action buttons */
  function wrapPulse() {
    if (typeof window.handlePulse !== 'function' || window.handlePulse._ax) return false;
    var orig = window.handlePulse;
    var w = function (d) {
      try {
        if (d && d.challenges && 'Notification' in window && Notification.permission === 'granted') {
          navigator.serviceWorker.ready.then(function (reg) {
            d.challenges.filter(function (c) { return !window.seenCh[c.id]; }).forEach(function (c) {
              reg.showNotification('Is this you signing in?', {
                body: c.device + ' · ' + (c.place || 'Unknown location'),
                tag: 'ch' + c.id, requireInteraction: true, renotify: true,
                icon: '/icons/icon-192.png', badge: '/icons/badge-96.png',
                actions: [{ action: 'approve', title: 'That was me' }, { action: 'deny', title: 'Block it' }],
                data: { cid: c.id }
              });
            });
          }).catch(function () {});
        }
      } catch (e) {}
      /* stop the original from also firing a plain notification (it still shows the in-app popup) */
      var N = window.Notification, shim = function () {}; shim.permission = 'granted'; shim.requestPermission = N.requestPermission.bind(N);
      window.Notification = shim;
      try { return orig.apply(this, arguments); } finally { window.Notification = N; }
    };
    w._ax = 1; window.handlePulse = w; return true;
  }
  if (!wrapPulse()) { var t0 = setInterval(function () { if (wrapPulse()) clearInterval(t0); }, 300); setTimeout(function () { clearInterval(t0); }, 10000); }

  /* ── QR sign-in: shared styles ── */
  var st = document.createElement('style');
  st.textContent = '.qrbox{background:#fff;border-radius:18px;padding:12px;width:240px;height:240px;margin:20px auto 6px;display:grid;place-items:center}.qrbox svg{width:100%;height:100%;display:block}.qrbox.dim{opacity:.25}';
  document.head.appendChild(st);

  function loadQR() {
    return new Promise(function (res, rej) {
      if (window.qrcode) return res();
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
      s.onload = res; s.onerror = function () { rej(new Error('Could not load the QR library')); };
      document.head.appendChild(s);
    });
  }

  /* desktop: show QR, poll until the phone approves */
  window.qrSignIn = async function () {
    clearInterval(window.chT);
    var r;
    try { await loadQR(); r = await window.api('qrStart', { device: window.device() }, false); }
    catch (e) { return window.bad(e.message || 'Could not start QR sign-in'); }
    var url = window.HOME + '/#qr=' + r.id + '.' + r.token, qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
    window.show('<div class="auth">' + window.banner() + '<div class="card center"><h1 style="font-size:28px">Scan to sign in</h1>' +
      '<p class="sub">Open ASAX ACCOUNT on your signed-in phone and scan this code with its camera, then tap Approve.</p>' +
      '<div class="qrbox" id="qrb">' + qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) + '</div>' +
      '<p class="center" id="qrs" style="color:var(--text-3);font-size:13px">Waiting for your phone…</p>' +
      '<div class="foot"><button class="link" onclick="clearInterval(chT);renderAuth(\'signin\')">Use password instead</button><button class="link" onclick="qrSignIn()">New code</button></div></div></div>');
    var exp = Date.now() + (r.ttl || 120) * 1000;
    window.chT = setInterval(async function () {
      if (Date.now() > exp) { clearInterval(window.chT); var b = document.getElementById('qrb'); if (b) b.classList.add('dim'); var s = document.getElementById('qrs'); if (s) s.textContent = 'Code expired. Tap “New code”.'; return; }
      try {
        var x = await window.api('qrStatus', { id: r.id, poll: r.poll }, false);
        if (x.status === 'approved') { clearInterval(window.chT); window.adopt(x, 'Signed in with QR', 'Welcome back, ' + x.user.firstName); }
        else if (x.status === 'denied') { clearInterval(window.chT); window.bad('Sign-in declined', 'The phone declined this request'); window.renderAuth('signin'); }
        else if (x.status === 'expired') { exp = 0; }
      } catch (e) {}
    }, 2000);
  };

  /* add the button to the sign-in screen */
  function wrapAuth() {
    if (typeof window.renderAuth !== 'function' || window.renderAuth._ax) return false;
    var orig = window.renderAuth;
    var w = function (view) {
      var out = orig.apply(this, arguments);
      if (view === 'signin' && !document.getElementById('qrBtn')) {
        var foot = document.querySelector('.auth .foot');
        if (foot) {
          var b = document.createElement('button'); b.type = 'button'; b.id = 'qrBtn'; b.className = 'btn block'; b.style.marginTop = '12px';
          b.textContent = 'Sign in with QR code'; b.onclick = window.qrSignIn; foot.parentNode.insertBefore(b, foot);
        }
      }
      return out;
    };
    w._ax = 1; window.renderAuth = w; return true;
  }
  if (!wrapAuth()) { var t1 = setInterval(function () { if (wrapAuth()) clearInterval(t1); }, 300); setTimeout(function () { clearInterval(t1); }, 10000); }

  /* phone: opened from the scanned link (#qr=ID.TOKEN) → confirm screen */
  var qrBusy = false;
  async function qrApproveFlow() {
    var m = /^qr=([a-z0-9]+)\.([a-f0-9]+)$/i.exec(location.hash.slice(1));
    if (!m || qrBusy) return;
    if (!(window.TOKEN && window.ME)) return;           // not signed in yet: retried below
    qrBusy = true;
    var id = m[1], tk = m[2], c;
    try { c = await window.api('qrInfo', { id: id, token: tk }); }
    catch (e) { qrBusy = false; history.replaceState(null, '', '/'); return window.show('<div class="auth"><div class="card center"><h1 style="font-size:26px">Code not valid</h1><p class="sub">' + window.esc(e.message || 'This QR code expired.') + '</p><button class="btn primary block" onclick="location.hash=\'home\'">Back to account</button></div></div>'); }
    window.show('<div class="auth"><div class="card center"><div class="tile" style="margin:0 auto 18px">' + window.ICONS.shield + '</div><h1 style="font-size:28px">Sign in on another device?</h1>' +
      '<p class="sub">Only approve if you just scanned this code yourself.</p>' +
      '<div class="who" style="text-align:left;flex-direction:column;align-items:flex-start;gap:4px"><div><b>' + window.esc(c.device || 'Unknown device') + '</b><span>' + window.esc(c.place || 'Unknown location') + (c.ip ? ' · ' + window.esc(c.ip) : '') + '</span></div></div>' +
      '<button class="btn primary block" id="qa">Approve sign-in</button><button class="btn danger block" style="margin-top:10px" id="qd">Decline</button></div></div>');
    var done = async function (yes) {
      var b = document.getElementById(yes ? 'qa' : 'qd');
      try {
        await window.busy(b, 'Saving…', function () { return window.api('qrApprove', { id: id, token: tk, yes: yes }); });
        yes ? window.ok('Approved', 'The other device is signing in') : window.bad('Declined');
        qrBusy = false; history.replaceState(null, '', '/#home'); window.go('home');
      } catch (e) {}
    };
    document.getElementById('qa').onclick = function () { done(true); };
    document.getElementById('qd').onclick = function () { done(false); };
  }
  window.addEventListener('hashchange', function () { setTimeout(qrApproveFlow, 500); });
  var tq = setInterval(function () { if (/^#qr=/.test(location.hash)) qrApproveFlow(); }, 800);
  setTimeout(function () { clearInterval(tq); }, 60000);
})();
