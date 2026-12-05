# Step 10: The final measures

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §6 (the stage's figures; the order of measuring, item 6), §7 "Done when", §8 Q4, Q6 · [Log](log.md) · Shape: [stage 15 step 07](../long-campaign-stage-15/07-final-measures.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) hands a fixed list of measures to `yomi-measure`, reads each figure from the line `running.md` names, and records it against the bands and R. No code changes and nothing is tuned. The reviewer (model unset) checks:
- every figure against its `.txt`;
- the readings against R and the bands;
- the `bands.md` edit under its cap;
- that every miss went to the orchestrator rather than being explained away.

**Expected time:** 2.5 to 3 h, of which the runs take about 2 h.

## Objective

Measure the stage's final code and record it:
- the bands (`standard`);
- the report-only ring cells (`sweep`), which B1 moved;
- R's readings on `long` (100);
- the long Source on `long` 500 from seeds 1 and 2;
- the waiting check.

Then update `bands.md` "Now" and write the figures to `log.md`.

## Requirements and context

- **S16-R7 / A7:** `one`, `company`, the days and the heroes dead are inside their bands, and `rl10` is at least 357, unless the user decided otherwise (read such figures against the user's answers in `log.md`). Each band is read in design §6's table. The 50-campaign hash is the last reference in `log.md`'s "Guard references", and the refactor guard passes unedited.
- **The cells:**
  - B1 reaches none of the band cells' levels (3 to 5) but SG10, whose party is level 10 (accepted at 0); it may rise;
  - B2 and B3 cannot move BC3 to BC5, SN5, SP5, GR3 or SG7;
  - any other band cell that moved is a stop.
- **The ring cells** (report only, the reading 300 to 475; index decision 11): B1 moves every cell at levels 9 and up, and B2's counts move WR9, WP9 and BC7K. `sweep` refreshes them for `bands.md` "Now". A cell above 475 here is reported, not a stop; step 04 brought WR9 to the user (kept at 497), and steps 05 and 06 report theirs (the user, 2026-12-04).
- **The waiting check:** income a day campaigning stays above the waiting twin's (stage 15: 2.2 against 0.9).
- **Q4, the kit:** `Kit at 10` and `Kit at 15` are reported (the design's prototype: 1.59 to 1.66), not targets. Note the fall against stage 15's 1.71 for the kit's own design.
- **Q6, the headline:** the Source of 100 and of 500 are reported against the vision (two in three); no target is set.
- **The recruit loop:** report out of days on every `long` run. Flag to the orchestrator if out of days passes 5 of 100, or a `long` 500 run passes 40 minutes. Neither is a stop.

### The bands (the user's; `bands.md`)

| Measure | Band | Stage 15 "Now" |
| --- | --- | --- |
| `one` | 215 to 250 | 228 (262 days, 1.1 dead) |
| `company` | 220 to 260 | 227 |
| `rl10` | 370 to 420 | 359 (floor 357 accepted by the user) |
| Days a campaign (`one`) | 243 to 297 | 262 |
| Heroes dead (`one`) | at most 2.0 | 1.1 |
| GR3 | at least 470 | 500 |
| BC3 / BC4 / BC5 | 400 to 470 / 430 to 490 / 420 to 490 | 455 / 454 / 494 (accepted) |
| SN5, SP5 | 410 to 480 | 451, 475 |
| SG7 | 0 within 40 | 0 |
| SG10 | above 2 | 0 (accepted) |

### Contracts consumed (copied unchanged from the index)

**B0's line** (step 01), printed directly after `First vanguard short-handed at threat 7+:`:

```
First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …
```

`a` divides by battles fought, `b` by battles won (`—` when none won); `First vanguard's cost: —` with no first-vanguard battle at 7 or more.

**R. The stage's readings.** These are read from `long` (100, seed 1) unless marked:

| Reading | Stage 15 final | Kind |
| --- | --- | --- |
| The Source of 100 (out of days); `At the Source at 20` (fought, ready) | 10 (0); 25, 25 | **report**, read by K1 to K3 |
| The first vanguard at 7, 9, 20 | 0.96 (634), 0.90 (355), 0.33 (18) | keep-rule input |
| B0's cost line at 7, 9 | 0.17, 0.28; 0.20, 0.37 (the design's trace) | keep-rule input |
| `Kit at 10` main-hand mean; `Kit at 15` | 1.71 (48 campaigns); 2.9 | report (Q4) |
| Workshop at the end; at level 10 | 2.1; 1.1 | report (1.1 accepted) |
| Days; heroes dead; recruits a campaign | 1026; 5.8; 21.5 | report (the recruit loop: flag above 5 of 100 out of days) |
| The Source of 500, seeds 1 and 2 (step 10 only) | 60, 48 | report (Q6) |

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **10** | unedited, green | identical to the last reference | unedited |

This step changes no code; run the check once to confirm.

## Dependencies and prerequisites

- Steps 08 and 09 done (and every earlier step done or `skipped`). The kept state is in `log.md`'s "Trials".

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-10-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time. `npm test` is the gate before the commit.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step. If step 11 runs beside this step, note it beside the wall times.
- Commit as `Stage 16 step 10: the final measures`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.
- `bands.md` is 7,974 of its 8,000-byte cap.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `running.md`, `guards.md`).

**The final brief** (`yomi-measure`, label `s16-10`, in this worktree only, one run at a time, in this order; about 2 h):
1. the 50-campaign check (`npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt`, then `shasum -a 256 logs/guard-50.jsonl`);
2. `standard`: `one`, `company`, `rl10` and the cells `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10` (500, seed 1), about 25 min;
3. `sweep` (the report-only ring cells, 500 each, expected kit), about 20 to 30 min;
4. `long` (100, seed 1), about 6 min;
5. `long` 500, seed 1, `--log none`, started detached, about 20 to 25 min;
6. `long` 500, seed 2, `--log none`, detached, about 20 to 25 min;
7. `long --waiting` (100, seed 1), about 10 to 16 min.

**Record** in `log.md` "Step 10":
- the bands table: figure, band, in band, stage 15's figure, and the wall time against its expected;
- the ring cells: each against stage 15's `bands.md` figure and the 300 to 475 reading;
- R's table: stage 15's value, step 01's, the final figure, and the kind;
- the `First vanguard:` and cost lines, verbatim, from `long` 100;
- the long Source: 100, and 500 from seeds 1 and 2, with `At the Source at 20`, the ready count and out of days;
- the waiting check;
- no `out of days` in the early runs;
- the recruit-loop flags, if any.

**Update `.claude/skills/yomi-balance/bands.md` "Now"** with the new figures and the ring cells, keeping their sources. Trim as much as you add, and leave the history for `docs/reference/game.md` "Scaling" (step 12 writes it; leave it a note in `log.md`).

**Stop and report** (the index's stop rules) when:
- a run fails or exceeds twice its time;
- a band is out that the user did not accept;
- the hash differs from the last reference;
- a band cell other than SG10 moved.

The Source, the kit and the ring cells are reported, not stops.

## Verification

- `npm test` passes (`scripts/claudeMd.test.ts` with `bands.md` under its cap) before the commit.
- Every figure in `log.md` matches its `.txt` under `logs/s16-10-*`.

## Completion criteria

- [ ] The final brief has run, and its tables are in `log.md`.
- [ ] `bands.md` "Now" is updated, under its cap.
- [ ] Every band out, flag and moved cell is handed to the orchestrator.
- [ ] Commit `Stage 16 step 10: the final measures`. The index's row 10 shows `done` with the commit.

## Execution record

Runs, figures and the `bands.md` edit are in `log.md` "Step 10" (runlog #1008 to #1052). No code changed. SG10 moved 0 to 1 (allowed); the ring cells above 475 and below 300 are reported there. `bands.md` is 7,968 of 8,000 bytes.

Review: round 1 (opus), one record finding fixed; npm test #1055 at 260002d.
