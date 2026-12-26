/* ASAX ACCOUNT service worker · v4
   - Code (HTML / JS / CSS / JSON) is NETWORK-FIRST, so updates and fixes show up immediately and
     the in-app "Update app" check can see new files. The cache is only the offline fallback.
   - Images, icons and fonts are cache-first (they rarely change).
   - /asax-account.jpeg is now served from the new PNG icon (/icons/icon-512.png) everywhere in the app.
   - Cross-origin API calls (Apps Script, maps, IP lookups) are never touched.
   - Update CACHE_VERSION whenever you want to force every device to drop old caches. */
const CACHE_VERSION = 'v20';
const CACHE = 'asax-account-' + CACHE_VERSION;
const FONTS = 'asax-fonts-' + CACHE_VERSION;
const NET_TIMEOUT = 4500;   // slow connection: fall back to the cached page after this long
const MAX_ENTRIES = 120;

/* Everything the app needs to open offline. Missing files are skipped, they never break the install.
   (admin.html, magic-admin.html, asax-geo.html and backend.gs are deliberately not pre-cached.) */
const CORE = [
  /* shell */
  '/',
  '/index.html',
  '/manifest.json',
  '/location.html',
  '/404.html',
  '/offline.html',

  /* app scripts loaded by index.html */
  '/asax-pay.js',
  '/asax-season.js',
  '/asax-sync-fx.js',
  '/sentinel-ui.js',
  '/asax-accounts.js',
  '/asax-magic.js',
  '/asax-profile.js',
  '/asax-motion.js',
  '/asax-volt.js',
  '/asax-rewards.js',
  '/asax-fixes.js',
  '/asax-mfa-fix.js',
  '/asax-notes.js',
  '/asax-fit.js',
  '/asax-mail.js',
  '/asax-echo.js',
  '/asax-icons.js',
  '/asax-dock.js',
  '/asax-push.js',
  '/asax-notify.js',

  /* icon set */
  '/icons/asax-account.svg',
  '/icons/favicon.ico',
  '/icons/favicon-16.png',
  '/icons/favicon-32.png',
  '/icons/favicon-48.png',
  '/icons/favicon-64.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/badge-96.png',
];

/* old logo URL -> new PNG. Keeps every <img src="/asax-account.jpeg"> in the app on the new icon. */
const ALIAS = { '/asax-account.jpeg': '/icons/icon-512.png' };

const isCode = (url, req) =>
  req.destination === 'script' || req.destination === 'style' || req.destination === 'worker' ||
  /\.(?:js|css|json|html)$/i.test(url.pathname);

const okToCache = (res) => res && res.ok && (res.type === 'basic' || res.type === 'default');

/* page key: ignore ?service=…&return=… so every sign-in link shares one cached shell */
const pageKey = (url) => (url.pathname === '/' || url.pathname === '') ? '/index.html' : url.pathname;

async function put(cacheName, key, res) {
  try {
    const c = await caches.open(cacheName);
    await c.put(key, res);
    trim(cacheName);
  } catch (e) { /* quota or opaque response: ignore */ }
}

async function trim(cacheName) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  if (keys.length > MAX_ENTRIES) await Promise.all(keys.slice(0, keys.length - MAX_ENTRIES).map((k) => c.delete(k)));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(async (u) => {
      try {
        const res = await fetch(new Request(u, { cache: 'reload' }));
        if (okToCache(res)) await c.put(u, res);
      } catch (e) { /* file missing or offline: skip it */ }
    }));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = [CACHE, FONTS];
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => keep.indexOf(k) < 0).map((k) => caches.delete(k)));
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.enable(); } catch (e) { }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const d = event.data;
  if (d === 'SKIP_WAITING' || (d && d.type === 'SKIP_WAITING')) self.skipWaiting();
  if (d === 'CLEAR_CACHE' || (d && d.type === 'CLEAR_CACHE')) {
    event.waitUntil(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  /* Google Fonts: cache so the UI keeps its fonts offline (stale-while-revalidate) */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith((async () => {
      const c = await caches.open(FONTS);
      const cached = await c.match(req);
      const fresh = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => cached);
      return cached || fresh;
    })());
    return;
  }

  /* everything else cross-origin (Apps Script API, maps, IP lookup…) goes straight to the network */
  if (url.origin !== self.location.origin) return;

  /* never cache or intercept the worker itself */
  if (url.pathname === '/sw.js') return;

  /* ── legacy logo URL: serve the new PNG icon ── */
  if (ALIAS[url.pathname]) {
    const k = ALIAS[url.pathname];
    event.respondWith((async () => {
      const cached = await caches.match(k);
      if (cached) {
        fetch(k).then((r) => { if (okToCache(r)) put(CACHE, k, r.clone()); }).catch(() => { });
        return cached;
      }
      try {
        const r = await fetch(k);
        if (okToCache(r)) put(CACHE, k, r.clone());
        return r;
      } catch (e) { return Response.error(); }
    })());
    return;
  }

  /* ── pages: network first (with a timeout), cached shell when offline ── */
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const key = pageKey(url);
      const network = (async () => {
        const pre = await event.preloadResponse;
        const res = pre || await fetch(req);
        if (okToCache(res)) put(CACHE, key, res.clone());
        return res;
      })();
      network.catch(() => { });

      const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NET_TIMEOUT));
      try {
        const res = await Promise.race([network, timeout.then(async () => {
          const cached = await caches.match(key) || await caches.match('/index.html');
          if (cached) return cached;
          return network;   // nothing cached yet: keep waiting for the network
        })]);
        if (res) return res;
      } catch (e) { /* offline */ }

      return (await caches.match(key)) ||
             (await caches.match('/index.html')) ||
             (await caches.match('/offline.html')) ||
             new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;background:#0c0d10;color:#eceef2;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>You\'re offline</h1><p>Reconnect and reload to open ASAX ACCOUNT.</p></div>',
               { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    })());
    return;
  }

  /* ── code: network first so fixes and updates are never stale; cache is the offline fallback ── */
  if (isCode(url, req)) {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (okToCache(res)) put(CACHE, url.pathname + url.search, res.clone());
        return res;
      } catch (e) {
        return (await caches.match(url.pathname + url.search)) ||
               (await caches.match(req, { ignoreSearch: true })) ||
               Response.error();
      }
    })());
    return;
  }

  /* ── images, icons and other static files: cache first, refresh in the background ── */
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const refresh = fetch(req).then((res) => { if (okToCache(res)) put(CACHE, req, res.clone()); return res; }).catch(() => null);
    if (cached) { refresh.catch(() => { }); return cached; }
    return (await refresh) || Response.error();
  })());
});

/* ═════ PUSH (Firebase Cloud Messaging, data-only messages sent by the backend) ═════ */
self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let d = {};
    try { const j = event.data.json(); d = j.data || j; } catch (e) { try { d = { title: 'ASAX ACCOUNT', body: event.data.text() }; } catch (x) { } }
    const title = d.title || 'ASAX ACCOUNT';
    if (d.kind === 'callend') {   // caller hung up / call timed out: drop the ringing notification, never show a new one
      try { (await self.registration.getNotifications({ tag: 'call' })).forEach((n) => n.close()); } catch (e) { }
      const w0 = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      w0.forEach((c) => c.postMessage({ type: 'ASAX_PUSH', title: '', body: '', kind: 'callend', url: '/' }));
      return;
    }
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const seen = wins.filter((c) => c.visibilityState === 'visible');
    if (seen.length) { seen.forEach((c) => c.postMessage({ type: 'ASAX_PUSH', title, body: d.body || '', kind: d.kind || '', url: d.url || '/', quiet: d.quiet === '1' })); return; }   // app is open: in-app banner instead
    const call = d.kind === 'call';
    await self.registration.showNotification(title, {
      body: d.body || '', icon: '/icons/icon-192.png', badge: '/icons/badge-96.png',
      tag: d.tag || undefined, renotify: !!d.tag && d.quiet !== '1', silent: d.quiet === '1', requireInteraction: call || d.kind === 'alert',
      vibrate: call ? [300, 150, 300, 150, 300] : [120], timestamp: +d.ts || Date.now(),
      data: { asaxPush: 1, url: d.url || '/' }
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  const d = event.notification.data || {};
  if (!d.asaxPush) return;
  event.notification.close();
  event.waitUntil((async () => {
    const url = d.url || '/';
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const c = wins.find((w) => ['/', '/index.html'].includes(new URL(w.url).pathname));   // location.html can't route
    if (c) { try { await c.focus(); } catch (e) { } c.postMessage({ type: 'ASAX_NAV', url }); return; }
    await self.clients.openWindow(url);
  })());
});
