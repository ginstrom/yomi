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
- [ ] Cause stated; fix made; full battle e2e file green, shuffled run green
- [ ] If a scene file changed, the other e2e files that touch it also pass; index updated

## Execution record
