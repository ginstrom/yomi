# Step 03: Party column in the encampment and the trading post (#22)

[Index](index.md) · [Design](../../designs/town-party-shop.md) §4.1, §5.3, §6, §7 (E2E 1 and 4)

Suggested tier: **opus** (scene layout, pause/resume between overlays). Touches scenes: **yes** — run the full `npm run test:browser`.

## Objective

Show the acting party's portraits at the left of the encampment and the trading post. A click on a portrait (or C) opens the character panel over that screen; closing it returns to the same screen in the same state, with whatever the panel changed shown.

## Requirements and context

- **R1:** the encampment and the trading post show the acting party's portraits in a column at the left, as the map does.
- **R2:** a click on a portrait, or the C key, opens `Inventory` on that member over the screen it came from. Gear, skills and nodes change there as on the map, with the baggage as the ground. Unlike the map there is no "activate first" click: a click opens at once. C opens on the member last shown (initially the first).
- **R3 (this step's part):** closing returns to the same screen and state: the encampment's selected facility; the post's tab, filter, page and selection. The column's hit point bars and "+" marks refresh. (Steps 04 and 05 add the queue and recipient to this.)
- **Leaving is unchanged:** Leave starts `World`, which saves. Close returns to the encampment. The acting party cannot be switched in town. No column in the guild hall or the workshop.
- **Layout:** each frame is laid out right of the column, `overlayScale(width - PARTY_PANEL_W, height, FRAME_W, FRAME_H)`, centred in that space, as `InventoryScene.layout` does. At 840×560 the free width is 760, so both frames stay at 1x and start at x 100. Every screen fits at 840×560.
- **Sounds:** existing cues only (`PartyColumn` already plays its own click cue).
- R11: no rule change; the refactor guard passes unrecorded.

## Contracts this step produces (copy unchanged)

**C5.**

- `InventoryData.resume?: 'Battle' | 'World' | 'Encampment' | 'TradingPost'`. The gear hint's `resumeKey === 'World'` becomes `resumeKey !== 'Battle'`. Exchange stays World-only. On close the panel resumes its scene with `{ member }`.
- `EncampmentScene` and `TradingPostScene` each draw a `PartyColumn` of `this.expedition.members` (preloaded with `PartyColumn.preload`, `refresh(null)`), lay their frame out with `overlayScale(width - PARTY_PANEL_W, height, FRAME_W, FRAME_H)` centred in the space right of the column, and have `openPanel(index)`: `scene.launch('Inventory', { members: members.map((character) => ({ character, gearApCost: 0, ground: expedition.baggage })), index, tab: canAdvance(character) ? 'skills' : 'character', canAdvance: true, resume: '<own key>', groundTitle: 'Baggage' })`, `bringToTop('Inventory')`, `scene.pause()`. C opens it on the member last shown (initially 0). A `RESUME` handler takes `data.member`, refreshes the column and calls `render()`.
- `TradingPostScene.render()` is where steps 04 and 05 prune scene state against the game before drawing.

**C6 (step 03 part).** `EncampmentProbe.party: PortraitProbe[]` and `frameRect: Rect`; `TradingPostProbe.party: PortraitProbe[]` and `frameRect: Rect` (the frame's bounds on screen).

## Dependencies and prerequisites

None (steps 01 and 02 are not needed). Existing code (inspected):

- `src/scenes/EncampmentScene.ts`: frame 720×524 (`FRAME_W`, `FRAME_H`), `create(data)` builds a 0.7 black interactive backdrop `bg` and the `frame` container, `render()`, `layout()` (lines ~347–352: `overlayScale(width, height, …)`, centred on the whole window), ESC handler, `openFacility` (`scene.start` of `GuildHall`/`TradingPost`/`Crafting`), `leave()` starts `World`. `probe()` at ~136. `tellStory(…, { 'encampment.leave': this.onScreen(leave) })` in `create` — keep it after the first layout.
- `src/scenes/TradingPostScene.ts`: frame 720×520, `preload()` loads item, rune and pip icons; `create(data)` resets state then `render()`/`layout()`; `layout()` at ~790; ESC deselects or closes; `close()` starts `Encampment`. `probe()` at ~246.
- `src/scenes/PartyColumn.ts`: `PartyColumn.preload(scene)`, `new PartyColumn(scene, members, onClick)`, `layout(height)`, `refresh(active: number | null)`, `probe(): PortraitProbe[]`, `destroy()`. Its background starts at `HEADER_BOTTOM` and takes clicks.
- `src/scenes/partyPanel.ts`: `PARTY_PANEL_W` (80).
- `src/scenes/WorldScene.ts` `openPanel` (~1863) is the precedent: members with `gearApCost: 0` and `ground: expedition.baggage`, tab by `canAdvance` (`src/character/progression.ts`), `scene.launch('Inventory', …)`, `bringToTop`, `pause`. Its `RESUME` handler (~488) takes `data.member`.
- `src/scenes/InventoryScene.ts`: `InventoryData.resume` (~118), `resumeKey` (~302, set ~351), gear hint (~1196), Exchange button guarded by `resumeKey !== 'World'` (~1298), `close()` (~1575) resumes `resumeKey` with `{ member: this.index }`.
- `src/testHook.ts`: `PortraitProbe`, `EncampmentProbe` (~259), `TradingPostProbe` (~293); `Rect` is imported from `./scenes/mapScroll.ts`.
- The map stays paused under both town scenes; the town scene pauses itself under `Inventory`.

## Scope and implementation guidance

1. **`InventoryScene.ts`:** widen `resume`; change the hint test to `resumeKey !== 'Battle'`; leave the Exchange guard World-only. Nothing else.
2. **`EncampmentScene.ts`:** `preload()` (add one if absent) calls `PartyColumn.preload`; `create` builds the column after the backdrop (so it sits over it), click → `openPanel(index)`; `layout()` calls `column.layout(height)` and places the frame right of `PARTY_PANEL_W` as C5 says; `keydown-C` → `openPanel(lastShown)`; `RESUME` handler per C5 (refresh column, `render()`). Unregister handlers on shutdown as the scene already does for resize. Probe gains `party` and `frameRect`.
3. **`TradingPostScene.ts`:** the same column, layout, `openPanel`, C key and resume, with `resume: 'TradingPost'`. `create` keeps resetting tab, filter, page and selection; `RESUME` resets none of them. Probe gains `party` and `frameRect`.
4. **Guard against double opening:** ignore a portrait click or C while the scene is paused (as `WorldScene.openPanel` checks `isPaused`).
5. **Tests.**
   - `src/scenes/TradingPostScene.test.ts` (jsdom, headless): the probe's `party` lists the members; the existing tests still pass with the moved frame. (Inventory is not registered there; do not open the panel in jsdom.)
   - `e2e/encampment.test.ts` (or a new `e2e/town.test.ts` if clearer):
     - In the encampment, `party` shows each member's portrait; a click opens `Inventory` over a paused `Encampment` (`waitForScenes(['Inventory'], ['Encampment', 'World'])` or the driver's equivalent).
     - With a facility selected, equip a baggage item in the panel (plant one first, e.g. through the debug console `give` or `plantedGame`), press Esc: `Encampment` runs with the same `selected`, and the portrait's state reflects the change (e.g. a Life-rune item, or check the panel again on reopening).
     - The same from the trading post: open on a non-default tab/filter/page, open the panel by a portrait and by C, close: tab, filter and page are kept.
     - **Layout at 840×560 and 1920×1080:** every `party` portrait lies left of `frameRect.x` for both scenes; the existing layout tests (`keeps every facility's details…`, `draws all six buildings…`, the post's fit tests) still pass.
   - `e2e/overlayScale.test.ts` should still pass (the encampment at 2x on 1920×1080: free width 1840 still gives 2x).
6. **Docs (same commit):**
   - `docs/reference/scenes.md`: the Encampment, Guild Hall, Trading Post paragraph (the column, the panel over town, its resume); the party column section (~line 105: `World`, `Battle`, `Inventory` → add `Encampment` and `TradingPost`, where a click opens the panel at once); the `overlayScale` list (~221: `Encampment` and `TradingPost` now laid out right of the party column); "Assets the scenes load" (~280) already says every scene with a `PartyColumn` loads portraits.
   - `docs/reference/scenes.md` scene flow line 7: `Inventory` over `Encampment` and `TradingPost`.
   - `src/scenes/CLAUDE.md`, "Scene data": `Inventory` resumes the town scenes too (keep the file under 8 KB; `scripts/claudeMd.test.ts`).
7. **Manual screenshots** change (`encampment.png`, `trading-post*.png`), but are retaken in step 06; do not run `manual:screenshots` here.

Skill files: none needed (no content added).

## Verification

With the Node 26 prefix and runlog (`--label "step 03 engineer"`):

- `npx vitest run src/scenes/TradingPostScene.test.ts`.
- `npm test` (timeout 900); `npx vitest run scripts/simulate.test.ts` passes, unrecorded.
- `npm run test:browser -- e2e/encampment.test.ts` while iterating, then `npm run test:browser` in full (timeout 2400) before committing. Every test passes.

## Completion criteria

- [ ] C5 and C6 (step 03 part) implemented as written.
- [ ] e2e covers: portraits present, click and C open the panel over the paused town scene, Esc returns with state kept and the change shown, no overlap at 840×560 and 1920×1080.
- [ ] `npm test`, refactor guard and the full `npm run test:browser` pass.
- [ ] `docs/reference/scenes.md` and `src/scenes/CLAUDE.md` updated.
- [ ] Committed as "Town/shop step 03: party column in the encampment and the trading post"; index row done with the hash.

## Execution record

Engineer, 2026-12-05 (opus), on `56f9f9b4`.

**Built.** C5 and C6 (step 03 part) as written. `InventoryData.resume` widened; the gear hint tests `resumeKey !== 'Battle'`; Exchange stays World-only. `EncampmentScene` and `TradingPostScene` each preload and draw a `PartyColumn` (created after the backdrop, before the frame), lay the frame out right of `PARTY_PANEL_W` with `overlayScale(width - PARTY_PANEL_W, …)`, open the panel by portrait or C (`openPanel`, ignored while paused), and on `RESUME` take `data.member`, `refresh(null)` and `render()`. `create` resets the last-shown member to 0. The `RESUME` listener is removed on `SHUTDOWN` (both scenes restart on every visit, and Phaser keeps scene-event listeners across a restart). Probes gain `party` and `frameRect`. Docs: `docs/reference/scenes.md` (scene flow, Encampment paragraph, Inventory paragraph, party column, `overlayScale` list, `PartyColumn.ts` line), `src/scenes/CLAUDE.md` (Scene data), `e2e/CLAUDE.md` (which probes carry `party`).

**Tests.**
- `src/scenes/TradingPostScene.test.ts`, "the trading post’s party column": `party` lists the members, `frameRect` is `{ x: 100, y: 20, width: 720, height: 520 }` at 840×560, portraits left of it. Seen red (`party` undefined) before the scene change.
- `e2e/encampment.test.ts`, "the party’s column in town": (1) encampment: portraits, a click opens `Inventory` over paused `World`+`Encampment` on the skills (planted skill point), a skill raised and the weapon stowed, Esc keeps the selected facility and the "+" mark goes; C reopens on the member last shown, the change kept; no Exchange button. (2) trading post: Sell tab, paged to the materials, salt selected; a portrait opens the panel, a pack item dragged to the baggage, Esc keeps tab/page/selection and lists `baggage:0`; C reopens on the member last shown; the Buy tab's Armor filter is kept across the panel. (3) layout at 840×560 and 1920×1080: both frames start at or right of `PARTY_PANEL_W`, every portrait left of `frameRect.x`, frames within the window. The e2e tests were written before the scene code but first run after it (not seen red).

**Runs.** `npm run test:browser -- e2e/encampment.test.ts -t "column in town"` #1238: 3 passed (#1237 failed on my test's own paging assumption, fixed). `npm test` #1239: 3278 passed, 1 failed on a 5 s timeout in `src/game/loot.test.ts` (untouched; machine under load); that file alone #1241: 31 passed. The refactor guard (`scripts/simulate.test.ts`) passed in #1239, unrecorded. Full `npm run test:browser` #1243: 203 passed, 11 failed: 10 on the 60 s timeout under load, and one real one, `draws all six buildings … (bare plots)`, which hard-coded the frame centred on the whole window (x 420); its expectation now follows the deliberate move (the frame from the probe's `frameRect`, itself asserted against the column layout). Reruns on the final tree: `e2e/encampment.test.ts` #1246 42 passed; `character` + `exchange` #1248 22 passed; `debug`, `party`, `saves`, `sounds`, `world` #1250 98 passed, 1 timeout (`deletes the slot of a party that falls`), which passed alone #1255. `tsc` clean after the last edit (only an e2e file changed since #1239).

**Deviation.** The existing label-layout test's frame expectation changed, as above (the plan expected it to pass unchanged).

**Deviations.** None from C5/C6. No `SAVE_VERSION`, `LOG_SCHEMA_VERSION` or fixture change.

**For later steps.** `TradingPostScene.onResume` calls `render()`, where steps 04 and 05 prune the queue and recipient. `WorldScene` adds its `RESUME` listener in `create` without removing it on shutdown, so it accumulates across map restarts (outside this step; not fixed).

**Review round 1 (verdict clean, one nit).** Found: at 840×560 the map's header ("Turn 1 / Click a he…", "Blighted 1% …") showed through above the column and beside the frame, which used to cover it. Fixed: `townHeaderCover(width, frameTop)` (`partyPanel.ts`, domain-tested, seen red) gives an opaque `COLUMN_COLOR` rectangle under each town frame: the strip above the column always, and the whole header band while the frame reaches into it (at 840×560 and 1920×1080); a frame clear of the header (1280×800) leaves the map's stock line in view, as `notifyStock` intends. Both probes gain `headerCover`; the jsdom and the e2e layout tests assert it. Runs: `e2e/encampment.test.ts` #1266 42 passed; `npm test` #1267 3280 passed, 1 timeout (`policies.test.ts` snapshot, 60 s) that passed alone #1270. Not checked by eye.
