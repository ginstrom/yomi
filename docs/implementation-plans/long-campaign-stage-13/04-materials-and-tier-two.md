# Step 04: Materials and tier 2 in the simulator

[Index](index.md) · [Design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) §5.1, §5.2, §5.6, §6 · [Log](log.md)

**Difficulty: opus / opus.** This is the first step that moves play. It changes the simulator's home-visit policy in several places that interact, such as gold spent on buildings against gold left for gear, and the hall errand's timing. It runs up to four measured trials whose keep rules need judgement. The reviewer checks policy order, gating and the guard regime, so it matches the engineer.

## Objective

The simulator's careful company buys the home materials it lacks for its buildings (trial A), and the post sells tier 2 from level 3. Trial B (a reorder) runs only if trial A starves gear. Trial C (a buy errand) is measured and kept only if it lifts the kit. Each change set is measured on its own with the **four** brief. The step ends by handing its table to the orchestrator; it does not tune.

## Requirements and context

- **S13-R3:** the trading post sells tier 2, at every grade, from level 3 (`TIER_TWO_LEVEL`). **S13-A3:** a level 3 post lists tier 2 gear at grades 1 to 3, and a level 2 post lists none.
- **S13-R8 (part):** the campaign uses R1 (buying) and R3 as §5.6 states, and records `goldOnMaterials`. The policy order is updated in `visitFacilities`' doc comment, `scripts/CLAUDE.md` and `docs/reference/simulator.md`. **S13-A8 (part):** the record shows `goldOnMaterials` > 0, and a seeded campaign raises the post past 1 without holding the Old Quarry.
- Design §5.6: tier 2 at post 3 needs no buying-rule change, because the "highest tier first" rule of stage 12 step 06 already buys it. `materialNeeds`' selling is unchanged, so nothing is sold to be bought back. Rumours have no simulator use. The waiting twin is unchanged and buys nothing (A5).
- Design §6, "a known risk": `contactErrand` turns on at post 4, and ungated it once moved the early game by 65 of 500. Reaching post 4 with bought silver brings it back. Keep `contactErrand` gated as it is now. Report the `Trade:` line's contacts and routes in `one` and `company` so step 07 can see whether the walks moved a band.

### Contracts consumed (from earlier steps; copied unchanged from the index)

**C1 (step 01):**
- `CampaignRecord` (`scripts/simulate.ts`) gains four numbers, set in `startCampaign` to 0:
  - `goldOnMaterials`: gold spent buying `POST_MATERIALS` at the post. It is 0 until step 04.
  - `runesExchanged`: exchanges made at the post. It is 0 until step 05.
  - `goldAtEnd`: the stock's gold when the campaign ends (`finishCampaign`).
  - `mindRunesUncast`: Mind runes taken as loot while `hasCaster(game)` is false, read just after the roll (in step 01 the roll is still after `autoAdvance`; step 05 moves it to just after `rewardVictory`, decision 4).
- `Trade` gains `goldOnMaterials` and `runesExchanged` (0 until steps 04 and 05). `carryOut`'s `'hall'` adds them to the record.
- `CampaignSummary` gains `avgGoldOnMaterials`, `avgRunesExchanged`, `avgGoldAtEnd` and `avgMindRunesUncast`.
- Printed directly after the `Tier-2 items bought:` line, N and G with `toFixed(0)`, M and K with `toFixed(1)`:

  ```
  Materials bought: <N> gold a campaign; runes exchanged: <M> a campaign
  Gold at the end: <G> a campaign; Mind runes found with no caster: <K> a campaign
  ```

**C2 (step 02), the parts used here:**
- In `src/game/buildings.ts`:
  - `POST_MATERIALS: readonly Material[]`, set to `['iron', 'timber', 'peat', 'silver', 'stone', 'salt', 'copper', 'crystal']`;
  - `MATERIAL_PRICE = 3`;
  - `shortfall(stock: Stock, cost: Stock): Stock`: each material of `cost` that `stock` lacks, by how much, gold included; empty when the stock affords the cost.
- In `src/game/tradingPost.ts`:
  - `buyMaterialRefusal(game, party, material: Material, amount: number): string | null` checks away, then a material not in `POST_MATERIALS`, then an amount that is not a whole number of at least 1, then gold below `MATERIAL_PRICE × amount`;
  - `buyMaterial(game, party, material, amount): string | null` spends the gold and adds the material to the stock. No time passes.

### Contracts produced (C3; copied unchanged from the index)

In `scripts/simulate.ts`:
- `purchasable(world: WorldState, cost: Stock): number | null`: the gold the cost needs, which is `cost.gold` plus `MATERIAL_PRICE` × the shortfall of each `POST_MATERIALS` material. It is null when a material outside `POST_MATERIALS` is short. Affordable means the figure is at most the stock's gold.
- `buyAndRaise(game, party, cost: Stock | null, raise: () => string | null, trade: Trade): string | null`. When `cost` is null or `purchasable` refuses, it returns a refusal and changes nothing. Otherwise it buys the shortfall (`buyMaterial`), adds the gold to `trade.goldOnMaterials`, and returns `raise()`.
- **Trial A:** every building step of the home visit raises through `buyAndRaise`, in today's order. That is the hall in `visitGuildHall` (which gains a last parameter `trade: Pick<Trade, 'goldOnMaterials'>`; `carryOut`'s `'hall'` passes one and adds its gold to `record.goldOnMaterials`), the post, workshop and infirmary in (5), the Lodge in (5), and the shrine in (8). `hallErrand` reads `purchasable` in place of `canAfford` for the hall's next level. `materialNeeds`' selling is unchanged.
- **Trial B** (decision 7): (5) raises the post with buying only up to `TIER_TWO_LEVEL`. The other buildings in (5) raise from the stock alone. A new step 7b, after (7), raises the rest with buying.
- **Trial C:** `buyErrand(game: GameState, party: Expedition): boolean` is true when the post, raised by buying if need be, sells a higher tier of every member's main-hand family than the one worn, and `purchasable` gold pays for the raise plus tier 2 grade 1 of each. It sits in `decide`'s `errand()` after `hallErrand`, under `world.threatened.length === 0`.
- `TIER_TWO_LEVEL` (`tradingPost.ts`) becomes **3**.

Step 07 reads C3: its offsets include `MATERIAL_PRICE` up, `TIER_TWO_LEVEL` back to 4, trial B's order, leaving the hall's purchases out of trial A, and dropping trial C.

### The guard regime (C7; the rows for this step)

| Steps | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| start, 01 to 03 | green (01 added C1's fields, records only) | `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`, identical through 03 |
| **04** | **its first commit** puts the `it` of `describe('the refactor guard')` (`scripts/simulate.test.ts`) under `it.skip`, with the comment `Skipped in stage 13 steps 04 to 06 while the change sets move play; re-recorded and restored in step 07.` | moves; each kept change's hash goes in `log.md`, and is not a reference |
| 05, 06 | stays skipped | moves, recorded the same way |
| 07 | re-recorded once and restored | re-recorded |

Do not edit `GUARD_RECORDS` or `GUARD_EVENTS_SHA256` in this step. The policy snapshot (`src/engine/policies.test.ts`) must stay green: this step changes no foe. If it fails, that is a stop rule.

Other simulator tests that pin behaviour may fail because play moved, for example "lets the careful company open routes it could not open from a level 1 post". Fix each one as a behaviour test, keeping what it asserts and adjusting its setup or figures, and give the reason in its title or comment. Never weaken a test only to make it pass.

## Dependencies and prerequisites

- **Steps 01 to 03 done.** C1's fields and lines exist and print 0 for materials. C2's `POST_MATERIALS`, `MATERIAL_PRICE`, `shortfall`, `buyMaterialRefusal` and `buyMaterial` exist with tests. The post's screen (03) is in. Step 01's baseline figures are in `log.md`. Trial B's trigger and trial C's keep rule compare against them (`long`'s gold on gear and `Kit at 10`).
- `node_modules` installed (step 01 ran `npm ci`). Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Work only in `/Users/ryan/personal/yomi-stage-13`. Run no simulation anywhere else, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`, the Trade and Gear bullets).

**Inspected paths (at `c3c223f`):**
- `scripts/simulate.ts`:
  - `hallErrand` (about line 685) uses `canAfford(world.stock, cost)` for the hall's next level;
  - `visitGuildHall` (about 707) runs `while (… upgradeGuildHall(game, party) === null)`;
  - `visitFacilities` (about 1253) holds the ordered list (1)–(8) in its doc comment, the `while (raiseTradingPost …)`, `upgradeWorkshop`, `raiseInfirmary` and `raiseLodge` loops of (5), the buying loop of (7), and `raiseShrine` in (8);
  - `decide`'s `errand()` (about 1680);
  - `carryOut`'s `'hall'` case (about 2200).
- `src/game/tradingPost.ts`: `TIER_TWO_LEVEL` (4), with `sells` and `sellingLevel` reading it, and `TRADING_POST_COSTS`' doc comment ("level 4 adds tier 2").
- `src/game/encampment.ts`: `TRADING_POST_GEAR` (by level − 1: plain, Fine, Masterwork, iron and steel) and the trading post's `effect` (`level >= 4 ? 'plain, Fine and Masterwork gear, in iron and steel'`). Both say tier 2 comes at 4.

**Changes, in commit order:**

1. **Skip the guard** (C7), in the step's first commit. That commit may be the same one as trial A's.
2. **Trial A** (change set (a)):
   - Add `purchasable` and `buyAndRaise` as C3 states, with domain tests in `scripts/simulate.test.ts`:
     - a cost short only in post materials gives gold plus 3 a unit;
     - a cost short in mithril (or any material outside `POST_MATERIALS`) gives null;
     - `buyAndRaise` buys exactly the shortfall, adds the gold to `trade.goldOnMaterials` and raises;
     - an unaffordable call changes nothing.
   - Route every building step of the home visit through `buyAndRaise`, in today's order. Keep the `while` shape ("as far as the gold allows") for each building:
     - the hall in `visitGuildHall`, up to `hallCap(parties)`;
     - the post, the workshop and the infirmary in (5);
     - the Lodge in (5), still capped by `lodgeCap`;
     - the shrine in (8).
   - The forge-first raise of the workshop in (4) runs only from a level 4 workshop, which the early campaign never reaches. Leave it as it is unless the reviewer finds a reason, and say what you decided.
   - `hallErrand` reads `purchasable(world, cost)` (at most the stock's gold) in place of `canAfford` for the hall's next level. The recruit branch keeps `canAfford(RECRUIT_COST)`.
   - `visitGuildHall` is called before `visitFacilities` and has no `Trade`: as C3 states, it gains a last parameter `trade: Pick<Trade, 'goldOnMaterials'>`, which `carryOut`'s `'hall'` passes and adds to `record.goldOnMaterials`.
   - `goldOnMaterials` flows from `Trade` to the record in `carryOut`, so the C1 line now prints more than 0.
   - Rewrite `visitFacilities`' doc comment list for the buying. Update `scripts/CLAUDE.md`'s policy-order line, which must stay one line, and the home visit's order in `docs/reference/simulator.md` "Campaigns".
   - Add a test for S13-A8's "raises the post past 1 without holding the Old Quarry". A seeded campaign, or a constructed home visit with gold and no stone, ends with `tradingPost` ≥ 2 and `goldOnMaterials` > 0.
3. **Change set (b):** set `TIER_TWO_LEVEL` to 3. Update:
   - `TRADING_POST_COSTS`' doc comment ("level 3 adds tier 2");
   - `encampment.ts`'s `TRADING_POST_GEAR` and the `effect` text, so that level 3 adds Masterwork gear and steel (tier 2) gear, reading `TIER_TWO_LEVEL` rather than a literal where practical;
   - the tests that pin the old level (`tradingPost.test.ts`, `encampment.test.ts`, any scene smoke test listing wares).
   Add S13-A3's test: a level 3 post lists tier 2 at grades 1 to 3, and a level 2 post lists none. The Market (level 4) keeps its income, rank 2 runes and routes. The simulator's buying rule needs no change.
4. **Trial B** (only if its trigger holds): the reorder of C3, as a revertible commit.
5. **Trial C:** add `buyErrand` as C3 states, with tests:
   - true with gold for the raise and tier 2 grade 1 of each main hand;
   - false when one member already wears that tier;
   - false while a held site is threatened.
   Hook it into `decide`'s `errand()` after `hallErrand`, under `world.threatened.length === 0`. Do this as a revertible commit.

**Exclusions:**
- No band, foe, encounter count, `SPAWN_DIVISOR`, Horror or `MATERIAL_PRICE` change. Offsets are step 07's.
- No change to `contactErrand`'s gate.
- No exchange policy (step 05) and no rest change (step 06).
- No `SAVE_VERSION` or `LOG_SCHEMA_VERSION` change.
- No edit to the refactor guard fixture.

## The trial sequence and its measurements

Each trial is one change set, measured by one `yomi-measure` brief (agent `yomi-measure`, in this worktree only, one run at a time). Give each brief a label: `s13-04a`, `s13-04b`, `s13-04B`, `s13-04C`. Before each brief, commit the change set (or leave it uncommitted for B and C until kept), and run the 50-campaign check (16 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

Record each hash in `log.md` as that change's hash, not a reference.

**The four brief:** `one`, `company`, `rl10`, then `long` (100), seed 1. It takes **about 13 min, up to 25**. Stage 12 step 08's unloaded times were `one` 156 s, `company` 159 s, `rl10` 350 s and `long` 69 s. Campaigns that build more may take longer.

**What each brief reports** (into `log.md`, one table a trial):
- the bands against `bands.md`: `one`, `company`, `rl10`, days and heroes dead from `one`;
- the `Trade:` line's contacts and routes for `one` and `company`;
- C6's readings from `long`:
  - post and workshop level at the end;
  - each role's `Kit at 10` main-hand tier and their mean, with runes worn at 10;
  - tier-2 items bought;
  - gold on gear (the `Trading post, workshop, infirmary` line);
  - `goldOnMaterials`, `goldAtEnd` and camp days;
  - the Source of 100;
- `rl10`'s `Kit at 10`;
- each run's wall time.

| Trial | Change | Brief and time | Rule |
| --- | --- | --- | --- |
| (a) | trial A (C3) | four, about 13 min (up to 25) | Kept: the approved rule. Commit with the figures. `goldOnMaterials` must be > 0 in `long`; if it is 0, the buying is not wired, so fix it before going on. |
| (b) | `TIER_TWO_LEVEL` 3 on top of (a) | four, about 13 min (up to 25) | Kept: the approved rule. Commit with the figures. |
| B | trial B on top of (b) | four, about 13 min (up to 25), **only if** the trigger holds | **Trigger (decision 7):** after (b), `long`'s gold on gear is below step 01's figure, or the `Kit at 10` mean tier is not above step 01's. **Keep** if its `Kit at 10` mean beats (b)'s; on a tie or less, revert and keep trial A. Record either way. |
| C | trial C on top of the kept of (b) and B | four, about 13 min (up to 25) | **Keep (decision 6, Q7)** if `long`'s `Kit at 10` mean of the three roles' main-hand tiers rises by **at least 0.2** against the same run without C (the kept (b) or B brief), and no role falls. Otherwise revert and record. A kept C is provisional: step 07 checks the early days after the rest change, and dropping C is its first offset for days above 297. Note the days `one` shows with C. |

The total is three or four briefs, **about 40 to 55 min (up to 100)**, plus four 50-campaign checks of about 16 s each.

**Stop and bring the figures back to the orchestrator** (index stop rules). Revert anything not kept and leave the tree clean when:
- a run fails, or takes more than twice its expected time (`one` or `company` past about 6 min, `rl10` past 12, `long` 100 past 5);
- any early run (`one`, `company`, `rl10`) shows `out of days` campaigns, a sign of a policy loop, for example a buy-and-sell cycle or an errand that never ends;
- a change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised;
- the policy snapshot fails.

Do **not** tune when a band is pushed out: this step measures. Bands out of range, and the contact errand's walks, are reported for step 07, which holds the bands, and for the user, who alone accepts out-of-band figures. Whatever the figures, the step ends by handing its tables to the orchestrator, which may stop the plan here.

## Verification

- `npx vitest run scripts/simulate.test.ts` covers `purchasable`, `buyAndRaise`, the A8 campaign test, `buyErrand` if kept, and the guard skipped. `npx vitest run src/game/tradingPost.test.ts src/game/encampment.test.ts` covers S13-A3 and the level text.
- `npm test` passes before every commit, through `runlog`. Its output shows the refactor guard as skipped and the policy snapshot green.
- `npm run build` passes before the commit that changes `src/` (change set (b)).
- `npm run test:browser -- -t "trading post"` runs if a scene test or e2e pins the wares at level 3 (read `e2e/CLAUDE.md` first). Otherwise it is not needed: this step changes no scene.
- The 50-campaign hash of each kept change is in `log.md`.
- `scripts/claudeMd.test.ts` passes, with `scripts/CLAUDE.md` within 8,000 bytes.

## Completion criteria

- [ ] The refactor guard is under `it.skip` with C7's comment, from the step's first commit. The fixture is unedited.
- [ ] C3 is in, as the index states: `purchasable`, `buyAndRaise`, trial A on every building step, `hallErrand` on `purchasable`, `TIER_TWO_LEVEL` 3, and B and C kept or reverted by their rules.
- [ ] S13-A3's test and S13-A8's materials parts pass. `long` shows `goldOnMaterials` > 0.
- [ ] `visitFacilities`' doc comment, `scripts/CLAUDE.md`'s policy line and `simulator.md`'s home visit match the kept order. The post's level texts say tier 2 from 3.
- [ ] `log.md` has a table for each trial with the figures and wall times listed above, its 50-campaign hash, and whether it was kept or reverted, with the reason.
- [ ] The index's task table shows step 04's status and commits. Each kept trial is committed as "Stage 13 step 04: <title>" with its figures in the message.
- [ ] The tables are handed to the orchestrator.

## Execution record

Resumed by a second engineer (opus) after a usage-limit stop at `09711f4` (trial A committed and measured, (b) uncommitted).

- **Trial A** (`09711f4`): measured before the stop (`logs/s13-04a-*`); figures written to `log.md` in `e0139ab`; its 50-campaign hash rerun at `09711f4` with (b) stashed (#561, `de82ebf5…`). `goldOnMaterials` 96 in `long`. The forge-first raise of the workshop in (4) is left as it was (it runs only from a level 4 workshop, which the early campaign never reaches).
- **(b)** (`d0e333d`): `TIER_TWO_LEVEL` 3; red checked with it at 4 (three tests fail), then green. Two price-list tests that pinned tier 2 at level 4 moved to level 3 (titles and a comment say so). `simulator.md`'s "tier 2 from level 4" updated. Gates `npm test` #565 (#564 failed on those two tests before the fix), build #567, 50-check #568 (hash identical to A's). Figures `03c31e8`.
- **Trial B** (`6552ba2`): its trigger held (Kit at 10 mean 1.07, not above step 01's 1.07). In (5) the post buys up to `TIER_TWO_LEVEL`, and the post past it, the workshop, the infirmary and the Lodge raise from the stock; 7b raises the four with buying after the gear. Two tests (one red under A), and the home-visit test's figures moved to B's. Kept: Kit at 10 mean 1.23 against (b)'s 1.07. Gates #570, `npm test` #572, 50-check #571 (`63b7967b…`). `visitFacilities`' doc comment, `scripts/CLAUDE.md`'s policy line (1,596 bytes) and `simulator.md`'s home visit match.
- **Trial C**: `buyErrand` with four tests (red, then green, #573), 50-check #574 identical to B's. Reverted: Kit at 10 mean 1.23, the same as B's (needs +0.2). Figures `ed79d14`.
- No stop rule fired: no early `out of days` (`long` with B and C shows 2 of 100, not an early run), no run past the raised 5x time (trial A's `one` 518 s and `rl10` 1454 s passed 2x under load), no version change, the policy snapshot green throughout.
- For later steps: the manual still says tier 2 comes at a level 4 post (`docs/manual/README.md`, the facilities table and "Tiers"): step 10's. `one` 296 and `company` 297 days sit at the days band's top. `rl10` is 370, on its floor. The contact errand stays gated at post 4; `one` and `company` show 0.42 contacts and no routes in every trial.
