# Step 09: Who is at risk

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.5, §4.7, §8 Q5, A5 · [Log](log.md)

**Difficulty: sonnet / opus.** **Player-facing.** The engineer (`model: "sonnet"`) adds a count to the estimate, words to its hint, and the names from two scenes, all fixed below. It then runs the browser tests. The reviewer (model unset) checks:
- that no sample's play changed (the estimate fixture's tallies and digests are unchanged);
- the hint's words against the contract, including the edge cases;
- the hover's fit on the world map and in battle at the least window size;
- the manual.

**Expected time:** 2 to 3 h. There is no simulation; the browser tests take about 15 to 30 min.

## Objective

The auto-resolve estimate's hover names the heroes most at risk and the heroes lost on average. The button's label is unchanged.

## Requirements and context

- **S16-R6:** `Forecast` gains `fallen: number[]`, the trials in which each player unit (in setup order) ended at 0 hit points. `forecastHint` adds, after the death figure, two things:
  - the heroes whose figure rounds to 5% or more, highest first, at most three ("Aldric about 25%, Garrick about 15%");
  - the heroes lost on average to one decimal ("0.4 heroes lost on average").
  `forecastLabel` is unchanged.
- **S16-A6:**
  - a forecast of 40 trials in which hero 1 falls in 10 and hero 2 in 6 has `fallen` `[10, 6, 0]`, and a hint naming "Aldric about 25%, Brenna about 15%; 0.4 heroes lost on average";
  - with no fall the hint is as today;
  - the estimate fixture's samples and hashes are unchanged; only the field is added.
- **The user's answer to Q5 (2026-12-04):** yes; the hover names the heroes at risk and the heroes lost on average.
- **Why (design §4.7):** the label already carries the chance a hero dies. What the player lacks is who and how many: nine in ten of the dead are front-liners, and 0.28 to 0.87 heroes fall a won battle by encounter.
- **Design A5:** a hero Revive raised in a trial does not count, as `heroLost` does today. Count units at hp 0 or less when the sample ends.
- **Index decision 7:** an average below 0.05 reads "under 0.1 heroes lost on average". A hero is named when it fell in at least one trial (`forecastFigure` gives any share above 0 at least 5%).
- **Index decision 8:** the estimate fixture gains `fallen` on every entry's `forecast`; its `samples`, `wins`, `heroLost`, `stalled` and `logs` do not change.
- **No save or log change:** `Forecast` is never saved, and no event changes.
- **This step depends only on step 01.** It touches no balance figure, so it may run earlier, or beside a measuring step with the orchestrator's go-ahead (index decision 13).

### Contract produced: F1 (copied unchanged from the index)

In `src/game/forecast.ts`:

```ts
export interface Forecast {
  samples: number
  wins: number
  heroLost: number
  stalled: number
  /** For each player-side unit, in the start's order (its setup's or snapshot's units with side 'player'), the samples that ended with it at hp <= 0. */
  fallen: number[]
}
export function forecastHint(forecast: Forecast | null, names: readonly string[] = []): string
```

- **Counting.**
  - `Forecaster`'s constructor sizes `fallen` from the start's player units, all at 0.
  - `record` adds 1 for each player unit at hp 0 or less when a sample ends.
  - `step` returns a copy (`fallen: [...]`).
  - `heroLost`, `wins`, `stalled` and every sample's play are unchanged.
- **`forecastLabel`** is unchanged.
- **`forecastHint` with `heroLost === 0`** is unchanged, word for word.
- **`forecastHint` otherwise** puts `: <named>; <average> heroes lost on average` directly after `a hero dies in <about(heroLost)>`, before the drag part and `. Your own play may do better.`
  - `<named>`: at most three heroes with `fallen[i] > 0`, the most falls first (ties in setup order), each as `<name> <about(fallen[i])>`, joined by `, `.
  - The name is `names[i]`, or `Hero <i + 1>` when there is none. `about` is the hint's existing wording ("about 25%", "over 95%").
  - `<average>`: the summed `fallen` over `samples`, `toFixed(1)`, or `under 0.1` when below 0.05.
- **Example (S16-A6):** `{ samples: 40, wins: 36, heroLost: 10, stalled: 0, fallen: [10, 6, 0] }` with names `['Aldric', 'Brenna', 'Corin']` gives
  `Estimate from 40 trial battles with the AI playing your side: it wins about 90% of them, and a hero dies in about 25%: Aldric about 25%, Brenna about 15%; 0.4 heroes lost on average. Your own play may do better.`
- **Callers:**
  - `WorldScene` passes the names of the party the estimate is for (`worldForecastStart`'s party), in member order;
  - `BattleScene` passes the names of the engine state's player-side units, in their order.
- **The manual:** §5 "Auto-resolve", "The estimate" paragraph: the hover names the heroes most at risk and the heroes lost on average.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **09** | unedited, green | identical | fixture gains `fallen` only |

The simulator never makes an estimate, so the guard and the hash cannot move. The estimate fixture's entries each gain the `fallen` the code records. Any change to `samples`, `wins`, `heroLost`, `stalled` or `logs` means play changed: find why and fix it.

## Dependencies and prerequisites

- Step 01 done. If steps 02 or 08 have run, the fixture already holds their re-recorded entries; add `fallen` to the entries as they stand.
- Read `e2e/CLAUDE.md` and `src/scenes/CLAUDE.md` ("Probes") before the browser work.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-09-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before the commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. The estimate draws only from its own seeds; nothing here adds a draw.
- Commit as `Stage 16 step 09: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md`.

**Inspected paths (at `c8c84e3`):**
- `src/game/forecast.ts`:
  - `Forecast` (about line 28);
  - `Forecaster` (constructor, `step`, `record` about line 140);
  - `forecastHint` (about line 190; `about`, `drag`).
- `src/game/forecast.test.ts`:
  - "words" (about line 309), where `f(wins, heroLost, stalled)` builds forecasts and will need `fallen`;
  - "an honest count" (about line 187: samples rebuilt and counted by hand; extend it to count `fallen`);
  - "counts a hero already fallen … in every sample" (about line 213);
  - the estimate fixture (about line 383).
- `src/scenes/WorldScene.ts`: `layoutForecastTip` (about line 1305) calls `forecastHint(this.forecastResult)`. The tip box is `FORECAST_TIP_W` wide and grows with the text. The probe has `forecastTipText`. The party is `this.expedition()`.
- `src/scenes/BattleScene.ts`: about line 1415 calls `forecastHint(this.shownForecast)` into `hintText`, which wraps to the window's width less 40. The probe has `hint`, `hintBounds` and `forecast`.
- `e2e/world.test.ts` (about line 431): a regex on `forecastTipText` that should still match.
- `e2e/battle.test.ts` (about line 656): `expect(hovered.hint).toBe(forecastHint(ready.forecast))`. It must now pass the player units' names (from the probe's state), as the scene does.
- `e2e/debug.test.ts`:
  - about line 111, `fight source_guardians 5` with `heroLost > 0`;
  - about line 124, the world label's width test, with a deadly forecast.
- `docs/manual/README.md`:
  - §5 "Auto-resolve", "The estimate" (about line 320);
  - §3's Auto-resolve bullet (about line 198), which says what the button carries.

**Changes:**
1. `Forecast.fallen`, sized in the constructor from the start (`'setup' in start ? start.setup.units : start.snapshot.units`, those with side `'player'`), counted in `record`, copied in `step`.
2. `forecastHint(forecast, names = [])` as the contract.
3. The callers in `WorldScene` and `BattleScene`.
4. Tests in `src/game/forecast.test.ts`:
   - S16-A6's example verbatim;
   - no fall gives today's strings;
   - the order and the cap of three (four heroes falling);
   - a tie kept in setup order;
   - `over 95%` for a hero lost in every trial;
   - the `under 0.1` average (one fall in 40);
   - a missing name gives `Hero 3`;
   - the drag part after the average;
   - "an honest count" extended to `fallen`;
   - `fallen` in every fixture entry, with every digest and tally unchanged.
5. e2e:
   - `e2e/debug.test.ts`: on a deadly world forecast, hover Auto-resolve and check `forecastTipText` contains a hero's name and `heroes lost on average`; in battle, the hint likewise;
   - `e2e/battle.test.ts` line 656 passes the names;
   - check the world tip box and the battle hint stay inside the window and clear of their neighbours at the least window size (the probes give the rects).
6. The manual's two places.

**Screenshots:** `world-confront` shows the Auto-resolve button but not its hover. Retake a shot only if one shows the hover text, and say what you found.

**Exclusions:** no change to the label, the samples, the seeds or `FORECAST_SAMPLES`. No simulator change.

## Verification

- `npx vitest run src/game/forecast.test.ts` passes; the fixture's digests and tallies are unchanged (`git diff` on the fixture shows only `fallen` added).
- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser` passes for `e2e/world.test.ts`, `e2e/battle.test.ts` and `e2e/debug.test.ts` (about 15 to 30 min), through `runlog`.
- The 50-campaign hash is not run: the simulator does not call the estimate. Say so in the record.

## Completion criteria

- [ ] F1 is in, as the index states, with the tests above.
- [ ] The scenes pass the names; the hover fits at the least size.
- [ ] The manual's two places are written.
- [ ] Browser tests pass.
- [ ] Commit `Stage 16 step 09: who is at risk`. The index's row 09 shows `done` with the commit.

## Execution record

### Execution record (engineer)

- `Forecast.fallen`, `forecastHint(forecast, names)` as F1; callers pass `expedition().members` names (world) and the player units' names (battle). A hint with `heroLost > 0` but no `fallen` count (the old `f(wins, heroLost)` test helper) reads as before.
- Tests: S16-A6's example verbatim; no fall; order and cap of three; tie in setup order; `over 95%`; `under 0.1`; `Hero 3`; average before drag; "an honest count" compares `fallen` with a by-hand count. The fixture entries gained `fallen` only: every tally and `logs` digest is unchanged (all 18 entries passed with the old digests).
- e2e: `e2e/battle.test.ts` passes names; two new tests in `e2e/debug.test.ts` (deadly battle hint and world tooltip at 840x560).
- Found by the browser run: at 840 wide a three-name hint wraps to three lines and ended at 74 px, past the header's 64. `BattleScene.setHint` now lifts the hint, and the round text with it, so the hint ends at `HEADER_BOTTOM` (commit `3714056`).
- Manual: §5 "The estimate" and §3's Auto-resolve bullet. No screenshot shows the hover, so none retaken.
- Runs: `npm test` #970 (3226 passed) and `npm run build` #971, both at `6eac1ae` + the scene fix. Full browser run #968 at `6eac1ae`: 197 of 208 passed; one real failure (the hint, fixed above) and ten 60 s timeouts under load (other agents were running). Rerun of the five failing files alone, #969 with the fix: 107 of 107 passed. `world.test.ts` and the other eight files passed in #968 and are not touched by the fix. The 50-campaign hash is not run: the simulator never makes an estimate.
- Review: clean, round 1 (opus); npm test #972, browser #973/#974 at 7e8e40c. After the fixes: npm test #983; battle+debug e2e #984 (42 of 43; the one failure was a test race, see below). Two fixes after it: `layout` re-runs the hint lift on resize (`liftHint`), and the lift is clamped to `ROUND_Y` so the round text never leaves the window.
- A race in `e2e/battle.test.ts` "goes on at the world map when a party falls" (not caused by the resize re-lift): it passed 5 of 5 at 77aa34f but failed most runs from 6eac1ae on. It clicked Attack as soon as the button showed; when the estimate then arrived, the longer Auto-resolve label re-centred the row, the click landed on Auto-resolve and the battle was auto-resolved (won) before the test's first `playerControl` wait. Step 09's slightly slower samples moved the timing. The test now also waits for `w.forecast !== null` before clicking (5 of 5 solo passes, #1002-#1006; battle+debug files #1007, 43 of 43).
