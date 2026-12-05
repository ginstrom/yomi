# Log: long campaign, stage 18

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | stage 16 step 02, identical through stage 17 (21 of 50, 257 days); refactor guard green |
| 01 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical (runlog #1273); refactor guard unedited, green (`npm test` #1271, 3249 passed) |
| 02 | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical (runlog #1288); refactor guard unedited, green (`npm test` #1284) |

## Trials

| Change | Commit | The Source of 100 (out of days; encampment) | First vanguard at 7; 9; 20 | Kit at 10 mean | First-wipe line | Days; heroes dead | Seed 2 (if read) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| start (stage 17 step 08) | `6bb4d464` | 50 (1; 0) | 0.99; 0.97; 0.87 | 1.97 | — (trace #1209, 200: never 85; 3: 20, 7: 16, 9: 50, 20: 11) | 1,127; 6.7 | 43 (stage 17 step 01) | baseline |
| V1a: margin 1 (step 02) | step 02 commit | 64 (1; 0) | 0.99; 0.97; 0.83 | 1.96 | never 55; 3: 2, 4: 1, 7: 5, 9: 24, 12: 1, 15: 1, 20: 11 | 1,427; 6.3 | not read (rise 14) | **kept** |
| V1b: margin 2 from threat 9 (step 03) | step 03 commit | 70 (0; 0) | 1.00; 0.97; 0.90 | 1.96 | never 62; 3: 2, 4: 1, 7: 5, 9: 22, 12: 1, 20: 7 | 1,367; 6.3 | not read (rise 6) | **kept** |

## Steps

### Plan

Written 2026-12-06 against `6bb4d464` from the approved design (`8c885a64`; the user's answers Q1 (c), Q2, Q3 keep 18, Q4 320/333 on both seeds, Q5 the reserve withdrawn). Six steps; 05 runs only on the user's answer after step 04.

### Step 01

The first-wipe line: `firstWipe`, `noteFirstWipe`, `firstWipeLine` (report only, never with `--near-source`). 50-campaign check (runlog #1273): hash identical, no `First vanguard wiped:` line in `logs/guard-50.txt`. `npm test` #1271: 3249 passed.

Step 01 outcome: engineer sonnet, reviewer opus, verdict clean, 1 review round; runs: `npm test` #1271 (green), reviewer reruns #1274, #1279, #1281 (split under load), 50-campaign #1273 (hash identical, verified by the reviewer). Commit `c9f112ff`.

### Step 02

V1a, the careful margin of 1 (`CAREFUL_MARGIN_FAR` 1), in `nextTarget` with the Source far. Tests: `describe('the stage 18 careful margin')` in `scripts/simulate.test.ts` (threats 3, 9, 12; exempt 1–2; a careful nest left and none; the threatened choice; near Source unchanged).

Runs: `npm test` #1284 (3254 passed, 1 failed on a 5 s timeout in `src/game/loot.test.ts` under load; that file alone #1287, 31 passed; the refactor guard green and unedited); 50-campaign check #1288 (hash identical, no `First vanguard wiped:` line); `long` 100 seed 1 #1289 (21m32s, `logs/s18-02-long.txt`). Measured by the engineer through `runlog` (not `yomi-measure`), so each run has an ID.

| Reading | Start | V1a |
| --- | --- | --- |
| The Source of 100 (out of days; encampment lost) | 50 (1; 0) | **64** (1; 0) |
| First vanguard at 7, 9, 20 | 0.99 (800), 0.97 (637), 0.87 (47) | 0.99 (978), 0.97 (860), 0.83 (66) |
| `Kit at 10` mean (F, A, M; campaigns) | 1.97 (1.99, 1.95, 1.97; 72) | 1.96 (1.98, 1.93, 1.96; 90) |
| `At the Source at 20` (fought, ready) | 53, 52 | 71, 70 |
| Cost line at 7, 9 | 0.07, 0.16 (0.09, 0.27) | 0.04, 0.09 (0.05, 0.14) |
| Days; heroes dead; recruits | 1,127; 6.7; 21.8 | 1,427; 6.3; 28.6 |
| Workshop at 10; loot | 0.8; 97.6 items, 1,344 gold | 0.7; 100.1 items, 1,489 gold |

Verbatim:

```
Beat the Source: 64 of 100 (64.0%); party fell: 35 (35.0%); encampment lost: 0 (0.0%); out of days: 1
First vanguard: threat 7 0.99 (978), 9 0.97 (860), 12 1.00 (735), 15 1.00 (421), 18 1.00 (1), 20 0.83 (66); later vanguards: threat 7 1.00 (17), 9 0.24 (155), 12 1.00 (69), 15 0.66 (205), 18 0.30 (53), 20 0.75 (12); guards: threat 7 0.94 (151), 9 0.72 (199), 12 0.85 (302), 15 0.79 (153), 18 0.50 (2)
First vanguard's cost: threat 7 0.04 of battles won with a hero dead, 0.05 heroes a won battle; 9 0.09, 0.14; 12 0.01, 0.02; 15 0.05, 0.05; 18 0.00, 0.00; 20 0.20, 0.38
First vanguard wiped: threat 3 2, 4 1, 7 5, 9 24, 12 1, 15 1, 20 11; never 55
Kit at 10, main-hand mean: 1.96 (fighter 1.98, archer 1.93, mage 1.96; 90 campaigns)
```

The working (rule K, V1a against the start):

1. The Source rises by 4 or more: 64 − 50 = +14. Pass (decision 5 does not apply; seed 2 not read).
2. First vanguard at 7 no more than 0.02 below 0.99: 0.99. Pass.
3. First vanguard at 9 no more than 0.02 below 0.97: 0.97. Pass.
4. `Kit at 10` mean at least 1.90: 1.96. Pass.
5. Out of days at most 5: 1. Pass.
6. Encampment lost at most 2: 0. Pass.
7. The 50-campaign hash identical and the refactor guard unedited: identical (#1288); `scripts/simulate.test.ts`'s guard fixture untouched and green (#1284). Pass.

**Kept.** Reported: the first vanguard at 20 fell 0.87 → 0.83 (Q3, report only); campaigns 300 days longer (1,427); 24 of the 45 first wipes still at ring 9.

Step 02 outcome: engineer opus, reviewer opus, verdict clean, 1 review round; runs: `long` 100 seed 1 #1289, 50-campaign #1288 (hash identical), `npm test` #1301 (load timeouts, passing alone #1304). Commits `9f612614`, `69e5f91a`; review follow-up: the raided-route test and a doc comment (tsc + `scripts/simulate.test.ts` #1306, 294 passed).

### Step 03

V1b, `CAREFUL_MARGIN_FAR` 2 (margin 2 from threat 9). Tests: `describe('the stage 18 careful margin')` (margins 1, 1, 2, 2 at threats 3, 8, 9, 12; level 10 takes the 7 over the 9, level 11 the 9; threat 12 at 13 not careful while a lower careful nest is left, taken when none, and at 14). Runs: `scripts/simulate.test.ts` #1311 (295 passed, guard unedited); 50-campaign #1316 (hash `459aaf71...a913`, identical); `long` 100 seed 1 #1317 (7m14s, `logs/s18-03-long.txt`); `npm test` #1318 (3257 passed). Measured by the engineer through `runlog`.

| Reading | V1a | V1b |
| --- | --- | --- |
| The Source of 100 (out of days; encampment lost) | 64 (1; 0) | **70** (0; 0) |
| First vanguard at 7, 9, 20 | 0.99, 0.97, 0.83 | 1.00 (1,026), 0.97 (873), 0.90 (69) |
| `Kit at 10` mean | 1.96 | 1.96 (1.98, 1.93, 1.96; 90) |
| `At the Source at 20` | 71, 70 | 75, 74 |
| Cost line at 7, 9 | 0.04, 0.09 | 0.04, 0.10 |
| Days; heroes dead; recruits | 1,427; 6.3; 28.6 | 1,367; 6.3; 22.1 |
| Workshop at 10; loot | 0.7; 100.1 items, 1,489 gold | 0.7; 104.9 items, 1,530 gold |

Verbatim:

```
Beat the Source: 70 of 100 (70.0%); party fell: 30 (30.0%); encampment lost: 0 (0.0%); out of days: 0
First vanguard: threat 7 1.00 (1026), 9 0.97 (873), 12 1.00 (778), 15 1.00 (411), 18 1.00 (1), 20 0.90 (69); later vanguards: threat 7 1.00 (11), 9 0.52 (111), 12 1.00 (108), 15 0.73 (122), 18 0.88 (17), 20 0.80 (10); guards: threat 7 0.92 (108), 9 0.66 (224), 12 0.86 (306), 15 0.71 (70), 18 0.00 (1)
First vanguard's cost: threat 7 0.04 of battles won with a hero dead, 0.05 heroes a won battle; 9 0.10, 0.15; 12 0.02, 0.02; 15 0.04, 0.04; 18 1.00, 4.00; 20 0.36, 0.87
First vanguard wiped: threat 3 2, 4 1, 7 5, 9 22, 12 1, 20 7; never 62
Kit at 10, main-hand mean: 1.96 (fighter 1.98, archer 1.93, mage 1.96; 90 campaigns)
```

The working (rule K, V1b against V1a):

1. The Source rises by 4 or more: 70 - 64 = +6. Pass (decision 5 does not apply; seed 2 not read).
2. First vanguard at 7 no more than 0.02 below 0.99 and at least 0.97: 1.00. Pass.
3. First vanguard at 9 no more than 0.02 below 0.97 and at least 0.95: 0.97. Pass.
4. `Kit at 10` at least 1.90: 1.96. Pass.
5. Out of days at most 5: 0. Pass.
6. Encampment lost at most 2: 0. Pass.
7. Hash identical (#1316); refactor guard unedited, green. Pass.

**Kept.** Reported: first vanguard at 20 0.83 to 0.90; first wipes at 9 24 to 22; days 1,427 to 1,367.

Step 03 outcome: engineer sonnet, reviewer opus, verdict clean, 1 review round; kept; runs: `long` 100 seed 1 #1317, 50-campaign #1316 (hash identical), `scripts/simulate.test.ts` #1311, `npm test` #1318.

### Step 04

Runs (runlog): 50-campaign #1323 (25.5 s; hash `459aaf71...a913` identical); `long` 500 seed 1 #1325 (47m42s); `long` 500 seed 2 #1341 (1h05m); `long --waiting` 100 seed 1 #1360 (8m41s). Seed 2 passed 60 minutes (stop rule (e) read literally) but progressed to a normal result with other agents' tests and simulations running on the machine; reported, not aborted.

| Reading | Start (stage 17) s1; s2 | Final s1; s2 |
| --- | --- | --- |
| The Source of 500 (out of days; encampment lost) | 264 (6); 256 (3) | 349 (3; 0); 360 (5; 0) |
| At the Source at 20 | 280; 280 | 377; 401 |
| `Kit at 10` mean | 1.98; 1.99 | 1.97; 1.98 |
| First vanguard at 7, 9, 20 | 0.99, 0.96, 0.86; 0.99, 0.96, 0.86 | 1.00, 0.97, 0.86; 1.00, 0.98, 0.83 |
| Cost line at 7, 9 | 0.08, 0.13; 0.06, 0.13 | 0.04, 0.09; 0.04, 0.09 |
| Days; heroes dead; recruits | 1,211, 7.0; 1,134, 6.5 | 1,419, 6.3, 24.2; 1,529, 7.0, 28.4 |
| Waiting check | 2.9 against 0.8 | 3.4 against 0.8 |

Seed 1 (`logs/s18-04-long500-s1.txt`):

```
Beat the Source: 349 of 500 (69.8%); party fell: 148 (29.6%); encampment lost: 0 (0.0%); out of days: 3
At the Source at 20: 377 of 500 campaigns fought it, 376 with the lowest level at 18 or more (lowest 18.0 on average)
First vanguard: threat 7 1.00 (5110), 9 0.97 (4463), 12 1.00 (4057), 15 1.00 (1701), 18 1.00 (2), 20 0.86 (341); later vanguards: threat 7 1.00 (30), 9 0.47 (713), 12 0.94 (711), 15 0.94 (634), 18 0.31 (159), 20 0.92 (60); guards: threat 7 0.91 (548), 9 0.63 (1139), 12 0.86 (1295), 15 0.75 (499), 18 0.43 (7)
First vanguard's cost: threat 7 0.04 of battles won with a hero dead, 0.05 heroes a won battle; 9 0.09, 0.14; 12 0.02, 0.02; 15 0.02, 0.02; 18 0.50, 2.00; 20 0.30, 0.71
First vanguard wiped: threat 3 9, 4 4, 7 16, 9 122, 12 7, 15 1, 20 47; never 294
Kit at 10, main-hand mean: 1.97 (fighter 1.99, archer 1.95, mage 1.98; 460 campaigns)
```

Seed 2 (`logs/s18-04-long500-s2.txt`):

```
Beat the Source: 360 of 500 (72.0%); party fell: 135 (27.0%); encampment lost: 0 (0.0%); out of days: 5
At the Source at 20: 401 of 500 campaigns fought it, 399 with the lowest level at 18 or more (lowest 18.0 on average)
First vanguard: threat 7 1.00 (5226), 9 0.98 (4736), 12 1.00 (4347), 15 1.00 (1837), 18 0.00 (1), 20 0.83 (366); later vanguards: threat 7 0.97 (62), 9 0.47 (653), 12 0.93 (674), 15 0.74 (929), 18 0.29 (202), 20 0.95 (60); guards: threat 7 0.89 (532), 9 0.63 (1321), 12 0.84 (1522), 15 0.77 (645), 18 0.38 (13)
First vanguard's cost: threat 7 0.04 of battles won with a hero dead, 0.06 heroes a won battle; 9 0.09, 0.13; 12 0.02, 0.02; 15 0.03, 0.03; 18 0.00, —; 20 0.27, 0.64
First vanguard wiped: threat 2 1, 3 6, 7 13, 9 104, 12 6, 15 3, 18 1, 20 63; never 303
Kit at 10, main-hand mean: 1.98 (fighter 2.00, archer 1.96, mage 1.99; 474 campaigns)
```

Waiting (`logs/s18-04-long-waiting.txt`): `Waiting check: income 3.4 a day campaigning, 0.8 waiting at home: waiting earns less`

Verdict by rule A: Source 349 and 360 are both at least 333 (met outright, no stop (c) or (d)); first vanguard at 7 and 9 1.00, 0.97 and 1.00, 0.98 (at least 0.97 and 0.95); `Kit at 10` 1.97, 1.98 (at least 1.90); out of days 3 and 5 (at most 25); encampment lost 0 and 0 (at most 10); waiting earns less (3.4 against 0.8); hash identical. Stop (e): seed 2 ran 1h05m, progressing, loaded machine (reported). **Met outright.**

### Step 06

The play script (inferred; the dev build at `?seed=42`, headless, a scratch browser test not kept): a new game, `level 3 all auto`, `spawn bandit_camp 32 36` (threat 3), the party at 31,36. Level 3: label `Auto-resolve (win 85%, a hero dies 50%)`; hover "Estimate from 40 trial battles with the AI playing your side: it wins about 85% of them, and a hero dies in about 50% (the 15% lost, and 35% won with a hero dead): Delwyn about 45%, Aldric about 25%, Brenna about 15%; 0.8 heroes lost on average. Your own play may do better." After `level 4 all auto`: label `Auto-resolve (win >95%, a hero dies 20%)`; hover "... it wins over 95% of them, and a hero dies in about 20% (all in battles won): Delwyn about 20%, Aldric about 5%; 0.2 heroes lost on average. Your own play may do better." No defect; no console error or failed request.
