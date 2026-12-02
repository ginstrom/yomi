# Step 08: The final measures

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §6 (the stage's targets; the order of measuring, item 7), §7 "Done when" · [Log](log.md) · Shape: [stage 13 step 08](../long-campaign-stage-13/08-final-measures.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) hands a fixed list of measures to `yomi-measure`, reads each figure from the line `running.md` names, and records it against the bands and C8. No code changes and nothing is tuned. The reviewer (model unset) checks:
- every figure against its `.txt`;
- the readings against C8 and the bands;
- the `bands.md` edit, under its 8,000-byte cap;
- that every miss went to the orchestrator rather than being explained away.

## Objective

Measure the stage's final code and record it:
- the bands (`standard`);
- the stage's readings (C8) on `long` (100);
- the long Source on `long` 500 from seeds 1 and 2 (report-only);
- the waiting check.

Then update `bands.md` "Now" and write the figures to `log.md`.

## Requirements and context

- **S14-R11 / A10:** `one`, `company`, the days and the heroes dead are inside their bands, and `rl10` is at least 357. Alternatively the user decided otherwise in step 07; read such figures against the user's answer in `log.md`, not the band alone.
- **The cells** are unchanged by construction: nothing in this stage reaches a battle. The `standard` run's cells are run once to show it. If step 07 moved the Horror, `sg7` and `sg10` are its.
- **The waiting check:** income a day campaigning stays above the waiting twin's. Stage 13 measured 1.9 against 0.9.
- **The targets** (design §6): `Kit at 10` mean at least 2.0; the workshop at least 2 at the end or at level 10 (Q7). Each is **met** or **missed**. A miss is reported with C1's two lines, and is not explained away or tuned.
- **The Source is report-only** (Q6): `long` 100 and 500 from seeds 1 and 2, and those that reach it ready.

### The bands (the user's; `bands.md`)

| Measure | Band | Stage 13 "Now" |
| --- | --- | --- |
| `one` | 215 to 250 | 224 (263 days, 19.4 battles, 1.1 dead) |
| `company` | 220 to 260 | 227 |
| `rl10` | 370 to 420 | 357 (accepted by the user) |
| Days a campaign (`one`) | 243 to 297 | 263 |
| Heroes dead (`one`) | at most 2.0 | 1.1 |
| GR3 | at least 470 | 500 |
| BC3 / BC4 / BC5 | 400 to 470 / 430 to 490 / 420 to 490 | 455 / 454 / 494 (accepted) |
| SN5, SP5 | 410 to 480 | 451, 475 |
| SG7 | 0 within 40 | 0 |
| SG10 | above 2 | 0 (accepted) |

### Contracts consumed (copied unchanged from the index)

**C1's lines:**

```
Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: <X> of <Y> members (<Z> campaigns)
Workshop: level 2 by day <D2> (<n2> campaigns), level 4 by day <D4> (<n4> campaigns); at level 10: <W> (<n10> campaigns)
```

**C8. The stage's readings.** These are read from `long` (100, seed 1) unless marked:

| Reading | Stage 13 | Kind |
| --- | --- | --- |
| `Kit at 10` main-hand tier, fighter, archer, mage and their **mean** | 1.1, 1.4, 1.1; 1.20 | **target** at least 2.0 |
| Workshop level at the end; at level 10 (C1's `Workshop:` line) | 1.6; — | **target**: at least 2 at either (Q7) |
| Post level at the end | 3.2 | holds at least 3 |
| Runes worn at 10 | 0.2, 0.5, 0.2 | report (up) |
| Threat 9 win rate (the `byThreat` table's `winRate` at threat 9) | 0.33 | report (up) |
| C1's `Tier up:` and `Workshop:` lines | — | report |
| Tier-2 items bought; gold on gear; materials bought | 6.8; 598; 66 | report |
| `Kit at 15`; forge-ready share | 2 campaigns | report |
| Days; the vanguard's walking days (home) | 807; 781 (155) | report |
| The Source of 100; at the Source at 20 ready (18+) | 0; 0 | **report-only** |
| The Source of 500, seeds 1 and 2 (step 08 only) | 1, 3; ready 5 and 6 | **report-only** |

`rl10` also reports its `Kit at 10`.

### The guard regime (C9; this step's row)

The refactor guard is unedited and green. The 50-campaign hash is **identical** to the last reference in `log.md` "Guard references". This step changes no code; run the check once to confirm.

## Dependencies and prerequisites

- Steps 06 and 07 done (07 `skipped` counts). The kept state is in `log.md`'s "Trials".
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once. If step 09 runs beside this step, note it beside the wall times.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `running.md`, `guards.md`).

**The final brief** (`yomi-measure`, label `s14-08`, in this worktree only, one run at a time, in this order; 35 to 60 min):
1. the 50-campaign check (C9's command);
2. `standard`: `one`, `company`, `rl10` and the cells `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10` (500, seed 1);
3. `long` (100, seed 1);
4. `long` 500, seed 1, `--log none`;
5. `long` 500, seed 2, `--log none`;
6. `long --waiting` (100, seed 1).

**Record** in `log.md` "Step 08":
- the bands table: figure, band, in band, the previous figure, and the wall time against its expected;
- C8's table: the stage 13 value, step 01's, the final figure, and met, missed or reported;
- C1's two lines, verbatim, from `long` 100;
- the long Source: 100, and 500 from seeds 1 and 2, with `At the Source at 20` and the ready count;
- the waiting check;
- no `out of days` in the early runs.

**Update `.claude/skills/yomi-balance/bands.md` "Now"** with the new figures, keeping its sources. It is at 7,855 of 8,000 bytes: trim as much as you add, and move history to `docs/reference/game.md` "Scaling" (step 10 writes that history line; leave it a note in `log.md`).

**Stop and report** (index stop rules) when:
- a run fails or exceeds twice its time;
- a band is out that the user did not accept;
- the hash differs from the last reference;
- a cell moved (nothing in this stage should move one).

Misses of the stage's targets are not stops. Report them.

## Verification

- `npm test` passes (`scripts/claudeMd.test.ts` with `bands.md` under its cap) before the commit.
- Every figure in `log.md` matches its `.txt` under `logs/s14-08-*`.

## Completion criteria

- [ ] The final brief has run, and its tables are in `log.md`.
- [ ] `bands.md` "Now" is updated, under its cap.
- [ ] Each target is marked met or missed, and every miss is handed to the orchestrator.
- [ ] Commit `Stage 14 step 08: the final measures`. The index's row 08 shows `done` with the commit.

## Execution record

Run 2026-12-03 through `yomi-measure` (label `s14-08`), logs `logs/s14-08-*.txt`. Everything is in `log.md` "Step 08". Hash identical to `5fc4a8f3…7533`; bands held (`rl10` 358, at or above the accepted 357); cells unchanged; targets `Kit at 10` mean (1.53) and workshop (1.5) missed and reported; long Source 1 of 100, 6 and 2 of 500; waiting check 1.8 against 0.9. Wall times: `long` 500 took 1706 s and 1210 s (2.0 to 4.4x C10, loaded machine), none past 5x. `bands.md` is 7,913 of 8,000 bytes. No deviations from the task file; `rl10` moved +1 (W1/W2, first measured here).
