# Step 04: a closed laptop lid hangs browser runs

Index: [index.md](index.md). Source: requirement R4 (stage 11 follow-up; stage 12 step 09 worked around it with `caffeinate -i`).

## Objective
Do what the repository can do so that `npm run test:browser` and the e2e runs fail rather than hang when the machine sleeps, and prevent the sleep where it is cheap; document whatever remains in `docs/reference/e2e.md`.

## Context
`vitest.browser.config.ts` sets `testTimeout`/`hookTimeout` 60 000 ms but has no `teardownTimeout`, and `e2e/globalSetup.ts` starts a Vite dev server for the run. When macOS sleeps (lid closed), Chromium, the dev server and the vitest worker freeze; on wake the in-page timers and Playwright's CDP connection can be left stuck, so a run hangs with no timeout firing (the wall clock jumped, but a frozen process counts no time). `scripts/*.ts` run on Node's native TypeScript; the `Makefile` runs the suite in podman (which does not help on macOS if the VM sleeps). Stage 12's step 09 used `caffeinate -i` around a server it started; `yomi-measure` waits with `caffeinate -w`.

## Scope
Inspect and decide, record the reasoning in the execution record:
1. A `test:browser` wrapper that keeps the machine awake while it runs on macOS only: for example an npm script or small `scripts/` helper that runs `caffeinate -i -w <pid>` (or `caffeinate -i <command>`) when `process.platform === 'darwin'` and `caffeinate` exists, and plain otherwise. Keep `npm run test:browser` the entry point (it is named in CLAUDE.md and docs); `-- -t "..."` and file arguments must still pass through. Note `caffeinate -i` prevents idle sleep, not the lid-close sleep on battery; say so honestly in the docs (a lid close on a laptop on power with `-s`, or clamshell mode, is the machine's setting; `-s` only works on AC power).
2. Timeouts that fail rather than hang: check whether vitest's `testTimeout` fires after a sleep (it uses wall-clock timers, so after wake it should fire; the real hang is usually Playwright's connection or the Vite server); consider `teardownTimeout`, Playwright's default action/navigation timeouts in `e2e/driver.ts` (`page.setDefaultTimeout`), and a run-level timeout (`--bail` is not one). Add only what is cheap and safe; do not shorten timeouts so far that slow CI-like runs flake. You cannot sleep the laptop in this step: say that the effect was not tested by closing the lid, and describe what you did check.
3. Document in `docs/reference/e2e.md` (a short "Closed lid / sleep" section: the symptom, the wrapper, `caffeinate -i` for a hand-started server or Chromium, keep the lid open or the power on for long runs, what to do on a hung run: kill the Vite and Chromium processes and rerun) and add one line to `e2e/CLAUDE.md` pointing there. Respect the 8 KB cap on directory CLAUDE.md files (`scripts/claudeMd.test.ts`).

No game code, no domain code.

## Verification
- `npm run test:browser -- e2e/menu.test.ts` still runs and passes through the wrapper, with and without extra args; on a non-macOS platform branch (unit-test the helper's decision function if it has one, with the platform passed in).
- `npm test` passes (includes `scripts/claudeMd.test.ts`). Guard: no outcome code touched; refactor guard and 50-campaign hash cannot move.

Note from step 03 (optional, while this step is in these files): step 03 added `Game.setSpeed(speed = SPEED)` to `e2e/driver.ts`, and `e2e/world.test.ts` lines 236, 331 and 685 still set `window.__yomi!.speed` by hand and could use it.

## Completion criteria
- [ ] Wrapper and/or timeouts in place, or the record says why nothing in the repo can help and the workaround is documented
- [ ] `docs/reference/e2e.md` documents the symptom and workaround; index updated

## Execution record
