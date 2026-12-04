# Log: long campaign, stage 16

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | stage 15 step 06 (T kept), unchanged to stage 15's end (19 of 50, 257 days) |
| 01 | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | identical (runlog #898, commit `e039c21`); refactor guard unedited |
| 02 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | **new reference**, B1 kept (`f3fdd0d`): 21 of 50 at 257 days (from 19 of 50); refactor guard's events hash re-recorded (`f8660f95…` to `d2a8ea2f…`), records unchanged |

## Trials

| Change | Commit | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | Cost line at 7; 9 | Kit at 10 mean | Days; heroes dead | Early (if run) | Its cell | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| baseline (step 01) | `e039c21` | 10 of 100 (0 out of days) | 0.96; 0.90; 0.33 | 0.17; 0.20 | not read | 1026 days; 5.8 heroes dead | cited: `one` 228, 262 days, 1.1 dead; `company` 227; `rl10` 359 (stage 15 step 07; hash identical) | — | baseline |
| B1, the damage line (step 02) | `f3fdd0d` | 19 of 100 (2 out of days) | 0.97; 0.91; 0.65 | 0.14; 0.15 | 1.66 (`long`); 1.40 (`rl10`) | 1031 days; 5.5 heroes dead | `one` 234, 262 days, 1.0 dead; `company` 234; `rl10` 373 (425 days) | SG10 1; BCO9K 499; FH15K 463 | **kept** (K1 met) |

## Steps

### Step 01

`long` (100, seed 1) at `e039c21`, run by `yomi-measure`, 184 s wall, `logs/s16-01-long.txt`. Every line but the new one is identical to `logs/s16-design/base.txt` (only the command echo and the log path differ: `--log none`).

| Reading | Figure |
| --- | --- |
| Beat the Source | 10 of 100, out of days 0 |
| A campaign | 1026 days, 37.7 battles; 5.8 heroes dead in battles won |
| `First vanguard:` | threat 7 0.96 (634), 9 0.90 (355), 12 0.98 (232), 15 0.99 (170), 18 0.00 (1), 20 0.33 (18) |
| **New line** | `First vanguard's cost: threat 7 0.17 of battles won with a hero dead, 0.28 heroes a won battle; 9 0.20, 0.37; 12 0.08, 0.12; 15 0.05, 0.05; 18 0.00, —; 20 0.28, 2.50` |
| Early (cited, stage 15 step 07) | `one` 228, 262 days, 1.1 dead; `company` 227; `rl10` 359 |

The cost line agrees with the design's trace at 7 (109 of 634 = 0.17; 170 in 611 = 0.28) and 9 (70 of 355 = 0.20; 120 in 321 = 0.37).

Step 01 outcome: engineer sonnet, reviewer opus; verdict clean; 1 review round; `npm test` #901 at `1e4ba5d`.

### Step 02

B1 (the damage line) measured uncommitted on `ad3dbde` by `yomi-measure` (label `s16-02`, seed 1), one run at a time: the 50-campaign check about 15 s, `long` (100) 137 s, `one` 352 s, `company` 327 s, `rl10` 465 s, cells 19 to 27 s. Logs `logs/s16-02-*.txt`, `logs/guard-50.txt`.

| Reading | Step 01 (baseline) | B1 | Band or rule |
| --- | --- | --- | --- |
| The Source of 100 | 10 (0 out of days) | **19** (2 out of days) | K1: +5 at least |
| A campaign (`long`) | 1026 days; 5.8 heroes dead | 1031 days; 5.5 | report only |
| `Kit at 10` mean (`long`) | 1.71 (stage 15) | 1.66 (46 campaigns) | report only |
| `one` | 228, 262 days, 1.1 dead | **234**, 262 days, 1.0 dead | 215 to 250; days 243 to 297; dead at most 2.0 |
| `company` | 227 | **234** (1.1 dead) | 220 to 260 |
| `rl10` | 359 (427 days) | **373** (425 days; `Kit at 10` mean 1.40, 374 campaigns) | K1: 357 to 420 (band 370 to 420: back in it) |
| SG10 | 0 (accepted) | 1 | above 2; report only here |
| BCO9K | 499 | 499 | report only |
| FH15K | 477 | 463 | report only |
| 50-campaign check | 19 of 50, 257 days, `122e7d56…a0e1` | 21 of 50, 257 days, `459aaf71…a913` | may move |

Verbatim (`long`, B1):

```
First vanguard: threat 7 0.97 (640), 9 0.91 (379), 12 0.98 (242), 15 0.99 (186), 18 0.00 (1), 20 0.65 (20); later vanguards: threat 7 0.86 (22), 9 0.46 (121), 12 0.98 (85), 15 1.00 (98), 18 0.07 (165), 20 0.67 (9); guards: threat 7 0.88 (49), 9 0.70 (84), 12 0.86 (122), 15 0.74 (73), 18 1.00 (1)
First vanguard's cost: threat 7 0.14 of battles won with a hero dead, 0.22 heroes a won battle; 9 0.15, 0.28; 12 0.07, 0.10; 15 0.09, 0.10; 18 0.00, —; 20 0.40, 0.77
```

**K1's working**, clause by clause (all met, so B1 is kept):

1. The Source rises by at least 5: 10 to 19, +9. Met. Its 2 out of days are `long`'s, as the prototype's (#893); no early run is out of days.
2. The first vanguard at 7 holds: 0.96 to 0.97. Met.
3. The first vanguard at 9 holds: 0.90 to 0.91. Met.
4. The cost line at 7 does not rise: 0.17 to 0.14. Met.
5. The cost line at 9 does not rise: 0.20 to 0.15. Met.
6. `one` in band (215 to 250): 234. Met.
7. `company` in band (220 to 260): 234. Met.
8. The days in band (243 to 297): 262. Met.
9. Heroes dead at most 2.0: 1.0. Met.
10. `rl10` at least 357 and at most 420: 373. Met.

`one` and `company` give the same Source and days (234; 262 days, 19.4 battles) with different heroes dead (1.0, 1.1): two runs, the second party rarely forming in the early campaign (stage 15: 228 and 227).

Step 02 outcome: engineer opus, reviewer opus; verdict clean; 1 review round; `npm test` #915 at `41eb612`.

Step 03 outcome: engineer sonnet, reviewer opus; verdict clean; 1 review round; `npm test` #926 and browser #925 at `afc136c`.
