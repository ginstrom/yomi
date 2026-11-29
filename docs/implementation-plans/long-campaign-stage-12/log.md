# Log: long campaign, stage 12 (the retune)

Append-only history for [the plan](index.md) and [the feature record](../../features/long-campaign-stage-12.md): baselines and measurements, cells, tuning trials, run histories, timings, review summaries, and anything else the plan accumulates as steps finish. The orchestrator does not read this file on resume.

## Step 01: the stage's baseline

2026-11-28, code `05b74fe` (docs-only over `8a5f451`; `bands.md` edited, uncommitted at measure time). Seed 1, label `s12-01`, logs `logs/s12-01-*` (gitignored), wall times in `logs/s12-01-times.txt`. Run in the foreground one at a time (one session was lost to a machine restart mid-run; `long-one` and everything after it were rerun from scratch). The machine was loaded by other work (load 13 to 26 during `rl10`: a podman VM, Playwright runs and a game), so `one`, `company` and `rl10` wall times are inflated (stage 11: 141, 152, 361 s). `git log 3ee8acd..HEAD -- src scripts` is empty.

**Finding: stage 11's step-14 long and ring figures were taken before its verification commits.** `git log 2c1ec54..HEAD -- src scripts` holds the verification tuning (`3883acf`, the Lich's Court; `6cda296`, the Barrow Wights; the cult trials not kept), so the `long` run and some cells differ from step 14's record. The early figures and the hash are unchanged.

**50-campaign check:** `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`, **identical**; 26 of 50, 325 days, 18.9 battles (16 s).

### Early figures (`--near-source`, 500)

| Measure | Source wins | Days | Battles | Heroes dead | Stage 11 | Band | Wall | Log |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| one | **287** | 331 | 18.8 | 1.2 | 287, 331, 18.8, 1.2 (same) | 215-250 (37 over) | 204 s | `s12-01-one.txt` |
| company | **288** | 334 | 18.9 | 1.2 | 288 (same) | 220-260 (28 over) | 389 s | `s12-01-company.txt` |
| rl10 | **371** | 541 | 35.0 | 1.6 | 371, 541, 35.0 (same) | 370-420 (1 inside) | 2963 s (loaded) | `s12-01-rl10.txt` |

### The long campaign (100, `--log none`, ready level 18)

| Figure | `long` | `long-one` (`--parties 1`) | `long --waiting` | Stage 11 step 14 `long` |
| --- | --- | --- | --- | --- |
| Source; fell; encampment lost; out of days | **0**; 100; 0; 0 | **3**; 97; 0; 0 | 0; 100; 0; 0 (= `long`) | 0; 100; 0; 0 |
| Days; battles | 728; 26.5 | 706; 28.2 | 728; 26.5 | 739; 26.8 |
| Heroes dead (battles won); recruits | 3.2; 16.8 | 3.4; 4.9 | 3.2; 16.8 | 3.2; 17.3 |
| Walking (home) | **666.9** (143.7) | **616.5** (171.0) | 666.9 (143.7) | 676.7 (144.3) |
| Wipes a campaign (parties / vanguard) | 3.6 / 3.6 | 1.0 | | 3.7 |
| Final levels (lowest, highest) | 4.8, 6.4 | 6.7, 10.1 | | 4.9, 6.4 |
| Battles to level 5 / 10 / 15 / 20 | 6.8 / 26.8 / 49.3 / - | 6.8 / 27.6 / 56.4 / - | | 6.8 / 26.8 / 47.3 / - |
| Campaigns reaching 5 / 10 / 15 / 20 | 84 / 38 / 4 / 0 | 84 / 38 / 13 / 0 | | 84 / 38 / 3 / 0 |
| Gold by source (sites, market, routes, sales) | 581, 121, 61, 614 | 563, 137, 158, 620 | | 589, 128, 68, 634 |
| Gold on gear; forging and tempering | 277; 72 | 239; 141 | | 304; 82 |
| Post, workshop, infirmary | 2.1, 1.5, 1.5 | 2.3, 1.5, 1.4 | | 2.1, 1.5, 1.5 |
| Trade (partners; opened, raided, abandoned) | 0.86; 0.24, 0.05, 0.05 | 1.07; 0.31, 0.03, 0.02 | | 0.89; 0.26, 0.09, 0.08 |
| Guard battles; promotions | 0.1; 0.0 | 0.0; 0.0 | | 0.0; 0.0 |
| Capstones | 2 of 100 | 27 of 100 | | 2 of 100 |
| Waiting check | | | income 1.7 a day campaigning, 0.9 waiting: **waiting earns less** | |
| Wall | 246 s | 194 s | 229 s | 76 s |

Win rate by threat, `long`: 1 1.000 (200), 2 0.992 (359), 3 0.947 (247), 4 0.997 (352), 5 0.998 (441), 7 0.838 (610), 9 **0.447** (403), 12 0.571 (42); rings 15 and up not fought. `long-one`: 7 0.948 (575), 9 0.886 (334), 12 0.995 (190), 15 0.971 (105), 18 0/2, 20 3 of 9.

Kit lines against `expectedKit`, `long` (C5's reading, a tier within): at 5 (84): every role tier 1.0, 0.0 runes (expected 2, 1-2): **lags**; forge-ready 0 of 84. At 10 (38): tier 1.0, 0.0 runes (expected 3, 2-3): **lags**; 0 of 38. At 15 (4): tier 1.0, 0.0 runes (expected 4, 3-4): **lags**; 0 of 4. `long-one`: at 5 and 10 the same; at 15 (13): fighter tier 2.3 / 0.4 runes, archer 1.5 / 1.3, mage 1.7 / 1.1 (forge-ready 6 of 13: 3.0, 2.0, 1.9), expected 4, 3-4: **lags**.

Reading, not acted on: C6's walking target is **unmet** (`long` walks 666.9 days, more than `long-one`'s 616.5); `long-one` reaches the Source (3 of 100, 3 campaigns end with a vanguard at levels 18.0 to 21.3) and `long` does not; the waiting check holds.

### C1 sweep (500 each, `--player-kit expected`, a party of the threat's level)

Reading against 300-475 (in / above / below), 500 marked.

| Threat | Cells (wins) | Outside 300-475 |
| --- | --- | --- |
| 7 | wp7 319, wr7 463, oc7 405, bc7k **225**, sn7k **500**, sp7k **500** | bc7k below; sn7k, sp7k at 500 |
| 9 | wp9 358, wr9 326, oc9 **500**, wy9 312, sn9k **500**, sp9k **500**, bco9k 499 | oc9, sn9k, sp9k at 500; bco9k above |
| 12 | wy12 399, bw12 473, bl12 445, hg12 495, bco12k **254** | hg12 above; bco12k below |
| 15 | hg15 400, go15 366, cu15 381, yd15 491, fh15k 477 | yd15, fh15k above |
| 18 | cu18 **500**, yd18 396, lc18 439, ew18 482, fh18k **500** | cu18, fh18k at 500; ew18 above |
| 20 | sgk20 445 | none |

Seven cells at 500 (sn7k, sp7k, oc9, sn9k, sp9k, cu18, fh18k); further above: bco9k, hg12, yd15, fh15k, ew18; below: bc7k, bco12k. The new cells' first figures: wp7 319, oc9 500, bw12 473, bl12 445, go15 366, cu15 381, lc18 439, bc7k 225, sn7k 500, sn9k 500, sp7k 500, sp9k 500.

**Band ends** (not in C1): wp6 418, oc10 308, bw11 425, bw14 341, bl11 425, bl14 304, go14 468, go17 438, cu14 389, lc17 **484** (above), lc20 309, ew20 408.

**Standard cells:** gr3 500, bc3 455, bc4 454, bc5 494, sn5 451, sp5 475, sg7 0, sg10 1; report only tl5 0. All equal "Now".

Cells that differ from stage 11's step-14 record (the verification commits above): bw11 425 (485), bw12 473 (477), bw14 341 (327), cu14 389 (345), cu15 381 (429), lc17 484 (497), lc18 439 (464), lc20 309 (332), cu18 500 (471, as the stage 11 decision log's 500).

### Gate

`npm test`: runlog run for this step, 3056 passed, **1 failed, not this step's**: `scripts/records.test.ts` "gives each unfinished record a small State section and a Decision log": `docs/features/long-campaign-stage-11.md: 8441 bytes (limit 8000)`. It fails the same without this step's edit (the file is not touched here). `scripts/claudeMd.test.ts` (the skill-file caps) passes with `bands.md` at 7,958 bytes.

## Step 01 outcome

Step 01 (the stage's baseline): engineer sonnet, reviewer sonnet, verdict clean, 1 review round, no findings. Commits `e0fa3d8`, `00e4c57`. Gate: `npm test` runlog #273 at `fe32ba4`.

## Step 02: the yardstick and the Source-level record

2026-11-28, code `9b29cc0`. No play moved.

- **50-campaign check:** `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`, **identical**.
- **`long` (100, seed 1):** byte-identical to step 01's `long` (`logs/s12-02-long.txt` against `s12-01-long.txt`). No C3 line: 0 of 100 campaigns fought the far Source, so M = 0 and K and the mean are not printed.
- **`long-one` (100, `--parties 1`):** identical to step 01 but for the new line. `At the Source at 20: 9 of 100 campaigns fought it, 9 with the lowest level at 18 or more (lowest 18.0 on average)`: M 9, K 9, mean 18.0.
- **Yardstick (S12-R1):** every kind is on `'expected'`. The new exceptions are armored_troll ac and giant_spider ac (early kinds, "tuned to the user's early bands"). No far kind is newly outside. The per-kind table is in `02-yardstick.md`'s execution record.

## Step 02 outcome

Step 02 (the yardstick from expected kit and the Source-level record): engineer opus, reviewer opus, verdict clean, 1 review round, three non-blocking fixes made. Commits `9b29cc0`, `11b4ea4`, plus the review-fix commit. Gate: `npm test` #274, build #277; after the fixes, the affected files #280 (493 passed). 50-campaign hash identical.

## Step 03: the in-play fights

### Targets and trial plan (written before measuring)

This step's cells (C1, Q9): `yd15` 491, `ew18` 482, `cu18` 500 into 300–475 (T4); `oc9` 500, an in-play cell at 500, into 300–475 (C1's "none may be 500"); the `k` cells at 500 (`fh18k`, `sn7k`, `sp7k`, `sn9k`, `sp9k`) below 500 by up to three trials on counts. Not this step's (above 475 but below 500, carried from stage 11): `hg12` 495 (recorded for stage 12 in stage 11 step 10), `bco9k` 499 and `fh15k` 477 (`k`, held to "not 500"); reported only.

The encounters are independent (no kind is shared between them but the young dragon, which the wyrm's lair fields), so each trial is one change set over all of them, measured in one brief, and counts as one trial for each target it touches. Margins from step 01's logs (enemy damage a battle): `sn7k` 39, `sn9k` 38, `sp7k` 46, `sp9k` 30, `oc9` 49 (`oc10`, with the wolf, 169 and 308 wins), `cu18` 196, `fh18k` 259, `yd15` 153, `ew18` 270.

| Target | Trial 1 | Then |
| --- | --- | --- |
| `yd15`, `ew18` | `YOUNG_DRAGON_STATS.ac` 58 → 64 (yardstick 50–70); couples `yd18`, `ew20` | ac nearer 70, or `maxHp` to 129; then the Brood Drake at 18 (`[3, 2, 2]`) for `ew18` |
| `oc9` | `ogre_camp` counts `[3, 3, 4, 4]` (the Camp Wolf at 9) | a wolf at 8 too, or slot order |
| `cu18` | a sixth slot (a barrow wight), counts at 18 only: `[5, 4, 4, 5, 6]` | a seventh (a cultist) |
| `fh18k` | a sixth slot (a second bandit brute), `[4, 4, 4, 5, 6, 6, 6]` | another |
| `sn7k`, `sn9k` | two more giant spider slots, `[3, 4, 4, 6, 6, 6]` (threats 4 to 6 unchanged) | more, or report: the counts lever's slope |
| `sp7k`, `sp9k` | two more salamander slots, `[3, 3, 5, 5, 5]` (threats 5 and 6 unchanged) | more, or report |

### Trials (wins of 500; enemy damage a battle; rounds)

Logs `logs/s12-03-t<N>-<cell>.txt`. Bold is outside 300–475.

| Trial | Change | yd15 | yd18 | ew18 | ew20 | oc9 | cu18 | fh18k | sn7k | sn9k | sp7k | sp9k |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Step 01 | — | **491** (153; 10.1) | 396 (233; 14.7) | **482** (270; 12.3) | 408 (469; 15.7) | **500** (49; 10.4) | **500** (196; 19.3) | **500** (259; 15.3) | **500** (39; 8.1) | **500** (38; 8.5) | **500** (46; 7.0) | **500** (30; 7.4) |
| 1 | dragon ac 58 → 64; ogre camp `[3, 3, 4, 4]`; cult a sixth slot, a wight (Bound Wight, 8,7), `[5, 4, 4, 5, 6]`; freebooters a sixth, a brute (Freebooter Bosun, 8,6), `[4, 4, 4, 5, 6, 6, 6]`; spider nest two more spiders (10,4; 10,2), `[3, 4, 4, 6, 6, 6]`; salamander pool two more salamanders (10,4; 10,2), `[3, 3, 5, 5, 5]` | **486** (185; 10.6) | 316 (277; 14.7) | **484** (273; 12.9) | 404 (485; 16.4) | 442 (115; 12.8) | **282** (305; 22.5) | 477 (386; 17.8) | 365 (126; 12.6) | **291** (151; 14.9) | **194** (173; 9.5) | 397 (144; 10.3) |
| 2 | trial 1's ogre camp and freebooters kept; dragon ac back to 58 and its `armorPierce` 10 → 14 (not a yardstick field); the cult's sixth a cultist (Cult Zealot, 10,8) in the wight's place; spider nest one more spider only (Old Spider, 10,4), `[3, 4, 4, 5, 5, 5]`; salamander pool `[3, 3, 4, 4, 5]` | 462 (189; 10.5) | 375 (249; 14.5) | 475 (278; 12.2) | 375 (497; 15.6) | 442 (t1) | 357 (252; 20.6) | 477 (t1) | **490** (62; 10.4) | **485** (77; 11.7) | 463 (92; 8.5) | 397 (144; 10.3) |

Trial 1 read (the first row): the ogre camp's wolf at 9 (442) and the freebooters' sixth (477, below 500) kept. The dragon's armour class barely moves 15 (−5) and takes 80 off 18: reverted. The sixth wight overshoots `cu18` (282); six spiders at 9 and five salamanders at 7 overshoot (291, 194).

Trial 2 measured every target inside 300–475 but the two spider cells (`k`, 490 and 485, not 500). **But it moves the early campaign:** `scripts/simulate.test.ts` "lets the careful company open routes it could not open from a level 1 post" failed (4 campaigns, `--ready-level 10 --near-source`: 2 routes opened, 0 expected), and 20 `rl10` campaigns from seed 1 were 12 Source wins (474 days) against HEAD's 13 (505), a different log. `rl10`'s campaigns fight the threat 7 and 9 spawns (its accepted note), the Spider Nest and Salamander Pool among them (they spawn from 7), and the Ogre Camp at 9. So by the brief (early figures do not move before step 06) the threat 7 and 9 changes (`oc9`, `sn*`, `sp*`) were **reverted**, and are brought to the orchestrator: none of those five cells can leave 500 by an encounter change without moving `rl10`. Trial 2's numbers for them stand as the evidence for step 06, which makes them (the user's decision, `3e59b8c`).

**The hand-off to step 06.** These are trial 2's threat 7 and 9 changes, all in `src/game/encounters.ts`. They were measured at `oc9` 442, `sn7k` 490, `sn9k` 485, `sp7k` 463 and `sp9k` 397. The camp's threats below 9 and the nest's and pool's below 7 are unchanged.

- **Ogre Camp:** `OGRE_CAMP` counts `[3, 3, 3, 4]` → `[3, 3, 4, 4]`, fielding the Camp Wolf from 9; no new slot. The test constant `OGRE_CAMP_COUNTS` in `src/game/encounters.test.ts` and the Ogre Camp line in `docs/reference/game.md` change with it.
- **Spider Nest:** `SPIDER_NEST_SLOTS` gains a fifth slot at the end, `{ id: 'spider4', kind: 'giant_spider', name: 'Old Spider', at: [10, 4] }`. `SPIDER_NEST` counts `[3, 4, 4, 4, 4, 4]` → `[3, 4, 4, 5, 5, 5]`, five from 7. Trial 1 added a sixth as well (`spider5`, Web Spider, `[10, 2]`, six from 7), which gave `sn7k` 365 and `sn9k` 291. `spiderNest`'s tests (the registered counts, the fielded ids by threat) change.
- **Salamander Pool:** `SALAMANDER_POOL_SLOTS` gains two slots at the end, `{ id: 'salamander2', kind: 'salamander', name: 'Pool Salamander', at: [10, 4] }` and `{ id: 'salamander3', kind: 'salamander', name: 'Ember Salamander', at: [10, 2] }`. `SALAMANDER_POOL` counts `[3, 3, 3, 3, 3]` → `[3, 3, 4, 4, 5]`. Trial 1's `[3, 3, 5, 5, 5]` gave `sp7k` 194. `salamanderPool`'s tests (the counts, the fielded foes by threat) change. The manual's Salamander Pool line ("between two Kobolds") wants "further out, more Salamanders behind them"; its screenshot is at threat 5 and does not change.
- **Other tests:**
  - The placement test ("no two foes in neighbouring hexes of adjacent rows") passes with these hexes.
  - These change with them: the forecast fixture's `salamander_pool` 7 entry; the policy snapshot's `spider_nest` and `salamander_pool` slices from 7 and its `ogre_camp` 9 slice; and the `--trading-post` routes test in `scripts/simulate.test.ts`, whose `count([])` is 0 now, along with `rl10`. With these changes, 20 `rl10` campaigns gave 12 Source wins and 474 days, against 13 and 505 at HEAD.

The four bullets above are the whole of trial 2's threat 7 and 9 change.

**Kept** (trial 2 less the threat 7 and 9 changes): the Young Dragon's piercing 14; the Blight Cult's Cult Zealot at 18; the Freebooter Host's Bosun from 18. With them, 20 `rl10` campaigns and 30 `company` campaigns from seed 1 are byte-identical to HEAD's logs, and the 50-campaign hash is identical. Trials used: 2 of 3 for `yd15`, `ew18`, `cu18`; 1 of 3 for `fh18k`; `oc9`, `sn*`, `sp*` 2 trials, both measured in band (or under 500) and both reverted for the early figures.

### Final sweep (`s12-03-final`, 500 each)

Measured on trial 2's code. The encounters are independent, so a cell of an encounter the revert did not touch is unchanged by it; the reverted encounters' code is step 01's again, so their figures are step 01's (`oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k` 500; their `s12-01` logs). Logs `logs/s12-03-final-*`; = marks a log byte-identical to step 01's, the changed ones byte-identical to their trial's.

| Threat | Cells (kept code) | Outside 300–475 |
| --- | --- | --- |
| 7 | wp7 319 =, wr7 463 =, oc7 405 =, bc7k **225** =, sn7k **500** (s01), sp7k **500** (s01) | bc7k below (`k`); **sn7k, sp7k at 500** |
| 9 | wp9 358 =, wr9 326 =, oc9 **500** (s01), wy9 312 =, sn9k **500** (s01), sp9k **500** (s01), bco9k **499** = | **oc9, sn9k, sp9k at 500**; bco9k above (`k`) |
| 12 | wy12 399 =, bw12 473 =, bl12 445 =, hg12 **495** = (422 after `d0d05e1`, below), bco12k **254** = | hg12 above (carried from stage 11; brought inside by the `hg12` trials below); bco12k below (`k`) |
| 15 | hg15 400 =, go15 366 =, cu15 381 =, yd15 462, fh15k **477** = | fh15k above (`k`, not 500) |
| 18 | cu18 357, yd18 375, lc18 439 =, ew18 475, fh18k **477** | fh18k above (`k`, not 500) |
| 20 | sgk20 445 = | none |

Band ends: ew20 375, cu14 389 =, lc17 **484** = (carried), lc20 309 =. The T4 three and `fh18k` are met; five cells stay at 500 (`oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k`), for the orchestrator.

- **50-campaign check** (kept code): `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`, **identical**.
- **Policy snapshot:** re-recorded; the moved slices are `blight_cult` 18 and `freebooter_host` 18 to 20 (886 lines then, 841 now); every other line (21,146) unchanged, `NEAR` and the Source at 20's slices unchanged. The Young Dragon's piercing moved no choice.
- **Forecast fixture** (`src/game/forecast.test.ts`): the `freebooter_host` 18 entry's `logs` digest re-recorded for the Bosun; its tally unchanged.

### `hg12` (the user's decision, `3e59b8c`: up to three trials, `hg15` and the early figures held)

Step 01: `hg12` **495** (enemy damage 86; 9.7 rounds; hit rates 0.73 / 0.54), `hg15` 400 (176; 13.5).

| Trial | Change | hg12 | hg15 | Kept |
| --- | --- | --- | --- | --- |
| 1 | `HILL_GIANT_STATS.ac` 48 → 56 (yardstick 47–67) | **483** (104; 10.6; 0.67 / 0.55) | 355 (207; 14.4) | no: the block moves 15 four times as far as 12 |
| 2 | ac back to 48; a fourth slot, the Young Giant (hill_giant, 9,4), counts `[3, 3, 3, 3]` → `[4, 4, 3, 3]` (stage 11's named option, a fourth at 12 and 13; the kit steps up at 13) | 422 (156; 11.8; 0.73 / 0.60) | 400 (log byte-identical to step 01's) | **yes** |

Trial 2 makes the steading the fifth encounter whose numbers fall as the threat rises (`FALLS` `14: -1`). Logs `logs/s12-03-hg<N>-*`. With it, 20 `rl10` and 30 `company` campaigns are byte-identical to HEAD's, and the 50-campaign hash is identical (`1e85d023…ed216`). The policy snapshot is re-recorded with `hill_giant_steading` 12 and 13 added to the moved slices.

## Step 03 outcome

Step 03 (the in-play fights): engineer opus, reviewer opus, verdict clean, 2 review rounds. Kept: `yd15` 462, `ew18` 475, `cu18` 357, `fh18k` 477, `hg12` 422; `oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k` handed to step 06 (the user's decision). Commits `f130a70`, `d0d05e1`, `0dd72e2`, and the close-out commit. Gates: `npm test` #289, #294; build #290, #295; the reviewer's `npm test` #297 and build #298. The 50-campaign hash is identical.


## Step 04: one simulator policy

2026-11-28, code `b28f7c8`. The forge errand (`forgeErrand`) and the forge before the other buildings, both from a level 4 workshop only. The order is stated (C4) in `visitFacilities`' doc comment, `scripts/CLAUDE.md` and `docs/reference/simulator.md`. The conflicts and the diagnosis are in `04-one-policy.md`'s execution record.

- **Early campaign:** 50-campaign check `1e85d023…ed216`, **identical**. The refactor guard is green and unedited. 20 `rl10` and 30 `company` campaigns are byte-identical to `6dc2595`.
- **Diagnosis:** stone is the binding constraint. The post's and workshop's level 2 each need 15 stone, and in the 20 long campaigns traced 12 ended with the post at 1, and the two whose stock was traced visit by visit held no stone at any visit, while gold idled (up to 747). Mithril reached the stock in 2 of 20 long campaigns.

| Figure | `long` s12-04 | `long` s01 | `long-one` s12-04 | `long-one` s01 | `long` + vanguard-side meeting (trial, reverted) |
| --- | --- | --- | --- | --- | --- |
| Source; fell | 0; 100 | 0; 100 | **6**; 94 | 3; 97 | 1; 99 |
| Days; battles | 776; 27.4 | 728; 26.5 | 703; 28.1 | 706; 28.2 | 766; 27.6 |
| Walking (home) | 706.9 (149.1) | 666.9 (143.7) | 616.2 (172.3) | 616.5 (171.0) | 698.3 (148.9) |
| Promotions; guard battles | 0.0; 0.2 | 0.0; 0.1 | 0.0; 0.0 | 0.0; 0.0 | **0.2**; 0.3 |
| Post, workshop, infirmary | 2.2, 1.5, 1.5 | 2.1, 1.5, 1.5 | 2.2, 1.5, 1.5 | 2.3, 1.5, 1.4 | |
| Gold on gear; forging and tempering | 249; **400** | 277; 72 | 227; 180 | 239; 141 | |
| Recruits; tier-2 bought | 17.8; 0.7 | 16.8; 0.6 | 4.8; 0.6 | 4.9; 0.6 | 16.8 |
| At the Source at 20 | 2 of 100, both at 18+ | none | 11 of 100, all at 18+ | 9 (step 02) | 3 of 100 |
| Kit at 5 | all tier 1.0, 0 runes; forge-ready 0 of 84 | same | same | same | |
| Kit at 10 | all tier 1.0, 0 runes; 0 of 38 | same | tier 1.0, 0.0–0.1 runes; 0 of 38 | same | 0 of 39 |
| Kit at 15 | (4) fighter 2.1/0.3, archer 1.4/0.6, mage 1.0/0.0; forge-ready 1 of 4 (3.0, 3.0) | (4) 1.0, 0 runes; 0 of 4 | (12) 2.6/1.4, 2.4/2.3, 2.5/1.2; 8 of 12 (3.0 each) | (13) 2.3, 1.5, 1.7; 6 of 13 | (5) 2.4, 1.9, 2.3; 2 of 5 |
| Kit at 20 | — | — | (2) 3.0 each; 2 of 2 | — | |
| Wall | 79 s | 246 s | 82 s | 194 s | ~80 s |

Win rate by threat, `long`: 7 0.837 (615), 9 0.483 (379), 12 0.586 (99), 15 0.571 (42), 18 0/2, 20 0/3. For `long-one`: 7 0.948, 9 0.888, 12 0.995, 15 0.968, 18 0/1, 20 6/11.

C5 (report): `long` is within a tier at 5, and lags at 10 and 15. C6 walking is still unmet: `long` walks 706.9 days against `long-one`'s 616.2.

**For step 06:** the vanguard-side meeting. It cannot be gated (`rl10` forms guards and promotes). The trial is above; the rule is in the execution record.

## Step 04 outcome

Step 04 (one simulator policy): engineer opus, reviewer opus, verdict clean, 1 review round, four non-blocking fixes made. Commits `b28f7c8`, `c0dfa49`, plus the close-out commit. Gates: `npm test` #302, #303, the reviewer's #304; after the fixes, `simulate.test.ts` #305. The 50-campaign hash is identical, and the full 500 `rl10` is byte-identical to step 01's. The vanguard-side meeting is deferred to step 06.

## Step 05: gear tracks the expected kit

2026-11-29, code over `237e9db`. Label `s12-05`, logs `logs/s12-05-*`. C5 needs, on `long` (100), main-hand tier ≥ 1 at 5 (84 campaigns) and ≥ 2 at 10 (38); 15 (4–5 campaigns) is below the 10-campaign floor.

**The binding constraint (traced, scratch harness over `startCampaign`/`playRound`, seed 1, 100 long campaigns, no tracked file).** At the moment the vanguard's lowest level reaches 10: post at 1 in 23 of 38, 2 in 8, 3 in 6, 4 in 1; workshop 1–3, never 4; stone ever in the stock in 19 of 38; 149 gold; 161 days since the last home visit. So it is not workshop 4's mithril, forging gold or `FORGE_MATERIAL` (none acts before a level 4 workshop, which no campaign has at 10); it is (1) **stone**, whose only source is the Old Quarry, a home-country site (threat ≤ 5) held 24% of the long run's days, and held in the early campaign too (10% of days at rl7, 27% at rl10); (2) **the buying rule**: the post's dearest affordable item wins, and tier 1 grade 3 (8 × price) outprices tier 2 at grade 1–2 (2.5 and 7.5 ×), so tier 2 is bought only at grade 3 (0.7 a campaign); (3) **visits**: the vanguard goes home only on the hall or forge errand. Diagnostics (same harness, scratch code, reverted): the post at 4 from the start (`--trading-post 4`) gave tier 1.16 at 10 (68 campaigns); adding a home errand to buy tier 2 gave 1.22 (73); adding tier-first buying gave **1.54** (70), still short of 2 (15: 1.94, 2.72, 2.49 against 3).

| Trial | Change | `long` Source; days; battles | Kit at 5 / 10 / 15 (`long`) | Forging gold; post, workshop | `long-one` Source; days | `long-one` kit at 15 | Early game | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| step 04 | — | 0; 776; 27.4 | 1.0 / 1.0 / 2.1, 1.4, 1.0 (4) | 400; 2.2, 1.5 | 6; 703 | 2.6, 2.4, 2.5 (12; 8 forge-ready) | — | — |
| 1 | `RESOURCE_YIELDS` 2 → 4 for the six never-sold forge materials' sites (mithril, elderwood, adamant, wyrmwood, starmetal, heartwood); ironwood (sold) 2 | 1; 776; 27.3 | 1.0 / 1.0 / 2.1, 1.4, 1.0 (4) | 459; 2.2, 1.5 | 5; 722 | 2.6, 2.5, 2.5 (14; 10) | 50-check identical; 20 `rl10` `6d757e57…` (= step 04's) | **yes** (gated; small) |
| 2 | trial 1 + Old Quarry stone 2 → 6 (ungated, measured for step 06) | 1; 893; 29.6 | 1.0 / 1.0 / 2.9, 2.5, 2.3 (5) | 812; 2.4, 1.7 | 13; 786 | 2.9, 2.8, 2.7 (18; 16) | 50-check **moved** (`723fd70b…`, 26 of 50 and 325 days as before) | no, reverted: to step 06 |

Wall times: `long` 184 s and 158 s, `long-one` ≤ 145 s and 167 s. Trial 2 also: gold from sales 796 → 1262, tier 2 bought 1.2, walking 814.0 (159.0 home), `At the Source at 20` 4 of 100 (`long-one` 18), win rate at 12 0.39 (63 → 220 battles).

**C5: not met at 10**, and no gated lever reaches it: every gate (the level 4 workshop) lies beyond mark 10. No third trial: the remaining lever, forge and temper costs for tiers 3–5, acts only from a level 4 workshop too, so it cannot move mark 10 either.

**For step 06** (each reaches the early campaign): the Old Quarry's yield (trial 2: mark 15 to within a tier on `long-one`, mark 10 unmoved, the long run 117 days longer); the buying rule's tier preference and a home errand to buy (the diagnostic: 1.54 at 10 even with the post at 4 from the start), which are policy (C4) changes for the orchestrator; or reading C5 at 10 as out of reach for the user. **The user's decision** (feature record `460d98a`): step 06 tries both gear levers, the Old Quarry 2 → 6 and buying the higher tier first, and explains any C5 gap left. Caution: `--near-source` keeps the far sites, and 59 of 500 `rl10` campaigns hold an outer forge site; the early game is untouched only because none reaches workshop 4 (gold and crystal keep it at 3 or below), so a change that adds stone or gold there (the Old Quarry lever) may bring `rl10` to workshop 4, and the doubled outer yields would then move it too. `forgeErrand`'s open choice (step 04): kept as is, the workshop raised before forging, recorded in its doc comment.

## Step 05 outcome

Step 05 (gear tracks the expected kit): engineer opus, reviewer opus, verdict clean, 1 review round, three non-blocking fixes made. Commits `0413946` plus the close-out commit. Gates: `npm test` #306, build #307, the reviewer's `npm test` #313. The 50-campaign hash is identical. C5 at 10 is unmet by the gated levers; the user's decision sends the Old Quarry and higher-tier-first levers to step 06.

## Step 06: the early figures and the guard

2026-11-29, over `3fe54dc`. Label `s12-06`, logs `logs/s12-06-*`, seed 1.

### The starting point (not a trial): the hand-offs landed

Landed together, uncommitted while measured:
- step 03's threat 7 and 9 fixes as its hand-off spells them (the Ogre Camp `[3, 3, 4, 4]`; the Spider Nest's Old Spider, `[3, 4, 4, 5, 5, 5]`; the Salamander Pool's Pool and Ember Salamanders, `[3, 3, 4, 4, 5]`);
- step 04's vanguard-side meeting (in `decide`'s `start`, the vanguard answers a guard walking to meet it with a `meet` order of its own);
- step 05's two gear levers: the Old Quarry's stone 2 → 6, and the post's buying rule the highest tier first, then the dearest grade (never a lower tier).

| Run | one | company | rl10 | days (`one`) | dead (`one`) | oc9 | sn7k | sp7k | sn9k | sp9k | long (100) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Step 01 | 287 | 288 | 371 | 331 | 1.2 | 500 | 500 | 500 | 500 | 500 | 0 (728 days) |
| `s12-06-start`, all the hand-offs | 287 | 287 | **344** | 331 | 1.2 | 442 | 490 | 463 | 485 | 397 | 0 (759 days) |
| `s12-06-enc`, step 03's encounter fixes alone | | | **339** | | | | | | | | |

- `one` and `company` barely move (the post ends at 1.1 in them: the quarry is held too little to matter, and tier 2 is never on sale).
- **`rl10` falls 27, below its floor (370), and the encounter fixes alone cause it** (339; the gear levers give back about 5: post 2.1 → 2.3, tier 2 bought 0.2 → 1.5). `rl10`'s near-source campaigns fight the threat 7 and 9 spawns; with the fixes its win rate at 7 is 0.926 and at 9 0.445 (89 of 200).
- The cells: `oc9`, `sp7k`, `sp9k` inside 300–475; `sn7k` 490 and `sn9k` 485 (`k`, below 500, as step 03's trial 2 measured).
- `long` (report): Source 0, 759 days, 25.6 battles; promotions 0.3 (step 04's 0.0), guard battles 0.4; walking 708.3 (147.9 home); post, workshop 2.2, 1.5; tier 2 bought 3.1; forging and tempering 660 gold. **Kit at 5** (84): tier 1.0 each, 0 runes; **at 10** (25): fighter 1.0, archer 1.1, mage 1.0 (expected 3, so C5 wants 2: **unmet**); at 15 (3): 1.7, 2.0, 2.0. At the Source at 20: 2 of 100, both at 18+. Win rate at 9 0.365 (277 battles), 15 0.359.

### T1 trials (over the starting point; 500 each)

| Trial | Change | one | company | rl10 | days (`one`) | dead (`one`) | sg7 | sg10 | rl10 days; win rate at 7 / 9 | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| start | the hand-offs | 287 | 287 | **344** | 331 | 1.2 | (0) | (1) | 586; 0.926 / 0.445 (200) | — |
| 1 | `BLIGHT_HORROR_STATS.maxHp` 63 → 72 | 226 | 230 | **342** | **331** | 1.2 | 0 | 0 | 588; 0.921 / 0.442 | no: `rl10` |
| 2 | maxHp 63; `SPAWN_DIVISOR` 840 → 400 | 242 | 243 | **359** | **304** | 1.1 | (0) | (1) | 526; 0.931 / 0.419 (179) | no: `rl10` |
| 3 | maxHp 66; `SPAWN_DIVISOR` 250 | 220 | 220 | **360** | 295 | 1.2 | 0 | 0 | 493; 0.966 / 0.546 (119) | no: `rl10` |

Logs `logs/s12-06-t<N>-*`. Bracketed cells were not re-run (the Horror at 63, as at step 01). The standard cells were not run: no block or count at threats 1 to 5 changed (the Horror's block moves only `sg7` and `sg10`).

Reading:
- The Horror's hit points move `one` and `company` about 6.8 points a hit point and leave `rl10` where it is (342 against 344), as skill trees step 25 found: by level 10 a party outclasses the near Source. 72 is above the expected-kit yardstick's top for a level 1 block (69), so it would need a named exception; 66 is inside it.
- `SPAWN_DIVISOR` brings the days into band (304 at 400, 295 at 250) and raises `rl10` (+15 at 400), but the gain stops there (360 at 250): more spawns at home give more experience and shorter campaigns, while the threat 7 and 9 spawns still decide `rl10`.
- **`rl10`'s deficit comes from step 03's five threat 7 and 9 fixes** (339 with them alone, against 371; `s12-06-enc`). Every lever in decision 7's list either leaves `rl10` alone (the Horror) or lifts it by at most about 16 (the divisor). The early counts at threats 1 to 5 would lower it further.
- Trial 3 has every early figure in band but `rl10` (one 220, company 220 at its floor, days 295, dead 1.2, SG7 0); SG10 is 0 (band "above 2", accepted at 1 before).

**Stopped for the orchestrator after three trials (C8, decision 7).** Nothing is committed but this record. The code of trial 3 (the hand-offs, the Horror at 66, `SPAWN_DIVISOR` 250, and the tests and docs edited for the hand-offs; the refactor guard, policy snapshot and forecast fixture not yet re-recorded) is kept in `git stash` as "s12-06 trial 3 (uncommitted, stopped for the user)".

### Kept: trial 3 (the user's decision, `daf8e1c`: `rl10` 360 and SG10 0 accepted)

Final code: the hand-offs, the Horror at 66 hit points, `SPAWN_DIVISOR` 250. Final figures are trial 3's: `one` 220, `company` 220 (on its floor: a risk for later steps), `rl10` 360 (accepted), days 295, dead 1.2, SG7 0, SG10 0 (accepted). The standard cells (GR3 to SP5) are untouched: no block or count at threats 1 to 5 changed but the Horror's, which fights only at the Source.

- **The 50-campaign check:** old reference `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (26 of 50, 325 days, 18.9 battles); new `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (23 of 50, 285 days, 19.3 battles, 57.1 spawns). **The 50-campaign reference from here on is `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`.**
- **The refactor guard** re-recorded: three Source and two fallen became four Source and one fallen; days 417, 414, 351, 362, 29 became 404, 393, 360, 367, 29; events hash `0b0f4c20…e961af` became `cab25ca1…7579d2`.
- **The policy snapshot** re-recorded: `spider_nest` 7–9, `salamander_pool` 7–9, `ogre_camp` 9 and `source_guardians` 1 moved (2,875 lines before, 2,902 now); the other 19,131 lines are identical, in the same order.
- **Other pinned tests** re-recorded for the divisor or the Horror: the blight's pinned days (twelve spawns where five were), the world map's seeded session digest, the near Source's setup digest (with 63 put back the old digest holds), the forecast fixture's `salamander_pool` 7 entry (8 of 8 wins became 5, 4 heroes lost), and the debug `days` test (a spawn line on the quiet day).
- **`long` (100, final code, `s12-06-final`), the starting point for step 07:** Source 1, fell 99, 681 days, 23.3 battles, 41.2 spawns, 67% blighted; recruits 14.3, dead 3.0; post, workshop, infirmary 1.9, 1.4, 1.4; gold on gear 295, forging and tempering 189, sales 689; tier 2 bought 2.6; walking 628.5 (148.4 home); 3.0 parties wiped, 0.2 promotions, 0.1 guard battles; gold by source: sites 543, market 133, routes 102, sales 689. Kit at 5 (84): tier 1.0 each, 0 runes; **at 10 (25): tier 1.0 each, 0 runes (C5 wants 2: unmet)**, forge-ready 1 of 25; at 15 (2): fighter 2.5, archer 2.0, mage 2.0. At the Source at 20: 2 of 100, both at 18+. Win rate at 7 0.811 (560), 9 0.357 (241), 12 0.600 (45), 15 10 of 10, 20 1 of 2. Levels at the end 5.2 lowest, 7.3 highest.
- **Why tier 2 at level 10 stays out of reach** (written in `docs/reference/simulator.md`, "Campaigns"): the post sells tier 2 only from level 4, and its levels 2, 3 and 4 ask 15 copper, then 20 and 30 silver (and 20 stone), beside 80, 120 and 160 gold; with stone lifted by the quarry, copper (the Copper Pit alone), silver (the Silver Lode alone) and gold hold the post at 1 to 3 when the vanguard reaches 10; the vanguard goes home only on the hall or forge errand, so tier 2 is bought past the mark; and the 25 campaigns that reach 10 lose at threat 9 (0.36). The levers left (the post's costs, the silver yield, a home errand to buy) are outside the stage's.

## Step 06 outcome

Step 06 (the early figures and the guard): engineer opus, reviewer opus, verdict clean, 1 review round after the user's decision (`daf8e1c`: `rl10` 360 and SG10 0 accepted). Kept trial 3: `one` 220, `company` 220, `rl10` 360, days 295; the five threat 7 and 9 cells below 500. Commits `d2ecfbf`, `fb3af9a`, `890ab71` and the close-out commit. Gates: `npm test` #317, build #318; the reviewer's `npm test` #319, build #320. The 50-campaign reference from here on is `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`.

## Step 07: the long-campaign retune

2026-11-29, over `22938c2`. Label `s12-07`, logs `logs/s12-07-*`, seed 1, `long` at 100.

### The loss reading (before trial 1; `s12-07-read`, `long` with `--log jsonl`, figures identical to step 06's)

Every loss is a wipe (297 enemy wins, 3.0 parties wiped a campaign). Threats 7 and 9 hold 261 of them.

| Threat | Battles; lost | Worst encounters (won of fought) | By the party's lowest level |
| --- | --- | --- | --- |
| 7 | 560; 106 | bandit camp 119/188 (the fixed Wildland and Moorland camps 78/122), wolf pack 88/105, ogre camp 84/95 | level 3 39/58, **4 53/114**, 5 63/77, 6 60/67, 7+ 239/244 |
| 9 | 241; 155 | worg riders 8/62, wyvern roost 30/69, bandit company 29/51, ogre camp 7/23 | **5 6/119** (107 of them a party of five level-5 recruits), 9 29/45, 10 13/19, 11 13/16 |
| 12 | 45; 18 | bandit company 8/26 | 5 0/16 |

Spawns at 9 are won 43 of 172, the fixed ring-9 nests 43 of 69. The reading: the first vanguard levels through rings 1 to 5 and 7, losing heroes whose level-3 recruits drag its lowest level down; it falls at ring 7 (bandit camps, ogres) or ring 9 at levels 7 to 10 in tier-1 gear. Its replacements, parties of level-4 or level-5 recruits, find the home rings cleared (`nextTarget` sends a party to the nearest nest when none is at or below its lowest level) and walk into ring 7 or ring 9, where they lose almost every time: the campaign falls in a run of such wipes. The last loss of 99 campaigns: threat 7 in 49, 9 in 32, 1 to 4 in 17.

**Levers 1 and 2 at threats 7 and 9 reach `rl10`:** its 500 near-source campaigns fight 2,138 battles at threat 7 and 119 at 9, all at spawns, drawn from the same encounters (step 06's `rl10` log), so a count or block there moves it (one and company fight nothing above 5). With `company` on its floor and `rl10` accepted at 360, both are out for rings 7 and 9 (no gate inside the levers); at 12 and beyond they do not touch the binding rings. The first long-only lever is 3: `--near-source` drops the fixed nests above threat 5 (`nearSourceWorld`), so ring 7's and 9's fixed nests reach only the long run.

### Trials (`long` 100, seed 1; each with the 50-campaign check and 20 `rl10` campaigns, against `ce0eb94e…4133b6` and `a84c1c08…1d0598`, the first 20 campaigns of step 06's 500 `rl10` log)

| Trial | Lever | Change | Source; fell | Days; battles | Win rate 7 / 9 / 12 | Reach 10 | Wiped; dead | Kit at 5 / 10 | Walking | 50-check; `rl10` (20) | C1 | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| start | — | step 06's code | 1; 99 | 681; 23.3 | 0.811 (560) / 0.357 (241) / 0.600 (45) | 25 | 3.0; 3.0 | 1.0 / 1.0 | 628.5 | — | — | — |
| 1 | 3 (nest counts) | ring 7's fixed nests 5 → 8: a worg band (65, 28), a spider brood (57, 60), a salamander pool (67, 40), the kinds the vanguard beats there most; `SAVE_VERSION` 37 | 0; 100 | 776; 25.5 | 0.824 (677) / **0.258 (360)** / 0.222 (18) | 31 | 4.2; 3.8 | 1.0 / 1.0 | 733.9 | identical; identical | none touched (no encounter changed) | no |

Trial 1's effect: more fights at ring 7 give more levels (31 campaigns reach 10, not 25) but more heroes lost and more wipes (4.2), and the replacements still walk into ring 9 (360 battles there, won 0.258): the Source falls to 0.
| 2 | 3 (a ring's nests) | ring 7's two fixed bandit camps (won 78 of 122 at the start) become a spider brood (55, 6) and a worg band (62, 52); five nests as before; `SAVE_VERSION` 37 | 0; 100 | 675; 23.7 | **0.885** (599) / 0.323 (285) / 0.75 (4) | 32 | 2.8; 3.3 | 1.0 / 1.0 (1.1 archer) | 629.1 | identical; identical | none touched | no |

Trial 2's effect: ring 7 eases (0.811 → 0.885, its fixed nests 0.908) and 32 campaigns reach 10, but ring 9 becomes the wall for every vanguard: the parties at lowest level 9 to 12 win 59 of 91 there in tier-1 gear, the level-4 and level-5 replacements 12 of 146, and only 4 battles reach ring 12 (45 at the start).
| 3 | 3 (a ring's nests) | trial 2, and ring 9's two fixed bandit companies become spider broods (67, 4), (74, 54) and its ogre camp a wyvern roost (66, 69), the kinds won most there | 1; 99 | 749; 25.2 | 0.896 (604) / 0.303 (356) / 0.56 (50) | 36 | 3.5; 3.3 | 1.0 / 1.0 | 701.4 | identical; identical | none touched | no (equal to the start) |

Trial 3's effect: the fixed ring-9 nests are won 52 of 87, and 36 campaigns reach 10, but ring 9's spawns (269 battles, won 56) take over: the level-4 and level-5 replacements win 10 of 202 there. At the Source at 20: 1 of 100 (at 18+). Logs `logs/s12-07-t<N>-*` (trials 2 and 3 with `.jsonl`).

**Reading after three trials (reported to the orchestrator, nothing kept, the code at `22938c2`).** The long-only levers (ring 7's and 9's fixed nests: `nearSourceWorld` drops them, so the 50-campaign check and 20 `rl10` campaigns stayed byte-identical in every trial) move ring 7 (0.811 → 0.896) and the campaigns reaching level 10 (25 → 36), but not the Source (0 to 1 of 100). Ring 9 decides every campaign, for two reasons the levers cannot reach: (1) the first vanguard meets it at levels 9 to 12 in tier-1 gear (C5 unmet: expected tier 3) and wins about 0.65 a battle; (2) each wiped vanguard's replacement is a party of recruits at the hall's level (4 or 5, `recruitLevel`) that `nextTarget` sends to the nearest nest once the home rings are cleared, which is ring 7 or a ring-9 spawn, where it wins about 1 in 20. The ring 7 and 9 counts and blocks (levers 1 and 2) reach `rl10`'s 2,257 battles at those threats.

### Trials 4 to 6: the replacement party's target (the user's decision, `91e4be3`: a simulator-policy change allowed)

| Trial | Change | Source; fell | Days; battles | Win rate 7 / 9 / 12 / 15 | At the Source | Reach 10 | Wiped | Level 4–5 parties at threat 9 (won of fought) | Kit at 5 / 10 | Walking | 50-check; `rl10` (20) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | `nextTarget`: with no nest at its level and the Source far (above `NEAR_SOURCE`'s threat), the nearest of the **lowest threat left**, not the nearest of all | **2; 98** | 710; 24.4 | 0.894 / **0.406** / 0.682 (88) / 0.76 (50) | 4 of 100, all 18+ | 30 | 2.7 | 5 of 114 | 1.0 / 1.0–1.1 | 651.4 | identical; identical | **yes** |
| 5 | trial 4, and a party held back (a day's camp at a time, up to 60 days) while the lowest nest left is more than 3 above its lowest level | 2; 98 | **848**; 25.0 | 0.861 / 0.337 / 0.778 / 0.974 | 3 | 25 | 3.1 | 14 of 152 | 1.0 / 1.0 | 659.6 | identical; identical | no: no lower nest spawns while it waits, 138 days more |
| 6 | trial 4 with trials 1's and 2's ring 7 (eight fixed nests, no bandit camps; `SAVE_VERSION` 37) | 1; 99 | 834; 28.3 | 0.904 / 0.286 (454) / 0.848 / 0.387 | 1 | 44 | 4.4 | 8 of 287 | 1.0 / 1.0 | 787.9 | identical; identical | no |

Logs `logs/s12-07-t{4,5,6}-*` (with `.jsonl`). C1: no encounter, block or count changed in any trial, so no cell moved.

**Kept: trial 4** (the Source 1 → 2 of 100, 4 campaigns at the Source against 2, threat 9 0.357 → 0.406, threat 12 battles 45 → 88). Still far from about 2 in 3, so no further trial (the user's instruction). **The gap** (written in `docs/reference/simulator.md`, "Campaigns", "Why the long run's Source stays near 2 of 100"): ring 9 decides every campaign; the first vanguard meets it in tier-1 gear (C5 unmet at 10) and wins about 0.65 to 0.75 a battle there; its replacements, recruits at the hall's level (4 or 5), win about 1 in 20 at threat 9 once ring 7 is cleared; ring 7's and 9's counts and blocks move `rl10`. Closing it needs hero-side changes, new mechanics for a future design (campaign §6.4): gear that keeps up by level 10, recruits nearer the vanguard's level or a way to train them, a damage perk line, higher-tier spells.

## Step 07 outcome (engineer)

Kept trial 4 (`nextTarget`'s lowest-threat rule, gated to the far Source). `long` (100): Source 2 of 100, 710 days. The 50-campaign hash `ce0eb94e…4133b6` and 20 `rl10` campaigns `a84c1c08…1d0598` identical in every trial; the refactor guard and policy snapshot unedited and green. Gates: `npm test` #324 (3,076 passed), build #325.

Step 07 (the long-campaign retune): engineer opus, reviewer opus, verdict clean, 1 review round, three non-blocking fixes made. Kept trial 4 (the lowest threat first with the Source far); `long` (100) Source 2 of 100, the gap explained. Commits `20fa487`, `e4f8b50`, `0b4e252` and the close-out commit. Gates: `npm test` #324, build #325; the reviewer's `npm test` #326, build #327; the close-out's #328. The 50-campaign hash is identical.

## Step 08: the headline and the secondary measures

2026-11-29, head `2667290`, clean tree. Label `s12-08`, logs `logs/s12-08-*`. Seed 1 unless stated; one simulation at a time. The 50-campaign hash `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`, identical to step 06's (run directly, no runlog ID). Run times far under the estimates.

### Headline (`long` 500, `--log none`, ready level 18)

| | Seed 1 | Seed 2 |
| --- | --- | --- |
| Beat the Source | 6 of 500 (1.2%) | 5 of 500 (1.0%) |
| Fell / lost / out of days | 494 / 0 / 0 | 492 / 0 / 3 |
| Campaign | 789 days, 26.2 battles | 791 days, 26.3 battles |
| Heroes dead; recruits | 3.3; 18.0 | 3.6; 17.7 |
| Parties wiped | 3.7 | 3.6 |
| Win rate 7 / 9 / 12 / 15 / 20 | 0.864 / 0.300 / 0.603 / 0.884 / 0.6 | 0.853 / 0.323 / 0.7 / 0.577 / 0.556 |
| Levels at the end (lowest, highest) | 5.2, 6.9 | 5.2, 7.0 |
| Wall time | about 6.5 min | about 6.5 min |

### Brief B (100 unless stated)

| Measure | Figure | Step 07 / Now |
| --- | --- | --- |
| `long` | Source 2, 710 days, 24.4 battles; Walking 651.4 (153.6 home); at the Source at 20: 4 of 100 | same |
| `long-one` | Source 3, 644 days, 24.6 battles; Walking 582.8 (167.4 home); 9 of 100 at the Source | none |
| `long --waiting` | Source 2, 710 days; "income 1.8 a day campaigning, 0.9 waiting at home: waiting earns less" | stage 7: 1.3 v 1.0 |
| `one` (500) | 220; 295 days; 1.2 heroes dead | 220, 295, 1.2 |
| `company` (500) | 220; 1.1 dead | 220 |
| `rl10` (500) | 360 (accepted, step 06); 493 days; 1.5 dead | 360 |

Wall times: long 69 s, long-one 59 s, waiting 97 s, one 156 s, company 159 s, rl10 350 s.

### Brief C (500 each)

Every cell equals its Now figure (`bands.md`): standard cells gr3 500, bc3 455, bc4 454, bc5 494 (out by 4, as at Now), sn5 451, sp5 475, sg7 0, sg10 0 (accepted), tl5 0, f1 500, f2 500, f3 463. Sweep: every non-`k` cell is inside 300 to 475 (wp7 319, wr7 463, oc7 405, wp9 358, wr9 326, oc9 442, wy9 312, wy12 399, bw12 473, bl12 445, hg12 422, hg15 400, go15 366, cu15 381, yd15 462, cu18 357, yd18 375, lc18 439, ew18 475 on the edge, sgk20 445; sgk20 is not a `k` cell). The `k` cells are held only to "not 500", all met: bc7k 225, sn7k 490, sp7k 463, sn9k 485, sp9k 397, bco9k 499, bco12k 254, fh15k 477, fh18k 477 (bc7k, sn7k, sn9k, bco9k, bco12k, fh15k and fh18k sit outside 300 to 475, as at Now). Band-end cells in reading except lc17 484 (over 475, as at Now). Cells at 500: gr3, f1, f2 only. Cell times 3 to 28 s.

### C6

| Target | Figure | Met / missed |
| --- | --- | --- |
| Headline about 2 in 3 | 6 and 5 of 500 | missed, explained (`simulator.md`, "Campaigns"; step 07) |
| Level before the Source, more than 250 at 18+ | 8 of 500 | missed, explained |
| No ring won 100% | no sweep cell at 500 | met |
| Walking: the company cuts the vanguard's walking days home (parties reference §7.2) | walking home 153.6 (`long`, 100) against 167.4 (`long-one`); seed-1 500: 160.9 | met (walking home, the user's reading, 2026-11-29). Note: total walking is higher, 651.4 against 582.8; likely cause, untested: more wipes, more replacement vanguards walking out |
| Waiting earns less | yes | met |
| Gear within a tier (C5, seed 1 500) | mark 5 tier 1.0 v 2: yes; mark 10 1.1, 1.0, 1.0 v 3: no; mark 15 fighter 2.7, archer 2.0, mage 1.0 v 4: no role within a tier; mark 20 not reached by 10 | missed at 10 and 15, explained; runes 0.0 to 0.8 against 1–4, report only |
| Early guard | one 220, company 220, rl10 360 | in band, as step 06 (rl10 accepted) |

## Step 08 outcome (engineer)

Measured, nothing tuned. Band figures unchanged from step 06; the 50-campaign hash identical. Headline and C3, C5 missed and explained (the user's step 07 decision); walking met on the user's reading (walking home).

Step 08 (the headline and the secondary measures): engineer sonnet, reviewer opus, verdict clean, 1 review round, four record fixes. Gates: `npm test` #329; the reviewer's #330. The 50-campaign hash is identical.

## Step 09: the play script

2026-11-29, head `87c20f7`, clean tree. One campaign from a new game (ready-made party, tutorial unticked, Oakvale), played through the day loop in the dev build by an agent driving headless Chromium with Playwright: clicks at the scenes' probes, as `e2e/driver.ts` does, from a throwaway script in the session scratchpad. `?seed=42`. **Result: the vanguard reached the threat-12 ring on day 684 and fought one nest there, the Thornwall Lair (basilisk lair, threat 12), on day 753, and lost it; with no reserves, that wipe ended the campaign.** In all, 20 battles: 19 won, 1 lost (observed). Every statement below is marked **(observed)**, what the game showed, or **(inferred)**, my reading of it. A careful player would not have fought that last battle. It was fought because the step asks for a battle at threat 12 (see Fast-forwards).

### Pacing table

The day is the first battle in the ring. Levels are the party's lowest and highest after the ring's last battle. Tier is the main hand's tier (enchanted counts 0, as in the kit lines). All of it observed.

| Ring (threat) | First battle, day | Battles | Levels | Main-hand tier (fighter / archer / mage) | Runes worn |
| --- | --- | --- | --- | --- | --- |
| 1 (t1) | 5 | 2 | 2–2 | 1 / 1 / 1 (wand) | 0 |
| 2 (t2) | 23 | 4 | 3–4 (recruit Garrick 3) | 1 / 1 / 1 | 0 |
| 3 (t3) | 195 | 2 | 5–5 | 1 / 1 / 1 | 0 |
| 4 (t4) | 360 | 3 | 5–6 | Emberblade (0) / 1 / 1 | 0 |
| 5 (t5) | 547 | 4 | 7–8 | 0 / Hawkeye Bow (0) / Wand of Storms (0) | 0 |
| 7 (t7) | 592 | 2 | 8–8 | 0 / 0 / 0 | 0 |
| 9 (t9) | 619 | 2 | 9–10 | 0 / 0 / mage dead | 0 |
| 12 (t12) | 753 (reached 684) | 1, lost | 9–10 | 0 / 0 / — | 0 |

For comparison, the simulator's `long` runs average 789 days and 26.2 battles (step 08), and most of its campaigns fall at ring 9. This campaign got past ring 9 with four heroes of levels 9–10 (observed). The likely reason is a fourth and a fifth hero, which the simulator's three-hero vanguard does not have (inferred).

### 1. Pacing

- **Days are mostly walking and exploring (observed).** Battles per ring were 2–4. The days between battles ran from 5 to over 100: rings 1–2 took to day 176, and ring 4 to ring 5 was days 411 to 547 with no battle. Nests have to be found in the fog. A sweep that clears the fog ring by ring costs about 100 days a ring, while marching straight east (days 528–684) crossed rings 5, 7 and 9 in 160 days with 8 battles (observed).
- **The home rings feel slow and the outer ones fast (inferred).** By ring 5 every battle forecast >95% and was won at once, and levels came quickly (5 to 10 in 230 days). Then ring 12 jumped from a forecast of 75% (the ring 9 Wyvern Roost) to under 5% (both basilisk lairs).
- **Healing without a healer is a wall of days (observed).** After the mage died (day 625) the party camped 54 days to heal 63 HP at 1 HP a day, more than all the days spent fighting in rings 5 to 9. While the mage lived, camping took 0 to 4 days a battle.
- **The interrupts are many but light (observed).** Each sighting stops a walk, and the order carries on with one more click. A lair cannot be left until the party has scouted or waited; a click on a neighbouring hex does nothing, and the message does not say why. Only "Scout" frees it (day 684).

### 2. The company's feel

- **No guard was ever formed: 0 guard battles of 20 (observed).** The hall reached level 3 (a party of 5) on day 298, and no home visit followed after that one (the two visits were days 126 and 298). Hall 4 (a second party) was affordable from about day 600 (382 gold at day 684), but the vanguard was 85 hexes from home (straight-line hex distance). A trip home is about 85 days each way, and guarding a held site would have meant about 170 days without the vanguard (inferred).
- **Auto-resolve:** every battle was resolved by the world map's Auto-resolve, except the first and the threat-12 battle, which used Attack and then the battle's Auto. All of them were instant: "Auto-resolved in N rounds", under a second of wall time (observed). Auto-resolve already exists, so company §8.3's question is answered by the game as it stands. With it, battles cost no player time (observed), and the time cost of a guard is walking, not fighting (inferred).
- **The forecast is the careful player's main tool (observed).** It read ">95%" for 18 of 20 battles, 75% at the Deepcrag Roost (won), and "<5%" at both threat-12 lairs ("a hero dies in over 95%"). It did not warn of deaths: both deaths came at a >95% forecast (Garrick at the Bandit Camp, t3, day 195; Delwyn at the Bandit Troop, t9, day 625), the battles still won (observed). The tooltip does say "a hero dies in N%". That figure was not read for those two battles (inferred: it may have warned).
- **Recruiting (observed).** The hall's recruit view offered one pre-roll (Garrick). After Garrick died, it offered Garrick again, the dead hero by name, and nothing else once he was taken. The fifth place could be filled only through character creation (attributes, skills, three perks, name: about 40 clicks). A recruit joins at the hall's level (2, then 3) while the vanguard was 4 to 5.
- **The "+" badge never cleared (observed).** The portraits kept "+" for most of the campaign, because the build plan saves perk points for a tier-2 or tier-3 node while a tier-1 node is open. The world map's message repeated "3 heroes have points to spend" after almost every win.

### 3. The economy

- **Always short: stone, with copper, silver and salt (observed).** The Old Quarry, Silver Lode, Copper Pit and Salt Flats were at blight 3 every time they were seen (days 298 to 528). So the trading post stayed at level 1 (plain gear only; level 2 asks 15 stone) and the workshop at level 1 (level 2 asks 15 stone) for the whole campaign. The shrine stayed at 1 (level 2 asks 15 silver). No works or fort was possible: an outpost on the Peat Bog was the only improvement. This is the wall that `simulator.md`, "Campaigns", describes, met in play (observed).
- **Piled up unused (observed, day 739):** 426 gold, 234 iron, 208 timber, 297 peat, 72 crystal (Crystal Cave, captured on the way out), 12 wyvern hide, 5 wolfhide, and runes: 8 Mind II, 2 Mind I, 1 Rime II. The gold had nothing to buy: the post's plain stock was bought on day 298, and the upgrades all asked stone or silver.
- **Selling the starting kit (observed).** The ready-made heroes and recruits carry packs of spare plain weapons. Selling 27 of them on day 298 brought 172 gold, more than every yield up to then (source: the sell helper's output, recorded in the scratchpad's `notes.md`, not in `play.log`).
- **Spent (observed):** hall 2 and 3 (90 gold, 45 iron), workshop 1, shrine 1, lodge 1, infirmary 1 and 2 (peat met infirmary 2's ask), the outpost, and 64 gold of plain helms, gauntlets, greaves, caps, gloves and boots. No trade route was opened: the post never reached level 4, so no partner was contacted (Millbrook and Saltmere were seen, not visited).

### 4. The blight

- **No roads, towers or forts were built (observed).** Roads need the Market (post 4) and Lodge 3. Forts need works, and works need stone. Watchtowers were affordable (10 iron, 5 gold), but my driving script never built one, so the question of whether roads and forts made the blight too easy cannot be answered from this run (inferred: they were out of reach for the economic reason above, apart from towers).
- **Threats (observed).** In the counted campaign (after the reload) no held site was threatened. In the discarded first pass (below), the Peat Bog was threatened on day 373 and lost on day 453 while the party was far away. Day 684: 1,046 of 3,645 explored hexes were seen at blight 2 or more (29%; read from the scratchpad's `report.ts` output that day, not written to `play.log`). The far rings were blight 3 around every nest.

### 5. Gear

- **No tier felt earned; none was reachable (observed).** Every bought item was plain tier 1 (the post sells nothing else at level 1). Every main-hand upgrade came from lairs as an enchanted item: the Emberblade (day 271), two Hawkeye Bows (the first from the Troll Lair on day 360, the second from the Goblin Brood on day 407; both worn from day 528) and the Wand of Storms (day 411). The fighter Garrick fought the whole game with the plain Iron Longsword. Tier 2 (post 4) and tiers 3–5 (workshop 4–6) were never in view: the 12 wyvern hide and 72 crystal sat in the stock with no forge to take them.
- **Runes created no choice (observed).** The lairs dropped Mind runes (wand or staff only) and one Rime II. The only socketed items were the Emberblade, the Hawkeye Bows and the Wand of Storms (1 each). A field craft sets only Lesser runes. No rune was ever set: runes worn were 0 all game. After the mage fell (day 625), the 10 Mind runes had no one to use them.
- **Magic items carried the gear curve (inferred).** Ring 7 and 9 forecasts of 75–97% came from four or five heroes in tier-1 armour with enchanted weapons. At ring 12 the forecast was under 5% (observed). The threat-12 battle's start shows Aldric at AC 41, resistance 5, Emberblade 1d8+8 (observed, `battle_start`).

### New-design candidates (nothing changed here)

1. **A way to stone (or past it) in the home rings.** Every post and workshop level from 2 asks stone, copper or silver, and their sites can stay corrupted all game. Possible levers: a second stone source, buying materials at the post, or upgrades that ask iron or timber. This is the same wall `simulator.md` names.
2. **Gold sinks before the Market**, or cheaper tier 2: 400 gold sat unspent from day 600.
3. **Rune drops matched to the party** (no Mind runes for a party without a caster), or a rune exchange at the post.
4. **Recruits:** more than one pre-roll on offer, no dead hero offered again by name, and a quick "random recruit".
5. **The "+" badge**, which nags while a build saves points: show it only when something is affordable in the hero's plan, or say "saving for X".
6. **Leaving a lair:** say why a click away does nothing ("Scout or wait first").
7. **Healing without a healer:** 1 HP a day made a 54-day camp. A field-dressing ration, or rest scaled to max HP, would help.
8. **Exploration aids:** for a player, fogged rings cost about 100 days each. Rumours of nests, or a watchtower placed for sight, would help.
9. **The forecast's death warning**: put "a hero dies in N%" in the button label, not only in the tooltip, as both deaths came at ">95%".

### Fast-forwards and departures (every one)

- **Life speed 10×** (`window.__yomi.speed = 10`, as `e2e/` does) for the whole run. It changes animation time only.
- **Auto-resolve** for 18 battles. Attack and then the battle's Auto for battle 1 (Goblin Raiders, day 5) and battle 20 (Thornwall Lair, day 753). All of them are the AI's play.
- **Points spent by the build plan:** each level's skill and perk points were spent by clicks in the character panel, chosen by running `autoAdvance` on a copy of the hero read from the save. Recruit Wren was made in creation with Brenna's build, less 3 attribute points.
- **Reload (environment and driver, not play):** the first pass's exploration rule swept the north and west of rings 1–3 from day 271 to 485, letting the Peat Bog fall. I reloaded the game's own autosave from day 271 (written after the Goblin Marauders battle) and replayed from there. Days 1–271 are counted once. The first pass's figures are not in the table.
- **The threat-12 battle** was fought at a forecast under 5%, to meet the play script's "fought a nest in the threat-12 ring". A careful player would have turned back.
- **No debug command** was used (no `level`, `xp`, `stock`, `give`, `facility`, `days` or `goto`). Every figure above is representative of play.
- **Driver limits (inferred to matter):** no watchtowers, two home visits only (days 126 and 298) and none after, no partner contacted. A player could do all three. The blight and trade answers are weaker for it.

### Evidence and environment

- **The threat-12 battle (observed):** the play log line reads `T12 result winner enemy: The party has fallen. The journey ends here. / Auto-resolved in 11 rounds.` The forecast was `Auto-resolve (win <5%)`, with the tooltip "Estimate from 40 trial battles with the AI playing your side: it wins under 5% of them, and a hero dies in over 95%." Foes: Basilisk, Basilisk Mate and Ogre Keeper (from the battle log).
- **Screenshots** (scratchpad, not committed): `/private/tmp/claude-501/-Users-ryan-personal-yomi/966fb8d3-a7f6-4818-8eec-b1389645ad58/scratchpad/play/thornwall-forecast.png`, `.../thornwall-battle-start.png`, `.../thornwall-result.png` and `.../basilisk-forecast.png`. The full play log is `.../play.log`, and the first pass is `.../play-first-pass.log`.
- **Environment:** commit `87c20f7`, seed 42, Vite dev server on port 5390 and Chromium's CDP on port 9339, both started by the scratchpad's `server.ts` under `caffeinate -i`. No browser hang and no restart, apart from the reload above. About 2 hours of wall time. Both servers were stopped, and both ports were checked free.

## Step 09 outcome

Step 09 (the play script): engineer opus, reviewer opus, verdict clean, 1 review round (three record fixes). Gates: `npm test` #335; the reviewer's #336; the docs test after the fixes #337. No code changed.

## Step 10: the documentation

2026-11-29, over `2701dda`. Docs only; no simulation. Rules of scaling rewritten in `docs/reference/game.md` "Scaling" (rings, bands, native levels, the yardstick and expected kit, the headline and secondaries, History); `levers.md`, `bands.md` (7,930 of 8,000), `simulator.md`, the manual (two lines), the two old designs, the stage design's Implementation notes (with step 09's play notes) and the stages index row 12. Screenshots: `npm run manual:screenshots` runlog #338, 37 rewritten, 8 kept (`guild-hall`, `guild-hall-recruit`, `trading-post`, `trading-post-runes`, `trading-post-routes`, `crafting`, `crafting-runes`, `world-outer-rings`), the rest animation noise reverted. `npm test` runlog #339, 3,076 passed.

Step 10 (the documentation): engineer sonnet, reviewer opus, verdict clean, 1 review round, five fixes. Gates: `npm test` #340, the reviewer's #341, screenshots #342.

Verification: overall review (opus) clean at 746be0a — npm test #344, build #345, test:browser #346 (two load timeouts, pass alone #347, #348), assets pass, 50-check ce0eb94e…4133b6; QA (sonnet) no defects, evidence in .git/pr-review/long-campaign-stage-12/evidence/
