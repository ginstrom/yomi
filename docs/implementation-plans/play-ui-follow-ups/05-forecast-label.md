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

- [ ] Label shows the death figure only when seen; widths fit in world and battle.
- [ ] Gate green; commit "Play UI follow-ups step 05: death chance on auto-resolve"; hash in the index.

## Execution record

