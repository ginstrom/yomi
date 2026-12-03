# Step 04: Bought goods for the workshop

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §5.5, §6 (the order of measuring, item 5) · [Log](log.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) widens two existing functions by one branch each, writes the tests the design names and hands one `long` run to `yomi-measure`. The reviewer (model unset) checks three things: that nothing changes below the Market Hall (post 5), that every reader of `purchasable` is accounted for, and the figures.

## Objective

When the stock is short of a material for a building, the simulator buys it from a contacted partner at the Market Hall, at `GOOD_PRICE` a unit, as a player would. This lets the workshop's level 4 be bought with Stonehollow's mithril (W2). Measured on `long`.

## Requirements and context

- **S14-R5:** `purchasable` and `buyAndRaise` also buy a good that `goodsForSale` lists, at `GOOD_PRICE` a unit through `buyGood`, where the post's materials do not cover a shortfall. A cost short of a material that neither sells stays unaffordable.
- **S14-A4:** `purchasable` with the post at 5, Stonehollow contacted and 20 mithril short gives the gold plus 60. With Stonehollow not contacted, or the post at 4, it gives null. `buyAndRaise` raises the workshop to 4, and `goldOnMaterials` counts the 60.
- **Design §5.5:** forging is unchanged. `forgeChoice` and `forgeErrand` still read the stock as it stands (Q3: no forge-material buying this stage). `materialNeeds` and `NEVER_SOLD` are unchanged, since bought goods are spent at once. No early post reaches 5, so nothing changes in the early runs.
- **Constants** (existing, unchanged): `GOOD_PRICE` 3 and `GOODS_LEVEL` 5 (`src/game/tradingPost.ts`). The workshop's level 4 costs 100 gold and 20 mithril. Stonehollow (good: mithril) stands at offset (58, 13).

### Contract produced: C4 (copied unchanged from the index)

- `purchasable(world, cost)`: for each material short, one in `POST_MATERIALS` costs `MATERIAL_PRICE` a unit. One that `goodsForSale(world)` lists (`o.material === material`) costs `GOOD_PRICE` a unit. Any other material makes the cost null. The signature is unchanged.
- `buyAndRaise`: each shortfall is bought from its source, `buyMaterial` for `POST_MATERIALS` and `buyGood` otherwise, and its gold (`MATERIAL_PRICE` or `GOOD_PRICE` × the lack) is added to `trade.goldOnMaterials`. The signature is unchanged.
- Every reader of `purchasable` sees the goods: `hallErrand` and every `buyAndRaise` call site. `materialNeeds`, `NEVER_SOLD`, `forgeChoice` and `forgeErrand` are unchanged.

### Contracts consumed

**C3 (step 03):** `visitFacilities`' building order becomes:
- **(5)** the post raised to `TIER_TWO_LEVEL` with buying (first, unchanged); `tierUpGear` (C2); G2's `afterTierUp` if kept (C5); then, **from the stock**, the workshop, then the post, then the infirmary; routes; the Lodge from the stock.
- **(7b)** with buying: the workshop, then the post, then the infirmary, then the Lodge.

The doc comment's list, `scripts/CLAUDE.md`'s policy line and `docs/reference/simulator.md`'s home visit follow the kept order.

So the workshop's level 4 is reached in (7b), with buying, before the post's later levels.

### The guard regime (C9; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **04** | unedited, green | **identical** to the reference in force after step 03 (`log.md` "Guard references") |

A moved hash means the change reached the early game, where no post reaches 5. Find the cause and stop with it. The policy snapshot stays green.

## Dependencies and prerequisites

- Step 03 done: G1 and W1 are committed, and their `long` table (the "G1 + W1" row of `log.md`'s "Trials") is this step's comparison.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `levers.md`).

**Inspected paths (at `ca7cc4a`):**
- `scripts/simulate.ts`: `purchasable` (about line 778) and `buyAndRaise` (about 795). `buyAndRaise` throws if a purchase is refused after `purchasable` allowed it; keep that assertion for both sources. Also `hallErrand` (about 700).
- `src/game/tradingPost.ts`: `goodsForSale(world)` (about 303; nothing below `GOODS_LEVEL`, only contacted partners that are not silent), `buyGoodRefusal` and `buyGood(game, party, material, amount)` (about 314 to 332).

**Changes:**
1. C4's branch in `purchasable` and in `buyAndRaise`, importing `goodsForSale`, `buyGood` and `GOOD_PRICE`. Update both doc comments.
2. Tests (`scripts/simulate.test.ts`), with S14-A4's cases:
   - post 5, Stonehollow contacted, 20 mithril short: the cost's gold plus 60;
   - Stonehollow not contacted: null;
   - post 4: null;
   - `buyAndRaise` on a level 3 workshop with 160 gold and no mithril (post 5, contacted) raises it to 4, and `goldOnMaterials` gains 60;
   - a cost short of a material no one sells stays null.
   Use the test file's existing helpers for contacting a partner. If none exists, set the contact the way `trade.ts`'s tests do.
3. Update `docs/reference/simulator.md` "Campaigns" (buying for buildings now includes the Market Hall's goods) and `scripts/CLAUDE.md`'s policy line if it names what is bought (keep it one line).

**Exclusions:** no forge-material buying (Q3). No change to `materialNeeds`, `NEVER_SOLD`, prices or the order. No version change.

## Measurement

One `yomi-measure` brief, label `s14-04`, in this worktree only, after the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

- The **long** brief: `long` (100, seed 1), about 2 to 4 min.
- **Report** in `log.md` "Step 04" (one table) and a "Trials" row (G1 + W1 + W2):
  - C8's readings: `Kit at 10` per role and the mean, with runes; the workshop, post and infirmary at the end; the `Workshop:` line (level 4's day and count, and the level-10 figure); the `Tier up:` line; the threat 9 win rate; tier-2 items bought; gold on gear; materials bought (it should rise where mithril is bought); `Kit at 15` and the forge-ready share; days and walking days; the Source of 100 and `At the Source at 20`;
  - the hash;
  - the wall time.
- **Kept** (approved policy) unless a stop rule fires. Compare with step 03's W1 row.
- This row is **G2's comparison** in step 05.

**Stop and report** (index stop rules) if a run fails or exceeds twice its time, if the hash moved, if the post at the end on `long` falls below 3, or if a version would need raising. The step ends by handing its table to the orchestrator. It does not tune.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, with the guard green.
- `npm test` passes through `runlog` before the commit.
- The hash is identical, and recorded in `log.md` "Guard references".

## Completion criteria

- [ ] C4 is in, as the index states, with S14-A4's tests.
- [ ] `simulator.md` (and `scripts/CLAUDE.md` if it names what is bought) is current.
- [ ] `log.md` has step 04's table, its "Trials" row and its hash.
- [ ] Commit `Stage 14 step 04: bought goods for buildings (W2)`, with the figures in the message. The index's row 04 shows `done` with the commit.
- [ ] The table is handed to the orchestrator.

## Execution record

- Code `e9e267c`: `unitPrice` (post materials `MATERIAL_PRICE`, listed goods `GOOD_PRICE`, else null) read by `purchasable`; `buyAndRaise` buys through `buyMaterial` or `buyGood`, same throw on refusal, and counts the gold in `goldOnMaterials`. Tests (`scripts/simulate.test.ts`, "the Market Hall's goods"): 100 + 60 at post 5 with Stonehollow contacted; null uncontacted, at post 4, and for adamant; workshop 3 to 4 with 160 gold, `goldOnMaterials` 60, gold 0; nothing changed when uncontacted. `scripts/CLAUDE.md` names no purchase detail, so unedited; `docs/reference/simulator.md` stage 13 "Buying" paragraph widened.
- `npm test`: first run (runlog #685) 7 timeouts under load average 7 to 9; the same files rerun passed but two more timed out under load; on a quiet machine `npm test` passed 112 files, 3192 tests. `npm run build` passes. 50-campaign hash `5fc4a8f3…7533`, identical.
- `long`: see log.md "Step 04": identical to W1's run, 212 s. No stop rule fired (post 2.6 is report only). No version change.

