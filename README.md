# ASAX ACCOUNT

ASAX Account is where you manage all your ASAX account systems from one place. A single entry point to access, configure, and operate across the ASAX ecosystem.

## What It Is

ASAX Account gives you unified access to all ASAX systems. Whether you're managing your own account or integrating ASAX into your own product, everything starts here.

## For Developers

Developers can use ASAX Account as a login feature in their own systems. Integrate ASAX Account authentication so your users can sign in with their ASAX credentials — one account, works everywhere ASAX is used.

## Repository Structure

```
asax-account-main/
├── index.html              # Main dashboard / shell with app router and pickers
├── admin.html              # Admin console
├── vault.html              # Wallet / card view
├── tuma-test.html          # Tuma sandbox test page
├── magic-admin.html        # Magic link admin
├── mail.html               # Mail interface
├── location.html           # Location services
├── asax-geo.html           # Geolocation tools
├── offline.html            # Offline fallback
├── pool.html               # Rewards pool
├── 404.html                # Not found page
├── CNAME                   # Custom domain: accounts.asax.co.ke
├── manifest.json           # PWA manifest
├── favicon.ico             # Site icon
├── asax-account.jpeg       # Brand image
├── js/                     # All frontend JavaScript modules
│   ├── accounts.js
│   ├── asax-accounts.js
│   ├── asax-admin-ctl.js
│   ├── asax-admin-manage.js
│   ├── asax-apps.js
│   ├── asax-dock.js
│   ├── asax-echo.js
│   ├── asax-fit.js
│   ├── asax-fixes.js
│   ├── asax-icons.js
│   ├── asax-install.js
│   ├── asax-magic.js
│   ├── asax-mail.js
│   ├── asax-mfa-fix.js
│   ├── asax-motion.js
│   ├── asax-notes.js
│   ├── asax-notify.js
│   ├── asax-pay.js
│   ├── asax-plus.js
│   ├── asax-profile.js
│   ├── asax-push.js
│   ├── asax-rewards.js
│   ├── asax-season.js
│   ├── asax-secure.js
│   ├── asax-sync-fx.js
│   ├── asax-volt.js
│   ├── asax-widgets.js
│   ├── finance.js
│   ├── sentinel-ui.js
│   ├── sw.js               # Service worker
│   └── tuma-test.js
├── icons/                  # PNG/SVG asset icons
├── Finance.gs              # Google Apps Script backend
├── Code.gs                 # Google Apps Script main
├── AdminPlus.gs            # Admin Apps Script
├── MagicLink.gs            # Magic link Apps Script
├── SecurityFix.gs          # Security Apps Script
├── Vault.gs                # Vault Apps Script
└── .gitignore
```

## Key Areas

- **Dashboard** — Unified access to all ASAX systems from one shell
- **Account** — Manage your ASAX profile, settings, and access
- **Admin** — Admin console, user management, controls
- **Security** — MFA, magic links, secure sessions
- **PWA** — Service worker, offline fallback, installable app

## Tech Stack

- Frontend: Vanilla HTML/CSS/JS, Inter + JetBrains Mono fonts
- Backend: Google Apps Script
- Domain: `accounts.asax.co.ke` (CNAME)

## License

Private — ASAX CLOUD.
