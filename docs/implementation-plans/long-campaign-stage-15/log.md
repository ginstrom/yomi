# Log: long campaign, stage 15

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | stage 14 step 03 (G1 kept), unchanged to stage 14's end (20 of 50, 257 days) |
| 01 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** after C1 (20 of 50; `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` unchanged: no guard campaign fights at threat 7 or more). The 'before' is stage 14's recorded value, not rerun. |

## Trials

| Change | Commit | The Source of 100 (out of days) | First vanguard at 9 | Kit at 10 mean | Workshop end / at 10 | Days | Early (if run) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| stage 14 step 08 | `9febb4c` | 1 (0) | 0.85 (256; the design's trace) | 1.53 (1.5, 1.6, 1.5) | 1.5 / 1.5 | 708 | `one` 224, `company` 227, `rl10` 358; 263 days, 1.1 dead | — |
| step 01 baseline (C1 in) | `3f2a3ad` | 1 (0) | 0.85 (256) | 1.52 (1.50, 1.61, 1.46) | 1.5 / 1.5 | 708 | cited: `one` 224, `company` 227, `rl10` 358; 263 days, 1.1 dead | — |

## Step 01

`long` (100, seed 1, `--log none`), `logs/s15-01-long.txt`, 97 s wall, head `3f2a3ad`, clean. Every old line is identical to stage 14 step 08's `s14-08-long.txt` (the diff is the command header only).

| Reading | Figure |
| --- | --- |
| The Source of 100 (out of days) | 1 (0); 99 fell |
| `At the Source at 20` | 3 of 100 fought it, 3 with the lowest level at 18 or more (18.0) |
| Kit at 10 main-hand mean (fighter, archer, mage) | 1.52 (1.50, 1.61, 1.46; 40 campaigns), printed tiers 1.5, 1.6, 1.5 |
| Workshop at the end / at 10 | 1.5 / 1.5; level 2 by day 812 (29), level 4 by day 1034 (12) |
| Threat 9 win rate (all battles) | 0.566 (223 of 394) |
| Recruits, heroes dead | 12.5, 3.3 a campaign |
| Wipes, promotions | 2.6 parties wiped, 0.0 promotions |
| Days, walking home | 708; 159.3 of 677.9 walked |
| Post at the end | 2.6 (workshop 1.5, infirmary 1.2) |
| Kit at 15 | fighter 2.3, archer 2.3, mage 2.0 (8 campaigns) |

The three new lines, verbatim:

```
Kit at 10, main-hand mean: 1.52 (fighter 1.50, archer 1.61, mage 1.46; 40 campaigns)
First vanguard: threat 7 0.95 (616), 9 0.85 (256), 12 0.90 (78), 15 0.91 (23), 20 0.33 (3); later vanguards: threat 7 0.68 (19), 9 0.04 (138), 12 0.04 (24), 15 0.00 (5); guards: —
First vanguard short-handed at threat 7+: 64 battles, 34 won
```

Against the design's trace: the split agrees (first 0.95 (616), 0.85 (256), 0.90 (78); replacements 13 of 19, 6 of 138, 1 of 24). **Short-handed differs: 64 battles, 34 won here, against the trace's 71, 36.** Counting the trace's `base.jsonl.gz` first-vanguard battles at 7 or more with fewer than 5 members gives exactly 71 and 36, so the trace used the fixed size 5 where C1 counts below `partyLimit(world)`; the 7 extra battles are parties that were full for a hall whose limit was below 5. C1's figure is the one the later steps read.

The 7 extra short-handed battles (71 against 64) are in the trace's count, which used a fixed size of 5, and not in C1's, which counts below the party limit.

Step 01 outcome: engineer sonnet, reviewer opus; verdict clean; 1 review round (`npm test` at `5a28485`, runlog #732).
