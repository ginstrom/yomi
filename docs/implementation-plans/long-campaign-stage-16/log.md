# Log: long campaign, stage 16

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | stage 15 step 06 (T kept), unchanged to stage 15's end (19 of 50, 257 days) |
| 01 | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | identical (runlog #898, commit `e039c21`); refactor guard unedited |

## Trials

| Change | Commit | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | Cost line at 7; 9 | Kit at 10 mean | Days; heroes dead | Early (if run) | Its cell | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| baseline (step 01) | `e039c21` | 10 of 100 (0 out of days) | 0.96; 0.90; 0.33 | 0.17; 0.20 | not read | 1026 days; 5.8 heroes dead | cited: `one` 228, 262 days, 1.1 dead; `company` 227; `rl10` 359 (stage 15 step 07; hash identical) | — | baseline |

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
