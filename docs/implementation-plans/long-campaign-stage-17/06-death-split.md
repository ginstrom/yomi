# Step 06: The hover splits the death figure

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.6, §4.9, §8 Q4, S17-R7, A7 · [Log](log.md)

**Difficulty: sonnet / opus.** **Player-facing.** The engineer (`model: "sonnet"`) adds one counter to the estimate and one bracket to the hint, whose words are fixed below, and adds the field to the estimate fixture without re-recording it. The reviewer (model unset) checks that no sample's play changed (the fixture's samples and hashes identical), the hint's wording and its fit on the world map's hover and the battle's hint line, and the manual's sentence.

**Expected time:** 2 to 3 h. One 50-campaign check (2 min at the tripled times); the browser tests take about 10 to 20 min.

## Objective

The estimate's hover says how much of "a hero dies" is battles lost and how much battles won with a hero dead. The button's label is unchanged.

## Requirements and context

- **S17-R7:** `Forecast` counts the won trials that ended with a hero at 0 hit points (`wonLost`). The hint says which part of the death figure is lost battles and which won ones, in the hover only; the label is unchanged.
- **S17-A7:** a forecast of 40 trials with 30 wins, 38 trials with a hero dead and 28 won with a hero dead has `wonLost` 28, and the hint reads "…and a hero dies in about 95% (the 25% lost, and 70% won with a hero dead)…". With no death the hint is as today. The estimate fixture's samples and hashes are unchanged; only the field is added.
- **The user's answer (Q4 a):** the hover's split; the label stays ("win 75%, a hero dies 95%" is at its widest, and M1 lays the row out for it).
- **Why (design §4.9):** a battle lost (not stalled) ends with every hero down, so `heroLost` includes every loss; "win 75%, a hero dies 95%" means 25% lost and 70% won with a hero dead, and nothing says so.
- **Index decision 4:** the lost share is `heroLost − wonLost` (trials with a death that were not won), not the design's `samples − wins`, which would count a stalled trial without a death; the design says such a trial "counts in neither". Both give 25% in S17-A7.

### Contract produced: U2 (copied unchanged from the index)

In `src/game/forecast.ts`:

```ts
export interface Forecast {
  samples: number
  wins: number
  heroLost: number
  /** Samples the player's side won with at least one player-side unit at hp <= 0 (a subset of `wins` and of `heroLost`). */
  wonLost: number
  stalled: number
  fallen: number[]
}
```

- Counted wherever a sample's result is tallied (`Forecaster.record`, and `sampleByHand`'s tally): a won sample with a hero at hp 0 or less adds 1. No sample's play changes.
- `forecastLabel` is unchanged.
- `forecastHint`: when `heroLost > 0` and both `heroLost − wonLost > 0` and `wonLost > 0`, it puts ` (the <forecastFigure(heroLost − wonLost, samples)> lost, and <forecastFigure(wonLost, samples)> won with a hero dead)` directly after `a hero dies in <about(heroLost)>`, before the named heroes. Otherwise the hint is as today, word for word.
- **Example (S17-A7):** `{ samples: 40, wins: 30, heroLost: 38, wonLost: 28, stalled: 0, fallen: [24, 10, 6] }` with names `['Aldric', 'Brenna', 'Corin']` gives `Estimate from 40 trial battles with the AI playing your side: it wins about 75% of them, and a hero dies in about 95% (the 25% lost, and 70% won with a hero dead): Aldric about 60%, Brenna about 25%, Corin about 15%; 1.0 heroes lost on average. Your own play may do better.`
- The estimate fixture (`src/game/forecast.test.ts`, "the estimate fixture") gains `wonLost` in every entry's `forecast`; no `samples`, `wins`, `heroLost`, `stalled`, `fallen` or `logs` changes.
- M1's `AUTO_ROW_W` literal gains `wonLost: 1`.
- The manual's §5 "Auto-resolve", "The estimate" paragraph: the death figure includes every battle lost, and the hover says how much of it is lost and how much won with a hero dead.

### Contract consumed: M1 (step 04; copied unchanged from the index)

In `src/scenes/WorldScene.ts`:

```ts
/** The width of the widest Auto-resolve label: the monster row is laid out for it, so the buttons before it never move as the estimate arrives. */
private static readonly AUTO_ROW_W = WorldScene.footerWidth(forecastLabel({ samples: 1, wins: 1, heroLost: 1, stalled: 0, fallen: [1] }, false))
```

The label is "Auto-resolve (win >95%, a hero dies >95%)"; this step adds `wonLost: 1` to the literal (`tsc` requires it). If step 04 placed the expression elsewhere (a lazy or module-level constant), add the field there.

### The guard regime (G; this step's row)

| Steps | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| 06 (U2) | unedited, green | identical (run once) | fixture gains `wonLost` only |

The hash to match is the last reference in `log.md`'s "Guard references" (`459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` unless step 02 or 03 set a new one).

## Dependencies and prerequisites

- Step 04 done (`AUTO_ROW_W` exists). Never beside step 02 (the manual) or a simulation (this step's check).
- Read `e2e/CLAUDE.md` and `src/scenes/CLAUDE.md` before the browser work; `.claude/skills/yomi-manual/SKILL.md` before the manual.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-06-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate; `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once.
- No sample's play changes; no random draw is added. `SAVE_VERSION` 37 (the estimate is not saved), `LOG_SCHEMA_VERSION` 27.
- Commit as `Stage 17 step 06: the hover splits the death figure`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.
- `src/game/CLAUDE.md` is 7,965 of 8,000 bytes: change a line there only by trimming as much.

## Scope and implementation guidance

**Inspected paths (at `a1372a12`):**
- `src/game/forecast.ts`: `Forecast` (line 28); `sampleByHand` (55) and its tally (74); `Forecaster`'s tally (96) and `record` (129 to 138); `forecastFigure` (160); `forecastLabel` (174); `forecastHint` (187 to 209).
- `src/game/forecast.test.ts`: the helper `f` (line 315); the estimate fixture (397 onwards, entries about 506 onwards, each `forecast: { samples, wins, heroLost, stalled, fallen }`).
- Callers that build a `Forecast` literal: search `heroLost:` across `src/`, `scripts/`, `e2e/` (`tsc` finds the rest).
- `src/scenes/BattleScene.ts` line 1433 (the battle's hint line shows `forecastHint`); `src/scenes/WorldScene.ts` `layoutForecastTip` (the hover, `FORECAST_TIP_W`).
- `docs/manual/README.md` line 320 ("The estimate" paragraph); line 198 (§3's Auto-resolve bullet).
- `docs/reference/game.md` "The auto-resolve estimate".

**Changes:**
1. Tests first in `src/game/forecast.test.ts`: S17-A7's hint (the full sentence above); a forecast with deaths only in lost trials (no bracket), only in won trials (no bracket), and no death (as today); a stalled trial with no death counts in neither; `wonLost` counted by both tally paths.
2. `wonLost` in `Forecast`, both tallies, the hint; the doc comments.
3. The estimate fixture: add `wonLost` to every entry from the replayed figures (the fixture's test computes the forecast; take the value it produces), changing nothing else. If any other field differs, stop: play moved.
4. `AUTO_ROW_W`'s literal.
5. The manual's §5 paragraph (index decision 5): the death figure counts every battle lost, and the hover splits it, as in "(the 25% lost, and 70% won with a hero dead)". §3's bullet only if it is now wrong.
6. `docs/reference/game.md` "The auto-resolve estimate": `wonLost` and the hint's bracket.
7. Check the longer hint fits: the world map's hover (wraps inside `FORECAST_TIP_W`) and the battle's hint line at 840 × 560. If the battle's hint line overflows, report it rather than redesign it.

**Screenshots:** none shows the hover's split today; step 10 checks and retakes any that shows the estimate's hover.

**Exclusions:** no label change; no change to which heroes are named or the average.

## Measurement

The 50-campaign check once, through `runlog` or `yomi-measure` (label `s17-06`), alone:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

It must equal the last reference; otherwise stop.

## Verification

- `npx vitest run src/game/forecast.test.ts` passes, the fixture's samples and hashes unchanged.
- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser` for the e2e files that read the hint or the World probe's `forecastTipText` (`e2e/world.test.ts`, `e2e/battle.test.ts`, `e2e/debug.test.ts`), through `runlog`.

## Completion criteria

- [ ] U2 as the contract, tests (S17-A7), fixture field, `AUTO_ROW_W` literal, manual paragraph, `game.md`.
- [ ] Hash identical; browser tests pass.
- [ ] Commit `Stage 17 step 06: the hover splits the death figure`; the index's row 06 shows `done` with the commit.

## Execution record

Engineer (sonnet), commit f4605c5c.
- U2 as the contract; hint bracket uses `heroLost - wonLost` (index decision 4). Tests: S17-A7 sentence, no bracket for lost-only, won-only, no death; stalled-without-death in neither share; label unchanged; `wonLost` by both tally paths.
- Fixture: `wonLost` added only (1002:2, 1005:1, 1006:1, 1010:11, 1012:1, others 0); all samples, tallies and `logs` hashes unchanged. `AUTO_ROW_W` literal gains `wonLost: 1`. Manual §5 paragraph and `docs/reference/game.md` updated; §3 bullet still true.
- Fit: the battle hint wraps and lifts (`liftHint`), the world hover wraps in `FORECAST_TIP_W`; no overflow work.
- Runs: `npm run build` #1137 pass; 50-campaign #1138 hash 459aaf71...fa913 (identical); browser world #1139 68 pass, battle #1140 32 pass, debug #1141 12 pass.
- `npm test` #1136 (run before the commit, tree = this change on 7ebf3a2b): 3239 pass, 1 fail: `scripts/records.test.ts` "State section is 3070 bytes (limit 3000)" in `docs/features/long-campaign-stage-17.md`, which this step may not edit. Not caused by this step; needs the orchestrator to trim that record.

Review round 2 (engineer escalated to opus), commit e45b5a6e. Found: at 840 × 560 the longest hint (a stall and the split bracket) runs four lines; round 1's −5 line spacing fit it but overlapped the lines. Fixed: the −5 tightening is gone; `liftHint` takes the first of `HINT_STYLES` that the lift clears (`fitHint` in `src/scenes/headerLines.ts`: 13px/−2, then 12px/−2, then 12px/−3, never tighter), as `fitStatus` falls back to a smaller font; every `setHint` starts again at 13px. Unit tests for `fitHint`'s choice in `headerLines.test.ts`; `docs/reference/scenes.md` notes it. Hint wording unchanged.
- Rendered in headless Chromium through the real game (a scratch run outside the tree, `showForecastHint` patched to show forecast 40/2 wins/38 dead/2 won-dead/1 stalled): ready-made names take 12px/−2 in 3 lines; three 12-letter names take 12px/−3 in 4 lines, line pitch 9.3 px (font 12.3 px), no glyph overlap; both end at y 64; the next hint is back at 13px/−2. Screenshots `logs/s17-06/hint-fixed-ready.png`, `hint-fixed-longest.png` (untracked, `logs/` is ignored).
- Runs at e45b5a6e: `npm test` #1145 3245 pass; `e2e/battle.test.ts` #1146 32 pass.

Review round 3 (opus): clean, nothing found.
