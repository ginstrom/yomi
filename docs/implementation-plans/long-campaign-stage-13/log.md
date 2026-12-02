# Log: long campaign, stage 13

Runs, trials, hashes and review summaries, by step. The plan is [`index.md`](index.md).

## Guard references

| Step | 50-campaign hash | Note |
| --- | --- | --- |
| start | `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` | stage 12 step 06 (23 of 50, 285 days) |
| 01 | identical to start | 23 of 50, 285 days; gold at the end 85, Mind runes with no caster 0.0 (runlog-less run, `logs/guard-50.*`) |
| 03 | identical to start | 23 of 50, 285 days (#493, 107 s at load about 30) |
| 04 (a) | `de82ebf52d1aecf205e7a1d60389c82950f2f1e66d361cab0c32b8a81d8841d0` | trial A at `09711f4`, moved (not a reference): 24 of 50, 290 days (#561, 16 s) |
| 04 (b) | `de82ebf52d1aecf205e7a1d60389c82950f2f1e66d361cab0c32b8a81d8841d0`, identical to (a) | `TIER_TWO_LEVEL` 3 at `d0e333d` (#568, 23 s): no early 50-campaign post reaches 3 |
| 04 B | `63b7967b95db5f729caa531e8a184fbeaba754f23a68e2516673114becdf26d3` | trial B on (b) (#571, 16 s): 25 of 50, moved (not a reference) |
| 05 | identical to 04 B | #585, #591 (after the main merge) |
| 06 | `d133d6de1a0542edaf05a774d508526c3e6c8e278cf67f126310797eb2e80f41` | rest share at `deec45c` (#601, 14 s): 20 of 50, 257 days, 197.3 hp healed in 11.4 camp days; moved (not a reference) |
| **07 (reference)** | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` | the Horror 64 at `6591e76`, re-recorded with the guard (#610, 27 s): 20 of 50, 257 days. Steps 08 to 10 must leave it **identical** |

## Step 01: the baseline and the record fields

Code commit `a2c8b97` (tree clean when measured; seed 1). Guard: `GUARD_RECORDS` gained the four fields (`goldAtEnd` 82, 76, 83, 68, 15; the rest 0), `GUARD_EVENTS_SHA256` unchanged. 50-campaign hash identical (23 of 50, 285 days). Every figure equals stage 12's closing figure, so play is unmoved.

| Measure | Figure | Band | In band | Now | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 220; 295 days, 19.3 battles, 1.2 dead | 215 to 250 | yes | 220 | 0 |
| `company` (500) | 220; 295 days, 1.1 dead | 220 to 260 | yes (on its floor) | 220 | 0 |
| `rl10` (500) | 360; 493 days, 35.2 battles, 1.5 dead | 370 to 420 | no, out by 10 (accepted at stage 12) | 360 | 0 |
| `long` (100) | Source 2; 710 days | report | n/a | 2, 710 | 0 |
| `long-one` (100) | Source 3; 644 days | report | n/a | 3, 644 | 0 |
| `long --waiting` (100) | Source 2; income 1.8 a day campaigning, 0.9 waiting at home: waiting earns less | report | n/a | same | 0 |

C6 readings, `long` (100): post level 2.2, workshop 1.5, infirmary 1.5; `Kit at 10` main-hand tier fighter 1.1, archer 1.1, mage 1.0 (mean 1.07), runes worn 0.0 (forge-ready, 2 of 30: fighter 2.1, archer 1.5, mage 1.0); tier-2 bought 2.0; gold on gear 200, forging 458, sales 811; `goldAtEnd` 220; camp days 50.5 (531.6 hit points healed); `mindRunesUncast` 0.0; goldOnMaterials 0; runesExchanged 0.0; Source 2 of 100. `Kit at 15` (4 campaigns): fighter 2.5, archer 2.0, mage 1.0. Walking 651.4 days, 153.6 walking home. `long-one`: `goldAtEnd` 348, Mind runes with no caster 0.1, Kit at 10 tier 1.0 each, Walking 582.8 (167.4 home). `rl10` `Kit at 10` (366 campaigns): tier 1.0 each role, 0.0 runes; goldAtEnd 97; tier-2 bought 0.4. `one`/`company` `goldAtEnd` 86.

Wall times (loaded: other worktrees running tests and browser runs; load averages 5 to 47, peak at 18:31 during `rl10`): `one` 389 s (156 expected), `company` 386 s (159), `rl10` 1240 s (350), `long` 226 s (69), `long-one` 200 s (59), `long --waiting` 297 s (97). An earlier attempt was stopped at 2x for `one` (312 s at load about 30, no figures); the coordinator raised the stop to 5x while other worktrees are busy, and the rerun passed it everywhere. Logs: `logs/s13-01-{one,company,rl10,long,long-one,long-waiting}.txt` (gitignored).

Step 01 outcome: engineer sonnet, reviewer opus, clean, 1 round (three non-blocking fixes). Gates #381 `npm test`, #384 build; review #426 `npm test`, #432 50-campaign check identical, #435 build; fixes #439 `npm test` (#437 timed out under load, same tree).

Step 02 outcome: engineer sonnet, reviewer opus, clean, 2 review rounds. Gates #447 `npm test`, #453 build, #454 50-campaign check (hash identical), #467 `npm test` after fixes; review runs #456, #458, #460, #463, #464, #470. One battleEngine "previews the flanking and hit chance" flake in #456, fixed on stage-12-fixes step 01; this branch gets the fix when main has it.

## Step 03: the trading post's screen

Code only in `src/scenes/` (`TradingPostScene.ts`, `goodsView.ts`, new `runeExchange.ts`), `src/testHook.ts` and `e2e/encampment.test.ts`; no simulator file. 50-campaign check #493: hash identical (`ce0eb94e…4133b6`), 23 of 50, 285 days. Gates: `npm test` #484 (two unrelated domain timeouts at load about 40, both files green alone in #491), build #492, focused e2e #479 (15 passed). Full `npm run test:browser` #494: 182 passed, 12 timed out at load about 43 in files this step does not touch but one (`encampment`'s guild hall test); rerun one file at a time #508 (10 passed), then #513 (saves, passed); `character`'s "takes a tier-2 node" times out at 60 s alone too (#515), and at HEAD without this step's change (#518), so it is load, not this step.


Step 03 outcome: engineer opus, reviewer opus, clean, 1 review round (four non-blocking fixes). Gates #484/#491 and #519/#520 `npm test` (load timeouts rerun alone), #492 build, #493 50-campaign check (hash identical), #479 trading post e2e, #494/#508/#513 full browser (load timeouts rerun; #515/#518 the tier-2 node test times out at HEAD too); review #523 `npm test`, #524 trading post e2e, #527 layout shots; fixes #530 focused, #531 `npm test` (3112 passed), #533 encampment e2e (35 passed).

## Step 04: materials and tier 2 in the simulator

The refactor guard's `it` is under `it.skip` from `09711f4` (C7's comment); the fixture is unedited. Each trial is measured by the four brief (seed 1), against step 01's figures.

### Trial (a): trial A, buildings buy the post's materials short (kept)

Code commit `09711f4` (C3's `purchasable`, `buyAndRaise`, every building step through it, `hallErrand` on `purchasable`). 50-campaign hash `de82ebf5…8841d0` (#561): 24 of 50, 290 days. Kept: the approved rule. `goldOnMaterials` > 0 in `long` (96), so the buying is wired.

| Measure | Figure | Band | In band | Step 01 | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 237; 296 days, 20.1 battles, 1.2 dead | 215 to 250 | yes | 220 | +17 |
| `company` (500) | 231; 297 days, 1.2 dead | 220 to 260 | yes | 220 | +11 |
| `rl10` (500) | 368; 522 days, 36.9 battles, 1.7 dead | 370 to 420 | no, out by 2 | 360 | +8 |
| `long` (100) | Source 1; 797 days | report | n/a | 2, 710 | −1, +87 days |

`Trade:` line: `one` 0.42 partners contacted, 0.00 routes opened; `company` 0.42 contacted, 0.00 routes (no walk to a contact moved: the post stays below 4 in the early campaigns, 1.3 at the end). `rl10`: 0.65 contacted, 0.18 routes opened.

C6 readings, `long` (100): post level 3.2 (step 01: 2.2), workshop 1.8 (1.5), infirmary 1.4; `Kit at 10` (29 campaigns) main-hand tier fighter 1.1, archer 1.1, mage 1.0, mean 1.07 (1.07), runes worn 0.1, 0.0, 0.0 (forge-ready 1 of 29); tier-2 bought 7.1 (2.0); gold on gear 605 (200), forging 219 (458), sales 939 (811); `goldOnMaterials` 96 (0); `goldAtEnd` 151 (220); camp days 49.3 (50.5; 495.2 hit points healed); `mindRunesUncast` 0.1; runes exchanged 0.0; Source 1 of 100 (2). `Kit at 15` (3 campaigns): fighter 3.0, archer 2.3, mage 1.0. `rl10` `Kit at 10` (381 campaigns): tier 1.0 each role, 0.0 runes; materials 42 gold, `goldAtEnd` 99, tier-2 bought 0.9, post 2.6. `one`/`company`: materials 23 gold, `goldAtEnd` 72, post 1.3, workshop 0.8, gold on gear 2 and 3. No `out of days` campaign in any run.

Wall times (loaded: another worktree's browser tests and a PR pre-flight; load averages 6 to 37; stop raised to 5x by the coordinator): `one` 518 s (156 expected), `company` 304 s (159), `rl10` 1454 s (350), `long` 146 s (69); all rc 0, within 5x. Logs: `logs/s13-04a-{one,company,rl10,long}.txt`, `logs/s13-04a-times.txt` (gitignored).

### Trial (b): `TIER_TWO_LEVEL` 3 on top of (a) (kept)

Code commit `d0e333d` (S13-A3's test; the post's level texts read `TIER_TWO_LEVEL`). Gates: `npm test` #565 (3118 passed, the guard skipped, the policy snapshot green), build #567. 50-campaign hash identical to (a)'s (#568). Kept: the approved rule.

| Measure | Figure | Band | In band | Step 01 | Change from (a) |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 237; 296 days, 20.1 battles, 1.2 dead | 215 to 250 | yes | 220 | 0 |
| `company` (500) | 231; 297 days, 1.2 dead | 220 to 260 | yes | 220 | 0 |
| `rl10` (500) | 365; 524 days, 37.0 battles, 1.7 dead | 370 to 420 | no, out by 5 | 360 | −3 |
| `long` (100) | Source 1; 762 days | report | n/a | 2, 710 | 0, −35 days |

`one` and `company` are byte-for-byte the same campaigns as (a) (their post ends at 1.3; none reaches 3 before the Source). `Trade:` line: `one` and `company` 0.42 contacted, 0.00 routes; `rl10` 0.65 contacted, 0.17 routes; `long` 0.80 contacted, 0.52 routes (a: 0.43).

C6 readings, `long` (100): post 3.2, workshop 1.8, infirmary 1.4; `Kit at 10` (28 campaigns) fighter 1.1, archer 1.1, mage 1.0, mean 1.07 (step 01 1.07, (a) 1.07), runes worn 0.1, 0.1, 0.0; tier-2 bought 6.3 ((a) 7.1); gold on gear 525 (step 01 200, (a) 605), forging 182, sales 861; `goldOnMaterials` 97; `goldAtEnd` 152; camp days 49.8 (492.9 hit points healed); `mindRunesUncast` 0.1; Source 1 of 100. `Kit at 15` (2 campaigns): fighter 3.0, archer 2.0, mage 1.0. `rl10` `Kit at 10` (379 campaigns): tier 1.0 each, 0.0 runes; tier-2 bought 0.9, post 2.6, gold on gear 80, materials 42, `goldAtEnd` 101. No `out of days` campaign.

**Trial B's trigger holds:** gold on gear (525) is above step 01's 200, but the `Kit at 10` mean (1.07) is not above step 01's (1.07).

Wall times (load averages 12 falling to 2; another worktree's browser run at the start): `one` 304 s, `company` 214 s, `rl10` 468 s, `long` 76 s; all rc 0, within 5x (and all but `one` within 2x). Logs: `logs/s13-04b-*.txt`, `logs/s13-04b-times.txt`.

### Trial B: the post to tier 2 first, the other buildings' buying after the gear (kept)

Change set: in (5) the post is raised with buying only up to `TIER_TWO_LEVEL`, then the post, workshop, infirmary and Lodge from the stock alone; a new step 7b after the gear raises the four again with buying. Tests: "buys tier 2 before buying a building's materials, once the post sells tier 2 (trial B)" (red under A), "raises the post to tier 2 with its materials bought before the gear (trial B)", and the home-visit test's figures moved to B's ([3, 2, 1], 0 on materials, steel grade 3; trial A's in its comment). Simulator tests #570, `npm test` #572 (3120 passed, the guard skipped, the policy snapshot green). 50-campaign hash `63b7967b…df26d3` (#571): 25 of 50.

**Kept:** `long`'s `Kit at 10` mean is 1.23, above (b)'s 1.07 (the keep rule).

| Measure | Figure | Band | In band | Step 01 | Change from (b) |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 238; 296 days, 20.1 battles, 1.2 dead | 215 to 250 | yes | 220 | +1 |
| `company` (500) | 233; 297 days, 1.2 dead | 220 to 260 | yes | 220 | +2 |
| `rl10` (500) | 370; 511 days, 36.6 battles, 1.6 dead | 370 to 420 | yes, on its floor | 360 | +5 |
| `long` (100) | Source 1; 918 days; 2 out of days | report | n/a | 2, 710 | 0, +156 days |

`Trade:` line: `one` and `company` 0.42 contacted, 0.00 routes; `rl10` 0.64 contacted, 0.14 routes; `long` 0.94 contacted, 0.59 routes. No `out of days` in the early runs; `long` has 2 of 100 (none in (a) or (b)), not an early run, so no stop rule, but a reading for the reviewer.

C6 readings, `long` (100): post 3.3, workshop 1.8, infirmary 1.4; `Kit at 10` (34 campaigns) fighter 1.2, archer 1.4, mage 1.1, mean 1.23 ((b) 1.07), runes worn 0.3, 0.4, 0.1 (forge-ready 1 of 34); tier-2 bought 8.2 ((b) 6.3); gold on gear 717 (525), forging 846 (182), sales 1325; `goldOnMaterials` 61 (97); `goldAtEnd` 142 (152); camp days 56.8 (49.8; 612.6 hit points healed); `mindRunesUncast` 0.1; Source 1 of 100. `Kit at 15` (5 campaigns): fighter 3.0, archer 2.0, mage 1.7. `rl10` `Kit at 10` (383 campaigns): fighter 1.0, archer 1.1, mage 1.0, 0.0 runes; tier-2 bought 0.8, post 2.5, materials 33, `goldAtEnd` 99.

Wall times (load averages 1.4 to 3; unloaded): `one` 170 s, `company` 190 s, `rl10` 381 s, `long` 116 s; all rc 0, within 2x. Logs: `logs/s13-04B-*.txt`, `logs/s13-04B-times.txt`.

### Trial C: the buy errand, on top of B (reverted)

Change set (uncommitted, reverted): `buyErrand(game, party)` as C3 states (no held site threatened; every member's main hand tier 1 with a tier 2 of its family; the stock's gold pays for the post's raise to `TIER_TWO_LEVEL`, its materials bought level by level by `purchasable`, plus tier 2 grade 1 of each main hand), in `decide`'s `errand()` after `hallErrand` under `world.threatened.length === 0`, with four tests (true at the gold and not a gold less; the raise and its copper counted; false with a tier 2 main hand; false while a held site is threatened). Simulator tests #573 (245 passed). 50-campaign hash identical to B's (#574): no early 50-campaign party affords the errand.

**Reverted:** `long`'s `Kit at 10` mean is 1.23, the same as B's 1.23 (fighter 1.2, archer 1.4, mage 1.1 in both); the keep rule asks a rise of at least 0.2.

| Measure | Figure | Band | In band | Change from B |
| --- | --- | --- | --- | --- |
| `one` (500) | 238; 296 days, 20.1 battles, 1.2 dead | 215 to 250 | yes | 0 (same campaigns; days 296) |
| `company` (500) | 233; 297 days, 1.2 dead | 220 to 260 | yes | 0 |
| `rl10` (500) | 371; 510 days, 36.5 battles, 1.6 dead | 370 to 420 | yes | +1 |
| `long` (100) | Source 3; 957 days; 2 out of days | report | n/a | +2, +39 days |

`Trade:` line: `one`/`company` 0.42 contacted, 0.00 routes; `rl10` 0.64, 0.14; `long` 0.96, 0.62.

C6 readings, `long` (100): post 3.3, workshop 1.8, infirmary 1.4; `Kit at 10` (33 campaigns) 1.2, 1.4, 1.1, mean 1.23, runes 0.3, 0.4, 0.1; tier-2 bought 8.4; gold on gear 733, forging 1075, sales 1513; `goldOnMaterials` 61; `goldAtEnd` 163; camp days 59.1 (623.2 hit points healed); `mindRunesUncast` 0.0; Source 3 of 100. `Kit at 15` (6): 2.8, 2.0, 1.7. `rl10` `Kit at 10` (383): 1.0, 1.1, 1.0, 0.0 runes.

Wall times (load averages 1.4 to 3.2): `one` 165 s, `company` 171 s, `rl10` 426 s, `long` 105 s; all rc 0. Logs: `logs/s13-04C-*.txt`, `logs/s13-04C-times.txt`.

### Step 04's kept state

Trial A, (b) and trial B kept; trial C reverted. Against step 01: `one` 238 (+18), `company` 233 (+13), `rl10` 370 (+10, on its floor), `long` Source 1 of 100 (−1) in 918 days (2 out of days). `long` Kit at 10 mean 1.23 (1.07), gold on gear 717 (200), tier-2 bought 8.2 (2.0), post 3.3 (2.2), `goldAtEnd` 142 (220), camp days 56.8 (50.5). Kept hash `63b7967b…df26d3`. Every early band is in; `one` days 296 and `company` 297 sit at the days band's top (297).

Step 04 outcome: engineer opus (resumed by a second opus after a usage-limit stop), reviewer opus, clean after 1 review round (one documentation fix: `simulator.md`'s "one policy" home-visit list still gave trial A's order; now B's, with 7b). Gates: engineer #561, #565, #567, #568, #570 to #574; review #575 (the two `long` timeouts traced), #576 `npm test` (3120 passed, the guard skipped), #577 50-campaign check (`63b7967b…df26d3`, identical). `long`'s 2 out of days under B (campaigns 85 and 89 of seed 1) are slow play, not a policy loop: both run to day 6,000 with 109 and 129 battles, the hall at 5, the post at 6; materials bought stop by day 1,000 (45 and 165 gold in all); after the vanguard is wiped near day 3,000 the company's level 5 recruits are wiped and replaced about every 100 days (22 and 28 wipes, 129 and 163 recruits), the gold refilling the ranks, so the company never falls (stage 12's headline had 3 such on seed 2). Records: on this case-insensitive disk `logs/s13-04B-*` and `logs/s13-04b-*` are the same files, so (b)'s logs were overwritten by B's; (b)'s figures stand on the record only. The manual's tier-2 level is step 10's; its table names §9 "The trading post" and the facilities table but not the "Tiers" paragraph ("Only a level 4 trading post sells them", line 642).

## Step 05: runes matched to the company

Code commit `b287227` (C4: `rollRunes` with `kinds`, `usableRunes`, `takeRunes` passing it; both callers roll after `rewardVictory`; `exchangeForSockets` first in `runecraftGear`, after its no-workshop return). The guard stays skipped, its fixture unedited. Gates: `npm test` #581 (3132 passed, the guard skipped, the policy snapshot green), build #580, e2e `battle.test.ts` #582 (31 of 32; the auto-resolve A9 estimate-timing test failed once and passed alone, #583: not the end of a battle), world and character victories #584. 50-campaign hash `63b7967b…df26d3` (#585): **identical** to step 04's kept hash (25 of 50, 0 exchanges): no early campaign loses its last caster before a roll, nor holds a pair of unused runes with an empty socket and a workshop.

| Measure | Figure | Band | In band | Step 04 kept | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 238; 296 days, 20.1 battles, 1.2 dead | 215 to 250 | yes | 238 | 0 |
| `company` (500) | 233; 297 days, 1.2 dead | 220 to 260 | yes | 233 | 0 |
| `rl10` (500) | 370; 509 days, 36.6 battles, 1.6 dead | 370 to 420 | yes, on its floor | 370 | 0 (−2 days) |
| `long` (100) | Source 3; 877 days; 1 out of days; 3.3 dead | report | n/a | 1, 918 days, 2 out of days | +2, −41 days |

C6 readings, `long` (100): post 3.3, workshop 1.8, infirmary 1.4; `Kit at 10` (35 campaigns) fighter 1.2, archer 1.4, mage 1.1, mean 1.23 (step 04 1.23), runes worn 0.3, 0.4, 0.1 (forge-ready 1 of 35); `Kit at 15` (5): 3.0, 2.0, 2.0; tier-2 bought 7.8 (8.2); gold on gear 689 (717), forging 645 (846), sales 1253; `goldOnMaterials` 61 (61); **runes exchanged 2.0** (0.0); `goldAtEnd` 141 (142); `Runes: 21.5 found, 3.1 bought and 1.7 fused a campaign, 168 gold on runes; 1.1 sockets filled at the end`; camp days 53.8 (56.8; 602.6 hit points healed); **`mindRunesUncast` 0.0** (0.1); Source 3 of 100. `Trade:` 0.94 contacted, 0.50 routes opened. `rl10`: `Kit at 10` (383) 1.0, 1.1, 1.0, 0.0 runes; materials 33, `goldAtEnd` 99, exchanged 0.0, 0.2 sockets filled. `one`/`company`: materials 22, `goldAtEnd` 72, exchanged 0.0, 0.0 sockets filled; `Trade:` 0.42 contacted, 0.00 routes. `mindRunesUncast` 0.0 in every run; no `out of days` in the early runs.

Wall times (load averages 1.1 to 3.8; unloaded): `one` 178 s, `company` 186 s, `rl10` 376 s, `long` 89 s; all rc 0, within 2x. Logs: `logs/s13-05-{one,company,rl10,long}.txt`, `logs/s13-05-times.txt`.


Step 05 outcome: engineer opus, reviewer opus, clean, 1 review round (no blocking finding, no fix). Gates: engineer #578, #580, #581, #582 to #585; review #586 `npm test` (3132 passed, the guard skipped), #587 50-campaign check (`63b7967b…df26d3`, identical), #588 build, #589 e2e victories and runes (11 passed). Judged: the exchange's pair (the first two held `UNUSED_RUNES` of the highest rank holding two, in `RUNE_IDS` order) and its stop when the gold refuses, no lower rank tried, follow the step's "stop for a socket when `exchangeRuneRefusal` refuses" (the design's "while the gold pays" allows either reading). Moving the roll to just after `rewardVictory` changes no stream: `takeRunes` draws only `lootRng(battleSeed)`, fresh per battle, and nothing moved past it draws (`autoAdvance`, `noteMarks`, trophies), so the hash holding is consistent with 0 exchanges and no early campaign rolling casterless before a workshop could use the kind. The `--trading-post` routes test going from 4 to 8 campaigns is a sample fix, not a masked regression: per campaign (scratch, this worktree) a level 4 start opens 1, 0, 0, 1, 1, 1, 3, 5 routes against its own post's 0, 0, 0, 2, 1, 0, 0, 0; with the exchange switched off for the comparison, 1, 0, 2, 1, 1, 1, 4, 1 against the same 3, so the first four's tie is one perturbed long campaign (campaign 2) and the 8 hold 12 against 3 (11 against 3 without the exchange). The e2e A9 estimate-timing failure (#582: the "playing" probe saw a finished 40-of-40 estimate) is the order-dependent race stage-12-fixes step 03 fixed (`64f3246`, merged to main in PR #15); this branch lacks it, so it shows here until main is merged in. Non-blocking, left: the exchange does not weigh the embedding's fee, so a high-rank rune exchanged when the gold then refuses its fee leaves the socket empty where a bought Lesser might have filled it (not measured: step 04 recorded no sockets-filled figure to compare `long`'s 1.1 with).

## Step 06: rest scaled to maximum hit points

Code commit `deec45c` (C5: `REST_SHARE` 10, `DRESSING_SHARE` 5, `naturalHealing`; the two constants and `camp.ts`'s re-export gone). Merge gate before the step: `npm test` #590 (3144 passed), 50-campaign hash `63b7967b…df26d3` (#591), both held. Gates after: `npm test` #600 (3148 passed, the guard skipped, the policy snapshot green), build #594, e2e `world.test.ts` + `exchange.test.ts` #599 (70 passed), 50-campaign hash above (#601). The refactor guard and its records are untouched.

| Measure | Figure | Band | In band | Step 05 | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 214; 263 days, 19.4 battles, 1.1 dead | 215 to 250 (days 243 to 297, dead 2.0 or fewer) | **no, out by 1** (days, dead in band) | 238 | -24 |
| `company` (500) | 216; 263 days, 1.1 dead | 220 to 260 | **no, out by 4** | 233 | -17 |
| `rl10` (500) | 357; 471 days, 35.5 battles, 1.5 dead | 370 to 420 | **no, out by 13** | 370 | -13 |
| `long` (100) | Source 0; 807 days; 0 out of days; 3.7 dead | report | n/a | 3; 877 days; 1 out of days; 3.3 dead | -3, -70 days |

Camp days and hit points healed: `one` 11.3 days, 197.3 hp; `company` 11.3, 197.9; `rl10` 25.4, 614.7; `long` 16.9, 523.8 (step 05: 53.8 days, 602.6 hp). Rest heals more a day, so the party camps far fewer days and the campaign ends sooner; no `out of days` in any run. This is a step 07 case: days below 243 are not reached (one is 263), but the three early scores are below their floors, so the band movement is to be offset there (design: `REST_SHARE` up).

C6 readings, `long` (100): post 3.2, workshop 1.6, infirmary 1.4; `Kit at 10` (37 campaigns) fighter 1.1, archer 1.4, mage 1.1 tiers, runes worn 0.2, 0.5, 0.2 (no forge-ready); `Kit at 15` (2): 2.0 tiers, 1.3, 1.5, 2.0 runes; gold on gear 598, forging 427, sales 1084; `goldOnMaterials` 66 (61); `runesExchanged` 1.3 (2.0); `goldAtEnd` 145 (141); `mindRunesUncast` 0.0; runes 18.8 found, 2.2 bought, 1.2 fused, 112 gold, 0.5 sockets filled; `Trade:` 0.95 contacted, 0.62 routes opened. `rl10` `Kit at 10` (363): 1.0, 1.1, 1.0 tiers, 0.0 runes.

Wall times (load 1.3 to 3.3): `one` 148 s, `company` 150 s, `rl10` 353 s (overlapped `long` for 97 s by the measure agent's mistake, which cost it about nothing), `long` 84 s alone (97 s overlapped, byte-identical output); all rc 0, within 2x. Logs: `logs/s13-06-{one,company,rl10,long}.txt`, `logs/s13-06-long-overlap.txt`.

Bands moved out; none tuned (step 07).

Step 06 outcome: engineer sonnet, reviewer opus, findings fixed in 1 review round (`6a57ba9`). Two findings, both non-blocking in effect but fixed: (1) S13-A6's test built a level 10 warrior with 69 maximum and asserted `Math.ceil(max / 10)` etc., mirroring the code, so it did not check A6's 89 → 9, 18, 30, 89; it now levels Aldric to 10 (89) and asserts the figures literally; the 5-max hero's cursed ring is now followed by `clampHp` (hp had stayed at 24 over a 5 maximum) and a day's `rest` heals it 3 to 4; the `as never` on the ring's icon is gone (`'ring'` is an `ItemIcon`). (2) `WorldScene.onCamp`'s doc comment still said "a hit point each": reworded to `rest`'s share. Gates: review #602 `npm test` (3148 passed, 1 skipped: the guard; policy snapshot green), #603 build, #604 e2e idle healing and "shows Camping" (2 passed); no simulation code changed, so no 50-campaign rerun (hash stays `d133d6de…2e80f41`). Judged: the seeded-session re-record (`worldMap.test.ts`, 146 → 126 turns) is the healing rule alone: at `00e66f3` with only `naturalHealing` set back to 1 and the dressings to 3 (scratch worktree), the old `SESSION_TURN` 146 and SHA `c93b37ca…3fa3962` pass. "Shows Camping" still covers Camping then Idle after one Next day: the camp order rests first, then `autoHeal` casts only while a wound is at least the cheapest heal (6), so from 4 hp the day ends at 32 of 35 (4 heals, 3 left), where the old rule's 1 a day left 30 for 5 heals; from 7 the day ends whole. That is `autoHeal`'s existing no-overheal rule (unchanged, out of scope), not a bug. Figures match `logs/s13-06-*.txt` line for line (and `logs/guard-50.txt` for row 06; its 197.3 hp equal to `one`'s is a coincidence of the two runs); camp days fell 26.9 → 11.3 (`one`) and 53.8 → 16.9 (`long`) as rest heals more a day. The manual's Camp line, idle line (115) and infirmary are listed in step 10's table.

## Step 07: the retune and the guards

Starting point (step 06's brief, trial 0; not re-run): `one` 214 (band 215 to 250, out by 1), `company` 216 (220 to 260, out by 4), `rl10` 357 (370 to 420, out by 13, and **below A7's 360 floor**); days 263 (243 to 297) and heroes dead 1.1 (2.0 or fewer) in band. `Trade:` in `one`/`company` 0.42 contacted, 0.00 routes (step 01: no routes either), so no contact errand is involved. Trial C: **not kept in step 04** (reverted there), so 4.2 has nothing to drop.

Offsets available for these directions in design §6: `one` below 215 has no row; `company` below 220 has (1) trial B's order, already kept in step 04, so not available, then (2) the hall's purchases left out of trial A; `rl10` below 360 has none (a stop, A7). Order: `one`/`company` first, so trial 1 is `company`'s offset (2).

### Trial 1 (`s13-07-t1`): the hall's purchases left out of trial A (reverted)

Change: `hallErrand` back to `canAfford(world.stock, cost)` for the hall's next level, and `visitGuildHall` raising with `upgradeGuildHall` from the stock alone (no `buyAndRaise`). Everything else as step 06's head `8dc4aeb`.

| Measure | Figure | Band | In band | Step 06 | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 235; 287 days, 19.9 battles, 1.2 dead | 215 to 250 | yes | 214 | +21 (+24 days) |
| `company` (500) | 237; 287 days, 1.2 dead | 220 to 260 | yes | 216 | +21 |
| `rl10` (500) | 339; 489 days, 35.7 battles, 1.6 dead | 370 to 420 | **no, out by 31; below 360** | 357 | **−18** |
| `long` (100) | Source 2; 786 days; 1 out of days; 3.6 dead | report | n/a | 0; 807 days | +2, −21 days |

Other lines: `one`/`company` post, workshop, infirmary 1.3, 0.8, 0.6; materials 21 gold; `goldAtEnd` 69; camp 11.4 days (197.0 hp); `Trade:` 0.64 contacted, 0.00 routes; walking 270.3 (64.2 home); no `Kit at 10`. `rl10`: 2.4, 1.2, 1.0; gold on gear 88; materials 30; `goldAtEnd` 98; camp 25.2 days (605.8 hp); `Trade:` 0.83 contacted, 0.17 routes; `Kit at 10` (349) fighter 1.0, archer 1.1 (0.1 runes), mage 1.0.

C6 readings, `long` (100): post 3.4, workshop 1.6, infirmary 1.4; `Kit at 10` (32) fighter 1.2 (0.3 runes), archer 1.4 (0.9), mage 1.1 (0.1), mean 1.23 (step 06 1.20); forge-ready 1 of 32; `Kit at 15` (5) 2.9, 2.2, 2.0; tier-2 bought 6.0; gold on gear 555 (598), forging 448; `goldOnMaterials` 56 (66); `runesExchanged` 1.4 (1.3); `goldAtEnd` 146 (145); `mindRunesUncast` 0.0; runes 20.1 found, 1.8 bought, 1.1 fused, 104 gold, 0.7 sockets filled; camp 17.4 days (548.4 hp); `Trade:` 1.26 contacted, 0.99 routes; walking 759.8 (168.3 home). The 1 out of days is in `long`, not an early run.

Not kept: it brings `one` and `company` into band, but takes `rl10` 18 further below A7's 360 floor (the keep rule: toward the band without pushing another out). Reverted with `git checkout -- scripts/simulate.ts`. Wall times (load about 2): `one` 158 s, `company` 160 s, `rl10` 342 s, `long` 84 s; all rc 0, within 2x. Logs: `logs/s13-07-t1-{one,company,rl10,long,times}.txt`.

**Stopped** (4.4: `rl10` below 360, no offset in the design; `one` below 215 has no design offset; `company`'s only remaining offset is trial 1). Brought to the orchestrator with the options; nothing re-recorded.

### Trial 2 (`s13-07-t2`): `REST_SHARE` 12 (reverted)

The user's decision (feature record, 2026-11-30): `REST_SHARE` up, 12 then 15, at most three trials. Change: `REST_SHARE` 10 → 12 (`infirmary.ts`), on `396bebd` (step 06's code; trial 1 not in).

| Measure | Figure | Band | In band | Step 06 | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 209; 260 days, 19.4 battles, 1.1 dead | 215 to 250 | **no, out by 6** | 214 | −5 (−3 days) |
| `company` (500) | 208; 259 days, 1.1 dead | 220 to 260 | **no, out by 12** | 216 | −8 |
| `rl10` (500) | 355; 463 days, 35.6 battles, 1.5 dead | 370 to 420 | **no, out by 15; below 360** | 357 | −2 (−8 days) |
| `long` (100) | Source 0; 777 days; 0 out of days; 3.5 dead | report | n/a | 0; 807 days | 0, −30 days |

Other lines: `one` camp 11.5 days (197.0 hp; step 06 11.3), walking 242.2 (51.9 home), spawns 55.1, post, workshop, infirmary 1.2, 0.7, 0.3, `goldAtEnd` 68, `Trade:` 0.35 contacted, 0 routes; `company` the same to a decimal (camp 11.5, 197.4 hp). `rl10` camp 25.5 days (609.6 hp; 25.4), `Kit at 10` (365) 1.0 each, 0.0 runes; `goldAtEnd` 93.

C6 readings, `long` (100): post 3.2, workshop 1.5, infirmary 1.4; `Kit at 10` (28) fighter 1.1 (0.3 runes), archer 1.4 (0.9), mage 1.1 (0.2), mean 1.20 (step 06 1.20); forge-ready 0 of 28; `Kit at 15` (2) 1.3, 1.5, 1.5; tier-2 bought 8.7 (6.8); gold on gear 716 (598), forging 227 (427); `goldOnMaterials` 66 (66); `runesExchanged` 1.2 (1.3); `goldAtEnd` 127 (145); `mindRunesUncast` 0.0; runes 17.8 found, 2.3 bought, 1.0 fused, 108 gold, 0.7 sockets filled; camp 16.7 days (485.4 hp; 16.9); `Trade:` 0.83 contacted, 0.61 routes; walking 751.5 (148.1 home).

Not kept: every early score falls (none toward its band). Reverted with `git checkout -- src/game/infirmary.ts`. Wall times (load about 1.5): `one` 159 s, `company` 150 s, `rl10` 320 s, `long` 79 s; all rc 0, within 2x. Logs: `logs/s13-07-t2-{one,company,rl10,long,times}.txt` (the measuring agent was cut off by a usage limit after the runs finished; the figures above are read from the logs by the engineer). `REST_SHARE` 15 not run, on the coordinator's instruction.

### How rest moves the early scores (from the logs, no new run)

Read from `A campaign:`, `Hit points healed between battles:`, `Walking:`, `Trading post, workshop, infirmary:` and `Beat the Source:` in `logs/s13-05-*`, `s13-06-*`, `s13-07-t1-*`, `s13-07-t2-*`.

| `one` | Source | days | battles | spawns | camp days (hp) | walking (home) | post, workshop, infirmary | `goldAtEnd` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| step 05 (1 hp a day) | 238 | 296 | 20.1 | 58.9 | 26.9 (202.0) | 263.0 (60.3) | 1.3, 0.8, 0.5 | 72 |
| step 06 (a tenth) | 214 | 263 | 19.4 | 55.5 | 11.3 (197.3) | 245.7 (53.8) | 1.3, 0.6, 0.3 | 67 |
| t1 (hall from stock) | 235 | 287 | 19.9 | 57.5 | 11.4 (197.0) | 270.3 (64.2) | 1.3, 0.8, 0.6 | 69 |
| t2 (a twelfth) | 209 | 260 | 19.4 | 55.1 | 11.5 (197.0) | 242.2 (51.9) | 1.2, 0.7, 0.3 | 68 |

`rl10`: step 05 370 in 509 days (camp 56.0), step 06 357 in 471 (25.4), t1 339 in 489 (25.2), t2 355 in 463 (25.5).

- **Readiness is not what moved.** The party camps until healed (`campUntilHealed`), so it sets out whole under every rule: the hit points healed a campaign are the same, 197 to 202 in `one`, 605 to 630 in `rl10`. Only the days it takes changed: 26.9 → 11.3 camp days in `one`, 56.0 → 25.4 in `rl10`.
- **The days are what moved the score.** Fewer camp days make the campaign shorter (`one` 296 → 263), and in a shorter campaign the blight spawns fewer nests (58.9 → 55.5), the party fights fewer battles before the Source (20.1 → 19.4), and the held sites yield for fewer days (workshop 0.8 → 0.6, infirmary 0.5 → 0.3, `goldAtEnd` 72 → 67). Across the four `one` runs the score follows the days: 296 days 238, 287 235, 263 214, 260 209. Trial 1 lifted `one` by adding days another way (walking home 53.8 → 64.2: the hall errand without buying), not through rest.
- **Why a twelfth did nothing.** `naturalHealing` is `ceil(maxHp / REST_SHARE)`; at 30 to 70 maximum hit points a tenth is 3 to 7 and a twelfth 3 to 6, so the camp days barely move (11.3 → 11.5, `rl10` 25.4 → 25.5) and the days not at all (263 → 260). Trial 2's −5, −8 and −2 are within run-to-run noise (about 11 of 500 for a 43% score). A fifteenth (2 to 5) would add perhaps a camp day; getting back step 05's 27 camp days needs a share near 30, which undoes S13-R6 (a tenth) in all but name.
- **So the direction:** slower rest raises the early scores only through more days, and only at shares far above 15. Faster rest (`REST_SHARE` 8) shortens campaigns further and should lower them. `rl10` breaks the days pattern in trial 1 (489 days but 339): it fights longer and replaces more heroes (5.7 recruits a campaign), and needs the hall raised by buying.

**Stopped** again (coordinator's instruction; 4.4: `rl10` below 360 and `one`/`company` below their floors with no approved offset left). Nothing re-recorded.

### Trial 3 (`s13-07-t3`): the Blight Horror's hit points 66 → 64 (kept)

The user's decision (feature record, `b486e51`): the Horror 66 → 64 as one trial, `rl10` accepted at about 357 (below A7's 360). Change: `BLIGHT_HORROR_STATS.maxHp` 64 (`src/combat/combat.ts`), on step 06's code.

| Measure | Figure | Band | In band | Step 06 | Change |
| --- | --- | --- | --- | --- | --- |
| `one` (500) | 224; 263 days, 19.4 battles, 1.1 dead | 215 to 250 | yes | 214 | +10 |
| `company` (500) | 227; 263 days, 1.2 dead | 220 to 260 | yes | 216 | +11 |
| `rl10` (500) | 357; 471 days, 35.5 battles, 1.5 dead | 370 to 420 | no, out by 13 (accepted by the user at about 357) | 357 | 0 |
| `sg7` (500) | 0 | 0 within 40 | yes | 0 | 0 |
| `sg10` (500) | 0 | above 2 | no (0 accepted at stage 12 step 06) | 0 | 0 |
| `long` (100) | Source 0; 807 days; 0 out of days; 3.7 dead | report | n/a | 0; 807 | 0 |

Only the Source's fight moved: every other line of `one`, `company`, `rl10` and `long` equals step 06's (days, battles, spawns, camp 11.3 days and 197.3 hp, walking 245.7, levels, gold), as the Horror is met last. C6 readings, `long` (100): identical to step 06's (post 3.2, workshop 1.6, infirmary 1.4; `Kit at 10` (37) 1.1, 1.4, 1.1, mean 1.20, runes 0.2, 0.5, 0.2; `Kit at 15` (2) 2.0 each; tier-2 6.8; gold on gear 598, forging 427; `goldOnMaterials` 66; `runesExchanged` 1.3; `goldAtEnd` 145; `mindRunesUncast` 0.0; camp 16.9 days, 523.8 hp). `rl10` `Kit at 10` (363): 1.0, 1.1, 1.0, 0.0 runes.

Kept: `one` and `company` in band, days and dead in band, `rl10` at 357 as the user accepted. The policy snapshot did not move (green in #608). `encounters.test.ts`'s near-Source digest (the setups at threats 0 to 5) moved with the hit points alone, as in stage 12 step 06, and is re-recorded with the reason in its comment (`8908b368…bb3d163` → `ab96c401…23fa886`). Wall times (load about 2 to 3): `one` 187 s, `company` 204 s, `rl10` 421 s, `long` 91 s, `sg7` 18 s, `sg10` 25 s; all rc 0, within 2x. Logs: `logs/s13-07-t3-*.txt`. Gates: `npm test` #608 (3148 passed, the guard skipped), build #609.

### The re-record (the stage's one)

On `6591e76` (trial 3 kept). The refactor guard's `it` restored (the step 04 comment removed); `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` re-recorded from the five campaigns, with the reason and the old and new figures in the doc comment above `GUARD_RECORDS`. Outcomes four Source and one fallen unchanged; days 404, 393, 360, 367, 29 → 297, 297, 324, 320, 29; battles 19, 28, 22, 25, 4 → 24, 23, 21, 20, 4; camp days 31, 33, 31, 53, 1 → 16, 15, 11, 13, 1. Events `cab25ca1…7579d2` → `f8660f959ed3915be41ff717a47e8f5bc0d49937949e547940e5be93aa6c9ca6`. The 50-campaign reference `55585c22…598e7e` (#610): 20 of 50, 257 days (stage 12's `ce0eb94e…4133b6`: 23 of 50, 285 days). The policy snapshot was not re-recorded (green). Final early figures: `one` 224, `company` 227, days 263, dead 1.1 in band; `rl10` 357 (accepted by the user, below A7's 360); `sg7` 0, `sg10` 0 (as stage 12 accepted).

Step 07 outcome: engineer opus, reviewer opus, clean, 1 review round (no finding, no fix). Checked: every figure read from `running.md`'s lines in `logs/s13-07-t{1,2,3}-*.txt` with the measures' flags; trial 1 was `company`'s design offset in order, trials 2 and 3 the user's decisions (`396bebd`, `b486e51`), at most three on a band; the only code change in `8dc4aeb..9836b2b` is `BLIGHT_HORROR_STATS.maxHp` 66 → 64; with 66 put back, `encounters.test.ts`'s old digest `8908b368…bb3d163` holds; the policy snapshot unedited and green; 64 × 5.6 = 358.4 (`game.md` 358); `levers.md` 7,528 bytes. Review runs: #612 50-campaign check `55585c22…598e7e`, 20 of 50, 257 days (identical to #610); #613 `npm test` 3149 passed, the guard restored and green, so `GUARD_RECORDS` match a fresh run; #614 build.


## Step 08: the final measures

Head `224dc07` (`c3bd416` adds only the decision log), tree clean when measured; seed 1. Load averages 3 to 8, other processes sharing the machine. The five long runs took about 1.5x their expected times, under the 2x stop. 50-campaign check (#615, 15 s): `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e`, **identical** to step 07's reference (20 of 50, 257 days). Logs: `logs/s13-08-*.txt` (times in `s13-08-times.txt`).

### Bands (`standard`, 500 each)

| Measure | Figure | Band | In band | Step 07 | Stage 12 "Now" | Wall (expected) |
| --- | --- | --- | --- | --- | --- | --- |
| `one` | 224; 263 days, 19.4 battles, 1.1 dead | 215 to 250; days 243 to 297; dead at most 2.0 | yes | 224 | 220 | 242 s (156) |
| `company` | 227; 1.2 dead | 220 to 260 | yes | 227 | 220 | 215 s (159) |
| `rl10` | 357; 471 days, 35.5 battles, 1.5 dead | 370 to 420 | no, out by 13 (accepted by the user, step 07, Horror 64) | 357 | 360 | 541 s (350) |
| GR3 | 500 | at least 470 | yes | not run | 500 | 8 s |
| BC3 / BC4 | 455 / 454 | 400 to 470 / 430 to 490 | yes | not run | 455 / 454 | 9 / 8 s |
| BC5 | 494 | 420 to 490 | no, out by 4 (**accepted by the user**, step 08, unchanged since stage 12) | not run | 494 | 10 s |
| SN5 / SP5 | 451 / 475 | 410 to 480 | yes | not run | 451 / 475 | 13 / 12 s |
| SG7 | 0 | 0 within 40 | yes | 0 | 0 | 13 s |
| SG10 | 0 | above 2 | no (0 accepted at stage 12 step 06) | 0 | 0 | 17 s |

No cell moved from stage 12's "Now". No `out of days` in `one`, `company` or `rl10`. S13-A8: `goldOnMaterials` 20 (`one`), 29 (`rl10`), 66 (`long`) above 0; `runesExchanged` 0.0, 0.1, 1.3.

### C6, `long` (100, seed 1; 104 s, expected 69)

| Reading | Target | Step 01 | Step 08 | Result |
| --- | --- | --- | --- | --- |
| trading post level | at least 3 | 2.2 | 3.2 | met |
| workshop level | at least 2 | 1.5 | 1.6 | **miss, recorded for a follow-up stage** |
| `Kit at 10` main-hand tier (fighter, archer, mage; mean) | mean at least 2.0, within a tier of expected 3 | 1.1, 1.1, 1.0; 1.07 | 1.1, 1.4, 1.1; 1.20 | **miss, recorded for a follow-up stage** |
| runes worn at 10 | up | 0.0 | 0.2, 0.5, 0.2 | met |
| tier-2 items bought | up | 2.0 | 6.8 | met |
| `goldAtEnd` | down | 220 | 145 | met |
| camp days | down | 50.5 (531.6 hp) | 16.9 (523.8 hp) | met |
| `mindRunesUncast` | 0 | 0.0 | 0.0 | met |
| `goldOnMaterials` | above 0 | 0 | 66 | met |
| `runesExchanged` | 0 or more | 0.0 | 1.3 | met |
| the Source (100) | report | 2 of 100, 710 days | 0 of 100, 807 days | **recorded for a follow-up stage** (the user: finish as built) |

Also: `Kit at 15` (2 campaigns) 2.0 each; forge-ready at 10 none (0 of 37); gold on gear 598, forging 427, sales 1084; materials 66 gold; walking 780.7 days (155.2 home). `rl10` `Kit at 10` (363): 1.0, 1.1, 1.0 tier, 0.0 runes.

**Follow-ups for a later stage (the user, 2026-11-30):** the gear tier (`Kit at 10` mean 1.20 against at least 2.0, workshop 1.6 against at least 2: forging and the workshop do not reach the roster in time) and the long campaign (the Source 0 of 100 and 1 and 3 of 500). Stage 13 is finished as built.

### The long Source (500, `--log none`, report only)

| Seed | Source | Fell / out of days | Days, battles | Dead | Post, workshop | Tier 2 | `goldAtEnd` | `Kit at 10` | Reached the Source at 18+ | Wall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 of 500 | 497 / 2 | 831, 27.7 | 3.8 | 3.4, 1.7 | 7.4 | 138 | (179) 1.1, 1.3, 1.1 | 5 of 5 | about 11 min |
| 2 | 3 of 500 | 494 / 3 | 760, 26.5 | 3.6 | 3.2, 1.6 | 6.6 | 131 | (170) 1.1, 1.3, 1.1 | 6 of 6 | about 16 min |

Stage 12 measured 6 and 5 of 500.

### The waiting check (`long --waiting`, 100; 140 s, expected 97)

`Waiting check: income 1.9 a day campaigning, 0.9 waiting at home: waiting earns less` (stage 12: 1.8 against 0.9). Every other line equals the plain `long`.

Outcome: figures read from `running.md`'s lines; the engineer stopped on BC5 (stop rule) and the user accepted it and the C6 misses (decision log, `c3bd416`). `bands.md` "Now" updated (7,855 bytes).

Step 08 outcome: engineer sonnet, reviewer opus, findings fixed, 1 review round (one non-blocking fix: the bands table's "Step 07" column read "same" for GR3, BC3/BC4, BC5 and SN5/SP5, which step 07 never ran; now "not run"). Checked: every figure in this section and in `bands.md` "Now" against `logs/s13-08-*.txt` by `running.md`'s lines (all match; `Kit at 10` mean (1.1 + 1.4 + 1.1) / 3 = 1.20; `long --waiting` equals `long` but for its `Waiting check:` line; the 500 runs' wall times from the files' times); step 01's baseline figures against "Step 01"; `bands.md`'s accepted notes are exactly the user's decisions (`rl10` 357 with the Horror at 64, BC5 494, SG10 0 from stage 12), and the C6 misses are recorded as follow-ups, not accepted as met; `bands.md` 7,855 bytes; the diff touches only `bands.md`, this log, the task file and the index. Review runs: #617 50-campaign check `55585c22…598e7e`, 20 of 50, 257 days (identical to #615 and step 07's #610); #618 `npm test` 3149 passed.

## Step 09: the play script

2026-11-30, head `080eb76`, clean tree. The dev build driven in headless Chromium by Playwright, from throwaway scripts in the session scratchpad (stage 12's driver, retargeted: clicks at the scenes' probes as `e2e/driver.ts` does, console lines typed into `#yomi-debug input` as `e2e/debug.test.ts` does). `?seed=42`, 10× life speed, ready-made party, tutorial unticked, Oakvale. Values in force, read from the code: `MATERIAL_PRICE` 3, `TIER_TWO_LEVEL` 3, `REST_SHARE` 10, `DRESSING_SHARE` 5, `RUMOUR_GOLD` 10, `EXCHANGE_GOLD_PER_RANK` 5, the Blight Horror 64 HP. Each section began from a new game (localStorage cleared), but for 3, which followed 2. Every statement is marked **(observed)**, what the game showed, or **(inferred)**, my reading of it.

### 1. The wall (`stock gold 300` on day 1)

- **Goods at post 1: confirmed (observed).** The Goods filter listed, in order, `Iron: 3 gold a unit` … `Crystal: 3 gold a unit` (the eight `POST_MATERIALS`) and `A rumour of a nest: 10 gold`, and no partner's good.
- **The refusal: confirmed (observed).** The workshop is not built on a new game, so its first refusal was for level 1: `It costs 25 gold, 15 iron, more than the stock holds. The trading post sells iron at 3 gold a unit.` After buying 15 iron (Buy 5 three times: `Bought 5 iron for 15 gold.`) and building it, level 2 was refused with `It costs 40 gold, 15 stone, more than the stock holds. The trading post sells stone at 3 gold a unit.` on the encampment's panel. Post 3's refusal named copper the same way; with the copper bought and only gold short, it read `It costs 80 gold, 15 copper, more than the stock holds.`, with no note (observed), as C2 says.
- **Buying and raising: confirmed (observed).** 15 stone → workshop 2; 15 more → post 2; 15 copper → post 3. Each Buy 5 cost 15 gold, and the stock went 300 → 255 (iron) → 230 (workshop 1) → 185 → 145 (workshop 2) → 100 → 60 (post 2) → 15 (copper).
- **The budget fell short (observed): a script note, not a game defect.** The design's 300 gold assumes the workshop at 1; building it first costs 70 more (25 gold and 15 iron bought at 45). Post 3's 80 gold was refused with 15 in the stock, so I added `stock gold 65` and raised it (inferred: the script should read `stock gold 370`, or start from `facility workshop 1`).
- **Tier 2: confirmed (observed).** At post 2 the main-hand list was Iron, Yew, Wand of Sparks and Ash at plain and Fine, with no steel or ironwood. At post 3 it added Masterwork iron and **Steel** and **Ironwood** at plain, Fine and Masterwork: `Steel Longsword` 30, `Fine Steel Longsword` 90, `Masterwork Steel Longsword` 240 (details: `Damage: 1d8+5 | … | Costs 30 gold.`).

### 2. Runes

- **`hp 0 Delwyn` does not bury (observed).** The console said `Delwyn now has 0/17 hit points.`, she stayed in the party, and `hasCaster` read from the save stayed true. So the death was got from a real battle: the Goblin Raiders (threat 1, day 5), Auto-resolved and won, whose result read `Delwyn fell and will not rise again. What they carried is in the baggage.` After it `hasCaster` was false (observed; Aldric and Brenna know no spell).
- **Three wins at threat 4 or more, through the battle screen (world map Auto-resolve, which runs `BattleScene`), after `level 10 all auto` and with `goto` and `heal` between them:** Troll Lair (t4, day 5): Hawkeye Bow and a Dawn Rune; Bandit Hideout (t4, day 5): Wand of Storms and a Dawn Rune; Salamander Pool (t5, day 5): Sage's Circlet and a Lesser Life Rune. The pouch: `dawn2` 2, `life1` 1 (observed). **No Mind rune: confirmed (observed).** Three wins is a small sample; with Mind one kind of ten, three runes without one is weak evidence on its own (about 0.73 by chance; inferred); the domain tests carry the rule.
- **A first attempt was discarded (observed):** I fought the Bandit Hideout with Aldric at 33 of 89 HP at a 45% forecast, and he fell. The section was restarted from a new game; that attempt's two wins also gave `dawn2` ×2 and no Mind.
- **The exchange: confirmed (observed).** With `give mind2 2` and 24 gold, the Sell tab's `2 × Mind Rune` row offered Exchange; the panel read `Exchange Mind II`, `Give it with:` Mind II, Dawn II, `Take one of:` Ember II … Life II (the six `SHOP_RUNES`), and the confirm line `Exchange Mind II and Mind II for Ember II: 10 gold`. Confirmed: `Exchanged Mind II and Mind II for Ember II for 10 gold.`, gold 24 → 14, the pouch then `1 × Ember Rune`, `1 × Lesser Life Rune`, `2 × Dawn Rune`. The fee is 5 a rank (observed).

### 3. Healing (follows 2: no caster, no infirmary; Aldric level 10, 89 HP)

- **Natural rest: confirmed (observed).** In the field (`goto 5 33`), `hp 10 Aldric`: one Camp read `You camp a day. Mana is restored and rest heals 9 hp.` (10 → 19); Camp until healed then read `Camped 8 days: 70 hp healed (70 by rest).` (to 89). 79 HP in 9 days, 9 a day and 7 the last, as `ceil(89 / 10)` = 9.
- **Field dressings at infirmary 3: confirmed (observed).** `facility infirmary 3`, `hp 10 Aldric`: one Camp healed 18 (10 → 28), then `Camped 4 days: 61 hp healed (61 by rest).`: 79 HP in 5 days, `ceil(89 / 5)` = 18. The infirmary's panel reads `A day camped at Oakvale heals fully, and elsewhere field dressings heal a fifth of each member's hit points a day.`
- **The Camp line's words (observed):** the game's messages give the hit points, not the share. The manual's Camp line (`docs/manual/README.md` "Camping and other actions") still says `heals every hero 1 hit point`; that is step 10's change (inferred: not a defect of this stage's code).

### 4. Rumours (new game, `stock gold 500`)

- **The first rumour: confirmed (observed).** `Travellers tell of Kobold Scouts (threat 1), 8 hexes east of Oakvale.`, 500 → 490 gold, and the nest drawn on the map in the fog (the Troll Lair, rumoured eighth, is in the screenshot).
- **35 bought, then refused (observed):** in order of distance 8, 11, 11, 16, 19, 22, 26, 36, 41, 49, 52, 61 ×4, 62, 74 ×5, 87 ×5, 101 ×5, 115 ×4. Each was the nearest unsighted nest left: distances never fell, the 11-hex tie went by `world.locations` order (Goblin Reavers before Kobold Trappers), and every rumoured hex was then seen at its blight (2 near home, 3 beyond ring 3), read from the save. The 36th read `Travellers know of no nest you have not found.`, gold stayed 150. **The Source was never named or sighted** (observed: `blight_source` the only monster location unsighted at the end).
- **Defect D1 (observed):** three names that begin with "The" get an article: `Travellers tell of a The Grey Ruin (threat 15), 101 hexes east of Oakvale.`, and the same for `a The Ashen Court` and `a The Last Wyrm`. `The Red Freebooters` and `The Iron Freebooters` read right (inferred: `withArticle` in `territory.ts` leaves plural names bare but not names that already begin with "The"; the sighting messages that share it may show the same). *Reviewer: `withArticle` was written for improvement names and adds an article to any name not ending in "s"; `rumours.ts` (step 02) is its first caller with location names. The sighting message does not share it: `describeWorldEvent` hard-codes `You sight a ${event.name}` (since `f4bff84`, before this stage), which reads `You sight a Kobold Scouts` in this play log and would read `a The Grey Ruin` too.*
- **Directions (observed):** all but two read "east" (Goblin Reavers north-east, Kobold Trappers south-west). The far nests lie in rings around the east-west line, and an offset such as the Wildland Bandits' (46 columns east, 30 rows north) is about 30° above east, on the line between east and north-east (inferred: correct by the nearest-of-six rule, but a player hears "east" for nests far north and far south of the line alike).
- **Side effect (observed):** after the 35 rumours the map header read `Blighted 21% of the land known` on day 1, from 1% (inferred: rumoured nest hexes count as known land at blight 3).

### 5. A stretch of play (no debug commands)

A new game played through the day loop to a battle in the threat-5 ring, with no console line typed (observed: the play log has no `CONSOLE` line after the section's start marker). Battles by the world map's Auto-resolve; every forecast read `>95%` and every battle was won. Points spent by the build plan, by clicks (as stage 12). A careful player: the spare starting weapons sold, lair finds worn, rumours bought for the next ring at each home visit, the post's materials bought with "Buy what is short".

| Ring (threat) | First battle, day | Battles | Levels after | Main-hand tier (Aldric / Garrick / Brenna / Delwyn) | Post |
| --- | --- | --- | --- | --- | --- |
| 1 (t1) | 5 | 2 | 2 | 1 / — / 1 / 1 | 1 |
| 2 (t2) | 29 | 4 | 4 (Garrick 4) | 1 / 1 / 1 / 1 | 1 |
| 3 (t3) | 135 | 2 | 5 | Emberblade (0) from day 142 / 1 / 1 / 1 | 2 (day 113) |
| 4 (t4) | 205 | 3 | 6 | 0 / 1 / Hawkeye Bow (0) / Wand of Storms (0), from day 226 | 2 |
| 5 (t5) | **237** (Spider Nest) | 1 | 7 | 0 / 0 (a second Emberblade, day 246) / 0 / 0 | 2; **3 on day 295** |

Stage 12 step 09, against it: ring 5 first fought on **day 547**, at levels 7–8, with the post at 1 all game (observed in its notes). Here ring 5 came 310 days sooner, and the post reached 2 on day 113 and 3 on day 295 (observed).

- **Days a ring (observed):** ring 1 days 5–10; ring 2 days 29–94; ring 3 days 135–142; ring 4 days 205–225; ring 5 day 237. The gaps are walking and home visits, not searching: every nest fought in rings 2 to 5 was rumoured first, but for the Bandit Hideout (sighted on the way to a rumoured one) and the Spider Nest (sighted on a march east from ring 4).
- **Rumours (observed): 8 bought, 80 gold,** two at each of the visits on days 18, 63, 113 and 169. **They shortened the search (inferred):** stage 12 spent about 100 days a ring sweeping the fog; here no day was spent exploring until the march east into ring 5 (days 226–237).
- **Materials and buildings (observed):** hall 2 on day 18 (9 iron bought, 27 gold); post 2 on day 113 (15 stone, 45 gold); post 3 on day 295 (15 copper, 45 gold); 117 gold on materials in all. The workshop and infirmary were never built (0 on day 295), nor the Lodge or shrine.
- **Gold at each home visit (observed):** day 18: 12 gold (118 after selling 18 starting weapons for 106); day 63: 67 (97 after selling 5 for 30); day 113: 117 (132 after a sale of 15); day 169: 71; day 295: 155 (188 after 33 of sales). Iron and silver piled up: 112 iron and 82 silver on day 295, never spent past the hall (observed). Gold did not pile up: the visits left 31, 77, 27, 51 and 13 gold (observed).
- **Tier 2 (observed):** one Steel Breastplate (50 gold) for Aldric on day 295, the only purchase post 3 allowed with 63 gold left. No tier-2 weapon was bought: both fighters, the archer and the mage were holding enchanted lair weapons (tier 0 in the kit lines) by day 246 (inferred: the lairs' magic items still carry the main hand; tier 2 at post 3 matters for armour and for a party without such finds).
- **Healing (observed):** four camps of one day each: 1 HP (day 52, by rest), 6 HP (Garrick 4 and Aldric 2 at level 5, all by rest), 7 HP (1 by rest, 6 by spells) and 28 HP (4 by rest, 24 by spells). With a living healer, camps are short either way (inferred); the rest change is felt only without one (section 3).
- **Runes (observed):** 4 found, all Mind, with the mage alive (Troll Lair, Kobold Nest and Bandit Hideout each a Mind II, Spider Nest a Lesser Mind: the pouch on day 295 held `mind2` 3, `mind1` 1). None exchanged and none worn: with no workshop nothing can be set, and the mage's Wand of Storms was the only socketed main hand (inferred: the exchange only pays once the workshop is built).

### Defects and other findings

- **D1, rumour words (stage 13 code, observed):** repro: new game; `stock gold 500`; enter Oakvale; Trading Post, Buy, Goods, the rumour row; click Buy 28 times. The 28th message reads `Travellers tell of a The Grey Ruin (threat 15), 101 hexes east of Oakvale.` (also the 33rd, `a The Ashen Court`, and the 34th, `a The Last Wyrm`). Not fixed here.
- **Section 1's budget (script, observed):** see section 1; the design's play script should give 370 gold, or name the workshop's first level.
- **Outside the stage (observed, pre-existing by `git log`):** the shrine's unbuilt line reads `Once built: oakvale pushes back the blight with 3 more strength.` (lower-case name from `lowerFirst`, `encampment.ts` since `391ca73`). The map header (and the debug `stock` line) lists materials at 0 after they are spent (`Stock: gold 230, iron 0`); the encampment's own stock line leaves them out. The Sell tab and the victory lines name a rank II rune with no rank word (`2 × Mind Rune`, `Found: … Dawn Rune`; `RANK_NAMES` gives rank II none, Lesser/Greater/Grand the others) where the exchange says `Mind II`. *Reviewer: the header and the rune names predate the branch (`516705c`); the mismatch with `Mind II` is this stage's, as `runeExchange.ts` is new.*
- **Layout (observed):** the encampment's two-line refusal with the post's note sits flush on the button row (`s1-workshop-refusal.png`); it does not overlap.

### New-design candidates (nothing changed here)

1. Rumour directions in eight or with "far to the north-east", so nests either side of the east line are told apart.
2. A way to use Mind runes without a workshop, or the exchange's line saying a rune needs the workshop to be set.

### Debug commands used (sections 1 to 4 only)

Section 1: `stock gold 300`, `stock gold 65`. Section 2: `hp 0 Delwyn`, `party`, `level 10 all auto`, `locations all`, `goto troll_lair`, `goto bandit_hideout`, `goto salamander_pool`, `goto spider_nest` (forecast only), `heal`, `goto encampment`, `give mind2 2`, `stock gold 20`; the discarded attempt also `level 16 Brenna auto`. Section 3: `goto 5 33`, `facility`, `hp 10 Aldric` (twice), `facility infirmary 3`, `goto encampment`. Section 4: `stock gold 500`. Section 5: none.

### Evidence and environment

- Screenshots (not committed): `/Users/ryan/personal/yomi/.git/pr-review/long-campaign-stage-13/evidence/`: `s1-goods-level1.png`, `s1-workshop-refusal.png`, `s1-tier2-post3.png`, `s2-exchange-confirm.png`, `s2-exchange-done.png`, `S3a-camp-day.png`, `S3a-camp-until-healed.png`, `S3b-camp-day.png`, `S3b-camp-until-healed.png`, `s4-rumour-1.png`, `s4-rumour-refused.png`, `s4-rumoured-nest-map.png`; the play log `s13-09-play.log`. The scripts and copies stay in `/private/tmp/claude-501/-Users-ryan-personal-yomi/556e0e01-5c05-407a-979c-55f9b578140f/scratchpad/play/`.
- Environment: commit `080eb76`, seed 42, Vite dev server on port 5183 and Chromium's CDP on 9183, both from the scratchpad's `server.ts` under `caffeinate -i`. No browser hang and no restart; about 40 minutes of wall time. Both stopped, both ports checked free.

Step 09 outcome: engineer opus, reviewer opus, findings fixed, 1 review round (four non-blocking wording fixes in these notes: healing in section 5 had four one-day camps, not three, the day-52 camp's 1 HP left out; "rings 2 to 4" read "rings 2 to 5", as the Spider Nest is ring 5; D1's guess that the sighting message shares `withArticle` was wrong, as it hard-codes "a" (pre-existing); the encampment's stock line leaves out materials at 0, so only the map header and the debug `stock` line show them, and the rune names' missing rank is rank II's bare name by `RANK_NAMES`, mismatched with this stage's new exchange labels). Checked: sections 1 to 4 each walked with every bullet confirmed or reported, against `s13-09-play.log`'s lines and the twelve screenshots (each shows what the notes claim); section 5 has 0 `CONSOLE` lines after `=== S5 START`, and its table, gold, rumours, materials, camps and runes match the log; every note marked observed or inferred; the commit touches only `log.md`, `09-play.md` and `index.md`; runlog #619 exit 0, 3149 tests; ports 5183 and 9183 free. D1 confirmed from the code: `rumours.ts` (step 02, `d213724`) passes location names to `withArticle` (`territory.ts`), an improvement-name helper that adds "a"/"an" to any name not ending in "s"; it hits The Grey Ruin, The Ashen Court and The Last Wyrm, while The Red and The Iron Freebooters read right only by the plural rule, and the Blight Source is never rumoured. The shrine's `oakvale` (`lowerFirst`, `391ca73`) and the header's zero materials are in the branch base `516705c` unchanged. The 300 gold is a script error, not a game defect: a new game's workshop is 0 at `516705c` too, and the design's own cost table says the workshop is "built at 25 g, 15 iron"; with the workshop at 1 the script's purchases cost 295.
- D1 fixed after the play run: a rumour names a nest that begins with "The" through `midSentence` ("the Grey Ruin"), any other through `withArticle` ("a Goblin Brood"); test in `rumours.test.ts`, red then green.
- The rune exchange view fixed after the play run: it names runes through `runeName` (`RANK_NAMES`) as the Sell tab does, so rank II has no word ("Mind Rune"); unit pins updated, no e2e text pinned the exchange.

## Step 10: document

Docs only, plus two shots in `e2e/manual.shots.ts` (one new `it`); no `src/` or `scripts/` code. 50-campaign check (#628): `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e`, **identical** to step 07's reference. `npm test` #627: 3150 passed. Shots: #625 (the new `it`), #626 (retakes).

Documents changed: `docs/manual/README.md` (Next day, Camp, Fog of war with rumours, the facilities table, stock refusals, Tiers (a level 3 post), The trading post (Goods from level 1, Buy what is short, Sell and the exchange), Runes (Mind drops, the Exchange paragraph), The infirmary, the lair rune line); `docs/reference/game.md` (Trading post: materials, exchange, rumours and the Goods filter; Infirmary; Fog of war's rumours; Scaling's stage 13 section and History); `docs/reference/simulator.md` (stage 13 additions, the tuner's levers); `levers.md` (the wall lines and the stage 13 bullet, 7,952 bytes); `src/game/CLAUDE.md` (`infirmary.ts`, `loot.ts`, the scaling figures; 7,983 bytes); the stage design (Status, Implementation notes) and the stages index (row 13, the early-game guard line). `bands.md` (7,855), `running.md` (5,370) and `scripts/CLAUDE.md` (1,642) were checked and are current; root `CLAUDE.md` 6,919.

Screenshots (all in `docs/manual/images/`): new `trading-post-goods-level-1.png` (a level 1 Goods list: eight materials, the rumour row, Stone selected, "Buy 11 short for 33 gold", Buy 1, Buy 5) and `trading-post-exchange.png` (Sell tab, "Exchange Mind Rune and Mind Rune for Ember Rune: 10 gold"); retaken and kept: `trading-post.png` (the Market, steel at level 4: unchanged to the eye, retaken as the plan asks), `trading-post-goods.png` (now leads with the materials), `trading-post-runes.png` (the Goods button shows at level 4). `crafting.png` and `crafting-runes.png`, retaken in the same run, were reverted as animation noise.

Figures stated: from steps 01 to 09 above; the stage 13 section of `game.md` and the design notes state the accepted figures (`rl10` 357, BC5 494, SG10 0) and the C6 misses (kit 1.20, workshop 1.6, long Source 0 of 100) as follow-ups, claiming no target met beyond the table.

Stale-name search (`NATURAL_HEALING_PER_DAY`, `FIELD_DRESSING_PER_DAY`, "1 hit point a day", "1 HP per day", "3 a day", "3 hit points a day", "level 4 adds tier 2", "sells none", "never sells materials", "only from level 4", "Only a level 4", "Market Hall's Goods", steel at level 4) over the `CLAUDE.md` files, `.claude/`, `.codex/`, `docs/reference/`, `docs/manual/`, `src`, `scripts`, `e2e`: the hits left are stage 12 history, now marked "(3 from stage 13)", `game.md`'s own note of the replaced constants, and an accurate comment in the shots file.


Step 10 outcome: engineer sonnet, reviewer opus, findings fixed, 1 review round (one non-blocking fix: the manual named the Goods filter's third button "Buy what is short", which the game labels "Buy 11 short for 33 gold"; the text and the level 1 shot's alt now quote the label and the details line). Checked against the code: rest a tenth rounded up, at least 1 (`naturalHealing`, camping, idle and garrisoned), dressings a fifth (`restHealing`); `TIER_TWO_LEVEL` 3; `MATERIAL_PRICE` 3 for `POST_MATERIALS` and `postSellsNote`'s words; the exchange 5 × rank for `SHOP_RUNES`; `RUMOUR_GOLD` 10, never the Source, "the Grey Ruin" through `midSentence`; the Horror's 64 (358 at threat 5); Mind left out by `usableRunes`. The five trading post PNGs opened: the level 1 Goods list (eight materials, the rumour row, Stone with "Buy 11 short for 33 gold"), the exchange ("Exchange Mind Rune and Mind Rune for Ember Rune: 10 gold", 968ed86's words), and the retaken three, each showing the Goods button or the materials first (runes compared with its old image). Balance text claims only `rl10` 357, BC5 494 and SG10 0 as accepted and marks the kit (1.20), workshop (1.6) and long Source (0 of 100) missed, as follow-ups. `game.md`'s "sold tier 2 only from level 4 (3 from stage 13)" is stage 12 history in the past tense and reads right. Sizes: root `CLAUDE.md` 6,919, `src/game/CLAUDE.md` 7,983, `bands.md` 7,855, `levers.md` 7,952; no `src/` or `scripts/` code changed, so the 50-campaign hash stands (#628, identical). `npm test` #629: 3150 passed.

Overall review (opus, 2026-11-30, `origin/main...3edb5ab`, after the merge of PR #16 at `e8864cb`): clean, one non-blocking fix (`simulator.md` listed `UNUSED_RUNES` as four kinds; it is six, Rime and Wind included, as the code and its test say). Checked: the merge with PR #16 (runes still roll after `rewardVictory` and before `recordFallen` in `BattleScene.endBattle`; `hasCaster` reads `company`, which PR #16 left alone; the hall's longer refusal and the recruit pool, the forecast label and the post's Goods screen do not touch each other); no `GameState`, `Character`, `WorldState` or `BattleSnapshot` shape changed on the branch (a rumour writes the existing `sighted` and `seen`), so `SAVE_VERSION` stays 37; no engine event changed, so `LOG_SCHEMA_VERSION` stays 27; C2 to C5 as built agree with the simulator's use (`purchasable`/`buyAndRaise` on `shortfall` and `buyMaterial`, `exchangeForSockets` on `exchangeRuneRefusal`, `usableRunes` drawing once a rune); every new refusal checks before it changes anything; rumours, purchases and exchanges draw nothing; no `buyErrand`, trial 1 or `REST_SHARE` 12 left in code; no skipped test. Gates: `npm test` #630 (3169 passed), build #631, 50-campaign check #632 `55585c22…598e7e` (20 of 50, 257 days), full `npm run test:browser` #633 (199 of 204; the 5 failures were 60 s timeouts at load 24 in files the branch does not touch) and those four files rerun alone #634 (40 passed).

Overall review fix 2 (engineer, 2026-11-30, QA finding): `exchangeRuneRefusal` named runes with `runeLabel` ("The pouch holds no Ember II."), where the screens say `runeName` ("Ember Rune"); it now uses `runeName`, its test cases say "Storm Rune" and "Mind Rune" (red first), and `scenes.md`'s sample confirm line, which still read "Mind II", now reads as the screen does. Nothing in `game.md` or the manual quoted the refusals. Gates for both fixes are listed under the picker fix below.

Overall review fix 1 (engineer, 2026-11-30, QA finding): the exchange's picker buttons (three a row, 70 px wide) shrank "Ember Rune" and every rank-3 name to fit (`addPanelButton` scales a label to the width); they now go two a row (109 px) with `pickLabel` (the name without "Rune": "Greater Ember", 13 letters at 7 px and 12 over), and `runeExchange.test.ts` checks the widest label of every kind and rank fits (red before). Retaken `trading-post-exchange.png` (#635), looked at. Gates for both fixes: `npm test` #636 (8 timeouts at load 10 to 15 in files the fix does not touch; rerun #638, then #639 with a 60 s timeout, 149 passed), build #637, `npm run test:browser -- -t trading` #640 (9 passed), 50-campaign check #641 `55585c22…598e7e` (unchanged).
