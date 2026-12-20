# ASAX ACCOUNT icon set

Drop every file in this folder into the site root (next to index.html).
`asax-account.jpeg` replaces your current logo file: the header, avatar ring, welcome screen and "Sign in with ASAX" button already point to it.

## 1. Replace the favicon lines in <head>

<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="/asax-account.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0c0d10">
<meta property="og:image" content="https://accounts.asax.co.ke/og-image.png">
<meta name="twitter:card" content="summary_large_image">

(Remove the old `<link rel="icon" type="image/jpeg" ...>` and `shortcut icon` lines.)

## 2. manifest.json -> "icons"

"icons": [
  { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
  { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
  { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
],
"background_color": "#0c0d10",
"theme_color": "#0c0d10"

## What's what
- asax-account.svg: master mark, used by modern browsers
- asax-account-small.svg: chunkier version tuned for 16-32px
- favicon.ico (16/32/48), favicon-16/32/48/64.png: browser tabs and bookmarks
- apple-touch-icon.png (180): iOS home screen (square, iOS rounds it)
- icon-192 / icon-512: Android / PWA
- icon-maskable-512: Android adaptive icons (mark kept inside the safe zone)
- asax-account.jpeg (512): in-app logo, drop-in replacement
- og-image.png (1200x630): link previews / social sharing
