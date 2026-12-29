/* ASAX ACCOUNT · widgets bridge v1
   Windows 11 Widgets Board (installed PWA in Microsoft Edge): the service worker draws the widgets, but it
   can't read localStorage. This script keeps a copy of the current sign-in in IndexedDB for it, tells it to
   refresh when things change, and wipes it the moment you sign out. Load it after asax-icons.js. */
(function () {
  'use strict';
  if (!('indexedDB' in window) || !('serviceWorker' in navigator)) return;
  function open() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('asax-widget', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function kv(fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction('kv', 'readwrite'); fn(t.objectStore('kv'));
        t.oncomplete = function () { db.close(); res(); };
        t.onerror = function () { db.close(); rej(t.error); };
      });
    });
  }
  function ping() {
    navigator.serviceWorker.ready.then(function (r) { if (r.active) r.active.postMessage({ type: 'WIDGET_REFRESH' }); }).catch(function () { });
  }
  function snap() {
    try {
      if (typeof TOKEN === 'undefined' || !TOKEN) return null;
      return { token: TOKEN, did: DID, geo: (typeof GEO !== 'undefined' ? GEO : null), fp: FP(), api: API };
    } catch (e) { return null; }
  }
  var last = null;
  function sync() {
    var s = snap(), sig = s ? s.token + '|' + ((s.geo && s.geo.t) || '') : '';
    if (sig === last) return;
    var first = last === null; last = sig;
    (s ? kv(function (st) { st.put(s, 'session'); }) : kv(function (st) { st.delete('session'); st.delete('last'); }))
      .then(function () {
        if (s || !first) ping();
        if (s) navigator.serviceWorker.ready.then(function (r) {
          if (r.periodicSync) r.periodicSync.register('asax-widgets', { minInterval: 3600000 }).catch(function () { });
        }).catch(function () { });
      }).catch(function () { });
  }
  setInterval(sync, 4000); sync();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { sync(); ping(); } });
})();
