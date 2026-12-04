# Step 04: Trial: the Worg Riders at 9

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.3, §4.3, §4.6, §6, §8 Q2 · [Log](log.md)

**Difficulty: opus / opus.** The change is one number, but the keep rule reads six figures across four runs, with noise to weigh. A kept count may move the refactor guard and the policy snapshot. The reviewer checks:
- K2's working against the `.txt` files;
- that a reverted count leaves `git diff` on `encounters.ts` empty;
- on a keep, the test and doc lines.

**Expected time:** 1.5 to 2 h, of which the trial brief takes about 25 min.

## Objective

Field 4 Worg Riders at threat 9, not 5, on the kept state after step 02 (and 03), and keep it by K2 or revert it.

## Requirements and context

- **S16-R4:** trial B2, the three counts, each measured and kept by K2; a count not kept leaves no change. This step is the first count.
- **S16-A4:** each kept count has its encounter test updated; a count not kept leaves `git diff` on `encounters.ts` empty for it. Each trial's figures and its keep or revert are in `log.md`.
- **The user's answer to Q2 (2026-12-04):** yes, as trials. **A ring cell above 475 comes back to the user.**
- **Why (design §4.3, §4.6):**
  - the Worg Riders are the worst encounter of ring 9: 0.63 over 27 first-vanguard battles;
  - their count is the only one that rises by two in one threat (3 at 8, 5 at 9);
  - one foe fewer took the replay from 0.66 to 0.97 at 9;
  - the cell WR9 reads 326 now (`bands.md`), and the reading for ring cells is 300 to 475.
- **Experience:** 4 riders of level 9 still give more than 3 of level 7 or 8. The encounter test checks it.
- **Early reach:** threats 7 and 9 reach `rl10` through `SPAWN_KINDS`. `--near-source` with `--ready-level 7` (`one`, the 50-campaign check, the refactor guard) is not expected to reach threat 9; the hash says.

### Contract produced: B2 (copied unchanged from the index)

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

This step does row 04 only.

### Contracts consumed

- **B0 (step 01):** the line `First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …`. "The cost line at 9" is `a` at 9.
- **The `First vanguard:` line** (stage 15): its rate at 9.
- **The kept state before this trial** is `log.md`'s last kept "Trials" row (step 02's B1, or step 07's offset if it ran).

### Keep rule K2 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| B2, each count (K2) | the kept state before it | the first vanguard at its threat rises by **at least 0.01**; the Source does not fall; the cost line at its threat does not rise; `company` in band; the days hold (`one`'s, cited when the hash is identical); `rl10` at least 357; its cell at most 475 (above it is a stop for the user) |

Index decision 4 (noise):
- a rise of 0.01 in the cost line, or a fall of 0.01 to 0.03 in a rate that must rise, with every other clause met, is a stop for the orchestrator;
- anything larger fails K2: revert, record, go on.

A band out is always a stop.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **04** | may move only if the count reaches the near-source campaigns. A kept count that moved it is re-recorded in its step; a reverted one leaves the last reference | as the guard; a new reference only with a kept count | snapshot as decision 10; fixture unedited |

Index decision 10: the policy snapshot may be re-recorded here only if the count is kept and the snapshot fails on the Worg Riders at 9; say why in the test's title. Any other failure is a stop. No estimate fixture entry is a Worg Riders battle.

## Dependencies and prerequisites

- Step 02 done (B1 kept, or the user's decision recorded), and step 03 done or `skipped`. Step 07 done, if the orchestrator directed it after step 02.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-04-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before every commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing a `src/` change.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered (a count changes which slots take the field, not the draws of the world).
- Commit as `Stage 16 step 04: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.

## Scope and implementation guidance

**Skills to load:**
- `.claude/skills/yomi-balance/`: `guards.md`, `running.md`, `bands.md`, `levers.md` (counts first, in small steps);
- `.claude/skills/yomi-add-content/encounter.md`.

**Inspected paths (at `c8c84e3`):**
- `src/game/encounters.ts`: `WORG_RIDERS` (line 561): `counts: [3, 3, 5]`, band 7 to 9; `ENCOUNTER_COUNTS` (line 853).
- `src/game/encounters.test.ts`:
  - ring 9's counts (about line 86);
  - the band test (about line 133: "fields foes of that level, never fewer than before", and "is worth more the higher the threat").
- `docs/reference/game.md`, line 26: "Worg Riders (`worg_riders`, threats 7 to 9; 3 foes at 7 and 8, 5 at 9): …", including which slots take the field at 9.
- The prototype flag `P_RING9` in `logs/s16-design/proto-d1/src/game/encounters.ts` (line 561).

**Phase 1, the measurement (always):**
1. Set the count to `[3, 3, 4]`, uncommitted. Update the encounter test's expected counts, so `npx vitest run src/game/encounters.test.ts` passes.
2. Run the **trial** brief (below).
3. Write K2's working, clause by clause.

**Phase 2a, K2 met:**
1. Re-record the refactor guard if it moved, and write the new reference in "Guard references".
2. Re-record the policy snapshot only as decision 10 allows.
3. Update `game.md`'s Worg Riders entry (which foes take the field at 9).
4. Run `npm test` and `npm run build`, and commit `Stage 16 step 04: the Worg Riders at 9 kept (figures)`.

**Phase 2b, K2 failed:**
1. Save the diff as `logs/s16-04/wr9.patch`, check out the files, and check `git diff` on `encounters.ts` is empty.
2. If the hash had moved, run the 50-campaign check again: it must give the last reference.
3. Commit `Stage 16 step 04: the Worg Riders at 9 reverted (figures)` with `log.md`, this file and the index only.

**Stop** (the stop rules below): save the patch, revert, commit the figures as in 2b, set row 04 to `blocked (…)`, and hand the table over.

**Exclusions:** no other count, no block change, no band change, no version change.

## Measurement

One `yomi-measure` brief, label `s16-04`, in this worktree only, one run at a time, in this order (about 25 min; 30 with `one`):

1. the 50-campaign check;
2. `long` (100, seed 1);
3. `company`, `rl10` (500, seed 1);
4. `one` (500, seed 1) **only if the hash moved** (index decision 9);
5. the cell `wr9` (500, seed 1, expected kit).

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Report** in `log.md` "Step 04" (one table) and a "Trials" row:
- R's readings from `long` against the kept state, with the `First vanguard:` and cost lines verbatim;
- `company`, `rl10` (with its days and `Kit at 10`), and `one` if run (else cited, with the reason);
- WR9 against 326 and the 300 to 475 reading;
- the hash; the wall times;
- **K2's working**, clause by clause, ending "kept" or "reverted".

**Stop and bring the figures to the orchestrator:**
- at the end of the step, always (its table);
- when a run fails or exceeds twice its time;
- when an early run shows `out of days`;
- **when a band is pushed:** `company` outside 220 to 260, `one` outside 215 to 250 or its days outside 243 to 297 or its heroes dead above 2.0, or `rl10` below 357 or above 420. Design §6's offset for `rl10` below 357 is to revert the last count kept and ask, which is step 07's on direction;
- **when WR9 is above 475** (the user's, Q2);
- when K2 misses by noise only (decision 4);
- when the hash moves and the count is reverted but the check does not return to the last reference;
- when a version would need raising, or the policy snapshot fails outside decision 10.

## Verification

- `npx vitest run src/game/encounters.test.ts scripts/simulate.test.ts src/engine/policies.test.ts` passes on the committed tree.
- `npm test` (and `npm run build` on a keep) pass through `runlog`.
- On a revert: `git diff c8c84e3 -- src/game/encounters.ts` shows no Worg Riders change.

## Completion criteria

- [ ] The trial measured, with K2's working and the "Trials" row in `log.md`.
- [ ] Kept (test, doc, guard and reference as needed) or reverted (patch saved, tree clean), committed.
- [ ] The index's row 04 shows `done (kept)`, `done (reverted)` or `blocked (…)`, with the commits.

## Execution record

- **Phase 1.** `WORG_RIDERS.counts` set to `[3, 3, 4]` and `src/game/encounters.test.ts` updated (red: 2 failures on the old counts; green: 275 of 275). The trial brief run by `yomi-measure` (label `s16-04`) on `3c45e51` plus the trial, one run at a time: #928 to #932, about 11 min in all. `one` not run (hash identical, decision 9).
- **K2:** every clause met but the cell: first vanguard at 9 0.91 to 0.95, the Source 19 to 26, cost line at 9 0.15 to 0.13, `company` 234, `rl10` 381, days cited 262; **WR9 497, above 475**. Working and table: `log.md`, "Step 04".
- **Stop** (WR9 above 475 is the user's, Q2): diff saved as `logs/s16-04/wr9.patch` (git-ignored), code reverted (`git diff 3c45e51 -- src/game/encounters.ts` empty), the hash identical so no re-check, row 04 `blocked`. The figures are committed with `log.md`, this file and the index only.
- **For the decision:** the encounter's own doc comment records four foes at 9 won 498 of 500 in stage 11's tuning, so any 4-foe Worg Riders at 9 reads near 500. Options: (a) the user accepts WR9 497 and the trial is re-applied from the patch and kept (K2 otherwise met; guard, hash and snapshot untouched, as the hash did not move); (b) revert stands and step 05 runs. Recommendation: (a), since the cell is report only and every measured clause of K2 moved the right way.
- **The user's decision (2026-12-04, relayed by the orchestrator at `b749541`):** keep the count with WR9 at 497 (option a), and from step 05 a ring cell above 475 is reported, not a stop, when every other K2 clause is met. Applied:
  - `logs/s16-04/wr9.patch` re-applied; the Worg Riders' doc comment and `docs/reference/game.md` (four at 9: the Chief, the Grey Wolf, the Rider, the Lean Wolf) updated. Committed as kept: `830a64d`.
  - The policy snapshot failed on `worg_riders` 9 only (176 lines to 172); both trees' lines were dumped with a throwaway test (deleted) and match exactly without those lines. Re-recorded under decision 10, saying why in the title and comments.
  - The stop rule amended in the index (Q2, K2, the stop rules) and in the task files of steps 05 and 06.
  - Runs: `npm test` #934 (under heavy outside load, 38 min): 4 failures, `policies.test.ts` (fixed as above), two `simulate.test.ts` timeouts (load), and `scripts/records.test.ts` on the orchestrator's feature record (State section 3000 bytes, at the cap), which this step may not edit. The files rerun alone: #936, only the records failure left. `npm run build` #935 passed.
- **Review:** clean, round 1 (opus); `npm test` #938 at `8374543` (3,219 passed; the feature record's State trimmed by the orchestrator). Steps 07 and 10 amended for the user's new rule on ring cells above 475.
