# Implementation plan: long campaign, stage 15 (full strength, seasoned recruits and the gear gap)

The simulator's record splits each outer threat's win rate between the first vanguard, the vanguards that replace it, and guards (C1). A short-handed vanguard walks home to refill unless its guard can really reinforce it (C2, policy). From guild hall level 4, a recruit joins two levels below the company's best hero (C3, a rule of play). Two trials follow, each kept only by its rule: a guard formed before ring 9 (C4, policy) and tier 2 sold from the trading post's level 2 (C5, trial T again, a rule of play that goes to the user before it is kept).

**Source design:** [`docs/designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md`](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md), committed at `f317f9c` and approved by the user on 2026-12-03 at `9de83be`. Feature record: [`docs/features/long-campaign-stage-15.md`](../../features/long-campaign-stage-15.md). Previous stage: [stage 14's plan](../long-campaign-stage-14/index.md). History: [`log.md`](log.md). Written against `9de83be` on branch `long-campaign-stage-15` (off main `e5d935d`), in the worktree `/Users/ryan/personal/yomi-stage-15`.

## Decisions in force (the user, 2026-12-03)

- **Q1 yes:** C3, seasoned recruits (from hall level 4, two levels below the company's best hero), is built and kept by K3.
- **Q2 yes:** C5 (trial T, `TIER_TWO_LEVEL` 3 → 2) runs **last**. Its figures go to the user before it is kept. It is reverted if `rl10` falls below 357. **Kept** (2026-12-04): `rl10` 359; the workshop at level 10 accepted at 1.1 against K5's 1.3.
- **Q3:** `Kit at 10` at least 2.0 and the workshop at least 2 (at the end or at level 10) stay targets, reachable only through C5. Otherwise they are reported missed, with C1's lines.
- **Q4:** the recruit loop is reported, not fixed. **Q5:** battle strength is a stage 16's subject; it is out of scope here.
- **Only the user changes a band or accepts an out-of-band figure.** A measuring step that lands out of band stops and reports. It does not accept the figure.

## Decisions taken for the orchestrator

Each is a default the plan is written to. Where the design and the code disagree, the code wins.

1. **Design §6's measuring items 1 and 2 are one step (01).** C1 changes no play, so one `long` run gives the baseline and the new lines. The early figures are cited from stage 14 step 08 if the 50-campaign hash is identical to `5fc4a8f3…db7533`.
2. **C1 adds a third report line, the `Kit at 10` main-hand mean to two decimals.** K5 reads the mean "to two decimals from the record and not from the printed tiers". The `yomi-measure` agent reads only the printed output, so the record has to print it. It is report-only.
3. **`recruitLevel` takes an optional hall level:** `recruitLevel(game, hall = game.world.guildHall)`. The guild hall's effect line is written for any level (the current one and the next), so it needs the level for a hall that is not yet raised. Callers that pass one argument are unchanged.
4. **`guardErrand` takes `parties`.** Design R5's "`parties` allows more" needs the run's party count, as `hallErrand` takes it. The signature is `guardErrand(game, party, parties, target)`.
5. **"The first vanguard's threat 9 rate does not fall"** (K2 to K5) allows a fall of up to 0.03, which design §8 calls noise on about 260 battles. A fall of more than 0.03, with every other clause met, is a stop: it goes to the orchestrator (design K3), and is not reverted on its own.
6. **A band pushed by C2, C3 or C4** is a stop with the change uncommitted and its patch saved under `logs/`. Step 05 applies design §6's offsets, and only when the orchestrator directs it. A keep rule that fails on its Source or kit clause is not a stop: revert, record, go on.
7. **C5 always stops for the user.** Step 06 measures T uncommitted, saves the patch, reverts, records the figures and stops. On the user's yes it resumes: texts, tests, the guard and the manual. If `rl10` is below 357 the step reports T as reverted (Q2), and the user still decides.
8. **The manual changes in the commit that keeps a rule** (step 03 for C3, step 06 for C5), as the root `CLAUDE.md` asks. Step 09 checks the manual and writes the rest.
9. **The recruit loop (Q4)** is reported. A `long` run with more than 5 of 100 out of days, or a `long` 500 run past 40 minutes, is flagged to the orchestrator. It is not a stop.
10. **C4 runs on the kept state after step 03**, whatever C2 and C3's outcomes. If C3 is reverted, it runs on C2's state (design §5.4).

## Scope and shared constraints

- **In:** S15-R1 to S15-R8, S15-A1 to S15-A6, design §6's measurements and §7's play script. **Out:** design §2's Out list. G2 is not re-tried. No battle-strength change (damage line, grades 4 and 5, spells, forge-material buying, the Source's tuning). The recruit loop is not fixed. No training facility. No cost change to tiers, buildings or recruits. No foe-side tuning, and no band changes.
- **Environment.** `node_modules` is installed in the worktree. If it is missing, run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first. Prefix every npm or npx command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Never run a simulation in another worktree.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit. `npx vitest run <file>` runs one file.
  - Run `npm run build` before committing a step that touches `src/`.
  - Run `npm run test:browser` (or `-- -t <name>`) after any change to a scene's text, after reading `e2e/CLAUDE.md`.
  - Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, in this worktree only, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never run two simulations at once**, in any step or beside any other step. Batch a step's measures into one brief, in the order its task file gives. Logs go to `logs/s15-NN-*.txt` (git-ignored).
- **The prototype** is a guide, not acceptance. `logs/s15-design/` (git-ignored) holds the traced scratch copy `sim.ts` of `scripts/simulate.ts` at `e5d935d`. Its variants are environment flags: `P1=1` is C2 (line 1868), and `H1=2` with `H1_HALL=4` is C3 gated (line 727). Its `long` 100 outputs are `base.txt`, `p1.txt`, `p1h1.txt` (C3 ungated), `p1h1g.txt` (C2 + C3 gated) and `g2.txt`, with `*.jsonl.gz` traces and the analysis `an.py`. `h1-one.txt` is `one` under the ungated C3. Read them; never import them or commit them. Stage 14's T patch is at `/Users/ryan/personal/yomi-stage-14/logs/s14-06/t.patch`, and its final runs are at `/Users/ryan/personal/yomi-stage-14/logs/s14-08-*.txt`.
- **Determinism.** No step adds, drops or reorders a draw of the world RNG, the loot stream or a battle's RNG. The record fields draw nothing.
- **Refusals.** Every action returns its refusal or null, and checks everything before it changes anything.
- **Versions.** `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27 (design §5.7). C3 changes the level a recruit is made at, a value already saved on `Character`; no shape changes, and no battle event changes. A change that would need either raised is a stop rule.
- **Import cycles.** Nothing calls across the cycles of `src/game/CLAUDE.md` at module load. `recruitLevel` stays in `guildHall.ts`, beside `company`.
- **Skills to load** (each task file names its files): `.claude/skills/yomi-balance/` (`bands.md`, `guards.md`, `levers.md`, `running.md`) for every measuring step, and `.claude/skills/yomi-manual/SKILL.md` for steps 03, 06 and 09.
- **Commits.** Commit on `long-campaign-stage-15` once `npm test` passes, without pushing. Stage files by path. Messages read `Stage 15 step NN: <title>`, with no attribution lines. A kept change is committed with its figures in the message. A reverted change leaves no code; its figures go in `log.md` and its patch under `logs/s15-NN/`.
- **Docs and caps.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong. Step 09 writes the rest. `scripts/claudeMd.test.ts` caps the root file at 16,000 bytes and each directory's `CLAUDE.md` and skill file at 8,000. At `9de83be`: `src/game/CLAUDE.md` 7,985, `levers.md` 7,993, `bands.md` 7,913, `running.md` 5,706, `scripts/CLAUDE.md` 1,756. An edit to the first three must trim as much as it adds, moving detail to `docs/reference/`.

## Contracts

Task files copy each contract they produce or consume unchanged. "Existing" means at `9de83be`. A step that changes a contract updates this index and every task file that copies it.

### C1. The record's split and three report lines (step 01; read by steps 02 to 07)

- `CampaignRecord` (`scripts/simulate.ts`) gains two **optional** fields, each absent (not empty) until a battle at threat 7 or more is fought:
  - `byGeneration?: Record<number, { first: [number, number]; later: [number, number]; guard: [number, number] }>`, keyed by threat, each pair `[fought, won]`. It is counted in `fightAt` for every battle at threat 7 or more. A battle is **first** when the party's role is `vanguard` and `record.roles.vanguard.wipes === 0`, read before the battle's outcome is applied (`wipe` raises it). It is **later** when the role is `vanguard` and that count is above 0, and **guard** when the role is `guard`. A threat key is created with all three pairs at `[0, 0]`.
  - `shortHanded?: [number, number]`: first-vanguard battles at threat 7 or more with `party.members.length < partyLimit(world)` when the battle starts, and how many were won.
- The summary prints three lines, in every campaign run:
  - directly after the `Workshop:` line (stage 14):

    ```
    Kit at 10, main-hand mean: <M> (fighter <F>, archer <A>, mage <G>; <n> campaigns)
    ```

    Each role's figure is the mean main-hand tier at mark 10 that the `Kit at 10` line prints with `toFixed(1)`, here with `toFixed(2)`. M is the mean of the three, `toFixed(2)`. With no campaign at mark 10 it reads `Kit at 10, main-hand mean: — (0 campaigns)`.
  - directly after the `byThreat` table:

    ```
    First vanguard: threat 7 <r> (<n>), 9 <r> (<n>), …; later vanguards: threat 9 <r> (<n>), …; guards: threat <t> <r> (<n>), …
    First vanguard short-handed at threat 7+: <n> battles, <w> won
    ```

    Each part lists, in rising threat, every threat at which that group fought at least one battle. `r` is won over fought, `toFixed(2)`, and `n` is the battles fought, summed over every record. The first threat of each part carries the word `threat`. A part with no battles prints `—`. The second line sums `shortHanded` over the records; with none it reads `0 battles, 0 won`.
- `running.md`'s "Which line carries each figure" names the three lines. `docs/reference/simulator.md` names the two fields and the lines.

### C2. Fill before fighting (step 02)

In `decide`'s `'start'` phase (`scripts/simulate.ts`, about line 1861):

```ts
const guarded = game.parties.some((p) => p !== party && roleOf(run, p) === 'guard' && canReinforce(world, p, party))
```

It was the same test without `canReinforce`. `hallErrand`, `canReinforce` and the promotion code are unchanged. **As kept (step 05, offset 1):** the stricter test applies only when the vanguard's next nest (`nextTarget(world, party, args.readyLevel, takenTargets(run, party))`) is at `FILL_BEFORE_THREAT` (7, exported) or more; below it, any guard keeps the vanguard from its refill, as before C2. `hallErrand`'s doc comment says that only a guard that can reinforce keeps the vanguard from its refill.

### C3. Seasoned recruits (step 03; a rule of play)

In `src/game/guildHall.ts`:

```ts
/** The hall level from which a recruit joins below the company's best hero rather than at the hall's level (stage 15). */
export const SEASONED_HALL = 4
/** How many levels below the company's best hero a seasoned recruit joins. */
export const SEASONED_GAP = 2
/** The level a recruit joins at, with the hall at `hall`: the hall's level below `SEASONED_HALL`; from it, the hall's level or the company's highest level less `SEASONED_GAP`, whichever is higher. */
export function recruitLevel(game: GameState, hall = game.world.guildHall): number
```

- Below `SEASONED_HALL` it returns `Math.max(1, hall)`, as now.
- From it, it returns `Math.max(hall, highest - SEASONED_GAP)`. `highest` is the highest `level` in `company(game)` (every party's members and the reserves; the dead are not in it), or 0 for an empty company. The recruit is not yet in the company when its level is read.
- `recruit` is unchanged: it calls `recruitLevel(game)` and levels the hero up with `levelUp`, leaving those levels' skill and perk points unspent.
- **The hall's effect line** (`src/game/encampment.ts`, the `guild_hall` facility's `effect(game, level)`):
  - below `SEASONED_HALL`, unchanged: `…; recruits join at level <level>.`
  - from it, it contains `recruits join at level <recruitLevel(game, level)>` and says the rule: two below the best hero (the number from `SEASONED_GAP`), or the hall's level if that is higher. The engineer picks the words and checks that they fit the encampment's panel.
  - The Next line (the effect at `level + 1`) therefore names the rule when the hall stands at 3.
- `formGuard`'s doc comment ("recruits at the hall's level") follows the rule.

### C4. Trial: a guard before ring 9 (step 04)

In `scripts/simulate.ts`:
- `export const GUARD_BEFORE_THREAT = 9`.
- `export function guardErrand(game: GameState, party: Expedition, parties: number, target: MonsterLocation | null): boolean`. It is true when all of these hold:
  - `game.parties.length === 1` and `parties >= 2`;
  - `target !== null` and `target.threat >= GUARD_BEFORE_THREAT`;
  - the stock affords the hall's levels up to `hallCap(2)` (4), if it is below that, with the post's materials bought (`purchasable` of the levels' summed costs), plus `RECRUIT_COST` for each of `GUARD_MIN_SIZE` heroes the reserves do not already hold;
  - `world.threatened.length === 0`.
- In `decide`'s `errand()`, it comes after `hallErrand` and before the forge errand. `target` is `nextTarget(world, party, args.readyLevel, takenTargets(run, party))`, computed only when the cheaper clauses hold.
- At home, `visitGuildHall` and `formGuard` do the rest, as now. **Invariant:** when `guardErrand` was true on leaving, the home visit forms a guard unless the stock changed on the way. A test shows it, so the errand cannot loop.

### C5. Trial T (step 06; a rule of play)

- `TIER_TWO_LEVEL` (`src/game/tradingPost.ts`) becomes **2**.
- `sells`, `wareLevel`, `encampment.ts`'s `TRADING_POST_GEAR` and the post's `effect`, and the simulator's `tierUpGear` gate read the constant.
- `TRADING_POST_COSTS`' doc comment says "level 2 adds tier 2 (3 in stages 13 and 14, 4 before)".

### K. Keep rules

"The first vanguard at 9" is C1's `First vanguard:` rate at threat 9. "The kit" is C1's `Kit at 10, main-hand mean`. "The Source" is `Beat the Source` of `long` (100, seed 1). "Holds" for the first vanguard at 9 means a fall of at most 0.03 (decision 5).

| Change | Measured on | Kept when |
| --- | --- | --- |
| C1 | — | always (record only); the hash and every other figure unchanged |
| C2 (K2) | step 01's baseline | the Source rises by **at least 2**; the first vanguard at 9 holds; `company` in 220 to 260; `rl10` at least 357 |
| C3 (K3) | the kept state after step 02 | the Source rises by **at least 3**; the first vanguard at 9 holds; the kit falls by **at most 0.05**; `company` in band, the days (`one`'s, 243 to 297) in band, `rl10` at least 357 |
| C4 (K4) | the kept state after step 03 | the Source rises by **at least 3**; the kit falls by **at most 0.05**; `company`, `rl10` (at least 357) and the days hold |
| C5 (K5) | the kept state after step 04 (and 05) | the kit rises by **at least 0.20** (C1's two-decimal line); the first vanguard at 9 holds; the workshop at level 10 at least 1.3; `one` (215 to 250), `company`, the days and the heroes dead (at most 2.0) in band; `rl10` at least 357; **and the user says yes** |

### G. The guard regime

| Steps | Refactor guard (`scripts/simulate.test.ts`, `describe('the refactor guard')`) | 50-campaign hash |
| --- | --- | --- |
| start | green | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` (stage 14 step 03; 20 of 50, 257 days) |
| 01 | `GUARD_RECORDS` gains C1's fields only if one of the five campaigns fights at threat 7 or more (records only); `GUARD_EVENTS_SHA256` unchanged | **identical** |
| 02, 03, 04, 05 | unedited, green. `--parties 1` has no guard, and its hall stops at 3, so C2, C3 and C4 cannot reach it | **identical**. If it moves, play moved where the design says it cannot: stop, find the cause |
| 06 | may move under T. If T is kept, it is **re-recorded in that step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS` | may move (stage 14: `122e7d56…a0e1`). Kept T sets a **new reference** in `log.md`'s "Guard references" |
| 07, 08, 09 | unedited, green | identical to the last reference |

The policy snapshot (`src/engine/policies.test.ts`) stays green throughout. If it fails, that is a stop rule.

The 50-campaign check (about 30 to 50 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

### M. Measure briefs and expected wall times

Stage 14 step 08's times: `one` 235 s, `company` 281 s, `rl10` 465 s, `long` (100) 97 s, cells 8 to 18 s each, `long` 500 1,210 to 1,706 s (loaded), `long --waiting` 601 s. C2 and C3 lengthen the long campaign: the prototype's `long` 100 took 128 to 150 s against 81 s.

| Brief | Measures | Expected |
| --- | --- | --- |
| **long** (step 01) | `long` (100, seed 1) | 2 to 4 min |
| **trial** (steps 02 to 05) | `long`; `company`; `rl10` (500, seed 1) | about 15 min (up to 30) |
| **T** (step 06) | `long`; `one`; `company`; `rl10` | about 20 min (up to 40) |
| **final** (step 07) | `standard`; `long` (100); `long` 500 seeds 1 and 2 (`--log none`, detached); `long --waiting` (100) | 1.5 to 2.5 h |

`long` 500 is expected at 30 to 35 min a seed (design §6), `long --waiting` at 10 to 16 min. A run past twice its expected time is recorded and brought to the orchestrator, unless the orchestrator has raised the factor for a loaded machine.

### R. The stage's readings

These are read from `long` (100, seed 1) unless marked. The stage 14 figures are from its step 08 and the design's trace (§4.2, §4.4).

| Reading | Stage 14 final | Kind |
| --- | --- | --- |
| The Source of 100 (out of days); fought it ready (`At the Source at 20`) | 1 (0); 3 | **report**, read by K2 to K4 |
| C1's first vanguard at 7, 9, 12 | 0.95 (616), 0.85 (256), 0.90 (78) | keep-rule input |
| C1's later vanguards at 9; guards | 0.04 (138); — | report |
| C1's short-handed line | 71 battles, 36 won | report |
| `Kit at 10` main-hand mean (C1's line); per role | 1.53; 1.5, 1.6, 1.5 | **target** at least 2.0 (Q3) |
| Workshop at the end; at level 10 (the `Workshop:` line) | 1.5; 1.5 | **target** at least 2 at either (Q3) |
| Threat 9 win rate, all (the `byThreat` table) | 0.566 | report |
| Recruits a campaign; heroes dead; wipes and promotions (the `Guild hall:` and `Company` lines) | 12.5; 3.3; 2.6 parties wiped, 0.0 promotions | report |
| Days; walking home (`Walking:`) | 708; 159 | report (Q4) |
| Post at the end; `Kit at 15` (campaigns) | 2.6; 2.3 / 2.3 / 2.0 (8) | report |
| The Source of 500, seeds 1 and 2; ready (step 07 only) | 6, 2; 18, 15 | report |

`rl10` also reports its `Kit at 10`.

## Stop rules (any measuring step)

Stop, leave the tree clean (a change not yet kept is saved as a patch under `logs/s15-NN/` and reverted), and bring the figures to the orchestrator when:

- a run fails, or exceeds twice its expected time (M);
- an early run (`one`, `company`, `rl10`) shows campaigns `out of days`;
- **a band is out**: `one` outside 215 to 250, `company` outside 220 to 260, days outside 243 to 297, heroes dead above 2.0, or `rl10` below 357. Report it; do not tune it and do not accept it. Step 05 holds it if the orchestrator directs (decision 6);
- the first vanguard at 9 falls by more than 0.03 with every other clause of the keep rule met (decision 5);
- the 50-campaign hash moves in steps 01 to 05, or after step 06 differs from the last reference;
- a change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised;
- the policy snapshot fails.

Steps 02 to 06 end by handing their tables to the orchestrator, which may stop the plan at any of them. Step 06 always stops for the user (decision 7).

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Expected | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [The baseline and the record](01-baseline-and-record.md) | C1 (S15-R1, A1); hash identical; `long` baseline with the three lines | — | sonnet / opus | 1.5 to 2 h | done (`3f2a3ad`, `5a28485`) |
| 02 | [Fill before fighting](02-fill-before-fighting.md) | C2 (S15-R2, A2); the trial brief; kept or reverted by K2 | 01 | opus / opus | 1.5 to 2.5 h | done (`c213c27` stopped on `rl10` 355; C2 landed gated through step 05: `858559a`, `a05eb0f`) |
| 03 | [Seasoned recruits](03-seasoned-recruits.md) | C3 (S15-R3, R4, A3, A4), the hall's line and the manual; the trial brief; K3 | 02 | opus / opus | 2.5 to 3.5 h | done (`c66b862`, `fecca2f`, review fixes; C3 kept, the user accepted the first vanguard at 9 at 0.86, 2026-12-03; see `log.md` Step 03) |
| 04 | [Trial: a guard before ring 9](04-guard-before-ring-9.md) | C4 (S15-R5, A5); the trial brief; K4 | 03 | opus / opus | 2.5 to 3.5 h | done (`ed5425c`; C4 reverted by K4: the Source 10 → 11; see `log.md` Step 04) |
| 05 | [Hold the bands (only if pushed)](05-hold-the-bands.md) | design §6's offsets, one at a time, when the orchestrator directs; else `skipped` | the step that stopped | opus / opus | 0, or 1 to 3 h | done (`858559a`, `a05eb0f`; C2 with offset 1, the threat 7 gate; K2 met, `rl10` 357) |
| 06 | [Trial T](06-trial-t.md) | C5 (S15-R6, A5); the T brief; K5's working; stops for the user; on a yes, the texts, tests, guard and manual | 04, 05 | opus / opus | 1.5 to 2.5 h, and 1 to 1.5 h on a yes | done (`15fefbd` measured; T kept on the user's yes, 2026-12-04, the workshop at 10 accepted at 1.1: `5e8d94c`; new reference `122e7d56…a0e1`) |
| 07 | [The final measures](07-final-measures.md) | the final brief; R's table; `bands.md` "Now" (S15-A6) | 06 | sonnet / opus | 2 to 3 h | done (commit `Stage 15 step 07: the final measures`; `Kit at 10` target missed at 1.71; figures in `log.md` "Step 07") |
| 08 | [The play script](08-play.md) | design §7's three sections in the dev build; notes in `log.md` | 06 | opus / opus | 2 to 3 h | done (commit `Stage 15 step 08: the play script`; defects: D1, minor layout; figures in `log.md` "Step 08") |
| 09 | [Document](09-document.md) | `simulator.md`, `game.md`, the balance skill, CLAUDE.md lines, the manual checked, the design's implementation notes, the stages index (S15-R8) | 07, 08 | sonnet / opus | 2 to 3 h | done (commit `Stage 15 step 09: document`; the manual checked and current, no screenshot retaken; D1 listed in the design's notes, its fix for the orchestrator) |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons. The expected times cover the engineer and one review round, with the runs at M's unloaded times.

**Blocked steps:** none.

## Execution order

01 → 02 → 03 → 04 → (05) → 06 → 07 → 08 → 09.

- **Strictly sequential from 01 through 07.** Each of these steps measures, simulations never run together, and each builds on the kept state of the one before.
- **05** runs only when the orchestrator directs it, right after the step that stopped on a band (02, 03 or 04), before the next step. If nothing is pushed by step 06, it is marked `skipped`. C5's own offset is its revert, inside step 06.
- **08** may run beside 07 if the orchestrator accepts the noise in 07's wall times; 08 runs a browser, not a simulation. The default is after 07.
- **Checkpoints to the orchestrator:** the end of each of steps 02 to 06 (its table), every stop rule, the end of 05, and step 06's user gate.

## Requirement map

| Design item | Steps |
| --- | --- |
| S15-R1 the record's split (A1) | 01 |
| S15-R2 fill before fighting (A2) | 02 |
| S15-R3 seasoned recruits (A3) | 03 |
| S15-R4 the hall's line and the manual (A4) | 03; 09 (checked) |
| S15-R5 trial C4 (A5) | 04 |
| S15-R6 trial T (A5) | 06 |
| S15-R7 the early bands hold; guard and reference (A6) | 01 to 06 (measured), 05 (held), 07 (final) |
| S15-R8 the docs | each step its own lines; 03 and 06 the manual; 09 the rest |
| §6 the stage's readings (R) | 01 to 04, 06, 07 |
| §6 the order of measuring | 01 (items 1, 2); 02 (3); 03 (4); 04 (5); 06 (6); 07 (7) |
| §6 the offsets | 05 (C2 to C4); 06 (C5's revert) |
| §7 the play script | 08 |
| §5.7 versions unchanged | every step |
| Q4 the recruit loop reported | 02 to 04, 06, 07 (out of days and days in each table); 09 (implementation notes) |

Every S15-R and S15-A item maps to a step; there are no gaps.

## Completion criteria

- `npm test` and `npm run build` pass. `npm run test:browser` passes after step 03, and after step 06 if T is kept.
- C1 is in. C2, C3, C4 and C5 are each kept or reverted by K, with their figures in `log.md`. A reverted change leaves no code. C5 is kept only on the user's yes.
- `one`, `company`, the days and the heroes dead are in their bands, and `rl10` is at least 357, or the user has decided otherwise. The `standard` cells are as `bands.md` states.
- The guard and the 50-campaign reference are green and identical to the last reference in `log.md`. The policy snapshot is green.
- R's readings are reported on the final runs. The two targets are met, or reported missed with C1's lines (Q3).
- The docs and the manual are current, the design's Implementation notes (with the play notes and the recruit-loop report) are written, and the stages index shows stage 15 done.

## Open questions

None blocks. The user's answers to Q1 to Q5 are in force (above). The orchestrator's defaults are decisions 1 to 10.

## For implementers

When you start or finish a step, update its status and commits in the task table above. Record evidence in your task file's "Execution record": commands and their output, `runlog` IDs, the guard's result, the 50-campaign hash and the figures. Record deviations and blockers there too. Anything the plan as a whole accumulates (measurements, trials, hashes, review summaries) goes in [`log.md`](log.md). Keep this index short; every implementer reads it.
