# Tuma sandbox checkout design

## Intent

Give Tuma support a professional, direct URL where they can verify the ASAX payment integration with a real sandbox STK prompt. The page must be usable without an ASAX ACCOUNT login, live on the owned custom domain, and clearly identify itself as a Tuma sandbox verification page.

## Goals

- Add `https://accounts.asax.co.ke/tuma-test.html` as a standalone checkout page.
- Present a fixed test product with a default price of KES 1 and allow the server-enforced sandbox range KES 1–99.
- Collect a Safaricom number and send a Tuma STK prompt.
- Show pending, success, cancellation, failure, receipt, and timeout states in real time.
- Match the ASAX ACCOUNT visual language: dark void, restrained glass surfaces, Inter typography, JetBrains Mono operational labels, mint success state, and `powered by ASAX CLOUD` footer.
- Keep Tuma credentials server-side in Apps Script Script Properties, never in source.
- Rotate the currently exposed Tuma API key before sandbox testing or go-live, then remove all key material from repository files.

## Non-goals

- No ASAX ACCOUNT or ASAX PAY login on the test page.
- No crediting of an ASAX wallet from the public test route.
- No change to normal ASAX PAY top-ups, transfers, tills, or cash-out.
- No production checkout. The test route is sandbox-only and must reject requests when the configured Tuma environment is not sandbox.

## Safety constraints

- The page calls the existing Apps Script gateway, never Tuma directly.
- Tuma configuration is read through a server-side helper backed by Script Properties; missing configuration fails closed.
- Add dedicated public test actions rather than exposing the authenticated wallet-crediting actions.
- Store test requests in a separate `TumaTestPayments` sheet with a random status token, checkout IDs, receipt, and failure details.
- Require the status request to present the returned status token and checkout ID.
- Enforce whole KES amounts from 1 through 99 on the server, regardless of client input.
- Apply a per-phone cooldown and refuse overlapping pending requests for the same phone.
- Do not credit a wallet when a test payment succeeds. Webhook handling must recognize test rows and only record their final state.
- Keep status polling sparse and reuse the existing Tuma token cache and status endpoint.

## Approaches

1. **Public standalone sandbox checkout (chosen):** a dedicated page plus dedicated test actions and sheet. This meets Tuma's no-login testing need without weakening the normal authenticated ASAX PAY route.
2. **Restricted checkout using ASAX PAY:** safer to implement but conflicts with the requested no-login support workflow.
3. **Publicly expose `tumaTopup`:** smallest code change but unsafe because that path is coupled to account identity and wallet crediting; rejected.

## Page design

The page uses a quiet ASAX ACCOUNT shell with one memorable element: a slim, luminous payment rail that moves from `ASAX CLOUD` to `TUMA` while a request is active. The rest stays disciplined and operational rather than looking like a generic marketing landing page.

```text
┌──────────────────────────────────────────────────────────────┐
│ ASAX  ACCOUNT                         TUMA SANDBOX · VERIFY  │
├───────────────────────────────┬──────────────────────────────┤
│ Tuma sandbox verification     │  ASAX Test Product           │
│ A live KES 1–99 payment test  │  KES 1                      │
│ for Tuma support review.      │  [amount 1–99]              │
│                               │  Safaricom number            │
│ ASAX CLOUD ───────── TUMA    │  [0712 345 678]              │
│                               │  [Send M-Pesa prompt]        │
│                               │  Sandbox · no account login │
├───────────────────────────────┴──────────────────────────────┤
│  powered by ASAX CLOUD                                      │
└──────────────────────────────────────────────────────────────┘
```

The form is left-aligned for scanning, with the product price and CTA visually dominant. On phones it becomes a single column. Focus states, reduced motion, disabled states, and readable error guidance are required.

## Implementation outline

- Add a server-side Tuma configuration helper backed by Script Properties; rotate/remove the currently exposed key before deployment.
- Add `TumaTestPayments` to `SCHEMA` and include it in `setupTumaSheets()`.
- Add public `tumaTestStart` and `tumaTestStatus` actions to `Finance.gs`.
- Implement a sandbox-only STK start path that writes a pending test row, calls Tuma through the existing server-side helpers, then updates the row with request IDs.
- Implement status lookup by checkout ID plus opaque status token, updating the test row without touching account balances.
- Extend the callback matcher to record test-row outcomes without crediting them.
- Add `tuma-test.html` with inline page styling and a small client script that calls the Finance gateway, polls with backoff, and renders the final receipt/status.
- Add a link from the page back to the ASAX ACCOUNT home and the ASAX CLOUD footer treatment, without requiring the main shell to load.

## Verification

- `node --check` for any new or edited JavaScript file.
- Confirm `tuma-test.html` has no secret, API key, or authenticated wallet token.
- Confirm no Tuma API key remains in repository files and Script Properties are configured before deployment.
- Confirm the server rejects amount 0, 100, decimals, missing phone, missing consent/status token, and production environment.
- Confirm a successful test payment records a receipt but does not change `Accounts` or `Transactions`.
- Confirm duplicate status calls and duplicate callbacks are idempotent.
- Review the full diff and test the page on desktop and mobile before committing.
