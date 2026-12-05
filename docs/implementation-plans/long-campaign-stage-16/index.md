# Implementation plan: long campaign, stage 16 (battle strength)

The simulator's record gains the cost of the first vanguard's wins (B0, report only). From level 9 every character's weapon blows grow 1 damage every second level (B1, a rule of play), shown on the character panel's damage hover. Three ring outliers each field one foe fewer at their top threat (B2, three trials), and the far Source's Horror drops to armour class 70 (B3, a trial, last). The auto-resolve estimate's hover names the heroes at risk and the heroes lost on average (F1, player-facing).

**Source design:** [`docs/designs/long-campaign/stage-16-battle-strength.md`](../../designs/long-campaign/stage-16-battle-strength.md), committed at `703b759` and approved by the user on 2026-12-04 at `c8c84e3`. Feature record: [`docs/features/long-campaign-stage-16.md`](../../features/long-campaign-stage-16.md). Previous stage: [stage 15's plan](../long-campaign-stage-15/index.md). History: [`log.md`](log.md). Written against `c8c84e3` on branch `long-campaign-stage-16` (off main `deb0064`), in the worktree `/Users/ryan/personal/yomi-stage-16`.

## Decisions in force (the user, 2026-12-04)

- **Q1 yes:** B1, the damage line, is a rule of play: from level 9, step 2, bandits too. It is kept by K1's measured clauses; the user's yes is already given.
- **Q2 yes:** B2's three counts are trials, one at a time, in the order Worg Riders, Wolf Pack, Bandit Camp, each kept by K2. **A ring cell above 475 comes back to the user** (step 04; the user kept WR9 at 497 on 2026-12-04). **From step 05, a ring cell above 475 is reported, not a stop, when every other K2 clause is met** (the user, 2026-12-04).
- **Q3 yes:** B3 (the far Horror's armour class 70) runs **last**, kept by K3's measured clauses.
- **Q4:** the kit target goes to a design of its own. This stage reports `Kit at 10` and `Kit at 15` only.
- **Q5 yes:** F1, the estimate's hover names the heroes at risk and the heroes lost on average. The button's label does not change.
- **Q6** (report only): the vision stays the measure; the Source of 100 and of 500 are reported.
- **Only the user changes a band or accepts an out-of-band figure.** A measuring step that lands out of band stops and reports. It does not accept the figure or tune it.

## Decisions taken for the orchestrator

Each is a default the plan is written to. Where the design and the code disagree, the code wins.

1. **B0's line divides by different counts.** "Won with a hero dead" is a share of the first vanguard's battles **fought** at that threat. "Heroes a won battle" is a share of its battles **won**. The design's trace (`logs/s16-design/base-an.json`) gives 109 of 634 (0.17) and 170 heroes in 611 won (0.28) at threat 7, and 70 of 355 (0.20) and 120 in 321 (0.37) at 9.
2. **B0 is its own function, `costLine`.** `generationLines` and its tests stay unchanged.
3. **Any K1 failure stops for the user.** B1 is a rule the user approved, so a failed K1 clause is a stop, not a revert. The change stays uncommitted, with its patch saved under `logs/s16-02/`.
4. **What counts as noise.** "Holds" for the first vanguard's rate means a fall of at most 0.03. "The cost line does not rise" reads its first figure (won with a hero dead) at two decimals. Under K2 or K3:
   - a rise of 0.01, or a fall of 0.01 to 0.03 in a rate that must rise, with every other clause met, is a stop for the orchestrator;
   - anything larger fails the rule: revert, record, go on.
   A band out is always a stop.
5. **The manual's §7 sentence on the damage line goes in step 02's keeping commit.** The root `CLAUDE.md` says a rule's manual text changes with the rule. Step 03 adds the panel's hover and its sentence in §4.
6. **The character panel has no hover on its stat lines today.** Design R3 assumes one. Step 03 adds a hover zone over the Character tab's `Damage:` line that shows the panel's existing tooltip (contract B1-P). The alternative was to put the figure inline (`Damage: 1d8+5 (+2 from level)`). The hover is what the design and the user's answer name.
7. **F1's average uses words below 0.05.** An average below 0.05 reads "under 0.1 heroes lost on average", because one fall in 40 trials would otherwise print "0.0". A hero is named when it fell in at least one trial, since `forecastFigure` gives any share above 0 at least 5%.
8. **The estimate fixture** (`src/game/forecast.test.ts`, "the estimate fixture") moves with play:
   - B1 moves the entries with heroes at level 9 or more and the bandit entries at threat 9 or more. Step 02 re-records those entries (`logs` and tallies), each named in the doc comment.
   - B3 moves the `source_guardians` 20 entry, which step 08 re-records if B3 is kept.
   - F1 adds `fallen` to every entry's `forecast`, and changes no `samples`, `wins`, `heroLost`, `stalled` or `logs`.
9. **`one` runs in a B2 trial only if the 50-campaign hash moved.** An identical hash means the early campaign did not move, as in stage 15.
10. **The policy snapshot** (`src/engine/policies.test.ts`) may be re-recorded in two places, saying why in the test's title: in step 02, every line at threat 9 or more (the test levels the party to each threat, so the damage line moves every encounter there, monsters' included; a move below threat 9 is a stop), in a kept B2 step if it fails on that encounter at that threat, and in a kept step 08 if it fails on the `source_guardians` lines above threat 5 alone (the far Horror; accepted as forced, 2026-12-04). A failure anywhere else is a stop.
11. **The final brief adds `sweep`.** B1 moves every report-only ring cell at levels 9 and up, so `bands.md` "Now" would otherwise list stale ring cells. This departs from design §6, item 6.
12. **B3 needs no yardstick exception.** At level 20 the expected kit's chance to hit is 115, and B1 does not change it (it moves damage only), so the armour-class range is 60 to 80 and 70 sits inside it. The yardstick test decides.
13. **Steps 03 and 09 run no simulation.** Each may run beside a measuring step only with the orchestrator's go-ahead (browser tests skew wall times). The default is the order below.

## Scope and shared constraints

- **In:** S16-R1 to S16-R8, S16-A1 to S16-A7, design §6's measurements and §7's play script.
- **Out:** design §2's Out list:
  - the kit target, grades 4 and 5, and higher-tier spells;
  - foe tuning beyond B2 and B3 (no Ogre Camp or Salamander Pool count);
  - the home rings' losses, the recruit loop (reported only), and a policy that reads the estimate.
  - No band changes.
- **Environment.**
  - `node_modules` is installed in the worktree; if it is missing, run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci`.
  - Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
  - Work only in `/Users/ryan/personal/yomi-stage-16`, and never run a simulation in another worktree.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` runs one file. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing a step that touches `src/`.
  - Run `npm run test:browser` (or `-- -t <name>`) after any change to a scene, after reading `e2e/CLAUDE.md`. Steps 03 and 09 are player-facing and need it.
  - Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-NN-<role>" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
- **Agents.** An engineer may spawn `yomi-measure` (simulator runs) and `yomi-asset-check` (no asset changes in this stage) and no other agent.
- **Measurements** go through `yomi-measure`, in this worktree only, by the measure names of `.claude/skills/yomi-balance/bands.md`.
  - **Never run two simulations at once**, in any step or beside any other step.
  - Batch a step's measures into one brief, in the order its task file gives.
  - Logs go to `logs/s16-NN-*.txt` (git-ignored).
- **The prototype is a guide, not acceptance.** `logs/s16-design/` (git-ignored) holds the design's traces and tools:
  - `base.txt` and `base.jsonl`: stage 15's final run, traced (runlog #886);
  - `an.py`, the battle analysis, with its output `base-an.json`;
  - `replay.ts`, `cell.ts`, and the prototype outputs `b1f7.txt`, `p3f7.txt`, `p3-one-from7.txt`, `p3f7-rl10.txt`;
  - `proto-d1/`, the scratch copy behind environment flags: `EDGE_FROM`/`EDGE_STEP` for B1, `P_RING9` for the threat 9 counts, `P_BC7`, `P_HORROR_AC`.
  Read them; never import them or commit them.
- **Determinism.** No step adds, drops or reorders a draw of the world RNG, the loot stream or a battle's RNG. The record field and F1's counts draw nothing.
- **Versions.** `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27 (design §5.8). B1 is derived, B2 and B3 are encounter data, and F1 is an unsaved estimate. A change that would need either raised is a stop.
- **Derived, never stored.** The damage line is added in `deriveCombatStats`; nothing stores it.
- **Skills to load** (each task file names its files):
  - `.claude/skills/yomi-balance/` (`bands.md`, `guards.md`, `levers.md`, `running.md`) for every measuring step;
  - `.claude/skills/yomi-manual/SKILL.md` (and its `screenshots.md`) for steps 02, 03, 09 and 12;
  - `.claude/skills/yomi-add-content/encounter.md` for steps 04 to 06, and `foe.md` for step 08.
- **Commits.** Commit on `long-campaign-stage-16` once `npm test` passes, without pushing. Stage files by path. Messages read `Stage 16 step NN: <title>`, with no attribution lines. A kept change is committed with its figures in the message. A reverted change leaves no code: its figures go in `log.md` and its patch under `logs/s16-NN/`.
- **Docs and caps.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong, and step 12 writes the rest.
  - `scripts/claudeMd.test.ts` caps the root file at 16,000 bytes, and each directory's `CLAUDE.md` and each skill file at 8,000.
  - At `c8c84e3`: `src/game/CLAUDE.md` 7,985, `levers.md` 7,976, `bands.md` 7,974, `running.md` 6,245, `src/character/CLAUDE.md` 5,485, `scripts/CLAUDE.md` 2,255.
  - An edit to the first three must trim as much as it adds, moving detail to `docs/reference/`.
  - `docs/features/long-campaign-stage-16.md` is the orchestrator's; no step edits it.

## Contracts

Task files copy each contract they produce or consume unchanged. "Existing" means at `c8c84e3`. A step that changes a contract updates this index and every task file that copies it.

### B0. The cost in the record (step 01; read by steps 02 to 10)

- `CampaignRecord` (`scripts/campaign/record.ts`) gains one **optional** field, absent (not empty) until the first vanguard wins a battle at threat 7 or more:
  `firstCost?: Record<number, [number, number]>`, keyed by threat, each pair `[wonWithDeath, heroesDead]`: the first vanguard's won battles at that threat in which at least one member fell, and the members who fell in its won battles there.
- It is counted in `fightAt` (`scripts/campaign/run.ts`) after `rewardVictory`, by an exported `countCost(record: CampaignRecord, role: Role, threat: number, dead: number): void`. `dead` is `dead.length` from `rewardVictory`.
  - It is a no-op below threat 7 (`GENERATION_THREAT`) and for any battle that is not the first vanguard's. The first vanguard is `role === 'vanguard' && record.roles.vanguard.wipes === 0`, as `countGeneration` reads it.
  - Otherwise it creates the threat's key at `[0, 0]` if absent, adds 1 to `wonWithDeath` when `dead > 0`, and adds `dead` to `heroesDead`.
- The summary prints one line, `costLine(records: readonly CampaignRecord[]): string`, exported from `scripts/simulate.ts`, directly after `First vanguard short-handed at threat 7+:`:

  ```
  First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …
  ```

  - It lists, in rising threat, every threat at which the first vanguard fought at least one battle (summed `byGeneration[t].first[0]` above 0).
  - `a` is the summed `wonWithDeath` divided by the summed `first[0]` (battles fought). `b` is the summed `heroesDead` divided by the summed `first[1]` (battles won), or `—` when none was won. Each is printed `toFixed(2)`. A threat with no `firstCost` key counts `[0, 0]`.
  - The first threat carries the words in full; the rest carry the figures only (`9 0.20, 0.37`).
  - With no first-vanguard battle at 7 or more, the line reads `First vanguard's cost: —`.
- `running.md`'s "Which line carries each figure" and `docs/reference/simulator.md` ("Campaigns") name the field and the line.

### B1. The damage line (step 02; a rule of play)

In `src/character/character.ts`:

```ts
/** The level from which a character's blows grow, and the levels each further point takes (campaign §6.4's damage line). */
export const DAMAGE_LINE_FROM = 7
export const DAMAGE_LINE_STEP = 2
/** Weapon damage a character's level adds: 0 to level 8, 1 at 9 and 10, 2 at 11 and 12, … 5 at 17 and 18, 6 at 19 and 20. */
export function levelDamage(level: number): number {
  return Math.max(0, Math.floor((level - DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))
}
```

- `deriveCombatStats` adds `levelDamage(character.level)` to `damageBonus`, for every main hand (melee, bow, crossbow, wand) and bare hands. A technique that strikes with the weapon's damage carries it, as it carries strength's might.
- Unchanged: spells, techniques' own dice, on-hit damage, `imbueDamage`, and monsters' blocks.
- Bandits gain it through `banditStats`, which derives their stats with `deriveCombatStats`.
- The manual's §7 "Experience and levels" gains one sentence: "From level 9 every hero's weapon blows do 1 more damage, and 1 more every second level after (+6 at levels 19 and 20); bandits grow the same way."

### B1-P. The damage line on the character panel (step 03)

- On the Character tab (`InventoryScene`), pointing at the `Damage:` line of the "In battle" block shows the panel's tooltip. Pointing away hides it.
- Its lines come from a Phaser-free helper, `damageHoverLines(level: number): string[]`, in a `src/scenes/` helper module:
  - when `levelDamage(level) > 0`, first `+<levelDamage(level)> from level`;
  - always `From level 9, weapon blows do 1 more damage, and 1 more every second level.` Its numbers come from `DAMAGE_LINE_FROM` and `DAMAGE_LINE_STEP`; it says "every second level" when the step is 2, and "every <n>th level" otherwise.
- `InventoryProbe` (`src/testHook.ts`) gains `damageLine: { x: number; y: number; width: number; height: number } | null`: the hover zone on screen, or null off the Character tab. The existing `tooltip` probe field lists the lines while it shows.
- The manual's §4 "Character" gains one sentence: hovering the damage shows what the hero's level adds.

### B2. The ring outliers (steps 04 to 06; three trials)

| Step | Encounter (`src/game/encounters.ts`) | Counts now | Trial | Its threat; its cell |
| --- | --- | --- | --- | --- |
| 04 | `WORG_RIDERS` | `[3, 3, 5]` (7 to 9) | `[3, 3, 4]` | 9; `wr9` |
| 05 | `WOLF_PACK` | `[4, 4, 4, 5]` (6 to 9) | `[4, 4, 4, 4]` | 9; `wp9` |
| 06 | `BANDIT_CAMP` | `[2, 2, 2, 4, 4]` (3 to 7) | `[2, 2, 2, 4, 3]` | 7; `bc7k` |

- `ENCOUNTER_COUNTS` reads each `EncounterDef`'s `counts`; nothing else changes.
- In `src/game/encounters.test.ts`:
  - the Bandit Camp's count falls at 7, so step 06 adds `bandit_camp` to `falls` and `FALLS` (`{ 7: -1 }`), with a doc line in the block above them, as for the Wyvern Roost; its experience at 7 is then less than at 6;
  - the Wolf Pack at `[4, 4, 4, 4]` is flat, which the "more at the top" check already allows;
  - the Worg Riders still rise.
- `docs/reference/game.md` states the counts in two places, which the keeping step updates: the encounter list (Wolf Pack, Worg Riders) and "Bands and counts" (the Bandit Camp's "4, 4 at 6 and 7").

### B3. The far Source (step 08; a trial, last)

- `SOURCE_HORROR_STATS.ac` (`src/combat/combat.ts`) goes from 80 to 70. Its doc comment says so ("tuned to the campaign's kit, stage 16").
- `BLIGHT_HORROR_STATS`, the near-home Source (threats 1 to 5) and `SOURCE_AT_20`'s slots and count are unchanged.

### F1. Who is at risk (step 09; player-facing)

In `src/game/forecast.ts`:

```ts
export interface Forecast {
  samples: number
  wins: number
  heroLost: number
  stalled: number
  /** For each player-side unit, in the start's order (its setup's or snapshot's units with side 'player'), the samples that ended with it at hp <= 0. */
  fallen: number[]
}
export function forecastHint(forecast: Forecast | null, names: readonly string[] = []): string
```

- **Counting.**
  - `Forecaster`'s constructor sizes `fallen` from the start's player units, all at 0.
  - `record` adds 1 for each player unit at hp 0 or less when a sample ends.
  - `step` returns a copy (`fallen: [...]`).
  - `heroLost`, `wins`, `stalled` and every sample's play are unchanged.
- **`forecastLabel`** is unchanged.
- **`forecastHint` with `heroLost === 0`** is unchanged, word for word.
- **`forecastHint` otherwise** puts `: <named>; <average> heroes lost on average` directly after `a hero dies in <about(heroLost)>`, before the drag part and `. Your own play may do better.`
  - `<named>`: at most three heroes with `fallen[i] > 0`, the most falls first (ties in setup order), each as `<name> <about(fallen[i])>`, joined by `, `.
  - The name is `names[i]`, or `Hero <i + 1>` when there is none. `about` is the hint's existing wording ("about 25%", "over 95%").
  - `<average>`: the summed `fallen` over `samples`, `toFixed(1)`, or `under 0.1` when below 0.05.
- **Example (S16-A6):** `{ samples: 40, wins: 36, heroLost: 10, stalled: 0, fallen: [10, 6, 0] }` with names `['Aldric', 'Brenna', 'Corin']` gives
  `Estimate from 40 trial battles with the AI playing your side: it wins about 90% of them, and a hero dies in about 25%: Aldric about 25%, Brenna about 15%; 0.4 heroes lost on average. Your own play may do better.`
- **Callers:**
  - `WorldScene` passes the names of the party the estimate is for (`worldForecastStart`'s party), in member order;
  - `BattleScene` passes the names of the engine state's player-side units, in their order.
- **The manual:** §5 "Auto-resolve", "The estimate" paragraph: the hover names the heroes most at risk and the heroes lost on average.

### K. Keep rules

"The Source" is `Beat the Source` of `long` (100, seed 1). "The first vanguard at T" is the `First vanguard:` line's rate at T. "The cost line at T" is B0's first figure at T. "Holds" means a fall of at most 0.03 (decision 4).

| Change | Measured on | Kept when |
| --- | --- | --- |
| B0 | — | always (record only); the hash and every other figure unchanged |
| B1 (K1) | step 01's baseline | the Source rises by **at least 5** (from 10); the first vanguard at 7 and at 9 holds; the cost line at 7 and 9 does not rise; `one` (215 to 250), `company` (220 to 260), the days (243 to 297) and the heroes dead (at most 2.0) in band; `rl10` at least 357 and at most 420. Any failure is a stop (decision 3) |
| B2, each count (K2) | the kept state before it | the first vanguard at its threat rises by **at least 0.01**; the Source does not fall; the cost line at its threat does not rise; `company` in band; the days hold (`one`'s, cited when the hash is identical); `rl10` at least 357; its cell at most 475 (step 04: above it a stop for the user; steps 05 and 06: above it reported, not a stop, when every other clause is met) |
| B3 (K3) | the kept state after B2 | the Source rises by **at least 5** over B2's kept state; the first vanguard at 20 rises |

### G. The guard regime

| Steps | Refactor guard (`scripts/simulate.test.ts`, `describe('the refactor guard')`) | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| start | green | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` (stage 15 step 06; 19 of 50, 257 days) | green; green |
| 01 | unedited (no guard campaign fights at threat 7 or more, so `firstCost` stays absent) | **identical** | unedited |
| 02 | may move (its campaigns' heroes reach level 9). If B1 is kept, **re-recorded in this step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS` | may move; kept B1 sets a **new reference** in `log.md`'s "Guard references" | snapshot re-recorded only if it fails, saying why; fixture entries B1 moves re-recorded (decision 8) |
| 03 | unedited, green | identical to the last reference | unedited |
| 04, 05, 06 | may move only if the count reaches the near-source campaigns. A kept count that moved it is re-recorded in its step; a reverted one leaves the last reference | as the guard; a new reference only with a kept count | snapshot as decision 10; fixture unedited |
| 07 | as the offset applied; the step names it | as the guard | as the guard |
| 08 | unedited, green (the far Source is not in `--near-source` runs) | **identical** | the `source_guardians` 20 fixture entry re-recorded if B3 is kept |
| 09 | unedited, green | identical | fixture gains `fallen` only |
| 10, 11, 12 | unedited, green | identical to the last reference | unedited |

The 50-campaign check (about 20 to 40 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

### M. Measure briefs and expected wall times

Stage 15 step 07's times on this machine: `one` 3 to 8 min, `company` 3 to 5 min, `rl10` 9 to 10 min, `long` (100) 5 min, `long` 500 16 to 18 min a seed, cells 10 s to 1 min each. With B2 and B3, more campaigns live to the Source, so long runs take about 1.2 times as long. These are plain estimates; the orchestrator scales them for the machine's load.

| Brief | Measures (in order) | Expected |
| --- | --- | --- |
| **long** (step 01) | the 50-campaign check; `long` (100, seed 1) | 5 to 8 min |
| **B1** (step 02) | the 50-campaign check; `long`; `one`; `company`; `rl10` (500, seed 1); the cells `sg10`, `bco9k`, `fh15k` | about 35 min |
| **trial** (steps 04 to 06) | the 50-campaign check; `long`; `company`; `rl10`; `one` only if the hash moved; the step's cell | about 25 min (30 with `one`) |
| **B3** (step 08) | the 50-campaign check; `long`; `sgk20` | about 8 min |
| **final** (step 10) | the 50-campaign check; `standard`; `sweep`; `long` (100); `long` 500 seeds 1 and 2 (`--log none`, detached); `long --waiting` (100) | about 2 h |

A run past twice its expected time (after the orchestrator's factor) is recorded and brought to the orchestrator.

### R. The stage's readings

These are read from `long` (100, seed 1) unless marked. Stage 15's figures are from its step 07 and this design's trace (#886).

| Reading | Stage 15 final | Kind |
| --- | --- | --- |
| The Source of 100 (out of days); `At the Source at 20` (fought, ready) | 10 (0); 25, 25 | **report**, read by K1 to K3 |
| The first vanguard at 7, 9, 20 | 0.96 (634), 0.90 (355), 0.33 (18) | keep-rule input |
| B0's cost line at 7, 9 | 0.17, 0.28; 0.20, 0.37 (the design's trace) | keep-rule input |
| `Kit at 10` main-hand mean; `Kit at 15` | 1.71 (48 campaigns); 2.9 | report (Q4) |
| Workshop at the end; at level 10 | 2.1; 1.1 | report (1.1 accepted) |
| Days; heroes dead; recruits a campaign | 1026; 5.8; 21.5 | report (the recruit loop: flag above 5 of 100 out of days) |
| The Source of 500, seeds 1 and 2 (step 10 only) | 60, 48 | report (Q6) |

## Stop rules (any measuring step)

Stop and bring the figures to the orchestrator when any of the following happens. Leave the tree clean first: save a change not yet kept as a patch under `logs/s16-NN/`, then revert it.

- A run fails, or exceeds twice its expected time (M).
- An early run (`one`, `company`, `rl10`) shows campaigns `out of days`.
- **A band is pushed:** `one` outside 215 to 250, `company` outside 220 to 260, days outside 243 to 297, heroes dead above 2.0, or `rl10` below 357 or above 420. Report it; do not tune it and do not accept it. Step 07 holds it if the orchestrator directs.
- **A ring cell above 475** under step 04's count (`wr9`) went to the user (Q2; kept at 497). Under steps 05 and 06 (`wp9`, `bc7k`) it is reported, not a stop, when every other K2 clause is met (the user, 2026-12-04).
- Any K1 clause fails (decision 3), or a K2 or K3 clause misses by noise only (decision 4).
- The 50-campaign hash moves where G says identical, or differs from the last reference after a revert.
- A change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised.
- The policy snapshot fails outside decision 10's places.

Steps 02, 04, 05, 06 and 08 each end by handing their table to the orchestrator, which may stop the plan at any of them. A `long` run with more than 5 of 100 out of days, or a `long` 500 run past 40 minutes, is flagged; it is not a stop.

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Expected | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [The baseline and the cost in the record](01-baseline-and-cost.md) | B0 (S16-R1, A1); hash identical; `long` baseline with the cost line | — | sonnet / opus | 1.5 to 2 h | done (`e039c21`) |
| 02 | [The damage line](02-damage-line.md) | B1 (S16-R2, A2), the yardstick rows, the guard, the fixture, §7 of the manual; the B1 brief; K1 | 01 | opus / opus | 3 to 4 h | done (`f3fdd0d`; K1 met) |
| 03 | [The damage line on the character panel](03-panel-damage-hover.md) | B1-P (S16-R3, A3), the manual's §4; browser tests | 02 (B1 kept) | sonnet / opus | 2 to 3 h | done (`afc136c`) |
| 04 | [Trial: the Worg Riders at 9](04-trial-worg-riders.md) | B2's first count (S16-R4, A4); the trial brief; K2 | 02 (03 if run first) | opus / opus | 1.5 to 2 h | done (kept: `830a64d`; WR9 497 accepted by the user, 2026-12-04; stop `0d5718f`) |
| 05 | [Trial: the Wolf Pack at 9](05-trial-wolf-pack.md) | B2's second count; the trial brief; K2 | 04 | opus / opus | 1.5 to 2 h | done (kept, `07dce4d`, after the user's seed 2 check: cost line at 9 0.14 to 0.15; seed 1's revert `fe424dc`; WP9 498 reported) |
| 06 | [Trial: the Bandit Camp at 7](06-trial-bandit-camp.md) | B2's third count; the trial brief; K2 | 05 | opus / opus | 1.5 to 2 h | done (kept, `fcd1162`; BC7K 482 reported) |
| 07 | [Hold the bands (only if directed)](07-hold-the-bands.md) | design §6's offsets, one at a time, when the orchestrator directs; else `skipped` | the step that stopped | opus / opus | 0, or 1 to 3 h | skipped (no band pushed; orchestrator, 2026-12-04) |
| 08 | [Trial: the far Horror](08-trial-far-horror.md) | B3 (S16-R5, A5); the B3 brief; K3 | 06 (and 07) | sonnet / opus | 1 to 1.5 h | done (kept, `58be2a6`; Source 33 to 43, SGK20 495) |
| 09 | [Who is at risk](09-forecast-who-is-at-risk.md) | F1 (S16-R6, A6), the manual's §5; browser tests | 01 | sonnet / opus | 2 to 3 h | done (`6eac1ae`, `3714056`) |
| 10 | [The final measures](10-final-measures.md) | the final brief; R's table; `bands.md` "Now" (S16-A7) | 08, 09 | sonnet / opus | 2.5 to 3 h | done (`260002d`) |
| 11 | [The play script](11-play.md) | design §7's five sections in the dev build; notes in `log.md` | 08, 09 | opus / opus | 2 to 3 h | done (`86d43f84`) |
| 12 | [Document](12-document.md) | the reference docs, the balance skill, CLAUDE.md lines, the manual checked, the design's implementation notes, the stages index (S16-R8) | 10, 11 | sonnet / opus | 2 to 3 h | done (`Stage 16 step 12: document`) |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons. The expected times cover the engineer and one review round, with M's run times.

**Player-facing steps** (need `npm run test:browser` for the affected e2e files): 03 (`e2e/character.test.ts`) and 09 (`e2e/world.test.ts`, `e2e/debug.test.ts`, `e2e/battle.test.ts` if it reads the hint).

**Blocked steps:** none. Step 03 is `skipped` if step 02 does not keep B1.

## Execution order

01 → 02 → 03 → 04 → 05 → 06 → (07) → 08 → 09 → 10 → 11 → 12.

- **The measuring chain is strictly sequential:** 01, 02, 04, 05, 06, 08, 10. Each measures on the kept state of the one before, and simulations never run together.
- **07** runs only when the orchestrator directs it, right after the step that stopped on a band (02, 04, 05 or 06), before the next step. If nothing is pushed by step 08, it is marked `skipped`.
- **03 and 09** run no simulation and touch no file a trial changes. Either may run earlier, or beside a measuring step with the orchestrator's go-ahead (decision 13). 09 depends only on 01.
- **11** may run beside 10 if the orchestrator accepts the noise in 10's wall times. The default is after 10.
- **Checkpoints to the orchestrator:** the end of each of 02, 04, 05, 06 and 08 (its table), every stop rule, and the end of 07.

## Requirement map

| Design item | Steps |
| --- | --- |
| S16-R1 the cost in the record (A1) | 01 |
| S16-R2 the damage line (A2) | 02 |
| S16-R3 the panel's hover and the manual (A3) | 02 (the manual's §7), 03 (the hover, §4) |
| S16-R4 trial B2 (A4) | 04, 05, 06 |
| S16-R5 trial B3 (A5) | 08 |
| S16-R6 who is at risk (A6) | 09 |
| S16-R7 the early bands hold; guard and reference (A7) | 02, 04 to 06 (measured), 07 (held), 10 (final) |
| S16-R8 the docs | each step its own lines; 12 the rest |
| §6 the order of measuring | 01 (items 1, 2); 02 (3); 04 to 06 (4); 08 (5); 10 (6) |
| §6 the offsets | 07 |
| §7 the play script | 11 |
| §5.8 versions unchanged | every step |
| Q4 the kit reported | 01, 02, 04 to 06, 08, 10 |

Every S16-R and S16-A item maps to a step; there are no gaps.

## Completion criteria

- `npm test` and `npm run build` pass. `npm run test:browser` passes after steps 03 and 09.
- B0 is in. B1 is kept, or the user decided otherwise. Each B2 count and B3 is kept or reverted by its rule, with figures in `log.md`. A reverted change leaves no code.
- `one`, `company`, the days and the heroes dead are in their bands, and `rl10` is at least 357 and at most 420, or the user has decided otherwise. The `standard` cells are as `bands.md` states.
- The guard and the 50-campaign reference are green and identical to the last reference in `log.md`. The policy snapshot is green.
- R's readings are reported on the final runs.
- The docs and the manual are current. The design's Implementation notes (with the play notes) are written, and the stages index shows stage 16 done.

## Open questions

None blocks. The user's answers to Q1 to Q6 are in force (above), and the orchestrator's defaults are decisions 1 to 13. Two departures from the design are listed for the orchestrator:

- the panel's hover is new UI (decision 6);
- the final brief adds `sweep` (decision 11).

## For implementers

When you start or finish a step, update its status and commits in the task table above. Record evidence in your task file's "Execution record": commands and their output, `runlog` IDs, the guard's result, the 50-campaign hash and the figures. Record deviations and blockers there too. Anything the plan as a whole accumulates (measurements, trials, hashes, review summaries) goes in [`log.md`](log.md). Keep this index short; every implementer reads it.
