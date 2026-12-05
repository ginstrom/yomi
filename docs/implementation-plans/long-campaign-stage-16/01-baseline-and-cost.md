# Step 01: The baseline and the cost in the record

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.1, §4.3, §6 (the order of measuring, items 1 and 2) · [Log](log.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) adds one optional record field, a counting helper and one summary line, whose shape is fixed below. It then hands one `long` run to `yomi-measure`. The reviewer (model unset) checks:
- that only the first vanguard's won battles at threat 7 or more count;
- that the field is absent, not empty, where nothing happened;
- that the two figures divide by battles fought and battles won respectively;
- that play did not move (the hash and every old line);
- that the figures match their `.txt` and the design's trace.

**Expected time:** 1.5 to 2 h, of which the runs take 5 to 8 min.

## Objective

The simulator's summary prints, for each threat of 7 or more, the share of the first vanguard's battles it won with a hero dead, and the heroes dead a won battle (S16-R1). Play does not move. The step also takes the stage's baseline in one `long` run (design §6, items 1 and 2).

## Requirements and context

- **S16-R1:** the campaign record counts, for each threat of 7 or more, the first vanguard's won battles in which a hero fell, and the heroes who fell in them. The summary prints them beside the `First vanguard:` line. No play changes.
- **S16-A1:**
  - a scripted campaign whose first vanguard wins two battles at threat 9, one of them burying two heroes, counts 2 won, 1 with a hero dead and 2 heroes dead at 9;
  - a later vanguard's battles count in neither;
  - the fields are absent with no battle at 7 or more, so `--near-source` records and the refactor guard's fixture keep their shape.
- **Why (design §4.3, §5.1):** the user's "cost" is a reading no line gives now. K1 and K2 read it, and step 11's play script compares it with the estimate.
- **Index decision 1 (the denominators):** "won with a hero dead" is a share of the first vanguard's battles **fought** at that threat; "heroes a won battle" is a share of its battles **won**. The design's trace (`logs/s16-design/base-an.json`, made by `an.py` from `base.jsonl`, stage 15's final state) gives:
  - threat 7: 109 of 634 (0.17), and 170 heroes in 611 won (0.28);
  - threat 9: 70 of 355 (0.20), and 120 in 321 (0.37).
  The new line should agree. If it differs, find why before going on (the trace counts heroes not standing at `battle_end`; the record counts `rewardVictory`'s `dead`) and record it.
- **Index decision 2:** B0 is its own function, `costLine`. `generationLines` and its tests are unchanged.
- **The baseline:** stage 15's final `long` (step 07, `logs/s15-07-*` in the stage 15 worktree; the same as this design's `logs/s16-design/base.txt`, runlog #886). Every line but the new one must be identical. The early figures are cited from stage 15 step 07 (`one` 228, 262 days, 1.1 dead; `company` 227; `rl10` 359) if the 50-campaign hash is identical.

### Contract produced: B0 (copied unchanged from the index)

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

Steps 02 to 10 read this line; K1 and K2 read "the cost line at T" as its first figure, `a`.

### Contract consumed (existing)

- Stage 15's C1: `CampaignRecord.byGeneration?: Record<number, { first: [number, number]; later: [number, number]; guard: [number, number] }>` (`[fought, won]`), counted by `countGeneration` in `fightAt`; `generationLines` prints `First vanguard: …` and `First vanguard short-handed at threat 7+: …` after the threat table (`scripts/simulate.ts`, about line 971).

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| start | green | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` (stage 15 step 06; 19 of 50, 257 days) | green; green |
| **01** | unedited (no guard campaign fights at threat 7 or more, so `firstCost` stays absent) | **identical** | unedited |

A change to `GUARD_RECORDS` or `GUARD_EVENTS_SHA256`, or a 50-campaign hash that is not identical, means play moved. Find the cause and fix it; do not re-record.

## Dependencies and prerequisites

- None. This is the first step.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. If `node_modules` is missing, run `npm ci` first.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-01-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before the commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27; a change that would need either raised is a stop. Nothing here draws a random number.
- Commit as `Stage 16 step 01: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.
- `running.md` is 6,245 of its 8,000-byte cap (`scripts/claudeMd.test.ts`).

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`).

**Inspected paths (at `c8c84e3`):**
- `scripts/campaign/record.ts`: `CampaignRecord`, with stage 15's optional `byGeneration` (line 135) and `shortHanded` (line 137) as the precedent for absent fields.
- `scripts/campaign/run.ts`:
  - `GENERATION_THREAT` (7) and `countGeneration` (about line 104);
  - `fightAt` (about line 127): `countGeneration` before the outcome is applied; on a win, `rewardVictory` returns `{ dead }` and `record.deaths += dead.length`.
- `scripts/simulate.ts`: `generationLines` (about line 769) and where it prints (about line 971).
- `scripts/simulate.test.ts`: stage 15's tests of `countGeneration` and `generationLines` (the seam to copy); `GUARD_RECORDS` (about line 2549).

**Changes:**
1. Add the field with a doc comment ("Stage 16, report only").
2. Add `countCost` beside `countGeneration` and call it in `fightAt`'s won path, after `rewardVictory`. Read "first" exactly as `countGeneration` does; on the won path `wipe` has not run, so the count is the one before the battle.
3. Add `costLine` in `scripts/simulate.ts` and print it after the `generationLines` loop.
4. `running.md`: one bullet (or a clause in the stage 15 bullet) naming the line. `docs/reference/simulator.md` ("Campaigns", the "Stage 15 additions" paragraph's neighbour): the field, `countCost` and the line.

**Tests** (`scripts/simulate.test.ts`, domain), S16-A1, through `countCost` and `costLine` (the stage 15 seam):
- two won first-vanguard battles at 9, one with `dead` 2, give `firstCost[9]` `[1, 2]`, and with `byGeneration[9].first` `[2, 2]` the line reads `threat 9 0.50 of battles won with a hero dead, 1.00 heroes a won battle`;
- after `record.roles.vanguard.wipes` is 1, a won vanguard battle adds nothing; a guard's adds nothing; a battle at threat 5 adds nothing;
- a record with no such battle has no `firstCost` (`'firstCost' in record` is false);
- the `—` forms: no first-vanguard battle at 7 or more; a threat fought but never won.

**Exclusions:** no policy change, no constant change, no new flag.

## Measurement

1. Run the 50-campaign check after the change. It must give `122e7d56…a0e1`. Record "identical" in `log.md`'s "Guard references".

   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```

2. One `yomi-measure` brief, label `s16-01`, in this worktree only: the **long** brief, `long` (100, seed 1), 5 to 8 min, to `logs/s16-01-long.txt`.
3. Record in `log.md` under "Step 01", in one table: R's readings (the index's table) and **the new line, verbatim**, with the `First vanguard:` line beside it, plus the wall time.
   - Compare with `logs/s16-design/base.txt`. Every line but the new one must be identical; if any differs, stop and report.
   - Compare the cost line with the trace's figures above.
4. Cite the early figures from stage 15 step 07 in the table. Add the baseline row to `log.md`'s "Trials".

**Stop and report** (the index's stop rules) if a run fails or takes more than twice its time, if the hash or the events hash moves, or if `long`'s old lines differ from the baseline.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, with the guard green and unedited.
- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding `running.md`'s cap.
- `logs/s16-01-long.txt` shows the cost line directly after the short-handed line.

## Completion criteria

- [x] B0 is in, as the index states, with the tests above.
- [x] The guard is green and unedited; the 50-campaign hash is identical to `122e7d56…a0e1`.
- [x] `long` reproduces the baseline and prints the cost line; its table is in `log.md`.
- [x] `running.md` and `simulator.md` name the field and the line.
- [x] Commit `Stage 16 step 01: the cost in the record`. The index's row 01 shows `done` with the commit.

## Execution record

Commit `e039c21` (code, tests, `running.md`, `simulator.md`); step-record commit follows.
- Tests: three new tests in `scripts/simulate.test.ts` (written with the code, not seen red first). `npm test` run #896 failed 3 tests by 5 s timeouts under load (`bandits`, `encounters`, `roadsView`); those files with `simulate.test.ts` and `claudeMd.test.ts` pass alone (#897, 604 passed). Full `npm test` at the head: see the report.
- 50-campaign hash identical (#898). `long`: see `log.md` "Step 01"; old lines identical, cost line matches the trace.
- Deviations: none. `running.md` 6,449 of 8,000 bytes.
- Clean full `npm test` at `1e4ba5d`: runlog #901 (115 files, 3,213 passed).
- Deviation: the three new tests were written with the code, not seen red first.
- Review: clean, round 1 (opus); npm test #901.
