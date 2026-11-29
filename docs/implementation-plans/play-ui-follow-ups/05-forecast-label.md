# Step 05: The death chance on the Auto-resolve button (R6)

[Index](index.md) · [Design](../../designs/play-ui-follow-ups.md) · [Log](log.md)

**Tiers:** engineer sonnet, reviewer sonnet.

**Setup.** Work only in `/Users/ryan/personal/yomi-play-ui` (branch `play-ui-follow-ups`). If `node_modules` is missing (the first engineer), run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first; prefix every npm/npx/node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Browser tests: `e2e/globalSetup.ts` uses port 5273 with `strictPort: false`, so it moves to a free port by itself when another worktree holds 5273; never hard-code a port, run one browser run at a time, and a manual dev server uses `npm run dev -- --port 5473 --strictPort`.

## Objective

The Auto-resolve button's label carries the chance a hero dies whenever the estimate saw one, in the world (long label) and the battle (short label).

## Context

- `src/game/forecast.ts`: `forecastLabel(forecast, short)` builds "Auto-resolve (win 90%)" (world) and "Auto (90%)" (battle) through `forecastFigure(count, trials)` (rounds to 5, "<5%", ">95%", "…" for null; test ~312 in `forecast.test.ts`). `Forecast.heroLost` is already counted; `forecastHint` words it for the tooltip (unchanged).
- Users: `WorldScene` (~398, ~600: it already re-lays the row when the label width changes) and `BattleScene` (~517, 1366, 1382, 2159: `setButtonLabel`). Both are in the scenes guide: "Auto-resolve estimates are worked in idle slices; tests wait on the probe's `forecast !== null`". The auto-resolve estimate draws from neither battle nor world streams: keep it so.
- Shared files with steps 01 and 04 (`WorldScene.ts`) and 03 (`BattleScene.ts`): this step follows them.

## Work

1. `forecastLabel`: when `forecast.heroLost > 0`, long "Auto-resolve (win 90%, a hero dies 25%)", short "Auto (90%, dies 25%)", using `forecastFigure` for the death figure (a deadly forecast reads "win 5%, a hero dies >95%"). No death seen: the label is as today. `null`: as today ("…").
2. Check the width: the battle button at the 720 px wide panel and at the game's minimum size (840x560); shorten wording within the design's strings only if it overflows, and record what you did. The world row re-lays itself; confirm.
3. State in a code comment that the label is an estimate (a death no trial saw cannot show).

## Verification

- `forecast.test.ts`: labels with and without deaths, long and short, null, the ">95%" and "<5%" ends.
- Scene smoke: `autoLabel` in the testHook probe carries "dies" for a deadly forecast. e2e (`e2e/world.test.ts` and/or `e2e/battle.test.ts`): a deadly forecast's button text contains "dies"; screenshot or probe check that the battle button fits at 840x560.
- `npm test`, `npm run build`, `npm run test:browser`. Guard unchanged (only wording moved).

## Completion criteria

- [x] Label shows the death figure only when seen; widths fit in world and battle.
- [x] Gate green; commit "Play UI follow-ups step 05: death chance on auto-resolve"; hash in the index.

## Execution record


**Done.** `forecastLabel` adds the death figure when `heroLost > 0` ("Auto-resolve (win 90%, a hero dies 25%)", "Auto (90%, dies 25%)"); a comment notes it is an estimate. With a death seen the minimum figure is "5%" (one death in 40 rounds up), so a "<5%" death figure never shows; ">95%" does.

Width check: the battle button was a fixed 140 px, which "Auto (90%, dies 25%)" (20 letters, about 192 px at 16px monospace) overflows. Deviation (within the step): `BattleScene.setAutoLabel` widens the Auto button to `max(140, letters x 10 + 20)` and `layout()` places the four buttons by width with a 20 px gap (identical to the old 160 px spacing at 140 px). Widest row (long label, `>95%` both) is about 690 px of the 760 px right of the party column at 840x560. The world row already re-lays itself (`setAutoLabel` there), unchanged.

Tests: `forecast.test.ts` (labels with/without deaths, long/short, null, `>95%`, `<5%` win); the old label test now uses `heroLost` 0. `e2e/debug.test.ts` "puts the death chance on the Auto button of a deadly battle" (`fight source_guardians 5` at 840x560: label has "dies", button wide enough, clear of End Turn, inside the window). The label regexes in `e2e/battle.test.ts` and `e2e/world.test.ts` allow the death clause (a default fight may show one).

Gates: runlog #480 `npm test` (5 load timeouts only; #476 earlier 10 incl. one stale label assertion, fixed), #481 the five timed-out files rerun with `--testTimeout=120000`: 418 passed; #485 build ok; #488 browser debug+battle+world 105 passed, 1 failed (world "last yield line ... another game", the stopVoice `volume` race), #500 same race again alone, #501 passed alone (baseline #496/#499 also passed). Refactor guard unchanged (simulate.test.ts passed in #481). No simulator runs.

**Review round 1 (clean).** Reviewer (sonnet): `npm test` #502 (4 load timeouts, pass with a longer timeout), e2e debug+battle+world #510 (106 passed). Addition asked: `e2e/debug.test.ts` "keeps the world Auto-resolve button clear of its neighbours..." (840x560, `hp 1 all` at the raiders for a real deadly forecast; the row is in order, 12 px apart, inside the window; and the longest label, 10 px a letter + 24, fits beside the other buttons). Runs: #521 alone passed, #522 whole file 7 passed.
