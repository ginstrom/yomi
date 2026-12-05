# Implementation plan: long campaign, stage 18 (keeping the first vanguard alive)

The long campaign's simulated player keeps a level of margin over a nest's threat while such a nest is left (V1: 1 below threat 9, 2 from threat 9 on), measured in two steps with keep rules, so its first vanguard stops stepping into rings 3, 7 and 9 at its own level, alone. A report-only line counts the first vanguard's wipes by threat. The final measures read the Source of 500 on seeds 1 and 2 against two in three. Game-rule levers and the ready level 19 are a fallback that runs only on the user's answer after stop rule (c) or (d).

**Source design:** [`docs/designs/long-campaign/stage-18-the-first-vanguard.md`](../../designs/long-campaign/stage-18-the-first-vanguard.md), committed at `8c885a64`, approved by the user on 2026-12-06 at `6bb4d464`. Feature record: [`docs/features/long-campaign-stage-18.md`](../../features/long-campaign-stage-18.md) (the orchestrator's). Previous stage: [stage 17's plan](../long-campaign-stage-17/index.md). History: [`log.md`](log.md). Written against `6bb4d464` on branch `long-campaign-stage-18` (off main `b4a6307c`), in the worktree `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`.

## Decisions in force (the user, 2026-12-06)

- **Q1 (c):** V1, the simulated player's margin (1 below threat 9, 2 from threat 9 on), in two measured steps (V1a, V1b) with keep rules. Game-rule levers only as a fallback **if V1 leaves the Source of 500 below 320 on either seed**, and that fallback **stops for the user before any band moves**.
- **Q2:** the long campaign's player is more careful than the early bands' (loot and margin); recorded in `simulator.md`.
- **Q3:** the ready level stays 18; 19 only under stop rule (c). The first vanguard's rate at 20 is reported even below 0.87.
- **Q4:** two in three is met at **320 or more of 500 on both seeds**, outright at **333 on both**.
- **Q5:** the reserve (V2, 116 of 200 against margin alone's 127) is withdrawn; its negative result goes in `levers.md`.
- **Only the user changes a band or accepts an out-of-band figure.**

## Decisions taken for the orchestrator

Defaults the plan is written to; each is a departure or a refinement of the design, flagged in "Open questions".

1. **The first-wipe line comes first (step 01), not after V1.** It is report only and moves no play, so every later measure prints it; design §6.3 item 4's 50-campaign check is step 01's.
2. **`firstWipe` is never set with `--near-source`.** The refactor guard's fifth campaign is a vanguard wiped on day 29; an ungated field would add a key to its record and fail `toEqual(GUARD_RECORDS)`, which S18-A1 forbids. Gated as stage 17's loot fields were.
3. **V1a and V1b share one shape.** Step 02 writes the whole contract with `CAREFUL_MARGIN_FAR = 1` (margin 1 everywhere: V1a); step 03 sets it to 2 (V1b). A reverted V1b leaves it at 1 with its doc comment saying so.
4. **A failed V1a clause is a stop, not a revert.** The user chose V1 and V1b builds on it. A failed V1b clause on the Source or the win rates reverts to V1a and the plan goes on; a failed kit, out-of-days or encampment clause is stop rule (b) for either.
5. **A Source rise of 1 to 3 (design §6.2) is decided on seed 2:** `long` 100 seed 2 on the state before and with the change; kept if seed 2 rises by **4 or more**, otherwise as a failed Source clause (decision 4). The design gives no seed 2 threshold; this repeats its seed 1 rule.
6. **The start figures are cited, not re-run:** stage 17 step 08's `long` 100 seed 1 (50 of 100) and 500 (264, 256). The design's trace (#1209 on main `b4a6307c`, the same simulator code as this branch) read 104 of 200, the same campaigns. Seed 2's `long` 100 start (43, stage 17 step 01) is re-measured if decision 5 needs it, as the code has had refactors since.
7. **The play script (design §7) is folded into the docs step (06):** it is inferred, one walk, and its notes go to the design's Implementation notes.

## Scope and shared constraints

- **In:** S18-R1, R4, R5; S18-A1 to A4; design §6's measurements and §7's play script. R3 (V3) and any rule lever only in step 05, on the user's answer.
- **Out:** V2 (withdrawn, Q5); the early player and its loot (stage 17 Q2's follow-up); the workshop and runes at 10 (accepted); `guardChoice` and `FILL_BEFORE_THREAT`; UI, scenes, sprites, sounds. **No band changes.**
- **Environment.**
  - Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, branch `long-campaign-stage-18`. Never run a simulation in another worktree.
  - `node_modules` is installed; if missing, `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci`.
  - Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run scripts/simulate.test.ts` runs the simulator's tests. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - No `src/` change is planned, so no `npm run build` or browser test, except in step 05 (a rule lever) and step 06 (the play script uses the dev server).
  - Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-NN-<role>" --timeout <seconds> -- <command>`, the timeout about twice the expected time (M).
- **Agents.** An engineer may spawn `yomi-measure` (simulator runs) and no other agent.
- **Measurements** go through `yomi-measure`, in this worktree only, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never two simulations at once**, in any step or beside any other step. Batch a step's measures into one brief, in its task file's order. Logs go to `logs/s18-NN-*.txt` (git-ignored).
- **The prototype is a guide, not acceptance.** `logs/s18-design/` (git-ignored): `diag.ts` (the trace), `an.py`, `diag-s1-200.jsonl` (#1209), `proto-targets.ts` (`P_MARGIN`, `P_MARGIN9`), `proto-hall.ts` (`P_RESERVE`), and the three prototype `.jsonl`. Read them; never import or commit them.
- **Determinism.** No step adds, drops or reorders a draw of any RNG. `nextTarget` and the record helpers draw nothing.
- **Versions.** `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27 (S18-R5). A change that would need either raised is a stop.
- **Skills to load** (each task file names its files): `.claude/skills/yomi-balance/` (`bands.md`, `guards.md`, `levers.md`, `running.md`) for every step; `.claude/skills/yomi-manual/SKILL.md` only if step 05 keeps a rule a player sees.
- **Commits.** On `long-campaign-stage-18` once `npm test` passes, without pushing. Stage files by path. Messages read `Stage 18 step NN: <title>`, no attribution lines. A kept change is committed with its figures in the message. A reverted change leaves no code: its figures go in `log.md` and its patch under `logs/s18-NN/`. No step edits `docs/features/long-campaign-stage-18.md`.
- **Docs and caps.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong; step 06 writes the rest. `scripts/claudeMd.test.ts` caps each skill file and directory `CLAUDE.md` at 8,000 bytes. At `6bb4d464`: `bands.md` 7,991, `levers.md` 7,975, `src/game/CLAUDE.md` 7,965, `running.md` 6,601, `scripts/CLAUDE.md` 2,465. An edit to the first three trims as much as it adds, moving history to `docs/reference/game.md` "Scaling".

## Contracts

Task files copy each contract they produce or consume unchanged. "Existing" means at `6bb4d464`. A step that changes a contract updates this index and every task file that copies it.

### W. The first-wipe line (step 01; report only)

- `CampaignRecord` (`scripts/campaign/record.ts`) gains an **optional** field, after `lootGold`:

  ```ts
  /** Stage 18, report only: the threat and day (`world.turn`) of the first vanguard's wipe (none before it); absent if it was never wiped, and always with `--near-source`. */
  firstWipe?: { threat: number; day: number }
  ```
- `export function noteFirstWipe(run: CampaignRun, role: Role, threat: number): void` in `scripts/campaign/run.ts`, beside `countCost`: sets `run.record.firstWipe = { threat, day: run.game.world.turn }` when `!run.args.nearSource`, `role === 'vanguard'`, `run.record.roles.vanguard.wipes === 0` and `firstWipe` is absent; otherwise does nothing. `wipe` calls it with `target.threat` **before** `record.wipes++` and `record.roles[role].wipes++`.
- `export function firstWipeLine(records: readonly CampaignRecord[]): string` in `scripts/simulate.ts`: `First vanguard wiped: threat 3 20, 7 16, 9 50; never 85`: the count of records by `firstWipe.threat`, threats ascending, the first prefixed `threat `, then `; never N` (records without `firstWipe`). With no wipe: `First vanguard wiped: —; never N`. The summary prints it directly after the `First vanguard's cost:` line, **only when `!args.nearSource`**.
- `running.md` ("Which line carries each figure") and `docs/reference/simulator.md` (a "Stage 18 additions" note) name the line in step 01.

### V. The careful margin (steps 02 and 03; the simulated player, long only)

In `scripts/campaign/targets.ts`:

```ts
/** With the Source far, nests of this threat or lower need no margin: the ready-made party starts at level 1 among them. */
export const CAREFUL_FREE_THREAT = 2
/** With the Source far, the levels the careful party keeps above a nest's threat while such a nest is left (stage 18). */
export const CAREFUL_MARGIN = 1
/** The margin from `CAREFUL_FAR_FROM` on: 1 in step 02 (V1a), 2 in step 03 (V1b) if kept. */
export const CAREFUL_MARGIN_FAR = 1
export const CAREFUL_FAR_FROM = 9
export const carefulMargin = (threat: number): number => (threat >= CAREFUL_FAR_FROM ? CAREFUL_MARGIN_FAR : CAREFUL_MARGIN)
```

In `nextTarget`, directly after `upTo` (the existing `far` moves up to here and is reused below):

```ts
const far = source !== null && source.threat > NEAR_SOURCE.threat
// With the Source far, the careful party keeps a margin over a nest's threat while such a nest is left (stage 18).
const careful = far ? upTo.filter((l) => l.threat <= CAREFUL_FREE_THREAT || l.threat <= lowestLevel(members) - carefulMargin(l.threat)) : upTo
const pick = careful.length > 0 ? careful : upTo
```

- `pick` replaces `upTo` in the threatened-site choice (`pushing`), the raided-route choice (`raiding`) and the nearest choice (`pool = upTo.length > 0 ? pick : …`). The fallback when `upTo` is empty (far: the lowest threat left; near: the nearest of all) and the Source rule are unchanged.
- With `--near-source` (`far` false) the result is identical for every input. Nothing is drawn.
- Every caller sees the same choice (`decide`'s `'choose'`, the `guarded` refill gate and `forgeErrand`'s foe, `visitFacilities`' target): intended. `guardChoice` does not call `nextTarget` and is unchanged.
- **Step 03** changes only `CAREFUL_MARGIN_FAR` to 2 and its doc comment (and the tests and docs that state it).
- `nextTarget`'s doc comment and `scripts/CLAUDE.md`'s `nextTarget` sentence state the margin (step 02; step 03 the 2).

### K. Keep rules (design §6.2, decisions 4 and 5)

"The Source" is `Beat the Source` of `long` 100 seed 1. "The first vanguard at T" is the `First vanguard:` line's first-vanguard rate at T.

| Change | Measured against | Kept when |
| --- | --- | --- |
| V1a (step 02) | the start (R) | the Source rises by **4 or more** (54+; a rise of 1 to 3: decision 5); the first vanguard at 7 and 9 each no more than 0.02 below the start (0.97, 0.95 floors); `Kit at 10` mean at least 1.90; out of days at most 5; encampment lost at most 2; the 50-campaign hash identical and the refactor guard unedited. **Any failure is a stop** (decision 4) |
| V1b (step 03) | V1a's kept figures | the Source rises by **4 or more** over V1a's (1 to 3: decision 5); the first vanguard at 7 and 9 each no more than 0.02 below V1a's and no lower than 0.97 and 0.95; `Kit at 10` at least 1.90; out of days at most 5; encampment lost at most 2; hash identical, guard unedited. A Source or win-rate failure **reverts to V1a**; a kit, out-of-days or encampment failure is **stop rule (b)** |

Reported, not kept on: the first vanguard at 20 (Q3), `At the Source at 20`, the cost line, days, heroes dead, recruits, the workshop and runes at 10, the loot line, the first-wipe line, guard wipes.

### A. The final acceptance (step 04; S18-A2, A3)

On `long` 500 (`--log none`), seeds 1 and 2: **met outright** at 333 or more on both; **met within noise** at 320 to 332 on either with both at 320 or more (stop rule d); **short** below 320 on either (stop rule c). Also on each: first vanguard at 7 and 9 no more than 0.02 below 0.99 and 0.97; `Kit at 10` mean at least 1.90; out of days at most 25 of 500; encampment lost at most 10 of 500. The waiting check holds (income campaigning above waiting).

### G. The guard regime

| Steps | Refactor guard (`scripts/simulate.test.ts`, `describe('the refactor guard')`) | 50-campaign hash | Policy snapshot |
| --- | --- | --- | --- |
| start | green | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` (stage 16 step 02; identical through stage 17) | green |
| 01, 02, 03, 04, 06 | **unedited**, green | **identical** | unedited |
| 05 (only on the user's answer) | a rule lever may move it; re-recorded only if the user keeps the lever | may move; a kept lever sets a new reference in `log.md` | unedited unless a lever moves a foe's choice (a stop) |

The 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

### M. Measure briefs and expected wall times

Under outside load (the orchestrator's figures): the 50-campaign check about 1 to 2 min; `long` 100 about 5 to 10 min alone, up to 25 under load (the margin lengthens campaigns about 20%); `long` 500 about 25 to 40 min a seed under load; `long --waiting` (100) about as long as `long` 100 twice. `long` commands: `npm run simulate -- --campaign --battles <100|500> --seed <1|2> --log none [--waiting] > logs/s18-NN-<label>.txt`.

| Brief | Measures (in order) | Expected |
| --- | --- | --- |
| **W** (step 01) | the 50-campaign check | 2 min |
| **V1a** (step 02) | the 50-campaign check; `long` 100 seed 1; if decision 5: `long` 100 seed 2 on the start tree, then with V1a | 30 min (80 with seed 2) |
| **V1b** (step 03) | the 50-campaign check; `long` 100 seed 1; if decision 5: `long` 100 seed 2 with V1a, then with V1b (or cite step 02's V1a seed 2 run if it exists) | 30 min (80) |
| **final** (step 04) | the 50-campaign check; `long` 500 seed 1; `long` 500 seed 2; `long --waiting` 100 seed 1. `standard` is not run while the hash is identical | 2 to 2.5 h |
| **fallback** (step 05) | only what the user names (step 05's menu) | per trial |

A run past twice its expected time is noted; a `long` 500 past 60 minutes is stop rule (e).

### R. The start readings (stage 17 step 08, `long` 100 seed 1, unless marked)

| Reading | Start | Kind |
| --- | --- | --- |
| The Source of 100 (out of days; encampment lost) | 50 (1; 0) | **keep** (+4 a step) |
| Seed 2, `long` 100 (stage 17 step 01, K1) | 43 (1); first vanguard 0.99, 0.94, 0.84 | decision 5's start (re-measured if needed) |
| First vanguard at 7, 9, 20 | 0.99 (800), 0.97 (637), 0.87 (47) | keep at 7, 9; report at 20 |
| `Kit at 10` mean (F, A, M; campaigns) | 1.97 (1.99, 1.95, 1.97; 72) | keep at least 1.90 |
| `At the Source at 20` (fought, ready) | 53, 52 | report |
| Cost line at 7, 9 | 0.07, 0.16 (0.09, 0.27) | report |
| Days; heroes dead; recruits | 1,127; 6.7; 21.8 | report |
| Workshop at 10; runes worn at 10; loot | 0.8; 0.0, 0.1, 0.0; 97.6 items, 1,344 gold | report |
| The Source of 500, seeds 1 and 2 (out of days; fought at 20) | 264 (6; 280), 256 (3; 280) | **A** (step 04) |
| Waiting check | 2.9 against 0.8 | holds (step 04) |
| The design's trace (200, seed 1, #1209) | 104 beat; first vanguard never wiped 85; first wipes at 3, 7, 9, 20: 20, 16, 50, 11 | the first-wipe line's start |
| Prototypes (200, seed 1) | margin 1: 127; margin 1, 2 from 9: 136 | a guide only |

### The bands (the user's; `bands.md`; not to move)

`one` 215 to 250 (234); `company` 220 to 260 (234); `rl10` 370 to 420 (382); days (`one`) 243 to 297 (262); heroes dead (`one`) at most 2.0 (1.0); the cells as `bands.md`. Steps 01 to 04 cannot reach them (the hash identical).

## Stop rules (any measuring step)

Stop and bring the figures to the orchestrator when any of the following happens. Leave the tree clean first: save a change not yet kept as a patch under `logs/s18-NN/`, revert it, and commit the figures (`log.md`, the task file, this index).

- **(a)** The 50-campaign hash moves where G says identical, or the refactor guard fails.
- **(b)** A change would be kept but takes `Kit at 10` below 1.90, out of days above 5 of 100, or encampment lost above 2 of 100.
- **(c)** After V1 the Source of 500 is below 320 on either seed: V3 and the rule levers go to the user with the figures; nothing is tuned past this.
- **(d)** The Source of 500 is 320 to 332 on either seed (both 320 or more): reported as within noise of two in three; the user decides whether V3 is tried.
- **(e)** A `long` 500 run passes 60 minutes (a hang, not a result), or any run fails.
- Any V1a clause fails (decision 4).
- A change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised, or the policy snapshot fails.
- In step 05: **every** trial ends with its figures to the user before anything is kept; a band read outside its range is reported, never tuned or accepted.

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Expected | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [The first-wipe line](01-first-wipe-line.md) | W (S18-R4, A4's line); 50-campaign check identical | — | sonnet / opus | 1 to 1.5 h | done (`c9f112ff`) |
| 02 | [V1a: the margin of 1](02-margin-one.md) | V with `CAREFUL_MARGIN_FAR` 1 (S18-R1, A1, A4); the V1a brief; kept or stop | 01 | opus / opus | 2 to 3 h (+1 h with seed 2) | done (kept; the Source 64; `9f612614`, `69e5f91a`) |
| 03 | [V1b: 2 from threat 9](03-margin-two-from-nine.md) | `CAREFUL_MARGIN_FAR` 2; the V1b brief; kept or reverted to V1a | 02 | sonnet / opus | 1.5 to 2.5 h (+1 h with seed 2) | done (kept; the Source 70) |
| 04 | [The final measures](04-final-measures.md) | A (S18-A2, A3); `long` 500 both seeds, waiting; `bands.md` "Now"; stop (c) or (d) to the user, or met | 03 | sonnet / opus | 2.5 to 3.5 h (runs 2 to 2.5) | pending |
| 05 | [Fallback trials (only on the user's answer)](05-fallback.md) | V3 (ready 19) after stop (c) or (d); a rule lever (WP7, OC9, seasoned recruits) only after stop (c); as the user names; measured, reverted, to the user | 04 | opus / opus | 0, or per trial | blocked (runs only on the user's answer to stop rule c or d; skipped if A is met outright) |
| 06 | [Play script and document](06-play-and-document.md) | design §7 (inferred); reference docs, balance skill, CLAUDE.md lines, design's Implementation notes, stages index row 18; manual checked | 04 (and 05) | sonnet / opus | 2 to 3 h | pending |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons. Expected times cover the engineer and one review round, with M's run times.

## Execution order

01 → 02 → 03 → 04 → (05) → 06, strictly sequential: 02 to 05 each measure on the kept state of the one before, and simulations never run together. 01 may be reviewed while 02's code is written, but 02's brief waits for 01's commit (its measures print the new line).

**Checkpoints to the orchestrator (the stop points that come back to the user):**
- the end of 02 (V1a kept, or a stop with the figures);
- the end of 03 (V1b kept or reverted; a stop under (b));
- the end of 04 (always): met outright (05 skipped), or stop (d) (320 to 332: the user decides on V3), or stop (c) (below 320: V3 and the rule levers to the user);
- inside 05, after every trial, before anything is kept or a band moves;
- every stop rule.

## Requirement map

| Design item | Steps |
| --- | --- |
| S18-R1 the margin, far and near (A1, A4) | 02 (margin 1), 03 (2 from 9) |
| S18-R2 the reserve (withdrawn, Q5) | 06 (`levers.md` line only) |
| S18-R3 ready level 19 (conditional, Q3) | 05 (only on the user's answer) |
| S18-R4 the first-wipe line (A4) | 01 |
| S18-R5 no rule, save or event change | every step; 05 only on the user's answer |
| S18-A1 hash identical, guard unedited | 01, 02, 03, 04 |
| S18-A2 the Source of 500 ≥ 320 on both seeds (333 outright) | 04 |
| S18-A3 first vanguard at 7, 9; kit; out of days; encampment | 02, 03 (keep), 04 (final) |
| §6.3 the order of measuring | 01 (item 4, moved first: decision 1), 02 and 03 (item 2), 04 (item 5), 05 (item 6) |
| §7 the play script | 06 |
| §5.6 docs; Q2 and Q5 records | each step its lines; 06 the rest |

Every S18-R and S18-A item maps to a step.

## Completion criteria

- `npm test` passes; no `src/` change unless step 05 keeps a lever on the user's answer.
- V1a kept (or the user decided otherwise); V1b kept or reverted by K, figures in `log.md`; a reverted change leaves no code.
- The final measures recorded; A met, or the user's decision on stop (c) or (d) recorded and carried out.
- The refactor guard and the 50-campaign reference green and identical to `459aaf71…a913` (or a new reference set by a lever the user kept).
- The docs current (`simulator.md` with Q2's two players, `levers.md` with V1 and Q5's withdrawn reserve, `bands.md` "Now", `running.md`, `game.md` "Scaling", `scripts/CLAUDE.md`); the design's Implementation notes with the play notes; the stages index row 18.

## Open questions

None blocks steps 01 to 04. Step 05 is blocked by design on the user's answer at the end of step 04. Departures from the design, for the orchestrator:

- The first-wipe line moved to step 01 (decision 1) and gated on the far Source (decision 2): the design's ungated field would fail the refactor guard.
- A failed V1a is a stop, not a revert (decision 4); the design says "kept or reverted" for both.
- Decision 5 sets a seed 2 threshold (4 or more) the design leaves open.
- The play script folds into the docs step (decision 7).

## For implementers

When you start or finish a step, update its status and commits in the task table above. Record evidence in your task file's "Execution record": commands and their output, `runlog` IDs, the guard's result, the 50-campaign hash and the figures. Record deviations and blockers there too. Anything the plan as a whole accumulates (measurements, trials, hashes, review summaries) goes in [`log.md`](log.md). Keep this index short; every implementer reads it.
