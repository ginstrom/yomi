# Step 05: Buying for a member, Equip it and the worn strip (#24)

[Index](index.md) · [Design](../../designs/town-party-shop.md) §4.3, §5.3, §6, §7 (Scene smoke, E2E 1, 3 and 4)

Suggested tier: **opus** (tight layout in the Buy details column, offer state). Touches scenes: **yes** — run the full `npm run test:browser`.

## Objective

On the Buy tab, gear is bought for a chosen recipient (a member's pack, or the baggage). After buying into a pack, **Equip it** puts the item on that member. The details compare the item with what the recipient wears in its slot, and a strip under the list shows everything the recipient wears; both update after Equip and the player goes on shopping.

## Requirements and context

- **R8:** for gear, a recipient picker (each member, or the baggage); the purchase goes there. Default: the **first member** (user's choice, A1 a), kept across lines, filters and tabs while the post is open (reset in `create`, kept across the panel's `RESUME`). A full pack refuses: "Aldric's pack is full." (A2 a); the button is greyed but still clickable to say why.
- **R9:** after buying into a pack, **Equip it** puts the item on that member; the replaced item goes into the pack.
- **R10:** the Buy tab shows the chosen member's worn gear and how the selected item compares with the slot; both update after Equip.
- **R3 (this step's part):** recipient kept across the panel round trip; the offer ends if its item moved.
- **Layout (design §4.3, frame coordinates):** for a gear line (not runes, not goods) the details column (x 466–696, from y 194) shows:
  - the item's name (14 px, gold);
  - "Into:" (11 px) and one button per member by name, then **Baggage**, each 74×20 at 10 px, three to a row from y 238 (seven buttons end by y 292);
  - the preview at 11 px below the picker (`buyPreview`); lines that would reach the refusal's top are cut, "…" ending the last line kept; the price line ("Costs N gold.") is always kept last (planner decision);
  - buttons stacked from the bottom: **Buy for N gold** (`confirm`) at y 432, **Equip it** (`equip`) at y 392 while an offer stands; the refusal above the top button, as `refusalAbove` places it for Goods.
- **Buying:** `buy(game, party, id, recipient === 'baggage' ? undefined : recipient)`; message `boughtMessage`; `world.coins`. Read `backpack.indexOf(null)` before buying to make the offer `{ from: 'backpack', party, member, index, itemId }`.
- **The Equip offer:** shown while its place still holds the item (`itemAt`) and the selected line is that item. Ends on another purchase, a change of recipient, or the item moving (pruned in `render()`). **Equip it** calls `equipFromPack`, sounds `ui.gear`, and says `equippedMessage(member, before, after, fell)` where `fell` is the ids added to the baggage by the call. Every item the post sells fits a slot any hero can fill, so Equip is offered for every purchase into a pack; strength shortfall and AP show in the preview but do not bar it.
- **Worn strip** under the Buy list at y 431, while a member is the recipient and the filter is a gear slot: the member's name, then 11 cells (20 px icons on a 24 px pitch, x 100 to 364) in `EQUIPMENT_SLOT_ORDER` (`wornStrip`); an empty slot a faint 18 px square; the selected item's slot outlined in gold. It sits between the pager (bottom 417) and a two-line message (top 446). After Equip the strip and the preview's "wears the …" line show the new gear; the selection stays.
- **Sounds:** `world.coins`, `ui.gear`, `ui.error` (`refusalCue`), `ui.click` for recipient picks. Existing cues only.
- Fits at 840×560. R11: no rule change; refactor guard unrecorded.

## Dependencies and prerequisites

- **Step 01 (C1)**:
  ```ts
  // src/game/tradingPost.ts
  /** `into`: a member's index, whose pack takes the item in its first empty space; left out, the baggage (as today). */
  export function buyRefusal(game: GameState, party: Expedition, itemId: string, into?: number): string | null
  export function buy(game: GameState, party: Expedition, itemId: string, into?: number): string | null
  // src/game/itemPlace.ts
  /** Puts the pack item at `place` on its member (`equipFromBackpack`, the party's baggage as the ground, hit points by 'share'). */
  export function equipFromPack(game: GameState, place: ItemPlace): string | null
  ```
  `buyRefusal` order: (1) today's checks unchanged (away, workshop-only tier, not sold, level); (2) with `into`, `party.members[into]` missing → `That hero is not in the party.`; (3) `backpack.indexOf(null) === -1` → `<name>'s pack is full.`; (4) the gold short (today's words). `buy` with `into` writes the item to `backpack[backpack.indexOf(null)]`. `equipFromPack` order: place not `from: 'backpack'` → `Only an item in a pack can be put on.`; stale (or unknown party) → `STALE`. No encampment check.
- **Step 02 (C2, C4)**:
  ```ts
  // src/scenes/forgeView.ts
  export function wornComparison(member: Character, item: Item): string[]
  // src/scenes/buyView.ts (Phaser-free)
  export type Recipient = number | 'baggage'
  /** Each member by name (id: its index), then { id: 'baggage', label: 'Baggage' }. */
  export function recipients(party: Expedition): Array<{ id: Recipient; label: string }>
  /** For a member, `wornComparison(member, item)`; for the baggage (null), `statLines(item)`; then "Costs N gold." (`buyPrice`). */
  export function buyPreview(item: Item, member: Character | null): string[]
  /** "Bought the <item> for N gold. It is in <name>'s pack." or "… It is in the baggage." */
  export function boughtMessage(item: Item, price: number, member: Character | null): string
  /** "<name> wears the <new> now; the <old> is in the pack." One clause per item taken off (gearChanges order); "in the baggage" for an id in `fell` (each id used once). No clause when nothing came off. */
  export function equippedMessage(member: Character, before: Equipment, after: Equipment, fell?: readonly string[]): string
  /** The 11 slots in EQUIPMENT_SLOT_ORDER: what the member wears there (id or null), and whether it is `selectedSlot`. */
  export function wornStrip(member: Character, selectedSlot: EquipmentSlot | null): Array<{ slot: EquipmentSlot; itemId: string | null; marked: boolean }>
  ```
- **Step 03 (C5)**: party column, `openPanel`, C key, `RESUME` → refresh column and `render()`; `render()` is where scene state is pruned. Probe has `party` and `frameRect`.
- **Step 04**: the Sell tab's queue, filter and probe fields (`rows[].owner`, `rows[].worn`, `messageTop`, …) exist; keep them working. `render()` already prunes the queue; add the offer's pruning beside it.
- Existing (inspected) in `src/scenes/TradingPostScene.ts`: `BUY_LIST_TOP` 194, `BUY_ROWS_PER_PAGE` 8, `pageY` (list top + rows × 24 + 18 → 404 for Buy), `drawDetails()`, `refusalAbove` placement for Goods, `onBuy(row)` (calls `buy(game, party, id)` and `act`), `act(refusal, done, keepSelection)`, `CONFIRMS` (greyed-but-clickable refusable buttons), item icon keys (`ITEM_ICON_KEYS`, `itemIcons.ts`, `iconTint`).

## Contract this step produces (C6, step 05 part — copy unchanged)

`TradingPostProbe`: `recipient: number | 'baggage'`; `recipients: Array<ButtonProbe & { id: number | 'baggage' }>` (empty unless a gear line is selected on Buy); `offer: string | null` (the offer's `placeKey`); `wornStrip: { member: number; cells: Array<{ x: number; y: number; slot: EquipmentSlot; itemId: string | null; marked: boolean }> } | null`; `previewBox: { top: number; bottom: number } | null`; `buttons` gain `equip`.

## Scope and implementation guidance

1. **Scene state:** `recipient: Recipient` (0 in `create`; if the party were empty, 'baggage'), `offer: ItemPlace | null` (null in `create`). In `render()`, before drawing, end the offer when `itemAt(game, offer)` is null.
2. **Details for a gear line** (`drawDetails` when `tab === 'buy'` and the row is an item): name, `drawRecipients()`, the preview (`buyPreview(item, member or null)`, cut to fit above the refusal, price kept), `confirm` and, while the offer is for this line's item id, `equip`. The refusal is `buyRefusal(game, party, id, into)`; place it above the top button. Runes and Goods details are unchanged.
3. **`onBuy`:** compute `into`, read the free index, call `buy`; on success set `offer` (pack) or null (baggage), message `boughtMessage`. A recipient change clears the offer.
4. **`onEquip`:** snapshot `{ ...member.equipment }` and the baggage length, call `equipFromPack`, compute `fell` from the baggage's new tail, message `equippedMessage`, `ui.gear`; clear the offer; keep the selection.
5. **`drawWornStrip()`** under the list at y 431 while the recipient is a member and `filter.slot` is a gear slot; the marked cell is `selected item's slot`.
6. **Tests.**
   - `src/scenes/TradingPostScene.test.ts`: the recipient defaults to 0; after a purchase into a pack, `buttons.equip.visible` is true and `offer` is the pack key.
   - `e2e/encampment.test.ts`:
     - **Update** "shows six facilities, the trading post built, and buys and sells there": the message is now "… It is in <first member>'s pack."; its sale part (from step 04) must sell the pack line (`pack:0:<index>`) or pick Baggage before buying.
     - **Update** "filters the trading post's wares…": its Sell-tab baggage expectations change if the purchases now go into a pack.
     - **#24 new:** pick the second member, buy a sword: the message names their pack; **Equip it**: `wornStrip.cells` shows the sword's id in `mainHand`, `details` include "<name> wears the <sword>:", `buttons.equip.visible` is false; buying again still works.
     - A full pack (plant 12 items) greys `confirm`, and a click says "<name>'s pack is full." with `ui.error`.
     - **#22 with an offer:** buy into a pack, open the panel by a portrait, move that item, Esc: `recipient` kept, `offer` null, Equip hidden.
     - **Layout at 840×560 and 1920×1080:** worst case — six members and Baggage, a two-hander (e.g. a greatsword) against worn armour or a weapon so the comparison is long, a two-line refusal (short gold with a long name, or full pack), Equip shown: `previewBox.bottom` ≤ `refusalBox.top` and `refusalBox.bottom` ≤ the top of `equip`; recipient buttons inside `frameRect`; the worn strip's cells lie between the pager (`buttons.prev`/`next` bottom) and `messageTop`.
   - `e2e/sounds.test.ts` "sounds a buy as coins…": the buy now goes into member 0's pack; cues unchanged. Update only if it reads the message.
7. **Docs (same commit):** `docs/reference/scenes.md` TradingPost paragraph: the recipient picker, buying into a pack, the full-pack refusal, Equip it and its message, the preview, the worn strip. `TradingPostScene` and `TradingPostProbe` doc comments.
8. Manual screenshots are step 06's.

Skill files: none needed.

## Verification

With the Node 26 prefix and runlog (`--label "step 05 engineer"`):

- `npx vitest run src/scenes/TradingPostScene.test.ts`; `npm test` (timeout 900); `npx vitest run scripts/simulate.test.ts` passes, unrecorded.
- `npm run test:browser -- e2e/encampment.test.ts e2e/sounds.test.ts` while iterating; `npm run test:browser` in full (timeout 2400) before committing. Every test passes.

## Completion criteria

- [ ] Buy tab behaves as design §4.3; C6 step 05 probes in place.
- [ ] Smoke and e2e tests above pass, including the worst-case layout and the panel round trip with an offer.
- [ ] `npm test`, refactor guard, full `npm run test:browser` pass.
- [ ] Reference doc and doc comments updated.
- [ ] Committed as "Town/shop step 05: buying for a member, Equip it and the worn strip"; index row done with the hash.

## Execution record

**Built.** `TradingPostScene` Buy tab, gear lines: name (fitted to one line), "Into:" and the recipient picker (`recipients`, 74×20 at 10 px, three a row centred from y 238, rows 22 apart, so seven end at y 292; names `cut`); the preview at 11 px (`buyPreview`, also the probe's `details`), cut from the end with "…" above the refusal, price kept; `confirm` at 432 and `equip` at 392 while the offer is this line's item; the refusal via `refusalAbove` (now a method) above the top button. State `recipient` (0 in `create`, kept by `show` and `RESUME`) and `offer` (pruned with `itemAt` in `render()`, ended by a new purchase or a new recipient). `onBuy` passes the recipient, reads the free index first, says `boughtMessage`; `onEquip` calls `equipFromPack`, `ui.gear` (`refusalCue`), `equippedMessage` with `fell` from the baggage's new tail, refreshes the column, keeps the selection. `drawWornStrip` under the list at y 431 (name, then cells centred x 110 + 24 i, edges 100–360; faint 18 px square for an empty slot; gold 22 px outline on the selected item's slot). Rune Buy details unchanged. `equip` is in `CONFIRMS`. Probes as C6 step 05. Docs: `docs/reference/scenes.md` (TradingPost paragraph, resume sentence, `gearCompare.ts` line), the class doc comment, `TradingPostProbe` comments.

**Tests.** Smoke (`TradingPostScene.test.ts`, "the trading post’s Buy tab for a member"): default recipient 0 and the picker; buy into Aldric's pack (offer `pack:0:<i>`, Equip visible), Equip puts it on (message, strip, details, offer null, selection kept); Baggage buys into the baggage and ends the offer, the pick kept across lines; a full pack greys Buy and says why. E2E (`encampment.test.ts`): "buys and sells there" (details are the comparison, message names the first hero's pack, sells the `offer`'s pack line); "steel hammer and steel helm" (Strength line by prefix, both purchases in `pack:0:*` on Sell); new describe "buying at the trading post for a member": second hero buy + Equip it (`ui.gear`, strip, details, buy again); full pack (`ui.error`); panel round trip with an offer moved (recipient kept, offer null, Equip hidden); worst-case layout at 840×560 and 1920×1080 (six heroes + Baggage, greatsword vs worn weapon, two-line gold refusal, Equip shown: preview above refusal above Equip above Buy, picker inside the frame, strip between the pager/list and the message). `sixAtHome` takes an optional stock. `sounds.test.ts` needed no change.

**Departures.** (1) Recipient row pitch 22 with centres from 238 (the design's "from y 238 … end by y 292" read as centres). (2) The gear name is cut to one line rather than wrapped, so "Into:" can sit at y 215. (3) The worst case keeps only one comparison line at 840×560 (shot `05-buy-offer-refusal.png`), as the cut rule allows.

**Runs** (label "town-party-shop 05 engineer"): smoke #1320 (19 passed); e2e subset #1322 (7 passed); `npm test` #1327 (3288 passed, refactor guard unrecorded, unchanged fixture); full `npm run test:browser` #1328: 221 passed, 3 failed on 60 s timeouts (character tier-2 node, debug fights any encounter, saves deletes the slot; load average ~21), rerun alone #1329: 3 passed. Screenshots (840×560): `.git/pr-review/town-party-shop/evidence/05-buy-picker.png`, `05-buy-offer-refusal.png`, `05-equipped.png` (scratch shot test #1326, deleted).

### Review round 1 (reviewer opus): 2 findings, both fixed

1. (blocking) The preview's cut dropped the strength shortfall. `drawPreview` now cuts the other comparison lines first (from the end), then Attack, AP and last Strength; the header and the price always stay; at 10 px (line spacing 1) when 11 px would cut one of those three; the preview runs from 4 px under the picker to 2 px above the refusal. The probe's `previewBox` gains `lines` (as drawn, before wrapping). Test first: the worst-case layout tests pick Brenna (short of the greatsword's strength) and assert her `Strength:` line is drawn before and after the purchase (red #1332, green #1335).
2. Recipient kept across a filter change and a Buy→Sell→Buy round trip: asserted in "buys a sword into the second hero’s pack…".

Screenshots retaken (#1336): `05-buy-picker.png` (all lines but Pierces, Strength last kept with "…"), `05-buy-offer-refusal.png` (header, Strength at 10 px, price; refusal, Equip it, greyed Buy).

### Review round 2 (reviewer opus): clean

Verified at a9879da4 against #1332/#1335/#1337/#1338. Commits: e4c41f8c (step), 897f4bdc (hash record), a9879da4 (round 1 fixes).
