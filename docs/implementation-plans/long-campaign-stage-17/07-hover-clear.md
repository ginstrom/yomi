# Step 07: The hover clear of the message line

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.7, §4.9, S17-R8, A8 · [Log](log.md)

**Difficulty: sonnet / opus.** **Player-facing.** The engineer (`model: "sonnet"`) moves one box's y by a rule fixed below, adds a probe field and an e2e test. The reviewer (model unset) checks it in the running game with a points prompt and with the day's news, at 840 × 560 and a wide window, and that the hover never leaves the screen's top.

**Expected time:** 1.5 to 2.5 h. No simulation; the browser tests take about 10 to 20 min.

## Objective

The estimate's hover on the world map never covers the message line (the "points to spend" prompt, the day's news).

## Requirements and context

- **S17-R8:** the world map's estimate hover never covers the message line.
- **S17-A8:** with a hero who has points to spend, hovering the world map's Auto-resolve button shows the hover entirely above the message line's text.
- **Why (design §4.9):** `layoutForecastTip` sets the hover 8 px above the Auto-resolve button; the message line (`messageText`, where `advanceMessage` puts "Aldric has points to spend: click the portrait marked "+".") is centred one row higher (`timeY − BUTTON_H / 2 − 26`), so a hover of two or more lines covers it.
- **Not hiding the message (§5.7):** it is the day's news and the points prompt.

### Contract produced: U3 (copied unchanged from the index)

- In `WorldScene.layoutForecastTip`: with `y` the hover's top as today (`button.y − BUTTON_H / 2 − 8 − height`), when `this.messageText.text` is not empty, `y = Math.min(y, this.messageText.getBounds().top − 8 − height)`. The x is unchanged.
- The World probe (`src/testHook.ts`, `WorldProbe`) gains `messageRect: Rect | null`: the message text's box on screen (top-left and size), null while it is empty. The existing `forecastTip: Rect | null` is the hover's box.

### Contract consumed: M1 (step 04)

The monster row is laid out for `AUTO_ROW_W`; the Auto-resolve button keeps its own width with its left edge fixed. `layoutForecastTip` reads the button's own x (unchanged here).

### The guard regime (G; this step's row)

Refactor guard unedited, green; hash identical (no check needed: scene files only); policy snapshot and estimate fixture unedited.

## Dependencies and prerequisites

- Step 04 done (both edit `WorldScene.layout`'s neighbourhood). May follow step 06 or precede it; not at the same time as 04 or 06.
- Read `e2e/CLAUDE.md`, `docs/reference/e2e.md` and `src/scenes/CLAUDE.md` ("Probes").

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-07-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate; `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- No rule or figure changes. `SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27.
- Commit as `Stage 17 step 07: the hover clear of the message line`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.

## Scope and implementation guidance

**Inspected paths (at `a1372a12`):**
- `src/scenes/WorldScene.ts`: `messageText` (241, created about 382); the message's position in `layout` (`messageY = timeY − BUTTON_H / 2 − 26`, about 1066); `layoutForecastTip` (1306 to 1320); the probe (about 637 to 660: `message: this.messageText.text`, `forecastTip`).
- `src/testHook.ts`: `WorldProbe` (about line 150 to 210: `message`, `forecastTip`, `forecastTipText`); `EncampmentProbe.messageRect` (about 287) as the field's precedent.
- `src/scenes/worldEvents.ts`: `advanceMessage`.
- The places that set the message text (`setText` at about 517, 1477, 1493, 1508, 1533, 1554) call or are followed by `layout`/`layoutForecastTip`? Check: a message that changes while the hover shows must re-place it. If one path does not, call `layoutForecastTip` there.

**Changes:**
1. `layoutForecastTip`'s rule; `messageRect` in the probe (screen coordinates, as the other probe rects).
2. An e2e test in `e2e/world.test.ts`: a new game, `level 3 all` through the debug console (heroes with points to spend, not `auto`), stand among monsters (`goto` a nest or walk), hover the Auto-resolve button: `forecastTip.y + forecastTip.height <= messageRect.y`. Also with an empty message line, the hover sits 8 px above the button as before.
3. `docs/reference/scenes.md`, if it describes the hover's place: one clause.

**Screenshots:** any manual shot showing the estimate's hover: step 10 checks and retakes.

**Exclusions:** no change to the hover's x, width or text; the message line stays where it is.

## Verification

- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser -- -t <the new test's name>`, then `e2e/world.test.ts` whole, pass.
- In the running game at 840 × 560 with the points prompt, the hover sits above the prompt and inside the window.

## Completion criteria

- [ ] U3 as the contract; the probe field; the e2e test (S17-A8).
- [ ] Browser tests pass.
- [ ] Commit `Stage 17 step 07: the hover clear of the message line`; the index's row 07 shows `done` with the commit.

## Execution record

### Execution record (engineer)

- `layoutForecastTip` takes `min(above-button y, messageText.getBounds().top - 8 - height)` while the message is non-empty; `update` re-places the hover when the message text changes while hovered (the `setText` sites do not all lay out). Probe `WorldProbe.messageRect` added (x, y, width, height or null).
- Test: `e2e/world.test.ts` "keeps the estimate's tooltip above the message line at 840×560 / 1280×800 (S17-A8)": tip bottom <= messageRect.y. Runs #1148, #1149 (pass); whole-file run recorded below.
- Round 1 (found, fixed): the first test used one party, where the standing line replaces the prompt, and wrongly concluded the prompt never shows beside Auto-resolve. With two parties `selectParty` leaves the message alone, so party_2 on a monster hex shows the monster row beside party_1's empty line or its points prompt. The test now uses `company` (party_2 at the raiders, party_1 at home): empty line gives the 8 px gap; after `level 3 all` on party_1 the prompt shows with party_2 selected and the hover sits above it, top >= 0 (#1155). Screenshot (not committed): logs/s17-07/prompt-840x560.png.
- `npm test` run #1150: one timeout in `loot.test.ts` under load; alone #1152 passes. Build #1151 passes.
- Round 2: review clean, no findings. Final runs on `f6d63095`: `npm test` #1156, `e2e/world.test.ts` #1157.

### Fix: D1, found in step 09

- Defect: at 840 × 560 with the longest Auto-resolve label the estimate's hover ran under the party list and lost its right-hand words. `layoutForecastTip` clamped x to the window's width, ignoring the list (U3's lift had made the overlap whole).
- Fix (test first): the x clamp is now the map's `view` (right of the party's column, left of the party list), 8 px in from each edge; U3's vertical rule is unchanged. Test: `e2e/world.test.ts` S17-A8 gains `expectBetweenColumns` (tip inside the probe's `view`) at the empty line, the points prompt and, after `hp 1 all`, the "a hero dies" label; red first (right edge 817 > 760 at 840 × 560), green after. `docs/reference/scenes.md`'s clause updated. No probe change (`view` already is the map area).
- Screenshot (not committed): `logs/s17-d1/hover-840x560.png`, the tip whole at 352–752 clear of the list.
- Review N1 (fixed): `layout` placed the tip before it reassigned `view`, so a resize while hovering used the previous size's view; the `layoutForecastTip()` call now follows the `view` assignment.
