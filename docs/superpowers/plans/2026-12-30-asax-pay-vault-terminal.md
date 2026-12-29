# ASAX Pay Vault Terminal Loading Screen — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat ASAX Pay sync/loading screen (`fsCard()`) with a premium "Vault Terminal": a gunmetal surface with a CSS 3D vault door that swings open per sync step, a single sweep gloss highlight on entry, terminal monospace data panels, the existing spark-catching game retained, and a done state that hands off to the wallet.

**Architecture:** `index.html` gains `.pay-sync` (gunmetal surface matching `.pay-metal`), `.pay-sync::after` (single sweep entry highlight), `.vault-scene` (perspective 3D container), `.vault-door` (rotates via `--door-rot` CSS var, transform-origin left center), `.door-face` / `.door-thickness` (3D edge), `.door-pin` (tumbler that lifts on done), `.done` / `.step-n` states, plus light-theme and `prefers-reduced-motion` overrides. `asax-pay.js` `fsCard()` emits the vault markup (keeping `id="fsync"`, `data-k="paysync"`, `data-keep="1"`); `fsPaint()` sets `--door-rot` per step and toggles step/done classes. All existing data and behavior preserved.

**Tech Stack:** vanilla JS, CSS 3D transforms, existing CDN fonts (Inter, JetBrains Mono). No new libraries.

**Spec:** `memory/asax-pay-loading-redesign.md` (approved "Vault Terminal" design)

## Global Constraints

- Single HTML/JS repo: only `index.html` and `asax-pay.js` change.
- No new dependencies or libraries.
- Mobile-safe: relative vw/% sizing, no fixed-width breakage.
- `prefers-reduced-motion` disables all animations/transitions (step progression still works).
- Retain all existing data & behavior: 4 steps (`FS_STEPS`/`FS_HEAD`), progress % (`--p`), elapsed time (`fs-time`), hex channel string (`fs-hex`), spark catch (`fs-spark` → `fsCatch`), score (`fs-score`), tips (`fs-tip`), done→wallet handoff (`id="fsync"`, `data-keep="1"`, `classList.toggle('done')`).
- `node --check asax-pay.js` must be clean.
- One commit, push to `origin/main`, end commit message with `Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>`.

## Review Focus

(failure modes the spec implies that no automated test will catch — each is pinned to a task below)

1. **Door angle vs step mapping** — `fsPaint` must set `--door-rot` angles `[0, 22, 55, 110]` matching `FS.n` 0→3 so the door visually opens as steps complete. → pinned in Task 3.
2. **Spark buttons stay catchable** — `.fs-spark` buttons must keep `onpointerdown="fsCatch(this,event)"`/`onclick="fsCatch(this)"` so the spark game still scores. → pinned in Task 2.
3. **Done→wallet handoff intact** — `#fsync` must keep `data-k="paysync"`, `data-keep="1"`, and `el.classList.toggle('done',done)` so repaint hands off to the wallet. → pinned in Task 2/3.
4. **Hex + time still update** — `fsPaint` `set()` calls for `.fs-hex` and `.fs-time` must be preserved exactly. → pinned in Task 3.
5. **Reduced motion doesn't freeze logic** — animations off but step classes/angles still applied so steps still advance. → pinned in Task 1 CSS + Task 3.

## Tasks

### Task 1: CSS — vault surface, 3D door, sweep gloss (`index.html`)

**Files:** Modify: `index.html` (inside the existing `<style>` block, after `.pay-metal`).

**Interfaces:**
- Consumes: nothing (standalone CSS).
- Produces: classes `.pay-sync`, `.pay-sync::after`, `.vault-scene`, `.vault-door`, `.door-face`, `.door-thickness`, `.door-pin`, `.door-pin.lifted`, `.pay-sync.done`, terminal data text styles, `[data-theme=light]` variants, `prefers-reduced-motion` overrides — all consumed by Task 2 markup.

- [ ] **Step 1: Write the CSS**

```css
/* ASAX PAY vault terminal — gunmetal sync screen with 3D door */
.pay-sync{
  position:relative;overflow:hidden;
  background:
    radial-gradient(60% 50% at 50% 0,rgba(255,255,255,.09),transparent 55%),
    linear-gradient(160deg,#0f172a 0%,#1c2a4a 42%,#0a0c14 100%);
  border:1px solid rgba(255,255,255,.14);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 24px rgba(255,255,255,.03),
    0 1px 0 rgba(255,255,255,.06) inset,0 30px 60px -20px rgba(0,0,0,.75);
}
.pay-sync::after{
  content:"";position:absolute;inset:-10% -10%;
  background:linear-gradient(120deg,transparent 40%,rgba(255,255,255,.17) 50%,transparent 60%) -120% 0/40% 100% no-repeat;
  opacity:0;transition:opacity .6s var(--ease);pointer-events:none;
}
.pay-sync.syncing::after{opacity:1}
.vault-scene{
  position:relative;width:min(250px,68vw);height:min(250px,68vw);margin:16px auto 0;
  perspective:900px;transform-style:preserve-3d;display:flex;flex-direction:column;align-items:center;
}
.vault-door{
  position:relative;width:100%;height:100%;
  transform-origin:left center;transform-style:preserve-3d;
  transform:rotateY(var(--door-rot,0deg));
  transition:transform .7s cubic-bezier(.2,1,.3,1);
}
.door-face{
  position:absolute;inset:0;border-radius:20px;
  background:linear-gradient(160deg,#0f172a 0%,#1c2a4a 45%,#0a0c14 100%);
  border:1px solid rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.25);
}
.door-thickness{
  position:absolute;right:0;top:0;width:26px;height:100%;border-radius:0 20px 20px 0;
  background:linear-gradient(90deg,#080b10,#101824);border:1px solid rgba(255,255,255,.1);
  border-right:0;border-top:0;border-bottom:0;
  transform:rotateY(90deg) translateZ(-13px);transform-origin:right center;
  backface-visibility:visible;
}
.door-pin{
  position:absolute;left:50%;top:30%;transform:translate(-50%,0);
  width:14px;height:14px;border-radius:50%;background:#fff;border:1px solid rgba(255,255,255,.4);
  box-shadow:0 0 14px rgba(255,255,255,.6);transition:transform .4s var(--ease);
}
.door-pin.lifted{transform:translate(-50%,-28px)}
.pay-sync.done{ border-color:rgba(155,230,180,.45);box-shadow:0 0 0 1px rgba(155,230,180,.35),0 0 34px -12px rgba(155,230,180,.3)}
.pay-sync.done .door-pin{background:var(--ok);box-shadow:0 0 18px var(--ok)}
.pay-sync.syncing{animation:paySyncIn .55s var(--ease) both}
@keyframes paySyncIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
/* terminal data around the vault */
.pay-sync .fs-data{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:10px}
.pay-sync .fs-ch{font-family:var(--mono);font-size:11px;letter-spacing:.08em;color:var(--text-3)}
.pay-sync .fs-pct{font:700 28px var(--mono);letter-spacing:-.02em;color:#fff}
.pay-sync .fs-time{font-family:var(--mono);font-size:12px;color:var(--text-2)}
/* light theme */
[data-theme=light] .pay-sync{
  background:linear-gradient(160deg,#f0f3f7 0%,#dbe3ec 42%,#e8ebf0 100%);
  border-color:rgba(15,20,35,.22);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 18px 46px -16px rgba(0,0,0,.14);
}
[data-theme=light] .door-face{background:linear-gradient(160deg,#eef1f6 0%,#dbe3ec 45%,#e2e6ee 100%);border-color:rgba(15,20,35,.25)}
[data-theme=light] .door-thickness{background:linear-gradient(90deg,#c9d2dd,#b9c3cd);border-color:rgba(15,20,35,.18)}
[data-theme=light] .door-pin{background:#14161b;border-color:rgba(15,20,35,.35)}
/* reduced motion */
@media(prefers-reduced-motion:reduce){
  .pay-sync::after,.pay-sync.syncing,.vault-door,.door-pin{animation:none!important;transition:none!important}
}
```

- [ ] **Step 2: Verify CSS classes are well-formed** — no tool for CSS lint; confirm braces match and class names align with Task 2 markup.

### Task 2: JS markup — vault in `fsCard()` (`asax-pay.js`)

**Files:** Modify: `asax-pay.js` (`fsCard()`, ~lines 61-70).

**Interfaces:**
- Consumes: CSS classes from Task 1 (`.pay-sync`, `.vault-scene`, `.vault-door`, `.door-face`, `.door-thickness`, `.door-pin`, `.fs-spark`, existing `PL` icon constant).
- Produces: the `#fsync` markup string (unchanged shape: `id="fsync"`, `data-k="paysync"`, `data-keep="1"`, `style="--p:4"`) queried by `fsPaint`.

- [ ] **Step 1: Rewrite fsCard() markup**
  - Keep `id="fsync" data-k="paysync" data-keep="1" style="--p:4"` and class `card wal fsync pay-sync syncing`.
  - Keep `fs-top` (ASAX PAY · SYNC + `fs-time`), `fs-pct`, `fs-hex`, `fs-link`, `fs-steps`, `fs-tip`, `fs-score`.
  - Replace `fs-stage` SVG ring with `.vault-scene > .vault-door` (inline `style="--door-rot:0deg"`) containing `.door-face` (`PL` icon) + `.door-thickness` + `.door-pin`.
  - Keep the 4 orbiting `.fs-spark` buttons with `onpointerdown="fsCatch(this,event)" onclick="fsCatch(this)"`.
  - Wrap `%`, time, hex in `.fs-data` / `.fs-pct` / `.fs-ch` / `.fs-time` terminal classes.

- [ ] **Step 2: Run `node --check asax-pay.js`** — Expected: clean (no output). If error, fix and re-run.

### Task 3: JS animation — door rotation + step states in `fsPaint()` (`asax-pay.js`)

**Files:** Modify: `asax-pay.js` (`fsPaint()`, ~lines 51-59).

**Interfaces:**
- Consumes: `#fsync` markup from Task 2 (`--door-rot` on `.vault-door`, `.door-pin`, `.fs-steps div` items).
- Produces: none (mutates DOM); `FS.n`/`FS.p`/`FS.t0`/`FS.score` unchanged; done→wallet handoff unchanged.

- [ ] **Step 1: Add door rotation + step/pin state to fsPaint()**
  - After `el.style.setProperty('--p', ...)`, add: `el.style.setProperty('--door-rot', [0,22,55,110][FS.n]+'deg')`.
  - Add pin lift on done: `el.querySelector('.door-pin')?.classList.toggle('lifted', done)`.
  - Keep existing `el.classList.toggle('done', done)` and the `.fs-steps div` done/on loop untouched.
  - Preserve all `set()` calls (`.fs-pct`, `.fs-title`, `.fs-time`, `.fs-hex`, `.fs-tip`, `.fs-score`).

- [ ] **Step 2: Run `node --check asax-pay.js`** — Expected: clean. If error, fix and re-run.

- [ ] **Step 3: Manual trace** — Confirm mentally: `FS.n` 0→door `0deg`, 1→`22deg`, 2→`55deg`, 3→`110deg`; done → `.door-pin.lifted` + `.done` border/glow.

### Task 4: Verify, commit, push

**Files:** Modify: none (verification only).

- [ ] **Step 1: `node --check asax-pay.js`** — clean.
- [ ] **Step 2: `git diff` review** — confirm only additive CSS + markup + door rotation, no logic removed.
- [ ] **Step 3: Commit & push**
  ```bash
  git add index.html asax-pay.js
  git commit -m "Rebuild ASAX Pay sync screen as a 3D vault terminal

  Replaces the flat fsCard loader with a Vault Terminal: gunmetal surface
  matching the pay-metal wallet card, a CSS 3D vault door that swings open
  per sync step, a single sweep gloss highlight on entry, terminal
  monospace data (progress, elapsed time, hex channel), and the spark
  catch game retained. Done state lifts the vault pin and hands off to
  the wallet. Light-theme and prefers-reduced-motion variants included.

  Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>"
  git push origin main
  ```

## Self-Review (spec coverage)

- 4 sync steps retained ✓ (`fs-steps`, `FS_STEPS`/`FS_HEAD` untouched)
- Progress % ✓ (`--p`, `.fs-pct`)
- Elapsed time ✓ (`.fs-time`)
- Hex channel ✓ (`.fs-hex`)
- Spark catch game ✓ (`.fs-spark` → `fsCatch`)
- Score ✓ (`.fs-score`)
- Tips ✓ (`.fs-tip`)
- Done → wallet ✓ (`id="fsync"`, `data-keep="1"`, `.done` toggle)
- 3D vault door ✓ (`.vault-door` `rotateY(var(--door-rot))`)
- Gunmetal surface ✓ (`.pay-sync`, matches `.pay-metal`)
- Sweep gloss on entry ✓ (`.pay-sync.syncing::after`, one animation)
- Terminal typography ✓ (JetBrains Mono data panels, sentence case)
- Mobile-safe ✓ (`min(250px, 68vw)`)
- Reduced motion ✓ (transitions/animations off, logic intact)
- Single repo, no new libs ✓

**Proportion check:** 4 tasks for a 2-file UI change — each task ends in a testable deliverable (CSS classes, node --check clean, manual trace, committed push). No step carries more than one decision.

## Execution

Which execution approach would you prefer?

- **Native** — I implement every task myself in this session, then one final review. Cheapest/fastest; tasks are tightly coupled through shared CSS classes (Task 1 classes must match Task 2 markup exactly), so doing it in one context is cleaner. Recommended here.
- **Subagent-driven** — A fresh subagent per task with a reviewer between each. Most thorough but costly for a small, tightly-coupled UI change.

Does the plan capture what you want, and which approach should we use?
