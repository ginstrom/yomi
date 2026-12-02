# Log: long campaign, stage 14

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | stage 13 step 07 (20 of 50, 257 days); guard events `f8660f95…6c9ca6` |
| 01 | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | identical before and after the change (20 of 50, 257 days); guard events hash unchanged |
| 02 | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | identical (runlog #663); refactor guard unedited and green in `npm test` |
| 03 G1 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | **new reference** (G1 kept by the user, 2026-12-02): moved (20 of 50, 257 days, as before); refactor guard unedited and green (its 5 campaigns never reach post 3), so not re-recorded; early runs identical (`one` 224, `company` 227, `rl10` 357) |
| 03 W1 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | identical to G1's reference (20 of 50, 257 days); refactor guard unedited and green; no early runs needed |
| 04 W2 | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | identical (20 of 50, 257 days); refactor guard unedited and green; no early runs needed |
| 05 G2 (reverted) | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | identical (runlog #694; `--parties 1` makes `PARTY_HALL` the cap, so G2 is a no-op there); reverted, so the reference stands |
| 05 G3 (reverted) | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` | identical (runlog #695; the early campaigns end before the post sells tier 2 with gold to spare); reverted, so the reference stands |
| 06 T (reverted) | `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` under T | **moved** (19 of 50 against 20, 257 days); T reverted by decision 7, and the check after the revert gives `5fc4a8f3…7533` again, so the reference stands; the refactor guard was never edited |

## Trials

| Trial | Commit | `Kit at 10` mean (fighter, archer, mage) | Workshop end / at 10 | Post end | Threat 9 | Source of 100 | Early (if run) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| stage 13 step 08 | `a2b7631` | 1.20 (1.1, 1.4, 1.1) | 1.6 / — | 3.2 | 0.33 | 0 | `one` 224, `company` 227, `rl10` 357; 263 days, 1.1 dead | — |
| 01 baseline | `6ac2046` | 1.20 (1.1, 1.4, 1.1) | 1.6 / 1.4 | 3.2 | 0.33 | 0 | cited from stage 13 step 08 (hash identical) | — |
| 03 G1 | none (patch `logs/s14-03/g1.patch`, git-ignored) | 1.53 (1.5, 1.6, 1.5) | 1.4 / 1.4 | **2.8** | 0.57 | 0 | `one` 224, `company` 227, `rl10` 357; 263 days, 1.1 dead | **kept** by the user with the post below 3 (2026-12-02); first reverted by the then stop rule |
| 03 G1 + W1 | `dc267f5` | 1.53 (1.5, 1.6, 1.5) | 1.5 / 1.5 | 2.6 (report only) | 0.57 | 1 | not run (hash identical) | kept (approved policy) |
| 04 G1 + W1 + W2 | `e9e267c` | 1.53 (1.5, 1.6, 1.5) | 1.5 / 1.5 | 2.6 (report only) | 0.57 | 1 | not run (hash identical) | kept (approved policy); G2's comparison |
| 05 G2 | none (patch `logs/s14-05/g2.patch`, git-ignored) | 1.50 (1.5, 1.6, 1.4) | 1.2 / 1.1 | 2.4 (report only) | 0.71 | 1 | not run (hash identical) | **reverted** by C11: mean −0.03, short of +0.15 |
| 05 G3 | none (patch `logs/s14-05/g3.patch`, git-ignored) | 1.57 (1.6, 1.6, 1.5) | 1.6 / 1.5 | 2.7 (report only) | 0.55 | 2 | `one` 224, 263 days, 1.1 dead (hash identical, so no `company` or `rl10`) | **reverted** by C11: mean +0.03, short of +0.15 |
| 06 T | none (patch `logs/s14-06/t.patch`, git-ignored) | 1.73 (1.7, 1.8, 1.7) | 1.4 / 1.0 | 2.1 (report only) | 0.53 | 1 | `one` 228, `company` 227, **`rl10` 356**; 262 days, 1.1 dead | **reverted** by decision 7 (`rl10` below 357), though C11's mean (+0.20) and the four early bands were met; the user decides |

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

## Step 03

### G1 (the tier-up pass): measured, reverted by the then stop rule, then kept by the user (post floor report only)

`long` (100, seed 1) `logs/s14-03-g1-long.txt`, 232 s; early `logs/s14-03-g1-{one,company,rl10}.txt`, 467, 181 and 404 s (machine load 4 to 8). The 50-campaign hash moved (`5fc4a8f3…7533`), so the early brief ran.

| Reading | Step 01 | G1 |
| --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean); campaigns | 1.1 / 1.4 / 1.1 (1.20); 37 | 1.5 / 1.6 / 1.5 (**1.53**); 40 |
| Runes worn at 10 | 0.2 / 0.5 / 0.2 | 0.5 / 0.6 / 0.6 |
| Post / workshop / infirmary at the end | 3.2 / 1.6 / 1.4 | **2.8** / 1.4 / 1.1 |
| `Workshop:` | level 2 by day 673 (36), 4 by 1045 (11); at 10: 1.4 (37) | level 2 by day 818 (27), 4 by 1114 (7); at 10: 1.4 (40) |
| `Tier up:` | 35 of 208 members (43 campaigns) | 162 of 199 members (41 campaigns) |
| Threat 9 win rate | 0.327 (142 of 434) | 0.572 (214 of 374) |
| Tier-2 bought; gold on gear; materials bought | 6.8; 598; 66 | 12.1; 503; 62 |
| `Kit at 15`; forge-ready | 2.0 / 2.0 / 2.0 (2); 1 of 2 | 2.0 / 2.0 / 1.8 (8); 1 of 8 |
| Days; walking (home) | 807; 781 (155) | 788; 758.5 (161.6) |
| Source of 100; `At the Source at 20` | 0; absent | 0 (98 fell, **2 out of days**); 5 fought it, 5 ready (lowest 18.0) |
| Early: `one`, `company`, `rl10`; days, dead | cited 224, 227, 357; 263, 1.1 | 224, 227, 357; 263, 1.1 (identical; `rl10` Kit at 10 1.2 / 1.4 / 1.2) |

- **Stop rule:** the post at the end on `long` is 2.8, below C8's "holds at least 3". The gold the tier-up takes before the from-the-stock raises and 7b leaves the post's levels 4 to 6 unbought in more campaigns. G1 is reverted (the tree is at `d06cc7f`'s code); W1 was not started. Not tuned, not accepted.
- Also seen: 2 `long` campaigns out of days (none before; the stop rule names only early runs).
- The patch (code, tests and doc lines) is saved at `logs/s14-03/g1.patch` (git-ignored) for re-application if the orchestrator keeps G1 (for example with W1, or with the floor waived). Its test edits: S14-A1's clauses as tests (`tierUpGear` direct, and through `visitFacilities`), and seven pinned tests whose gold the tier-up now took first, each kept by dressing the party in its tier up first (`tieredUp`) or by more gold, with the reason in a comment; the `--trading-post` route comparison counts 16 campaigns (8 tied at 2).

### W1 (the workshop before the post), on G1

`long` (100, seed 1) `logs/s14-03-w1-long.txt`, 206 s. The 50-campaign hash is identical to G1's (`5fc4a8f3…7533`), so no early runs.

| Reading | Step 01 | G1 | G1 + W1 |
| --- | --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean) | 1.1 / 1.4 / 1.1 (1.20) | 1.5 / 1.6 / 1.5 (1.53) | 1.5 / 1.6 / 1.5 (**1.53**); 40 campaigns |
| Runes worn at 10 | 0.2 / 0.5 / 0.2 | 0.5 / 0.6 / 0.6 | 0.5 / 0.6 / 0.5 |
| `Kit at 10`, forge-ready | none | none (0 of 40) | 1 of 40 (archer 2.0, mage 2.0) |
| Post / workshop / infirmary at the end | 3.2 / 1.6 / 1.4 | 2.8 / 1.4 / 1.1 | 2.6 / 1.5 / 1.2 |
| `Workshop:` | 673 (36), 1045 (11); 1.4 (37) | 818 (27), 1114 (7); 1.4 (40) | level 2 by day 812 (29), 4 by 1034 (12); at 10: 1.5 (40) |
| `Tier up:` | 35 of 208 (43) | 162 of 199 (41) | 162 of 199 members (41 campaigns) |
| Threat 9 win rate | 0.327 | 0.572 | 0.566 (223 of 394) |
| Tier-2 bought; gold on gear; materials bought | 6.8; 598; 66 | 12.1; 503; 62 | 11.0; 464; 62 |
| `Kit at 15`; forge-ready | 2.0 / 2.0 / 2.0 (2); 1 of 2 | 2.0 / 2.0 / 1.8 (8); 1 of 8 | 2.3 / 2.3 / 2.0 (8); 3 of 8 |
| Days; walking (home) | 807; 781 (155) | 788; 758.5 (161.6) | 708; 677.9 (159.3) |
| Source of 100 (out of days); `At the Source at 20` | 0 (0); absent | 0 (2); 5 fought, 5 ready | **1** (0); 3 fought, 3 ready (lowest 18.0) |

- W1 moves the workshop a little (end 1.4 → 1.5, level 4 in 12 campaigns from 7, at day 1034) and the kit not at all, as the prototype said; the post falls to 2.6 (report only, the user's decision). The two G1 campaigns out of days are gone with W1 (0).
- Targets (C8): `Kit at 10` mean 1.53, short of 2.0; the workshop 1.5 at the end and 1.5 at level 10, short of 2 (Q7).

### Step 03 review (information only, no change)

- The `--trading-post` route comparison now runs 16 campaigns each way (480 s timeout): the file's slowest test.
- "buys tier 2 before a dearer tier 1 grade" no longer checks the dearest tier-2 grade (the tier-up buys grade 1 first); the dearest grade is covered by "buys steel at grade 3 from a post that sells tier 2" and "never buys a lower tier, however dear".
- Step 03 outcome: engineer opus, reviewer opus, clean, 1 review round (#680–#682 timeouts that pass alone; 50-check #683 `5fc4a8f3…7533`); the user's decision kept G1 with the post below 3 (post floor report only).

## Step 04

W2 (bought goods for buildings), on G1 + W1. Code `e9e267c`. `long` (100, seed 1) `logs/s14-04-long.txt`, 212 s (C10: 2 to 4 min); 50-campaign hash identical (`5fc4a8f3…7533`), so no early runs.

| Reading | G1 + W1 | G1 + W1 + W2 |
| --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean); campaigns | 1.5 / 1.6 / 1.5 (1.53); 40 | 1.5 / 1.6 / 1.5 (**1.53**); 40 |
| Runes worn at 10 | 0.5 / 0.6 / 0.5 | 0.5 / 0.6 / 0.5 |
| Post / workshop / infirmary at the end | 2.6 / 1.5 / 1.2 | 2.6 / 1.5 / 1.2 |
| `Workshop:` | 812 (29), 1034 (12); at 10: 1.5 (40) | 812 (29), 1034 (12); at 10: 1.5 (40) |
| `Tier up:` | 162 of 199 (41) | 162 of 199 (41) |
| Threat 9 win rate | 0.566 (223 of 394) | 0.566 (223 of 394) |
| Tier-2 bought; gold on gear; materials bought | 11.0; 464; 62 | 11.0; 464; 62 |
| `Kit at 15`; forge-ready | 2.3 / 2.3 / 2.0 (8); 3 of 8 | 2.3 / 2.3 / 2.0 (8); 3 of 8 |
| Days; walking (home) | 708; 677.9 (159.3) | 708; 677.9 (159.3) |
| Source of 100 (out of days); `At the Source at 20` | 1 (0); 3 fought, 3 ready (18.0) | 1 (0); 3 fought, 3 ready (18.0) |

- The summary is **byte-identical** to step 03's W1 run (`diff` empty): W2 changes nothing on `long` at seed 1. The post ends at 2.6, so almost no campaign reaches the Market Hall (post 5) with a contacted Stonehollow while the workshop is at 3; the mithril is never bought, and materials bought stay 62 gold.
- Targets (C8): `Kit at 10` mean 1.53, short of 2.0; the workshop 1.5, short of 2 (Q7). Post below 3 is report only.
- This row is G2's comparison.
- W2 is unreachable on `long` at seed 1 (the output is byte-identical to G1 + W1), so it rests on the tests: `purchasable`, `buyAndRaise`, and a whole home visit (`visitFacilities`, step 7b) at post 5 with Stonehollow contacted raising a level 3 workshop to 4 with bought mithril.
- Step 04 outcome: engineer sonnet, reviewer opus, clean, 1 review round (#688/#689; 50-check #690 `5fc4a8f3…7533`).

## Step 05

### G2 (the hall past the party limit after the tier up): reverted

C5 implemented on G1 + W1 + W2 with five tests (`PARTY_HALL`; `visitGuildHall`'s ceiling; `afterTierUp` once after the tier up, never below `TIER_TWO_LEVEL`; at post 3 the hall to `hallCap` and the guards after the tier up; at the same gold, the tier up at post 3 against the hall to 4 and a guard at post 2). 50-campaign check identical (`5fc4a8f3…7533`, runlog #694), so no early runs. `long` (100, seed 1) `logs/s14-05-g2-long.txt`, 71 s (C10: 2 to 4 min).

| Reading | G1 + W1 + W2 (step 04) | G2 |
| --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean); campaigns | 1.5 / 1.6 / 1.5 (1.53); 40 | 1.5 / 1.6 / 1.4 (**1.50**); 39 |
| Runes worn at 10 | 0.5 / 0.6 / 0.5 | 0.4 / 0.6 / 0.4 |
| Post / workshop / infirmary at the end | 2.6 / 1.5 / 1.2 | 2.4 / 1.2 / 1.0 |
| `Workshop:` | 812 (29), 1034 (12); at 10: 1.5 (40) | level 2 by day 820 (20), 4 by 1048 (5); at 10: 1.1 (39) |
| `Tier up:` | 162 of 199 (41) | 165 of 202 members (41 campaigns) |
| Threat 9 win rate | 0.566 (223 of 394) | 0.709 (212 of 299) |
| Tier-2 bought; gold on gear; materials bought | 11.0; 464; 62 | 9.5; 385; 61 |
| `Kit at 15`; forge-ready | 2.3 / 2.3 / 2.0 (8); 3 of 8 | 2.2 / 2.2 / 2.0 (6); 2 of 6 |
| Days; walking (home) | 708; 677.9 (159.3) | 636; 608.0 (155.8) |
| `Company`: parties wiped, promotions; hall 4+ / 5 at the end | 2.6, 0.0; 43 / 14 | 1.7, 0.1; 40 / 19 |
| Source of 100 (out of days); `At the Source at 20` | 1 (0); 3 fought, 3 ready (18.0) | 1 (0); 2 fought, 2 ready (18.0) |

- **Keep rule (C11):** the mean 1.50 against 1.53, a difference of −0.03, short of +0.15. The Source of 100 holds (1 against 1) and threat 9 rises (0.566 to 0.709), but the mean's condition fails. **Reverted**: the code and tests are gone (`git diff` empty for `scripts/`); the patch is kept at `logs/s14-05/g2.patch` (git-ignored).
- Seen (not analysed): the hall reaches 5 in more campaigns (19 against 14) while the workshop and post end lower (G2's hall raise comes before the from-the-stock workshop, post and infirmary). Campaigns end sooner (636 days against 708), with fewer wipes (1.7 against 2.6).

### G3 (the tier-up errand): reverted

On the kept state after G2 (G2 reverted, so G1 + W1 + W2, step 04's row). C6 implemented with three tests (S14-A3's four cases: true at the gold for every main hand, false at a gold less; false with every main hand at tier 2, counting only those below; false while a held site is threatened, and below `TIER_TWO_LEVEL`). 50-campaign check identical (`5fc4a8f3…7533`, runlog #695), so `company` and `rl10` were not run. `long` (100, seed 1) `logs/s14-05-g3-long.txt`, 88 s; `one` (500, seed 1) `logs/s14-05-g3-one.txt`, 178 s.

| Reading | G1 + W1 + W2 (step 04) | G3 |
| --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean); campaigns | 1.5 / 1.6 / 1.5 (1.53); 40 | 1.6 / 1.6 / 1.5 (**1.57**); 40 |
| Runes worn at 10 | 0.5 / 0.6 / 0.5 | 0.6 / 0.8 / 0.6 |
| `Kit at 10`, forge-ready | 1 of 40 | 1 of 40 (archer 2.0, mage 2.0) |
| Post / workshop / infirmary at the end | 2.6 / 1.5 / 1.2 | 2.7 / 1.6 / 1.2 |
| `Workshop:` | 812 (29), 1034 (12); at 10: 1.5 (40) | level 2 by day 813 (32), 4 by 1127 (14); at 10: 1.5 (40) |
| `Tier up:` | 162 of 199 (41) | 167 of 204 members (42 campaigns) |
| Threat 9 win rate | 0.566 (223 of 394) | 0.547 (244 of 446) |
| Tier-2 bought; gold on gear; materials bought | 11.0; 464; 62 | 13.9; 609; 63 |
| `Kit at 15`; forge-ready | 2.3 / 2.3 / 2.0 (8); 3 of 8 | 2.3 / 2.3 / 2.1 (9); 3 of 9 |
| Days; walking (home) | 708; 677.9 (159.3) | 742; 711.9 (171.6) |
| `Company`: parties wiped, promotions | 2.6, 0.0 | 2.8, 0.0 |
| Source of 100 (out of days); `At the Source at 20` | 1 (0); 3 fought, 3 ready (18.0) | 2 (0); 4 fought, 4 ready (18.0) |
| `one` (500): won; days; dead; out of days | 224; 263; 1.1; 0 | 224; 263; 1.1; 0 (identical) |

- **Keep rule (C11):** the mean 1.57 against 1.53, a difference of +0.03, short of +0.15. `one`'s days hold (263, inside 243 to 297), but the mean's condition fails. **Reverted**: the code and tests are gone (`git diff` empty for `scripts/`); the patch is kept at `logs/s14-05/g3.patch` (git-ignored). As the prototype said (+0.04 on G1 + W1): the walk home adds about 12 home-walking days and buys more tier 2 (13.9 against 11.0), but not by level 10.

### Step 05 result

Neither trial kept; the kept state is step 04's (G1 + W1 + W2), `Kit at 10` mean **1.53** (below 2.0, so step 06 runs T). The 50-campaign reference stays `5fc4a8f3…7533`; the refactor guard was never edited.
- Step 05 outcome: engineer opus, reviewer opus, clean, 1 review round; G2 and G3 both reverted by C11 (records 17db075, 5bd57d7). Lead for a later stage: G2 lifted threat 9 from 0.566 to 0.709 while the kit mean fell (1.53 to 1.50).

## Step 06

### T (tier 2 from the post's level 2): met C11, reverted by decision 7, stopped for the user

On the kept state after step 05 (G1 + W1 + W2, step 04's row; mean 1.53, below 2.0, so T ran). `TIER_TWO_LEVEL` 3 → 2, nothing else (no text or test edits were made, as T was not kept). 50-campaign check under T: **moved** to `122e7d56…a0e1` (19 of 50 against 20, 257 days), so the full T brief ran (`yomi-measure`, label `s14-06-t`, HEAD `8a505c3` + the uncommitted constant). Logs `logs/s14-06-t-{long,one,company,rl10}.txt`. Wall times: `long` 204 s (C10 2 to 4 min), `one` 633 s (about 2.6x 242 s), `company` 527 s (about 2.5x 215 s), `rl10` 378 s (under 541 s); the machine was loaded (the red test run beside it took 380 s), none past 5x.

| Reading | G1 + W1 + W2 (step 04, the kept state) | T |
| --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean); campaigns | 1.5 / 1.6 / 1.5 (1.53); 40 | 1.7 / 1.8 / 1.7 (**1.73**); 43 |
| Runes worn at 10; forge-ready at 10 | 0.5 / 0.6 / 0.5; 1 of 40 | 0.4 / 0.7 / 0.4; 0 of 43 |
| Post / workshop / infirmary at the end | 2.6 / 1.5 / 1.2 | 2.1 / 1.4 / 1.1 |
| `Workshop:` | 812 (29), 1034 (12); at 10: 1.5 (40) | level 2 by day 808 (28), 4 by 869 (9); at 10: 1.0 (43) |
| `Tier up:` | 162 of 199 (41) | 238 of 260 members (54 campaigns) |
| Threat 9 win rate | 0.566 (223 of 394) | 0.53 (238 of 449) |
| Tier-2 bought; gold on gear; materials bought | 11.0; 464; 62 | 17.7; 730; 45 |
| `Kit at 15`; forge-ready | 2.3 / 2.3 / 2.0 (8); 3 of 8 | 2.3 / 2.5 / 2.3 (10); 5 of 10 |
| Days; walking (home) | 708; 677.9 (159.3) | 810; 779.9 (172.7) |
| `Company`: parties wiped; hall 4+ / 5 at the end | 2.6; 43 / 14 | 3.5; 49 / 7 |
| Source of 100 (out of days); `At the Source at 20` | 1 (0); 3 fought, 3 ready (18.0) | 1 (1); 6 fought, 6 ready (18.0) |
| `one` (500): won; days; dead; out of days | 224; 263; 1.1; 0 | 228; 262; 1.1; 0 |
| `company` (500): won; out of days | 227 | 227; 0 |
| `rl10` (500): won; `Kit at 10` | 357 | **356**; 1.4 / 1.5 / 1.4 (360 campaigns), 0 forge-ready |
| `Trade:` contacts, `one` / `company` | 0.38 / — | 0.38 / 0.38 |
| Post / workshop / infirmary at the end, `one` / `company` | 1.3 / — | 1.3, 0.5, 0.3 / 1.2, 0.5, 0.3 |

- **Keep rule (C11):** the mean 1.73 against 1.53, **+0.20** on the printed one-decimal tiers (the rule's "at least 0.2" is met at the printed precision; each tier is rounded, so the unrounded rise lies somewhere about 0.15 to 0.25). `one` 228 (215 to 250), `company` 227 (220 to 260), days 262 (243 to 297) and heroes dead 1.1 (at most 2.0) are in band. **But `rl10` is 356, below its 357 floor** (one campaign under; band 370 to 420, accepted at 357 by the user in stage 13). **Decision 7: T reverted, and the step stops for the user's decision.** `git diff` empty after the revert; the 50-campaign check is back to `5fc4a8f3…7533`. Patch at `logs/s14-06/t.patch` (git-ignored).
- Seen (not analysed): T buys tier 2 earlier and more (17.7 items against 11.0), with the post ending lower (2.1) and the workshop at level 10 lower (1.0 against 1.5); campaigns run longer (810 days) with more wipes (3.5 against 2.6), and threat 9 falls slightly (0.53). Twice as many campaigns reach the Source at 20 ready (6 against 3).
- **For the user:** keep T (accepting `rl10` 356, one campaign under the accepted 357, with the mean at 2.0 still unmet at 1.73), or leave it reverted (the mean stays 1.53). If T is kept, the code's texts and tests follow in this step (the post's level texts, `tradingPost.test.ts`, `encampment.test.ts`, two `simulate.test.ts` cases pinned at level 2, S14-A3b's test), then the browser tests; step 10 notes the manual's three places.

- **The user's decision (2026-12-03):** leave T reverted; tier 2 stays at the post's level 3 (reason in the feature record's decision log: the +0.20 is on the rounding edge, and the workshop at 10, threat 9 and days worsened under T). Step 06 is done at `784b747`; step 07 is skipped (no band was pushed by a kept change).
- Step 06 outcome: engineer opus, reviewer opus, clean, 1 review round; T reverted (record 8a505c3, revert 784b747). Earlier fix commits: 2103e9e (step 01, #657), 9a888f2 (step 02, #665–#668), 0a83d59 (step 03), f3998b3 (step 04); step 01's npm test #656.

## Step 08

The final measures on the kept state (G1, W1, W2; G2, G3 and T reverted), `yomi-measure` label `s14-08`, HEAD `d0f93d5` (docs only since `e9e267c`'s code). Logs `logs/s14-08-*.txt`; per-run seconds in `logs/s14-08-times.txt`. No run failed; no early run had campaigns out of days. The 50-campaign check: `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533`, **identical** to the last reference (47 s).

### The bands (`standard`, 500, seed 1)

| Measure | Band | Figure | In band | Previous | Wall (expected) |
| --- | --- | --- | --- | --- | --- |
| `one` | 215 to 250 | 224 | yes | 224 | 235 s (242) |
| `company` | 220 to 260 | 227 | yes | 227 | 281 s (215; 1.3x) |
| `rl10` | 370 to 420; floor 357 (accepted) | **358** | not in band; at or above the accepted 357 (S14-A10 met) | 357 | 465 s (541) |
| Days (`one`) | 243 to 297 | 263 | yes | 263 | |
| Heroes dead (`one`) | at most 2.0 | 1.1 | yes | 1.1 | |
| GR3 / BC3 / BC4 | at least 470 / 400-470 / 430-490 | 500 / 455 / 454 | yes | same | 8 to 9 s each |
| BC5 | 420 to 490 | 494 | accepted by the user (stage 13) | 494 | 10 s |
| SN5 / SP5 | 410 to 480 | 451 / 475 | yes | same | 11 / 12 s |
| SG7 / SG10 | 0 within 40 / above 2 | 0 / 0 | SG7 yes; SG10 accepted (stage 12) | same | 14 / 18 s |

Cells unchanged, as designed. `rl10` moved +1 (357 to 358; 447 days against 449 at step 03's G1 run; `Kit at 10` 1.2 / 1.4 / 1.2, 361 campaigns, 0 forge-ready); the 50-check hash is identical, so the move comes from W1 and W2 (never run on `rl10` before this step). `company` 263 days, 1.2 dead; `rl10` 1.4 dead; none out of days.

### C8 (`long`, 100, seed 1; `logs/s14-08-long.txt`, 97 s against 2 to 4 min)

| Reading | Stage 13 | Step 01 | Final | Kind |
| --- | --- | --- | --- | --- |
| `Kit at 10` fighter / archer / mage (mean) | 1.1 / 1.4 / 1.1 (1.20) | same | 1.5 / 1.6 / 1.5 (**1.53**), 40 campaigns | target at least 2.0: **missed** |
| Workshop at the end; at level 10 | 1.6; — | 1.6; 1.4 | 1.5; 1.5 | target at least 2 at either: **missed** |
| Post at the end | 3.2 | 3.2 | 2.6 | report only (below 3, per the user's decision 2026-12-02) |
| Runes worn at 10 | 0.2 / 0.5 / 0.2 | same | 0.5 / 0.6 / 0.5 | report |
| Threat 9 win rate | 0.33 | 0.327 | 0.566 (223 of 394) | report (up) |
| Tier-2 bought; gold on gear; materials bought | 6.8; 598; 66 | same | 11.0; 464; 62 | report |
| `Kit at 15`; forge-ready | 2 campaigns; 1 of 2 | same | 2.3 / 2.3 / 2.0 (8); 3 of 8 | report |
| Days; walking (home) | 807; 781 (155) | same | 708; 677.9 (159.3) | report |
| Source of 100; `At the Source at 20` ready | 0; 0 | 0; absent | 1; 3 fought, 3 ready | report-only |

C1's lines, verbatim:

```
Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: 162 of 199 members (41 campaigns)
Workshop: level 2 by day 812 (29 campaigns), level 4 by day 1034 (12 campaigns); at level 10: 1.5 (40 campaigns)
```

Two misses, reported as missed (not tuned): the `Kit at 10` mean 1.53 (target 2.0; G2 and G3 did not clear C11, and T, at 1.73, was left reverted by the user), and the workshop at 1.5 at the end and at level 10 (target 2).

### The long Source (report-only)

| Run | Beat the Source | `At the Source at 20` | Days | Wall (expected) |
| --- | --- | --- | --- | --- |
| `long` 100, seed 1 | 1 of 100 | 3 fought, 3 ready (18.0) | 708 | 97 s |
| `long` 500, seed 1 | 6 of 500 | 18 fought, 18 ready (18.1) | 820 | 1706 s (390 to 600; about 2.8 to 4.4x, loaded machine) |
| `long` 500, seed 2 | 2 of 500 (2 out of days) | 15 fought, 15 ready (18.0) | 734 | 1210 s (about 2.0 to 3.1x) |

Stage 13: 1 (seed 1) and 3 (seed 2); ready 5 and 6.

### The waiting check

`Waiting check: income 1.8 a day campaigning, 0.9 waiting at home: waiting earns less` (`logs/s14-08-waiting.txt`, 601 s, no C10 time for `--waiting` (it also plays the waiting twin), about 2.5 to 5x `long`'s 2 to 4 min on the loaded machine; stage 13: 1.9 against 0.9).

### Notes

- No stop rule fired. The `bands.md` "Now" is updated; the history line for `docs/reference/game.md` "Scaling" is step 10's: stage 14 final figures above (`Kit at 10` 1.20 to 1.53, threat 9 0.33 to 0.57, Source of 100 0 to 1, 500 from 1 and 3 to 6 and 2, ready 5 and 6 to 18 and 15, days 807 to 708).
