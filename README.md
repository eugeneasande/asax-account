# ASAX ACCOUNT

ASAX CLOUD digital account platform — web wallet, payments, and account management tools.

## Overview

ASAX ACCOUNT is a customer-facing web application for managing digital accounts, payments, and financial services. It includes a launcher dashboard, payment wallet, transaction history, security controls, and admin tooling.

## Repository Structure

```
asax-account-main/
├── index.html              # Main dashboard / shell with app router and pickers
├── admin.html              # Admin console
├── vault.html              # Wallet / card view
├── tuma-test.html          # Tuma sandbox test checkout page (KES 1–99)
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
├── Finance.gs              # Google Apps Script backend (Finance API)
├── Code.gs                 # Google Apps Script main
├── AdminPlus.gs            # Admin Apps Script
├── MagicLink.gs            # Magic link Apps Script
├── SecurityFix.gs          # Security Apps Script
├── Vault.gs                # Vault Apps Script
└── .gitignore
```

## Key Features

- **Dashboard** — App launcher with category chips and app pickers (`axPick`, `axList`)
- **Wallet** — ASAX PAY metal card, balance, top-up, transaction history
- **Payments** — M-Pesa STK push integration via Tuma sandbox (KES 1–99 test amounts)
- **Security** — MFA, magic links, secure sessions
- **Admin** — Admin console, user management, controls
- **PWA** — Service worker, offline fallback, installable app

## Tuma Sandbox Test

A public test page at `https://accounts.asax.co.ke/tuma-test.html` lets Tuma support verify the payment integration without login:
- Test item priced at KES 1 (sandbox amounts KES 1–99)
- Test ASAX Pay PIN: `1234`
- Honest wait → poll → resolve flow matching production `asax-pay.js`
- No wallet or account is credited

## Tech Stack

- Frontend: Vanilla HTML/CSS/JS, Inter + JetBrains Mono fonts
- Backend: Google Apps Script (Finance.gs API)
- Domain: `accounts.asax.co.ke` (CNAME)

## License

Private — ASAX CLOUD.
