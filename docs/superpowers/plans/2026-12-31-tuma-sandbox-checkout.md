# Tuma sandbox checkout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a professional no-login Tuma sandbox checkout at `https://accounts.asax.co.ke/tuma-test.html` that lets Tuma support trigger and verify KES 1–99 STK payments without crediting an ASAX wallet.

**Architecture:** Add a dedicated public, sandbox-only Apps Script action pair backed by a separate `TumaTestPayments` sheet. The page uses the existing server-side Tuma token/request/status helpers but never receives credentials or an ASAX session token; the page receives only an opaque status token and checkout ID. The existing authenticated ASAX PAY top-up route remains unchanged.

**Tech Stack:** Static HTML/CSS, browser JavaScript, Google Apps Script, Google Sheets, Tuma REST API, no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-31-tuma-sandbox-checkout-design.md`

## Global Constraints

- Public URL: `https://accounts.asax.co.ke/tuma-test.html` on the existing custom-domain GitHub Pages site.
- Sandbox amount range is whole KES `1` through `99`; the default product price is KES 1.
- The page requires no ASAX ACCOUNT login.
- Tuma credentials are read only from Apps Script Script Properties and are never placed in HTML, JavaScript, Sheets visible to the page, logs, or committed source.
- Rotate the currently exposed Tuma API key and remove all key material from repository files before sandbox testing or go-live; this requires a manual Tuma/Apps Script credential step.
- Test payments never update `Accounts`, `Transactions`, wallet balances, or normal ASAX PAY history.
- The public test route rejects requests when `CONFIG.TUMA.ENV` is not `sandbox`.
- Reuse the existing `tumaToken_` and `tumaPost_` helpers; do not call Tuma directly from the browser.
- Do not change normal `tumaTopup_`, `tumaTopupStatus_`, send, till, M-Pesa, cash-out, or Finance trading behavior.
- Match the existing ASAX ACCOUNT theme and include visible `powered by ASAX CLOUD` copy.

## Review Focus

- A browser submits amount `0`, `100`, a decimal, or a malformed phone: the server rejects it and Tuma is not called. Test in Task 1.
- A caller guesses or omits the status token: the server rejects status access and returns no payment details. Test in Task 1.
- A successful test callback or status update arrives twice: the row remains one final success and no wallet/account row is written. Test in Task 1.
- A second request for the same phone arrives during the cooldown or while one is pending: the server refuses it without sending another STK prompt. Test in Task 1.
- The environment is switched to production: the test action refuses to start and the page explains that sandbox verification is unavailable. Test in Task 1.

---

### Task 1: Add the isolated public Tuma sandbox backend

**Files:**
- Modify: `Finance.gs`
- Test: `Finance.gs` syntax check plus a focused Apps Script/editor test of the new actions

**Interfaces:**
- Consumes: a new Script-Properties-backed `tumaConfig_()` helper plus existing `CONFIG.TUMA` shape, `SCHEMA`, `ensureSheet_`, `tumaToken_`, `tumaPost_`, `tumaPhone_`, `addRow_`, `putRow_`, `tail_`, `fail_`, and `json_` helpers.
- Produces:
  - `tumaTestStart_(p)` for public action `tumaTestStart`, accepting `{ phone, amount, consent }` and returning `{ checkoutId, statusToken, ref, amount, message }`.
  - `tumaTestStatus_(p)` for public action `tumaTestStatus`, accepting `{ checkoutId, statusToken }` and returning `{ status, desc, receipt, ref, amount }`.
  - `TumaTestPayments` sheet with request IDs, opaque access hash, status, receipt, failure reason, checks, environment, and timestamps.

- [ ] **Step 1: Migrate Tuma configuration before exposing any public action**

Add `tumaConfig_()` that reads the Tuma base URL, business email, API key, environment, callback URL, and callback secret from Script Properties and throws a configuration error when required values are missing. Update Tuma helpers to use it. Before testing, manually rotate the currently exposed API key with Tuma, set the replacement in Apps Script Script Properties, remove key material from repository files, and verify with a repository search that no Tuma key remains.

- [ ] **Step 2: Add the failing validation checklist in the plan's test harness notes**

Record the exact cases to execute against the deployed Apps Script action: missing consent, invalid phone, amounts `0`, `1`, `99`, `100`, `1.5`, missing status token, wrong status token, production environment, duplicate pending phone, duplicate final status/callback, unknown fields, and a forged callback without the secret. The expected result for every rejection is `{ok:false}` with no new Tuma STK request.

- [ ] **Step 3: Add the `TumaTestPayments` schema and setup support**

In `Finance.gs`, add columns for `Id`, `Ref`, `Phone`, `Amount`, `Status`, `MerchantRequestId`, `CheckoutRequestId`, `Receipt`, `FailureReason`, `ResultCode`, `AccessHash`, `Env`, `Checks`, `LastCheckedAt`, `CreatedAt`, and `UpdatedAt`. Include the sheet in `setupTumaSheets()` so the existing standalone setup creates it without running heavy setup.

- [ ] **Step 4: Register the public actions**

Add `tumaTestStart` and `tumaTestStatus` to the public action map used by `route_`, not `PRIVATE`, so no ASAX token is required. Keep them out of any authenticated wallet action list and make their responses use the existing `{ok, error, message}` envelope.

- [ ] **Step 5: Implement `tumaTestStart_(p)` with server-side validation and throttling**

Normalize the phone with `tumaPhone_`. Require `consent === true`, require an integer amount from the Script-Properties-backed sandbox minimum through `99`, and require the configured environment to be exactly `sandbox`. Reject unknown fields, use a per-phone cache cooldown plus a scan of recent `PENDING` test rows to reject duplicate prompts, and enforce a small consecutive-cancel retry cap. Generate a random reference and random status token; store only a SHA-256 hash of the token. Write the pending test row before calling Tuma, send `description: 'ASAX Tuma Sandbox Test Item'`, attach the configured callback URL only when configured and non-placeholder, then update the row with Tuma request IDs. Return the checkout ID and the raw token only to the caller that started the request.

- [ ] **Step 6: Implement `tumaTestStatus_(p)` without wallet side effects**

Find the row by checkout ID, compare the stored access hash with the supplied status token, and reject mismatches without revealing whether an ID exists. Use `LastCheckedAt` plus a minimum 15-second provider-check interval and a small maximum check count before calling `/payment/status`; browser polling must read the cached row between provider checks. Map Tuma `completed` to `SUCCESS`, result code `1032` to `CANCELLED`, and other failures to `FAILED`. Return only status, description, receipt, reference, and amount. Never call `ensureAcct_`, `setBal_`, `addTx_`, or `bumpVer_` from this path.

- [ ] **Step 7: Extend callback matching for test rows**

Update `tumaCallback_` to require the configured callback secret/relay parameter and search both `TumaPayments` and `TumaTestPayments`. For a test row, verify the amount and confirm with Tuma status as currently required, then record the final result and receipt without crediting an account. Keep the existing wallet-credit branch unchanged for normal `TumaPayments` rows. Ensure repeated callbacks return an idempotent success response and that an unauthenticated or wrong-secret callback does not change any row.

- [ ] **Step 8: Run backend syntax and static safety checks**

Run `node --check Finance.gs` and search the new public-action code for `ensureAcct_`, `setBal_`, `addTx_`, and wallet credit calls. The only acceptable occurrences are in the existing normal-payment branch, never in `tumaTestStart_` or `tumaTestStatus_`. Confirm no Tuma key is added to new page code.

- [ ] **Step 9: Run the standalone sheet setup and deploy a new Apps Script version**

After the user rotates the exposed key and sets the replacement Script Properties, run `setupTumaSheets()` in the Apps Script editor and verify `TumaTestPayments` exists with the expected headers. Configure a public HTTPS callback relay and callback secret before webhook testing. Deploy a new version of the existing Finance web-app deployment so `FIN_API` remains unchanged. Exercise the validation checklist before sending a real sandbox prompt.

### Task 2: Build the ASAX-themed public checkout page

**Files:**
- Create: `tuma-test.html`
- Create: `tuma-test.js`

**Interfaces:**
- Consumes: `tumaTestStart` and `tumaTestStatus` from Task 1 at the existing `FIN_API` URL.
- Produces: a mobile-responsive page at `/tuma-test.html` with a fixed KES 1 product, KES 1–99 amount control, Safaricom phone input, explicit sandbox/support copy, status timeline, receipt display, retry/reset flow, and `powered by ASAX CLOUD` footer.

- [ ] **Step 1: Write the page shell and semantic form**

Create `tuma-test.html` with a title and metadata for “Tuma sandbox checkout,” an ASAX ACCOUNT wordmark shell, a support-review notice, a product card labeled `ASAX Test Product`, an amount input with `min="1" max="99" step="1" value="1"`, a Safaricom phone input, a consent checkbox, a `Send M-Pesa prompt` button, a live status region, and the ASAX CLOUD footer. Do not include any token, API key, account credential, or wallet token.

- [ ] **Step 2: Implement the visual system in inline CSS**

Use the existing ASAX palette (`#0c0d10`, `#14161b`, `#191b21`, `#eceef2`, `#6c7280`, `#9be6b4`) with one restrained cyan signal accent for the Tuma rail. Use Inter and JetBrains Mono from the existing Google Fonts pattern. Build a two-column desktop composition with the verification copy and an elevated checkout card; stack to one column below 760px. Add visible keyboard focus, disabled states, readable error contrast, `prefers-reduced-motion` support, and one controlled payment-rail animation rather than generic animated cards.

- [ ] **Step 3: Implement `tuma-test.js` network and form behavior**

Define `FIN_API`, a small `post(action, data)` wrapper using the existing `text/plain` JSON request pattern, input normalization, amount/phone validation, loading state, and status rendering. On submit, call `tumaTestStart` with `{phone, amount, consent:true}`, save the returned checkout ID and status token only in memory, then poll `tumaTestStatus` with backoff (3 seconds initially, then 6–10 seconds) and a bounded attempt count. Render `SUCCESS`, `CANCELLED`, `FAILED`, and timeout states with the receipt when present. Never persist the status token to localStorage and never call Tuma directly.

- [ ] **Step 4: Verify frontend syntax and static safety**

Run `node --check tuma-test.js`. Search `tuma-test.html` and `tuma-test.js` for `tuma_`, `api_key`, `Authorization`, `asax_account_token`, and `ensureAcct`; none should appear. Verify the page contains the exact custom-domain path and `powered by ASAX CLOUD` copy.

- [ ] **Step 5: Exercise the page against the deployed sandbox backend**

Open `https://accounts.asax.co.ke/tuma-test.html`, confirm the page loads on desktop and mobile widths, submit KES 1 to an authorized test Safaricom number, approve the STK prompt, and confirm that the page shows a success status and receipt. Confirm the corresponding `TumaTestPayments` row changes state while the test account balance and transaction history remain unchanged.

### Task 3: Final verification and handoff checklist

**Files:**
- Modify: `docs/superpowers/specs/2026-12-31-tuma-sandbox-checkout-design.md` only if implementation decisions changed
- Test: full working-tree diff, syntax checks, deployed-page smoke test

**Interfaces:**
- Consumes: the page and backend behavior from Tasks 1–2.
- Produces: a Tuma support handoff containing the exact URL, KES 1 default test item, supported KES 1–99 sandbox range, business description placeholder, physical-location placeholder, and the exact test steps support should follow.

- [ ] **Step 1: Run all syntax checks**

Run `node --check Finance.gs` and `node --check tuma-test.js`. Expected: no output and exit code 0.

- [ ] **Step 2: Review the full diff**

Run `git diff -- Finance.gs tuma-test.html tuma-test.js docs/superpowers/specs/2026-12-31-tuma-sandbox-checkout-design.md docs/superpowers/plans/2026-12-31-tuma-sandbox-checkout.md` and verify that no credentials, unrelated payment changes, or wallet-credit side effects were introduced.

- [ ] **Step 3: Perform the end-to-end sandbox smoke test**

Verify page load, KES 1 start, STK prompt, success receipt, cancellation, wrong-token rejection, duplicate-request cooldown, and no wallet mutation. Record failures exactly rather than claiming success if Apps Script deployment or callback setup is incomplete.

- [ ] **Step 4: Prepare the support handoff**

Provide the page URL, navigation-free test instructions, default KES 1 product, allowed KES 1–99 range, “ASAX PAY / software payments and wallet services” business-description wording for the user to confirm, and a placeholder for the physical business address. Do not send the email to Tuma automatically.

- [ ] **Step 5: Commit only after verification**

Review `git status`, stage only the intended files, and create one commit ending with `Co-Authored-By: Claude Code <noreply@anthropic.com>`. Do not commit credential-bearing source or the existing untracked `TUMA_STK_SPEC.md` unless its secrets have first been removed and the user explicitly wants it included.
