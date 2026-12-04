# Step 07: The final measures

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §6 (the stage's figures; the order of measuring, item 7), §7 "Done when", §8 Q3, Q4 · [Log](log.md) · Shape: [stage 14 step 08](../long-campaign-stage-14/08-final-measures.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) hands a fixed list of measures to `yomi-measure`, reads each figure from the line `running.md` names, and records it against the bands and R. No code changes and nothing is tuned. The reviewer (model unset) checks every figure against its `.txt`, the readings against R and the bands, the `bands.md` edit under its cap, and that every miss went to the orchestrator rather than being explained away.

## Objective

Measure the stage's final code and record it: the bands (`standard`); R's readings on `long` (100); the long Source on `long` 500 from seeds 1 and 2; the waiting check. Then update `bands.md` "Now" and write the figures to `log.md`.

## Requirements and context

- **S15-R7 / A6:** `one`, `company`, the days and the heroes dead are inside their bands, and `rl10` is at least 357, unless the user decided otherwise (read such figures against the user's answer in `log.md`). The 50-campaign hash is the last reference in `log.md` (`5fc4a8f3…db7533` unless step 06 kept T), and the refactor guard passes unedited.
- **The cells** are unchanged by construction: nothing in this stage reaches a battle rule. The `standard` run shows it.
- **The waiting check:** income a day campaigning stays above the waiting twin's (stage 14: 1.8 against 0.9).
- **The targets (Q3):** `Kit at 10` mean at least 2.0; the workshop at least 2 at the end or at level 10. Each is **met** or **missed**. A miss is reported with C1's lines, not explained away or tuned.
- **Q4, the recruit loop:** report out of days on every `long` run, and C1's later-vanguard line. Flag to the orchestrator if out of days passes 5 of 100, or a `long` 500 run passes 40 minutes (index decision 9). Neither is a stop.

### The bands (the user's; `bands.md`)

| Measure | Band | Stage 14 "Now" |
| --- | --- | --- |
| `one` | 215 to 250 | 224 (263 days, 1.1 dead) |
| `company` | 220 to 260 | 227 |
| `rl10` | 370 to 420 | 358 (floor 357 accepted by the user) |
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
Kit at 10, main-hand mean: <M> (fighter <F>, archer <A>, mage <G>; <n> campaigns)
First vanguard: threat 7 <r> (<n>), 9 <r> (<n>), …; later vanguards: threat 9 <r> (<n>), …; guards: threat <t> <r> (<n>), …
First vanguard short-handed at threat 7+: <n> battles, <w> won
```

**R. The stage's readings.** These are read from `long` (100, seed 1) unless marked:

| Reading | Stage 14 final | Kind |
| --- | --- | --- |
| The Source of 100 (out of days); fought it ready (`At the Source at 20`) | 1 (0); 3 | **report**, read by K2 to K4 |
| C1's first vanguard at 7, 9, 12 | 0.95 (616), 0.85 (256), 0.90 (78) | keep-rule input |
| C1's later vanguards at 9; guards | 0.04 (138); — | report |
| C1's short-handed line | 71 battles, 36 won | report |
| `Kit at 10` main-hand mean (C1's line); per role | 1.53; 1.5, 1.6, 1.5 | **target** at least 2.0 (Q3) |
| Workshop at the end; at level 10 (the `Workshop:` line) | 1.5; 1.5 | **target** at least 2 at either (Q3) |
| Threat 9 win rate, all (the `byThreat` table) | 0.566 | report |
| Recruits a campaign; heroes dead; wipes and promotions (the `Guild hall:` and `Company` lines) | 12.5; 3.3; 2.6 parties wiped, 0.0 promotions | report |
| Days; walking home (`Walking:`) | 708; 159 | report (Q4) |
| Post at the end; `Kit at 15` (campaigns) | 2.6; 2.3 / 2.3 / 2.0 (8) | report |
| The Source of 500, seeds 1 and 2; ready (step 07 only) | 6, 2; 18, 15 | report |

`rl10` also reports its `Kit at 10`.

### The guard regime (G; this step's row)

The refactor guard is unedited and green. The 50-campaign hash is **identical** to the last reference in `log.md`'s "Guard references". This step changes no code; run the check once to confirm.

## Dependencies and prerequisites

- Step 06 done (T kept or reverted by the user). The kept state is in `log.md`'s "Trials".
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once. If step 08 runs beside this step, note it beside the wall times.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `running.md`, `guards.md`).

**The final brief** (`yomi-measure`, label `s15-07`, in this worktree only, one run at a time, in this order; 1.5 to 2.5 h):
1. the 50-campaign check (`npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt`, then `shasum -a 256 logs/guard-50.jsonl`);
2. `standard`: `one`, `company`, `rl10` and the cells `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10` (500, seed 1);
3. `long` (100, seed 1);
4. `long` 500, seed 1, `--log none`, started detached (30 to 35 min expected);
5. `long` 500, seed 2, `--log none`, detached;
6. `long --waiting` (100, seed 1; 10 to 16 min expected).

**Record** in `log.md` "Step 07":
- the bands table: figure, band, in band, the previous figure, and the wall time against its expected;
- R's table: the stage 14 value, step 01's, the final figure, and met, missed or reported;
- C1's three lines, verbatim, from `long` 100;
- the long Source: 100, and 500 from seeds 1 and 2, with `At the Source at 20`, the ready count and out of days;
- the waiting check;
- no `out of days` in the early runs;
- Q4's flags, if any.

**Update `.claude/skills/yomi-balance/bands.md` "Now"** with the new figures, keeping its sources. It is at 7,913 of 8,000 bytes: trim as much as you add, and leave the history for `docs/reference/game.md` "Scaling" (step 09 writes it; leave it a note in `log.md`).

**Stop and report** (index stop rules) when a run fails or exceeds twice its time, a band is out that the user did not accept, the hash differs from the last reference, or a cell moved. Misses of the targets are not stops; report them.

## Verification

- `npm test` passes (`scripts/claudeMd.test.ts` with `bands.md` under its cap) before the commit.
- Every figure in `log.md` matches its `.txt` under `logs/s15-07-*`.

## Completion criteria

- [ ] The final brief has run, and its tables are in `log.md`.
- [ ] `bands.md` "Now" is updated, under its cap.
- [ ] Each target is marked met or missed, and every miss and Q4 flag is handed to the orchestrator.
- [ ] Commit `Stage 15 step 07: the final measures`. The index's row 07 shows `done` with the commit.

## Execution record

### Execution record (engineer, sonnet; measuring by `yomi-measure`)

Final brief run in order on `e43f06a`, clean tree, 16 runs, runlog #771 to #786 (label `s15-07`), logs `logs/s15-07-*`. All exit 0, none near its timeout (about 1 h 15 min in all). Hash identical to the last reference `122e7d56…a0e1`. Tables, C1's lines, the long Source, the waiting check and the Q4 check are in `log.md` "Step 07". Target Q3: `Kit at 10` mean 1.71 **missed** (2.0); workshop 2.1 at the end **met**. No code changed; `bands.md` "Now" updated (7,936 of 8,000 bytes). Q4: no flag.
