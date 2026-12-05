# Log: long campaign, stage 16

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | stage 15 step 06 (T kept), unchanged to stage 15's end (19 of 50, 257 days) |
| 01 | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | identical (runlog #898, commit `e039c21`); refactor guard unedited |
| 02 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | **new reference**, B1 kept (`f3fdd0d`): 21 of 50 at 257 days (from 19 of 50); refactor guard's events hash re-recorded (`f8660f95…` to `d2a8ea2f…`), records unchanged |
| 04 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical under the trial (runlog #928); the count kept, the reference stands (the near-source campaigns never reach threat 9); refactor guard unedited |
| 05 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical under the trial (`yomi-measure`, label `s16-05`) and on the kept tree (runlog #944); the count kept after the user's seed 2 check, the reference stands (the near-source campaigns never reach threat 9); refactor guard unedited |
| 06 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical under the trial (`yomi-measure`, label `s16-06`; 21 of 50, 257 days); the count kept, the reference stands (the near-source campaigns' Bandit Camps at 7 do not move it); refactor guard unedited |
| 08 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical under the trial (runlog #956; 21 of 50, 257 days), the reference stands; refactor guard unedited; policy snapshot re-recorded for the far Source's lines alone |

## Trials

| Change | Commit | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | Cost line at 7; 9 | Kit at 10 mean | Days; heroes dead | Early (if run) | Its cell | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| baseline (step 01) | `e039c21` | 10 of 100 (0 out of days) | 0.96; 0.90; 0.33 | 0.17; 0.20 | not read | 1026 days; 5.8 heroes dead | cited: `one` 228, 262 days, 1.1 dead; `company` 227; `rl10` 359 (stage 15 step 07; hash identical) | — | baseline |
| B1, the damage line (step 02) | `f3fdd0d` | 19 of 100 (2 out of days) | 0.97; 0.91; 0.65 | 0.14; 0.15 | 1.66 (`long`); 1.40 (`rl10`) | 1031 days; 5.5 heroes dead | `one` 234, 262 days, 1.0 dead; `company` 234; `rl10` 373 (425 days) | SG10 1; BCO9K 499; FH15K 463 | **kept** (K1 met) |
| B2, the Worg Riders at 9 `[3, 3, 4]` (step 04) | `830a64d` | 26 of 100 (2 out of days) | 0.97; 0.95; 0.67 | 0.13; 0.13 | 1.67 (`long`); 1.40 (`rl10`) | 988 days; 5.9 heroes dead | `one` not run (hash identical; cited 234, 262 days, 1.0 dead); `company` 234; `rl10` 381 (427 days) | **WR9 497** (above 475; accepted by the user) | **kept** (K2 met, WR9 497 accepted by the user, 2026-12-04) |
| B2, the Wolf Pack at 9 `[4, 4, 4, 4]` (step 05; seed 1, seed 2 below) | `07dce4d` | 33 of 100 (4 out of days) | 0.97; 0.96; 0.64 | 0.13; 0.16 | 1.68 (`long`); 1.40 (`rl10`) | 1231 days; 6.9 heroes dead | `one` not run (hash identical; cited 234, 262 days, 1.0 dead); `company` 234; `rl10` 387 (429 days) | **WP9 498** (above 475; reported) | **kept** (seed 1: the cost line at 9 rose 0.03, reverted; the user's seed 2 check: 0.14 to 0.15, kept) |
| B2, the Bandit Camp at 7 `[2, 2, 2, 4, 3]` (step 06) | `fcd1162` | 33 of 100 (2 out of days) | 0.99; 0.96; 0.63 | 0.10; 0.13 | 1.65 (`long`); 1.40 (`rl10`) | 1245 days; 7.0 heroes dead | `one` not run (hash identical; cited 234, 262 days, 1.0 dead); `company` 234; `rl10` 382 (425 days) | **BC7K 482** (above 475; reported) | **kept** (K2 met) |
| B3, the far Horror at armour class 70 (step 08) | `58be2a6` | 43 of 100 (0 out of days) | 0.99; 0.96; 0.85 (40 battles; 0.63 before) | 0.10; 0.13 | 1.65 (`long`) | 1083 days; 6.5 heroes dead | hash identical; `one`, `company`, `rl10` not run (the far Source is not in them: cited) | SGK20 495 (445) | kept |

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

### Step 04

The Worg Riders at 9 fielding 4 (`[3, 3, 4]`), measured uncommitted on `3c45e51` by `yomi-measure` (label `s16-04`, seed 1), one run at a time: the 50-campaign check 15 s (#928), `long` (100) 2m44s (#929), `company` 2m34s (#930), `rl10` 5m08s (#931), `wr9` 15 s (#932). Logs `logs/s16-04-*.txt`, `logs/guard-50.txt`. `one` not run: the hash is identical (decision 9).

| Reading | Kept state (step 02) | Trial | Rule |
| --- | --- | --- | --- |
| The Source of 100 | 19 (2 out of days) | **26** (2 out of days) | K2: does not fall |
| First vanguard at 9 | 0.91 (379) | **0.95** (452) | K2: +0.01 at least |
| Cost line at 9 | 0.15 | **0.13** | K2: does not rise |
| A campaign (`long`) | 1031 days; 5.5 heroes dead | 988 days; 5.9 | report only |
| `Kit at 10` mean | 1.66 (`long`); 1.40 (`rl10`) | 1.67 (52 campaigns); 1.40 (382) | report only |
| `company` | 234 | **234** (262 days, 1.1 dead, 0 out of days) | 220 to 260 |
| `one` | 234, 262 days, 1.0 dead | not run (hash identical): cited | 215 to 250; days 243 to 297 |
| `rl10` | 373 (425 days) | **381** (427 days, 0 out of days) | at least 357 (K2); 370 to 420 |
| WR9 | 326 (stage 12) | **497** | at most 475 (above: the user's, Q2) |
| 50-campaign check | `459aaf71…a913` (21 of 50, 257 days) | **identical** (21 of 50, 257 days) | may move |

Verbatim (`long`, trial):

```
First vanguard: threat 7 0.97 (660), 9 0.95 (452), 12 0.99 (354), 15 1.00 (252), 18 0.50 (2), 20 0.67 (30); later vanguards: threat 7 0.90 (20), 9 0.57 (77), 12 0.98 (82), 15 0.97 (103), 18 0.26 (95), 20 0.75 (8); guards: threat 7 0.86 (57), 9 0.68 (114), 12 0.87 (142), 15 0.77 (115), 18 0.50 (2)
First vanguard's cost: threat 7 0.13 of battles won with a hero dead, 0.21 heroes a won battle; 9 0.13, 0.23; 12 0.07, 0.11; 15 0.08, 0.08; 18 0.50, 2.00; 20 0.50, 1.05
```

**K2's working**, clause by clause:

1. The first vanguard at 9 rises by at least 0.01: 0.91 to 0.95, +0.04. Met.
2. The Source does not fall: 19 to 26. Met.
3. The cost line at 9 does not rise: 0.15 to 0.13. Met.
4. `company` in band (220 to 260): 234. Met.
5. The days hold: `one`'s cited (hash identical), 262; `company` 262. Met.
6. `rl10` at least 357: 381 (in 370 to 420). Met.
7. WR9 at most 475: **497. Not met: a stop for the user (Q2).** Stage 11's tuning had four foes at 9 at 498 (the encounter's doc comment), so the figure was foreseeable; the plan reads it as a stop.

Outcome: **stopped**. The trial is saved as `logs/s16-04/wr9.patch` and reverted (`git diff 3c45e51 -- src/game/encounters.ts` empty); the hash had not moved, so no re-check. Row 04 is `blocked` for the user's decision on WR9 497.

**The user's decision (2026-12-04, through the orchestrator, `b749541`):** WR9 497 is accepted and the count kept (the step's option a). Clause 7 is so met by the user's acceptance, and K2 is **met: kept**. The patch was re-applied unchanged (`830a64d`); the refactor guard and the hash needed nothing (hash identical). The policy snapshot failed on the `worg_riders` 9 lines only (176 to 172; every other line the same, in order, checked by dumping both trees' lines) and was re-recorded as decision 10 allows: `worg_riders: [9, 9]` joins `MOVED`, the boundaries after ring 7 fall by 4, 21,920 lines, `80bbc17a…a81a`. From step 05 a ring cell above 475 is reported, not a stop, when every other K2 clause is met.

Step 04 outcome: engineer opus, reviewer opus; verdict clean; 1 review round; kept (`830a64d`, WR9 497 accepted by the user); `npm test` #938 at `8374543`.

### Step 05

The Wolf Pack at 9 fielding 4 (`[4, 4, 4, 4]`), measured uncommitted on `5c7bcb6` by `yomi-measure` (label `s16-05`, seed 1), one run at a time: the 50-campaign check 16 s, `long` (100) 158 s, `company` 154 s, `rl10` 295 s, `wp9` (party level 9, expected kit) 17 s; about 11 min in all. Logs `logs/s16-05-*.txt`, `logs/guard-50.txt`. `one` not run: the hash is identical (decision 9).

| Reading | Kept state (step 04) | Trial | Rule |
| --- | --- | --- | --- |
| The Source of 100 | 26 (2 out of days) | **33** (4 out of days) | K2: does not fall |
| First vanguard at 9 | 0.95 (452) | **0.96** (513) | K2: +0.01 at least |
| Cost line at 9 | 0.13 | **0.16** | K2: does not rise |
| `At the Source at 20` | not read | 43, 43 | report only |
| A campaign (`long`) | 988 days; 5.9 heroes dead | 1231 days; 6.9 | report only |
| `Kit at 10` mean | 1.67 (`long`); 1.40 (`rl10`) | 1.68 (57 campaigns); 1.40 (388) | report only |
| `company` | 234 | **234** (262 days, 1.1 dead, 0 out of days) | 220 to 260 |
| `one` | 234, 262 days, 1.0 dead | not run (hash identical): cited | 215 to 250; days 243 to 297 |
| `rl10` | 381 (427 days) | **387** (429 days, 1.2 dead, 0 out of days) | at least 357 (K2); 370 to 420 |
| WP9 | 358 (stage 12) | **498** | reading 300 to 475 (above: reported, the user's rule of 2026-12-04) |
| 50-campaign check | `459aaf71…a913` (21 of 50, 257 days) | **identical** (21 of 50, 257 days) | may move |

Verbatim (`long`, trial):

```
First vanguard: threat 7 0.97 (661), 9 0.96 (513), 12 0.99 (417), 15 0.99 (326), 18 1.00 (1), 20 0.64 (36); later vanguards: threat 7 0.95 (21), 9 0.53 (77), 12 1.00 (106), 15 0.82 (183), 18 0.06 (179), 20 0.77 (13); guards: threat 7 0.89 (62), 9 0.71 (161), 12 0.86 (213), 15 0.83 (163), 18 0.29 (7)
First vanguard's cost: threat 7 0.13 of battles won with a hero dead, 0.21 heroes a won battle; 9 0.16, 0.26; 12 0.05, 0.08; 15 0.08, 0.08; 18 1.00, 1.00; 20 0.36, 1.04
```

**K2's working**, clause by clause:

1. The first vanguard at 9 rises by at least 0.01: 0.95 to 0.96, +0.01. Met (at the edge).
2. The Source does not fall: 26 to 33. Met.
3. The cost line at 9 does not rise: 0.13 to 0.16, **+0.03. Not met**, and by more than decision 4's noise (a rise of 0.01): K2 fails.
4. `company` in band (220 to 260): 234. Met.
5. The days hold: `one`'s cited (hash identical), 262; `company` 262. Met.
6. `rl10` at least 357: 387 (in 370 to 420). Met.
7. WP9 at most 475: 498, above; reported, not a stop (the user's rule of 2026-12-04), and moot after clause 3.

Outcome: **reverted**. The trial is saved as `logs/s16-05/wp9.patch`; `git diff 5c7bcb6 -- src/game/encounters.ts` is empty and `git diff c8c84e3 -- src/game/encounters.ts` shows no Wolf Pack change. The hash never moved, so no re-check. Guard, snapshot and fixture unedited.

**The user's decision (2026-12-04, through the orchestrator, `5f1eec3`):** check seed 2 first; keep the trial if the first vanguard's cost line at 9 rises by 0.01 or less on seed 2, else revert again. The other K2 clauses stand as measured on seed 1 (all met). `long` (100, `--seed 2`, `--log none`), one at a time: the kept state (step 04) #942, 2m20s, `logs/s16-05-seed2-base.txt`; the trial re-applied from `logs/s16-05/wp9.patch` #943, 2m52s, `logs/s16-05-seed2-trial.txt`.

| Reading (seed 2) | Kept state (step 04) | Trial |
| --- | --- | --- |
| The Source of 100 | 20 (4 out of days) | 25 (**6 out of days**: above 5, flagged, not a stop) |
| First vanguard at 9 | 0.92 (436) | 0.94 (498) |
| Cost line at 9 | 0.14 | **0.15** (+0.01) |
| Cost line at 7 | 0.12 | 0.12 |
| `At the Source at 20` | 34, 34 | 42, 42 |
| A campaign | 1108 days; 6.0 heroes dead; 23.2 recruits | 1326 days; 6.8; 31.3 |

Verbatim (seed 2, trial):

```
First vanguard: threat 7 0.96 (667), 9 0.94 (498), 12 1.00 (396), 15 0.99 (283), 18 1.00 (4), 20 0.58 (33); later vanguards: threat 7 0.96 (25), 9 0.70 (138), 12 1.00 (152), 15 0.77 (251), 18 0.05 (238), 20 0.35 (17); guards: threat 7 0.93 (85), 9 0.71 (153), 12 0.88 (169), 15 0.76 (169), 18 0.25 (4)
First vanguard's cost: threat 7 0.12 of battles won with a hero dead, 0.21 heroes a won battle; 9 0.15, 0.24; 12 0.03, 0.03; 15 0.09, 0.11; 18 0.50, 0.75; 20 0.33, 1.16
```

Outcome: the cost line at 9 rose 0.01 on seed 2, so by the user's rule the count is **kept**. The 50-campaign hash is identical on the kept tree (#944). The policy snapshot failed on the `wolf_pack` 9 lines only (171 to 172; both trees' lines dumped with a temporary write, removed, and identical in order without them) and was re-recorded as decision 10 allows: `wolf_pack: [9, 9]` joins `MOVED`, the boundaries after ring 7 rise by 1, 21,921 lines, `f76d06e1…b483`. The kept count makes the long campaigns longer: seed 1 988 to 1,231 days and 5.9 to 6.9 heroes dead, seed 2 1,108 to 1,326 days and 23.2 to 31.3 recruits; seed 2's trial ends 6 campaigns out of days, above the flag of 5 (a flag, not a stop).

Step 05 outcome: engineer opus, reviewer opus; verdict clean; 1 review round; kept (`07dce4d`, after the user's seed 2 check; seed 1's revert record `fe424dc`; WP9 498 reported); `npm test` #947 and build #948 at `95ee1b3`.

### Step 06

The Bandit Camp at 7 fielding 3 (`[2, 2, 2, 4, 3]`), measured uncommitted on `313fb20` by `yomi-measure` (label `s16-06`, seed 1), one run at a time: the 50-campaign check 14 s, `long` (100) 166 s, `company` 165 s, `rl10` 353 s, `bc7k` (party level 7, expected kit) 12 s; about 12 min in all. Logs `logs/s16-06-*.txt`, `logs/guard-50.txt`. `one` not run: the hash is identical (decision 9).

| Reading | Kept state (step 05) | Trial | Rule |
| --- | --- | --- | --- |
| The Source of 100 | 33 (4 out of days) | **33** (2 out of days) | K2: does not fall |
| First vanguard at 7 | 0.97 (661) | **0.99** (743) | K2: +0.01 at least |
| Cost line at 7 | 0.13 | **0.10** | K2: does not rise |
| First vanguard at 9; cost line at 9 | 0.96 (513); 0.16 | 0.96 (605); 0.13 | report only |
| A campaign (`long`) | 1231 days; 6.9 heroes dead | 1245 days; 7.0 (26.1 recruits) | report only |
| `Kit at 10` mean | 1.68 (`long`); 1.40 (`rl10`) | 1.65 (65 campaigns); 1.40 (382; fighter 1.3, archer 1.5, mage 1.3) | report only |
| `company` | 234 (262 days) | **234** (262 days, 1.1 dead, 0 out of days) | 220 to 260 |
| `one` | 234, 262 days, 1.0 dead | not run (hash identical): cited | 215 to 250; days 243 to 297 |
| `rl10` | 387 (429 days) | **382** (425 days, 1.2 dead, 0 out of days) | at least 357 (K2); 370 to 420 |
| BC7K | 225 (stage 12) | **482** | reading 300 to 475 (above: reported, the user's rule of 2026-12-04) |
| 50-campaign check | `459aaf71…a913` (21 of 50, 257 days) | **identical** (21 of 50, 257 days) | may move |

Verbatim (`long`, trial):

```
First vanguard: threat 7 0.99 (743), 9 0.96 (605), 12 0.99 (449), 15 1.00 (356), 18 0.00 (1), 20 0.63 (40); later vanguards: threat 7 1.00 (8), 9 0.44 (99), 12 0.93 (82), 15 0.95 (147), 18 0.06 (159), 20 0.89 (9); guards: threat 7 0.88 (75), 9 0.70 (149), 12 0.88 (251), 15 0.71 (157), 18 0.20 (5)
First vanguard's cost: threat 7 0.10 of battles won with a hero dead, 0.15 heroes a won battle; 9 0.13, 0.21; 12 0.05, 0.06; 15 0.07, 0.09; 18 0.00, —; 20 0.33, 0.96
```

**K2's working**, clause by clause:

1. The first vanguard at 7 rises by at least 0.01: 0.97 to 0.99, +0.02. Met.
2. The Source does not fall: 33 to 33. Met (held; out of days 4 to 2).
3. The cost line at 7 does not rise: 0.13 to 0.10. Met.
4. `company` in band (220 to 260): 234. Met.
5. The days hold: `one`'s cited (hash identical), 262; `company` 262. Met.
6. `rl10` at least 357: 382 (in 370 to 420; 387 before). Met.
7. BC7K at most 475: **482, above; reported, not a stop** (the user's rule of 2026-12-04), every other clause being met.

Outcome: **kept** (`fcd1162`). The refactor guard and the hash needed nothing (hash identical). The policy snapshot failed on the `bandit_camp` 7 lines only (176 to 228; both trees' lines dumped with a temporary write, removed: the other 21,745 identical in order) and was re-recorded as decision 10 allows: `bandit_camp: [7, 7]` joins `MOVED` (18,581 lines without the moved, `af38e1c6…6656`), the below-9 hash `8c018f6d…2ae8` (8,762 lines) becomes `fb3b35a6…02e8` (8,814), the boundaries from `EARLIER` rise by 52, 21,973 lines, `8e642b71…9e51`. NEAR, AT_20 and the Young Dragon's lair unchanged. One test outside the plan moved: `scripts/simulate.test.ts` "a campaign" (one party, the long campaign, campaign 3) now reaches the level-20 mark at battle 67, so its `battlesToLevel[20]` check, which was "never", mirrors the level-5 one (reached only when the party's lowest level got there, after 15, within the battles). The encounter test's `FALLS` entry is `{ 6: 2, 7: -1 }`, not the plan's `{ 7: -1 }`: the band check compares every threat's count with the one before, so the rise from 2 to 4 at 6 must be named too (as the Blight Cult's `17: 1`). The slot test ("fields the Captain …") moved too: three at 7, without the Crossbowman. `levers.md`'s "the one encounter whose counts fall" line now names the Bandit Camp too (10 bytes shorter). `npm test` #951, build #952.

**For step 08:** B2's kept state is all three counts (the Worg Riders at 9 `[3, 3, 4]`, the Wolf Pack at 9 `[4, 4, 4, 4]`, the Bandit Camp at 7 `[2, 2, 2, 4, 3]`), at `fcd1162`; its `long` row (seed 1) is this step's: the Source 33 of 100 (2 out of days), first vanguard at 7 0.99, at 9 0.96, at 20 0.63 (40), cost line at 7 0.10, at 9 0.13, 1245 days, 7.0 heroes dead, `Kit at 10` 1.65 (`logs/s16-06-long.txt`).


Step 06 outcome: engineer opus, reviewer opus; verdict clean; 1 review round; kept (`fcd1162`; BC7K 482 reported); `npm test` #954 at `66841f3`; the manual's bandit and Wolf Pack counts and the level-20 check's `starts` lines at the close (#955).

### Step 08

The far Horror at armour class 70 (80 before), measured uncommitted on `d7f70e9` (label `s16-08`, seed 1), one run at a time: the 50-campaign check 15 s (runlog #956), `long` (100) 2 min 46 s (#957), `sgk20` (`source_guardians` 20, level 20, expected kit, 500) 31 s (#958). Logs `logs/s16-08-long.txt`, `logs/s16-08-sgk20.txt`, `logs/guard-50.txt`. I ran the simulator myself (no `yomi-measure` spawn).

| Reading | Kept state (step 06) | Trial | Rule |
| --- | --- | --- | --- |
| The Source of 100 | 33 (2 out of days) | **43** (0 out of days) | K3: +5 at least |
| First vanguard at 20 | 0.63 (40) | **0.85** (40) | K3: rises |
| First vanguard at 7; 9 | 0.99 (743); 0.96 (605) | 0.99 (743); 0.96 (605) | report only |
| Cost line at 7; 9; 20 | 0.10; 0.13; 0.33 (0.96 heroes a won battle) | 0.10; 0.13; 0.35 (0.71) | report only |
| A campaign (`long`) | 1245 days; 7.0 heroes dead | 1083 days; 6.5 | report only |
| At the Source at 20 | 45 fought it, 44 at level 18 or more | 45, 44 | report only |
| `Kit at 10` mean | 1.65 | 1.65 | report only |
| SGK20 | 445 | **495** | report only |
| 50-campaign check | `459aaf71…a913` | **identical** (21 of 50, 257 days) | identical |

Verbatim (`long`, trial):

```
First vanguard: threat 7 0.99 (743), 9 0.96 (605), 12 0.99 (449), 15 1.00 (356), 18 0.00 (1), 20 0.85 (40); later vanguards: threat 7 1.00 (8), 9 0.44 (98), 12 0.95 (80), 15 0.94 (118), 18 0.08 (38), 20 1.00 (9); guards: threat 7 0.88 (75), 9 0.70 (148), 12 0.89 (253), 15 0.69 (136), 18 0.20 (5)
First vanguard's cost: threat 7 0.10 of battles won with a hero dead, 0.15 heroes a won battle; 9 0.13, 0.21; 12 0.05, 0.06; 15 0.07, 0.09; 18 0.00, —; 20 0.35, 0.71
```

**K3's working:** 1. The Source rises by at least 5: 33 to 43, +10. Met. 2. The first vanguard at 20 rises: 0.63 to 0.85 (40 battles each). Met. Outcome: **kept**.

Fixture and snapshots: `forecast.test.ts`'s three `source_guardians` entries (10 twice, 20) failed and were re-recorded (their `logs`; the 20 entry's tally 0 wins of 4, now 1); no other entry moved; the yardstick needed no `EXCEPTIONS` entry. The policy snapshot (`src/engine/policies.test.ts`, outside the plan's list) failed too, for the Source's far lines alone: both hashes that held them now leave them out (`!far`), the far slice is 2,162 lines (2,151), the total 21,984 (21,973) with the boundaries 11 higher; the non-far 19,822 lines are identical before and after (checked by dumping both trees). The refactor guard (`scripts/simulate.test.ts`) needed nothing.

Step 08 outcome: engineer sonnet, reviewer opus; verdict clean; 1 review round; kept (`58be2a6`); `npm test` #963 at `102e6b6`.

Step 09 outcome: engineer sonnet, reviewer opus; verdict clean; 1 review round; kept (`6eac1ae`, `3714056`); `npm test` #970; browser #968 + rerun #969.

### Step 10

Final measures on `773068c` (label `s16-10`, seed 1 unless noted, one run at a time; driver ran every measure through runlog; logs `logs/s16-10-*.txt`). Runlog: 50-campaign check #1008, `one` #1009, `company` #1010, `rl10` #1011, band cells #1012 to #1019, sweep #1020 to #1048, `long` 100 #1049, `long` 500 seed 1 #1050, seed 2 #1051, `long --waiting` #1052. No run failed; every wall time was well under the plan's.

**Bands**

| Measure | Figure | Band | In band | Stage 15 | Wall (expected) |
| --- | --- | --- | --- | --- | --- |
| `one` | 234 (262 days, 19.4 battles, 1.0 dead) | 215 to 250 | yes | 228 | 170 s (8 min) |
| `company` | 234 (1.1 dead) | 220 to 260 | yes | 227 | 180 s |
| `rl10` | 382 (425 days) | 370 to 420 | yes | 359 | 339 s |
| GR3 | 500 | at least 470 | yes | 500 | 7 s |
| BC3, BC4, BC5 | 455, 454, 494 | 400-470, 430-490, 420-490 | yes; BC5 accepted | same | 8-10 s |
| SN5, SP5 | 451, 475 | 410 to 480 | yes | 451, 475 | 10 s |
| SG7 | 0 | 0 within 40 | yes | 0 | 12 s |
| SG10 | **1** | above 2 | no; accepted at 0 (B1 moved it, as the step allowed) | 0 | 18 s |

No band cell but SG10 moved. 50-campaign hash `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`, identical to the reference (`logs/s16-10-guard-50.sha`).

**Ring cells (report only; reading 300 to 475; stage 12 `bands.md` figure in brackets)**
WP7 319 (319), WR7 463 (463), OC7 405 (405), BC7K 482 (225), SN7K 490 (490), SP7K 463 (463); WP9 498 (358), WR9 497 (326), OC9 465 (442), WY9 338 (312), SN9K 495 (485), SP9K 426 (397), BCO9K 499 (499); WY12 422 (399), BW12 480 (473), BL12 473 (445), HG12 460 (422), BCO12K 231 (254); HG15 459 (400), GO15 439 (366), CU15 441 (381), YD15 488 (462), FH15K 463 (477); CU18 447 (357), YD18 460 (375), LC18 470 (439), EW18 486 (475), FH18K 246 (477); SGK20 495 (445).
Above 475: WP9, WR9, BC7K, SGK20 (known), and also SN7K, SN9K, BCO9K, BW12, YD15, EW18. Below 300: BCO12K 231, FH18K 246 (FH18K fell from 477; new).

**R (`long` 100, seed 1)**

| Reading | Stage 15 (step 01) | Final | Kind |
| --- | --- | --- | --- |
| Source of 100 (out of days); At the Source at 20 | 10 (0); 25, 25 | 43 (0); 45 fought, 44 ready | report |
| First vanguard at 7, 9, 20 | 0.96, 0.90, 0.33 | 0.99, 0.96, 0.85 | input |
| Cost line at 7, 9 | 0.17, 0.28; 0.20, 0.37 | 0.10, 0.15; 0.13, 0.21 | input |
| Kit at 10 mean; Kit at 15 (F/A/M) | 1.71; 2.9/2.7/2.7 | 1.65; 2.5/2.3/2.3 | report (Q4) |
| Workshop at end; at level 10 | 2.1; 1.1 | 2.7; 1.2 | report |
| Days; heroes dead; recruits | 1026; 5.8; 21.5 | 1083; 6.5; 20.2 | report |
| Source of 500, seed 1; seed 2 | 60 (12 out of days); 48 (13) | 189 (12); 199 (6) | report (Q6) |

Verbatim (`long` 100):
```
First vanguard: threat 7 0.99 (743), 9 0.96 (605), 12 0.99 (449), 15 1.00 (356), 18 0.00 (1), 20 0.85 (40); later vanguards: threat 7 1.00 (8), 9 0.44 (98), 12 0.95 (80), 15 0.94 (118), 18 0.08 (38), 20 1.00 (9); guards: threat 7 0.88 (75), 9 0.70 (148), 12 0.89 (253), 15 0.69 (136), 18 0.20 (5)
First vanguard's cost: threat 7 0.10 of battles won with a hero dead, 0.15 heroes a won battle; 9 0.13, 0.21; 12 0.05, 0.06; 15 0.07, 0.09; 18 0.00, —; 20 0.35, 0.71
```
Long 500: seed 1 189 of 500 (37.8%), 1210 days, 6.7 heroes dead, 221 fought the Source at 20 (218 ready), 12 out of days, 878 s. Seed 2 199 (39.8%), 1223 days, 7.2 dead, 242 fought (238 ready), 6 out of days, 863 s. Neither passes 40 minutes. Seed 2 at 100 was not rerun (step 05 had 6 out of days of 100; here 6 of 500). Out of days of 100 on `long`: 0.

Waiting check (`long --waiting`, 100): income 2.5 a day campaigning, 0.8 waiting at home: waiting earns less (stage 15: 2.2 against 0.9). No `out of days` in `one`, `company`, `rl10`.

Note for step 12 (`game.md` "Scaling"): the ring cells the sweep does not run (WP6, OC10, BW11, BW14, BL11, BL14, GO14, GO17, CU14, LC17, LC20, EW20, SG20-18, SG20) were last measured in stage 12 and are no longer listed in "Now"; stage 16 history is the Source of 100 from 10 to 43, and of 500 from 60 and 48 to 189 and 199.

Step 10 outcome: engineer sonnet, reviewer opus; verdict clean after 1 review round (one record finding fixed); final measures recorded (`260002d`); `npm test` #1055 at `260002d`.
