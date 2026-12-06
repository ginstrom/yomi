# Step 02: Scene helpers — sale queue, buy view, worn comparison

[Index](index.md) · [Design](../../designs/town-party-shop.md) §4.2, §4.3, §5.2, §7 (Helpers)

Suggested tier: **sonnet** (pure functions to a fixed contract). Touches scenes: **no** Phaser code (helpers only; no e2e run needed, as `forgePreview`'s output is unchanged).

## Objective

Write the Phaser-free helpers the Sell and Buy tabs will draw from, with `domain` tests, and factor the forge preview's "X wears the …" comparison into a shared function.

## Requirements and context

- **R4/R5/R6/R7 (#23):** sale lines with owner words and the worn mark; filters; a queue toggled by click; a total; a warning naming worn items and wearers.
- **R8/R9/R10 (#24):** the recipient choices; the preview against what the member wears in the slot; the purchase and equip messages; the strip of worn gear.
- Design §4.2 list order under **All**: the baggage, then for each member in party order their pack and then what they wear (`EQUIPMENT_SLOT_ORDER`). A member's filter shows that member's pack and worn gear. Materials and Runes filters show no gear.
- Design §4.2 queue words: owner "baggage", "Aldric's pack" or "worn by Aldric"; list tag "baggage", "Aldric", "worn · Aldric"; warning "Aldric loses the Steel Longsword.", capped at 6 lines then "…and N more."; success "Sold 4 items for 84 gold."; prune "The sale lost N items that moved."
- Design §4.3 words: "Aldric wears the Iron Longsword:" + `compareLines`, or "Aldric wears nothing there:" + `statLines`; baggage: `statLines(item)`; "Costs 30 gold." last; "Bought the Iron Longsword for 12 gold. It is in Aldric's pack." / "… It is in the baggage."; "Aldric wears the Iron Longsword now; the Iron Shortsword is in the pack." with a stowed off hand named too, "in the baggage" if it fell there.
- Helper modules in `src/scenes/` imported by domain tests must not import Phaser at runtime (`src/scenes/CLAUDE.md`). Type-only imports use `import type`.
- R11: no rule change; the refactor guard passes unrecorded.

## Contracts this step produces (copy unchanged)

**C2. `src/scenes/forgeView.ts`:**

```ts
/** "<name> wears the <worn>:" and `compareLines(worn, item, ap, strength)`, or "<name> wears nothing there:" and `statLines(item, ap, strength)`; ap and strength from `memberNumbers(member)`, the slot `item.slot`. */
export function wornComparison(member: Character, item: Item): string[]
```

`forgePreview` uses it; its output is unchanged.

**C3. `src/scenes/sellQueue.ts`**, Phaser-free:

```ts
export interface SaleLine { key: string; place: ItemPlace; item: Item; price: number; owner: string; wearer: string | null }
/** Every gear line of the Sell tab: the baggage (by index), then member by member their pack (by index) and what they wear (EQUIPMENT_SLOT_ORDER). */
export function saleLines(game: GameState, party: Expedition): SaleLine[]
export type SellFilter = 'all' | 'baggage' | 'materials' | 'runes' | { member: number }
/** The gear lines a filter shows: all; the baggage's; a member's pack and worn; none under 'materials' or 'runes'. */
export function filterLines(lines: readonly SaleLine[], filter: SellFilter): SaleLine[]
/** The words right of a list line: "baggage", "<name>" (a pack item) or "worn · <name>". */
export function listTag(line: SaleLine): string
/** Adds `place` at the end, or takes it out if a place of the same `placeKey` is queued. */
export function toggleQueued(queue: readonly ItemPlace[], place: ItemPlace): ItemPlace[]
/** Keeps the places `itemAt` still finds; `dropped` counts the rest. */
export function pruneQueue(game: GameState, queue: readonly ItemPlace[]): { kept: ItemPlace[]; dropped: number }
/** The lines of the queued places, in queue order. */
export function queuedLines(lines: readonly SaleLine[], queue: readonly ItemPlace[]): SaleLine[]
export function queueTotal(lines: readonly SaleLine[]): number
/** "<wearer> loses the <item>." for each worn line in order; past 6, the first 6 and "…and N more." */
export function wornWarning(lines: readonly SaleLine[]): string[]
/** "Sold 4 items for 84 gold." ("1 item"). */
export function saleMessage(count: number, gold: number): string
/** "The sale lost 2 items that moved." ("1 item"). */
export function lostMessage(dropped: number): string
```

`key` is `placeKey(place)`. `owner`: `baggage`, `<name>'s pack`, `worn by <name>`. `wearer`: the name for a worn line, else null.

**C4. `src/scenes/buyView.ts`**, Phaser-free:

```ts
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

## Dependencies and prerequisites

- **Step 01** produces, in `src/game/tradingPost.ts`, `sellables(game, party, worn = false)`, which with `worn` true lists worn gear too, ordered member by member (worn then carried) then the baggage, each `{ place: ItemPlace; item: Item; price: number }` with `price = salePrice(item)`. `saleLines` calls `sellables(game, party, true)` and reorders: baggage first, then per member pack (index order) then worn (`EQUIPMENT_SLOT_ORDER`, from `src/inventory/inventory.ts`; `allPlaces` iterates `Object.entries(equipment)`, which is not that order).
- Existing (inspected): `src/scenes/forgeView.ts` (`memberNumbers`, `forgePreview` lines 90–106 build the comparison inline), `src/scenes/gearCompare.ts` (`statLines(item, ap = TYPICAL_AP, strength?)`, `compareLines(before, after, ap, strength)`), `src/game/itemPlace.ts` (`ItemPlace`, `placeKey`, `itemAt`), `src/character/character.ts` (`gearChanges(before, after)` → `{ slot, from, to }[]` in `EQUIPMENT_SLOT_ORDER`, `Equipment` type), `buyPrice(item)` in `tradingPost.ts`.

## Scope and implementation guidance

1. **Tests first:** `src/scenes/sellQueue.test.ts` and `src/scenes/buyView.test.ts` (new), and `src/scenes/forgeView.test.ts` (exists).
   - `saleLines`: order and owner words over a party with baggage items, a pack item and worn gear on two members; `wearer` set only for worn lines; `key === placeKey(place)`.
   - `filterLines` for each filter; `listTag` for the three kinds.
   - `toggleQueued` adds then removes; `pruneQueue` drops a place whose item moved (e.g. after `removeAt` of an earlier baggage index) and counts it; `queuedLines` keeps queue order.
   - `queueTotal`; `wornWarning` for 0, 1 and 8 worn lines (6 lines then "…and 2 more."); `saleMessage` and `lostMessage` singular and plural.
   - `buyPreview` for a member wearing something in the slot, a member wearing nothing there, and the baggage; the last line is "Costs N gold.".
   - `boughtMessage` both ways. `equippedMessage`: a plain swap; nothing replaced; a two-hander that stows a shield into the pack; and one where the shield fell to the baggage (`fell: ['<shield id>']`). Build `before`/`after` by calling `equipFromBackpack` on a test character.
   - `wornStrip`: 11 cells, ids and the marked slot; `null` selectedSlot marks none.
   - `forgeView.test.ts`: `forgePreview`'s existing expectations stand; add one for `wornComparison`.
2. **Implement** C2–C4. `forgePreview` replaces its two inline comparison lines with `...wornComparison(member, item)`.
3. No scene uses these yet; that is steps 04 and 05. `tsc`'s `noUnusedLocals` does not flag unused exports.
4. **Docs:** add `sellQueue.ts` and `buyView.ts` to `docs/reference/scenes.md`'s "Helper modules in detail" list (one line each), and mention `wornComparison` beside `forgeView.ts` there.

Skill files: none needed.

## Verification

With the Node 26 prefix and runlog (`--label "step 02 engineer"`):

- `npx vitest run src/scenes/sellQueue.test.ts src/scenes/buyView.test.ts src/scenes/forgeView.test.ts` — fail first, then pass.
- `npm test` (timeout 900) passes; `npx vitest run scripts/simulate.test.ts` passes, unrecorded.

## Completion criteria

- [ ] C2–C4 implemented as written, Phaser-free, with tests for every §7 Helpers bullet.
- [ ] `forgePreview` output unchanged (its tests pass untouched).
- [ ] `npm test` and the refactor guard pass; reference list updated.
- [ ] Committed as "Town/shop step 02: sale queue, buy view and worn comparison helpers"; index row done with the hash.

## Execution record

Engineer record: C2-C4 built as written (`wornComparison` in forgeView.ts, new sellQueue.ts and buyView.ts) with tests in sellQueue.test.ts, buyView.test.ts and forgeView.test.ts. Notes: the catalog has no `iron_longsword` id (the item named "Iron Longsword" is `iron_sword`); `EQUIPMENT_SLOT_ORDER` is head, neck, armor, cloak, mainHand, offHand, gloves, belt, boots, ring1, ring2. `equippedMessage` joins clauses with "; " ("... now; the A is in the pack; the B is in the baggage."). `forgePreview` tests untouched. Tests were written with the code, not watched failing first.
Final npm test: runlog #1231, exit 0, 3277 passed (includes the refactor guard).

Review follow-up: added the pruneQueue shift test and the duplicate-fell test; slotOf narrowed to worn lines. tsc and the three helper files: runlog #1235 , 28 passed.
