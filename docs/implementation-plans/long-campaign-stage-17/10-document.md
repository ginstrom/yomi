# Step 10: Document

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §2 "Docs", §5.9, S17-R10 · [Stages index](../../designs/long-campaign/index.md) · [Manual skill](../../../.claude/skills/yomi-manual/SKILL.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Log](log.md) · Shape: [stage 16 step 12](../long-campaign-stage-16/12-document.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) writes documentation whose content is decided (the changes as kept, the figures in `log.md`, the homes the design names) and retakes the manual's screenshots. The reviewer (model unset) checks every rule the manual states against the code, every figure against `log.md` and `bands.md`, that each fact sits in its home (the root `CLAUDE.md`'s "where a fact goes" table), the screenshots show the changes, and the size caps (`levers.md`, `bands.md`, `src/game/CLAUDE.md` above all).

**Expected time:** 2.5 to 3.5 h, with the screenshot run. No simulation.

## Objective

Bring every document up to stage 17's changes and figures: `docs/reference/simulator.md`, `game.md` and `scenes.md`; the `yomi-balance` skill; the CLAUDE.md lines; the manual (checked) and its screenshots (retaken where they show a change); the design's Implementation notes with step 09's play notes; the stages index row 17. No rule, constant, band or fixture changes.

## Requirements and context

- **S17-R10:** the docs are updated (design §2 "Docs", §5.9).
- **Index decision 5:** steps 02 (if kept), 05 and 06 wrote their manual sentences; this step checks them against the code and retakes the screenshots, after all the scene changes.
- **What to state** (as kept; `log.md` "Trials" says which):
  - **K1.** The long campaign's company takes each beaten location's loot (`takeLoot`, after the trophies, before `clearLocation`) into the baggage and sells it at the next home visit; `--near-source` campaigns leave it (their bands were tuned without it; Q2's follow-up: `one` read 156 with it in the prototype). The record's `lootTaken`/`lootGold` (`countLoot`) and the `Loot taken: N items, G gold at the post a campaign` line (`lootLine`). For a player the loot is the economy's largest income before level 10 (about 485 gold by the design's trace).
  - **E1** (if kept): `TIER_PRICE[2]` 2 and the post's level 2 at 40 gold; if reverted, its figures in the history only.
  - **K2** (if kept): the replaced gear sold before 7b; `scripts/CLAUDE.md`'s order line.
  - **M1.** The monster row laid out for the widest Auto-resolve label (`AUTO_ROW_W`).
  - **U1.** The foe hover's armour line.
  - **U2.** `Forecast.wonLost` and the hint's bracket (the lost share is `heroLost − wonLost`).
  - **U3.** The hover above the message line; `WorldProbe.messageRect`.
- **The Implementation notes** (a new section of the design, and its Status line): what was built; a trials table (K1, and E1 and K2 if run) with their keep-rule working; the guard references; the final figures against stage 16's (`Kit at 10` and `Kit at 15`, the Source of 100 and 500, the first vanguard at 7, 9 and 20, the cost line, the workshop at 10 and the end); item 3, stated plainly against stage 16; step 09's notes and defects; out of days on each `long` run; follow-ups (Q2: the early bands with the loot; the workshop at 10 if K2 was not run; any defect from step 09).

| Document | What changes | Notes |
| --- | --- | --- |
| `docs/manual/README.md` | check §5 "Hover over a monster" (U1, step 05), §5 "The estimate" and §3's Auto-resolve bullet (U2, step 06), the trading post's prices and the post's cost (E1, step 02, if kept) against the code. K1 changes nothing a player sees | `yomi-manual` |
| `docs/manual/images/` | retake each shot that shows a change: a foe's hover panel (`battle-attack.png` and any other), the world map among monsters (`world-confront.png` and any other showing the monster row), the estimate's hover if one shows it, the trading post's prices if E1 was kept (`trading-post*.png`); say which were checked and found unchanged | `.claude/skills/yomi-manual/screenshots.md`; `npm run manual:screenshots` (`-- -t <name>`); read `e2e/CLAUDE.md` first |
| `docs/reference/simulator.md` | "Campaigns": the loot (step 01 wrote a first version; check), K2's order if kept, E1's prices if kept; "What a tuner needs to know": the measure's two players (the long campaign takes the loot, the early measures do not, so `long`'s home rings are easier than `one`'s) | — |
| `docs/reference/game.md` | "Scaling": a stage 17 block and history line (K1 and its figures, E1 and K2 as run, the final long figures, `bands.md`'s history note from step 08); "The auto-resolve estimate": `wonLost` and the hint (step 06 wrote it; check); the trading post's prices if E1 was kept | — |
| `docs/reference/scenes.md` | the monster row (M1), the foe panel's armour line (U1), the hover above the message line (U3), if steps 04, 05, 07 did not | — |
| `.claude/skills/yomi-balance/levers.md` | one stage 17 line: the loot as the economy's largest income (about 485 gold by level 10), counted by the long campaign and not by the early bands; E1's figures if run | **7,987 of 8,000**: trim as much as you add, moving history to `game.md` |
| `.claude/skills/yomi-balance/bands.md` | step 08 set "Now"; check it points to `game.md` for the history | 7,986 of 8,000 |
| `.claude/skills/yomi-balance/running.md` | the `Loot taken:` line (step 01; check) | 6,449 |
| `scripts/CLAUDE.md` | the home visit's order line if K2 was kept; a clause that the long campaign takes the loot and `--near-source` does not | 2,255 |
| `src/game/CLAUDE.md` | only if a module line is now wrong (`forecast.ts`, `tradingPost.ts`) | **7,965 of 8,000**: shorten other lines rather than grow it |
| `src/scenes/CLAUDE.md` | only if a probe or helper rule is now wrong | 5,009 |
| the design: Status and a new "Implementation notes" section | as above | — |
| `docs/designs/long-campaign/index.md` row 17 | done, with the headline figures | — |
| `docs/features/long-campaign-stage-17.md` | not this step's; the orchestrator keeps it | — |

## Dependencies and prerequisites

- Steps 08 and 09 done. Every figure comes from `log.md`; every rule from the code as committed.
- Read `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md` before the manual, and `e2e/CLAUDE.md` before the screenshot run.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-10-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit; `scripts/claudeMd.test.ts` holds every cap.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- For Codex, `.codex/agents/*.toml` mirror `.claude/agents/`; change both only if an agent file changes (none expected).
- Commit as `Stage 17 step 10: document`, files staged by path, no attribution lines, without pushing.

## Scope and implementation guidance

- Search for stale words across the docs and `.claude/`: `grep -rn "Item loot is not used\|Item loot is left alone\|fights without loot\|so even a monster with no special attack\|2\.5 times\|40 gold + 15 stone" docs .claude scripts/CLAUDE.md src/*/CLAUDE.md` (the last two only if E1 was kept); every name added: `countLoot`, `lootLine`, `lootTaken`, `lootGold`, `AUTO_ROW_W`, `wonLost`, `messageRect`.
- Earlier stages' notes and plans keep their words; change only what states the current game.
- **Exclusions:** no code, constant, band, test-fixture or feature-record change, and no simulation.

## Verification

- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding every cap.
- The retaken shots: `npm run manual:screenshots -- -t <name>` passes, and each image shows the change (look at it).
- The reviewer's checks (Difficulty) are met.

## Completion criteria

- [ ] Every row of the table done, or checked and found current, noted in the execution record.
- [ ] The screenshots retaken where they show a change, the rest checked.
- [ ] The design's Implementation notes and the stages index row 17 written.
- [ ] The caps hold, and `npm test` passes.
- [ ] Commit `Stage 17 step 10: document`; the index's row 10 shows `done` with the commit.

## Execution record

Written by the engineer (opus). Checked and found current: the manual's §5 "Hover over a monster" (U1), "The estimate" and §3's Auto-resolve bullet (U2) against `forecast.ts` and `foeInfo.ts`; `scenes.md` (M1, U1, U3, `fitHint`), `running.md`'s `Loot taken:` line, `src/game/CLAUDE.md` and `src/scenes/CLAUDE.md` (no module line wrong; no change), the first version of the loot in `simulator.md` "Campaigns". E1 and K2 were not run, so no price or order text. Written: `game.md` "Scaling" (a Stage 17 block; stage 16's long line and the `rl10` floor 357 moved into History from `bands.md`), `simulator.md` (the two players), `levers.md` (a stage 17 line; the stage 12 step 05 tail replaced by a pointer to `game.md`, 7,836 bytes), `bands.md` (History pointer), `scripts/CLAUDE.md` (the loot clause), the design's Status and Implementation notes (D1, `fitHint`, the two-party U3, Q2, `selectParty`'s points line, the post's level 2 held by stone), the stages index row 17. No document names the stale phrases any more (the grep finds only the design's and earlier plans' history).

Screenshots: `npm run manual:screenshots` ran three times (#1172 to #1174, 13 passed each). Added `world-estimate.png` (a new shot in `e2e/manual.shots.ts`: the estimate's hover above the message line, embedded after the Monitors list). Retaken and looked at: `battle-attack.png` (the Goblin's "Armour class 15, resistance 1"), `battle-salamander.png` ("Armour class 30, resistance 2"), `battle-dragon.png` ("Armour class 58, resistance 4"), `world-confront.png` (the row Scout, Wait, Attack, Auto-resolve). The other images differed only by render noise (checked `battle-bandits.png`: no foe hover) and were reverted to the committed ones.

**Review round 1 (clean; accuracy points, all fixed).** `simulator.md` and `levers.md` no longer say which home rings are easier (the two players differ; `one` 234 to 156 with the loot); `game.md` and the design name the seeds for the Source's 280 fought and 264 or 256 won, and mark the post's stone as inferred; `levers.md` points to `simulator.md` "Gear in the long campaign" and keeps the caution about an early campaign's level 4 workshop; the design's U1 line says "under the name"; the index row cites `a2fb1dc4`. `world-estimate.png` not retaken.
