# Step 01: Domain — buy into a pack, sell many, equip from a pack

[Index](index.md) · [Design](../../designs/town-party-shop.md) §5.1, §7 (Domain)

Suggested tier: **sonnet** (pattern-following domain work). Touches scenes: **no** (no e2e run needed).

## Objective

Add the three Phaser-free domain actions the town screens will call: buying into a member's pack, selling many items at once (worn gear included), and equipping an item from a pack. Each returns a refusal or null and checks everything before it changes anything. The simulator's calls (`buy` without `into`, `sell`) behave exactly as today.

## Requirements and context

- **R8 (#24):** a purchase goes into the chosen member's pack, or the baggage. A full pack refuses (user's choice, A2 a).
- **R6 (#23):** one sale of many items, all or nothing, for the sum of their sale prices. **R4:** worn gear can be listed and sold.
- **R9 (#24):** Equip puts a pack item on its member; the replaced item goes into the pack.
- **R11:** no rule of play changes. The refactor guard (`scripts/simulate.test.ts`) must pass **without re-recording**. `SAVE_VERSION` and `LOG_SCHEMA_VERSION` are unchanged.
- **Refusals contract** (root CLAUDE.md): every check before any change. **Hit points:** a worn change clamps by 'share' (`clampHp`).

## Contract this step produces (C1, copy unchanged)

In `src/game/tradingPost.ts`:

```ts
/** `into`: a member's index, whose pack takes the item in its first empty space; left out, the baggage (as today). */
export function buyRefusal(game: GameState, party: Expedition, itemId: string, into?: number): string | null
export function buy(game: GameState, party: Expedition, itemId: string, into?: number): string | null
/** What the post would buy; with `worn`, what the members wear too (member by member, worn then carried, then the baggage, as `allPlaces` orders). */
export function sellables(game: GameState, party: Expedition, worn = false): Array<{ place: ItemPlace; item: Item; price: number }>
/** Why the items at `places` cannot be sold together now, or null. */
export function sellItemsRefusal(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
/** Sells every item at `places` at once, worn ones included, for the sum of their `salePrice`s; all or nothing. */
export function sellItems(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
```

In `src/game/itemPlace.ts`:

```ts
/** Puts the pack item at `place` on its member (`equipFromBackpack`, the party's baggage as the ground, hit points by 'share'). */
export function equipFromPack(game: GameState, place: ItemPlace): string | null
```

- `buyRefusal` order: (1) today's checks unchanged (away, workshop-only tier, not sold, level); (2) with `into`, `party.members[into]` missing → `That hero is not in the party.`; (3) `backpack.indexOf(null) === -1` → `<name>'s pack is full.`; (4) the gold short (today's words). `buy` with `into` writes the item to `backpack[backpack.indexOf(null)]`; without `into` it is exactly today's `buy`.
- `sellItemsRefusal` order: (1) away (today's `notHere` words); (2) empty list → `Pick something to sell.`; (3) a place whose `party` is not `party.id`, or a repeated `placeKey` → `STALE`; (4) any place `itemAt` finds stale → `STALE`.
- `sellItems` adds `sum(salePrice(item))` to `world.stock.gold`, then removes backpack places (set to null), worn places (`removeAt`, which clamps by 'share'), then baggage places in descending index.
- `equipFromPack` order: place not `from: 'backpack'` → `Only an item in a pack can be put on.`; stale (or unknown party) → `STALE`. No encampment check. `sell` is unchanged (worn still refused) for the simulator.

## Dependencies and prerequisites

None. Existing code (inspected):

- `src/game/tradingPost.ts`: `buyRefusal(game, party, itemId)`, `buy` (pushes into `party.baggage`), `sellables(game, party)` = `allPlaces(game, party, false)` mapped with `salePrice`, `sell(game, place)` (refuses worn with "Take it off before selling it."), `notHere(world)`, `salePrice`, `atEncampment` (buildings.ts), `spend`.
- `src/game/itemPlace.ts`: `ItemPlace` (baggage | worn | backpack, each with `party` and `itemId`), `placeKey`, `STALE`, `itemAt`, `removeAt` (worn: `changeWorn` → `clampHp` 'share'; baggage: `splice`; backpack: null), `allPlaces(game, party, worn = true)`.
- `src/character/character.ts`: `equipFromBackpack(character, index, ground, into?, hpRule = 'share')` swaps the replaced item into the pack, stows the other hand for a two-hander and drops it on `ground` when the pack is full, then `clampHp`. Returns false for an empty space. `BACKPACK_SIZE` is 12, `null` marks an empty space.
- Import cycles: `tradingPost.ts` already imports `itemPlace.ts`; `itemPlace.ts` may import `equipFromBackpack` from `character.ts` (it already imports `clampHp`, `maxHp`). Call nothing across a cycle at module load.

## Scope and implementation guidance

1. **Tests first**, in `src/game/tradingPost.test.ts` and `src/game/itemPlace.test.ts` (both exist; follow their fixtures, e.g. `newGame` at home):
   - **Buying (#24):** `buy(…, into)` puts the item in that member's first empty pack space (a pack with an earlier `null` after a filled one) and spends the price; the baggage is untouched. Without `into` the existing tests stand unchanged. A full pack (`<name>'s pack is full.`) and an unknown member (`That hero is not in the party.`) are refused with the game deep-equal before and after. Check the order: away beats full pack; full pack beats short gold.
   - **Selling (#23):** `sellItems` sells a baggage, a pack and a worn item together; gold rises by the sum of `salePrice`. Baggage indices 0 and 2 sold together remove exactly those two (index 1 remains). A worn armour with a Life rune (find an existing Life-rune fixture in the tests, or embed `life1` via the item's `runes`) lowers the wearer's hit points by the share rule. An empty list, a duplicate place, another party's place, a stale place, and being away are each refused with the game deep-equal (`structuredClone` before, `toEqual` after). `sellables(…, true)` includes worn gear; `sellables(…)` does not.
   - **Equipping (#24):** `equipFromPack` swaps the worn item into the pack space; a two-hander stows the off hand into the pack, and into the baggage when the pack is full; a Life-rune item moves hit points by share; a stale place and a non-pack place are refused, game unchanged.
2. **Implement** C1 exactly. In `sellItems`, call `sellItemsRefusal` first; compute the gold from the items found before removing anything; remove in the order backpack, worn, baggage (descending index) so indices stay valid.
3. **Docs:** in `docs/reference/game.md`, the `tradingPost.ts` paragraph (around line 262 and the selling/buying bullets): buying into a member's pack (`into`, its two refusals), `sellItems`/`sellItemsRefusal` (all or nothing, worn gear sold through `removeAt`, the refusal order), that `sell` still refuses worn gear for the simulator, and `equipFromPack` in the `itemPlace.ts` description. Update the `tradingPost.ts` file doc comment ("buys whatever the party carries but does not wear") to say the screen's sale can include worn gear.
4. **Exclusions:** no scene change; no change to `scripts/` (the simulator keeps `buy(game, party, id)` and `sell`).

Skill files: none needed (this adds no content). For the guard, `.claude/skills/yomi-balance/guards.md`.

## Verification

All with `PATH=/opt/homebrew/opt/node@26/bin:$PATH` and through runlog (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 01 engineer" --timeout <s> -- …`):

- `npx vitest run src/game/tradingPost.test.ts src/game/itemPlace.test.ts` — new tests fail before the change, pass after.
- `npm test` (timeout 900) passes.
- `npx vitest run scripts/simulate.test.ts` passes, fixture untouched.
- **50-campaign check** (guards.md): before the change, on the base commit, and after it:
  `npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt` then `shasum -a 256 logs/guard-50.jsonl`. Record both hashes; expected identical. Run one simulation at a time.

## Completion criteria

- [ ] C1 implemented as written; domain tests for every §7 Domain bullet.
- [ ] `npm test`, refactor guard (unrecorded) pass; 50-campaign hashes identical and recorded.
- [ ] `docs/reference/game.md` and the `tradingPost.ts` doc comment updated.
- [ ] Committed as "Town/shop step 01: domain actions for buying into a pack, selling many and equipping"; index row set to done with the hash.

## Execution record

- Built C1 and `equipFromPack` as written; tests in `tradingPost.test.ts` and `itemPlace.test.ts` (red first: 16 failed, then 68 passed).
- 50-campaign check: baseline (runlog #1216) and after (#1225) both `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`: identical.
- `npm test` under outside load (#1217, #1226) failed only on 5 s timeouts (50 tests, then `loot.test.ts` rune roll alone); every file passed rerun alone (#1221, #1222 scenes, `TradingPostScene.test.ts` #1224-ish alone, `loot.test.ts` alone). `scripts/simulate.test.ts` passed unrecorded (in #1221). `tsc` clean.
- Deviations: none. Later steps: `sellItems` removes in the order backpack, worn, baggage (highest index first); `sellItemsRefusal` checks away first, then empty list.
- Review round 1 (sonnet): clean; `npm test` passed in full (#1228 at 4a413af9). One nit fixed: reflowed the `tradingPost.ts` doc comment.
