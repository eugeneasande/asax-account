/* ASAX ACCOUNT · asax-push.js  (Firebase push notifications, system-wide)
   Load AFTER asax-season.js:  <script src="/asax-push.js?v=1"></script>
   Fill in FIREBASE + VAPID below (Firebase console > Project settings > General > Your apps > Web app, and Cloud Messaging > Web Push certificates). */
(function () {
  'use strict';
  var FIREBASE = { apiKey: 'AIzaSyDSAwS-kb0B9L9LcOoc-qlsF4ClfqdqbkQ', authDomain: 'asax-account.firebaseapp.com', projectId: 'asax-account', storageBucket: 'asax-account.firebasestorage.app', messagingSenderId: '468947631105', appId: '1:468947631105:web:c87e6ae4a8cd61abba9400' };
  var VAPID = 'BOMw_9C2T-3y_aOYvvE_Rh9UadJBTDHRvLjY-MVzvom1ZIoHROJtwRcOrth4Gjj-AjP8kxZ5M0TL1lRkgHPdy2o';
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

  var configured = true;
  var supported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  if (!supported) return;
  var ls = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var sdkP = null, msg = null, busy = false;

  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function sdk() {
    return sdkP || (sdkP = load(SDK + 'firebase-app-compat.js').then(function () { return load(SDK + 'firebase-messaging-compat.js'); }).then(function () {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE);
      msg = firebase.messaging();
    }));
  }

  /* get this device's FCM token and hand it to the server (once per session/token, refreshed every 3 days) */
  async function register(force) {
    if (!configured || busy || !TOKEN || Notification.permission !== 'granted') return false;
    busy = true;
    try {
      await sdk();
      var reg = await navigator.serviceWorker.ready;
      var t = await msg.getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg });
      if (!t) return false;
      var key = TOKEN.slice(0, 16) + '|' + t, last = +ls.g('asax_push_at') || 0;
      if (!force && ls.g('asax_push_key') === key && Date.now() - last < 3 * 864e5) return true;
      await api('pushRegister', { fcm: t, device: device() });
      ls.s('asax_push_key', key); ls.s('asax_push_at', String(Date.now()));
      return true;
    } catch (e) { return false; } finally { busy = false; }
  }

  async function enable() {
    if (!configured) { try { island('err', 'Push not configured', 'Add the Firebase keys in asax-push.js'); } catch (e) {} return false; }
    var p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (p !== 'granted') { try { island('err', 'Notifications blocked', 'Allow them in your browser settings'); } catch (e) {} return false; }
    var ok = await register(true);
    if (!ok) { try { island('err', 'Could not turn on push', 'Try again in a moment'); } catch (e) {} return false; }
    ls.s('asax_alerts', '1');
    try { await api('pushTest'); island('ok', 'Push notifications on', 'This device will get ASAX alerts'); } catch (e) { try { island('ok', 'Push notifications on'); } catch (x) {} }
    return true;
  }
  window.asaxPush = { enable: enable, register: register };

  /* the service worker tells open windows about a push instead of showing a banner */
  navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'ASAX_PUSH') {
      try { window.dispatchEvent(new CustomEvent('asax-push', { detail: { kind: d.kind || '' } })); } catch (x) {}   // Echo / Mail refresh at once instead of waiting for their next poll
      if (d.kind === 'callend') return;
      if (d.quiet) { try { doPulse(); } catch (x) {} return; }   // burst follow-up: refresh quietly, no banner
      try { island('info', d.title || 'ASAX', d.body || '', 6000, { label: 'Open', fn: function () { var h = String(d.url || '').split('#')[1]; if (h) location.hash = h; } }); } catch (x) {}
      try { doPulse(); if (ST && ST.notifs) syncNow(['notifs']).catch(function () {}); } catch (x) {}
    } else if (d.type === 'ASAX_NAV' && d.url) {
      try { var h = String(d.url).split('#')[1]; if (h) location.hash = h; } catch (x) {}
    }
  });


  /* ── notification types: choose what may push to your devices (security alerts always stay on) ── */
  var CATS = [['mail', 'New mail', 'Mail and follow-up reminders'], ['echo', 'ECHO messages', 'Chats and group activity'], ['calls', 'ECHO calls', 'Incoming and missed calls'], ['pay', 'ASAX PAY & FINANCE', 'Money in, requests, top-ups'], ['location', 'Location', 'Arrive, leave, battery, sharing paused, SOS'], ['system', 'Other updates', 'Systems connected, announcements, account reminders']];
  window.pushPrefs = async function () {
    var c; try { c = await api('pushPrefs', {}); } catch (e) { try { bad(e.message); } catch (x) {} return; }
    var off = c.off || [], rows = CATS.map(function (k) {
      return '<label style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.08));cursor:pointer"><input type="checkbox" data-c="' + k[0] + '" ' + (off.indexOf(k[0]) < 0 ? 'checked' : '') + ' style="width:18px;height:18px"><span style="flex:1"><b style="font-weight:550">' + k[1] + '</b><br><span style="color:var(--text-2);font-size:13px">' + k[2] + '</span></span></label>';
    }).join('');
    var m = modal('<h2>Notification types</h2><p class="sub">Choose what can notify this account on your devices. Security alerts are always on.</p>' + rows +
      '<label style="display:flex;gap:12px;align-items:center;padding:10px 0;cursor:pointer"><input type="checkbox" id="ppVip" ' + (c.mailVip ? 'checked' : '') + ' style="width:18px;height:18px"><span style="flex:1"><b style="font-weight:550">Mail from VIP senders only</b><br><span style="color:var(--text-2);font-size:13px">Other mail still arrives, just without a notification</span></span></label>' +
      '<div style="display:flex;gap:10px;margin-top:14px"><button class="btn ghost" style="flex:1" onclick="closeModal()">Cancel</button><button class="btn primary" style="flex:1" id="ppSave">Save</button></div>');
    m.querySelector('#ppSave').onclick = async function () {
      var o = []; m.querySelectorAll('input[data-c]').forEach(function (i) { if (!i.checked) o.push(i.getAttribute('data-c')); });
      try { await api('pushPrefs', { set: true, off: o, mailVip: !!m.querySelector('#ppVip').checked }); closeModal(); ok('Saved'); } catch (e) { try { bad(e.message); } catch (x) {} }
    };
  };

  /* gentle one-time ask (needs a tap: browsers block automatic permission prompts) */
  function css() {
    if (document.getElementById('apCss')) return;
    var s = document.createElement('style'); s.id = 'apCss';
    s.textContent = '#apBar{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;width:min(440px,calc(100vw - 24px));display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:18px;background:#171920;color:#eceef2;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 50px -12px rgba(0,0,0,.7);font:500 14px/1.4 Inter,system-ui,sans-serif}#apBar b{display:block;font-weight:600}#apBar span{color:#a3a8b5;font-size:13px}#apBar button{border:0;border-radius:12px;padding:10px 14px;font:600 13.5px inherit;cursor:pointer}#apBar .y{background:#f4f6fb;color:#0c0d10}#apBar .n{background:transparent;color:#a3a8b5}';
    document.head.appendChild(s);
  }
  function ask() {
    if (document.getElementById('apBar') || !TOKEN || Notification.permission !== 'default') return;
    if (Date.now() - (+ls.g('asax_push_ask') || 0) < 7 * 864e5) return;
    css();
    var d = document.createElement('div'); d.id = 'apBar';
    d.innerHTML = '<div style="flex:1"><b>Turn on push notifications</b><span>Sign-in approvals, messages, calls and mail, even when the app is closed.</span></div><button class="n">Later</button><button class="y">Turn on</button>';
    d.querySelector('.n').onclick = function () { ls.s('asax_push_ask', String(Date.now())); d.remove(); };
    d.querySelector('.y').onclick = function () { ls.s('asax_push_ask', String(Date.now())); d.remove(); enable(); };
    document.body.appendChild(d);
  }


  /* the existing "Turn on security alerts on this device" button in Security now also turns push on/off */
  try {
    var orig = toggleAlerts;
    toggleAlerts = async function () {
      var was = alertsOn();
      await orig.apply(this, arguments);
      try {
        if (!was && alertsOn()) { await register(true); try { await api('pushTest'); } catch (e) {} }
        else if (was && !alertsOn()) { await api('pushOff'); ls.s('asax_push_key', ''); }
      } catch (e) {}
    };
  } catch (e) {}

  /* keep the token fresh after sign-in / permission changes */
  var lastTk = null;
  setInterval(function () {
    if (!TOKEN) { lastTk = null; return; }
    if (TOKEN !== lastTk && Notification.permission === 'granted') { lastTk = TOKEN; register(); }
    else if (TOKEN !== lastTk && Notification.permission === 'default' && configured) { lastTk = TOKEN; setTimeout(ask, 6000); }
  }, 3000);
})();
