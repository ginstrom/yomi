# Log: long campaign, stage 14

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | stage 13 step 07 (20 of 50, 257 days); guard events `f8660f95…6c9ca6` |
| 01 | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | identical before and after the change (20 of 50, 257 days); guard events hash unchanged |
| 02 | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | identical (runlog #663); refactor guard unedited and green in `npm test` |

## Trials

| Trial | Commit | `Kit at 10` mean (fighter, archer, mage) | Workshop end / at 10 | Post end | Threat 9 | Source of 100 | Early (if run) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| stage 13 step 08 | `a2b7631` | 1.20 (1.1, 1.4, 1.1) | 1.6 / — | 3.2 | 0.33 | 0 | `one` 224, `company` 227, `rl10` 357; 263 days, 1.1 dead | — |
| 01 baseline | `6ac2046` | 1.20 (1.1, 1.4, 1.1) | 1.6 / 1.4 | 3.2 | 0.33 | 0 | cited from stage 13 step 08 (hash identical) | — |

## Step 01

`long` (100, seed 1), `logs/s14-01-long.txt`, wall time about 134 s. Every line but the two new ones is identical to stage 13 step 08 (`logs/s14-design/proto/base.txt`).

| Reading | Figure |
| --- | --- |
| `Kit at 10` main-hand tier, fighter / archer / mage (mean) | 1.1 / 1.4 / 1.1 (1.20), 37 campaigns |
| Workshop / post / infirmary at the end | 1.6 / 3.2 / 1.4 |
| Runes worn at 10 | 0.2 / 0.5 / 0.2 |
| Threat 9 win rate | 0.327 (142 of 434) |
| Tier-2 items bought; gold on gear; materials bought | 6.8; 598; 66 |
| `Kit at 15`; forge-ready share | 2.0 / 2.0 / 2.0 (2 campaigns); 1 of 2 |
| Days; vanguard walking days (home) | 807; 781 (155) |
| Source of 100; `At the Source at 20` | 0; line absent (no campaign fought it) |
| Tier up | `Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: 35 of 208 members (43 campaigns)` |
| Workshop | `Workshop: level 2 by day 673 (36 campaigns), level 4 by day 1045 (11 campaigns); at level 10: 1.4 (37 campaigns)` |
| Early (`one`, `company`, `rl10`) | cited from stage 13 step 08: 224, 227, 357; 263 days, 1.1 dead |

- Step 01 outcome: engineer sonnet, reviewer opus, clean, 1 review round (two non-blocking fixes applied).

## Step 02

- No e2e test or manual shot needed new words (the browser suite passes unedited). Step 10: the manual's rumour lines and shots may name the six old directions; the shrine's unbuilt line and the world header's stock text (no "x 0") are the new words.
- `CraftingScene`'s `?? 0` material list is a cost readout ("what the stock holds of what this needs"), not a stock line: left as it is.
- The step's engineer left the two failed full browser runs (#660, #661: 69 and 64 timeouts) to machine load (load average 40 to 60 from other work); the same suite passed 204 of 204 on a quiet machine (#662).
- Step 02 outcome: engineer sonnet, reviewer opus, clean, 1 review round (non-blocking fixes applied).
