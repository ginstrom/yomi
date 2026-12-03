# Step 05: Trials G2 and G3

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §5.3, §5.4, §6 (the order of measuring, item 6), §8 risks · [Log](log.md)

**Difficulty: opus / opus.** This step runs two conditional trials, each with a keep rule. G2 reorders the hall's raise and guard forming across `carryOut` and `visitFacilities`. G3 adds an errand to `decide`. Both can move guards, walking and the early days. The reviewer checks the gating, the keep rule's arithmetic, and that a reverted trial leaves no code.

## Objective

Trial G2 raises the hall's levels past the party limit after the tier-up rather than before it. Trial G3 sends the vanguard home when the stock pays for every member's tier-2 main hand. Each is measured on the kept state before it and kept only by its rule (C11).

## Requirements and context

- **S14-R3:** trial G2. With the post at `TIER_TWO_LEVEL` or above, the hall's levels above `PARTY_HALL` (3, where `partyLimit` reaches 5) are raised after R1's pass instead of before it, and guards are formed after them. Below `TIER_TWO_LEVEL` the hall is raised as today.
- **S14-R4:** trial G3. `tierUpErrand(game, party)` sends the vanguard home when all of these hold: the post sells tier 2; some member's main hand is below tier 2; the stock's gold pays for every such member's cheapest tier-2 main hand together; and no held site is threatened.
- **S14-A3:** G2 and G3 each have a unit test of the rule. For G2: the hall's order at post 3 and at post 2. For G3: the errand is true at the gold, and false at a gold less, false with every main hand at tier 2, and false while a held site is threatened. Each trial's `long` figures are in `log.md`. A reverted trial leaves no code.
- **Design risks:** G2 delays the second party; fewer guards to promote means weaker replacement vanguards, and its keep rule watches threat 9 and the Source. G3 adds walking days (the prototype: about 13 more walking home) and is held to the days band. Stage 13's trial C, a similar errand, changed nothing and was reverted. G3 differs: it prices no post raise, and G1 now spends the gold on gear.
- The prototype's `G3` flag (`logs/s14-design/proto/sim.ts`, output `g1w1g3.txt`) gave +0.04 on G1 + W1. G2 was not prototyped.

### Contracts produced (copied unchanged from the index)

**C5. Trial G2: the hall past the party limit after the tier-up.**
- `export const PARTY_HALL = 3`: the hall level where `partyLimit` reaches 5 (`GUILD_HALL_LEVELS`).
- `visitGuildHall(game, party, parties, plans, trade, ceiling = hallCap(parties))`: a new last parameter that caps the raise.
- `visitFacilities(game, party, parties, target, afterTierUp: (trade: Trade) => void = () => {})`: it is called right after `tierUpGear`, only when `world.tradingPost >= TIER_TWO_LEVEL`.
- `carryOut`'s `'hall'` case, when `world.tradingPost >= TIER_TWO_LEVEL` on arrival:
  - it passes `ceiling = Math.min(PARTY_HALL, hallCap(parties))`;
  - it skips its own `formGuard` loop;
  - it passes an `afterTierUp` that raises the hall to `hallCap(parties)` with `buyAndRaise(game, party, upgradeCost(world), () => upgradeGuildHall(game, party), trade)`, then runs the same `formGuard` loop, with the same bookkeeping.
- Below `TIER_TWO_LEVEL`, the visit is as before.

**C6. Trial G3: the tier-up errand.**
- `export function tierUpErrand(game: GameState, party: Expedition): boolean`. It is true when all of these hold:
  - `world.tradingPost >= TIER_TWO_LEVEL`;
  - some member's main hand is a shop item (it has a `baseItem` and a non-null `buyPrice`) of tier below 2;
  - the stock's gold is at least the sum, over those members, of the cheapest tier-2 main hand of the worn family in `wares(world, { family })`;
  - `world.threatened.length === 0`.
- In `decide`'s `errand()`, it comes after `hallErrand` and before the forge errand.

### Contracts consumed (copied unchanged from the index)

**C2 (step 03):** `tierUpGear(game, party, trade)` runs in `visitFacilities` right after `while (world.tradingPost < TIER_TWO_LEVEL && buyAndRaise(…))`, only when `world.tradingPost >= TIER_TWO_LEVEL`.

**C3 (step 03):** `visitFacilities`' building order becomes:
- **(5)** the post raised to `TIER_TWO_LEVEL` with buying (first, unchanged); `tierUpGear` (C2); G2's `afterTierUp` if kept (C5); then, **from the stock**, the workshop, then the post, then the infirmary; routes; the Lodge from the stock.
- **(7b)** with buying: the workshop, then the post, then the infirmary, then the Lodge.

The doc comment's list, `scripts/CLAUDE.md`'s policy line and `docs/reference/simulator.md`'s home visit follow the kept order.

**C4 (step 04):** `purchasable` and `buyAndRaise` buy `POST_MATERIALS` at `MATERIAL_PRICE` and the Market Hall's goods at `GOOD_PRICE`.

**C11, the keep rules for this step:**

| Change | Measured on | Kept when |
| --- | --- | --- |
| G2 | G1 + W1 + W2 (step 04's `long`) | `Kit at 10` mean rises by **at least 0.15**, and the Source of 100 and the threat 9 win rate do not fall |
| G3 | the kept state after G2 | `Kit at 10` mean rises by **at least 0.15** over that state, and `one`'s days stay inside 243 to 297 |

"The mean" is always the mean of the three roles' main-hand tiers on `long`'s `Kit at 10` line.

### The guard regime (C9; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **05** | expected unedited and green. A kept change that moves it is **re-recorded in this step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`, as stage 13 did | expected identical (the early campaigns rarely reach post 3). A kept change that moves it sets a **new reference**, written in `log.md`'s "Guard references", and this step also measures `one`, `company` and `rl10` |

A reverted trial restores the guard and the reference that stood before it. The policy snapshot stays green.

## Dependencies and prerequisites

- Steps 03 and 04 done. Step 04's `long` row (G1 + W1 + W2) is G2's comparison.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`).

**Inspected paths (at `ca7cc4a`), in `scripts/simulate.ts`:**
- `hallCap`, `HALL_FOR_PARTIES` (about line 655);
- `visitGuildHall` (about 724) and `formGuard` (about 750);
- `hallErrand` (about 700) and `forgeErrand` (about 1012);
- `decide`'s `errand()` (about 1805);
- `carryOut`'s `'hall'` case (about 2330), which runs `visitGuildHall`, the `formGuard` loop (with `record.recruits`, `run.roles` and `run.plans`) and `visitFacilities`.
- `src/game/guildHall.ts`: `GUILD_HALL_LEVELS` (`partyLimit` 5 from level 3).

**Trials, in order:**
1. **G2.** Implement C5 as a revertible change.
   - Tests: at post 3, the hall below `hallCap` is raised only to `PARTY_HALL` before `tierUpGear`, and to `hallCap` after it, with the guard formed after. At post 2 (below `TIER_TWO_LEVEL` while it is 3), the order is today's: the hall first, then the guards.
   - Run the 50-campaign check, then measure.
   - Keep or revert by C11. Kept: commit with its figures, and update `visitFacilities`' doc comment, `scripts/CLAUDE.md`'s policy line and `simulator.md`. Reverted: `git checkout` the files and record the figures.
2. **G3** on the kept state. Implement C6 as a revertible change.
   - Tests: S14-A3's four cases for the errand (true at the gold, false at one gold less, false with every main hand at tier 2, false while a held site is threatened).
   - Run the 50-campaign check, then measure.
   - Keep or revert by C11, as for G2.

**Exclusions:** no change to prices, `TIER_TWO_LEVEL` (step 06), the forge errand or `contactErrand`. No band, foe or Horror change. No version change.

## Measurement

One `yomi-measure` brief per trial, in this worktree only, one run at a time. Labels: `s14-05-g2` and `s14-05-g3`. Before each brief, run the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

| Trial | Brief | Expected |
| --- | --- | --- |
| G2 | **long** (`long` 100, seed 1); add the **early** brief (`one`, `company`, `rl10`) if the hash moved | 2 to 4 min (20 to 40 with early) |
| G3 | **long**, then `one` (500, seed 1) for its days; add `company` and `rl10` if the hash moved | about 6 to 8 min (20 to 40 with early) |

**Each table** (in `log.md` "Step 05", and a "Trials" row) reports:
- C8's readings: `Kit at 10` per role and the mean, with runes; the workshop, post and infirmary at the end; the `Workshop:` and `Tier up:` lines; the threat 9 win rate; tier-2 items bought; gold on gear; materials bought; `Kit at 15`; days and walking days (home); the Source of 100 and `At the Source at 20`;
- for G2, the `Company` line's parties wiped and promotions;
- the hash;
- the early figures if run;
- each wall time;
- **the keep rule's working:** the mean against the comparison's, the difference, and the other conditions, then kept or reverted.

**Stop and bring the figures to the orchestrator** (index stop rules), leaving the tree clean with unkept work reverted, when:
- a run fails or exceeds twice its time;
- an early run shows `out of days` (a policy loop, for example an errand that never ends);
- a band is out (`one` outside 215 to 250, `company` outside 220 to 260, days outside 243 to 297, heroes dead above 2.0, `rl10` below 357), for a change that is otherwise kept. G3 with `one`'s days out is simply reverted by its rule; that is not a stop;
- the post at the end on `long` falls below 3 with a change otherwise kept;
- a version would need raising, or the policy snapshot fails.

The step ends by handing its tables, and the kept state's `Kit at 10` mean, to the orchestrator. That mean decides whether step 06 runs T (below 2.0) or is skipped.

## Verification

- `npx vitest run scripts/simulate.test.ts`: the kept trials' tests pass and the guard is green. A reverted trial's tests are gone with it.
- `npm test` passes through `runlog` before each commit.
- `git diff` after a revert shows nothing of that trial.

## Completion criteria

- [ ] G2 and G3 are each measured, and kept or reverted by C11, with the working in `log.md`.
- [ ] Kept trials have their S14-A3 tests, and the doc comment, `scripts/CLAUDE.md` and `simulator.md` match. Reverted ones leave no code.
- [ ] Hashes are in "Guard references". A moved hash has the early figures and a re-recorded guard with the reason.
- [ ] Kept trials are committed as `Stage 14 step 05: <trial> kept`, with their figures. A reverted trial's figures are committed in `log.md` as `Stage 14 step 05: <trial> reverted (figures)`. The index's row 05 shows `done` with the commits and which trials were kept.
- [ ] The tables and the kept mean are handed to the orchestrator.

## Execution record

- **G2 (C5)** implemented test-first (five tests), 50-campaign check identical (`5fc4a8f3…7533`, runlog #694), `long` 71 s: `Kit at 10` mean 1.50 against 1.53 (−0.03). **Reverted** by C11; figures committed `17db075` (`Stage 14 step 05: G2 reverted (figures)`). Patch at `logs/s14-05/g2.patch` (git-ignored).
- **G3 (C6)** on the kept state (step 04's), implemented test-first (three tests covering S14-A3's four cases), 50-campaign check identical (runlog #695), `long` 88 s, `one` 178 s: mean 1.57 against 1.53 (+0.03); `one` 224, 263 days, 1.1 dead, 0 out of days (identical to the reference). **Reverted** by C11. Patch at `logs/s14-05/g3.patch` (git-ignored).
- Hashes unmoved, so `company` and `rl10` were not run, and the refactor guard was never edited. No stop rule fired; wall times well inside C10.
- Choices: in G3, a member whose family the post sells no tier 2 of is left out of the sum (else the errand could never end). In G2, `afterTierUp` acts only when the post sold tier 2 on arrival (C5); a post raised to tier 2 during the visit keeps today's order.
- Both trials' tables and the keep rules' working: `log.md`, "Step 05". `git diff c79d802 -- scripts/ src/` is empty: no trial code remains.
- For step 06: the kept mean is **1.53** (below 2.0), so T runs, measured on step 04's state (G1 + W1 + W2).

