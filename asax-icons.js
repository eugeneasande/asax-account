/* ASAX ACCOUNT · icon system v1
   Puts the /icons set to work across the whole app. Load it LAST in index.html.
   1. Every legacy <img src="/asax-account.jpeg"> (header, avatar ring, welcome screen, sign-in button) -> new PNG
   2. Crisp SVG logo above every sign-in / sign-up / verify screen
   3. Live favicon: a red dot with the unread count appears on the tab icon, plus "(3)" in the title
      and the installed-app badge (when the browser supports it)
   4. Every system notification gets the app icon and the monochrome shield badge */
(function () {
  'use strict';
  var I = '/icons/', PNG = I + 'icon-192.png', LEGACY = /\/asax-account\.jpeg(\?.*)?$/;

  /* styles */
  var st = document.createElement('style');
  st.textContent = '.axlogo{display:flex;justify-content:center;margin:0 0 20px}.axlogo img{width:76px;height:76px;border-radius:22px;filter:drop-shadow(0 14px 30px rgba(0,0,0,.45))}';
  document.head.appendChild(st);

  /* 1 + 2 · images and sign-in logo */
  function swapImgs() {
    document.querySelectorAll('img').forEach(function (im) {
      var s = im.getAttribute('src') || '';
      if (s.charAt(0) === '/' && LEGACY.test(s)) im.setAttribute('src', PNG);
    });
  }
  function authLogo() {
    var a = document.querySelector('#app .auth:not(.consent)');
    if (!a || a.querySelector('.axlogo')) return;
    var d = document.createElement('div');
    d.className = 'axlogo';
    d.innerHTML = '<img src="' + I + 'asax-account.svg" alt="ASAX ACCOUNT" width="76" height="76">';
    a.insertBefore(d, a.firstChild);
  }
  var raf = 0;
  function sweep() { raf = 0; swapImgs(); authLogo(); }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sweep); })
    .observe(document.body, { childList: true, subtree: true });
  sweep();

  /* 3 · live favicon badge */
  var base = null, saved = null, dyn = null, last = -1, title0 = document.title;
  function withBase(cb) {
    if (base && base.naturalWidth) return cb();
    if (!base) { base = new Image(); base.src = I + 'favicon-64.png'; }
    base.addEventListener('load', cb, { once: true });
  }
  function iconLinks() { return [].slice.call(document.querySelectorAll('link[rel~="icon"]:not(#axFav)')); }
  function paint(n) {
    withBase(function () {
      var c = document.createElement('canvas'); c.width = c.height = 64;
      var x = c.getContext('2d'); x.drawImage(base, 0, 0, 64, 64);
      x.beginPath(); x.arc(46, 18, 17, 0, 6.2832); x.fillStyle = '#ff5d5d'; x.fill();
      x.lineWidth = 4; x.strokeStyle = '#0c0d10'; x.stroke();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '700 ' + (n > 9 ? 20 : 24) + 'px Inter,Arial,sans-serif';
      x.fillText(n > 9 ? '9+' : String(n), 46, 19);
      if (!saved) { saved = iconLinks(); saved.forEach(function (l) { l.parentNode.removeChild(l); }); }
      if (!dyn) {
        dyn = document.createElement('link'); dyn.id = 'axFav'; dyn.rel = 'icon'; dyn.type = 'image/png';
        dyn.setAttribute('sizes', '64x64'); document.head.appendChild(dyn);
      }
      dyn.href = c.toDataURL('image/png');
    });
  }
  function clear() {
    if (dyn) { dyn.remove(); dyn = null; }
    if (saved) { saved.forEach(function (l) { document.head.appendChild(l); }); saved = null; }
  }
  function badge(n) {
    if (n === last) return; last = n;
    var clean = document.title.replace(/^\(\d+\+?\)\s*/, '');
    if (!title0 || !/^\(/.test(document.title)) title0 = clean;
    document.title = (n ? '(' + (n > 9 ? '9+' : n) + ') ' : '') + clean;
    n ? paint(n) : clear();
    try { n ? navigator.setAppBadge && navigator.setAppBadge(n) : navigator.clearAppBadge && navigator.clearAppBadge(); } catch (e) { }
  }
  function readBadge() {
    var bell = document.getElementById('bell'), b = document.getElementById('badge');
    if (!bell || !b || bell.classList.contains('hide') || b.classList.contains('hide')) return 0;
    var t = (b.textContent || '').trim();
    return t === '9+' ? 10 : (parseInt(t, 10) || 0);
  }
  var hd = document.querySelector('header');
  if (hd) new MutationObserver(function () { badge(readBadge()); })
    .observe(hd, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true });
  badge(readBadge());

  /* 4 · notifications always carry the icon + monochrome badge */
  var N = window.Notification;
  if (N) {
    var W = function (t, o) { return new N(t, Object.assign({ icon: I + 'icon-192.png', badge: I + 'badge-96.png' }, o || {})); };
    W.prototype = N.prototype;
    Object.defineProperty(W, 'permission', { get: function () { return N.permission; } });
    W.requestPermission = function () { return N.requestPermission.apply(N, arguments); };
    window.Notification = W;
  }
})();
