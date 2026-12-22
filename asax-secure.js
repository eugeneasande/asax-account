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
    try { kvSet('cfg', { token: TOKEN || null, api: API, did: DID }); } catch (e) {}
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
            d.challenges.filter(function (c) { return !seenCh[c.id]; }).forEach(function (c) {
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

  /* desktop: show QR, poll until a signed-in device approves */
  window.qrSignIn = async function () {
    clearInterval(chT);
    var r;
    try { await loadQR(); r = await window.api('qrStart', { device: window.device() }, false); }
    catch (e) { return bad(e.message || 'Could not start QR sign-in'); }
    var url = HOME + '/#qr=' + r.id + '.' + r.token, qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
    window.show('<div class="auth">' + window.banner() + '<div class="card center"><h1 style="font-size:28px">Scan to sign in</h1>' +
      '<p class="sub">Open ASAX ACCOUNT on a device you are already signed in on, scan this code, then tap Approve.</p>' +
      '<div class="qrbox" id="qrb">' + qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) + '</div>' +
      '<p class="center" id="qrs" style="color:var(--text-3);font-size:13px">Waiting for a signed-in device…</p>' +
      '<div class="foot"><button class="link" onclick="clearInterval(chT);renderAuth(\'signin\')">Use password instead</button><button class="link" onclick="qrSignIn()">New code</button></div></div></div>');
    var exp = Date.now() + (r.ttl || 120) * 1000;
    chT = setInterval(async function () {
      if (Date.now() > exp) { clearInterval(chT); var b = document.getElementById('qrb'); if (b) b.classList.add('dim'); var s = document.getElementById('qrs'); if (s) s.textContent = 'Code expired. Tap “New code”.'; return; }
      try {
        var x = await window.api('qrStatus', { id: r.id, poll: r.poll }, false);
        if (x.status === 'approved') { clearInterval(chT); window.adopt(x, 'Signed in with QR', 'Welcome back, ' + x.user.firstName); }
        else if (x.status === 'denied') { clearInterval(chT); bad('Sign-in declined', 'A signed-in device declined this request'); window.renderAuth('signin'); }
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

  /* signed-in device: opened from the scanned link (#qr=ID.TOKEN) → confirm screen */
  var qrBusy = false;
  async function qrApproveFlow() {
    var m = /^qr=([a-z0-9]+)\.([a-f0-9]+)$/i.exec(location.hash.slice(1));
    if (!m || qrBusy) return;
    if (!(TOKEN && ME)) return;           // not signed in yet: retried below
    qrBusy = true;
    var id = m[1], tk = m[2], c;
    try { c = await window.api('qrInfo', { id: id, token: tk }); }
    catch (e) { qrBusy = false; history.replaceState(null, '', '/'); return window.show('<div class="auth"><div class="card center"><h1 style="font-size:26px">Code not valid</h1><p class="sub">' + esc(e.message || 'This QR code expired.') + '</p><button class="btn primary block" onclick="location.hash=\'home\'">Back to account</button></div></div>'); }
    window.show('<div class="auth"><div class="card center"><div class="tile" style="margin:0 auto 18px">' + ICONS.shield + '</div><h1 style="font-size:28px">Sign in on another device?</h1>' +
      '<p class="sub">Only approve if you just scanned this code yourself.</p>' +
      '<div class="who" style="text-align:left;flex-direction:column;align-items:flex-start;gap:4px"><div><b>' + esc(c.device || 'Unknown device') + '</b><span>' + esc(c.place || 'Unknown location') + (c.ip ? ' · ' + esc(c.ip) : '') + '</span></div></div>' +
      '<button class="btn primary block" id="qa">Approve sign-in</button><button class="btn danger block" style="margin-top:10px" id="qd">Decline</button></div></div>');
    var done = async function (yes) {
      var b = document.getElementById(yes ? 'qa' : 'qd');
      try {
        await window.busy(b, 'Saving…', function () { return window.api('qrApprove', { id: id, token: tk, yes: yes }); });
        yes ? ok('Approved', 'The other device is signing in') : bad('Declined');
        qrBusy = false; history.replaceState(null, '', '/#home'); window.go('home');
      } catch (e) {}
    };
    document.getElementById('qa').onclick = function () { done(true); };
    document.getElementById('qd').onclick = function () { done(false); };
  }
  window.addEventListener('hashchange', function () { setTimeout(qrApproveFlow, 500); });
  var tq = setInterval(function () { if (/^#qr=/.test(location.hash)) qrApproveFlow(); }, 800);
  setTimeout(function () { clearInterval(tq); }, 60000);

  /* ── QR link: this signed-in device shows the code, the new device scans it ── */
  window.qrShow = async function () {
    var r;
    try { await loadQR(); r = await window.api('qlStart', {}); } catch (e) { return bad(e.message || 'Could not make a code'); }
    var qr = window.qrcode(0, 'M'); qr.addData(HOME + '/#link=' + r.id + '.' + r.token); qr.make();
    var m = window.modal('<h2>Sign in another device</h2><p class="sub">On the other device, scan this with the camera, or tap “Scan a QR code” on the sign-in page.</p>' +
      '<div id="qlb"><div class="qrbox">' + qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) + '</div></div>' +
      '<p class="sub center" id="qls" style="font-size:13px">Waiting for a scan. Don’t send this code to anyone.</p>' +
      '<button class="btn ghost block" onclick="closeModal()">Close</button>');
    var exp = Date.now() + r.ttl * 1000, asked = false, wait = false;
    var t = setInterval(async function () {
      if (!m.isConnected) return clearInterval(t);
      if (Date.now() > exp) { clearInterval(t); m.querySelector('#qlb').innerHTML = '<button class="btn primary block" onclick="qrShow()">Make a new code</button>'; m.querySelector('#qls').textContent = 'Code expired.'; return; }
      if (asked || wait) return; wait = true;
      try {
        var x = await window.api('qlCheck', { id: r.id });
        if (x.status === 'claimed' && m.isConnected) {
          asked = true;
          m.querySelector('#qls').textContent = 'Tap the number shown on that device. Decline if this isn’t you.';
          m.querySelector('#qlb').innerHTML = '<div class="who" style="text-align:left;margin:16px 0"><div><b>' + esc(x.device || 'Unknown device') + '</b><span>' + esc(x.place || 'Unknown location') + (x.ip ? ' · ' + esc(x.ip) : '') + '</span></div></div>' +
            '<div style="display:flex;gap:10px;margin-bottom:10px">' + x.opts.map(function (n) { return '<button class="btn primary" style="flex:1;font-size:22px" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div><button class="btn danger block" style="margin-bottom:10px" data-n="0">Decline</button>';
          m.querySelectorAll('[data-n]').forEach(function (b) {
            b.onclick = async function () {
              var n = +b.getAttribute('data-n');
              try {
                var a = await window.busy(b, 'Saving…', function () { return window.api('qlAnswer', { id: r.id, yes: n > 0, pick: n }); });
                clearInterval(t); window.closeModal();
                if (a.yes) ok('Approved', 'The other device is signing in'); else bad(a.wrong ? 'Wrong number, sign-in blocked' : 'Declined');
              } catch (e) {}
            };
          });
        }
      } catch (e) {}
      wait = false;
    }, 2000);
  };

  /* new device: opened from the scanned link (#link=ID.TOKEN) */
  var linking = false;
  async function qrLinkFlow() {
    var m = /^#link=([a-z0-9]+)\.([a-f0-9]+)$/i.exec(location.hash);
    if (!m || linking) return;
    history.replaceState(null, '', '/');
    if (TOKEN) return bad('This device is already signed in');
    linking = true;
    var r;
    try { if (window.geoReady) await window.geoReady(); r = await window.api('qlClaim', { id: m[1], token: m[2], device: window.device() }, false); }
    catch (e) { linking = false; bad(e.message || 'Could not use that code'); return window.renderAuth('signin'); }
    window.show('<div class="auth">' + window.banner() + '<div class="card center"><h1 style="font-size:28px">Tap ' + r.num + ' on your other device</h1>' +
      '<div style="font:600 64px var(--mono);margin:18px 0">' + r.num + '</div><p class="sub">Waiting for your approval…</p>' +
      '<button class="btn ghost block" onclick="clearInterval(chT);renderAuth(\'signin\')">Cancel</button></div></div>');
    linking = false;
    var exp = Date.now() + 125000, wait = false;
    chT = setInterval(async function () {
      if (wait) return; wait = true;
      try {
        var x = await window.api('qlStatus', { id: m[1], poll: r.poll }, false);
        if (x.status === 'approved') { clearInterval(chT); window.adopt(x, 'Signed in with QR', 'Welcome back, ' + x.user.firstName); }
        else if (x.status !== 'pending' || Date.now() > exp) { clearInterval(chT); bad(x.status === 'denied' ? 'Sign-in declined' : 'Code expired'); window.renderAuth('signin'); }
      } catch (e) { if (Date.now() > exp) { clearInterval(chT); window.renderAuth('signin'); } }
      wait = false;
    }, 2000);
  }
  window.addEventListener('hashchange', qrLinkFlow);
  setTimeout(qrLinkFlow, 700);

  var SHOWCARD = '<div class="card" data-k="qlcard" style="margin-bottom:14px"><div class="item" style="border:0;padding:0"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4M14 18v2"/></svg></div><div class="meta"><b>Sign in another device</b><span>Show a QR code for it to scan</span></div><button class="btn primary mini" onclick="qrShow()">Show QR</button></div></div>';
  function wrapHome() {
    if (typeof RV === 'undefined' || !RV.home || RV.home._ax) return false;
    var o = RV.home;
    var w = function () {
      var h = o.apply(this, arguments), mark = '<div class="grid g3">';
      return h.indexOf(mark) >= 0 ? h.replace(mark, SHOWCARD + mark) : h;
    };
    w._ax = 1; RV.home = w;
    try { window.repaint(); } catch (e) {}
    return true;
  }
  if (!wrapHome()) { var t3 = setInterval(function () { if (wrapHome()) clearInterval(t3); }, 300); setTimeout(function () { clearInterval(t3); }, 10000); }

  /* ── Security page: "Approve a QR sign-in" card + in-app camera scanner ── */
  var QRCARD = '<div class="card" data-k="qrcard" style="margin-bottom:14px"><div class="item" style="border:0;padding:0"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4M14 18v2"/></svg></div><div class="meta"><b>Approve a QR sign-in</b><span>Scan the code shown on a new device to sign it in</span></div><button class="btn primary mini" onclick="qrScan()">Scan</button></div></div>';
  function wrapSec() {
    if (typeof RV === 'undefined' || !RV.security || RV.security._ax) return false;
    var o = RV.security;
    var w = function () {
      var h = o.apply(this, arguments), m = '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px"><h3>Signed-in devices</h3>';
      return h.indexOf(m) >= 0 ? h.replace(m, SHOWCARD + QRCARD + m) : h.replace('<div class="grid g2"', SHOWCARD + QRCARD + '<div class="grid g2"');
    };
    w._ax = 1; RV.security = w;
    try { window.repaint(); } catch (e) {}
    return true;
  }
  if (!wrapSec()) { var t2 = setInterval(function () { if (wrapSec()) clearInterval(t2); }, 300); setTimeout(function () { clearInterval(t2); }, 10000); }

  function loadJsQR() {
    return new Promise(function (res, rej) {
      if (window.jsQR) return res();
      var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js';
      s.onload = res; s.onerror = function () { rej(new Error('scanner library')); }; document.head.appendChild(s);
    });
  }
  window.qrScan = async function () {
    window.modal('<h2>Scan QR code</h2><p class="sub">' + (TOKEN ? 'Point the camera at the code shown on the new device.' : 'Point the camera at the code on your signed-in device.') + '</p>' +
      '<div style="margin-top:16px;border-radius:16px;overflow:hidden;background:#000"><video id="qrv" playsinline muted style="width:100%;display:block;max-height:320px;object-fit:cover"></video></div>' +
      '<p class="sub" id="qrm" style="font-size:13px">Starting camera…</p><label>Or paste the link</label><input id="qrl" placeholder="https://accounts.asax.co.ke/#qr=…">' +
      '<div style="display:flex;gap:10px;margin-top:18px"><button class="btn ghost" style="flex:1" id="qrx">Cancel</button><button class="btn primary" style="flex:1" id="qrg">Continue</button></div>');
    var v = document.getElementById('qrv'), msg = document.getElementById('qrm'), stream = null, alive = true, done = false;
    function stop() { alive = false; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
    function take(txt) {
      var r = /#(qr|link)=([a-z0-9]+\.[a-f0-9]+)/i.exec(String(txt || ''));
      if (!r) return false;
      if (done) return true; done = true; stop(); window.closeModal();
      history.replaceState(null, '', '#' + r[1] + '=' + r[2]);
      if (r[1] === 'link') qrLinkFlow(); else if (TOKEN) qrApproveFlow(); else bad('Scan the code from a device that is signed in');
      return true;
    }
    document.getElementById('qrx').onclick = function () { stop(); window.closeModal(); };
    document.getElementById('qrg').onclick = function () { if (!take(document.getElementById('qrl').value)) bad('That isn\'t an ASAX QR link'); };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      v.srcObject = stream; await v.play(); msg.textContent = 'Looking for a QR code…';
      var det = null, cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
      if ('BarcodeDetector' in window) det = new BarcodeDetector({ formats: ['qr_code'] }); else await loadJsQR();
      (function loop() {
        if (!alive) return;
        var next = function () { if (alive && !done) setTimeout(loop, 200); };
        if (v.readyState < 2) return next();
        if (det) det.detect(v).then(function (c) { if (c && c[0] && take(c[0].rawValue)) return; next(); }).catch(next);
        else {
          cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0);
          var im = cx.getImageData(0, 0, cv.width, cv.height), q = window.jsQR(im.data, im.width, im.height);
          if (q && take(q.data)) return; next();
        }
      })();
    } catch (e) { msg.textContent = 'Camera unavailable. Allow camera access, or paste the link below.'; }
  };
  /* ── fit the sign-in / auth screens to the viewport exactly (no cut-off, no scrolling) ── */
  var fs = document.createElement('style');
  fs.textContent =
    'main:has(.auth) .auth .card{padding:24px 26px}' +
    'main:has(.auth) .auth label{margin:12px 0 6px}' +
    'main:has(.auth) .auth input{padding:11px 14px}' +
    'main:has(.auth) .auth .btn.block{margin-top:14px;padding:12px}' +
    'main:has(.auth) .auth .foot{margin-top:12px}' +
    'main:has(.auth) .auth h1{font-size:28px}' +
    'main:has(.auth) .view{transform-origin:top center}' +
    'body:has(main .auth){overflow-x:hidden}';
  document.head.appendChild(fs);
  var fitRaf = 0;
  function ensureQr() {   /* put the QR button on the sign-in form even if the screen was drawn before this file loaded */
    var f = document.querySelector('#app .auth form[onsubmit^="doLogin"]');
    if (!f) return;
    if (!document.getElementById('qrScanBtn')) {
      var ft = f.closest('.card').querySelector('.foot');
      if (ft) { var sb = document.createElement('button'); sb.type = 'button'; sb.id = 'qrScanBtn'; sb.className = 'btn block'; sb.style.marginTop = '12px'; sb.textContent = 'Scan a QR code'; sb.onclick = function () { window.qrScan(); }; ft.parentNode.insertBefore(sb, ft); }
    }
    if (document.getElementById('qrBtn')) return;
    var card = f.closest('.card'), foot = card && card.querySelector('.foot');
    if (!foot) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'qrBtn'; b.className = 'btn block'; b.style.marginTop = '12px';
    b.textContent = 'Sign in with QR code'; b.onclick = window.qrSignIn; foot.parentNode.insertBefore(b, foot);
  }
  function extent(view) {   /* real top/bottom of everything visible, including the logo that sits above the card */
    var t = Infinity, bt = -Infinity, els = view.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect(); if (!r.width && !r.height) continue;
      if (r.top < t) t = r.top; if (r.bottom > bt) bt = r.bottom;
    }
    return { top: t + window.scrollY, bottom: bt + window.scrollY };
  }
  function fitAuth() {
    var main = document.getElementById('app') && document.getElementById('app').parentNode;
    var view = document.querySelector('#app > .view');
    if (!main || !view) return;
    if (!view.querySelector('.auth')) { main.style.paddingTop = ''; main.style.paddingBottom = ''; view.style.zoom = ''; return; }
    ensureQr(); markLast();
    var hd = document.querySelector('header'), ft = document.querySelector('footer');
    var top = (hd ? hd.getBoundingClientRect().bottom : 0) + 8;
    var below = 52, fh = ft ? Math.max(0, ft.offsetHeight - 40) + 8 : 20;
    var avail = window.innerHeight - top - below - fh;
    view.style.zoom = ''; main.style.paddingTop = '0px'; main.style.paddingBottom = below + 'px';
    var e = extent(view), h = e.bottom - e.top, z = Math.max(0.62, Math.min(1, avail / h));
    if (z < 1) { view.style.zoom = z; e = extent(view); }
    main.style.paddingTop = Math.max(0, top - e.top) + 'px';
  }
  function queueFit() { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(function () { fitRaf = requestAnimationFrame(fitAuth); }); clearTimeout(queueFit.t); queueFit.t = setTimeout(fitAuth, 450); }
  var appEl = document.getElementById('app');
  if (appEl) new MutationObserver(queueFit).observe(appEl, { childList: true, subtree: true });
  window.addEventListener('resize', queueFit); window.addEventListener('orientationchange', queueFit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);
  window.addEventListener('load', queueFit); queueFit();
  /* ── "Last used" badge: remembers (in localStorage) how you last signed in ── */
  var LK = 'asax_last_login', curMethod = null;
  var lsg = function () { try { return JSON.parse(localStorage.getItem(LK) || 'null'); } catch (e) { return null; } };
  var lss = function (v) { try { localStorage.setItem(LK, JSON.stringify(v)); } catch (e) {} };
  var ls2 = document.createElement('style');
  ls2.textContent = '.axlast{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;border:1px solid currentColor;font:600 9px/1.5 var(--mono);letter-spacing:.12em;text-transform:uppercase;opacity:.7;vertical-align:1px;white-space:nowrap}';
  document.head.appendChild(ls2);
  function wrapFn(name, method) {
    var o = window[name]; if (typeof o !== 'function' || o._axl) return;
    var w = function () { curMethod = method; return o.apply(this, arguments); }; w._axl = 1; window[name] = w;
  }
  function wrapAdopt() {
    var o = window.adopt; if (typeof o !== 'function' || o._axl) return;
    var w = function () { if (curMethod) lss({ m: curMethod, t: Date.now() }); curMethod = null; return o.apply(this, arguments); };
    w._axl = 1; window.adopt = w;
  }
  wrapFn('doLogin', 'password'); wrapFn('pkSignIn', 'passkey'); wrapFn('qrSignIn', 'qr');
  wrapFn('doSignup', null); wrapFn('doVerify', null); wrapFn('doReset', null); wrapAdopt();
  function markLast() {
    var L = lsg(), m = L && L.m, root = document.querySelector('#app .auth'); if (!root) return;
    var btn = {
      password: root.querySelector('form[onsubmit^="doLogin"] button.btn.primary'),
      passkey: root.querySelector('.pk-btn'),
      qr: document.getElementById('qrBtn')
    };
    Object.keys(btn).forEach(function (k) {
      var b = btn[k]; if (!b) return;
      var tag = b.querySelector('.axlast');
      if (k === m && !tag) {
        var t = document.createElement('span'); t.className = 'axlast'; t.textContent = 'Last used';
        t.title = 'You last signed in this way ' + (ago ? ago(L.t) : ''); b.appendChild(t);
      } else if (k !== m && tag) tag.remove();
    });
  }
})();
