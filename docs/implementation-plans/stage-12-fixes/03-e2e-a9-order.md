# Step 03: battle e2e A9 is order-dependent

Index: [index.md](index.md). Source: requirement R3; stage 11 log, "Follow-ups outside this stage (found in step 10's browser runs)" in `docs/implementation-plans/long-campaign-stage-11/log.md` (about line 275).

## Objective
`e2e/battle.test.ts` test "labels Auto with its estimate, keeps it while a hero is selected, and works it out again after each action (A9)" passes in the whole file, in any order, and alone.

## Context
Per the stage 11 log it fails in the full file and passes alone, at stage 11's step 10 head and its parent alike: the assertion at the "playing" probe (`expect(playing.forecast).toBeNull()`, now about line 672, right after clicking a hex to move) sees a forecast that is not null. Note the file has a second test tagged (A9) at about line 481 ("goes on at the world map when a party falls..."); the failing one is the Auto-estimate test. Suspects to check, not conclusions: the forecast is computed in the background (`src/game/forecast.ts`, the Battle scene's forecast hook) and may already be finished and re-set between the click and `game.probe('Battle')` when the machine is fast or when an earlier test left a module-level cache warm (the forecast cache is possibly keyed by battle state and survives between games in one page process, or a worker/timer from an earlier test); state leaking through `useGames()` (each game has its own browser context, so look at module state in the dev server, not the page); the test's own race, where `probe` runs after `click`'s two frames, by which time a fast forecast can have landed. Read `e2e/CLAUDE.md` (wait on state, never on time; no sleeps), `e2e/driver.ts`, and the scene's `forecast` probe field and the code that nulls it (`src/scenes/BattleScene.ts`, `src/testHook.ts`).

## Scope
Find the real cause by running the file (`npm run test:browser -- e2e/battle.test.ts`, under `caffeinate -i`) and the test alone (`-t "labels Auto"`). Fix the cause: if the test races, make it wait for a state it can observe (for example hold the forecast back with a probe/test hook, or assert the label sequence by `waitFor` on a state that is true only while control is out) instead of a sleep; if production code leaks state between battles, fix that in the scene (a view change, no rules), with the smallest change and a note. Do not weaken the assertion to hide the order dependence, and do not mark the test skipped. Also run the file with the tests in another order if vitest supports `--sequence.shuffle`, to show independence.

## Verification
- Before: reproduce (full file fails, alone passes) and record the run ids. After: full `e2e/battle.test.ts` passes twice, once shuffled; the test alone passes.
- `npm test` passes. Guard: if only the e2e file and scene view code change, the refactor guard (`scripts/simulate.test.ts`, untouched) and the 50-campaign hash cannot move; no domain file is edited.
- Browser runs go under `caffeinate -i`; a hang with the lid closed is an environment failure (see step 04), retry it.

## Completion criteria
- [x] Cause stated; fix made; full battle e2e file green, shuffled run green
- [x] If a scene file changed, the other e2e files that touch it also pass; index updated

## Execution record

2026-11-29, engineer opus. Commit `64f3246`.

**Cause: the test's own race, not leaked state.** The move to (5, 4) costs 2 AP and plays with no pause after it (`playerAct`: `pause` 0 for a move), so at the test speed (10x) its animation is about 14 to 28 ms of game time and is over within the click's two frames: control is back before the probe, `startForecast` has begun a new estimate, and the assertion `forecast` null held only while that estimate was unfinished. A scratch test (not kept) that probed right after the click in six fresh games saw, every time, `playerControl: true`, `forecast: null`, label `Auto (…)`, after 6 frames from the click to the probe (runlog #375). So the "control is out" probe never saw control out; it raced the next estimate, which on a faster run (a warm page process later in the full file) lands by the probe: the stage 11 failures show a complete 40-of-40 estimate there (#105, #125). There is no module-level forecast cache (`src/game/forecast.ts` keeps none) and the scene drops its estimate in `create` and on shutdown, so nothing leaks between games.

**Fix (test and driver only, no scene or domain file).** `Game.setSpeed(speed = SPEED)` in `e2e/driver.ts` sets the hook's speed (and `open`/`reload` now use it). A9 sets the speed to 0 before the click, so every scene clock and tween stands still: the move's `delayedCall` cannot fire and control stays out, deterministically. The probe now also asserts `playerControl` false (a strengthening: red without the freeze, #377), then the speed is given back and the test goes on as before. One line in `e2e/CLAUDE.md` describes `setSpeed`.

**Runs.** Before: full file at 868352b passed (#367, 32 of 32): the race did not show on this run, as the stage 11 log's #105, #125, #127 show it can. Red: A9 alone with the `playerControl` assertion and no freeze failed, `expected true to be false` (#377). After: A9 alone passed (#379); full file passed (#380, 32 of 32); full file shuffled, `--sequence.shuffle --sequence.seed=7`, passed (#382, 32 of 32); `e2e/saves.test.ts` (exercises `reload` through the changed driver) passed (#388, 7 of 7); `npm test` passed (#387, 3079 tests; `scripts/simulate.test.ts` and `src/engine/policies.test.ts` untouched, no domain file edited). The machine was loaded (another worktree running browser tests): the full file took 4 to 6 minutes. No simulator run.

**For later steps.** Step 04 shares `e2e/driver.ts`: `setSpeed` is new beside `frames`. Other tests that set `window.__yomi!.speed` by hand (`world.test.ts` lines 236, 331, 685) were left as they are.

**Review round 1** (opus reviewer): clean, no blocking finding; reviewer gates #389, #391, #392, #394. Non-blocking point recorded: the full-file failure was never reproduced on this branch (#367 passed before the fix). The evidence for the cause is the scratch probe (#375), the red run (#377), and stage 11's failing runs (#105, #125).
