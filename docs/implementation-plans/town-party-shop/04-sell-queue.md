# Step 04: The Sell tab's sale queue (#23)

[Index](index.md) · [Design](../../designs/town-party-shop.md) §4.2, §5.3, §6, §7 (Scene smoke, E2E 1–2 and 4)

Suggested tier: **opus** (intricate layout and scene state). Touches scenes: **yes** — run the full `npm run test:browser`.

## Objective

Turn the trading post's Sell tab into a filtered list plus a sale queue: worn gear is listed and marked, a click moves a line into or out of the queue, the queue shows its total, one button sells it all, and a sale including worn gear asks once, naming each worn item and its wearer. Materials and runes keep today's one-line sale and the rune exchange.

## Requirements and context

- **R4:** the Sell tab lists worn and carried gear; each worn line is marked "worn" with its wearer.
- **R5:** a click on a gear line moves it into the queue (right column); a click on a queued line moves it back. A queued worn item keeps its mark and wearer.
- **R6:** the queue shows its total; one button sells the whole queue, all or nothing.
- **R7:** a sale with worn gear asks once, naming every worn item and its wearer.
- **R3 (this step's part):** closing the character panel keeps the Sell tab, filter, page and queue; a queued item moved in the panel leaves the queue with a message.
- **Layout (design §4.2, frame coordinates, 720×520 frame):**
  - **Filter row** at y 130 (the Buy tab's slot row), drawn with the existing `filterButton`: **All**, **Baggage**, one per member by name (fitted with `fitText`), **Materials**, **Runes**. Ten buttons with six members, each 67 px wide at 10 px. The tab opens on **All** (each time it is shown).
  - **List** from y 160, 10 rows a page (24 px rows), pager at y 418. Under All: baggage, then per member pack then worn, then the stock's materials, then the pouch's runes. A member's filter: that member's pack and worn. Materials / Runes: those rows alone. Queued lines are left out of the list.
  - **A gear line:** icon and name, and right-aligned before the price the `listTag`: "baggage" (dim), "Aldric" (dim), "worn · Aldric" in gold with a gold frame on the icon.
  - **Queue column** (x 466–696, from y 160), shown while no material or rune line is selected: heading "To sell: N items" (gold, 12 px), or "Click an item to add it to the sale." when empty; lines 30 px tall with two text lines (name 12 px with price at the right; owner at 10 px, worn in gold beside a framed icon); 6 lines a page, a small ‹ › pager at y 376 past 6; "Total: 84 gold" at y 404; **Sell all for 84 gold** (`sellQueue`) at y 432 (`CONFIRM_Y`), enabled while the queue is not empty.
  - **Hover pane** over the queue column (y 160–416) on hovering a gear line (list or queue): name, owner, `statLines` (with the member's AP and strength for a member's item: `memberNumbers`), "Fetches N gold." It is a separate container built on `pointerover`, destroyed on `pointerout`, never drawn by `render()` — a render under the pointer would rebuild the row and fire `pointerover` again (design risk).
  - **Material or rune selected:** the column shows today's details and buttons (Sell 2, Sell all, Sell one, Exchange two for one) instead of the queue; the queue returns when the selection clears (Esc, a click on the same line, or a click on a gear line).
- **Selling:** no worn item queued → `sellItems` at once. Worn queued → the column gives way to the confirmation, as the rune exchange does: "Sell gear that is worn?" (gold, 14 px); `wornWarning` lines; "The sale fetches 84 gold."; **Back** (`saleBack`) and **Sell** (`saleConfirm`) side by side at y 432. Esc acts as Back. Success: `saleMessage` with `world.coins`, queue emptied. Refusal: shown with `ui.error` (`refusalCue`), queue left as it was.
- **Staleness:** before each render the queue is pruned (`pruneQueue`); when `dropped > 0` the message becomes `lostMessage(dropped)`, never replacing a refusal shown on the same click.
- **Empty list text:** "Nothing to sell." (the old "worn gear must be taken off first" goes).
- **Sounds:** `ui.click` for queue/unqueue and filter picks, `world.coins` for a sale, `ui.error` for a refusal, `ui.back` for Back and Esc. Existing cues only.
- Fits at 840×560. R11: no rule change; the refactor guard passes unrecorded.

## Dependencies and prerequisites

- **Step 01 (C1)**, in `src/game/tradingPost.ts`:
  ```ts
  /** What the post would buy; with `worn`, what the members wear too (member by member, worn then carried, then the baggage, as `allPlaces` orders). */
  export function sellables(game: GameState, party: Expedition, worn = false): Array<{ place: ItemPlace; item: Item; price: number }>
  /** Why the items at `places` cannot be sold together now, or null. */
  export function sellItemsRefusal(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
  /** Sells every item at `places` at once, worn ones included, for the sum of their `salePrice`s; all or nothing. */
  export function sellItems(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
  ```
  `sellItemsRefusal` order: (1) away (today's `notHere` words); (2) empty list → `Pick something to sell.`; (3) a place whose `party` is not `party.id`, or a repeated `placeKey` → `STALE`; (4) any place `itemAt` finds stale → `STALE`. `sell` is unchanged; the scene no longer calls it for items.
- **Step 02 (C3)**, `src/scenes/sellQueue.ts`, Phaser-free:
  ```ts
  export interface SaleLine { key: string; place: ItemPlace; item: Item; price: number; owner: string; wearer: string | null }
  export function saleLines(game: GameState, party: Expedition): SaleLine[]
  export type SellFilter = 'all' | 'baggage' | 'materials' | 'runes' | { member: number }
  export function filterLines(lines: readonly SaleLine[], filter: SellFilter): SaleLine[]
  export function listTag(line: SaleLine): string
  export function toggleQueued(queue: readonly ItemPlace[], place: ItemPlace): ItemPlace[]
  export function pruneQueue(game: GameState, queue: readonly ItemPlace[]): { kept: ItemPlace[]; dropped: number }
  export function queuedLines(lines: readonly SaleLine[], queue: readonly ItemPlace[]): SaleLine[]
  export function queueTotal(lines: readonly SaleLine[]): number
  export function wornWarning(lines: readonly SaleLine[]): string[]
  export function saleMessage(count: number, gold: number): string
  export function lostMessage(dropped: number): string
  ```
  `key` is `placeKey(place)`; `owner` is `baggage`, `<name>'s pack` or `worn by <name>`; `wearer` the name for a worn line. Also `memberNumbers(member)` in `src/scenes/forgeView.ts` and `statLines` in `gearCompare.ts`.
- **Step 03 (C5)**: `TradingPostScene` has the party column, `openPanel`, C key and a `RESUME` handler that refreshes the column and calls `render()`; its frame is laid out right of `PARTY_PANEL_W`. `TradingPostProbe` has `party` and `frameRect`. `render()` is where this step prunes the queue.
- Existing (inspected) in `src/scenes/TradingPostScene.ts`: constants (`SELL_LIST_TOP` 122, `SELL_ROWS_PER_PAGE` 11, `SLOT_Y` 130, `GOODS_LIST_TOP` 160, `GOODS_ROWS_PER_PAGE` 10, `DETAILS_X` 466, `CONFIRM_Y` 432, `REFUSAL_Y` 380, `MESSAGE_Y` 462), `rows()` (Sell branch builds item, material and rune rows), `details()`, `render()`, `drawFilter()`, `filterButton()`, `drawRow()`, `drawDetails()`, `drawExchange()` (the precedent for a column giving way), `select()`, `act()`, `onSell()`, `onSellMaterial()`, `onSellRune()`, `show(tab)`, ESC handler.

## Contract this step produces (C6, step 04 part — copy unchanged)

`TradingPostProbe`: `rows[]` gain `owner: string` (`''` for a non-gear row) and `worn: string | null` (the wearer); `sellFilter: 'all' | 'baggage' | 'materials' | 'runes' | { member: number }`; `sellFilters: Array<ButtonProbe & { filter: <same type> }>` (empty off the Sell tab); `queue: Array<ButtonProbe & { key: string; label: string; price: number; wearer: string | null }>`; `queueTotal: number`; `saleWarning: string[] | null`; `hoverDetails: string[] | null`; `messageTop: number` and `queueTotalBox: { top: number; bottom: number } | null`; `buttons` gain `sellQueue`, `saleConfirm`, `saleBack`, `queuePrev`, `queueNext`.

## Scope and implementation guidance

1. **Scene state** (reset in `create` and in `show('sell')` for the filter; kept across `RESUME`): `sellFilter: SellFilter` ('all'), `queue: ItemPlace[]`, `queuePage`, `confirmingSale: boolean`, and the hover container. Planner decision: the queue holds `ItemPlace`s (not bare keys), so `pruneQueue` can tell a shifted baggage index; the probe reports keys.
2. **`rows()` Sell branch:** gear rows from `filterLines(saleLines(…), sellFilter)` minus queued keys, with `owner`/`worn` filled; then material and rune rows only under 'all', 'materials', 'runes' as design §4.2. Sell list top 160 and 10 rows a page (the Goods constants fit); pager at 418.
3. **`render()`:** first prune the queue (`pruneQueue`) and set `lostMessage` when needed (unless this click set a refusal); also end `confirmingSale` when the queue no longer has a worn line or is empty. Draw the filter row on the Sell tab, the list, and the column: the material/rune details when one is selected, else the warning when `confirmingSale`, else the queue.
4. **Clicks:** gear line → `toggleQueued` (clears any material/rune selection); queued line → `toggleQueued`; `sellQueue` → `sellItems` or `confirmingSale = true`; `saleConfirm` → `sellItems`; `saleBack`/Esc → `confirmingSale = false`. Esc order: confirmation → back; selection → clear; else close.
5. **Hover pane** as design §4.2, outside `render()`; destroy it on render, tab change, `pointerout` and shutdown.
6. **Tests.**
   - `src/scenes/TradingPostScene.test.ts`: the Sell tab queues and unqueues a line (probe `queue`, `rows`); update any existing Sell expectation that used `confirm` for items.
   - `e2e/encampment.test.ts`:
     - **Update** "shows six facilities, the trading post built, and buys and sells there": the item sale becomes click-into-queue then `sellQueue` (the bought sword is still in the baggage until step 05). The salt sale: pick the Materials filter (or page), select, `confirmAll` as today.
     - **Update** "filters the trading post's wares…": its Sell-tab check (`slotButtons` empty; baggage rows present) stays true; adjust if `rows` order or ids moved.
     - **Update** "buys Lesser runes … and sells one from the pouch" if its rune rows are no longer on the first page (use the Runes filter).
     - **#23 new:** a worn row carries `worn` with the wearer's name; queue it and a baggage row: `queueTotal` is the sum; click the queued baggage row: back in the list. `sellQueue` shows `saleWarning` naming item and wearer; `saleBack` keeps the queue; `sellQueue` then `saleConfirm`: gold rises by the total, message is `saleMessage`, and the hero's slot is empty (open the panel by a portrait and read the probe, or read the game state through the probe/debug hook the tests already use).
     - A queue of carried gear only sells at once, no warning.
     - **#22 with the queue:** with a line queued on a member filter, open the panel by a portrait, move the queued item (e.g. equip it from the pack, or drag it to the baggage), Esc: tab, filter and remaining queue kept, the moved item gone from the queue, message `lostMessage(1)`.
     - **Hover:** hovering a gear line fills `hoverDetails` with "Fetches N gold."; moving off clears it; no render loop (the probe settles).
     - **Layout at 840×560:** with six members (plant them or form a full party as other tests do), the ten filter buttons fit inside `frameRect`; with seven queued lines, the six queue lines, the pager (`queuePrev`/`queueNext`) and `queueTotalBox` stay above `sellQueue`; the warning with 7+ worn lines stays above `saleConfirm`; nothing crosses `messageTop`.
   - `e2e/sounds.test.ts` still passes (it buys, not sells).
7. **Docs (same commit):** `docs/reference/scenes.md` TradingPost paragraph: replace "Sell is unfiltered … sold one at a time" with the filter, queue, worn mark, total, Sell all, the warning, the hover pane and pruning; keep the rune exchange text. Update the `TradingPostScene` class doc comment and the `TradingPostProbe` doc comments in `src/testHook.ts`.
8. `e2e/manual.shots.ts` may stop reaching its Sell-tab shots (it clicks rune rows on the Sell tab); fixing it is step 06's work. Do not run `manual:screenshots` here.

Skill files: none needed.

## Verification

With the Node 26 prefix and runlog (`--label "step 04 engineer"`):

- `npx vitest run src/scenes/TradingPostScene.test.ts`; `npm test` (timeout 900); `npx vitest run scripts/simulate.test.ts` passes, unrecorded.
- `npm run test:browser -- e2e/encampment.test.ts` while iterating; `npm run test:browser` in full (timeout 2400) before committing. Every test passes.

## Completion criteria

- [ ] Sell tab behaves as design §4.2; C6 step 04 probes in place.
- [ ] Smoke and e2e tests above pass, including the layout at 840×560 and the panel round trip with a queue.
- [ ] `npm test`, refactor guard, full `npm run test:browser` pass.
- [ ] Reference doc and doc comments updated.
- [ ] Committed as "Town/shop step 04: the Sell tab's sale queue"; index row done with the hash.

## Execution record

### Engineer, round 1 (opus)

**Built.** `TradingPostScene` Sell tab: filter row (All, Baggage, members, Materials, Runes; `cut` labels), ten lines a page from y 160 with the `listTag` before the price and a gold frame on worn icons; gear clicks toggle the queue (`toggleQueued`); queue column (heading, six 30 px entries a page, ‹ › pager, total, `sellQueue`); the worn-gear confirmation (`saleWarning`, `saleBack`/Esc, `saleConfirm`; lines drop to 11 then 10 px while they would reach the buttons); a hover pane outside `render()`; the queue is pruned at the start of each render, with `lostMessage` unless that click was refused (`refusedNow`). Probes as C6 step 04. `addPanelButton` gains `cut` (fitText rather than shrinking). `sell` no longer imported by the scene. Docs: `docs/reference/scenes.md` TradingPost and resume paragraphs; the class doc comment; `TradingPostProbe` comments.

**Tests.** `TradingPostScene.test.ts`: "the trading post’s Sell tab queue" (worn mark, queue/unqueue, filters, carried sale at once, worn sale asks, Back keeps). The two rune-exchange smoke tests reach the rune through the Runes filter instead of paging (gear lines now push runes three pages back). `e2e/encampment.test.ts`: "buys and sells there" updated (queue + `sellQueue`, Materials filter); new describe "the trading post’s sale queue" (worn + baggage queue, total, unqueue, warning, Back, Esc, Sell, slot empty in the panel; carried-only sale; panel round trip with `lostMessage(1)` on a member filter; hover pane with no render loop; layout at 840×560 with six members: ten filters inside the frame and not overlapping, 7 queued (6 shown, pager, total above Sell all, above `messageTop`), 7-worn warning above Sell and the message).

**Departures.** (1) `queueTotalBox` also reports the confirmation's "The sale fetches N gold." line (the warning's lowest line), so the warning's layout is asserted without a new probe field. (2) `sellFilters` entries carry `width`. (3) `sellQueue` and `saleConfirm` are in `CONFIRMS`: an empty queue's Sell all is faint but clickable and says "Pick something to sell."; the probe reports it `enabled: false`. (4) Selecting a material or rune ends a pending confirmation, so Esc never cancels a hidden one. (5) The queue survives tab switches; only `confirmingSale` resets in `show`.

**Runs** (runlog, label "town-party-shop 04 engineer"): e2e encampment subset #1275 (11 passed). `npm test` #1278/#1285/#1291 failed only on timeouts under machine load (load average ~23, other agents' suites running), in `TradingPostScene.test.ts`, `policies.test.ts` and `hex.test.ts`; rerun alone: #1290 (smoke file, 15 passed) and #1292 (those three files plus the refactor guard `scripts/simulate.test.ts`, 442 passed, unrecorded). Full `npm run test:browser` #1293: 212 passed, 7 failed on 60 s timeouts in battle, character, debug, exchange, party and world tests (files this step does not touch); rerun of those seven #1294: 6 passed, the three-battle "takes a tier-2 node from the tree" timed out again (load average 46); alone it passed on the base commit da4b9988 (#1296, 34 s) and on this branch (#1297, 37 s). Evidence: `.git/pr-review/town-party-shop/evidence/04-sell-queue.png`, `04-sell-hover.png`, `04-sell-confirm.png` (840×560).

**For step 05.** `render()` prunes the queue first; prune the offer beside it. `CONFIRMS` holds the sale buttons. `e2e/manual.shots.ts` Sell-tab shots not run (step 06).

### Review round 1 (reviewer opus): 2 findings, both fixed

1. (blocking) A second click on the selected material or rune line on Sell now lets it go and the queue returns (`drawRow`'s pointerdown). Test first: smoke "gives the queue’s column to a selected material, and back on a second click on it" (red: the second press changed nothing).
2. List tags right-aligned at one x before a price column as wide as "+9999g" (`priceColumnW`), the name cut to the rest. Check: `04-sell-queue.png` retaken (runlog #1309): every tag in one column, clear of the prices.

Runs: `npm test` #1310 (3285 passed); `npm run test:browser -- e2e/encampment.test.ts e2e/exchange.test.ts` #1315 (51 passed).

### Review round 2 (reviewer opus): clean

Verified at b2275fb2 against npm test #1310 and e2e #1315. Commits: e1e7e888 (step), 7f6e35e6 (hash record), b2275fb2 (round 1 fixes).
