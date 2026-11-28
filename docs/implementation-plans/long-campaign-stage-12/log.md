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
