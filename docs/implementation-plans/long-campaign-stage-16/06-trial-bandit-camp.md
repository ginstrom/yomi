# Step 06: Trial: the Bandit Camp at 7

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.3, §4.2, §4.3, §4.6, §6, §8 Q2 · [Log](log.md)

**Difficulty: opus / opus.** As steps 04 and 05, with two more things to watch:
- the count **falls** as the threat rises, so the encounter test's falling-count rules change;
- a Bandit Camp at 7 is the count most likely to reach the early campaigns and move the guard.

The reviewer checks:
- K2's working against the `.txt` files;
- the falling-count lines and the experience order;
- a clean revert, or on a keep, the guard re-record and the doc lines.

**Expected time:** 1.5 to 2 h, of which the trial brief takes about 25 to 30 min.

## Objective

Field 3 bandits at threat 7, not 4, on the kept state after step 05, and keep it by K2 or revert it.

## Requirements and context

- **S16-R4:** trial B2, the three counts, each measured and kept by K2; a count not kept leaves no change. This step is the third count.
- **S16-A4:** each kept count has its encounter test updated; a count not kept leaves `git diff` on `encounters.ts` empty for it. Each trial's figures and its keep or revert are in `log.md`.
- **The user's answer to Q2 (2026-12-04):** yes, as trials. **A ring cell above 475 comes back to the user** (step 04; the user kept WR9 at 497 on 2026-12-04). **From step 05, a ring cell above 475 is reported, not a stop, when every other K2 clause is met** (the user, 2026-12-04).
- **Why (design §4.2, §4.3, §4.6):**
  - the Bandit Camp at 7 made 13 of ring 7's 23 first-vanguard wipes (0.93 over 179 battles);
  - one foe fewer took the replay from 0.916 to 0.991 at 7;
  - BC7K reads 225 now, below the 300 to 475 reading;
  - threats 3 to 6 are unchanged, so the bands' cells BC3, BC4 and BC5 cannot move.
- **Experience (design §5.3):** the Bandit Camp at 7 then gives less than at 6 (3 bandits against 4), the precedent the Wyvern Roost set at 11.
- **Early reach:** a Bandit Camp at 7 is a `SPAWN_KINDS` kind at threat 7. `rl10` fights it, and the 50-campaign check (`--ready-level 7 --near-source`) may meet it. The hash says. If it moves, `one` runs, and a kept count re-records the guard here.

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

This step does row 06 only. Steps 04 and 05 are kept or reverted as `log.md` says.

### Contracts consumed

- **B0 (step 01):** the line `First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …`. "The cost line at 7" is `a` at 7.
- **The `First vanguard:` line** (stage 15): its rate at 7.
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
| **06** | may move only if the count reaches the near-source campaigns. A kept count that moved it is re-recorded in its step; a reverted one leaves the last reference | as the guard; a new reference only with a kept count | snapshot as decision 10; fixture unedited |

- Re-recording the guard means `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` in `scripts/simulate.test.ts`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`.
- Index decision 10: the policy snapshot may be re-recorded here only if the count is kept and the snapshot fails on the Bandit Camp at 7; say why in the test's title. Any other failure is a stop.
- The estimate fixture's `bandit_camp` entry is at threat 5, so it does not move.

## Dependencies and prerequisites

- Step 05 done (kept or reverted). Step 07 done, if the orchestrator directed it after step 05.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-06-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before every commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing a `src/` change.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 16 step 06: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.

## Scope and implementation guidance

**Skills to load:**
- `.claude/skills/yomi-balance/`: `guards.md`, `running.md`, `bands.md`, `levers.md` ("threat 5 must never give less experience than threat 4"; the Wyvern Roost's falling counts);
- `.claude/skills/yomi-add-content/encounter.md`.

**Inspected paths (at `c8c84e3`):**
- `src/game/encounters.ts`: `BANDIT_CAMP` (line 546): `counts: [2, 2, 2, 4, 4]`, band 3 to 7. Its doc comment (about line 543) says "the counts past 5 are the first guess".
- `src/game/encounters.test.ts`:
  - the Bandit Camp's registration test (about line 371: "is registered, with the band 3 to 7 and the counts 2, 2, 2, 4, 4");
  - the band test's `falls` list and `FALLS` map, with their doc block (about lines 136 to 156);
  - "is worth more the higher the threat" (about line 200), where `fallsAt(threat) < 0` expects less experience.
- `docs/reference/game.md`, line 61 ("Bands and counts"): "the Bandit Camp 3 to 7 with 2, 2, 2 at threats 3 to 5 and 4, 4 at 6 and 7", and "a count that falls as the threat rises is the Wyvern Roost's, …".
- The prototype flag `P_BC7` (`logs/s16-design/proto-d1/src/game/encounters.ts`, line 546).

**Phase 1, the measurement (always):**
1. Set the count to `[2, 2, 2, 4, 3]`, uncommitted.
2. In `encounters.test.ts`: the registration test's counts; `bandit_camp` in `falls` and `FALLS` (`{ 7: -1 }`) with its line in the doc block ("by the user's decision (long-campaign stage 16, Q2): three at 7, as …"). `npx vitest run src/game/encounters.test.ts` passes.
3. Run the **trial** brief (below).
4. Write K2's working, clause by clause.

**Phase 2a, K2 met:**
1. Re-record the refactor guard if it moved, and write the new reference.
2. Re-record the policy snapshot only as decision 10 allows.
3. Update `game.md`'s "Bands and counts" (the Bandit Camp's counts and the list of falling counts) and the `BANDIT_CAMP` doc comment.
4. Run `npm test` and `npm run build`, and commit `Stage 16 step 06: the Bandit Camp at 7 kept (figures)`.

**Phase 2b, K2 failed:**
1. Save the diff as `logs/s16-06/bc7.patch`, check out the files, and check `git diff` on `encounters.ts` shows no Bandit Camp change.
2. If the hash had moved, check it returns to the last reference.
3. Commit `Stage 16 step 06: the Bandit Camp at 7 reverted (figures)` with `log.md`, this file and the index only.

**Stop:** save the patch, revert, commit the figures as in 2b, set row 06 to `blocked (…)`, and hand the table over.

**Exclusions:** no other count, no block change, no band change, no version change. The Ogre Camp and the Salamander Pool are reported, not changed (design §5.3).

## Measurement

One `yomi-measure` brief, label `s16-06`, in this worktree only, one run at a time, in this order (about 25 min; 30 with `one`):

1. the 50-campaign check;
2. `long` (100, seed 1);
3. `company`, `rl10` (500, seed 1);
4. `one` (500, seed 1) **only if the hash moved**;
5. the cell `bc7k` (500, seed 1, expected kit).

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Report** in `log.md` "Step 06" (one table) and a "Trials" row:
- R's readings from `long` against the kept state, with the `First vanguard:` and cost lines verbatim;
- `company`, `rl10` (with its days and `Kit at 10`), and `one` if run (else cited);
- BC7K against 225 and the 300 to 475 reading;
- the hash; the wall times;
- **K2's working**, ending "kept" or "reverted";
- a line for step 08: the kept state of B2 (which counts are kept) and its `long` row, which K3 compares against.

**Stop and bring the figures to the orchestrator:**
- at the end of the step, always (its table);
- when a run fails or exceeds twice its time;
- when an early run shows `out of days`;
- **when a band is pushed:** `company` outside 220 to 260, `one` outside 215 to 250 or its days outside 243 to 297 or its heroes dead above 2.0, or `rl10` below 357 or above 420. Design §6's offset for `rl10` below 357 is to revert the last count kept and ask, which is step 07's on direction;
- not when BC7K is above 475: since the user's decision of 2026-12-04, BC7K above 475 is reported in the table, not a stop, when every other K2 clause is met;
- when K2 misses by noise only (decision 4);
- when a reverted count leaves the hash off the last reference;
- when a version would need raising, or the policy snapshot fails outside decision 10.

## Verification

- `npx vitest run src/game/encounters.test.ts scripts/simulate.test.ts src/engine/policies.test.ts` passes on the committed tree.
- `npm test` (and `npm run build` on a keep) pass through `runlog`.
- On a revert: `git diff c8c84e3 -- src/game/encounters.ts` shows no Bandit Camp change.

## Completion criteria

- [ ] The trial measured, with K2's working and the "Trials" row in `log.md`.
- [ ] Kept (tests, doc, guard and reference as needed) or reverted (patch saved, tree clean), committed.
- [ ] B2's kept state is stated for step 08.
- [ ] The index's row 06 shows `done (kept)`, `done (reverted)` or `blocked (…)`, with the commits.

## Execution record

- Trial applied uncommitted on `313fb20`: `BANDIT_CAMP` `[2, 2, 2, 4, 3]`; the encounter test's registration and slot tests, `bandit_camp` in `falls` and `FALLS` with its doc line. `npx vitest run src/game/encounters.test.ts`: 275 passed.
- Measured by `yomi-measure` (label `s16-06`), about 12 min: hash identical, so `one` not run. Figures, K2's working and the line for step 08 in `log.md` "Step 06". K2 met; BC7K 482 reported (above 475, the user's rule). **Kept**, `fcd1162`.
- Runlog #950 (`encounters`, `simulate`, `policies` tests on the trial): 2 failed, the policy snapshot (bandit_camp 7 only, re-recorded as decision 10 allows, checked by dumping both trees' lines) and `simulate.test.ts` "records the levels …" (campaign 3 of the long one-party campaign now reaches the level-20 mark; the check mirrors the level-5 one). `npm test` #951: 3,219 passed; `npm run build` #952: built.
- Deviations: `FALLS` is `{ 6: 2, 7: -1 }`, not `{ 7: -1 }` (the band check compares each threat with the one before, so the rise at 6 is named, as the Blight Cult's `17: 1`); the `simulate.test.ts` level-20 check and the Bandit Camp slot test changed, neither named in the plan; `levers.md`'s falling-count line names the Bandit Camp (no byte growth).
- Guard and estimate fixture unedited; `SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27 unchanged.

- Review: clean, round 1 (opus); `npm test` #954 at `66841f3`, 3,219 passed. Closing fixes at the coordinator's direction: the manual (text only, no screenshots) says four bandits at threat 6 with the Crossbowman and three at 7 without him (camps and Bandit Gangs, both `bandit_camp`), and a Wolf Pack is four wolves at every threat (step 05's miss; the manual states no Worg Rider count); the `simulate.test.ts` level-20 check gains the two `starts` lines the level-5 one has. `scripts/simulate.test.ts` and `scripts/claudeMd.test.ts` alone: #955, 296 passed.
