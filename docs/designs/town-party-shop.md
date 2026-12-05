# Party controls in town and a party-aware shop

GitHub issues [#22](https://github.com/ginstrom/yomi/issues/22), [#23](https://github.com/ginstrom/yomi/issues/23) and [#24](https://github.com/ginstrom/yomi/issues/24). Feature record: [`docs/features/town-party-shop.md`](../features/town-party-shop.md).

## 1. Purpose and status

In the game a "town visit" is a visit to the encampment, and the "shop" is its trading post. The issues name three gaps:

- **#22.** Inside the encampment there is no way to reach a hero's panel. The party column on the map lies dimmed and paused under the overlay. To change gear the player must leave, open the panel on the map, and come back in.
- **#23.** The post's Sell tab sells one item at a time. It never offers worn gear ("Take it off before selling it."). Selling a hero's old kit therefore takes many trips through the panel and many confirms.
- **#24.** Everything bought goes into the baggage. To put it on a hero, the player must leave the post and the encampment and open the panel on the map.

This design does three things:

- It puts the party's portraits in the encampment and the trading post, each opening the character panel over that screen and returning to it.
- It turns the Sell tab's gear into a sale queue: worn gear is included and marked, a total is shown, one button sells everything, and a confirmation names any worn gear and who wears it.
- It gives the Buy tab a recipient picker, an **Equip it** button for the item just bought, and a strip showing the recipient's worn gear.

**Status: ready for planning.** It has no blocking questions. Section 8 lists the assumptions the user may overturn.

## 2. Requirements and scope

| ID | Requirement | Issue |
| --- | --- | --- |
| R1 | The encampment and the trading post show the acting party's portraits in a column at the left, as the map does. | #22 |
| R2 | A click on a portrait, or the C key, opens the character panel (`Inventory`) on that member, over the screen it was opened from. Gear, skills and nodes can be changed there as on the map, with the baggage as the ground. | #22 |
| R3 | Closing the panel returns to the same screen in the same state: the encampment's selected facility; the post's tab, filter, page and sale queue, with gear then bought for the member the panel last showed (A1). Anything the panel changed is shown. | #22 |
| R4 | The Sell tab lists worn gear as well as carried gear. Each worn line is marked "worn" and names its wearer. | #23 |
| R5 | A click on a gear line moves it into the sale queue (the right column), and a click on a queued line moves it back. A queued worn item keeps its mark and wearer. | #23 |
| R6 | The queue shows its total, and one button sells the whole queue. The sale is all or nothing. | #23 |
| R7 | A sale that includes worn gear asks once for confirmation, naming every worn item and its wearer. | #23 |
| R8 | For gear, the Buy tab has a recipient picker: each party member, or the baggage. A purchase goes into the chosen member's pack, or the baggage. | #24 |
| R9 | After gear is bought into a member's pack, **Equip it** puts it on that member. The item it replaces goes into the pack. | #24 |
| R10 | The Buy tab shows the chosen member's worn gear, and how the selected item compares with what they wear in its slot. Both update after Equip, and the player can go on shopping. | #24 |
| R11 | The rules of play do not change. The simulator, balance and saves are untouched. | all |

**Quality constraints**

- Every screen fits at 840×560 (`MIN_GAME_SIZE`).
- Every new rule (selling worn gear, buying into a pack, equipping a bought item) is a domain action that returns a refusal and checks everything before changing anything. Hit points follow worn gear (`clampHp`, 'share').

**Non-goals**

- No party column in the guild hall, which shows faces already, or in the workshop (`Crafting`). The workshop is a follow-up (section 8, A6).
- The acting party cannot be switched inside the encampment.
- No queue for materials or runes. They keep today's one-line sale and the rune exchange.
- No change to prices, to what the post sells, or to the simulator's shopping.
- No new sounds or sprites.

**Acceptance criteria** are given with each requirement's verification in section 7.

## 3. Current system (inspected)

- **Encampment.** `src/scenes/EncampmentScene.ts` is an overlay over the paused `World`, opened by the footer's Enter button. A 720×524 frame is centred on the whole window (`overlayScale(width, height, …)`), with a full-screen 0.7 black backdrop that takes clicks. Its buttons are Build/Raise, Enter the …, and Leave (`BUTTON_W` 190; three fill the frame). Its entries are `scene.start`ed, not launched: `GuildHall`, `TradingPost` and `Crafting` each start `Encampment` again on close. Leave starts `World`, which saves.
- **Trading post.** `src/scenes/TradingPostScene.ts` uses a 720×520 frame, also centred on the whole window.
  - Layout: a list at x 24–444 and details at x 466–696; tabs at y 96; the Buy filter rows at y 130 and 156.
  - Lists: the Buy list starts at y 194 (8 rows), the Goods list at 160 (10 rows) and the Sell list at 122 (11 rows); rows are 24 px.
  - Below the details: the refusal at 380, confirms at 392 and 432, the message at 462 and Close at 495.
  - Every action calls `src/game/tradingPost.ts`:
    - `buy(game, party, itemId)` pushes into `party.baggage`.
    - `sellables(game, party)` lists `allPlaces(…, worn = false)`.
    - `sell(game, place)` refuses `from: 'worn'`.
  - The scene's `act()` plays `world.coins` or the error cue.
- **Where things live.**
  - Gold and materials: `world.stock`.
  - Items: in each `Character`'s `equipment` (11 slots, `EQUIPMENT_SLOT_ORDER`) and `backpack` (`BACKPACK_SIZE` 12, `null` for empty), and in the party's `baggage` (`Expedition.baggage`).
  - Runes: `game.runes`.
  - An `ItemPlace` (`src/game/itemPlace.ts`) names a baggage, worn or backpack place with the id expected there; `itemAt` refuses a stale one.
  - `removeAt` and `replaceAt` clamp the wearer's hit points on a worn change.
- **The character panel.** `src/scenes/InventoryScene.ts` takes `members: PanelMember[]`, `index`, `tab`, `canAdvance`, `groundTitle`, `exchange` and `resume: 'Battle' | 'World'`.
  - Its own `PartyColumn` sits at the left, and its 720×500 panel is laid out right of `PARTY_PANEL_W` (80).
  - On close it `scene.resume(resumeKey, { member })`.
  - `WorldScene.openPanel` launches it with `gearApCost: 0`, `ground: expedition.baggage`, `groundTitle: 'Baggage'` and `canAdvance: true`, and pauses itself. The C key opens it on the active member.
  - The gear hint is chosen by `resumeKey === 'World'`, and the Exchange button is shown only for `'World'`.
- **Equipping.** `equipFromBackpack(character, index, ground, into?, hpRule)` (`src/character/character.ts`) swaps the replaced item into the pack. It stows the other hand for a two-hander and drops it on `ground` when the pack is full, and ends with `clampHp`.
- **Buy preview precedent.** The workshop's Forge tab (`CraftingScene.renderForge`, `forgeView.ts`) already has a member picker: names, three to a row, 88×20 at 10 px. `forgePreview` compares the row's item with what the member wears in the slot (`compareLines`, `memberNumbers`).
- **The simulator** (`scripts/campaign/facilities.ts`, `gear.ts`) calls `buy(game, party, id)` (into the baggage) and `sell(game, { from: 'baggage', … })`. It never uses a scene.

## 4. Proposed behaviour

### 4.1 Party controls in town (#22)

- **The column.** The encampment and the trading post each draw a `PartyColumn` of the acting party's members (`this.expedition.members`) at the left, over their backdrop, as the panel does. Each frame is laid out in the space right of the column, `overlayScale(width - PARTY_PANEL_W, height, FRAME_W, FRAME_H)`, centred there, as `InventoryScene.layout` does.
  - At 840×560 the free width is 760, so both frames stay at 1x (fit 1.01). Each starts at x 100.
- **Opening the panel.** A click on a portrait opens the character panel on that member at once. Unlike the map, there is no "activate first" click, because nothing else in town uses an active member. The C key opens it on the member last shown (initially the first).
  - The panel opens with: `members` as on the map (`gearApCost: 0`, `ground: expedition.baggage`, `hpRule` 'share'); `groundTitle: 'Baggage'`; `canAdvance: true`; the tab chosen as the map chooses (Skills when points can be spent, else Character); no `exchange`; and `resume: 'Encampment'` or `'TradingPost'`.
  - The town scene pauses itself; the map stays paused under both.
- **Closing the panel.** It resumes the town scene with `{ member }`. On resume the town scene refreshes its column (hit point bars, the "+" mark) and redraws.
  - The trading post's redraw drops any queued item whose place is now stale (section 4.2) and the "Equip it" offer if its item has moved (4.3).
  - Nothing else is reset: the selected facility, tab, filter, page and queue stay. The recipient becomes the member the panel last showed (A1).
- **Leaving.** Leaving is unchanged: Leave starts `World`, which saves as it opens. Close returns to the encampment.

### 4.2 Selling from the party (#23)

**The Sell tab's layout.**

- **The filter.** A filter row at y 130 (the Buy tab's slot row), drawn with the existing `filterButton`, has these buttons:
  - **All**
  - **Baggage**
  - one button per member, by name (fitted with `fitText`)
  - **Materials**
  - **Runes**

  With six members there are ten buttons, each 67 px wide at 10 px. The tab opens on **All**.
- **The list** starts at y 160 and holds 10 rows a page; the pager sits at y 418. Under **All** the order is:
  1. the baggage
  2. for each member in party order, their pack and then what they wear (`EQUIPMENT_SLOT_ORDER`)
  3. the stock's materials
  4. the pouch's runes

  A member's filter shows that member's pack and worn gear. Materials and Runes show those rows alone.
- **A gear line** shows the icon and name and, right-aligned before the price, whose it is:
  - "baggage" (dim)
  - "Aldric" for a pack item (dim)
  - "worn · Aldric" in gold for a worn item, whose icon also gets a gold frame

  Queued lines are left out of the list: they have moved to the queue.

**The queue column** (x 466–696, from y 160) shows while no material or rune line is selected:

- **The heading:** "To sell: N items" (gold, 12 px). When the queue is empty it says "Click an item to add it to the sale."
- **Lines,** 30 px tall, two text lines each: the name at 12 px with its price at the right, and under it "baggage", "Aldric's pack" or "worn by Aldric" at 10 px, the worn one in gold beside a framed icon. There are 6 lines a page; past 6, a small ‹ › pager at y 376.
- **The total:** "Total: 84 gold" at y 404.
- **Sell all for 84 gold** (`sellQueue`) at y 432 (`CONFIRM_Y`), enabled while the queue is not empty.

**Clicks and hovers.**

- A click on a list line adds it to the queue. A click on a queued line puts it back. Both sound `ui.click`, and neither redraws more than `render()` does today.
- Hovering over a gear line, in the list or the queue, shows its details in a **hover pane** over the queue column (y 160–416): the name, whose it is, `statLines` (with the member's AP and strength for a member's item), and "Fetches N gold."
  - It is a separate container, built on `pointerover` and destroyed on `pointerout`, and never drawn by `render()`. A render under the pointer would otherwise rebuild the row and fire `pointerover` again.
- Clicking a material or rune line selects it as today. The column then shows today's details and buttons (Sell 2, Sell all, Sell one, Exchange two for one) in place of the queue. The queue comes back when the selection clears: Esc, a click on the same line, or a click on a gear line.

**Selling.**

- **Selling the queue.** If no queued item is worn, `sellItems` is called at once.
- **When worn gear is queued,** the column gives way to the confirmation, as the rune exchange does:
  - "Sell gear that is worn?" (gold, 14 px)
  - one line per worn item, in queue order: "Aldric loses the Steel Longsword." After 6 lines it ends "…and N more."
  - "The sale fetches 84 gold."
  - **Back** (`saleBack`) and **Sell** (`saleConfirm`), side by side at y 432

  Back returns to the queue. Sell calls `sellItems`. Esc acts as Back.
- **After the sale.**
  - Success: "Sold 4 items for 84 gold." with `world.coins`. The queue is emptied.
  - Refusal: the refusal is shown with `ui.error`, and the queue is left as it was.
- **Staleness.** Before each render the queue is pruned of places that no longer hold their item (`itemAt` null: changed in the panel, or by Equip). The message then says "The sale lost N items that moved." This is shown only when N > 0, and never replaces a refusal shown on the same click.

The empty-list text becomes "Nothing to sell." The old "worn gear must be taken off first" goes.

### 4.3 Buying for a member (#24)

For a gear line on the Buy tab (not runes or goods), the details column (x 466–696, from y 194) shows:

- The item's name (14 px, gold).
- **The recipient picker:** "Into:" (11 px) with one button per member (by name) and **Baggage** last. Each is 74×20 at 10 px, three to a row, from y 238; seven buttons take three rows and end by y 292.
  - The choice is the scene's. It starts on the first member and is kept across lines, filters and tabs while the post is open. On return from the character panel it becomes the member the panel last showed (user decision, 2026-12-06; see A1).
  - The probe's `recipient` is the member's index or `'baggage'`.
- **The preview** at 11 px from below the picker:
  - For a member: "Aldric wears the Iron Longsword:" then `compareLines(worn, item, ap, strength)`, or "Aldric wears nothing there:" then `statLines(item, ap, strength)`. This is `forgePreview`'s comparison, factored out (section 5.2).
  - For the baggage: `statLines(item)` as today.
  - The price line ("Costs 30 gold.") is last.
  - Lines that would reach the refusal's top are cut, with "…" ending the last line kept.
- **The buttons,** stacked from the bottom: **Buy for N gold** (`confirm`) at y 432, and **Equip it** (`equip`) at y 392 while an offer stands. The refusal sits above the top button, as `refusalAbove` places it for Goods.

**Buying.**

- The purchase calls `buy(game, party, id, recipient)`. The message is "Bought the Iron Longsword for 12 gold. It is in Aldric's pack." (or "… in the baggage.").
- A full pack is refused: "Aldric's pack is full." The button is greyed but can still be clicked to say why, as other refusals are.

**The Equip offer.**

- Bought into a member's pack, the item becomes the scene's **Equip offer**: its place, `{ from: 'backpack', member, index }`.
- **Equip it** shows while the offer's place still holds the item and the line selected is that item. The offer ends on another purchase, a change of recipient, or the item moving (pruned on render, as the queue is).
- **Equip it** calls `equipFromPack(game, place)`, sounds `ui.gear` and says "Aldric wears the Iron Longsword now; the Iron Shortsword is in the pack." The off hand stowed by a two-hander is named too, with "in the baggage" if it fell there. The words come from `gearChanges` before and after.
- Every item the post sells fits a slot any hero can fill. Strength shortfall and AP show in the preview but do not bar equipping, as in the panel. So Equip is offered for every purchase into a pack.

**The worn strip** (R10) runs under the Buy list at y 431, while a member is the recipient and the filter is a gear slot (not Runes or Goods):

- The member's name, then 11 slot cells (20 px icons on a 24 px pitch, from x 100 to 364) in `EQUIPMENT_SLOT_ORDER`.
- An empty slot is a faint 18 px square. The selected item's slot is outlined in gold.
- It sits between the pager (bottom 417) and a two-line message (top 446).
- After **Equip it** the strip and the preview's "wears the …" line show the new gear, and the selection stays. The player goes on shopping.

## 5. Technical design

### 5.1 Domain (Phaser-free, `domain` tests)

All three changes go in `src/game/tradingPost.ts` and `src/game/itemPlace.ts`. Each returns a refusal or null and checks everything before it changes anything.

```ts
// tradingPost.ts
/** `into`: a member's index, whose pack takes the item in its first empty space; left out, the baggage (as today). */
export function buyRefusal(game: GameState, party: Expedition, itemId: string, into?: number): string | null
export function buy(game: GameState, party: Expedition, itemId: string, into?: number): string | null

/** What the post would buy; with `worn`, what the members wear too (member by member, worn then carried, as `allPlaces` orders). */
export function sellables(game: GameState, party: Expedition, worn = false): Array<{ place: ItemPlace; item: Item; price: number }>

/** Why the items at `places` cannot be sold together now, or null. */
export function sellItemsRefusal(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
/** Sells every item at `places` at once, worn ones included, for the sum of their `salePrice`s; all or nothing. */
export function sellItems(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
```

**Buying.** `buyRefusal` checks in this order:

1. today's checks (away, not sold, level)
2. with `into`: no such member, "That hero is not in the party." (`party.members[into]` missing)
3. "<name>'s pack is full." (`backpack.indexOf(null) === -1`)
4. the gold short

`buy` with `into` writes the item into `backpack[backpack.indexOf(null)]`. The scene reads that index before calling, to make the Equip offer. Without `into`, `buy` behaves exactly as today.

**Selling.** `sellItemsRefusal` checks, in order:

1. away from the encampment (today's words)
2. an empty list, "Pick something to sell."
3. a place of another party, or a repeated place (by `placeKey`): `STALE`
4. any place that `itemAt` finds stale: `STALE`

`sellItems` then adds the gold, the sum of `salePrice(item)`, and removes:

- backpack places first (set to null; no index moves)
- worn places through `removeAt`, which clamps the wearer's hit points ('share')
- baggage places last, in descending index, so that earlier indices stay valid

`sell` stays as it is, worn refusal included, for the simulator and its tests. The scene no longer calls it for items.

**Equipping.**

```ts
// itemPlace.ts
/** Puts the pack item at `place` on its member (`equipFromBackpack`, the baggage as the ground, hit points by 'share'). */
export function equipFromPack(game: GameState, place: ItemPlace): string | null
```

`equipFromPack` refuses a place that is not `from: 'backpack'` ("Only an item in a pack can be put on.") and a stale place (`STALE`). It has no encampment check: equipping is free anywhere outside battle, as in the panel.

### 5.2 Scene helpers (Phaser-free, `domain` tests)

- **Proposed `src/scenes/sellQueue.ts`,** the Sell tab in plain data:
  - `SaleLine { key: string; place: ItemPlace; item: Item; price: number; owner: string; wearer: string | null }`. `owner` is "baggage", "Aldric's pack" or "worn by Aldric"; `wearer` is the name for a worn item.
  - `saleLines(game, party)` over `sellables(…, true)`, in the order of section 4.2.
  - `SellFilter = 'all' | 'baggage' | 'materials' | 'runes' | { member: number }` and `filterLines`.
  - `toggleQueued(queue, key)`.
  - `pruneQueue(game, queue) → { kept, dropped }`.
  - `queueTotal(lines)`.
  - `wornWarning(lines) → string[]` ("Aldric loses the Steel Longsword.", capped at 6 with "…and N more").
  - `saleMessage(count, gold)`.
- **Proposed `src/scenes/buyView.ts`,** the Buy tab's recipient in plain data:
  - `recipients(party) → Array<{ id: number | 'baggage'; label }>`
  - `buyPreview(item, member | null) → string[]`
  - `boughtMessage(item, price, member | null)`
  - `equippedMessage(member, before, after)` from `gearChanges`
  - `wornStrip(member, selectedSlot) → Array<{ slot; itemId: string | null; marked: boolean }>`
- **`forgeView.ts`:** the comparison lines of `forgePreview` ("X wears the …:" with `compareLines`, or "… nothing there:" with `statLines`) move to an exported `wornComparison(member, item)`. `forgePreview` and `buyPreview` share it, and `forgePreview`'s output is unchanged.

### 5.3 Scenes

**`EncampmentScene.ts`**

- `PartyColumn.preload` in `preload`. A `PartyColumn` of `this.expedition.members` in `create`, `column.layout(height)` in `layout()`, and the frame laid out right of `PARTY_PANEL_W`.
- `openPanel(index)` as in section 4.1. `keydown-C`.
- A `RESUME` handler that refreshes the column and calls `render()`.
- The probe gains `party` (the column's probe), as `World` and `Inventory` have.

**`TradingPostScene.ts`**

- The same column, layout, `openPanel`, C key and resume.
- Sell tab:
  - `rows()` for the Sell tab reads `saleLines` and the filter.
  - New state: `sellFilter`, `queue: string[]` (place keys), `queuePage`, `confirmingSale: boolean`, and `hover` with its container.
  - `drawQueue()`, `drawSaleWarning()`, `onSellQueue()`, `onConfirmSale()`.
- Buy tab:
  - New state: `recipient: number | 'baggage'` and `offer: ItemPlace | null`.
  - `drawRecipients()`, `drawWornStrip()`, `onEquip()`.
  - `onBuy` passes the recipient.
- `create` resets the new state. `render()` prunes `queue` and `offer` first.

**`InventoryScene.ts`**

- `resume?: 'Battle' | 'World' | 'Encampment' | 'TradingPost'`.
- The gear hint's `resumeKey === 'World'` becomes `resumeKey !== 'Battle'`, so town gets the map's wording.
- The Exchange button stays World-only.
- Nothing else changes: the panel already takes the members and the baggage as its ground.

**`src/testHook.ts`**

- `EncampmentProbe.party` and `TradingPostProbe.party` (the column).
- `TradingPostProbe`:
  - `rows[]` gain `worn: string | null` (the wearer) and `owner: string`.
  - `sellFilter`, `sellFilters` (buttons, with `filter`).
  - `queue: Array<ButtonProbe & { key; label; price; wearer: string | null }>` and `queueTotal`.
  - `saleWarning: string[] | null`.
  - `hoverDetails: string[] | null`.
  - `recipient`, `recipients` (buttons, with `id`).
  - `offer: string | null` (place key).
  - `wornStrip: { member: number; cells: Array<{ x; y; slot; itemId: string | null; marked: boolean }> } | null`.
  - `buttons` gain `sellQueue`, `saleConfirm`, `saleBack`, `equip`, `queuePrev`, `queueNext`.
- `InventoryProbe` is unchanged.

**Sounds:** existing cues only. `world.coins` for a purchase or sale, `ui.gear` for Equip, `ui.error` for a refusal (`refusalCue`), `ui.click` or `ui.tab` for picks, and `ui.back` for Back and Esc.

### 5.4 Contracts touched

| Contract | Effect |
| --- | --- |
| `SAVE_VERSION` | Unchanged. The queue, recipient and offer are scene state. Items, packs and baggage keep their shapes. |
| `LOG_SCHEMA_VERSION` | Unchanged. No battle event. |
| Balance | Unchanged. `buy` without `into` and `sell` behave as before, and the simulator calls nothing new. The refactor guard (`scripts/simulate.test.ts`) must pass unrecorded. No simulator run is needed. |
| Hit points | Worn sale through `removeAt` and Equip through `equipFromBackpack`, both 'share'. |
| Refusals | `buyRefusal`'s two new checks, `sellItemsRefusal` and `equipFromPack`, all checked before any change. |
| Assets | None new: portraits, item icons and cues already load in these scenes or in `Inventory`. Both scenes call `PartyColumn.preload`, as `Inventory` does. |

## 6. Consequences

- **The frames move.** The encampment and trading post frames move right by `PARTY_PANEL_W / 2` (40 px) at 1x. Every screenshot of them changes: `encampment.png` and all seven `trading-post*.png`. The e2e layout tests at 840×560 already measure against probes, not pixels, so they keep passing if the column leaves room. Section 4.1's arithmetic says it does.
- **Old flows change.** The Sell tab's old one-click flow for items goes, and so does buying into the baggage by default. The existing e2e tests that buy or sell gear at the post change: "buys and sells there" and "filters the trading post’s wares…" expect "It is in the baggage." and a click-then-confirm sale. The scene smoke test in `TradingPostScene.test.ts` changes too.
- **Selling worn gear is now possible,** and so is selling a hero's only weapon. R7's confirmation is the safeguard. No rule stops it, as no rule stops dropping it in the panel.
- **Saving.** A purchase or sale in town is saved when the map reopens on Leave, as today.
- **Rollback** is a code revert. Saves are unaffected.

## 7. Verification

**Domain** (`src/game/tradingPost.test.ts`, `src/game/itemPlace.test.ts`):

- **#24, buying:**
  - `buy(…, into)` puts the item in that member's first empty pack space and spends the price.
  - Without `into` the baggage is unchanged from today (existing tests stand).
  - A full pack and an unknown member are refused, with nothing spent.
- **#23, selling:**
  - `sellItems` sells baggage, pack and worn items together for the sum of `salePrice`.
  - Baggage indices 0 and 2 sold together remove exactly those two.
  - A worn Life-rune armour sold lowers hit points by the share rule.
  - An empty list, a duplicate, another party's place, a stale place, and being away are each refused with the game untouched (deep-equal before and after).
  - `sellables(…, true)` includes the worn gear.
- **#24, equipping:**
  - `equipFromPack` swaps the worn item into the pack.
  - A two-hander stows the off hand, which falls to the baggage when the pack is full.
  - A Life rune moves hit points by share.
  - A stale place, and one not in a pack, are refused.

**Helpers** (`sellQueue.test.ts`, `buyView.test.ts`, `forgeView.test.ts`):

- Line order and owner words; each filter's lines; toggle and prune.
- The total; the warning lines and their cap.
- `buyPreview` for a member and for the baggage. `forgePreview`'s output is unchanged.
- `equippedMessage`, including a two-hander's stowed shield.
- `wornStrip` marks.

**Scene smoke** (`TradingPostScene.test.ts`, jsdom):

- The Sell tab queues and unqueues a line.
- The Buy tab's recipient defaults to member 0.
- Equip shows after a purchase into a pack.

**E2E** (`e2e/encampment.test.ts`):

1. **#22.**
   - In the encampment, the probe's `party` shows the portraits. A click opens `Inventory` over a paused `Encampment`.
   - Equip a baggage item there, press Esc: `Encampment` is running with the same facility selected, and the portrait's bar is refreshed.
   - The same from the trading post's Sell tab, with an item queued: the tab, filter and queue are kept, and an item moved in the panel has left the queue with the message.
2. **#23.**
   - On the Sell tab a worn row carries `worn` with the wearer's name. Click it and a baggage row into the queue: `queueTotal` is the sum. Click the baggage row in the queue: it is back in the list.
   - **Sell all** shows `saleWarning` naming the item and wearer. Back keeps the queue. **Sell all**, then **Sell**: the gold rises by the total, and the hero's slot is empty (on reopening the panel).
   - A queue of carried gear only sells with no warning.
3. **#24.**
   - On Buy, pick the second member and buy a sword: the message names their pack. **Equip it**: `wornStrip` shows the sword in `mainHand`, the preview says they wear it, and **Equip it** hides. Buying again still works.
   - A full pack's Buy is greyed and says why.
4. **Layout at 840×560 and at 1920×1080.**
   - No overlap between the column and the frames (`party` boxes vs. the frame's left edge).
   - The worst-case Buy details: six members and Baggage, a two-hander against worn armour, a two-line refusal, and Equip shown. The preview's bottom stays above the refusal, and the refusal above the Equip button.
   - The worn strip lies between the pager and the message line.
   - Six queue lines, the pager and the total stay above **Sell all**.
5. **Run in full** after the scene changes: `npm run test:browser`.

**Refactor guard:** `npx vitest run scripts/simulate.test.ts` passes unrecorded.

**Docs:**

- **The manual** (`yomi-manual` skill):
  - "The encampment": the portraits open the panel.
  - "The trading post": the Buy bullet ("What you buy goes into the baggage; equip it from the character panel" becomes the recipient, **Equip it** and the worn strip). The Sell bullet ("Worn gear is not offered…" becomes the queue, the worn mark, the total, **Sell all** and the confirmation).
  - Screenshots: retake `encampment.png` and all `trading-post*.png`. Add `trading-post-sell.png`: a queue holding one worn item, and the warning.
- **References and guides:**
  - `docs/reference/scenes.md`: the Encampment, TradingPost, Inventory (resume) and party column sections, and the `overlayScale` list.
  - `docs/reference/game.md`: the trading post's buy into a pack, `sellItems` and selling worn gear.
  - `src/scenes/CLAUDE.md` scene data: `Inventory` resumes the town scenes too.
  - The `TradingPost` doc comment.

## 8. Open questions and assumptions

None blocks planning. Each is assumed as recommended; the user may overturn any.

| # | Question | Options | Recommendation (assumed) | What it changes |
| --- | --- | --- | --- | --- |
| A1 | Which recipient the Buy tab starts on | (a) the first member; (b) the baggage, as today; (c) the member last shown in the panel | (a): the issue wants buying for a member, and the choice is kept while the post is open. **Changed by the user on 2026-12-06:** it starts on the first member, then follows the hero whose portrait or panel was last opened in the shop (on return from the panel); the picker still chooses | One default, the e2e "buys and sells" test, and the manual's words |
| A2 | Buying into a full pack | (a) refuse ("Aldric's pack is full."); (b) fall back to the baggage and say so | (a): the refusal contract, and the player sees where the item goes | `buyRefusal`'s order and a test |
| A3 | How town reaches the party | (a) a portrait column in the encampment and the post; (b) a **Party** button only (no room for a 4th 190 px button in the encampment's row; it would need narrower buttons) | (a): the same control as the map and the panel | The frames' layout and every screenshot of them |
| A4 | Worn gear under the Sell tab's **All** | (a) listed, after each member's pack; (b) only under a member's filter | (a): the issue asks for worn gear in the list, marked | Page counts (about 4 pages for a full party) |
| A5 | Confirming a sale with worn gear | (a) one confirmation naming each item and wearer; (b) none | (a), as the issue suggests | The `saleWarning` step |
| A6 | Party column in the workshop too | (a) not now; (b) also `Crafting` | (a): out of the issues' scope. A follow-up issue if wanted | Nothing here |
| A7 | Offer "add the replaced item to the sale" after **Equip it** | (a) no; (b) yes | (a): the queue is a click away on the Sell tab | Nothing here |

**Risks**

- The Buy details column is tight at 230×240 px. The preview is cut to fit, and the worst case is an e2e assertion (section 7, item 4).
- The hover pane must be redrawn alone, not by `render()` (section 4.2), or hovering a row would loop.
