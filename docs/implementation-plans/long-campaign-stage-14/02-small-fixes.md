# Step 02: The small fixes

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §5.7, §7 · [Log](log.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) makes four small fixes whose words and homes are fixed below. They touch `src/game/` and three scenes, with domain, smoke and browser tests. The reviewer (model unset) checks three things: the sector maths and its ties, that no other facility's line moved, and that the scenes decide nothing.

## Objective

These are four plain fixes. None moves a figure, and the simulator reads none of them:
- rumours name one of eight directions;
- the post's Runes filter and the exchange panel say where runes are set while the workshop is not built;
- the shrine's unbuilt line keeps the encampment's name capitalised;
- the world map's header and the debug `stock` line leave out materials at 0.

## Requirements and context

- **S14-R7 / A6:** a rumour's direction is one of eight compass words: east, north-east, north, north-west, west, south-west, south, south-east. Each word covers a 45° sector, and ties go anticlockwise as today. `directionWord` gives each of the eight words for a hex in its sector, and the existing tie tests hold with the new sectors. The Wildland Bandits' offset from the encampment (46 columns east, 30 rows north) reads "north-east".
- **S14-R8 / A7:** while the workshop is not built (`world.workshop === 0`), the trading post's Runes filter and the exchange panel say: `Runes are set at the workshop, which is not built. A Lesser rune can be set in the field, in a day.` The Runes filter shows it with workshop 0 and not with workshop 1 (scene smoke). Q1: this is a line only; no rule changes, since `embedRefusal` already allows a Lesser rune in the field in a day.
- **S14-R9 / A8:** a facility's unbuilt line keeps the encampment's name as written. The shrine's line on a new game reads `Not built. Once built: Oakvale pushes back the blight with 3 more strength.` Every other facility's line is unchanged, the workshop's included.
- **S14-R10 / A9:** the world map's header and the debug `stock` line leave out materials at 0, as the encampment's stock line does. A stock of nothing still reads "nothing yet" (header) or "nothing" (debug). After spending all iron, neither shows "iron 0".

## Dependencies and prerequisites

- Step 01 done (the record lines; nothing here uses them). The 50-campaign hash reference is `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e`.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Read `src/scenes/CLAUDE.md` and `e2e/CLAUDE.md` before the scene and browser work.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-add-content/debug-command.md` (the `stock` command's reply and its test).

**Inspected paths (at `ca7cc4a`):**
- `src/game/rumours.ts`, lines 51 to 63: `DIRECTIONS` (six words), `HALF_WAY_NUDGE`, and `directionWord`, with `turns = atan2(north, x) / (π / 3)` and the index taken mod 6. `north = -1.5 × dr` is already true screen north on pointy-top hexes. Tests: `src/game/rumours.test.ts`.
- `src/game/encampment.ts`, line 194: `` `Not built. Once built: ${lowerFirst(facility.effect(game, 1))}` ``. `encampmentName(world)` gives the name. Tests: `src/game/encampment.test.ts`.
- `src/game/runecraft.ts`: `embedRefusal` (about line 87; a Lesser rune in the field). Tests: `src/game/runecraft.test.ts`.
- `src/scenes/TradingPostScene.ts`: the Runes filter (`slot === 'runes'`, about lines 330 to 340 and 448). Smoke: `src/scenes/TradingPostScene.test.ts`.
- `src/scenes/runeExchange.ts` (the exchange panel's helper) and its test.
- `src/scenes/WorldScene.ts` `refreshStatus` (about line 1208): it maps every stock entry, zeros included. `EncampmentScene.ts` (about line 182) and `GuildHallScene.ts` (about line 202) already filter the stock line. Smoke: `src/scenes/WorldScene.test.ts`.
- `src/scenes/debugCommands.ts`, the `stock` command (about line 294: `Object.entries(world.stock).map(…)`). Test: `src/scenes/debugCommands.test.ts`.
- `src/scenes/CraftingScene.ts` (about line 370) lists the named materials of a cost with `?? 0`. That is a cost readout ("what the stock holds of what this needs"), not a stock line. Leave it unless it is a stock line, and say what you decided.

**Changes:**
1. **Eight directions (R7).** Set `DIRECTIONS` to `['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east']`. Measure `turns` in 45° steps (`Math.PI / 4`) and take the index mod 8. Keep `HALF_WAY_NUDGE` and its comment. Update the doc comment.
2. **Where runes are set (R8).** Add `runeSettingNote(world: WorldState): string | null` to `src/game/runecraft.ts`. It returns R8's sentence when `world.workshop === 0`, else null. Show it under the pouch in the trading post's Runes filter and in the exchange panel, through the scene's probe so the smoke test can read it. Keep it inside the frame at 840×560.
3. **The shrine's name (R9).** Lower the effect's first letter only when it does not begin with `encampmentName(game.world)`.
4. **No zeros (R10).** Filter `amount > 0` in `WorldScene.refreshStatus` and in the debug `stock` reply, keeping "nothing yet" and "nothing".

**Tests:**
- `rumours.test.ts`: one hex in each of the eight sectors gives its word. The existing tie tests are carried over to the new sectors (adjust their hexes to a 45° tie, keeping "a tie goes anticlockwise"). A test for the Wildland Bandits: their location in a new world (`world.locations`, id `wildland_bandits`), seen from the encampment's position, reads "north-east" (design: 46 columns east, 30 rows north).
- `runecraft.test.ts`: `runeSettingNote` gives the sentence at workshop 0 and null at 1.
- `encampment.test.ts`: S14-A8's line on a new game, and the workshop's unbuilt line unchanged.
- `TradingPostScene.test.ts` (smoke): the Runes filter's probe shows the line with workshop 0 and not with workshop 1.
- `runeExchange.test.ts`: the exchange panel's note at workshop 0.
- `WorldScene.test.ts` (smoke) and `debugCommands.test.ts`: after the iron is spent to 0, there is no "iron 0" in the header or the `stock` reply; an empty stock reads "nothing yet" and "nothing".
- An e2e test or a manual shot that pins a rumour's direction, the shrine's line, or the header's stock text may need its words changed. Run `npm run test:browser` and fix each as a behaviour test, keeping what it asserts.

**Exclusions:** no rule change, no constant change, no simulator change, and no manual change (step 10 writes the manual's lines and checks its shots).

## Verification

- `npx vitest run src/game/rumours.test.ts src/game/runecraft.test.ts src/game/encampment.test.ts src/scenes/TradingPostScene.test.ts src/scenes/runeExchange.test.ts src/scenes/WorldScene.test.ts src/scenes/debugCommands.test.ts`.
- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser` passes (after reading `e2e/CLAUDE.md`).
- The 50-campaign check (about 16 to 30 s) is **identical** to `55585c22…598e7e`, and the refactor guard is unedited and green:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```

  A moved hash means the change reached play. Find the cause and fix it.
- `src/game/CLAUDE.md` is at 7,983 of 8,000 bytes. If `runecraft.ts`'s line needs `runeSettingNote`, trim as much as you add.

## Completion criteria

- [x] R7 to R10 are in, with the tests above.
- [x] `npm test`, `npm run build` and `npm run test:browser` pass. The hash is identical and recorded in `log.md` "Guard references".
- [x] `log.md` "Step 02" notes any e2e or shot whose words changed, and the decision on `CraftingScene`'s cost line, for step 10.
- [x] Commit `Stage 14 step 02: the small fixes`. The index's row 02 shows `done` with the commit.

## Execution record

- `npm test` #658 (3179 passed, with `tsc` and the refactor guard unedited); `npm run build` #659; `npm run test:browser` #662: 204 of 204. Runs #660 and #661 failed only by 60 s timeouts under machine load.
- 50-campaign hash identical, `55585c22…598e7e` (#663).
- Done: `DIRECTIONS` is eight words in 45 degree sectors; `runeSettingNote` in `runecraft.ts`, shown through the trading post probe's `runeNote` (under the Runes filter, and at the foot of the list column in the exchange); `onceBuilt` in `encampment.ts` keeps the encampment's name capitalised; `heldStock` in `headerLines.ts` drops materials at 0 for the world header and the debug `stock` reply.
- Deviations: (1) no hex lies on a 22.5 degree sector boundary, so no exact-tie test exists; the tie test now pins hexes at 30 and 60 degrees (and their opposites), which round to the nearer word, and the nudge is kept. (2) The exchange panel's note is tested in `TradingPostScene.test.ts` (smoke), not `runeExchange.test.ts`: the note lives in `runecraft.ts` and `runeExchange.ts` gained nothing. (3) The world header is tested through `heldStock` in `headerLines.test.ts`, as `WorldScene.test.ts` has no scene harness. (4) The existing debug test's `stock gold -80` now reads "Stock: nothing" (was "gold 0"), the deliberate change. (5) `src/game/CLAUDE.md` is at 7,999 bytes.
