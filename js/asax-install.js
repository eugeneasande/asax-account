/* ASAX ACCOUNT · install + launch v1
   1. "Install ASAX ACCOUNT" card in Settings and a command-palette action (Ctrl/Cmd K -> "install").
      Chrome / Edge / Android get the real install prompt; iPhone / iPad get a step-by-step "Add to Home Screen" guide;
      other browsers get plain instructions. Hidden once the app is installed.
   2. Single-window launch: with "launch_handler" in the manifest, opening a shortcut (Security, Activity...) reuses the
      open app window, and this script moves it to the right page. Load it after asax-widgets.js. */
(function () {
  'use strict';
  var deferred = null;
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function standalone() {
    return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: minimal-ui)').matches ||
      matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;
  }
  function mode() { return standalone() ? 'installed' : deferred ? 'prompt' : isIOS ? 'ios' : 'manual'; }
  function refresh() { try { repaint(); } catch (e) { } }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; refresh(); });
  window.addEventListener('appinstalled', function () {
    deferred = null; refresh();
    try { ok('ASAX ACCOUNT installed', 'Find it on your home screen or in your app list'); } catch (e) { }
  });
  try { matchMedia('(display-mode: standalone)').addEventListener('change', refresh); } catch (e) { }

  /* ── Settings card ── */
  function card() {
    var m = mode(), sub, tail;
    if (m === 'installed') { sub = 'You\'re using the installed app.'; tail = '<span class="chip ok">● INSTALLED</span>'; }
    else if (m === 'prompt') { sub = 'Get one-tap access from your home screen or app list, its own window, and offline support.'; tail = '<button class="btn primary mini" onclick="axInstall()">Install</button>'; }
    else if (m === 'ios') { sub = 'On iPhone and iPad you add it from the Share menu in Safari.'; tail = '<button class="btn mini" onclick="axInstall()">Show me how</button>'; }
    else { sub = 'Your browser has no one-tap install. Open its menu and look for Install app or Add to Home screen.'; tail = '<button class="btn mini" onclick="axInstall()">How to install</button>'; }
    return '<div class="card" data-k="axinstall" style="margin-top:14px"><div class="item" style="border:0;padding:0"><div class="ic"><img src="/icons/icon-192.png" alt=""></div>' +
      '<div class="meta"><b>Install ASAX ACCOUNT</b><span>' + sub + '</span></div>' + tail + '</div></div>';
  }
  function hook() {
    if (typeof RV === 'undefined' || !RV.settings || RV.settings.__ax) return;
    var o = RV.settings;
    var w = function () { var h = o.apply(this, arguments); return h.indexOf('class="skel"') > -1 ? h : h + card(); };
    w.__ax = 1; RV.settings = w; refresh();
  }
  hook();

  /* ── how-to guide for browsers that can't show the prompt ── */
  function how(m) {
    var S = function (n, t) { return '<div class="step"><i>' + n + '</i><div style="color:var(--text-2);font-size:14.5px">' + t + '</div></div>'; };
    var body = m === 'ios'
      ? S(1, 'Open this page in <b style="color:var(--text)">Safari</b> (Chrome on iPhone also works from its Share menu).') +
        S(2, 'Tap the <b style="color:var(--text)">Share</b> button, the square with an arrow.') +
        S(3, 'Scroll down and tap <b style="color:var(--text)">Add to Home Screen</b>.') +
        S(4, 'Tap <b style="color:var(--text)">Add</b>. ASAX ACCOUNT now opens like an app.')
      : S(1, '<b style="color:var(--text)">Chrome or Edge on a computer:</b> click the install icon at the right of the address bar, or open the menu and choose <b style="color:var(--text)">Install ASAX ACCOUNT</b> (in Edge: Apps &rsaquo; Install this site as an app).') +
        S(2, '<b style="color:var(--text)">Chrome on Android:</b> tap the &#8942; menu, then <b style="color:var(--text)">Install app</b> or <b style="color:var(--text)">Add to Home screen</b>.') +
        S(3, '<b style="color:var(--text)">Safari on a Mac:</b> File &rsaquo; <b style="color:var(--text)">Add to Dock</b>.') +
        S(4, '<b style="color:var(--text)">Firefox</b> on a computer can\'t install web apps. Use Chrome or Edge.');
    modal('<div class="center"><div class="tile" style="margin:0 auto 14px;overflow:hidden"><img src="/icons/icon-192.png" alt=""></div><h2>Install ASAX ACCOUNT</h2></div>' + body +
      '<button class="btn primary block" onclick="closeModal()">Got it</button>');
  }

  window.axInstall = async function () {
    var m = mode();
    if (m === 'installed') { ok('Already installed'); return; }
    if (m === 'prompt') {
      var d = deferred; deferred = null; refresh();
      try {
        d.prompt();
        var c = await d.userChoice;
        if (c && c.outcome === 'accepted') ok('Installing…', 'ASAX ACCOUNT is being added');
        else island('info', 'No problem', 'You can install it any time from Settings');
      } catch (e) { bad('Couldn\'t start the install', 'Use your browser menu instead'); how('manual'); }
      return;
    }
    how(m);
  };
  /* command palette hook (see the one-line edit in index.html) */
  window.axInstallCmd = function () {
    if (mode() === 'installed') return null;
    return { g: 'Actions', l: 'Install ASAX ACCOUNT', k: 'install app pwa add home screen download', run: function () { window.axInstall(); } };
  };

  /* ── single-window launch: shortcuts reuse the open window and move it to the right page ── */
  if ('launchQueue' in window) {
    launchQueue.setConsumer(function (p) {
      try {
        if (!p || !p.targetURL || p.targetURL === location.href) return;
        var u = new URL(p.targetURL);
        if (u.origin !== location.origin) return;
        var path = u.pathname.replace(/\/index\.html$/, '/');
        if (path !== '/' || /[?&]service=/.test(u.search)) { location.assign(u.href); return; }
        var h = (u.hash || '#home').slice(1);
        if (typeof go === 'function') go(h); else location.hash = h;
      } catch (e) { }
    });
  }
})();
