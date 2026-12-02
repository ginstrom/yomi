# Step 03: The tier-up pass and the workshop first

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §4, §5.1, §5.2, §6 (the order of measuring, items 3 and 4) · [Log](log.md)

**Difficulty: opus / opus.** This is the first step that moves the long campaign. It changes the home visit's spending order, where gold for buildings competes with gold for gear. Each of its two change sets is measured, and a moved hash calls for judgement: the early runs, and the guard re-recorded. The reviewer checks the gating (nothing changes below `TIER_TWO_LEVEL`), the order against the design, and the figures.

## Objective

At a home visit, once the post sells tier 2, every member is bought the cheapest higher-tier item of the worn family: every main hand first, then body armour, then shields (G1). After that, the workshop is raised before the post, both from the stock in (5) and with buying in (7b) (W1). G1 and W1 are each measured on `long` with the 50-campaign hash, and handed to the orchestrator.

## Requirements and context

- **S14-R1:** at a home visit with the post at `TIER_TWO_LEVEL` or above, the simulator buys, for each member in turn, the cheapest plain item of a higher tier of the worn item's family that the post sells and the gold affords. It does every main hand first, then every body armour, then every shield. This runs after the post is raised to `TIER_TWO_LEVEL` (step 5's first line) and before any other building is raised that visit. Below `TIER_TWO_LEVEL` the visit is exactly as today.
- **S14-A1:** a seeded home visit, with a party of three in tier 1, the post at 3 and 100 gold, buys three tier 2 main hands at grade 1 before any building is raised. With 50 gold it buys the first member's and then the second's, in party order, and no armour. A tier 2 main hand already worn is not replaced. With the post at 2, the visit's purchases and raises equal today's on the same state. **Index decision 8:** choose the gold amounts from the actual prices of the party's families; the design's 100 and 50 assume a steel longsword at 30 gold. Keep what each clause asserts.
- **S14-R2:** in step 5 (from the stock) and step 7b (with buying), the workshop is raised before the trading post. The post's raise to `TIER_TWO_LEVEL` keeps its place first in step 5.
- **S14-A2:** a seeded visit holding the stone for both and the gold for one raises the workshop, not the post.
- **Why (design §4):** the visit spends its gold on buildings before gear. The tier-2 visit buys nothing, and level 10 comes about 110 days after the last visit. The prototype (`logs/s14-design/proto/sim.ts`, flags `G1` and `W1`; outputs `g1.txt`, `g1w1.txt`) took `Kit at 10`'s mean from 1.20 to 1.53. W1 added nothing to the kit and is kept for the workshop. The prototype guides; it is not the acceptance.
- **The early guard (design §5.1, §5.2):** `one` and `company` end with the post at 1.3. Stage 13 found no early 50-campaign post reaching 3, so the hash should be identical. W1 reorders only raises that both fit.

### Contracts consumed (copied unchanged from the index)

**C1 (step 01):** the summary prints, directly after the last `Kit at …` / `Kit at …, forge-ready campaigns` pair:

```
Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: <X> of <Y> members (<Z> campaigns)
Workshop: level 2 by day <D2> (<n2> campaigns), level 4 by day <D4> (<n4> campaigns); at level 10: <W> (<n10> campaigns)
```

### Contracts produced (copied unchanged from the index)

**C2. The tier-up pass, G1.** In `scripts/simulate.ts`:
- `export const TIER_UP_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'armor', 'offHand']`.
- `export function tierUpGear(game: GameState, party: Expedition, trade: Trade): void`. For each slot of `TIER_UP_SLOTS`, then each member in party order:
  - skip a slot that is empty, has no `baseItem` (enchanted), has no `family`, or whose `buyPrice(craftedItem(base, worn.grade ?? 1))` is null (forged);
  - from `wares(world, { family: worn.family })`, take the items whose tier (`tier ?? 1`) is above the worn base's;
  - pick the cheapest whose `buyPrice` is at most the stock's gold, a tie going to the first listed;
  - `buy` it, pop it from the baggage and `wear` it, exactly as step 7 of the visit does;
  - add its price to `trade.goldOnGear`, 1 to `trade.tierTwoBought` if it is tier 2, and `wear`'s gold to `trade.goldOnRunes`.
- `visitFacilities` calls it right after `while (world.tradingPost < TIER_TWO_LEVEL && buyAndRaise(…))`, only when `world.tradingPost >= TIER_TWO_LEVEL`. Below `TIER_TWO_LEVEL` the visit is exactly as before.

**C3. The workshop before the post, W1.** `visitFacilities`' building order becomes:
- **(5)** the post raised to `TIER_TWO_LEVEL` with buying (first, unchanged); `tierUpGear` (C2); G2's `afterTierUp` if kept (C5); then, **from the stock**, the workshop, then the post, then the infirmary; routes; the Lodge from the stock.
- **(7b)** with buying: the workshop, then the post, then the infirmary, then the Lodge.

The doc comment's list, `scripts/CLAUDE.md`'s policy line and `docs/reference/simulator.md`'s home visit follow the kept order.

(C5's `afterTierUp` arrives in step 05. In this step, leave a clear place for it after `tierUpGear`; do not add the parameter.)

Step 04 builds on this order, step 05 adds G2 after `tierUpGear` and step 06 may lower `TIER_TWO_LEVEL` to 2, which moves G1's gate with it.

### The guard regime (C9; this step's rows)

| Steps | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| start (after 02) | green | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` |
| **03** | expected unedited and green. A kept change that moves it is **re-recorded in this step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`, as stage 13 did | expected identical. A kept change that moves it sets a **new reference**, written in `log.md`'s "Guard references", and this step also measures `one`, `company` and `rl10` |

The policy snapshot (`src/engine/policies.test.ts`) stays green; if it fails, stop. A simulator test that pins today's visit (for example the home-visit tests stage 13 trial B moved) may fail because the order changed. Fix each as a behaviour test, keeping what it asserts, and give the reason in its title or comment. Never weaken a test only to make it pass.

## Dependencies and prerequisites

- Steps 01 and 02 done. Step 01's `long` baseline is in `log.md` ("Step 01" and the "Trials" table): the `Kit at 10` mean 1.20 (1.1, 1.4, 1.1), workshop 1.6, post 3.2, threat 9 0.33, Source 0 of 100.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, and `levers.md`'s Trade and Gear bullets).

**Inspected paths (at `ca7cc4a`), all in `scripts/simulate.ts`:**
- `visitFacilities` (about line 1371), with its doc comment's numbered list (about 1343 to 1370):
  - the `TIER_TWO_LEVEL` raise is at about 1402, followed by the from-the-stock `raiseTradingPost`, `upgradeWorkshop` and `raiseInfirmary` loops;
  - step 7's buying loop (about 1418 to 1445) is the model for `tierUpGear`'s buy, pop and `wear`;
  - step 7b's four `buyAndRaise` loops are at about 1447 to 1450.
- `wear` (about 1031), `wares`, `buy`, `buyPrice` and `craftedItem` (imports at the top).
- The prototype's diff: `diff scripts/simulate.ts logs/s14-design/proto/sim.ts` shows the designer's G1 and W1 (behind `process.env.G1` / `W1`). Write the change cleanly, without flags.

**Change sets, in commit order:**
1. **G1:** add `TIER_UP_SLOTS` and `tierUpGear` as C2 states, and call it in `visitFacilities`. Update the doc comment's list (a new line between 5's first raise and the rest).
   - Tests (`scripts/simulate.test.ts`): S14-A1's four clauses on a constructed home visit, using `visitFacilities` or the smallest seam. Also test that armour is bought only after every main hand, and that an enchanted or forged main hand is skipped.
   - Measure G1 (below), then commit it with its figures.
2. **W1:** reorder (5)'s from-the-stock raises and (7b) as C3 states.
   - Test: S14-A2 (stone for both, gold for one: the workshop rises, the post does not).
   - Update `scripts/CLAUDE.md`'s policy line (it must stay one line) and `docs/reference/simulator.md` "Campaigns" (the home visit's order).
   - Measure W1, then commit it with its figures.

**Exclusions:** no change to `TIER_TWO_LEVEL`, prices, `WORKSHOP_COSTS`, the hall, errands or `purchasable` (steps 04 to 06). No band, foe or Horror change. No `SAVE_VERSION` or `LOG_SCHEMA_VERSION` change.

## Measurement

Each change set is measured by one `yomi-measure` brief (agent `yomi-measure`, in this worktree only, one run at a time). Labels: `s14-03-g1` and `s14-03-w1`. Before each brief, run the 50-campaign check (about 16 to 30 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

| Change | Brief | Rule |
| --- | --- | --- |
| G1 | **long** (`long` 100, seed 1; about 2 to 4 min). If the hash moved, add the **early** brief (`one`, `company`, `rl10`; about 17 min, up to 35) | Kept (approved policy) unless a stop rule fires |
| W1 on G1 | **long**; the **early** brief only if the hash moved | Kept (approved policy) unless a stop rule fires |

**What each brief reports,** as one table per change in `log.md` "Step 03", plus a row in "Trials":
- C8's readings from `long`:
  - `Kit at 10` per role and the mean, with runes worn at 10;
  - the workshop, post and infirmary at the end;
  - the `Workshop:` line's level-10 figure and days;
  - the `Tier up:` line, verbatim;
  - the threat 9 win rate;
  - tier-2 items bought, gold on gear and materials bought;
  - `Kit at 15` and the forge-ready share;
  - days and walking days (home);
  - the Source of 100 and `At the Source at 20`;
- the 50-campaign hash, identical or moved;
- the early bands, if run: `one`, `company`, `rl10`, and days and heroes dead from `one`;
- each run's wall time.

Compare G1 with step 01 and W1 with G1. The prototype's G1 and G1 + W1 columns (design §4.4) are a guide only.

**Stop and bring the figures to the orchestrator** (index stop rules), leaving the tree clean (committed kept work, nothing else), when:
- a run fails or exceeds twice its time;
- an early run shows `out of days`;
- a band is out (`one` outside 215 to 250, `company` outside 220 to 260, days outside 243 to 297, heroes dead above 2.0, `rl10` below 357). Report it; do not tune or accept it. Step 07 holds bands when the orchestrator directs;
- ~~the post at the end on `long` falls below 3~~ (report only from 2026-12-02: the user kept G1 at 2.8);
- a version would need raising, or the policy snapshot fails.

The step ends by handing both tables to the orchestrator. It does not tune.

## Verification

- `npx vitest run scripts/simulate.test.ts`: the A1 and A2 tests, the guard green (or re-recorded with the reason if a kept change moved it).
- `npm test` passes through `runlog` before each commit. `scripts/claudeMd.test.ts` passes, with `scripts/CLAUDE.md` within 8,000 bytes.
- Each change's hash is in `log.md` "Guard references".

## Completion criteria

- [ ] C2 and C3 are in, as the index states, with S14-A1 and S14-A2's tests.
- [ ] `visitFacilities`' doc comment, `scripts/CLAUDE.md`'s policy line and `simulator.md`'s home visit match the new order.
- [ ] `log.md` has a table for G1 and for W1, a row each in "Trials", and their hashes. A moved hash has the early figures and a re-recorded guard with the reason.
- [ ] Commits `Stage 14 step 03: the tier-up pass (G1)` and `Stage 14 step 03: the workshop first (W1)`, each with its figures in the message. The index's row 03 shows `done` with the commits.
- [ ] The tables are handed to the orchestrator.

## Execution record

### Round 1 (engineer, stopped at a stop rule)

- Baseline: `scripts/simulate.test.ts` 252 of 252 (runlog #670) at `d06cc7f`.
- G1 written test-first: 7 new tests (S14-A1's four clauses, slot order, armour after every main hand, enchanted and forged skipped) red for the expected reason, then green; the file 259 of 259 after re-pinning seven tests the order moved (runlog #671 red with 8, #672 green). Refactor guard unedited and green.
- 50-campaign hash moved: `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` (20 of 50, 257 days).
- `yomi-measure` (label `s14-03-g1`): `long` and the early brief; figures in `log.md` "Step 03".
- **Stop rule fired:** `long`'s post at the end 2.8 (< 3). G1 reverted, W1 not started, nothing committed but this record and `log.md`; hash after the revert `55585c22…598e7e` (identical). Patch kept at `logs/s14-03/g1.patch`.
- Decision needed (orchestrator/user): keep G1 despite the post (W1 or step 04's bought goods may restore it), or revert and re-plan. Status stays `in progress`.

### Round 2 (engineer, G1 kept by the user)

- The user (2026-12-02, feature record's decision log, `621493d`) kept G1 with `long`'s post at 2.8; the post floor of C8 and the stop rules is report only for this stage (index updated). G1 re-applied from `logs/s14-03/g1.patch`.
- G1 committed `b2a4756` (npm test #674 3185 passed, build #675; hash `5fc4a8f3…7533` set as the new reference; the refactor guard did not move, so not re-recorded; early runs identical, from round 1).
- W1 test-first: S14-A2 as two tests (from the stock; with buying in 7b), red ([2, 4] against [3, 3]) then green; `scripts/simulate.test.ts` 261 of 261 (runlog #676); `npm test` #677 had 4 load timeouts in untouched files (save, loot, company, encounters), rerun #679 3187 passed; build #678. Doc comment, `scripts/CLAUDE.md` (1,756 bytes) and `simulator.md` (5) and (7b) follow the order; a comment marks G2's place after `tierUpGear`.
- 50-campaign hash identical to G1's. `yomi-measure` `long` (`s14-03-w1`, 206 s): mean 1.53, workshop 1.5, post 2.6, threat 9 0.566, Source 1 of 100, 0 out of days (G1 had 2). Table in `log.md` "Step 03". No stop rule fired.
- Deviations: none beyond the user's decision (post floor report only).
- For later steps: step 04 starts from hash `5fc4a8f3…7533`; the post now ends at 2.6 on `long`.
