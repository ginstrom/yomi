# Step 05: Trial: the Wolf Pack at 9

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.3, §4.3, §4.6, §6, §8 Q2 · [Log](log.md)

**Difficulty: opus / opus.** As step 04: one number, a keep rule of six figures across four runs, noise to weigh, and a guard or snapshot that may move. The reviewer checks:
- K2's working against the `.txt` files;
- a clean revert;
- on a keep, the test and doc lines.

**Expected time:** 1.5 to 2 h, of which the trial brief takes about 25 min.

## Objective

Field 4 wolves at threat 9, not 5, on the kept state after step 04, and keep it by K2 or revert it.

## Requirements and context

- **S16-R4:** trial B2, the three counts, each measured and kept by K2; a count not kept leaves no change. This step is the second count.
- **S16-A4:** each kept count has its encounter test updated; a count not kept leaves `git diff` on `encounters.ts` empty for it. Each trial's figures and its keep or revert are in `log.md`.
- **The user's answer to Q2 (2026-12-04):** yes, as trials. **A ring cell above 475 comes back to the user** (step 04; the user kept WR9 at 497 on 2026-12-04). **From step 05, a ring cell above 475 is reported, not a stop, when every other K2 clause is met** (the user, 2026-12-04).
- **Why (design §4.3, §4.6):**
  - the Wolf Pack is the second worst encounter of ring 9: 0.77 over 31 first-vanguard battles;
  - it fields five foes with 415 hit points among them at 9;
  - one foe fewer took the replay from 0.71 to 0.94;
  - the cell WP9 reads 358 now, and the reading is 300 to 475.
- **Experience:** 4 wolves of level 9 still give more than 4 of level 8. The counts become flat, which the "more at the top" check allows.
- **Early reach:** as step 04 (`rl10` through `SPAWN_KINDS`; `one` and the guard not expected).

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

This step does row 05 only. Step 04's count is kept or reverted as `log.md` says.

### Contracts consumed

- **B0 (step 01):** the line `First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …`. "The cost line at 9" is `a` at 9.
- **The `First vanguard:` line** (stage 15): its rate at 9.
- **The kept state before this trial** is `log.md`'s last kept "Trials" row.

### Keep rule K2 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| B2, each count (K2) | the kept state before it | the first vanguard at its threat rises by **at least 0.01**; the Source does not fall; the cost line at its threat does not rise; `company` in band; the days hold (`one`'s, cited when the hash is identical); `rl10` at least 357; its cell at most 475 (step 04: above it a stop for the user; steps 05 and 06: above it reported, not a stop, when every other clause is met) |

Index decision 4 (noise):
- a rise of 0.01 in the cost line, or a fall of 0.01 to 0.03 in a rate that must rise, with every other clause met, is a stop for the orchestrator;
- anything larger fails K2: revert, record, go on.

A band out is always a stop.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **05** | may move only if the count reaches the near-source campaigns. A kept count that moved it is re-recorded in its step; a reverted one leaves the last reference | as the guard; a new reference only with a kept count | snapshot as decision 10; fixture unedited |

Index decision 10: the policy snapshot may be re-recorded here only if the count is kept and the snapshot fails on the Wolf Pack at 9; say why in the test's title. Any other failure is a stop. No estimate fixture entry is a Wolf Pack battle.

## Dependencies and prerequisites

- Step 04 done (kept or reverted). Step 07 done, if the orchestrator directed it after step 04.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-05-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before every commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing a `src/` change.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 16 step 05: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.

## Scope and implementation guidance

**Skills to load:**
- `.claude/skills/yomi-balance/`: `guards.md`, `running.md`, `bands.md`, `levers.md`;
- `.claude/skills/yomi-add-content/encounter.md`.

**Inspected paths (at `c8c84e3`):**
- `src/game/encounters.ts`: `WOLF_PACK` (line 556): `counts: [4, 4, 4, 5]`, band 6 to 9.
- `src/game/encounters.test.ts`:
  - ring 7's counts (about line 82; the Wolf Pack starts at 6);
  - the band test (about line 133).
- `docs/reference/game.md`, line 25: "Wolf Pack (`wolf_pack`, threats 6 to 9; 4 foes, 5 at 9): …".
- The prototype flag `P_RING9` (`logs/s16-design/proto-d1/src/game/encounters.ts`, line 556).

**Phase 1, the measurement (always):**
1. Set the count to `[4, 4, 4, 4]`, uncommitted. Update the encounter test's expected counts, so `npx vitest run src/game/encounters.test.ts` passes.
2. Run the **trial** brief (below).
3. Write K2's working, clause by clause.

**Phase 2a, K2 met:**
1. Re-record the refactor guard if it moved, and write the new reference.
2. Re-record the policy snapshot only as decision 10 allows.
3. Update `game.md`'s Wolf Pack entry ("4 foes" at every threat).
4. Run `npm test` and `npm run build`, and commit `Stage 16 step 05: the Wolf Pack at 9 kept (figures)`.

**Phase 2b, K2 failed:**
1. Save the diff as `logs/s16-05/wp9.patch`, check out the files, and check `git diff` on `encounters.ts` shows no Wolf Pack change.
2. If the hash had moved, check it returns to the last reference.
3. Commit `Stage 16 step 05: the Wolf Pack at 9 reverted (figures)` with `log.md`, this file and the index only.

**Stop:** save the patch, revert, commit the figures as in 2b, set row 05 to `blocked (…)`, and hand the table over.

**Exclusions:** no other count, no block change, no band change, no version change.

## Measurement

One `yomi-measure` brief, label `s16-05`, in this worktree only, one run at a time, in this order (about 25 min; 30 with `one`):

1. the 50-campaign check;
2. `long` (100, seed 1);
3. `company`, `rl10` (500, seed 1);
4. `one` (500, seed 1) **only if the hash moved**;
5. the cell `wp9` (500, seed 1, expected kit).

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Report** in `log.md` "Step 05" (one table) and a "Trials" row:
- R's readings from `long` against the kept state, with the `First vanguard:` and cost lines verbatim;
- `company`, `rl10` (with its days and `Kit at 10`), and `one` if run (else cited);
- WP9 against 358 and the 300 to 475 reading;
- the hash; the wall times;
- **K2's working**, ending "kept" or "reverted".

**Stop and bring the figures to the orchestrator:**
- at the end of the step, always (its table);
- when a run fails or exceeds twice its time;
- when an early run shows `out of days`;
- **when a band is pushed:** `company` outside 220 to 260, `one` outside 215 to 250 or its days outside 243 to 297 or its heroes dead above 2.0, or `rl10` below 357 or above 420. Design §6's offset for `rl10` below 357 is to revert the last count kept and ask, which is step 07's on direction;
- not when WP9 is above 475: since the user's decision of 2026-12-04, WP9 above 475 is reported in the table, not a stop, when every other K2 clause is met;
- when K2 misses by noise only (decision 4);
- when a reverted count leaves the hash off the last reference;
- when a version would need raising, or the policy snapshot fails outside decision 10.

## Verification

- `npx vitest run src/game/encounters.test.ts scripts/simulate.test.ts src/engine/policies.test.ts` passes on the committed tree.
- `npm test` (and `npm run build` on a keep) pass through `runlog`.
- On a revert: `git diff c8c84e3 -- src/game/encounters.ts` shows no Wolf Pack change.

## Completion criteria

- [ ] The trial measured, with K2's working and the "Trials" row in `log.md`.
- [ ] Kept (test, doc, guard and reference as needed) or reverted (patch saved, tree clean), committed.
- [ ] The index's row 05 shows `done (kept)`, `done (reverted)` or `blocked (…)`, with the commits.

## Execution record

- **Phase 1.** `WOLF_PACK.counts` set to `[4, 4, 4, 4]` and `WOLF_PACK_COUNTS` in `src/game/encounters.test.ts` to match (red: 2 failures on the old counts; green: 275 of 275). The trial brief run by `yomi-measure` (label `s16-05`) on `5c7bcb6` plus the trial, one run at a time, about 11 min (50-check 16 s, `long` 158 s, `company` 154 s, `rl10` 295 s, `wp9` 17 s). `one` not run (hash identical, decision 9).
- **K2:** first vanguard at 9 0.95 to 0.96 (+0.01, met at the edge); the Source 26 to 33 (4 out of days, under the flag of 5); **cost line at 9 0.13 to 0.16 (+0.03, beyond decision 4's 0.01 noise: fails)**; `company` 234; days cited 262; `rl10` 387; WP9 498 (above 475, reported). Working and table: `log.md`, "Step 05".
- **Phase 2b, reverted:** diff saved as `logs/s16-05/wp9.patch` (git-ignored), both files checked out; `git diff c8c84e3 -- src/game/encounters.ts` shows no Wolf Pack change. The hash never moved, so the reference stands with no re-check. Refactor guard, policy snapshot and estimate fixture unedited. Committed with `log.md`, this file and the index only.
- **For the orchestrator:** the cost line's rise came with more first-vanguard battles at 9 (513 from 452) and a Source 7 higher; the rule as written reads it as a fail, not noise, so the revert follows decision 4 without a stop.
- **The user's decision (2026-12-04, relayed by the orchestrator at `5f1eec3`):** check seed 2; keep if the cost line at 9 rises by 0.01 or less there, else revert. `long` 100 seed 2: kept state #942 (cost line at 9 0.14; Source 20, 4 out of days; first vanguard at 9 0.92), trial #943 (0.15; Source 25, 6 out of days, flagged; 0.94). **Kept.** Figures: `log.md`, "Step 05".
  - `logs/s16-05/wp9.patch` re-applied; the Wolf Pack's doc comments (`WOLF_PACK`, `wolfPack`) and `docs/reference/game.md` (four at every threat) updated.
  - The policy snapshot failed on `wolf_pack` 9 only (171 lines to 172). Both trees' lines were dumped with a temporary write in the test (removed) and match exactly without those lines. Re-recorded under decision 10, the reason in the title and comments.
  - 50-campaign hash identical on the kept tree (#944); refactor guard unedited.
  - Runs: `npm test` #945 (before commit) and #946 at `95ee1b3`, 3,219 passed; `npm run build` passed; kept as `07dce4d`.
- **Review:** clean, round 1 (opus); `npm test` #947, build #948 at `95ee1b3`. The `WOLF_PACK` comment's "WP9 358 to 498" corrected to "WP9 498 of 500; 358 in stage 12" (WP9 was never measured on step 04's state).
