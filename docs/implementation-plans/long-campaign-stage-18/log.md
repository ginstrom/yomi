# Log: long campaign, stage 18

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | stage 16 step 02, identical through stage 17 (21 of 50, 257 days); refactor guard green |
| 01 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical (runlog #1273); refactor guard unedited, green (`npm test` #1271, 3249 passed) |

## Trials

| Change | Commit | The Source of 100 (out of days; encampment) | First vanguard at 7; 9; 20 | Kit at 10 mean | First-wipe line | Days; heroes dead | Seed 2 (if read) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| start (stage 17 step 08) | `6bb4d464` | 50 (1; 0) | 0.99; 0.97; 0.87 | 1.97 | — (trace #1209, 200: never 85; 3: 20, 7: 16, 9: 50, 20: 11) | 1,127; 6.7 | 43 (stage 17 step 01) | baseline |

## Steps

### Plan

Written 2026-12-06 against `6bb4d464` from the approved design (`8c885a64`; the user's answers Q1 (c), Q2, Q3 keep 18, Q4 320/333 on both seeds, Q5 the reserve withdrawn). Six steps; 05 runs only on the user's answer after step 04.

### Step 01

The first-wipe line: `firstWipe`, `noteFirstWipe`, `firstWipeLine` (report only, never with `--near-source`). 50-campaign check (runlog #1273): hash identical, no `First vanguard wiped:` line in `logs/guard-50.txt`. `npm test` #1271: 3249 passed.

Step 01 outcome: engineer sonnet, reviewer opus, verdict clean, 1 review round; runs: `npm test` #1271 (green), reviewer reruns #1274, #1279, #1281 (split under load), 50-campaign #1273 (hash identical, verified by the reviewer). Commit `c9f112ff`.
