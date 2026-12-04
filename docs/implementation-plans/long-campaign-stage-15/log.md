# Log: long campaign, stage 15

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | stage 14 step 03 (G1 kept), unchanged to stage 14's end (20 of 50, 257 days) |
| 01 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** after C1 (20 of 50; `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` unchanged: no guard campaign fights at threat 7 or more). The 'before' is stage 14's recorded value, not rerun. |
| 02 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** with C2 applied (20 of 50, 257 days; 17.6 s) |
| 05 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** with C2 gated at threat 7 (20 of 50, 257 days; 27.6 s) |
| 03 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** with C3 applied on the kept C2 (19.0 s) |
| 04 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** with C4 applied on the kept C3 (32 s, loaded machine) |
| 06 (T applied, uncommitted) | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | **moved** under T, as G allows (19 of 50, 257 days; 22 s); identical to stage 14's T hash. Not a reference: T is not kept |
| 06 (T reverted) | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **identical** to the last reference after the revert (20 of 50, 257 days; 26.7 s, runlog #758) |
| **06 (T kept)** | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` | **the new reference** (the user kept T, 2026-12-04): 19 of 50, 257 days (runlog #761). The refactor guard did not move under T (its five campaigns end with the post at 1); `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` unchanged, the doc comment says so |

## Trials

| Change | Commit | The Source of 100 (out of days) | First vanguard at 9 | Kit at 10 mean | Workshop end / at 10 | Days | Early (if run) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| stage 14 step 08 | `9febb4c` | 1 (0) | 0.85 (256; the design's trace) | 1.53 (1.5, 1.6, 1.5) | 1.5 / 1.5 | 708 | `one` 224, `company` 227, `rl10` 358; 263 days, 1.1 dead | — |
| step 01 baseline (C1 in) | `3f2a3ad` | 1 (0) | 0.85 (256) | 1.52 (1.50, 1.61, 1.46) | 1.5 / 1.5 | 708 | cited: `one` 224, `company` 227, `rl10` 358; 263 days, 1.1 dead | — |
| step 02 C2 (fill before fighting), uncommitted; patch `logs/s15-02/c2.patch` | — | 5 (2) | 0.90 (343) | 1.52 (1.50, 1.61, 1.46) | 1.5 / 1.5 | 1043 | `company` 227 (263 days, 1.2 dead), **`rl10` 355** (458 days, 1.4 dead); `one` not run (hash identical) | **stopped**: `rl10` below 357 (decision 6); reverted, awaiting the orchestrator |
| step 05 C2 gated on the next nest at threat 7+ (offset 1) | step 05 | 6 (2) | 0.90 (344) | 1.52 (1.50, 1.61, 1.46) | 1.9 / 1.5 | 1048 | `company` 227 (263 days, 1.2 dead), `rl10` 357 (450 days, 1.4 dead); `one` not run (hash identical) | **kept** (K2 met) |
| step 03 C3 (seasoned recruits, hall 4, gap 2) on the kept C2, uncommitted; patch `logs/s15-03/c3.patch` | — | 10 (4) | **0.86 (265)** | 1.50 (1.48, 1.57, 1.45) | 1.8 / 1.6 | 1032 | `company` 227 (263 days, 1.2 dead), `rl10` 358 (432 days, 1.3 dead); `one` not run (hash identical) | **kept** on the user's decision (2026-12-03): the first vanguard at 9 accepted at 0.86 (a 0.04 fall); the rest of K3 met |
| step 04 C4 (a guard before ring 9) on the kept C3, uncommitted; patch `logs/s15-04/c4.patch` | — | 11 (5) | 0.83 (238) | 1.51 (1.50, 1.58, 1.44) | 1.8 / 1.7 | 1148 | `company` 227 (263 days, 1.2 dead), `rl10` 359 (433 days, 1.3 dead); `one` not run (hash identical) | **reverted** (K4: the Source rose 1, not 3) |
| step 06 C5 (trial T, `TIER_TWO_LEVEL` 2) on the kept state (C2 gated, C3), uncommitted; patch `logs/s15-06/t.patch` | — | 10 (0) | 0.90 (355) | **1.71** (1.67, 1.79, 1.66; 48) | 2.1 / **1.1** | 1026 | `one` 228 (262 days, 1.1 dead), `company` 227, `rl10` 359 (427 days, 1.2 dead; Kit at 10 mean 1.42); 0 out of days | **kept on the user's decision** (2026-12-04), accepting the workshop at level 10 at 1.1 against K5's 1.3; every other measured clause met |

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

## Step 02

C2 measured uncommitted on `a3c022b` (code identical to `aa4ce4f`; the orchestrator's commit touched the feature record only). Logs `logs/s15-02-{long,company,rl10}.txt`; wall times `long` 155 s, `company` 214 s, `rl10` 560 s (about 15.5 min, within the brief's 15 to 30).

| Reading | Step 01 baseline | C2 |
| --- | --- | --- |
| The Source of 100 (out of days) | 1 (0) | **5 (2)**; 93 fell |
| `At the Source at 20` | 3 fought it | 13 fought it, 13 at 18 or more (18.0) |
| First vanguard at 7, 9, 12 | 0.95 (616), 0.85 (256), 0.90 (78) | 0.95 (635), **0.90 (343)**, 0.99 (242) |
| Later vanguards at 9; guards | 0.04 (138); — | 0.02 (107); — |
| Short-handed first vanguard, threat 7+ | 64 battles, 34 won | 19 battles, 9 won |
| Kit at 10 mean (fighter, archer, mage) | 1.52 (1.50, 1.61, 1.46) | 1.52 (1.50, 1.61, 1.46; 40 campaigns) |
| Workshop at the end / at 10 | 1.5 / 1.5 | 1.9 / 1.5; level 2 by day 838 (35), 4 by day 1100 (25) |
| Threat 9 win rate, all | 0.566 (223 of 394) | 0.689 (310 of 450) |
| Recruits, heroes dead a campaign | 12.5, 3.3 | 20.2, 4.0 |
| Wipes, promotions | 2.6, 0.0 | 3.8, 0.2 |
| Days; walking home | 708; 159.3 | **1043**; 232.1 (of 1006.7 walked) |
| Post at the end | 2.6 | 2.9 |
| Kit at 15 | 2.3 / 2.3 / 2.0 (8) | 2.7 / 2.7 / 2.6 (16) |
| `company` (500) | 227; 263 days, 1.1 dead | 227 (in band); 263 days, 1.2 dead, 0 out of days |
| `rl10` (500) | 358 | **355** (below 357); 458 days, 1.4 dead, 0 out of days; Kit at 10 1.2 / 1.4 / 1.2 (362), main-hand mean 1.25 |
| 50-campaign hash | `5fc4a8f3…db7533` | identical |

C1's lines, verbatim:

```
Kit at 10, main-hand mean: 1.52 (fighter 1.50, archer 1.61, mage 1.46; 40 campaigns)
First vanguard: threat 7 0.95 (635), 9 0.90 (343), 12 0.99 (242), 15 1.00 (175), 18 0.67 (6), 20 0.38 (13); later vanguards: threat 7 0.50 (4), 9 0.02 (107), 12 0.25 (60), 15 0.28 (78), 18 0.00 (77); guards: —
First vanguard short-handed at threat 7+: 19 battles, 9 won
```

**K2's working.**

| Clause | Needed | Measured | Met |
| --- | --- | --- | --- |
| The Source rises | by at least 2 (to 3 or more) | 1 → 5 (+4) | yes |
| First vanguard at 9 holds | a fall of at most 0.03 | 0.85 → 0.90 (+0.05) | yes |
| `company` | 220 to 260 | 227 | yes |
| `rl10` | at least 357 | **355** | **no** (2 below; −3 from 358) |

**Outcome: stopped (decision 6).** `rl10` below 357 is a band pushed, so C2 is neither kept nor reverted on its own: its patch is saved at `logs/s15-02/c2.patch` (code and S15-A2's three tests; `git apply --check` clean on `a3c022b`), the tree is reverted, and the figures go to the orchestrator. Step 05's offset (gate C2 on the next target at threat 7 or more) is the plan's remedy if directed. Note: `company` is unmoved (227, identical figure), and `rl10`'s fall of 3 on 500 is within what one seed's noise could give; whether that is accepted is the user's call, not the engineer's.

**Q4:** `long` 2 of 100 out of days (not past 5), days 708 → 1043; `long` 100 took 155 s. No flag.

## Step 05

The orchestrator directed design §6's offset for C2 (step 02 stopped on `rl10` 355). **Offset 1:** C2 applied from `logs/s15-02/c2.patch`, gated: `guarded` is any guard (as before C2) unless the vanguard's next nest (`nextTarget(world, party, args.readyLevel, takenTargets(run, party))`) is at `FILL_BEFORE_THREAT` (7) or more, where only a guard that can reinforce it counts. Measured uncommitted on `cfd444c`; patch `logs/s15-05/c2-gated.patch`. Logs `logs/s15-05-1-{long,company,rl10}.txt`; wall times `company` 165 s, `rl10` 376 s, `long` up to 2,416 s from the agent's start stamp (an upper bound: the measuring agent's wait loop matched its own `pgrep -f scripts/simulate.ts` and stalled; step 02's `long` took 155 s on the same code path).

| Reading | Step 01 baseline | C2 (step 02) | C2 gated (offset 1) |
| --- | --- | --- | --- |
| The Source of 100 (out of days) | 1 (0) | 5 (2) | **6 (2)**; 92 fell |
| `At the Source at 20` | 3 | 13 | 14, all at 18 or more |
| First vanguard at 7, 9, 12 | 0.95 (616), 0.85 (256), 0.90 (78) | 0.95 (635), 0.90 (343), 0.99 (242) | 0.95 (635), **0.90 (344)**, 1.00 (256) |
| Later vanguards at 9; guards | 0.04 (138); — | 0.02 (107); — | 0.02 (107); — |
| Short-handed first vanguard, threat 7+ | 64, 34 won | 19, 9 won | 17, 8 won |
| Kit at 10 mean (fighter, archer, mage) | 1.52 (1.50, 1.61, 1.46) | 1.52 | 1.52 (1.50, 1.61, 1.46; 40 campaigns) |
| Workshop at the end / at 10 | 1.5 / 1.5 | 1.9 / 1.5 | 1.9 / 1.5; level 2 by day 838 (35), 4 by day 1100 (25) |
| Threat 9 win rate, all | 0.566 | 0.689 | 0.69 (311 of 451) |
| Recruits, heroes dead a campaign | 12.5, 3.3 | 20.2, 4.0 | 20.2, 4.0 |
| Wipes, promotions | 2.6, 0.0 | 3.8, 0.2 | 3.8, 0.1 |
| Days; walking home | 708; 159.3 | 1043; 232.1 | 1048; 233.7 (of 1011.6 walked) |
| Post at the end; Kit at 15 | 2.6; 2.3 / 2.3 / 2.0 (8) | 2.9; 2.7 / 2.7 / 2.6 (16) | 2.9; 2.7 / 2.7 / 2.6 (16) |
| `company` (500) | 227; 263 days, 1.1 dead | 227; 263 days, 1.2 dead | **227** (in band); 263 days, 1.2 dead, 0 out of days |
| `rl10` (500) | 358 | 355 | **357** (the accepted floor); 450 days, 1.4 dead, 0 out of days; Kit at 10 main-hand mean 1.25 (1.21, 1.36, 1.19; 362) |
| 50-campaign hash | `5fc4a8f3…db7533` | identical | identical |

C1's lines, verbatim:

```
Kit at 10, main-hand mean: 1.52 (fighter 1.50, archer 1.61, mage 1.46; 40 campaigns)
First vanguard: threat 7 0.95 (635), 9 0.90 (344), 12 1.00 (256), 15 1.00 (183), 18 0.67 (6), 20 0.43 (14); later vanguards: threat 7 0.50 (4), 9 0.02 (107), 12 0.26 (57), 15 0.28 (78), 18 0.00 (77); guards: —
First vanguard short-handed at threat 7+: 17 battles, 8 won
```

**K2's working (offset 1).**

| Clause | Needed | Measured | Met |
| --- | --- | --- | --- |
| The Source rises | by at least 2 (to 3 or more) | 1 → 6 (+5) | yes |
| First vanguard at 9 holds | a fall of at most 0.03 | 0.85 → 0.90 (+0.05) | yes |
| `company` | 220 to 260 | 227 | yes |
| `rl10` | at least 357 | 357 | yes (at the floor; 1 below the baseline's 358) |

**Outcome: C2 kept with offset 1**, committed through step 05 (step 02's row marked so). `rl10` sits exactly at the accepted floor; it is in band, but a later change that costs it one campaign pushes it out. **Q4:** `long` 2 of 100 out of days (not past 5). No flag.

Steps 02 and 05 outcome: engineer opus, reviewer opus; verdict clean; 2 review rounds (B1, the can-reinforce test beside a threat 1 nest, fixed in `a05eb0f`; `npm test` at `a05eb0f`, runlog #741). Step 02's own engineer stopped on `rl10` 355; C2 landed gated through step 05 (`858559a`).

## Step 03

C3 (`SEASONED_HALL` 4, `SEASONED_GAP` 2; `recruitLevel(game, hall?)`; the hall's effect line from level 4 reads `…; recruits join at level N: 2 below your best hero, or the hall's level if higher.`) measured uncommitted on `fabd31f` (C2 gated kept). Logs `logs/s15-03-{long,company,rl10}.txt`; wall times `long` 158 s, `company` 243 s, `rl10` 535 s (about 16 min in all). Hash identical (above). Patch with the tests, the manual, `game.md` and `formGuard`'s comment: `logs/s15-03/c3.patch`.

| Reading | Kept state (step 05) | C3 | Change |
| --- | --- | --- | --- |
| The Source of 100 (out of days) | 6 (2) | **10 (4)**; 86 fell | +4 |
| `At the Source at 20` | 14 | 20, all at 18 or more | +6 |
| First vanguard at 7, 9, 12 | 0.95 (635), 0.90 (344), 1.00 (256) | 0.95 (582), **0.86 (265)**, 0.99 (164) | 9: −0.04 |
| Later vanguards at 9; guards at 9 | 0.02 (107); — | 0.39 (137); 0.55 (83) | |
| Short-handed first vanguard, threat 7+ | 17, 8 won | 25, 11 won | |
| Kit at 10 mean (fighter, archer, mage) | 1.52 (1.50, 1.61, 1.46) | 1.50 (1.48, 1.57, 1.45; 41 campaigns) | −0.02 |
| Workshop at the end / at 10 | 1.9 / 1.5 | 1.8 / 1.6; level 2 by day 810 (33), 4 by day 1013 (21) | |
| Threat 9 win rate, all | 0.69 (311 of 451) | 0.67 (326 of 485) | |
| Recruits, heroes dead a campaign | 20.2, 4.0 | 24.3, 4.8 | |
| Wipes, promotions; guard battles | 3.8, 0.1 | 4.5, 0.4; 3.0 | |
| Days; walking home | 1048; 233.7 | 1032; 226.1 (of 994.5 walked) | |
| Post at the end; Kit at 15 | 2.9; 2.7 / 2.7 / 2.6 (16) | 2.9; 2.6 / 2.3 / 2.5 (21) | |
| `company` (500) | 227; 263 days, 1.2 dead | **227**; 263 days, 1.2 dead, 0 out of days, 0.0 promotions | 0 |
| `rl10` (500) | 357; 450 days, 1.4 dead | **358**; 432 days, 1.3 dead, 0 out of days, 0.0 promotions; Kit at 10 main-hand mean 1.23 (1.18, 1.34, 1.17; 361) | +1 |

C1's lines, verbatim:

```
Kit at 10, main-hand mean: 1.50 (fighter 1.48, archer 1.57, mage 1.45; 41 campaigns)
First vanguard: threat 7 0.95 (582), 9 0.86 (265), 12 0.99 (164), 15 0.99 (136), 20 0.36 (14); later vanguards: threat 7 1.00 (11), 9 0.39 (137), 12 1.00 (98), 15 0.89 (158), 18 0.03 (176), 20 0.45 (11); guards: threat 7 0.90 (42), 9 0.55 (83), 12 0.84 (109), 15 0.59 (41), 18 0.00 (1)
First vanguard short-handed at threat 7+: 25 battles, 11 won
Workshop: level 2 by day 810 (33 campaigns), level 4 by day 1013 (21 campaigns); at level 10: 1.6 (41 campaigns)
```

**K3's working.**

| Clause | Needed | Measured | Met |
| --- | --- | --- | --- |
| The Source rises | by at least 3 (to 9 or more) | 6 → 10 (+4) | yes |
| First vanguard at 9 holds | a fall of at most 0.03 | 0.90 → 0.86 (−0.04) | **no** |
| The kit | a fall of at most 0.05 | 1.52 → 1.50 (−0.02) | yes |
| `company` | 220 to 260 | 227 | yes |
| The days (`one`'s) | 243 to 297 | cited from step 01 (hash identical): in band | yes |
| `rl10` | at least 357 | 358 | yes |

**Outcome: stopped (decision 5).** The first vanguard at 9 is the only clause missed, by 0.01 past the allowance, on 265 battles (the prototype had 0.86 against C2's 0.90 too). C3 is reverted, its patch saved; the orchestrator decides (keep, the offsets `SEASONED_GAP` 3 or the gate at hall 5, or revert). **Q4:** `long` 4 of 100 out of days (not past 5): no flag.

**If C3 is kept, one more test moves.** `scripts/simulate.test.ts` "--trading-post > lets the careful company open more routes than it opens from its own post" (16 campaigns, `--ready-level 10`, no `--near-source`) fails under C3: routes opened 4 (default) against 1 (`--trading-post 4`); without C3, 3 against 13. Under C3 the post-4 campaigns fall far sooner (one from 4,550 days to 558; most from 800 to 2,300 to 400 to 1,100), so few live long enough to open routes. The test needs a new reading (more campaigns, other seeds, or `routesOpened` per day) before C3 can be committed; that is a test-design call, not made here.

**Checked, and true if kept:** S15-A3 and A4's domain tests passed (in the patch); the encampment panel at hall 4 with a level 12 hero shows the effect and Next lines in two lines each, fitting above the refusal (scratch e2e probe). The manual's shots do not change: `encampment` is at hall 1 → 2, and `guild-hall-parties` at hall 4 has level 1 heroes (a recruit joins at 4 either way). No version change (the diff touches no saved shape or event).

**The user's decision (2026-12-03): keep C3 as measured**, accepting the first vanguard at threat 9 at 0.86 (a fall of 0.04 against the 0.03 allowance). C3 applied from `logs/s15-03/c3.patch` and committed. The routes test now runs with `--parties 1`: one party's hall stops at 3, below `SEASONED_HALL`, so C3 cannot reach it, and it reads 8 routes opened at post 4 against 4 from its own post (16 campaigns, the same seeds and about the same time). A per-day count would not have restored it (1 route in about 10,000 days against 4 in about 9,700); more campaigns would cost minutes with no assurance; other seeds would have been picked to pass.

Step 03 outcome: engineer opus, reviewer opus; verdict clean; 1 review round (two non-blocking findings fixed: the reserves test made able to fail, the routes test's comment; `npm test` at `c66b862`, runlog #747; the fixes' runs #752 to #754). C3 kept on the user's decision (2026-12-03), the first vanguard at 9 accepted at 0.86.

## Step 04

C4 (`GUARD_BEFORE_THREAT` 9; `guardErrand(game, party, parties, target)` in `decide`'s `errand()` after `hallErrand`, behind the party-count checks so `nextTarget` is walked only for a company of one party) measured uncommitted on `12b8b44` (C2 gated and C3 kept). Logs `logs/s15-04-{long,company,rl10}.txt`, `logs/guard-50.txt`; wall times (loaded machine) guard 32 s, `long` 363 s, `company` 476 s, `rl10` 670 s (about 25 min in all). Hash identical (above). Patch with the tests: `logs/s15-04/c4.patch`.

**The gold clause, tightened** (index C4 allows it): with `--parties 3` the home visit raises the hall up to 5 (`hallCap(3)`) as far as the gold goes, and fills the vanguard's empty places, before `formGuard`. So `guardErrand` prices the levels as `visitGuildHall` buys them (each next level while the summed `purchasable` gold suffices, up to `hallCap(parties)`, which must reach 4), then a recruit for each empty place in the vanguard and each of `GUARD_MIN_SIZE` the reserves do not hold, with room in `companyLimit`. At exactly hall 4's gold plus three recruits the two readings agree (S15-A5's test).

| Reading | Kept state (step 03) | C4 | Change |
| --- | --- | --- | --- |
| The Source of 100 (out of days) | 10 (4) | **11 (5)**; 84 fell | +1 |
| `At the Source at 20` | 20, all at 18 or more | 17, all at 18 or more | −3 |
| First vanguard at 7, 9, 12 | 0.95 (582), 0.86 (265), 0.99 (164) | 0.95 (585), 0.83 (238), 0.99 (139) | 9: −0.03 |
| Later vanguards at 9; guards at 9 | 0.39 (137); 0.55 (83) | 0.12 (224); 0.47 (110) | |
| Short-handed first vanguard, threat 7+ | 25, 11 won | 31, 17 won | |
| Kit at 10 mean (fighter, archer, mage) | 1.50 (1.48, 1.57, 1.45; 41) | 1.51 (1.50, 1.58, 1.44; 41) | +0.01 |
| Workshop at the end / at 10 | 1.8 / 1.6 | 1.8 / 1.7; level 2 by day 810 (34), 4 by day 1094 (20) | |
| Threat 9 win rate, all | 0.67 (326 of 485) | 0.48 (276 of 572) | −0.19 |
| Recruits, heroes dead a campaign | 24.3, 4.8 | 30.1, 4.4 | |
| `Company` line: wiped, promotions; walking home; guard battles; hall 4+ / 5 at the end | 4.5, 0.4; 226.1; 3.0; 43 / 23 | 5.6, 0.5; 260.3; 3.0; 43 / 23 | |
| Days; walking (home) | 1032; 994.5 (226.1) | 1148; 1112.0 (260.3) | +116 |
| Post at the end; Kit at 15 | 2.9; 2.6 / 2.3 / 2.5 (21) | 3.0; 3.1 / 2.7 / 2.6 (17) | |
| `company` (500) | 227; 263 days, 1.2 dead | **227**; 263 days, 1.2 dead, 0 out of days, 0.0 promotions | 0 |
| `rl10` (500) | 358; 432 days, 1.3 dead | **359**; 433 days, 1.3 dead, 0 out of days, 0.0 promotions; Kit at 10 main-hand mean 1.24 (1.19, 1.35, 1.18; 362) | +1 |

C1's lines, verbatim:

```
Kit at 10, main-hand mean: 1.51 (fighter 1.50, archer 1.58, mage 1.44; 41 campaigns)
First vanguard: threat 7 0.95 (585), 9 0.83 (238), 12 0.99 (139), 15 0.99 (103), 20 0.58 (12); later vanguards: threat 7 1.00 (10), 9 0.12 (224), 12 0.99 (76), 15 0.98 (130), 18 0.11 (197), 20 0.57 (7); guards: threat 7 0.91 (44), 9 0.47 (110), 12 0.81 (94), 15 0.63 (30)
First vanguard short-handed at threat 7+: 31 battles, 17 won
```

**K4's working.**

| Clause | Needed | Measured | Met |
| --- | --- | --- | --- |
| The Source rises | by at least 3 (to 13 or more) | 10 → 11 (+1) | **no** |
| The kit | a fall of at most 0.05 | 1.50 → 1.51 (+0.01) | yes |
| `company` | 220 to 260 | 227 | yes |
| The days (`one`'s) | 243 to 297 | cited from step 01 (hash identical): in band | yes |
| `rl10` | at least 357 | 359 | yes |

**Outcome: C4 reverted** (the Source clause fails: revert, record, go on; not a stop). No band pushed. `git diff` on the code is empty; the patch is kept. **Q4:** `long` 5 of 100 out of days, at the limit and not past it: no flag.

**Why it did little (for the record).** `hallErrand` already sends the vanguard home whenever the hall's next level up to `hallCap(3)` (5) is affordable, so C4 never raised the hall sooner: the hall at the end is unchanged (4 or more in 43 campaigns, 5 in 23). What C4 added is the walk home at hall 4 or 5 to form a guard on 30 gold, the walk `hallErrand`'s comment says stage 6 measured as costing days: walking home rose 226 → 260 days and the campaign 1032 → 1148 days, and the later vanguards' rate at threat 9 fell (0.39 → 0.12, on 224 battles; the cause not traced).

## Step 06

T (`TIER_TWO_LEVEL` 3 → 2, `TRADING_POST_COSTS`' comment, and S15-A5's test replacing S13-A3's listing test) measured uncommitted on `8b44d71` (code as `e4ac316`; C2 gated and C3 kept, C4 reverted). Patch: `logs/s15-06/t.patch`. Logs `logs/s15-06-t-{long,one,company,rl10}.txt`, `logs/guard-50.txt`; wall times guard 22 s, `long` 176 s, `one` 278 s, `company` 228 s, `rl10` 449 s (about 19 min in all, within the brief's 20 to 40). 0 out of days in every run. The comparison is the kept state: step 03's runs (C3 on gated C2) for `long`, `company` and `rl10`; `one` is cited from step 01 (the hash was identical through steps 01 to 05, and `--parties 1` cannot reach C2 or C3).

**The unit test** (`npx vitest run src/game/tradingPost.test.ts`, under T): S15-A5's test (a level 2 post lists tier 2 at grades 1 to 3, a level 1 post none) passed; 2 of 44 failed, both pinning level 3 and both to move on a yes: "lists tier 1 only below level 3…" and "refuses a tier-2 item below level 3, naming the level". Those moves are not in the patch (phase 2's work).

| Reading | Kept state | T | Change |
| --- | --- | --- | --- |
| The Source of 100 (out of days) | 10 (4) | **10 (0)**; 90 fell | 0 |
| `At the Source at 20` | 20, all at 18 or more | 25, all at 18 or more | +5 |
| First vanguard at 7, 9, 12 | 0.95 (582), 0.86 (265), 0.99 (164) | 0.96 (634), **0.90 (355)**, 0.98 (232) | 9: +0.04 |
| Later vanguards at 9; guards at 9 | 0.39 (137); 0.55 (83) | 0.52 (82); 0.52 (95) | |
| Short-handed first vanguard, threat 7+ | 25, 11 won | 35, 22 won | |
| Kit at 10 mean (fighter, archer, mage) | 1.50 (1.48, 1.57, 1.45; 41) | **1.71** (1.67, 1.79, 1.66; 48) | +0.21 |
| Workshop at the end / at 10 | 1.8 / 1.6 | **2.1 / 1.1**; level 2 by day 829 (42), 4 by day 955 (29) | +0.3 / −0.5 |
| Threat 9 win rate, all | 0.67 (326 of 485) | 0.78 (413 of 532) | +0.11 |
| Recruits, heroes dead a campaign | 24.3, 4.8 | 21.5, 5.8 | |
| Wiped, promotions; walking home; guard battles | 4.5, 0.4; 226.1; 3.0 | 3.9, 0.3; 250.8; 3.7 | |
| Days; walking | 1032; 994.5 | 1026; 986.6 | −6 |
| Post at the end; Kit at 15 | 2.9; 2.6 / 2.3 / 2.5 (21) | 2.7; 2.9 / 2.7 / 2.7 (27) | |
| `one` (500) | 224; 263 days, 1.1 dead (step 01) | **228**; 262 days, 1.1 dead, 0 out of days | +4 |
| `company` (500) | 227; 263 days, 1.2 dead | **227**; 262 days, 0 out of days | 0 |
| `rl10` (500) | 358; 432 days, 1.3 dead; Kit at 10 mean 1.23; workshop at 10 1.0 | **359**; 427 days, 1.2 dead, 0 out of days; Kit at 10 mean 1.42 (1.35, 1.53, 1.36; 359); workshop at 10 0.8 | +1 |
| 50-campaign hash | `5fc4a8f3…db7533` | `122e7d56…a0e1` (moved; stage 14's T hash); after the revert `5fc4a8f3…db7533` | |

C1's lines and the workshop line, verbatim (`long`):

```
Kit at 10, main-hand mean: 1.71 (fighter 1.67, archer 1.79, mage 1.66; 48 campaigns)
Workshop: level 2 by day 829 (42 campaigns), level 4 by day 955 (29 campaigns); at level 10: 1.1 (48 campaigns)
First vanguard: threat 7 0.96 (634), 9 0.90 (355), 12 0.98 (232), 15 0.99 (170), 18 0.00 (1), 20 0.33 (18); later vanguards: threat 7 1.00 (26), 9 0.52 (82), 12 0.79 (131), 15 0.76 (138), 18 0.05 (98), 20 0.50 (8); guards: threat 7 0.89 (44), 9 0.52 (95), 12 0.80 (123), 15 0.63 (65), 18 0.00 (3)
First vanguard short-handed at threat 7+: 35 battles, 22 won
```

**The targets (Q3).** `Kit at 10` mean 1.71 against 2.0: **missed** (by 0.29). The workshop at least 2 at the end or at level 10: **met at the end** (2.1), missed at level 10 (1.1).

**K5's working.**

| Clause | Needed | Measured | Met |
| --- | --- | --- | --- |
| The kit rises | by at least 0.20 | 1.50 → 1.71 (+0.21) | yes (by 0.01) |
| First vanguard at 9 holds | a fall of at most 0.03 | 0.86 → 0.90 (+0.04) | yes |
| The workshop at level 10 | at least 1.3 | 1.6 → **1.1** | **no** (0.2 short) |
| `one` | 215 to 250 | 228 | yes |
| `company` | 220 to 260 | 227 | yes |
| The days (`one`'s) | 243 to 297 | 262 | yes |
| The heroes dead (`one`'s) | at most 2.0 | 1.1 | yes |
| `rl10` | at least 357 | 359 | yes |
| The user says yes | — | for the user | — |

**Outcome: reverted, for the user.** Every measured clause but one is met; the workshop at level 10 falls to 1.1 against the 1.3 floor (stage 14's T showed the same fall, 1.5 → 1.0: gold that went to the workshop by level 10 goes to steel gear). The kit's rise clears its clause by 0.01. `rl10` is 359, above the user's 357. The tree is clean (`git diff` empty; hash back to `5fc4a8f3…db7533`, runlog #758). The user decides whether T is kept (Q2) and whether the workshop clause's miss is accepted. **Q4:** `long` 0 of 100 out of days: no flag.

**The user's decision (2026-12-04): keep T**, accepting the workshop at level 10 at 1.1 against K5's 1.3. T applied from `logs/s15-06/t.patch` with:
- the post's Next line: level 2 "Adds Fine gear, Lesser runes and steel gear.", level 3 "Adds Masterwork gear." (`TRADING_POST_GEAR` is the grades alone; `next` adds "steel gear" at `TIER_TWO_LEVEL`). The level 2 effect reads "Sells plain and Fine gear, in iron and steel, and Lesser runes. From level 4: 2 to 5 gold every 5 days.";
- the moved tests, each saying why in its title or comment: `tradingPost.test.ts` (tier 1 alone at level 1; the refusals at levels 1 and 2), `encampment.test.ts` (the effect and Next lines), `simulate.test.ts` (a level 2 post buys steel at grade 1 over iron at grade 2; "changes nothing below `TIER_TWO_LEVEL`" on a level 1 post with 39 gold, the same visit at the old constant 3, checked);
- the refactor guard unmoved (above); its doc comment records it and the 50-campaign move;
- the manual's three places (the facilities table, "Tiers", the Buy list), `game.md`'s trading post and `simulator.md`'s two mentions. `levers.md` does not name the level. No screenshot shows a changed screen: the post's shots are at level 4 and at level 1's Goods, and `encampment` shows the guild hall.

Step 06 outcome: engineer opus, reviewer opus; verdict clean; 1 review round (F1 to F3 fixed, F4 fixed by its comment option since the visit fills no empty slot; `c1a6f99`; `npm test` #768 with one failure outside the step, the feature record's State over its cap; build #769; browser #770). T kept on the user's decision (2026-12-04), the workshop at level 10 accepted at 1.1.


## Step 07

Final measures on `e43f06a` (clean tree), `logs/s15-07-*.txt` and `.runlog`; one run at a time, each under runlog (label `s15-07`, timeouts 3x expected), by `yomi-measure`. Step 08 did not run beside it. All exit 0; no run near its timeout.

**Hash:** 50-campaign `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1`, **identical** to the last reference (19 of 50, 257 days; 18.5 s, runlog #771). The refactor guard is unedited (no code changed).

| Measure | Figure | Band | In band | Previous | Wall (expected) | Runlog |
| --- | --- | --- | --- | --- | --- | --- |
| `one` | 228 (262 days, 19.4 battles, 1.1 dead, 0 out of days) | 215 to 250 | yes | 224 (263 days) | 3m18s (8 min) | #772 |
| Days a campaign | 262 | 243 to 297 | yes | 263 | | |
| Heroes dead (`one`) | 1.1 | at most 2.0 | yes | 1.1 | | |
| `company` | 227 (0 out of days) | 220 to 260 | yes | 227 | 3m11s | #773 |
| `rl10` | 359 (427 days, 33.9 battles, 1.2 dead, 0 out of days) | 370 to 420; floor 357 accepted by the user | below 370, above the accepted floor 357 | 358 | 9m14s (10 min) | #774 |
| `rl10` Kit at 10 mean; workshop at 10 | 1.42 (1.35, 1.53, 1.36; 359); 0.8 | report | | 1.23; 1.0 | | |
| GR3 | 500 | at least 470 | yes | 500 | 32s | #775 |
| BC3 | 455 | 400 to 470 | yes | 455 | 33s | #776 |
| BC4 | 454 | 430 to 490 | yes | 454 | 32s | #777 |
| BC5 | 494 | 420 to 490 | out by 4, accepted by the user (stage 13 step 08) | 494 | 43s | #778 |
| SN5 | 451 | 410 to 480 | yes | 451 | 41s | #779 |
| SP5 | 475 | 410 to 480 | yes | 475 | 45s | #780 |
| SG7 | 0 | 0 within 40 | yes | 0 | 51s | #781 |
| SG10 | 0 | above 2 | out, accepted by the user (stage 12 step 06) | 0 | 60s | #782 |

The cells are unchanged (all eight equal the stage 14 figures). No `out of days` in `one`, `company` or `rl10`.

**R's table** (`long` 100, seed 1; 5m17s, runlog #783; identical to step 06's T `long` run, as the code is the same):

| Reading | Stage 14 final | Step 01 (C1 in) | Final | Kind |
| --- | --- | --- | --- | --- |
| Source of 100 (out of days); `At the Source at 20` | 1 (0); 3 | 1 (0); 3 | 10 (0); 25, all at 18 or more | report |
| First vanguard at 7, 9, 12 | 0.95 (616), 0.85 (256), 0.90 (78) | 0.95 (616), 0.85 (256), 0.90 (78) | 0.96 (634), 0.90 (355), 0.98 (232) | keep-rule input |
| Later vanguards at 9; guards at 9 | 0.04 (138); — | 0.04 (138); — | 0.52 (82); 0.52 (95) | report |
| Short-handed line | 71 battles, 36 won | 64 battles, 34 won (C1 counts below `partyLimit`; the trace's 71 used a fixed 5) | 35 battles, 22 won | report |
| `Kit at 10` main-hand mean (fighter, archer, mage) | 1.53 (1.5, 1.6, 1.5) | 1.52 (1.50, 1.61, 1.46; 40) | **1.71** (1.67, 1.79, 1.66; 48) | target at least 2.0: **MISSED** by 0.29 |
| Workshop at the end; at level 10 | 1.5; 1.5 | 1.5; 1.5 | 2.1; **1.1** (level 2 by day 829, level 4 by 955) | target at least 2 at either: **MET at the end** (2.1); 1.1 at level 10 |
| Threat 9 win rate, all | 0.566 | 0.566 (223 of 394) | 0.776 (413 of 532) | report |
| Recruits; heroes dead; wiped, promotions | 12.5; 3.3; 2.6, 0.0 | 12.5; 3.3; 2.6, 0.0 | 21.5; 5.8; 3.9, 0.3 | report |
| Days; walking home | 708; 159 | 708; 159.3 | 1026; 250.8 | report (Q4) |
| Post at the end; `Kit at 15` | 2.6; 2.3 / 2.3 / 2.0 (8) | 2.6; 2.3 / 2.3 / 2.0 (8) | 2.7; 2.9 / 2.7 / 2.7 (27) | report |

C1's lines, verbatim (`long` 100):

```
Kit at 10, main-hand mean: 1.71 (fighter 1.67, archer 1.79, mage 1.66; 48 campaigns)
First vanguard: threat 7 0.96 (634), 9 0.90 (355), 12 0.98 (232), 15 0.99 (170), 18 0.00 (1), 20 0.33 (18); later vanguards: threat 7 1.00 (26), 9 0.52 (82), 12 0.79 (131), 15 0.76 (138), 18 0.05 (98), 20 0.50 (8); guards: threat 7 0.89 (44), 9 0.52 (95), 12 0.80 (123), 15 0.63 (65), 18 0.00 (3)
First vanguard short-handed at threat 7+: 35 battles, 22 won
```

**The long Source:**

| Run | Beat the Source | Out of days | `At the Source at 20` (fought, ready) | Wall (expected) | Runlog |
| --- | --- | --- | --- | --- | --- |
| `long` 100, seed 1 | 10 of 100 | 0 | 25, 25 | 5m17s | #783 |
| `long` 500, seed 1 | 60 (12.0%) | 12 | 110, 110 | 18m16s (30 to 35) | #784 |
| `long` 500, seed 2 | 48 (9.6%) | 13 | 93, 93 | 15m37s | #785 |

Stage 14 final: 6 and 2 beat the Source, 18 and 15 ready.

**The waiting check** (`long --waiting`, 100; 6m14s, runlog #786): income 2.2 a day campaigning, 0.9 waiting at home: waiting earns less (stage 14: 1.8 against 0.9). Holds.

**Q4:** no flag. `long` 100: 0 of 100 out of days; `long` 500: 12 and 13 of 500 (2.4%, 2.6%); no `long` 500 run past 40 minutes (18 and 16).

**Note for step 09:** `bands.md` "Now" is updated to these figures (7,936 of 8,000 bytes); the history goes to `game.md` "Scaling". Out of band and not accepted by a user decision recorded here: `rl10` 359 is below the 370 to 420 band but above the accepted floor 357 (accepted in stage 13 step 07, so read against it); nothing else new.

## Step 08: the play script

2026-12-04, head `4adb3eb`, clean tree. Kept state: C2 (the simulator's refill, gated at threat 7), C3 (`SEASONED_HALL` 4, `SEASONED_GAP` 2), T (`TIER_TWO_LEVEL` 2); C4 reverted. The dev build (Vite's dev server from `createServer`, as `npm run dev` runs it; port 5185, Chromium's CDP 9185, under `caffeinate -i` with a 4 h alarm) was driven in headless Chromium by Playwright, from stage 14 step 09's driver retargeted to this worktree (clicks at the scenes' probes, console lines typed into `#yomi-debug input`). `?seed=42` for all three sections, 10× life speed, the ready-made party, tutorial unticked, Oakvale. Each section began from a new game (localStorage cleared). Every note is marked **(observed)**: what the game showed on screen, in a probe or in its save. Or it is marked **(inferred)**: my reading.

### 1. Seasoned recruits (new game)

- **Hall 3: confirmed verbatim (observed).** After `facility guild_hall 3`, the guild hall's details read `A party of up to 5; recruits join at level 3.` (`s1-hall3.png`).
- **The Next line at hall 3 names the rule (observed):** `Next: A party of up to 5, 2 parties in the company; recruits join at level 4: 2 below your best hero, or the hall's level if higher.  Cost: 120 gold, 40 iron, 20 stone.` Every hero was level 1, so the hall's level (4) wins (inferred: correct by `recruitLevel`).
- **Hall 4: confirmed verbatim (observed).** After `level 12 Aldric` (`Aldric is now level 12.`) and `facility guild_hall 4`, the line read `A party of up to 5, 2 parties in the company; recruits join at level 10: 2 below your best hero, or the hall's level if higher.` (`s1-hall4.png`). The panel dropped the flavour line at this length, which is the fit loop's own last resort (observed; inferred as designed).
- **A recruit joins at 10 with its points (observed).** After `stock gold 100`, the recruit offer was Garrick, Durgan, Maren, Sable and Kord (`s1-recruit-offer.png`). Hiring Garrick showed `Garrick joins the reserves at level 10.` The roster read `Garrick Level 10  + to spend`, and the stock went from 100 to 90 gold (`s1-recruit-joined.png`). The save held Garrick at level 10 with 0 xp, 27 skill points and 9 perk points.

### 2. The refill (a careful player's choice; set up with debug commands)

- **Set-up (observed):** a new game, then `level 9 all auto`, `facility guild_hall 4` and `stock gold 300`. In the hall, three recruits joined at level 7 (`Garrick joins the reserves at level 7.`, likewise Durgan and Maren): 9 − 2, the seasoned rule. They formed `Second Company`, idle at home (`s2-two-parties.png`). `goto ashen_ogres @party_1` put the First Company (Aldric, Brenna, Delwyn, all level 9) before the Ashen Hill Ogres (threat 7), 61 hexes east of Oakvale. The real nest's forecast read 10%.
- **The death far out (observed):** `fight ogre_camp 6 @party_1` was won by auto, but `Aldric and Brenna fell and will not rise again.` Delwyn was left alone at 4 of 49 hit points (`s2-battle-result-t6.png`). Asking for threat 5 or 2 gave the same battle. The ogre camp's band starts at 7, so the threat is clamped to 7 (read from `encounters.ts`), and the console still echoes the threat asked for (see "Other findings").
- **The walk home: 61 days (observed).** Withdrawing (Scout) took day 1 to day 2. The walk to Oakvale went from day 2 to day 63, about a hex a day, and stopped four times: one cleansing (a Timber Stand) and three sightings (`go` resumed each). On arrival the First Company "met Second Company".
- **Recruiting (observed):** at hall 4 with Delwyn (9) the best hero, Sable and Kord joined First Company at level 7, with 18 and 12 skill points and 6 perk points each (`s2-refilled.png`). (10 gold each: inferred from section 1).
- **Inferred:**
  - The refill costs a careful player about 125 days: 1 day to withdraw, 61 home, 61 back to the same nest, and Delwyn's camp to heal from 4 of 49.
  - With C3, the recruits who join on the spot are level 7, as high as the "green" second party at home, so the party waiting at home brings no level advantage. A player could just as well merge it, at no gold.

### 3. A stretch of play (new game, no debug command that changed the game)

Battles were fought by the world map's Auto-resolve, at a forecast of 80% or better. Points were spent by the build plan, by clicks. The careful player's choices:
- sell spare starting weapons;
- wear lair finds;
- buy two rumours at most visits;
- buy steel when post 2 sells it (T);
- not sell materials, except peat on day 600 to raise the hall.

The play log has no console line from `=== S3 START` (observed), but it does not log the one read-only console line, `party`, that was typed on day 600 after the replacements were hired, to read their points; its output is not kept. It changed nothing.

**By ring (observed):**

| Ring (threat) | First battle, day | Levels after | Notes |
| --- | --- | --- | --- |
| 1 | 5 | 2 | as stage 14 |
| 2 | 29 | 3 on day 29, 4 on day 51 | as stage 14; Garrick hired (hall 2) on day 18 |
| 3 | 151 | 5 | no rumour bought on day 113 (the steel instead); found by exploring from day 113 |
| 4 | 304 | 6 | the party explored without finding ring 4 from day 158 to day 243; rumours bought on day 268 |
| 5 | 382 (Spider Nest) | 7 | found by a march east from ring 4 |
| 7 | **537** (Salamander Spring, a spawned threat-7 nest 55 hexes out); a ring-7 lair (Hollow Riders, 62 hexes) sighted day 542, beaten day 664 | 8, then 9 | forecast 95% at the Spring, more than 95% at the Riders |

**The section's figures (observed):**
1. **The hall's level when the first hero died: 2.** On day 537 Aldric (8) and Garrick (8) fell at the Salamander Spring, a battle won at a 95% forecast (`The battle cost 145 HP: Aldric 77, Garrick 65, Brenna 3.`). They were the two front-liners in Steel Plate (`s3-day542-after-deaths.png`).
2. **The level the replacement joined at: 6.** The two survivors (Brenna, Delwyn, 8) walked home from day 543 to day 600 (57 days). The hall's line at 2 read `recruits join at level 2.` (`s3-day600-hall2.png`). The player raised it to 3 for 60 gold and 30 iron, and its Next line read `recruits join at level 6: 2 below your best hero, or the hall's level if higher.` (`s3-day600-hall3.png`). So the player bought 20 stone and sold 56 peat for 28 gold to raise it to 4 (`s3-day600-hall4.png`). Durgan and Kord joined at **6** (`s3-day600-recruits.png`), with 10 skill points and 5 perk points each (inferred: read from the unlogged `party` line, with no screenshot or save to back it; the screenshot shows only "Level 6 + to spend").
   - Inferred: without the hall's Next line, a player at hall 2 would have refilled at level 2. The line is what made the 240 gold for halls 3 and 4 (with the stone) look worth it.
3. **Then:** the refilled party (Brenna 8, Delwyn 8, Durgan 6, Kord 6) won a Bandit Gang (threat 5) on day 646. It turned down a threat-7 Bandit Gang at a 45% forecast on day 658, and beat the Hollow Riders (ring 7) on day 664 at a forecast over 95%. Durgan, the level-6 replacement in Steel Plate, fell there (`s3-after-hollow-riders.png`). The section stopped on day 664, 62 hexes out, with Brenna and Delwyn at 9 and Kord at 7.

**Other figures (observed):** post 2 on day 113, and a Steel Longsword bought for Aldric the same day (30 gold; `s3-day113-post-mainhand.png` shows steel on sale at post 2). The workshop reached 1 on day 268. The post stayed at 2: steel at every grade sells from post 2 under T, so post 3 adds only Masterwork iron (the encampment's line), and the player never bought it. Two Steel Plates were bought on day 450 (75 gold each). Lair finds carried three hands: Emberblade (twice), Hawkeye Bow and Wand of Storms. No rune was set; 8 Mind and 3 Lesser Mind were held on day 664. Two parts of the land were threatened (Silver Lode, Copper Pit) and left alone.

**Inferred:**
- At threat 7 the forecast speaks of the win, not of the cost. Both threat-7 wins above 95% killed front-liners: two at the Spring and one at the Riders. A careful player cannot see that risk before the battle. This fits design Q5 (battle strength is the next subject); it is not a defect.
- Ring 7 came 155 days after ring 5. About 80 of those went on the home visit from day 408 to day 488 (rumours, armour), and the rest on ring-5 spawns.

### Defects and other findings

- **D1 (minor, layout; observed).** In the encampment's details panel, a two-line refusal under the details is crossed by the top edge of the buttons. Its first line also sits right against the details. C3 does not change the hall-3 layout: the stage 14 Next line also wrapped to two lines. It shows in ordinary play, with no debug command: `s3-day600-hall3.png` (section 3, day 600).
  - **Steps:** a new game, `facility guild_hall 3` (with an empty stock), Enter Oakvale, click the Guild Hall.
  - **Expected:** the refusal note sits clear of the Next line and of the buttons.
  - **Actual:** its second line (`sells iron and stone at 3 gold a unit.`) is cut by the buttons' top border, and its first line touches the Next line's second (`s1-hall3-crop.png`; also `s1-hall4-crop.png`).
  - **Inferred cause:** `EncampmentScene.drawDetails` fits the details above `MESSAGE_Y − 8`, but the message is centred on `MESSAGE_Y` (446) and wraps to two lines, reaching past the buttons' top (`BUTTON_Y` 474 less half their height). The cause is not C3: the refusal has been two lines since stage 13 (`postSellsNote`, `d213724`), and `MESSAGE_Y` 446 assumes a one-line refusal while the buttons' top is at 456. **Fixed in `2f41ff0`**: the refusal is bottom-aligned above the buttons, the details fit above it, and the frame grew from 720×500 to 524 (`ead138c`, keeping 2x at 1920×1080).
- **Debug console (not a game defect; observed):** `fight <encounter> <threat>` below the encounter's band replies `Fighting ogre_camp at threat 5.` but fights at the band's floor (7). The battle was identical at 6, 5 and 2.
- **No other defect.** Every expected text of section 1 was seen verbatim.

### Evidence and environment

- Screenshots, the play log, the server log, the saves and the driver scripts (git-ignored, not committed) are in `logs/s15-08/`:
  - section 1: `s1-hall3.png`, `s1-hall4.png` (and their `-crop` enlargements), `s1-recruit-offer.png`, `s1-recruit-joined.png`;
  - section 2: `s2-two-parties.png`, `s2-battle-result-t6.png`, `s2-battle-result.png`, `s2-far-out-after.png`, `s2-refilled.png`, `s2-home-refilled.png`;
  - section 3: `s3-day113-post-mainhand.png`, `s3-day268-post-mainhand.png`, `s3-day450-post-mainhand.png`, `s3-day542-after-deaths.png`, `s3-day600-hall2.png`, `s3-day600-hall3.png`, `s3-day600-hall4.png`, `s3-day600-recruits.png`, `s3-hollow-riders.png`, `s3-after-hollow-riders.png`;
  - `play.log`, `server.log` (only `READY`: no page error or console error), `saves/` (section 3 after each battle, `s2-before-fight.json`, `s2-after-fight.json`, `s3-end.json`), `scripts/`.
- About 40 minutes of wall time. No command went quiet for long.
- The server and its Chromium were stopped. Nothing listened on 5185 or 9185 afterwards, and no Chromium of this step's was left (the headless Chromiums running before the step were left alone).
- No simulation was run. No code, test, manual or other doc was changed.

Step 09 outcome: engineer sonnet, reviewer opus; verdict clean; 1 review round (two non-blocking fixes in `game.md`: the seasoned rule's "or the hall's level if higher", and D1's fix `2f41ff0` cited); `7300f5d`; cap tests runlog #795.

Overall review outcome: verdict clean, five non-blocking findings. N1 (`simulator.md`: T listed under "Tried and reverted"), N2 (the design's S15-A6 hash, now the last reference in this log, `122e7d56…a0e1`) and N4 (`tradingPost.test.ts`'s one-value loop) are fixed in the verification fix commit. N3 (two constants at 7, `GENERATION_THREAT` and `FILL_BEFORE_THREAT`) is left as is: they mean different things. N5 is explained in its test comment. QA passed with three minor findings: the post's level 3 Next line said "Adds Masterwork gear" though steel Masterwork sells from level 2 (fixed: "Adds Masterwork iron gear.", derived from `TIER_TWO_LEVEL`); the 1032–1079 px window heights draw the encampment at 1x (a cost of the 524-high frame, accepted); the long hall lines (accepted in step 09).
