# CLAUDE.md — ASAX ACCOUNT working practices

This file locks in how I (Claude Code) work on this repo so we don't burn tokens and time on back-and-forth fixes.

## 1. Plan before executing

Never touch code on the first pass. For any bug or feature:

1. Read the relevant files and trace the root cause.
2. Write down: what's broken, why, and the exact files/lines to change.
3. Present the plan to you before making edits.
4. Only edit after you sign off.

If a task has multiple parts (e.g. "fix chips AND remove dock"), list them all up front so they go into one commit/push, not multiple round-trips.

## 2. Verify before declaring done

After every change:

- Run `node --check <file>` on any edited `.js` file.
- Review the full `git diff` before committing.
- Confirm the behavior end-to-end (open the page, click the chip, launch the app, etc.).
- Only then say "done" and ask to commit/push.

If I say something is fixed and it's not, tell me immediately — don't wait. The longer it goes, the more context gets lost.

## 3. Bundle related changes

One issue = one commit. Multiple related issues = one commit with a clear message. Don't split a single task across multiple commits/pushes unless there's a good reason.

## 4. Git push permissions

`git push` has been blocked by auto-mode in the past. To avoid stalls, add a Bash permission rule for `git push origin main` in `.claude/settings.json` (or use the `fewer-permission-prompts` skill). If push is blocked, retry once — it can be transient.

## 5. Commit/PR attribution

End commit messages with:

```
Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
```

End PR descriptions with:

```
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## Files in this repo

- `index.html` — main shell, router, app pickers (`axPick`), app registry (`APPS`), `axList`, `axKind`, `appIc`, `appClr`, `appBadge`
- `asax-apps.js` — Apps launcher IIFE (`RV.apps`), `axFilter`, `axView`, `body()`, category chips
- `asax-icons.js` — SVG icon system (`AXI`, `AXV`)
- `icons/` — PNG/SVG assets

## Repo conventions

- Branch: `main` (default). Branch first if working on something experimental.
- Commit locally, then push to `origin/main`.
- Remote: `https://github.com/eugeneasande/asax-account.git`
