# Step 04: one price for a material (R4, with R6 for its comments)

Index: [index.md](index.md) · Design: [refactor-change-cost.md](../../designs/refactor-change-cost.md), R4 and R6.

## 1. Objective

One function says what a unit of a material costs to buy: `unitPrice` in `src/game/tradingPost.ts`. The buy functions charge it, the trading post's Goods view shows it, and the simulator predicts with it and records the gold the stock actually lost, instead of working out `price * lack` a second time. Behaviour does not change.

## 2. Requirements and context

- R4 (design): `buyGood`/`buyMaterial` (`src/game/tradingPost.ts`, about lines 314 to 355) charge, `src/scenes/goodsView.ts` (`goodRows`, about lines 36 to 50) shows, and `unitPrice`/`buyAndRaise` in `scripts/simulate.ts` (about lines 789 to 840) predict the price and add up `goldOnMaterials` on their own. Fix: export a single `unitPrice(world, material): number | null` from `tradingPost.ts`, use it in all three places, and record the stock's real drop in gold in the simulator.
- R6 (design): a comment states the rule and why, never the plan step. Rewrite such comments in the code this step edits (listed in section 4).
- Every step preserves behaviour: the refactor guard's hash and records in `scripts/simulate.test.ts` must not change. Never edit `GUARD_EVENTS_SHA256` or the fixture records.

### Contract C1 (from the index, unchanged)

```ts
// src/game/tradingPost.ts
/** Gold a unit of `material` costs to buy now: `MATERIAL_PRICE` for a `POST_MATERIALS` one, else `GOOD_PRICE` for a good the Market Hall lists (`goodsForSale`), else null. */
export function unitPrice(world: WorldState, material: Material): number | null
```

After this step, `scripts/simulate.ts` has no `unitPrice` of its own; `purchasable` and `buyAndRaise` import it from `../src/game/tradingPost.ts`. Steps 05 to 09 move those two functions byte-identical into `scripts/campaign/buying.ts`, so this step fixes their final text.

### Departure from the design, recorded in the index

One price per material means a partner's good that the post also sells (Millbrook's `timber`, Saltmere's `salt`, see `PARTNERS` in `src/game/worldMap.ts`) costs `MATERIAL_PRICE` when bought as a good, because `POST_MATERIALS` comes first. Today `MATERIAL_PRICE` (`src/game/buildings.ts`) and `GOOD_PRICE` (`tradingPost.ts`) are both 3, so no charge, label or outcome moves. `GOOD_PRICE` then applies only to goods the post does not sell itself (mithril, elderwood, adamant).

### Expected effect: none

`goldOnMaterials` is a `CampaignRecord` field, so it is compared in the guard's records. `buyMaterial` takes exactly `MATERIAL_PRICE * amount` and `buyGood` `GOOD_PRICE * amount`, the same sums the simulator adds today (`price * lack`, `unitPrice` choosing the same seller as the dispatch). The real drop is therefore equal, so every record, the event hash, and the printed figures (`avgGoldOnMaterials` in `materialsLines`) stay the same. No simulator campaign run is needed.

## 3. Dependencies and prerequisites

- No step dependency (01 to 03 touch other files). Must land before step 05, which starts moving `scripts/simulate.ts`.
- Shared constraints (from the index):
  - Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored; lockfiles match).
  - Commands use the prefix `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; run long ones through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 04 <role>" --timeout <s> -- <cmd>`).
  - `tsc` is the lint (`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`: `import type` for types; imports carry `.ts` extensions). No `strict` in tsconfig.
  - Never run two simulations at once; none is needed here.
  - One commit at the end, message `Refactor change cost step 04: one price for a material`, no attribution lines, files staged by path. Do not push.

## 4. Scope and implementation guidance

Inspected paths; all exist today.

### `src/game/tradingPost.ts`

- Add `unitPrice` exactly as in C1. It already imports `MATERIAL_PRICE` and `POST_MATERIALS` from `./buildings.ts` and defines `GOOD_PRICE` and `goodsForSale`; place `unitPrice` after `goodsForSale`. Body, matching the simulator's precedence today:
  ```ts
  if (POST_MATERIALS.includes(material)) return MATERIAL_PRICE
  if (goodsForSale(world).some((o) => o.material === material)) return GOOD_PRICE
  return null
  ```
- `buyGoodRefusal` / `buyGood` and `buyMaterialRefusal` / `buyMaterial`: after each refusal's own checks that the material is sold (so the price is non-null), compute the charge as `unitPrice(world, material)! * amount` in place of `GOOD_PRICE * amount` / `MATERIAL_PRICE * amount`. Keep the refusal texts and their order. Update the two buy functions' doc comments ("for `GOOD_PRICE` gold a unit", "for `MATERIAL_PRICE` gold a unit") to say they charge `unitPrice`.
- If `MATERIAL_PRICE` becomes unused in a place, drop the import (`tsc` reports it).

### `src/scenes/goodsView.ts`

- `goodRows`: both the post rows and the partners' goods rows take `price` and the label's figure from `unitPrice(world, material)` (non-null for every row it builds: post rows are `POST_MATERIALS`, good rows come from `goodsForSale`). Drop the now-unused `MATERIAL_PRICE` / `GOOD_PRICE` imports. Labels stay identical ("Stone: 3 gold a unit", "Mithril, from Stonehollow: 3 gold a unit").
- This is a Phaser-free helper, not a scene; no e2e run is needed because no scene changes and every label and price is the same.

### `scripts/simulate.ts`

- Delete the private `unitPrice` (about line 789) and import `unitPrice` from `../src/game/tradingPost.ts` (add it to the existing tradingPost import line, about line 96).
- `purchasable`: unchanged logic, now calling the imported `unitPrice`.
- `buyAndRaise`: keep the dispatch `POST_MATERIALS.includes(material) ? buyMaterial(...) : buyGood(...)` and the throw on refusal. Replace `trade.goldOnMaterials += price * lack` with the stock's real drop: read `const before = world.stock.gold ?? 0` before the buy and add `before - (world.stock.gold ?? 0)` after it. The `price === null` throw may stay as a guard or go (`purchasable` already returned non-null); if `price` becomes unused, remove it rather than leave an unused local.
- R6 rewrites (comments only, in code this step touches):
  - `purchasable`'s doc: drop "(stage 13, widened in stage 14)"; state the rule (the gold `cost` needs, the short materials bought at `unitPrice`, null when one is not for sale).
  - `buyAndRaise`'s doc: say it adds the gold the stock lost to `trade.goldOnMaterials`.
  - `Trade.goldOnMaterials` (about line 855): replace "Stage 13: gold spent buying materials, and exchanges of runes made (0 until steps 04 and 05)" with the rule (gold spent buying short materials at the post or the Market Hall; runes exchanged).
  - `CampaignRecord.goldOnMaterials` (about line 534): replace "Stage 13: gold spent buying `POST_MATERIALS` at the post (0 until step 04)" with the rule; it now covers partners' goods too.
- Touch nothing else in `simulate.ts`: steps 05 to 09 move it byte-identical.

### `docs/reference/game.md`

- The trading post paragraph (about line 247) may name `unitPrice` as the one price a material is bought at; keep it short. Optional if the paragraph says nothing about buy prices.

### Exclusions

- No change to `MATERIAL_PRICE`, `GOOD_PRICE` or any other constant; no change to selling (`sellMaterial`, `salePrice`), runes, or `scripts/simulate.test.ts`'s expectations.
- Skills: none of `.claude/skills/yomi-add-content/` applies; `yomi-balance` only for the guard's meaning (`.claude/skills/yomi-balance/guards.md`), nothing to re-record.

## 5. Verification

- New tests in `src/game/tradingPost.test.ts` for `unitPrice`: a post material (e.g. `stone`) is `MATERIAL_PRICE`; a listed partner good not sold by the post (e.g. `mithril` with Stonehollow contacted and a post at `GOODS_LEVEL` or more, built as the file's existing goods tests build it) is `GOOD_PRICE`; `timber` with Millbrook contacted is `MATERIAL_PRICE` (the post comes first); an unsold material (e.g. `mithril` with no partner contacted, or below `GOODS_LEVEL`) is null. Existing buy tests stay green unchanged.
- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npx vitest run src/game/tradingPost.test.ts src/scenes/goodsView.test.ts` green.
- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npx vitest run scripts/simulate.test.ts` (about 1.5 min; runlog `--timeout 600`): all pass, the guard's hash and records unchanged, every `goldOnMaterials` expectation (30, 45, 60, 0 …) unchanged.
- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm test` (about 2 min; runlog `--timeout 600`) green.
- `grep -n "unitPrice" scripts/simulate.ts` shows only the import and calls, no definition; `grep -nE "stage 1[34]|step 0[45]" ` over the rewritten comments finds nothing.

## 6. Completion criteria

- [ ] `unitPrice` exported from `src/game/tradingPost.ts` with C1's signature and doc; the four buy functions, `goodRows`, `purchasable` and `buyAndRaise` use it; the simulator's private copy is gone.
- [ ] `buyAndRaise` records the stock's real drop in gold.
- [ ] The four R6 comments rewritten.
- [ ] `unitPrice` tests added; `scripts/simulate.test.ts` passes with the hash and records unchanged; `npm test` green (runlog IDs in the execution record).
- [ ] Committed as `Refactor change cost step 04: one price for a material`; step 04's status and commit hash updated in [index.md](index.md). Step 05's moved-code check uses this commit as its base: note the hash in the execution record.

## 7. Execution record

Done. `unitPrice` added to `tradingPost.ts` and used by the four buy functions, `goodRows`, and the simulator (`purchasable`; `buyAndRaise` records the stock's real gold drop and no longer reads a price). Four `unitPrice` tests added. Four R6 comments rewritten. Guard run: `scripts/simulate.test.ts` 276 passed, hash and records unchanged; `npm test` 3210 passed. Runlog IDs are in the report. Deviation: `MATERIAL_PRICE`/`GOOD_PRICE`/`goodsForSale` imports dropped from simulate.ts; `docs/reference/game.md` left as is. Step 05's base is this step's commit.
