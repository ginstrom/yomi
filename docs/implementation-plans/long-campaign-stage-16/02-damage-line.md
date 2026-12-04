# Step 02: The damage line

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.2, §4.4, §4.6, §4.8, §6, §8 Q1 · [Log](log.md)

**Difficulty: opus / opus.** This step adds the stage's rule of play. The rule is small, but it moves the game from level 9, bandits included, and several fixtures with it: the expected-kit yardstick, the refactor guard, the estimate fixture, perhaps the policy snapshot, and tests that pin derived stats. K1 spans the Source, the first vanguard, the cost line and five early figures. The reviewer checks:
- the rule against the contract, and that monsters, spells and on-hit damage are untouched;
- each re-recorded fixture's reason;
- K1's working, clause by clause;
- every test change, which must be explained by the rule and nothing else.

**Expected time:** 3 to 4 h, of which the B1 brief takes about 35 min.

## Objective

Add the damage line to `deriveCombatStats`, re-record what it moves, and measure it on step 01's baseline. Then:
- **K1 met:** keep it, with the manual's §7 sentence, the guard and the new 50-campaign reference.
- **Any K1 clause failed:** stop for the user (index decision 3).

## Requirements and context

- **S16-R2:** `deriveCombatStats` adds `levelDamage(character.level)` to the weapon damage bonus of every character, heroes and bandits alike, for melee, ranged and wand blows. `levelDamage(level) = max(0, floor((level − DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))`, with `DAMAGE_LINE_FROM` 7 and `DAMAGE_LINE_STEP` 2. Spells, techniques' own dice, on-hit damage and monsters are unchanged.
- **S16-A2:**
  - `levelDamage` is 0 at levels 1 to 8, 1 at 9 and 10, 2 at 11, 5 at 18 and 6 at 20;
  - a level 11 hero's derived damage bonus is 2 more than the same hero's at level 8, with the same attributes, nodes and gear;
  - a level 9 bandit's is 1 more than the formula without the line;
  - a monster's block is unchanged.
- **S16-R3's manual part** (index decision 5): §7 "Experience and levels" states the rule with its two numbers, in this step's keeping commit. Step 03 adds the panel's hover.
- **The user's answer to Q1 (2026-12-04):** yes, from level 9, step 2, bandits too.
- **Why (design §4.4, §4.6):** the heroes' damage is the column that does not grow. By the replay, +2 weapon damage buys as much as +10 to hit at threats 7 and 9.
- **The prototype** (design §4.8):
  - B1 from level 9 alone (`logs/s16-design/b1f7.txt`, #893): the Source 10 → 19 (2 out of days); the first vanguard at 7, 9 and 20 0.97, 0.91 and 0.65;
  - with B2: `one` 234 (#892) and `rl10` 382 (#894). B1 alone was **not** measured on the early figures; this step does that;
  - from level 8 the line took `one` to 252, which is why the line starts at 9.
- **Consequences named by the design (§5.2):**
  - `KITTED_FIGHTER_GROWTH`'s damage column rises from level 9. The test that recomputes it fails by design, and its rows are re-recorded here.
  - `foeYardstick(level, 'expected')` then asks foes for more hit points (3 to 6 blows). A kind that falls below the new lower bound is named in `EXCEPTIONS` with the reason "the damage line (stage 16)", not retuned.
  - The bandit cells and the policy snapshot may move.

### Contract produced: B1 (copied unchanged from the index)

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

Step 03 reads `levelDamage`, `DAMAGE_LINE_FROM` and `DAMAGE_LINE_STEP`.

### Contract consumed: B0 (step 01)

The `First vanguard:` line (rates at 7, 9, 20) and B0's line `First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …`. K1 reads `a` at 7 and 9. The baseline figures are in `log.md` "Step 01".

### Keep rule K1 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| B1 (K1) | step 01's baseline | the Source rises by **at least 5** (from 10); the first vanguard at 7 and at 9 holds; the cost line at 7 and 9 does not rise; `one` (215 to 250), `company` (220 to 260), the days (243 to 297) and the heroes dead (at most 2.0) in band; `rl10` at least 357 and at most 420. Any failure is a stop (decision 3) |

"Holds" means a fall of at most 0.03. "Does not rise" reads the cost line's first figure at two decimals.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **02** | may move (its campaigns' heroes reach level 9). If B1 is kept, **re-recorded in this step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS` | may move; kept B1 sets a **new reference** in `log.md`'s "Guard references" | snapshot re-recorded only if it fails, saying why; fixture entries B1 moves re-recorded (decision 8) |

Index decision 8: B1 moves the estimate fixture's entries with heroes at level 9 or more, and its bandit entries at threat 9 or more. At `c8c84e3` these are:
- `bandit_company` 9 (level 6 heroes, bandits at 9);
- `bandit_company` 12;
- `source_guardians` 10, twice;
- `freebooter_host` 15, twice;
- `freebooter_host` 18;
- `source_guardians` 20;
- the stalling `goblin_raid` entry at level 10.

Re-record each one that fails, both `logs` and tally, and name each in a stage 16 paragraph of the fixture's doc comment. An entry below level 9 that fails means more than the rule moved: stop and find why.

Measure with the change uncommitted. Re-record the guard only once K1 is met.

## Dependencies and prerequisites

- Step 01 done: B0's line prints, and the baseline is in `log.md`.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-02-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before every commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27 (the line is derived, and attack events carry larger numbers in the same shape). No random draw is added, dropped or reordered.
- Commit as `Stage 16 step 02: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.
- Caps (`scripts/claudeMd.test.ts`): `src/character/CLAUDE.md` 5,485 of 8,000; `levers.md` 7,976.

## Scope and implementation guidance

**Skills to load:**
- `.claude/skills/yomi-balance/`: `guards.md`, `running.md`, `bands.md`, and `levers.md` ("When to retune": a change to hero growth);
- `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md`.

**Inspected paths (at `c8c84e3`):**
- `src/character/character.ts`: `deriveCombatStats` (line 182); `damageBonus` (line 230) is `might + perkBonus(…'rangedDamage' | 'meleeDamage')` and is added at line 256 (`damage: { ...damage, bonus: damage.bonus + damageBonus }`).
- `src/game/bandits.ts`: `banditStats` (line 158) levels a bandit with `levelUp` and derives it; cached per (role, level, tier, grade).
- `src/combat/combat.ts`:
  - `KITTED_FIGHTER_GROWTH` (line 917), whose rows are at levels 1, 4, 5, 8, 9, 10, 12, 13, 15, 16, 17 and 20;
  - `fighterGrowth` interpolates linearly between rows;
  - `foeYardstick` (about line 963).
- `scripts/simulate.ts`: `kittedFighterRow` (about line 247).
- `scripts/simulate.test.ts`, about line 1775, two tests:
  - "measures KITTED_FIGHTER_GROWTH", which recomputes the rows and lists their levels;
  - "misjudges no level between the rows … by more than … 0.1 damage". The line steps at odd levels between rows (11, 14, 18, 19), so this test will likely ask for **more rows**. Add rows where it needs them and update the level list; do not loosen the tolerance.
- `src/game/encounters.test.ts`: `describe('the foe yardstick')` and `EXCEPTIONS` (about line 984).
- `src/game/forecast.test.ts`: "the estimate fixture" (about line 383; entries about 449 to 483).
- `src/engine/policies.test.ts`: the snapshot.
- Tests likely to pin derived stats at level 9 or more: `src/game/bandits.test.ts`, `src/character/character.test.ts`, `src/character/progression.test.ts`, `scripts/simulate.test.ts` (cells, `GUARD_RECORDS`). Find the rest by running the suite.
- `docs/manual/README.md` §7 "Experience and levels" (about line 518).

**Changes:**
1. Add B1's constants and `levelDamage`, and add it to `damageBonus`.
2. Tests for S16-A2 in `src/character/character.test.ts`: the values; the level 8 against 11 hero; a monster block unchanged. Add the level 9 bandit test in `src/game/bandits.test.ts`.
3. Re-record `KITTED_FIGHTER_GROWTH` with `kittedFighterRow`, adding rows if the interpolation test needs them. Update the doc comment's "Measured" date and say why (the damage line, stage 16).
4. Run `src/game/encounters.test.ts`. For each kind now outside the expected kit's yardstick, add an `EXCEPTIONS` entry with the reason `the damage line (stage 16): …` and the figure. Do not retune any block.
5. Fix each other failing test whose figure the rule moves. Give the reason in the test or its title, and list them in the execution record.
6. Measure (below), uncommitted.
7. **K1 met:**
   - re-record the refactor guard if it moved;
   - re-record the policy snapshot only if it fails (index decision 10), with the reason in the test's title;
   - re-record the estimate fixture's moved entries (decision 8);
   - write the manual's §7 sentence;
   - `docs/reference/characters.md` ("What a level brings", and the weapon damage bonus where it is listed): the line;
   - `levers.md`: one short line on the damage line as a lever, trimming as much as it adds;
   - run `npm test` and `npm run build`, then commit `Stage 16 step 02: the damage line kept (figures)`.
8. **K1 not met:** save the diff as `logs/s16-02/b1.patch`, check out the files, check `git diff` shows only `log.md`, this file and the index, and run the 50-campaign check (it must give `122e7d56…a0e1`). Commit `Stage 16 step 02: the damage line measured (figures)` with those files only, set row 02 to `blocked (the user's decision on B1)`, and stop.

**Screenshots:** `docs/manual/images/` shows no character panel of level 9 or more (`panel-character` is a new game's). `battle-dragon` is taken at level 15 but shows a foe's hover. Retake a shot only if it shows a hero's damage, and say what you found.

**Exclusions:**
- no foe block, count or band change;
- no `DAMAGE_LINE_FROM` or `DAMAGE_LINE_STEP` other than 7 and 2 (design §6's offsets are step 07's, on the orchestrator's direction);
- no panel hover (step 03);
- no version change.

## Measurement

One `yomi-measure` brief, label `s16-02`, in this worktree only, one run at a time, in this order (about 35 min):

1. the 50-campaign check (above);
2. `long` (100, seed 1);
3. `one`, `company`, `rl10` (500, seed 1);
4. the cells `sg10`, `bco9k`, `fh15k` (500, seed 1).

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Report** in `log.md` "Step 02" (one table) and a "Trials" row:
- R's readings from `long` against step 01's, with the `First vanguard:` and cost lines verbatim;
- `one` (with its days and heroes dead), `company` and `rl10` (with its `Kit at 10`), each against its band and stage 15's figure;
- the cells against `bands.md` "Now" (SG10 0, accepted; BCO9K 499; FH15K 477), report only;
- the hash under B1; the wall times;
- **K1's working**, clause by clause.

**Stop and bring the figures to the orchestrator:**
- at the end of the step, always;
- early (saving the patch and reverting first) when a run fails or exceeds twice its time, an early run shows `out of days`, a version would need raising, or a test below level 9 fails;
- on any K1 clause failed, including a band pushed (`one` or `company` out, days out, heroes dead above 2.0, `rl10` below 357 or above 420). Design §6's offsets (`DAMAGE_LINE_FROM` 8, or `DAMAGE_LINE_STEP` 3) are step 07's, and only on the orchestrator's direction.

## Verification

- `npx vitest run src/character/character.test.ts src/game/bandits.test.ts src/game/encounters.test.ts src/game/forecast.test.ts scripts/simulate.test.ts src/engine/policies.test.ts` passes.
- `npm test` and `npm run build` pass through `runlog`.
- With K1 met: the guard is green with its new records, and the new 50-campaign reference is in "Guard references".
- `git grep -n "levelDamage"` shows the rule, its tests and the docs.

## Completion criteria

- [ ] B1 measured, with K1's working in `log.md`.
- [ ] K1 met: B1 in, S16-A2's tests passing, the yardstick rows and `EXCEPTIONS` re-recorded with reasons, the guard, the fixture and (if failing) the snapshot re-recorded, the manual's §7 sentence and `characters.md` written, committed. Or K1 failed: the tree clean, the patch saved, stopped for the user.
- [ ] The index's row 02 shows `done` (or `blocked`) with the commits.

## Execution record

**Outcome:** K1 met on every clause; B1 kept. Figures and K1's working: [`log.md`](log.md) "Step 02".

Behaviours, test-first (red seen for each: `levelDamage` undefined, the level 11 hero +0, the level 9 bandit 5 against 6):
1. `levelDamage`, `DAMAGE_LINE_FROM` 7, `DAMAGE_LINE_STEP` 2 (`src/character/character.ts`), added to `damageBonus` in `deriveCombatStats`. Tests (S16-A2): `src/character/character.test.ts` "the damage line" (the values; level 11 against 8 with a sword, a bow, a wand and bare hands, +2 each; a Goblin's block at 11 is `foeAtLevel`'s own); `src/game/bandits.test.ts` (every role at 9, tier 3, is 1 above the same bandit derived at level 8).
2. `KITTED_FIGHTER_GROWTH` re-recorded by `kittedFighterRow`: the damage column from 9 (19.5 at 9 and 10 … 34.5 at 19 and 20). The interpolation test needed rows at 11, 14, 18 and 19 (the line steps at odd levels inside a tier); added, the level list updated, the tolerance unchanged.

Moved by the rule, each re-recorded with its reason:
- `src/game/encounters.test.ts` `EXCEPTIONS`: the Wyvern's `maxHp` (56 against 58.5 at 9) named, "the damage line (stage 16)". **Deviation:** the Elder Wyrm's `maxHp` exception was dropped, as its 185 now sits inside the range (100.5 to 201); the test asks for exactly the named fields.
- `src/combat/combat.test.ts` "gives the same bands from the kitted fighter": the `maxHp` ranges at 10, 18 and 20 (18 is a row now).
- `src/engine/policies.test.ts` snapshot: **every** line at threat 9 or more moved, not only the bandits' (decision 10 named bandits): the party here is of the threat's level, so every encounter at 9+ fights heroes with the line. Checked: the 8,762 lines below threat 9 are identical to the old snapshot's (asserted, `8c018f6d…`); 60 slices moved, all at 9 to 20. The title and comments say so; every later figure names its old value.
- `src/game/forecast.test.ts`: exactly the nine entries decision 8 lists failed and were re-recorded (logs; tallies of `bandit_company` 12, `freebooter_host` 15 and its 6-steps-in entry). No entry below level 9 moved.
- Refactor guard: the records unchanged, the events hash `f8660f95…` to `d2a8ea2f…`, with figures in the doc comment.

Docs: the manual's §7 sentence; `docs/reference/characters.md` "What a level brings"; `docs/reference/simulator.md` (stage 16's figures, and the stage 13 untuned constants moved there from `levers.md`); `levers.md` one line (7,976 to 7,971 bytes); `src/character/CLAUDE.md` names `levelDamage`. Screenshots: none retaken. No shot shows a hero's damage at level 9 or more (`panel-character` is a new game's; `battle-dragon`, at level 15, shows a foe's hover).

Versions unchanged (`SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27); no draw added.

Runs: baseline six files #902 green; after the rule #904 (13 expected failures); `npm test` #906 (2 failures: the yardstick figure test, fixed, and a load timeout), #907 (8 load timeouts, a worker failed to start), the timed-out files #909 (7 different timeouts) and one file at a time #910 (all pass but the policy snapshot, 182 s under load against its 60 s; alone #911, 52 s, green); `npm test` #912, 3,215 of 3,217, the two failures 5 s timeouts in `company.test.ts` and `partyList.test.ts`, which pass alone (#913). `npm run build` #908 green. The policy snapshot takes 52 s of its 60 s alone on this machine; a loaded full run can time it out (not this step's doing: it now plays 109 lines fewer). The session was lost once mid-step (#903 died); the work resumed from the tree.

Review: clean, round 1 (opus); `npm test` #915 at `41eb612`, 3,217 passed. The orchestrator accepted the policy snapshot's re-record of every line at threat 9 or more and amended index decision 10 to match; the closing commit also corrects the snapshot's stale line count (15,550 after the Source at 20's lines).
