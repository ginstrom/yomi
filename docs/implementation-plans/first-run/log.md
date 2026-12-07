# first-run log

## Step 01: scouting domain

- 50-campaign check (`--campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source`): before (b906bb6d, docs-only past 701eb92c) runlog #1391 `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`; after runlog #1400, identical.
- Outcome: step 01 done; engineer opus, reviewer opus; review clean, round 1 (non-blocking fixes applied); runs #1400 (50-check identical), #1401 (guard 295 passed, unrecorded), #1407 (review), #1409 (fix tests).

## Step 02: Wait rests, measured

Before at 8b17b923 (clean), after at c78e2b42 (the rule), `yomi-measure`, seed 1, 500 campaigns each:

| Figure | Before | After | Band |
| --- | --- | --- | --- |
| `one` | 234 | 234 | 215–250 |
| `company` | 234 | 234 | 220–260 |
| `rl10` | 382 | 382 | 370–420 |
| Heroes dead (`one`) | 1.0 | 1.0 | ≤ 2.0 |
| Days (`one`) | 262 | 262 | 243–297 |
| 50-campaign check | `459aaf71…a913` | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` (identical) | — |

Logs `logs/first-run-02-{before,after}-{one,company,rl10,guard50}`. The `one`, `company` and `rl10` `.jsonl` are byte-identical before and after (SHA-256 `e0de715d…`, `377b167f…`, `9bfa0962…`): in these early campaigns no party takes a wait day (the simulator's only wait is a guard's, `decideGuard`, and none waits; no `wait` in the logs). The refactor guard stayed green unrecorded (runlog #1419). Step 08 compares with the hash above. The long campaign (`long`, 100 from seed 1, measured by the reviewer) is byte-identical too:

| Figure (`long`) | Before (8b17b923) | After (a99814b9) |
| --- | --- | --- |
| Beat the Source | 70 of 100 | 70 of 100 |
| Days a campaign | 1367 | 1367 |
| Heroes dead a campaign | 6.3 | 6.3 |
| `Kit at 10` mean | 1.96 | 1.96 |
| Fought the Source at 20 | 75 | 75 |

Log `logs/fr02-after-long.txt`.
- Outcome: step 02 done; engineer opus, reviewer opus; review clean, round 1; runs #1419 (guard 295 passed, unrecorded), #1421, #1422 (`npm test` 3337 passed).
- Outcome: step 03 done; engineer sonnet-tier brief, reviewer opus; review clean after 2 rounds; runs #1434 (`npm test` 3340 passed), #1435 (debug e2e), #1429 and #1433 (world e2e 72/72). Decision: Wait's message omits the hp part when nothing healed (orchestrator-directed; design §6.4 gives both forms).
- Outcome: step 04 done; engineer sonnet-tier brief, reviewer sonnet; review clean, round 1 (tests tightened after it); runs #1436 (`npm test` 3351 passed), #1437 (review), #1438 (tsc), #1439 (moveReach tests, 13 passed).
- Outcome: step 05 done; engineer opus, reviewer opus; review clean, round 1; runs #1444–#1451 (#1446 `npm test` 26 load timeouts, passed alone in #1448; #1445 and #1449 battle e2e). Follow-up: spell outlines also clear when the scene pauses.
- Outcome: step 06 done; engineer sonnet-tier brief, reviewer opus; review clean, round 1 (walk helper asserts the skipped tip, stale probe re-read, `world_level` copy reworded); runs #1455–#1459 (#1457 `npm test` 3370 passed; #1455, #1458 story e2e; #1456 battle e2e), then #1460 tsc, #1461 story unit tests 66 passed, #1462 story e2e 10 passed.
- Outcome: step 07 done; engineer sonnet-tier brief, reviewer sonnet; review clean, round 1; runs #1463–#1471 (#1463 narration render; #1464, #1468, #1469 `npm test` 3371 passed; #1466, #1470 story e2e 10 passed; #1467, #1471 audio e2e 5 passed); asset check passed. Audio not yet auditioned by ear: left for the user.

## Step 08: pacing line

`npm run simulate -- --battles 500 --encounter goblin_raid --threat 1 --party-level 1 --seed 1` (runlog #1472, log `logs/first-run-08.jsonl`; design §3 baseline in brackets):

`Pacing: rounds 2.55; rounds with no damage dealt 12.0%; first foe down in round 1.96; first landed hit by hero: Aldric 2.39 (never in 153 of 500), Brenna 1.42 (never in 22 of 500), Delwyn 1.57 (never in 133 of 500)`

Rounds (2.55), quiet rounds (12.0%) and first foe down (1.96) equal the baseline. Delwyn's never-landed is 133 against the design's 132: the design's 132 was a hand count whose method is unknown, and 133 follows the documented definition (a hit that dealt damage). The per-hero means in C7's example (1.40, 1.62, 2.10) were illustrative. 50-campaign check (runlog #1473): `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`, identical to step 02's; the campaign `.txt` carries no `Pacing` line.
- Outcome: step 08 done; engineer sonnet-tier brief, reviewer sonnet; review clean, round 1 (two exclusion tests added); runs #1472 (500-battle pacing), #1473 (50-check identical), #1474 (`npm test` 3375 passed), #1475 (review).
- Outcome: step 09 done; engineer sonnet-tier brief, reviewer opus; review clean after round 3 (commits f2429c6d, 33fdc783, 454d1aad: per-test timeout, `fightBattle({ skipTips })`, board size from `battle_start`, state waits); runs #1503 (`npm test` 3377 passed), #1505 (story.test.ts), #1506 (battle.test.ts), #1507 ("first run" alone), #1484 (whole browser suite under load: 10 timeouts, each file passing alone).

## Step 10: manual and final pass

50-campaign check (`--campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source`, runlog #1511): `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`, identical to step 02's. Refactor guard green unrecorded inside `npm test` (runlog #1512, 3377 passed). Sibling PR #41 (#34, #36) is merged into `first-run` (e82bda63) but not yet into main; the manual follows `first-run`, and step 06's `world_level` tip already matches the #34 behaviour (portrait marked "+" opens Skills).
- Outcome: step 10 done; runs #1510 (screenshots, 13 passed), #1511 (50-check identical), #1512 (`npm test` 3377 passed).
- Outcome: step 10 done; engineer sonnet, reviewer opus; review clean after round 3 (commits c5e4ffa0, d6088604, 51012552, a60d4a54). The review found a real defect: the footer message overflowed the canvas (the Scout message ran off both edges); fixed by wrapping it symmetric about the buttons' centre, with e2e bounds checks at 1280 and 840x560. 50-campaign hash identical to step 02's (#1511); runs #1524 (world e2e 73 passed), #1525 (screenshots 13 passed), #1526 (`npm test` 3377 passed).
