# Log: long campaign, stage 17

This log holds the runs, trials, hashes and review summaries, step by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | stage 16 step 02 (B1 kept), unchanged to stage 16's end (21 of 50, 257 days); refactor guard green |
| 01 (K1 kept) | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` | identical (`logs/guard-50.jsonl`, 65 s); refactor guard green, unedited |

## Trials

| Change | Commit | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | Cost line at 7; 9 | Kit at 10 mean (F, A, M; campaigns) | Workshop at 10; end | Days; heroes dead | Early (if run) | Kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| start (stage 16 step 10; the design's trace #1094 reproduces it) | `a1372a12` | 43 of 100 (0) | 0.99; 0.96; 0.85 | 0.10; 0.13 | 1.65 (1.60, 1.71, 1.62; 65) | 1.2; 2.7 | 1,083; 6.5 | cited: `one` 234, 262 days, 1.0 dead; `company` 234; `rl10` 382 | baseline |
| K1, the loot (step 01) | `f0b72261` | 50 of 100 (1) | 0.99; 0.97; 0.87 | 0.07; 0.16 (seed 2: start 0.11; 0.15, K1 0.06; 0.14) | 1.97 (1.99, 1.95, 1.97; 72) | 0.8; 3.0 | 1,127; 6.7 | not run (hash identical) | **kept** |

## Steps

### Plan

Written 2026-12-05 against `a1372a12` from the approved design (`83fbd7f`; the user's answers Q1 (d), Q2 follow-up, Q3 (a), Q4 (a), Q5 keep 2.0). Ten steps; 02 and 03 conditional.

### Step 01: the loot (K1)

Runs (each through `yomi-measure`, one at a time, in this worktree): the 50-campaign check (65 s), `long` 100 seed 1 with K1 (`logs/s17-01-long.txt`, 358 s), then, because the cost line at 9 rose 0.03, the seed 2 pair (decision 3): `long` 100 seed 2 on the start tree (`logs/s17-01-s2-start.txt`, 320 s; K1 stashed, patch `logs/s17-01/k1.patch`) and with K1 re-applied (identical to the patch; `logs/s17-01-s2-k1.txt`, 275 s). All far under M's 30 min.

| Reading (`long` 100) | Start, seed 1 (stage 16 step 10) | K1, seed 1 | Start, seed 2 | K1, seed 2 |
| --- | --- | --- | --- | --- |
| The Source (out of days) | 43 (0) | **50 (1)** | 41 (1) | 43 (1) |
| `At the Source at 20` (fought, ready) | 45, 44 | 53, 52 | 48, 47 | 49, 49 |
| `Kit at 10` mean (F, A, M; campaigns) | 1.65 (1.60, 1.71, 1.62; 65) | **1.97 (1.99, 1.95, 1.97; 72)** | 1.55 (1.48, 1.57, 1.60; 66) | 1.98 (1.98, 1.99, 1.99; 70) |
| First vanguard at 7, 9, 20 | 0.99, 0.96, 0.85 | **0.99, 0.97, 0.87** | 0.99, 0.95, 0.68 | 0.99, 0.94, 0.84 |
| Cost line at 7, 9 (first figure; second) | 0.10, 0.13 (0.15, 0.21) | **0.07, 0.16** (0.09, 0.27) | 0.11, 0.15 (0.17, 0.27) | 0.06, 0.14 (0.08, 0.26) |
| `Kit at 15` (F, A, M) | 2.5, 2.3, 2.3 | 2.6, 2.5, 2.4 | — | 2.6, 2.4, 2.4 |
| Runes worn at 10 (F, A, M) | 0.4, 0.7, 0.5 | 0.0, 0.1, 0.0 | 0.3, 0.6, 0.4 | 0.0, 0.1, 0.1 |
| Workshop at level 10; post, workshop at the end | 1.2; post 3.1, workshop 2.7 | 0.8; post 3.9, workshop 3.0 | 1.1 | 0.5 |
| Days; heroes dead; recruits | 1,083; 6.5; 20.2 | 1,127; 6.7; 21.8 | 1,239; 7.1; 23.9 | 1,163; 6.3; 24.3 |
| Gold by source (sites, market, routes, sales) | 864, 229, 195, 1,933 | 900, 363, 487, 3,063 | 990, 262, 441, 2,357 | 929, 420, 559, 3,182 |
| `Loot taken:` | — | 97.6 items, 1,344 gold | — | 90.3 items, 1,292 gold |

Verbatim (K1, seed 1):

```
Kit at 10 (72 campaigns): fighter tier 2.0, 0.0 runes; archer tier 1.9, 0.1 runes; mage tier 2.0, 0.0 runes; expected tier 3, 2–3 runes
Kit at 10, forge-ready campaigns: none (0 of 72)
Kit at 10, main-hand mean: 1.97 (fighter 1.99, archer 1.95, mage 1.97; 72 campaigns)
First vanguard: threat 7 0.99 (800), 9 0.97 (637), 12 0.99 (555), 15 0.99 (398), 18 0.86 (7), 20 0.87 (47); later vanguards: threat 7 1.00 (7), 9 0.58 (91), 12 0.95 (84), 15 1.00 (103), 18 0.22 (74), 20 0.90 (10); guards: threat 7 0.97 (95), 9 0.74 (227), 12 0.84 (235), 15 0.74 (180), 18 0.33 (6)
First vanguard's cost: threat 7 0.07 of battles won with a hero dead, 0.09 heroes a won battle; 9 0.16, 0.27; 12 0.02, 0.02; 15 0.08, 0.08; 18 0.29, 0.50; 20 0.38, 0.85
Gold at the end: 268 a campaign; Mind runes found with no caster: 0.0 a campaign
Loot taken: 97.6 items, 1344 gold at the post a campaign
Workshop: level 2 by day 748 (64 campaigns), level 4 by day 975 (51 campaigns); at level 10: 0.8 (72 campaigns)
```

K1 seed 1 reproduces the prototype (#1096, `p-loot1-long.txt`) line for line.

**K1's working:**

1. `Kit at 10` mean rises by at least 0.15: 1.65 → 1.97, +0.32. **Met**; the target 2.0 is met (1.95 or more).
2. The Source at least 40: 50. **Met** (not in 40 to 42, so no Source case).
3. First vanguard at 7, 9, 20 no more than 0.02 below 0.99, 0.96, 0.85: 0.99, 0.97, 0.87. **Met.**
4. The cost line at 7 and 9 rises by no more than 0.02: at 7 0.10 → 0.07 (falls); at 9 0.13 → 0.16, **+0.03, above 0.02**, so seed 2 (decision 3): 0.15 → 0.14, a rise of −0.01, at most 0.01. **Met on seed 2.**
5. Out of days at most 5 of 100: 1. **Met.**
6. The 50-campaign hash identical (`459aaf71…a913`) and the refactor guard untouched (green, `GUARD_RECORDS`/`GUARD_EVENTS_SHA256` unedited). **Met.**

**Kept.** `Kit at 10` is 1.97, not below 1.90, so **step 02 (E1) is skipped** (Q1 d). Reported for the orchestrator: the workshop at level 10 fell to 0.8 (0.5 on seed 2; Q3 accepted 1.1 and the prototype's 0.8), runes worn at 10 fell to about 0 (the gold goes to tier 2 hands, the sockets wait), and seed 2's first vanguard at 9 reads 0.94 (0.95 on its start tree; the clause is read on seed 1).

**Outcome:** step 01 kept; engineer opus, reviewer opus; verdict clean after 1 review round (`npm test` #1108 on `4088e92b`).

**Outcome:** step 04 (M1) done; engineer sonnet, reviewer opus; verdict clean after 1 review round (`npm test` #1118, browser debug #1119, world #1120 on `9287f8f0`).

**Outcome:** step 05 (U1) done; engineer sonnet, reviewer opus; verdict clean after 2 review rounds (orchestrator-directed fix: the hover shows current figures via `statsIn`); `npm test` #1131 and #1135 (on `5c0c74e4`), browser debug #1132, battle #1133, review #1134.

**Outcome:** step 06 (U2) done; engineer sonnet, then opus after round 2; reviewer opus; verdict clean after 3 review rounds (round 1: exact hint tests; rounds 1 and 2: the four-line estimate hint at 840 × 560 now falls back to 12px, `fitHint`, instead of overlapping its lines; screenshots `logs/s17-06/hint-fixed-*.png`). Runs #1136 to #1146; 50-campaign hash identical (#1138); final `npm test` #1145 and browser battle #1146 on `e45b5a6e`.

**Outcome:** step 07 (U3) done; engineer sonnet, reviewer opus; verdict clean after 2 review rounds (round 1: the test now uses two parties so the points prompt shows beside Auto-resolve, plus cleanups); runs #1148 to #1157; final `npm test` #1156 and browser `e2e/world.test.ts` #1157 on `f6d63095`; screenshot `logs/s17-07/prompt-840x560.png`.

### Step 08: the final measures

Head `4c2b0200`, clean. Runs through `yomi-measure`, one at a time, `logs/s17-08-*`. 50-campaign check `459aaf71…a913`: **identical** (`guard-50`, about 25 s), so `standard` was not run: the early bands are cited from stage 16 step 10 (`one` 234, 262 days, 1.0 dead; `company` 234; `rl10` 382; GR3 500, BC3 455, BC4 454, BC5 494 accepted, SN5 451, SP5 475, SG7 0, SG10 1 accepted), all in band as there.

`long` 100 seed 1 (`logs/s17-08-long.txt`, about 500 s) matches step 01's K1 row figure for figure: 50 of 100 (1 out of days), `At the Source at 20` 53, 52; `Kit at 10` mean 1.97 (1.99, 1.95, 1.97; 72); first vanguard 0.99, 0.97, 0.87; cost line 0.07, 0.16 (0.09, 0.27); workshop 0.8 at 10; 1,127 days; 6.7 dead; 21.8 recruits. No stage 16 keep figure fails its K1 clause; nothing moved since step 01.

Verbatim from `long` 100:
- `First vanguard: threat 7 0.99 (800), 9 0.97 (637), 12 0.99 (555), 15 0.99 (398), 18 0.86 (7), 20 0.87 (47); ...`
- `First vanguard's cost: threat 7 0.07 of battles won with a hero dead, 0.09 heroes a won battle; 9 0.16, 0.27; 12 0.02, 0.02; 15 0.08, 0.08; 18 0.29, 0.50; 20 0.38, 0.85`
- `Kit at 10, main-hand mean: 1.97 (fighter 1.99, archer 1.95, mage 1.97; 72 campaigns)`
- `Loot taken: 97.6 items, 1344 gold at the post a campaign`

| R reading | Stage 16 | K1 (step 01) | Final | Kind |
| --- | --- | --- | --- | --- |
| Kit at 10 mean | 1.65 (65) | 1.97 (72) | 1.97 | K1's subject; target 2.0 met (1.95 or more) |
| Source of 100 (out of days); at 20 | 43 (0); 45, 44 | 50 (1); 53, 52 | 50 (1); 53, 52 | keep, holds |
| First vanguard 7, 9, 20 | 0.99, 0.96, 0.85 | 0.99, 0.97, 0.87 | same | keep, holds |
| Cost line 7, 9 | 0.10, 0.13 (0.15, 0.21) | 0.07, 0.16 (0.09, 0.27) | same | keep (K1 first figure) |
| Kit at 15 (F, A, M) | 2.5, 2.3, 2.3 | 2.6, 2.5, 2.4 | 2.6, 2.5, 2.4 | report |
| Workshop at 10; end | 1.2; 2.7 | 0.8; 3.0 | 0.8; 3.0 | report |
| Runes worn at 10 | 0.4, 0.7, 0.5 | 0.0, 0.1, 0.0 | 0.0, 0.1, 0.0 | report |
| Post at end | 3.1 | 3.9 | 3.9 | report |
| Days; dead; recruits | 1,083; 6.5; 20.2 | 1,127; 6.7; 21.8 | same | report |
| Gold from sales | 1,933 | 3,063 | 3,063 | report |
| Loot line | none | new | 97.6 items, 1,344 gold | report |

Item 3 (report only):

| Figure | Stage 16 step 10 | Stage 17 final |
| --- | --- | --- |
| Source of 500, seed 1 (out of days; fought at 20; at 18+) | 189 (12; 221; 218) | 264 (6; 280; 279) |
| Source of 500, seed 2 | 199 (6; 242; 238) | 256 (3; 280; 280) |
| Share fighting the Source at 20 (500) | 44%, 48% | 56%, 56% |
| Days; heroes dead (100, seed 1) | 1,083; 6.5 | 1,127; 6.7 |
| Days; heroes dead (500, seed 1; seed 2) | 1,210, 6.7; 1,223, 7.2 | 1,211, 7.0; 1,134, 6.5 |
| FH18K, BCO12K; ten ring cells above 475; SG10 | 246, 231; WP9 498, WR9 497, BC7K 482, SGK20 495, SN7K 490, SN9K 495, BCO9K 499, BW12 480, YD15 488, EW18 486; 1 | cited, not re-run (fixed kits, no battle rule changed; decision 7) |

`long` 500 seed 1 (`logs/s17-08-long500-s1.txt`, 1,622 s): kit mean 1.98; first vanguard 0.99, 0.96, 0.86 (7, 9, 20); cost line 0.08, 0.13 at 7, 9; loot 96.0 items, 1,380 gold; recruits 24.1. Seed 2 (`logs/s17-08-long500-s2.txt`, about 18 min): kit mean 1.99; first vanguard 0.99, 0.96, 0.86 at 20; cost line 0.06, 0.13; loot 95.4 items, 1,395 gold; recruits 21.1.

Waiting check (`logs/s17-08-long-waiting.txt`, about 285 s): income 2.9 a day campaigning against 0.8 waiting (stage 16: 2.5 against 0.8); holds.

Flags: out of days 1 of 100 (not above 5); no `long` 500 run past its time. Wall times: guard 25 s; `long` 100 about 8 min; 500s 27 and about 18 min. For step 10 (`game.md` "Scaling"): the history trimmed from `bands.md`: stage 16's long line (43, 189, 199; 1,083 days, 6.5 dead; kit 1.65; workshop 2.7, 1.2 at 10; post 3.1; first vanguard 0.99, 0.96, 0.85) and the `rl10` floor 357 accepted in stage 13 step 07.

Wall times against the plan: the plan expected about 150 min a `long` 500 run and 30 min for `long` 100 (tripled times); the runs took 27 min (seed 1), about 18 min (seed 2) and about 8 min (100), the waiting twin about 5 min (60 min expected), the guard 25 s (2 min). The guard run had 0 out of days (21 of 50); `long` 100 had 1.

**Outcome:** step 08 (final measures) done; engineer sonnet, reviewer opus; verdict clean after 2 review rounds (round 1: record fixes for the kit wording, stage 16 500-run days and dead, the seed 1 first vanguard figures, the index commit, the `bands.md` restatements and the wall-times line; round 2 checked by the orchestrator); `npm test` #1159 (6865fe97) and #1160 (f799ca6a); runs #1158 to #1160; `yomi-measure` outputs `logs/s17-08-*`.

### Step 09: the play script

Head `44801af8`. The dev build (Vite on port 5197, its own) in headless Chromium (Playwright over CDP), viewport 1280 × 800 unless named, every game a new game at `?seed=42`, at ten times life speed (the e2e default). Scripts, probe dumps, screenshots and the running log: `logs/s17-09/` (git-ignored; `play.log`, `scripts/`). **O** = observed (on screen or in a probe), **I** = inferred. Kept state: K1 kept; E1 and K2 skipped.

**1. The row** (`scripts/s1.mjs`, five completed new games walked to the Goblin Raiders (observe, click, race and two `early` runs) by clicks on its hex; a page-side sampler read the World probe every frame).
- O: Attack first shows at x 565 with the label `Auto-resolve (…)`; the estimate arrives 5 frames later (frames 69→74, 72→77, 65→70; the last pair from the first `early` run, whose samples and screenshot the second `early` run overwrote: `play.log` is its evidence) and the label reads `Auto-resolve (win >95%)`. In every frame sampled with the row showing (33, 16, 8, 7 and 1 frames in the five runs) Attack's x is 565, Scout's 349, Wait's 457: no button before Auto-resolve moved. Auto-resolve's centre goes 717 → 752 as its width goes 184 → 254; its left edge stays at 625 (`s1-*-samples.json`, `s1-observe-ready.png`).
- O, the race: `early` clicked Attack in the very frame it first showed (frame 182, forecast still null, label `Auto-resolve (…)`); `race` clicked it as the estimate arrived (the forecast ready at frame 77, `s1-race-samples.json`; the click one frame later, frame 78); `click` clicked it after the estimate, and the first `early` run, which waited node-side, clicked 5 frames late, after the forecast had arrived (frame 70, `play.log`). Each time the Battle scene opened at round 1 with the player in control and no result screen: a battle, not an auto-resolve (`s1-early-battle.png`, `s1-race-battle.png`, `s1-click-battle.png`).
- O: the first walk is stopped by a sighting ("Your journey stops. You sight a Kobold Scouts (threat 1).") and a second click finishes it, as `travelTo` expects.

**2. The hover's split** (`scripts/s23.mjs 2`; `hp 1 all`, then `goto` a hex beside the nest and a click to walk in, so the message line reads).
- O: at the threat 3 nests the split does **not** show, as U2 says (the split shows only when both shares are above 0, and here no trial was won) — Bandit Camp: label `Auto-resolve (win <5%, a hero dies >95%)`, forecast 40 samples, 0 wins, 40 with a death, `wonLost` 0, hover `Estimate from 40 trial battles with the AI playing your side: it wins under 5% of them, and a hero dies in over 95%: Aldric over 95%, Brenna over 95%, Delwyn over 95%; 3.0 heroes lost on average. Your own play may do better.` The Goblin Marauders (threat 3, 1 win in 40) show it.
- O, verbatim, Goblin Marauders (threat 3), `hp 1 all`: label `Auto-resolve (win 5%, a hero dies >95%)`; hover `Estimate from 40 trial battles with the AI playing your side: it wins about 5% of them, and a hero dies in over 95% (the 95% lost, and 5% won with a hero dead): Aldric over 95%, Brenna about 95%, Delwyn about 95%; 3.0 heroes lost on average. Your own play may do better.` (`s2-1280x800-t3-marauders-hover.png`)
- O: the Bandit Camp at full hit points (no `hp` command) shows the split: 2 wins of 40, both with a death, label `Auto-resolve (win 5%, a hero dies >95%)`, hover `… and a hero dies in over 95% (the 95% lost, and 5% won with a hero dead): Aldric over 95%, Delwyn over 95%, Brenna about 95%; 3.0 heroes lost on average. …` (`s2-1280x800-t3-fullhp-world.json`).
- O, verbatim, Goblin Reavers (threat 2), `hp 1 all` (the clearest mix: 18 wins of 40, all 18 with a death): label `Auto-resolve (win 45%, a hero dies >95%)`; hover `Estimate from 40 trial battles with the AI playing your side: it wins about 45% of them, and a hero dies in over 95% (the 55% lost, and 45% won with a hero dead): Aldric over 95%, Brenna about 65%, Delwyn about 60%; 2.2 heroes lost on average. Your own play may do better.` (`s2-1280x800-t2-hover.png`)
- O: Goblin Raiders (threat 1), `hp 1 all`: 40 wins, 33 with a death, 0 lost; the hover has no split (`a hero dies in about 85%: Aldric about 85%`), as U2 says (the lost part is 0).
- O: in every case the hover sits above the message line, `messageRect.y − (forecastTip.y + height)` = 8.0 px (1280 × 800 and 840 × 560).
- O, **defect D1** (below): at 840 × 560 the Goblin Reavers hover's right side is hidden under the party list at the right (`s2-840x560-t2-hover.png`).

**3. Points to spend** (`scripts/s23.mjs 3`; `level 3 all`, `goto goblin_raiders`).
- O: message `3 heroes have points to spend: click a portrait marked "+".`; every hero `canAdvance`; label `Auto-resolve (win >95%)`; the hover (three lines) sits 8.0 px above the message's top at 1280 × 800 (tip 552–952 × 571–634, message top 642) and at 840 × 560 (tip 332–732 × 331–394, message top 402); the prompt reads in full in both screenshots (`s3-1280x800-walk0-hover.png`, `s3-840x560-walk0-hover.png`). Walked in instead of `goto`, the message is "You come upon the Goblin Raiders (threat 1)." and the gap is the same 8.0 px.
- I: the known follow-up (with two parties the other party's points line stays on switching) was not re-walked; one party here.

**4. Armour class** (`scripts/s4.mjs`; `fight source_guardians 20`, then a new game and `fight goblin_raid 1`; each foe hovered, the Battle probe's `foeInfo`).
- O: the Horror: `["Blight Horror","Armour class 70, resistance 3","Blight Breath: ready","  burst 2, around itself, foes only: 8d6 blight, half on a miss","  each one hit: corroded 3 turns (−5 AC, −2 resistance, 1d4 acid a turn, no regeneration)","Claws: ready","  claw 2d8, claw 2d8, pierces 21"]`; 70 and 3 are its snapshot's `ac` and `resistance` (no status on it at round 1), as U1 as kept says (`s4-source_guardians-hover-horror.png`).
- O: the Acolyte and the Zealot: `Armour class 82, resistance 1` under the name, then their spells.
- O: the Goblin: `["Goblin","Armour class 15, resistance 1"]`; the Kobold (no resistance): `["Kobold","Armour class 20"]` — a panel for a foe with no ability (`s4-goblin_raid-hover-kobold.png`).

**5. The kit, inferred only** (`scripts/play5.mjs` and `page.ts`, stage 16 step 11's careful player retargeted: one new game at `?seed=42`, no debug command, at twenty times life speed; it fights by the world map's Auto-resolve at 80% or better, wears finds that help, spends points by the build plan, and at home sells everything in the backpacks and baggage, buys gear and two rumours, raises the guild hall and then the post to 2 if allowed, and hires. Stopped at day 485, after the third home visit; state `s5-state.json`, log `play.log` from "S5 START").
- O: the game takes each beaten nest's loot into the baggage (BattleScene's "Found: …"); the player then wears what helps. Loot taken, by day (threat; price at the post): 5 Ring of Protection (1; 20), 10 Amulet of Focus (1; 20), 26 Ring of Fortune (2; 20); 162 Sage's Circlet (2; 20), 179 Wand of Sparks (2; 15), 194 Ring of Protection (2; 20), 222 and 241 nothing (5); 330 Cloak of Shadows (3; 25), 335 Wand of Storms (3; 25), 339 Emberblade (3; 30), 379 Emberblade (5; 30), 384 Emberblade (5; 30), 394 Wand of Storms (4; 25), 399 Hawkeye Bow (4; 30), 429 Sage's Circlet (5; 20), 434 and 439 nothing (5). Runes are not baggage and not counted: Mind Runes on days 222, 241, 384, 394, 399, 434 and 439, Lesser Mind Runes on 379 and 429.

| Home visit | Day | Loot taken since the last (gold at the post) | Loot still carried and sold | All sales (with the starting backpacks' spares) | Gold before; after sales | Stone | Post |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 151 | 60 (3 items; 2 rings worn) | 20 | 126 | 120; 246 | 0 | 1 |
| 2 | 308 | 55 (3 items; a ring worn) | 35 | 65 | 266; 331 | 0 | 1 |
| 3 | 485 | 215 (8 items; some worn) | 45 | 114 | 353; 467 | 0 | 1 |

- O: against the post's level 2 (40 gold and 15 stone, 85 at 3 a unit; E1 not kept): the home rings' loot carried home sold for 20, 35 and 45 at the first three visits, under 85 each time; the loot found before each visit was worth 60, 55 and 215 had none of it been worn. The post stayed at level 1 throughout (level 1 at each visit, no "raised" message; the guild hall was raised at visits 1 and 2), and the stock never held any stone (the player built no quarry), while gold was 246 to 467 after sales. I: the post's level 2 waited on the 15 stone, not the gold (the script tries Improve only when the screen gives no refusal; the refusal text was not logged).
- I: for this player gold is not what holds the post at level 1; stone is. The loot alone reaches 85 only from the threat 3 to 5 nests (visit 3), so in the game, as in the simulator's K1, the loot is an addition to the gold rather than what opens the post's level 2. K1 changes the simulated player only; nothing here is a game change.

**Defects**

- **D1 (observed; minor, layout): at 840 × 560 the estimate's hover runs under the party list at the right and loses its right edge's words.** Steps: `?seed=42`, a new game, viewport 840 × 560, `hp 1 all`, stand beside the Goblin Reavers (threat 2) and walk in, hover Auto-resolve (label `Auto-resolve (win 45%, a hero dies >95%)`, button 404–830). Expected: the hover's words all readable. Actual: the tip is placed at x 417–817 (probe `forecastTip`), y 285–394; the party list (x 760–840, down to the footer, about y 382) is drawn over it, cutting "the AI play[ing]", "a her[o]", "won wit[h]" and more (`logs/s17-09/s2-840x560-t2-hover.png`; the probe `s2-840x560-t2-world.json`). At 1280 × 800 the same hover is whole (`s2-1280x800-t2-hover.png`). I: `layoutForecastTip` clamps x to `width − 20 − FORECAST_TIP_W`, ignoring `PARTY_LIST_W` (80); before U3 the tip sat above the button and reached the list's band only by about 11 px, so U3's lift (step 07) made the overlap whole. A short label (`win >95%`) leaves the tip at x 332–732, clear (`s3-840x560-walk0-hover.png`). Not fixed in this step; **fixed since** in `8d75cb24` ("keep the estimate's hover between the party columns", another agent's commit; `logs/s17-d1/hover-840x560.png`).
- No other defect. Not re-reported: the known follow-up (two parties, the other party's points line kept on switching).
- Not a defect (I): at threat 3 with `hp 1 all` the Bandit Camp gives no split (0 wins), so the design's case reads only where both shares are above 0: the Goblin Marauders (1 win in 40), the Bandit Camp at full hit points (2 in 40) and the Goblin Reavers at threat 2 (18 in 40).

Process: the dev server and Chromium stopped at the end (ports 5197 and 9197 free); the console warnings in `server.log` are WebGL "GPU stall due to ReadPixels" from the screenshots only, no error.

**Outcome:** step 09 (the play script) done; engineer opus, reviewer opus; verdict clean after 1 review round (record-accuracy fixes: the five `s1` runs and the first `early` run's late click, the race's frames, the runes, the split's rule and the full-HP Bandit Camp run, the gate cited); runs #1161 to #1164 (`npm test` #1164 on `95866804`'s tree); D1 found here, fixed in `8d75cb24`.

**Outcome:** step 10 (document) done; engineer sonnet/opus, reviewer opus; verdict clean after 1 review round (accuracy fixes: the home rings' wording, the seeds of the Source's figures, the post's stone marked inferred, the levers pointer and caution, the U1 line, the index hash); runs #1172 to #1174 (screenshots), #1176 (one flaky timeout), #1177, #1178 (caps) and #1179 (`npm test` on `2d2ff47c`); screenshots retaken: `battle-attack`, `battle-salamander`, `battle-dragon`, `world-confront`, new `world-estimate`.

## Verification

- Overall review: opus, clean; gates `npm test` #1180, build #1182, browser #1183 (10 load timeouts while QA ran) and its rerun #1192 (10 passed); the three non-blocking nits (the manual's "every battle lost" wording, the design's `selectParty` follow-up note on the S17-A8 e2e test, the `forecast.test.ts` wonLost test asserting a non-zero count on both paths) fixed in the stage-17 nits commit.
- U2 follow-up, the user's decision after the simulated user read "win >95%, a hero dies 80%" as contradictory: `forecastHint` now shows a one-sided split too, " (all in battles won)" or " (all in battles lost)"; the label and the two-sided bracket are unchanged. The manual, `docs/reference/game.md` and the design's notes follow. The 50-campaign hash is view-only and was not run.
