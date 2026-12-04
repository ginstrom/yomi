# Step 04: Trial C4, a guard before ring 9

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §5.4, §2 (C4), §6 (item 5; the offsets), §8 A3 · [Log](log.md)

**Difficulty: opus / opus.** This is a new errand that was not prototyped (design A3). It sends the vanguard home and spends gold on the hall and recruits, so it can loop, cost walking days and take gold from the gear. The engineer must show the errand cannot loop and judge K4. The reviewer checks the errand's clauses against S15-A5, the no-loop invariant, the keep decision, and that a revert leaves no code.

## Objective

When the company fields one party and its vanguard's next target is at threat 9 or more, the vanguard goes home to raise the hall to 4 and form a guard, if the stock affords both (S15-R5). Measure it on the kept state after step 03 and keep it by K4, or revert it.

## Requirements and context

- **S15-R5:** `guardErrand(game, party, target)` sends the vanguard home when the company fields one party, `parties` allows more, the vanguard's next target is at threat 9 or more, the stock affords the hall's levels up to 4 (if below it, with the post's materials bought) and a guard of `GUARD_MIN_SIZE` recruits, and no held site is threatened. Kept by K4. (Index decision 4 adds `parties` to the signature.)
- **S15-A5 (C4's part):** a unit test of the rule. True at the gold for hall 4 plus three recruits, and false a gold less. False with a guard fielded, with the next target at 7, or with a held site threatened. A reverted trial leaves no code, and its `long` figures and the decision are in `log.md`.
- **Why (design §5.4):** after C2 and C3, the first vanguard is still wiped at threat 7 or more in 77 campaigns of 100, and in 49 of those nothing stands behind it. A guard at home at the first wipe becomes the next vanguard, seasoned by C3.
- **Cost:** hall 4 is about 120 gold with its materials, and three recruits 30. That gold comes from the gear at that visit; K4 watches the kit.
- **Interaction:** C4 opens C3's hall 4 gate sooner. Index decision 10: C4 runs on the kept state after step 03, whatever C2 and C3's outcomes.
- **Not prototyped** (design A3). There is no prototype figure to compare against.

### Contract produced: C4 (copied unchanged from the index)

In `scripts/simulate.ts`:
- `export const GUARD_BEFORE_THREAT = 9`.
- `export function guardErrand(game: GameState, party: Expedition, parties: number, target: MonsterLocation | null): boolean`. It is true when all of these hold:
  - `game.parties.length === 1` and `parties >= 2`;
  - `target !== null` and `target.threat >= GUARD_BEFORE_THREAT`;
  - the stock affords the hall's levels up to `hallCap(2)` (4), if it is below that, with the post's materials bought (`purchasable` of the levels' summed costs), plus `RECRUIT_COST` for each of `GUARD_MIN_SIZE` heroes the reserves do not already hold;
  - `world.threatened.length === 0`.
- In `decide`'s `errand()`, it comes after `hallErrand` and before the forge errand. `target` is `nextTarget(world, party, args.readyLevel, takenTargets(run, party))`, computed only when the cheaper clauses hold.
- At home, `visitGuildHall` and `formGuard` do the rest, as now. **Invariant:** when `guardErrand` was true on leaving, the home visit forms a guard unless the stock changed on the way. A test shows it, so the errand cannot loop.

### Contracts consumed

- **C1 (step 01):** the `First vanguard:` line, `Kit at 10, main-hand mean:` and the short-handed line (formats in the index's C1).
- **C2 (step 02), if kept:** `guarded` counts only a guard that `canReinforce` the vanguard.
- **C3 (step 03), if kept:** from hall `SEASONED_HALL` (4), `recruitLevel(game)` is `max(hall, highest − SEASONED_GAP)`; the guard C4 forms is seasoned.
- **Existing:** `hallErrand`, `visitGuildHall`, `formGuard`, `guardWanted` (line 692: fewer parties than `min(parties, maxParties)` and `heroesForGuard >= GUARD_MIN_SIZE`), `heroesForGuard` (line 679), `hallCap` and `HALL_FOR_PARTIES` (lines 667 to 670), `GUARD_MIN_SIZE` (673), `purchasable`, `upgradeCost`, `GUILD_HALL_LEVELS`.

### Keep rule K4 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| C4 (K4) | the kept state after step 03 | the Source rises by **at least 3**; the kit falls by **at most 0.05**; `company`, `rl10` (at least 357) and the days hold |

A band pushed by C4 means revert C4 (design §6's offset); report it to the orchestrator. A failing Source or kit clause means revert, record, go on.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **04** | unedited, green | **identical** to `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` (`parties >= 2` is false with `--parties 1`). If it moves, stop and find the cause |

## Dependencies and prerequisites

- Step 03 done (C3 kept or reverted), and step 05 if the orchestrator ran it after 03.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`).

**Inspected paths (at `9de83be`):** `scripts/simulate.ts`: `decide` (line 1839), `errand()` (1863); `hallErrand` (707); `formGuard` (757); `guardWanted` (692); `nextTarget` (1627); `purchasable` and `buyAndRaise`; the `'hall'` case of `carryOut`, which runs `visitGuildHall` and then the `formGuard` loop. Stage 14's reverted G3 errand (`tierUpErrand`, in stage 14's plan, step 05) is the pattern for an errand in `errand()`.

**Changes:**
1. C4 in `scripts/simulate.ts`, with a doc comment that names the trial and its keep rule.
2. Check the no-loop invariant against `guardWanted`: `guardErrand`'s gold clause must imply `heroesForGuard >= GUARD_MIN_SIZE` after the hall is raised, and the company limit must have room. If they can disagree, tighten `guardErrand` (not `formGuard`) and say so in the execution record.
3. Tests (domain, `scripts/simulate.test.ts`), S15-A5: true at exactly the gold for hall 4 plus three recruits, false a gold less; false with a guard fielded, with the target at 7, with a held site threatened, and with `parties` 1. One test runs `decide` and the home visit and shows a guard formed (the invariant).
4. Run the 50-campaign check, then the trial brief, with the change uncommitted.
5. **Kept:** update `scripts/CLAUDE.md`'s policy line (one clause) and `docs/reference/simulator.md` "Campaigns" (the errand). Commit with the figures.
6. **Not kept:** save the diff as `logs/s15-04/c4.patch`, `git checkout` the files, and record the figures and the reason.

**Exclusions:** no change to `formGuard`, `hallCap`, the hall's costs or `RECRUIT_COST`. No version change.

## Measurement

One `yomi-measure` brief, label `s15-04`, in this worktree only, one run at a time, after the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

- **The trial brief:** `long` (100, seed 1); `company` (500, seed 1); `rl10` (500, seed 1). About 15 min, up to 30. `one` and its days are cited from step 01 when the hash is identical.
- **Report** in `log.md` "Step 04" (one table) and a "Trials" row:
  - R's readings from `long`, with C1's three lines verbatim, and the change against step 03's kept state;
  - the `Company` line (parties wiped, promotions, walking home, guard battles, the hall at 4 or more);
  - `company` and `rl10`, with their days, heroes dead, out of days and `rl10`'s `Kit at 10`;
  - the hash; the wall times;
  - **K4's working**, clause by clause, then kept or reverted;
  - Q4: `long`'s out of days, flagged if more than 5 of 100.

**Stop and bring the figures to the orchestrator** (index stop rules), leaving the tree clean, when: a run fails or exceeds twice its time; an early run shows `out of days`; a band is out or `rl10` below 357 (revert C4, design §6); the hash moves; a version would need raising; or the policy snapshot fails.

The step ends by handing its table to the orchestrator.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes.
- `npm test` passes through `runlog` before the commit.
- After a revert, `git diff` is empty.

## Completion criteria

- [ ] C4 is measured and kept or reverted by K4, with the working in `log.md`.
- [ ] With C4 kept: S15-A5's tests (C4's part) pass, and `scripts/CLAUDE.md` and `simulator.md` state the errand.
- [ ] The 50-campaign hash is identical, recorded in "Guard references".
- [ ] Commit `Stage 15 step 04: a guard before ring 9 (kept, figures)`, or `Stage 15 step 04: a guard before ring 9 reverted (figures)` for `log.md` only. The index's row 04 shows `done` with the commit.
- [ ] The table is handed to the orchestrator.

## Execution record

**Outcome: C4 reverted by K4** (the Source of 100 rose 10 → 11, not by 3; every other clause met; no band pushed, so not a stop). Figures and K4's working: [`log.md`](log.md) "Step 04". Patch (code and the S15-A5 tests): `logs/s15-04/c4.patch`; after the revert `git diff` on `scripts/` is empty.

- **Built** test-first in `scripts/simulate.ts` and `scripts/simulate.test.ts` (six tests: true at exactly hall 4's gold plus three recruits, false a gold less; false with a guard, the target at 7, no target, a threatened held site, `parties` 1; the reserves and the vanguard's empty places counted; the hall-5 spending kept back; `decide` then the home visit forms a guard and the errand turns false; kept out below ring 9). Red checked: with `guardErrand` always false four fail; with the contract's hall-4-only gold rule the hall-5 test fails.
- **Deviation (allowed by Changes item 2):** the gold clause mirrors `visitGuildHall`, which with `--parties 3` raises the hall to 5 when the gold goes that far and fills the vanguard's empty places before `formGuard`; the contract's reading could send the vanguard home and form no guard. In `decide` the call sits behind `game.parties.length === 1 && args.parties >= 2`, so `nextTarget` is walked only then.
- **Runs:** `npx vitest run scripts/simulate.test.ts src/engine/policies.test.ts` 382 passed (runlog #755, refactor guard and policy snapshot green); 50-campaign hash identical `5fc4a8f3…db7533`; `long` 363 s, `company` 476 s, `rl10` 670 s (`yomi-measure`, loaded machine).
- **For later steps:** `hallErrand` already brings the vanguard home for the hall whenever its next level up to 5 is affordable, so a rule meant to raise the hall sooner cannot work through a new errand; C4's only added walk was to form a guard at hall 4 or 5, which cost about 34 walking-home days a campaign.
- **`npm test`** on the reverted tree (code as `12b8b44`): `tsc` clean; vitest 3188 passed, 17 failed, every one `Test timed out` under the outside load (runlog #756, 1 h 03 min; the perl alarm did not stop it). The 14 files with a timeout, rerun one at a time: all passed (runlog #757: `scripts/simulate.test.ts`, `src/engine/autoPlay.test.ts`, `policies.test.ts`, `src/game/{bandits,blight,camp,company,encounters,forecast,loot,territory,trade,vision}.test.ts`, `src/scenes/routesTab.test.ts`).
