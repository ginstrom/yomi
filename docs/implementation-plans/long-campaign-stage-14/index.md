# Implementation plan: long campaign, stage 14 (the gear tier and the workshop)

The simulator's careful company buys every hero a tier up, main hands first, before it raises buildings past what tier 2 needs (G1). It raises the workshop before the trading post's later levels (W1) and buys the Market Hall's mithril for the workshop's level 4 (W2). Three trials are measured, each kept only by its rule: the hall's levels past the party limit after the tier-up (G2), a walk home to buy the tier-up (G3), and tier 2 sold from the post's level 2 (T, a rule of play). Four small fixes ride along: rumours in eight directions, a line saying where runes are set, the shrine's unbuilt line, and no materials at 0 in the map header. Two report lines are added to the simulator's summary.

**Source design:** [`docs/designs/long-campaign/stage-14-gear-tier-and-workshop.md`](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md), approved by the user on 2026-12-02 with every recommended default, Q1 to Q7 (design committed at `a1d8af0`, approved at `ca7cc4a`). Feature record: [`docs/features/long-campaign-stage-14.md`](../../features/long-campaign-stage-14.md). Previous stage: [stage 13's plan](../long-campaign-stage-13/index.md). History: [`log.md`](log.md). Written against `ca7cc4a` on branch `long-campaign-stage-14` (off main `d844e0c`), in the worktree `/Users/ryan/personal/yomi-stage-14`.

## Decisions in force (the user, 2026-12-02)

- Q1: Mind runes without a workshop get a line only (R8), not a field rule.
- Q2: trial T runs last, and only if `long`'s `Kit at 10` mean is still below 2.0. It is kept only if that mean rises by at least 0.2 and the early bands hold: `one`, `company`, the days and the heroes dead. Otherwise it is reverted and the figure is reported.
- Q3: the simulator does not buy forge materials. Q4: `rl10` is reported, with 357 as its floor. Q5: eight direction words only.
- Q6: the long campaign's Source is **report-only**. The hero side goes to a stage 15 design.
- Q7: the workshop target is met if the workshop is at level 2 or more at the end, or when the lowest level reaches 10.
- **Only the user changes a band or accepts an out-of-band figure.** A measuring step that lands out of band stops and reports. It does not accept the figure.

## Decisions taken for the orchestrator

The design comes first, then the code; where they disagree, the code wins. Each is a default the plan is written to.

1. **Design §6's measuring items 1 and 2 are one step (01).** The record lines change no play, so one `long` run gives both the baseline and the new lines. The early runs (`one`, `company`, `rl10`) are cited from stage 13 step 08 if the 50-campaign hash is identical to `55585c22…598e7e`. Otherwise step 01 runs them.
2. **`workshopAtLevel` is set at every mark `noteMarks` notes,** so the guard's five early records gain it at level 5. The guard is updated for records only, as stage 13 step 01 did. `GUARD_EVENTS_SHA256` and the 50-campaign hash stay identical. This is a small departure from S14-A5's "`--near-source` records unchanged", which holds for `tierUpAtVisit` and `workshopDay` (absent there).
3. **`tierUpAtVisit` counts the visiting party's members.** It is noted at the first home visit at which the post already stood at `TIER_TWO_LEVEL` or more when the party arrived (design §5.6).
4. **G2's hall raise after the tier-up** is done by a callback that `carryOut` passes to `visitFacilities` (C5). This keeps the guard bookkeeping (`run.roles`, `run.plans`, `record.recruits`) in `carryOut`.
5. **The early bands are not tuned in steps 03 to 06.** A step that finds a band out stops and reports. Step 07 applies design §6's offsets, and only when the orchestrator directs it. If nothing is pushed, step 07 is marked `skipped`.
6. **If T is skipped or not kept,** the plan goes on to steps 08 to 10 with the targets reported as missed. The design's "the plan stops and reports … it tunes no other cost" is read as "no further tuning", not as abandoning the final measures and docs.
7. **The `rl10` floor under T.** If T meets its keep rule but `rl10` falls below 357, the step reverts T and stops. The user decides whether T is kept.
8. **S14-A1's gold amounts** (100 and 50) assume a steel longsword at 30 gold. The test picks amounts from the actual prices of the party's families and keeps what each clause asserts.

## Scope and shared constraints

- **In:** S14-R1 to S14-R12, S14-A1 to S14-A10, design §6's measurements and §7's play script. **Out:** design §2's Out list: no change to `TIER_PRICE`, `GRADE_PRICE`, `MATERIAL_PRICE`, `WORKSHOP_COSTS`, `FORGE_LEVEL` or `FORGE_GOLD`; no mithril sold at the post; no item loot in the simulator; no hero-side or foe-side tuning; no new flags.
- **Environment.** `node_modules` is installed in the worktree. If it is missing, run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first. Prefix every npm or npx command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Never run a simulation in another worktree.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` runs one file.
  - Run `npm run build` before committing a step that touches `src/`.
  - Run `npm run test:browser` (or `-- -t <name>`) after any scene change, after reading `e2e/CLAUDE.md`.
  - Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, in this worktree only, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never run two simulations at once**, in any step or beside any other step. Batch a trial's measures into one brief, in the order the task file gives. Times are in C10.
- **The prototype** of the design is a guide, not acceptance. `logs/s14-design/proto/sim.ts` has the G1, W1, W1B and G3 variants behind environment flags, with their `long` outputs (`base.txt`, `g1.txt`, `g1w1.txt`, `g1w1b.txt`, `g1w1g3.txt`). `logs/s14-design/trace/` holds a 30-campaign trace of home visits (`trace.ts`, `t30.json`, `an.py`). Both are git-ignored. Read them; never import them or commit them.
- **Determinism.** No step adds, drops or reorders a draw of the world RNG, the loot stream or a battle's RNG. The new record fields draw nothing.
- **Refusals.** Every action returns its refusal or null, and checks everything before it changes anything.
- **Versions.** `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27 (design §5.8). A change that would need either raised is a stop rule.
- **Import cycles.** Nothing calls across the cycles of `src/game/CLAUDE.md` at module load. `runeSettingNote` lives in `runecraft.ts`, which the scenes already import.
- **Skills to load** (each task file names its files): `.claude/skills/yomi-balance/` (`bands.md`, `guards.md`, `levers.md`, `running.md`) for every measuring step; `.claude/skills/yomi-add-content/debug-command.md` for step 02's `stock` reply; `.claude/skills/yomi-manual/` for step 10.
- **Commits.** Commit on `long-campaign-stage-14` once `npm test` passes, without pushing. Stage files by path. Messages read `Stage 14 step NN: <title>`, with no attribution lines. A kept change is committed with its figures in the message. A reverted trial leaves no code, and its figures go in `log.md`.
- **Docs and caps.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong. Step 10 writes the rest. `scripts/claudeMd.test.ts` caps the root file at 16,000 bytes and each directory's `CLAUDE.md` and skill file at 8,000. At `ca7cc4a`: `src/game/CLAUDE.md` 7,983, `levers.md` 7,952, `bands.md` 7,855, `scripts/CLAUDE.md` 1,642. An edit to the first three must trim as much as it adds, moving detail to `docs/reference/`.

## Contracts

Task files copy each contract they produce or consume unchanged. "Existing" means at `ca7cc4a`. A step that changes a contract updates this index and every task file that copies it.

### C1. The record fields and the two report lines (step 01; read by steps 03 to 08)

- `CampaignRecord` (`scripts/simulate.ts`) gains three **optional** fields. Each is absent, not 0, until it is set:
  - `tierUpAtVisit?: { tierTwo: number; members: number }`. It is set once, in `carryOut`'s `'hall'` case, after `visitFacilities`, at the first home visit where `world.tradingPost >= TIER_TWO_LEVEL` was already true before `visitGuildHall` ran. `members` is the visiting party's member count, and `tierTwo` is how many of them have `kitNote(member).tier >= 2`.
  - `workshopDay?: { 2?: number; 4?: number }`. In `carryOut`'s `'hall'` case, after `visitFacilities`, each key is set to `world.turn` the first time `world.workshop` is at that level or more. If the simulator raises the workshop anywhere else, the step notes it there too.
  - `workshopAtLevel?: Partial<Record<LevelMark, number>>`. `noteMarks` sets `workshopAtLevel[mark]` to the `workshop` it is passed, for each mark it notes.
- The summary prints two lines directly after the last `Kit at …` / `Kit at …, forge-ready campaigns` pair, in every campaign run:

  ```
  Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: <X> of <Y> members (<Z> campaigns)
  Workshop: level 2 by day <D2> (<n2> campaigns), level 4 by day <D4> (<n4> campaigns); at level 10: <W> (<n10> campaigns)
  ```

  - X and Y are sums over the records that have `tierUpAtVisit`, and Z is the number of those records.
  - D2 and D4 are the mean `workshopDay` turns (`toFixed(0)`) over the records that have them. W is the mean `workshopAtLevel[10]` (`toFixed(1)`).
  - A part with 0 campaigns prints `—` for its figure, as `Battles to level 20: — (0 campaigns)` does. With no record holding `tierUpAtVisit`, the first line reads `…: — (0 campaigns)`.
- `running.md`'s "Which line carries each figure" names both lines.

### C2. The tier-up pass, G1 (step 03)

In `scripts/simulate.ts`:
- `export const TIER_UP_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'armor', 'offHand']`.
- `export function tierUpGear(game: GameState, party: Expedition, trade: Trade): void`. For each slot of `TIER_UP_SLOTS`, then each member in party order:
  - skip a slot that is empty, has no `baseItem` (enchanted), has no `family`, or whose `buyPrice(craftedItem(base, worn.grade ?? 1))` is null (forged);
  - from `wares(world, { family: worn.family })`, take the items whose tier (`tier ?? 1`) is above the worn base's;
  - pick the cheapest whose `buyPrice` is at most the stock's gold, a tie going to the first listed;
  - `buy` it, pop it from the baggage and `wear` it, exactly as step 7 of the visit does;
  - add its price to `trade.goldOnGear`, 1 to `trade.tierTwoBought` if it is tier 2, and `wear`'s gold to `trade.goldOnRunes`.
- `visitFacilities` calls it right after `while (world.tradingPost < TIER_TWO_LEVEL && buyAndRaise(…))`, only when `world.tradingPost >= TIER_TWO_LEVEL`. Below `TIER_TWO_LEVEL` the visit is exactly as before.

### C3. The workshop before the post, W1 (step 03)

`visitFacilities`' building order becomes:
- **(5)** the post raised to `TIER_TWO_LEVEL` with buying (first, unchanged); `tierUpGear` (C2); G2's `afterTierUp` if kept (C5); then, **from the stock**, the workshop, then the post, then the infirmary; routes; the Lodge from the stock.
- **(7b)** with buying: the workshop, then the post, then the infirmary, then the Lodge.

The doc comment's list, `scripts/CLAUDE.md`'s policy line and `docs/reference/simulator.md`'s home visit follow the kept order.

### C4. Bought goods for buildings, W2 (step 04)

- `purchasable(world, cost)`: for each material short, one in `POST_MATERIALS` costs `MATERIAL_PRICE` a unit. One that `goodsForSale(world)` lists (`o.material === material`) costs `GOOD_PRICE` a unit. Any other material makes the cost null. The signature is unchanged.
- `buyAndRaise`: each shortfall is bought from its source, `buyMaterial` for `POST_MATERIALS` and `buyGood` otherwise, and its gold (`MATERIAL_PRICE` or `GOOD_PRICE` × the lack) is added to `trade.goldOnMaterials`. The signature is unchanged.
- Every reader of `purchasable` sees the goods: `hallErrand` and every `buyAndRaise` call site. `materialNeeds`, `NEVER_SOLD`, `forgeChoice` and `forgeErrand` are unchanged.

### C5. Trial G2: the hall past the party limit after the tier-up (step 05)

- `export const PARTY_HALL = 3`: the hall level where `partyLimit` reaches 5 (`GUILD_HALL_LEVELS`).
- `visitGuildHall(game, party, parties, plans, trade, ceiling = hallCap(parties))`: a new last parameter that caps the raise.
- `visitFacilities(game, party, parties, target, afterTierUp: (trade: Trade) => void = () => {})`: it is called right after `tierUpGear`, only when `world.tradingPost >= TIER_TWO_LEVEL`.
- `carryOut`'s `'hall'` case, when `world.tradingPost >= TIER_TWO_LEVEL` on arrival:
  - it passes `ceiling = Math.min(PARTY_HALL, hallCap(parties))`;
  - it skips its own `formGuard` loop;
  - it passes an `afterTierUp` that raises the hall to `hallCap(parties)` with `buyAndRaise(game, party, upgradeCost(world), () => upgradeGuildHall(game, party), trade)`, then runs the same `formGuard` loop, with the same bookkeeping.
- Below `TIER_TWO_LEVEL`, the visit is as before.

### C6. Trial G3: the tier-up errand (step 05)

- `export function tierUpErrand(game: GameState, party: Expedition): boolean`. It is true when all of these hold:
  - `world.tradingPost >= TIER_TWO_LEVEL`;
  - some member's main hand is a shop item (it has a `baseItem` and a non-null `buyPrice`) of tier below 2;
  - the stock's gold is at least the sum, over those members, of the cheapest tier-2 main hand of the worn family in `wares(world, { family })`;
  - `world.threatened.length === 0`.
- In `decide`'s `errand()`, it comes after `hallErrand` and before the forge errand.

### C7. Trial T (step 06)

- `TIER_TWO_LEVEL` (`src/game/tradingPost.ts`) becomes **2**.
- `sells`, `wareLevel`, `encampment.ts`'s `TRADING_POST_GEAR` and the post's `effect`, G1's gate and G3's gate read the constant.
- `TRADING_POST_COSTS`' doc comment says "level 2 adds tier 2".

### C8. The stage's readings (steps 01, 03 to 06, 08)

These are read from `long` (100, seed 1) unless marked:

| Reading | Stage 13 | Kind |
| --- | --- | --- |
| `Kit at 10` main-hand tier, fighter, archer, mage and their **mean** | 1.1, 1.4, 1.1; 1.20 | **target** at least 2.0 |
| Workshop level at the end; at level 10 (C1's `Workshop:` line) | 1.6; — | **target**: at least 2 at either (Q7) |
| Post level at the end | 3.2 | report only (was "holds at least 3"; the user kept G1 at 2.8, 2026-12-02) |
| Runes worn at 10 | 0.2, 0.5, 0.2 | report (up) |
| Threat 9 win rate (the `byThreat` table's `winRate` at threat 9) | 0.33 | report (up) |
| C1's `Tier up:` and `Workshop:` lines | — | report |
| Tier-2 items bought; gold on gear; materials bought | 6.8; 598; 66 | report |
| `Kit at 15`; forge-ready share | 2 campaigns | report |
| Days; the vanguard's walking days (home) | 807; 781 (155) | report |
| The Source of 100; at the Source at 20 ready (18+) | 0; 0 | **report-only** |
| The Source of 500, seeds 1 and 2 (step 08 only) | 1, 3; ready 5 and 6 | **report-only** |

`rl10` also reports its `Kit at 10`.

### C9. The guard regime

| Steps | Refactor guard (`scripts/simulate.test.ts`, `describe('the refactor guard')`) | 50-campaign hash |
| --- | --- | --- |
| start | green | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` (stage 13 step 07: 20 of 50, 257 days) |
| 01 | `GUARD_RECORDS` gains C1's fields where the five campaigns set them (records only); `GUARD_EVENTS_SHA256` unchanged | **identical** to the start |
| 02, 04 | unedited, green | **identical** (the design expects it) |
| 03, 05, 06 | expected unedited and green. A kept change that moves it is **re-recorded in that step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`, as stage 13 did | expected identical. A kept change that moves it sets a **new reference**, written in `log.md`'s "Guard references", and that step also measures `one`, `company` and `rl10` |
| 07 | re-recorded if a kept offset moves it, the same way | new reference if moved |
| 08, 09, 10 | unedited, green | identical to the last reference (no code changes; a step that changes code runs the check) |

A reverted trial restores the guard and the reference that stood before it. The policy snapshot (`src/engine/policies.test.ts`) stays green throughout; nothing in this stage changes a foe or the battle AI. If it fails, that is a stop rule.

The 50-campaign check (about 16 to 30 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

### C10. Measure briefs and expected wall times

Stage 13 step 08's times: `one` 242 s, `company` 215 s, `rl10` 541 s, `long` (100) 104 s; cells 8 to 17 s each; `long` 500 about 6.5 to 10 min each seed. A campaign that buys more, or reaches further, may take longer. Under load, stage 13 saw two to five times these. `yomi-measure` starts long campaigns detached and waits with `caffeinate -w`.

| Brief | Measures | Expected |
| --- | --- | --- |
| **long** | `long` (100, seed 1) | about 2 to 4 min |
| **early** | `one`, `company`, `rl10` (500, seed 1) | about 17 min (up to 35) |
| **T** | `long`, `one`, `company`, `rl10` | about 20 min (up to 40) |
| **final** (step 08) | `standard`; `long` (100); `long` 500 seeds 1 and 2 (`--log none`); `long --waiting` (100) | 35 to 60 min |

A run past twice its expected time is recorded and brought to the orchestrator, unless the orchestrator has raised the factor for a loaded machine.

### C11. Keep rules

| Change | Measured on | Kept when |
| --- | --- | --- |
| G1, W1, W2 | each on the one before | always (approved policy), unless a stop rule fires |
| G2 | G1 + W1 + W2 (step 04's `long`) | `Kit at 10` mean rises by **at least 0.15**, and the Source of 100 and the threat 9 win rate do not fall |
| G3 | the kept state after G2 | `Kit at 10` mean rises by **at least 0.15** over that state, and `one`'s days stay inside 243 to 297 |
| T | the kept state after G3; run only if the mean is still below 2.0 | the mean rises by **at least 0.2**, and `one` (215 to 250), `company` (220 to 260), the days (243 to 297) and the heroes dead (at most 2.0) are in band. `rl10` below 357 reverts T and stops (decision 7) |

"The mean" is always the mean of the three roles' main-hand tiers on `long`'s `Kit at 10` line.

## Stop rules (any measuring step)

Stop, leave the tree clean (revert what is not kept) and bring the figures to the orchestrator when:

- a run fails, or exceeds twice its expected time (C10);
- an early run (`one`, `company`, `rl10`) shows campaigns `out of days`, a sign of a policy loop;
- **a band is out**: `one` outside 215 to 250, `company` outside 220 to 260, days outside 243 to 297, heroes dead above 2.0, or `rl10` below 357. Report it. Do not tune it and do not accept it. Step 07 holds it if the orchestrator directs;
- a change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised;
- the policy snapshot fails;
- ~~the post at the end falls below 3 on `long`~~: report only from step 03 (the user kept G1 with the post at 2.8, 2026-12-02, feature record's decision log). Every other stop rule stands.

Steps 03 to 06 end by handing their tables to the orchestrator, which may stop the plan at any of them.

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Expected | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [The baseline and the record lines](01-baseline-and-record.md) | C1 (S14-R6, A5); guard records only, hash identical; `long` baseline with the two lines | — | sonnet / opus | 1.5 to 2 h | done (6ac2046) |
| 02 | [The small fixes](02-small-fixes.md) | eight directions, the rune line, the shrine's name, no zeros (S14-R7 to R10, A6 to A9); smoke and browser tests; hash identical | 01 | sonnet / opus | 2 to 3 h | done (5833664) |
| 03 | [The tier-up pass and the workshop first](03-tier-up-and-workshop-first.md) | C2 (G1, S14-A1), then C3 (W1, S14-A2), each measured on `long` with the hash | 02 | opus / opus | 3 to 4 h | done (b2a4756, dc267f5; G1 kept by the user with the post below 3) |
| 04 | [Bought goods for the workshop](04-bought-goods.md) | C4 (W2, S14-A4); `long` | 03 | sonnet / opus | 1 to 1.5 h | done (e9e267c) |
| 05 | [Trials G2 and G3](05-trials-g2-g3.md) | C5 and C6 (S14-A3), each kept or reverted by C11 | 04 | opus / opus | 2.5 to 3.5 h | done (17db075, 5bd57d7; G2 and G3 both reverted by C11, mean 1.50 and 1.57 against 1.53) |
| 06 | [Trial T](06-trial-t.md) | C7 (S14-A3b) if the mean is below 2.0; the T brief; kept or reverted by C11 | 05 | opus / opus | 1.5 to 2.5 h | done (T reverted by the user, 2026-12-03; 784b747) |
| 07 | [Hold the bands (only if pushed)](07-hold-the-bands.md) | design §6's offsets, one at a time, at most three a band; else `skipped` | 06 (or as the orchestrator directs) | opus / opus | 0, or 1 to 3 h | skipped (no band pushed by a kept change) |
| 08 | [The final measures](08-final-measures.md) | the final brief; C8's table; `bands.md` "Now" (S14-A10) | 06, 07 | sonnet / opus | 1 to 1.5 h | done (9febb4c; figures in `log.md` "Step 08"; two targets missed: `Kit at 10` 1.53, workshop 1.5) |
| 09 | [The play script](09-play.md) | design §7's four sections in the dev build; notes in `log.md` | 06, 07 | opus / opus | 2 to 3 h | done (22986a8; notes in `log.md` "Step 09"; defects none) |
| 10 | [Document](10-document.md) | the manual (and a retaken shot if needed), `simulator.md`, `game.md`, balance skill, CLAUDE.md lines, the design's implementation notes, the stages index (S14-R12) | 08, 09 | sonnet / opus | 2 to 3 h | done (see commit `Stage 14 step 10: document`) |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons. The expected times cover the engineer and one review round, with the runs at C10's unloaded times.

**Blocked steps:** none.

## Execution order

01 → 02 → 03 → 04 → 05 → 06 → (07) → 08 → 09 → 10.

- **Strictly sequential from 03 through 08.** Each of these steps measures, and simulations never run together. Each builds on the kept state of the one before.
- **02** changes no play. It may run beside 03 to 06 only in a worktree of its own, merged before 06, with no simulation and no browser run there while a measurement is going. The default is sequential.
- **09** may run beside 08 if the orchestrator accepts the noise in 08's wall times; 09 runs a browser, not a simulation. The default is after 08.
- **Checkpoints to the orchestrator:** the end of each of steps 03 to 06 (its table), every stop rule, and the end of 07.

## Requirement map

| Design item | Steps |
| --- | --- |
| S14-R1 the tier-up pass (A1) | 03 |
| S14-R2 the workshop before the post (A2) | 03 |
| S14-R3 trial G2 (A3) | 05 |
| S14-R4 trial G3 (A3) | 05 |
| S14-R4b trial T (A3b) | 06; 10 (manual) |
| S14-R5 bought goods (A4) | 04 |
| S14-R6 the two report lines (A5) | 01 |
| S14-R7 eight directions (A6) | 02; 10 (manual) |
| S14-R8 where runes are set (A7) | 02; 10 (manual) |
| S14-R9 the shrine's name (A8) | 02 |
| S14-R10 no materials at 0 (A9) | 02 |
| S14-R11 the early bands hold (A10) | 03 to 06 (measured), 07 (held), 08 (final) |
| S14-R12 the docs | each step its own lines; 10 |
| §6 the stage's readings (C8) | 01, 03 to 06, 08 |
| §6 the order of measuring | 01 (items 1, 2); 03 (3, 4); 04 (5); 05 (6); 06 (6b); 08 (7) |
| §7 the play script | 09 |
| §5.8 versions unchanged | every step |

Every S14-R and S14-A item maps to a step; there are no gaps.

## Completion criteria

- `npm test` and `npm run build` pass. `npm run test:browser` passes after step 02, and after 06 if T is kept.
- C1 to C4 are in, with the domain and scene tests of design §7. G2, G3 and T are each kept or reverted by C11, with their figures in `log.md`. A reverted trial leaves no code.
- `one`, `company`, the days and the heroes dead are in their bands, and `rl10` is at least 357. Alternatively the user has decided otherwise. The `standard` cells are as `bands.md` states.
- The guard and the 50-campaign reference are green and identical to the last reference in `log.md`. The policy snapshot is green.
- C8's readings are reported on the final runs. The two targets are met, or reported short with C1's lines.
- The docs and the manual are current, the design's Implementation notes (with the play notes) are written, and the stages index shows stage 14 done.

## Open questions

None blocks. The user's answers to Q1 to Q7 are in force (above). The orchestrator's defaults are decisions 1 to 8.

## For implementers

When you start or finish a step, update its status and commits in the task table above. Record evidence in your task file's "Execution record": commands and their output, `runlog` IDs, the guard's result, the 50-campaign hash and the figures. Record deviations and blockers there too. Anything the plan as a whole accumulates (measurements, trials, hashes, review summaries) goes in [`log.md`](log.md). Keep this index short; every implementer reads it.
