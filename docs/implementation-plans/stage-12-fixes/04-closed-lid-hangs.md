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

Decisions (R4):
- `npm run test:browser` is now `node scripts/testBrowser.ts` (pure decisions in `scripts/browserRun.ts`, unit-tested in `scripts/browserRun.test.ts`). On darwin with `caffeinate` it starts `caffeinate -i -w <wrapper pid>` for the run and kills it on exit; elsewhere plain. It runs `node node_modules/vitest/vitest.mjs run --config vitest.browser.config.ts <args>` directly (not via `npx`, so a kill reaches vitest), so `-- file` and `-t` pass through. The Makefile is unchanged (it calls `npm run test:browser`, which in the Linux container takes the plain branch).
- Optional watchdog `YOMI_BROWSER_RUN_MINUTES=n` (default off, so no CI-like run can flake on it): a 5 s interval compares `Date.now()` (wall clock, includes time asleep) with the start; past the limit it SIGTERMs vitest (SIGKILL after 15 s) and exits 1. Tested by running world.test.ts with 0.05 minutes: exit 1, no orphan vitest or Chromium. A first version used SIGKILL and left the vitest worker and Chromium running; SIGTERM lets vitest tear down.
- Timeouts: left alone. Vitest `testTimeout`/`hookTimeout` are already 60 s; Playwright's default action, navigation and `waitForFunction` timeouts are already 30 s, so `setDefaultTimeout` would add nothing. `teardownTimeout` default (10 s) kept: raising it would not make a hang fail sooner, lowering it risks flaking a slow close under load. Node timers use a monotonic clock that stops while asleep, and a frozen worker or lost CDP connection never answers, so timeouts cannot be relied on after wake; hence the wall-clock watchdog.
- Not testable here: the lid was not closed and the machine not slept. Checked instead: the wrapper through runlog with and without args (menu.test.ts, `-t` matching nothing), the watchdog kill path, the decision function per platform, and `caffeinate`'s documented `-i`/`-w` behaviour. `caffeinate -i` stops idle sleep only; lid close on battery still sleeps (docs say so).
- Step 03's note: `e2e/world.test.ts` three hand-set speeds now use `game.setSpeed(0.25 | 0.2)`.
- Docs: "Closed lid / sleep" in `docs/reference/e2e.md`; one line in `e2e/CLAUDE.md` (5.1 KB, under cap).

Review round 1 (opus, clean; gates #410/#411/#413/#414): four non-blocking findings, all fixed in c0e62b7 (gates #419 npm test, #420 menu e2e): the watchdog now clears itself on first firing; the docs say a stopped run's forks and Chromium may outlive it briefly; the hung-run advice no longer says `pkill -f vite` and shows how to find this run's own processes; the vitest path resolves from the script's location. Follow-up (not done): `manual:screenshots` (vitest.manual.config.ts) is left unwrapped and gets no keep-awake.
