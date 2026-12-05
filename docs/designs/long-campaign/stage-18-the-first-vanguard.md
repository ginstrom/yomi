# Stage 18: Keeping the first vanguard alive

Part of [the long campaign](index.md). Its source is GitHub issue #27, stage 17's follow-up: the long campaign beats the Source about one time in two, against the vision's two in three. The feature record is [`../../features/long-campaign-stage-18.md`](../../features/long-campaign-stage-18.md). The previous stage is [stage 17](stage-17-kit-and-economy.md).

## 1. Purpose and status

Stage 17 left the long campaign here (seed 1 unless marked; `docs/implementation-plans/long-campaign-stage-17/log.md`, step 08):

| Reading | Stage 17 final | Target, band or constraint |
| --- | --- | --- |
| The Source of 500, seeds 1 and 2 | **264 (53%), 256 (51%)** | **about 333 (two in three)**, the vision's measure (`index.md`) |
| The Source of 100 (out of days) | 50 (1) | report |
| Campaigns fighting the far Source (of 500) | 280 and 280; 264 and 256 win | report |
| First vanguard's win rate at threat 7; 9; 20 | 0.99; 0.97; 0.87 | report; not to fall |
| `Kit at 10` main-hand mean | 1.97 | 2.0 target (met within a seed's noise); not to fall below 1.90 |
| Workshop at level 10; runes worn at 10 | 0.8; about 0 | accepted (stage 17 Q3 a) |
| Days; heroes dead | 1,127; 6.7 | report |
| `one`, `company`, `rl10`; days; heroes dead | 234, 234, 382; 262; 1.0 | the bands (`bands.md`): must hold |

This design traces how the failed half ends (§4) and finds:

- **The failed campaigns never reach the Source.** Of 200 traced campaigns (seed 1), 104 beat the Source, 94 ended with the company fallen, 2 ran out of days and **none lost the encampment**. 110 fought the far Source and 104 won it: only 6 of the 96 failures fought it at all.
- **A campaign is won when its first vanguard lives.** All 85 campaigns whose first vanguard was never wiped beat the Source. Of the 115 whose first vanguard was wiped, 19 recovered (17%).
- **More than half the failures are a lone company's one lost battle.** 52 of the 96 fell with exactly one wipe: the ready-made party, alone in the company, with no reserve and no guard, lost one battle and the campaign ended. 20 of them on day 28 or 29 at the Bandit Camp at threat 3 (the party of three at level 3: BC3's cell, about 0.91 a battle); 16 around day 190 in ring 7 (mostly the Wolf Pack, at levels 7); 14 around day 400 in ring 9 (the Ogre Camp and the Salamander Pool, at levels 9 and 10, the hall at 3, one party allowed).
- **The rest fall in ring 9 with guards.** 42 fell after several wipes, the hall at 4 or 5: 25 began with the first vanguard's wipe at threat 9, and 28 ended with a vanguard of five wiped at threat 9 again.
- **The first vanguard steps into each new ring at its own level.** `nextTarget` takes any nest whose threat is no higher than the party's lowest level, so the first fight of a band is at level equal to threat: of the failures' first wipes, 55 of 96 were at lowest level equal to the threat, 19 below it (§4.4).

It proposes (ranked by expected effect, then risk to the bands):

| Change | Kind | Prototype (the Source of 200 long campaigns, seed 1; trace 104) |
| --- | --- | --- |
| **V1** The careful margin: with the Source far, `nextTarget` takes a nest of threat 3 to 7 only at the party's lowest level less 1, and of threat 9 or more only at less 2, while such a nest is left; else today's choice | **simulated player** (long only) | margin 1 everywhere: **127**; margin 1, then 2 from threat 9: **136 (68%)** |
| **V2** The careful company keeps three recruits in reserve once the party is full | simulated player (long only) | with margin 1: **116** (worse than 127), out of days 3 → 19: **rejected** |
| **V3** The vanguard marches on the Source at level 19, not 18 | simulated player; changes what `long` measures (Q3) | not prototyped; the Source decides 9 to 12 campaigns of 200 |
| **Rules** Rule levers: Wolf Pack 7 and Ogre Camp 9 counts or blocks; seasoned recruits below hall 4 | **game rules** (Q1 b) | not prototyped; they reach `rl10` and `company` |

**What this stage can move, said plainly.** V1 alone reads 136 of 200 in the prototype, about 340 of 500 if it holds: the vision's two in three, by the simulated player's choice and no rule. One seed of 200 has a standard error of about 7 campaigns, so the plan measures it on 500 from both seeds before claiming the target. The early bands cannot move (V1 is gated by the far Source, as stage 12 step 07's lowest-threat rule is).

**Status:** done (see [Implementation notes](#implementation-notes)); approved by the user 2026-12-06. Answers: Q1 (c), V1 as the simulated player's margin, game rules only as a fallback (not needed); Q2 recorded in `simulator.md`; Q3 the ready level stays 18; Q4 two in three met at 320 of 500 on both seeds, outright at 333; Q5 the reserve withdrawn, recorded in `levers.md`.

## 2. Scope

**In:**
- **V1, the margin:** `nextTarget` (`scripts/campaign/targets.ts`), gated to the far Source as stage 12 step 07's lowest-threat rule is, so `--near-source` campaigns, the 50-campaign hash and the early bands are untouched.
- **V3, the ready level** (only on Q3's answer): `SOURCE_READY_LEVEL` in `scripts/campaign/record.ts` or the `long` measure's flag.
- The measurement and the docs (`bands.md`, `simulator.md` "Campaigns", `game.md` "Scaling", `levers.md`).

**Out:**
- V2, the reserve: prototyped and rejected (§4.6).
- Any rule of the game (Q1 b) unless the user answers Q1 (b) or (c).
- The early bands and their player (stage 17 Q2's follow-up, the loot in `one`, stays a follow-up).
- The workshop at level 10 and the runes at 10 (accepted, stage 17 Q3 a).
- UI and scenes: none.

## 3. Requirements

- **S18-R1** (V1). With the Source far (above `NEAR_SOURCE`'s threat), `nextTarget` takes its choice (threatened site, raided route, nearest) among the nests it would take today that are of threat 1 or 2, or of threat at most the party's lowest level less `carefulMargin(threat)` (1 for threats 3 to 8, 2 from 9); when none such is left, it chooses exactly as today (the nests at threat ≤ lowest level, then the lowest threat left). With the Source near, the choice is today's exactly.
- **S18-R2** (V2) withdrawn: the reserve prototype lowered the Source (§4.6).
- **S18-R3** (V3, conditional on Q3). The long campaign's ready level is 19.
- **S18-R4.** The record and the printed summary keep their lines; a report-only line counts the first vanguard's wipes by threat (`First vanguard wiped: threat 3 n, 7 n, 9 n, ...`), since the Source is decided by it (§4.3).
- **S18-R5.** No game rule, save shape or event shape changes (unless Q1 b or c).

### Acceptance criteria

- **S18-A1.** The 50-campaign check's hash is identical (`459aaf71…a913`) and the refactor guard is unedited: V1 cannot reach `--near-source`.
- **S18-A2.** The Source of 500 from seeds 1 and 2 reaches 320 or more on both (two in three within noise, Q4); 333 on both meets it outright. Short of 320 is stop rule (c) (§6.2).
- **S18-A3.** The first vanguard's win rate at 7 and 9 is not more than 0.02 below 0.99 and 0.97 (at 20 reported, Q3); `Kit at 10` mean at least 1.90; out of days at most 5 of 100; encampment lost at most 2 of 100.
- **S18-A4.** Domain tests cover R1 (near and far; threats 3, 9 and 12 against the margins; a careful nest left and none left) and R4's line.

## 4. Current system and diagnosis (inspected and measured)

### 4.1 How the trace was made

A scratch script (`diag.ts`, outside the tree; §8 Evidence) runs `runCampaign` exactly as `simulate.ts` does (`--campaign --log none`, seed 1, campaign `i` seeded `1 + i × 1000`), so its first 200 campaigns are `long`'s first 200. For each it writes the outcome, days, wipes, the hall's level, every lost battle (day, threat, encounter, role, party levels) and the vanguard's level every tenth battle. Run on main `b4a6307c` (runlog #1209, 39.5 min under outside load). It reads 104 of 200 (52%), against `long` 500's 264 (53%): the same campaigns.

### 4.2 How the campaigns end (observed)

| Outcome | Campaigns of 200 | Days (mean) |
| --- | --- | --- |
| Beat the Source | 104 | 1,565 |
| Company fallen | 94 | 616 |
| Out of days | 2 (40 and 38 wipes: later vanguards dying in ring 18) | 6,047 |
| Encampment lost | **0** | — |

110 campaigns fought the far Source (109 at the lowest level 18, one at 16); 104 won it. 12 battles at the Source were lost, 11 by the first vanguard; 5 of those campaigns recovered. **The Source fight costs about 3% of campaigns; never reaching it costs 45%.**

### 4.3 The first vanguard decides (observed)

| First vanguard's first wipe | Campaigns | Beat the Source | Fallen | Out of days |
| --- | --- | --- | --- | --- |
| never wiped | 85 | **85** | 0 | 0 |
| threat 3 (Bandit Camp, day 28–29, levels 3, 3, 3) | 20 | 0 | 20 | 0 |
| threat 2, 4 | 2 | 0 | 2 | 0 |
| threat 7 | 16 | 0 | 16 | 0 |
| threat 9 | 50 | 6 | 44 | 0 |
| threat 12 | 6 | 3 | 3 | 0 |
| threat 15 | 8 | 5 | 3 | 0 |
| threat 18 | 2 | 0 | 1 | 1 |
| the Source (20) | 11 | 5 | 5 | 1 |

Recovery after the first vanguard falls is 19 of 115 (17%), and none from a wipe at threat 9 or lower before the hall's level 4 (§4.5). The replacement parties are recruits two levels below the best hero left (`recruitLevel`, from hall 4) or at the hall's level (below it), and lose again where the vanguard lost: 299 guard wipes in all (126 at threat 9, 91 at 15, 70 at 12), nearly all in campaigns that won anyway.

### 4.4 Where in the ring (observed and inspected)

`nextTarget` (`scripts/campaign/targets.ts`) takes the nearest nest with threat ≤ the party's lowest level (after threatened sites and raided routes), so a party at level 9 fights threat 9's Ogre Camp at once. The failures' first vanguard wipes by lowest level less threat: −4: 3, −2: 10, −1: 6, **0: 55**, +1: 13, +2: 9. The negative ones are the lowest-threat-left fallback (stage 12 step 07) or a recruit dragging the lowest down. The encounters: Ogre Camp 22, Bandit Camp 21 (20 at threat 3), Wolf Pack 14, Salamander Pool 11, Bandit Company 6, the Source 6. Party sizes at the failures' first wipe: 5 (38), 3 (30), 4 (18), 2 (7), 1 (3); the threes and fours are mostly the hall at 1 or 2 (party limit 3, 4: `GUILD_HALL_LEVELS`).

### 4.5 The lone company (observed and inspected)

`wipeParty` (`src/game/company.ts`) ends the campaign (`fallen`) when no hero is left in any party or the reserves. Until the hall's level 4 the company fields one party (`maxParties`), and the careful company never hires a reserve: `visitGuildHall` fills the party's empty places, and `formGuard` hires only for a guard the hall allows. So **every lost battle before hall 4 ends the campaign**: 52 of the 96 failures (26% of all campaigns), on day 220 on average, 1.8 recruits hired.

| The lone company's one wipe | Campaigns | Day | Levels | Hall |
| --- | --- | --- | --- | --- |
| Bandit Camp, threat 3 | 20 | 28–29 | 3, 3, 3 | 1 |
| ring 7 (Wolf Pack 12) | 16 | 171–522 | mostly 7, 7, 7, 7 | 2–3 |
| ring 9 (Ogre Camp 7, Salamander Pool 6) | 14 | 374–508 | mostly 10, 10, 10, 10, 9 | 3 |
| other | 2 | — | — | — |

The hall keeps up to `MAX_RESERVES` (4) heroes besides the party, within the company limit (7 at hall 1), at `RECRUIT_COST` (10 gold) each and no upkeep (`src/game/guildHall.ts`). A reserve forms a new party at the encampment when the last is wiped (`wipeParty`, `reformed`). A real player who keeps one recruit in reserve is not ended by one battle.

### 4.6 The prototypes (observed; they guide the design, not its acceptance)

Each ran the trace script on a scratch copy (`P_MARGIN`, `P_MARGIN9`, `P_RESERVE` environment flags), 200 campaigns from seed 1, the same seeds as the trace:

| Reading (200, seed 1) | Trace (main) | Margin 1 | Margin 1 + reserve 3 | Margin 1, 2 from 9 |
| --- | --- | --- | --- | --- |
| **Beat the Source** | 104 | 127 | 116 | **136** |
| Fallen; out of days; encampment | 94; 2; 0 | 70; 3; 0 | 65; **19**; 0 | 63; 1; 0 |
| First vanguard never wiped | 85 | 109 | 93 | 122 |
| Its first wipe at threat 3; 7; 9; 20 | 20; 16; 50; 11 | 5; 9; 49; 22 | 5; 14; 62; 20 | 5; 7; 46; 17 |
| Lone company's one-wipe falls | 52 | 20 | 6 | 16 |
| Fought the far Source; won | 110; 104 | 143; 127 | 124; 116 | 147; 136 |
| Battles lost at the Source | 12 | 27 | 22 | 20 |
| Days (all campaigns, mean) | 1,164 | 1,407 | 2,017 | 1,388 |
| Heroes dead in won battles | 7.1 | 6.3 | 5.8 | 6.2 |
| Run (scratch store) | #1209 | #1 (24 min) | #2 (37 min) | #3 |

Read:
- **The margin works where it was aimed.** Threat 3's day-28 falls go 20 → 5 and ring 7's 16 → 7–9; more campaigns reach the Source (110 → 143–147).
- **A second level of margin in ring 9 and beyond adds 9 more** (127 → 136) at no cost in days (1,407 → 1,388).
- **The reserve hurts.** It ends almost every lone-company fall (52 → 6), but the reformed parties of recruits rarely recover, lose again and again (out of days 3 → 19, 2,017 days), and the gold they cost comes before the vanguard's kit: its first wipes at 9 rise 49 → 62.
- **The Source is now the second loss.** More campaigns arrive, and the arrivals are weaker on average: lost Source battles 12 → 20–27, about 9 campaigns of 200 lost there. That is V3's room.
- **What the trace cannot read:** `Kit at 10`, the first vanguard's win rates and the cost line are the summary's; the plan reads them on `long` with `yomi-measure`.

### 4.7 A cause of the game or of the simulated player? (inferred from §4.2 to §4.6)

- **The deaths are the per-battle risk of a party at its own level, multiplied by how many such battles it fights alone.** The first vanguard's per-battle win rates are high (0.99, 0.97 at 7, 9), but it fights many battles at level equal to threat, and before hall 4 one loss ends everything.
- **A careful player does what the simulated player does not:** they do not step into a new ring at level equal to its threat when a lower nest is left. V1 makes the simulated player more like the careful one the vision measures, and changes no rule. Keeping reserves (V2) looked like the second such choice, but the prototype shows it does not pay (§4.6).
- **The game's rule levers exist** (WP7 reads 319 in the expected kit, the lowest ring cell; OC9 465), but they move `rl10` (ring 7's and 9's kinds spawn into it at threats 7 and 9, `levers.md`), and the cells are report-only. They are held for Q1 (b).

### 4.8 The levers considered

| Lever | Kind | Expected effect | Risk to the bands | Bands it could move |
| --- | --- | --- | --- | --- |
| V1 margin (1, then 2 from 9) | player, long only | +32 of 200 in the prototype (104 → 136) | none early (gated: the hash cannot move); days +20%; kit at 10 to be read | none (`long` report figures only) |
| V2 reserve | player, long only | −11 of 200 against margin alone; out of days ×6 | — | none: rejected |
| V3 ready 19 | player; what `long` measures | at most the ~9 of 200 now lost at the Source, less what more ring-18 battles cost | more battles at 18, where later vanguards die; days | none |
| Wolf Pack 7, Ogre Camp 9 counts | rule | the ring-7 and -9 first wipes | **`rl10`** (370–420, 382 now), `company` | `rl10`, `company`, the WP/OC cells |
| Seasoned recruits below hall 4 (`SEASONED_HALL` 4 → 2) | rule | recovery after a wipe | `one`, `company`, `rl10` | all early bands |
| The far Horror (`SOURCE_HORROR_STATS`) | rule | at most the 3% at the Source | SGK20 (report) | none |

## 5. Design

### 5.1 V1: the careful margin (R1; simulated player)

In `nextTarget`, after `upTo` (proposed):

```ts
/** With the Source far, the levels the careful party keeps above a nest's threat while such a nest is left (stage 18). */
export const CAREFUL_MARGIN = 1
export const CAREFUL_MARGIN_FAR = 2
export const CAREFUL_FAR_FROM = 9
export const carefulMargin = (threat: number) => (threat >= CAREFUL_FAR_FROM ? CAREFUL_MARGIN_FAR : CAREFUL_MARGIN)

const far = source !== null && source.threat > NEAR_SOURCE.threat
const careful = far ? upTo.filter((l) => l.threat <= 2 || l.threat <= lowestLevel(members) - carefulMargin(l.threat)) : upTo
const pick = careful.length > 0 ? careful : upTo
```

`pick` replaces `upTo` in the threatened-site, raided-route and nearest choices; the fallback (`upTo` empty: the lowest threat left) is unchanged. The guard's own choice (`guardChoice`) is unchanged: guards train on any nest at their level. Threats 1 and 2 are exempt because the ready-made party starts at level 1 with threat 1 and 2 nests around it.

Invariants: with `--near-source` the result is identical for every input (the far test fails); the function draws nothing.

### 5.2 V2: the reserve (withdrawn)

Prototyped (§4.6) and withdrawn: a reserve keeps the company alive but not winning, and its gold slows the vanguard's kit. Recorded so a later stage does not try it again without a reason.

### 5.3 V3: the ready level (R3; conditional, Q3)

`SOURCE_READY_LEVEL` 18 → 19, or `long`'s measure flag `--ready-level 19`. Run only if V1 leaves the Source of 500 below 320 on either seed, and only on the user's answer, because it changes what `long` measures.

### 5.4 The record line (R4)

`CampaignRecord.firstWipe?: { threat: number; day: number }` (report only), set in `wipe` when the wiped party is the vanguard and no vanguard wipe came before; the summary prints `First vanguard wiped: threat 3 n, 7 n, 9 n, ...; never n` after the `First vanguard's cost:` line. `scripts/simulate.test.ts` covers it with a scripted campaign.

### 5.5 What is not changed, and why

- **No game rule** (Q1): the cells and `rl10` are the user's; the diagnosis finds the gap in the simulated player's choices.
- **The early player:** V1 is gated by the far Source, as stage 17's loot was by `--near-source`, so the early bands measure the player they were tuned on.
- **The guards' choices and the refill rule** (stage 15's `FILL_BEFORE_THREAT`): the trace finds guard wipes mostly in campaigns that won.

### 5.6 Versions, assets and docs

- `SAVE_VERSION`, `LOG_SCHEMA_VERSION`: unchanged (no game state, no event shape).
- Balance: `bands.md` (`long`'s "Now" line), `levers.md` (a stage 18 line, the reserve's negative result included), `simulator.md` "Campaigns" (the margin, the new line), `game.md` "Scaling" (stage 18's history).
- The manual: unchanged (no rule or screen). Sprites, sounds: none.

## 6. Balance and measurement

### 6.1 The bands

**The bands are the user's and do not move.** V1 cannot reach a `--near-source` campaign or a cell, so the early bands are read from the 50-campaign check being identical, as in stage 17. If the hash moves, the step stops and the cause is found before anything is measured.

### 6.2 Keep rules

Each change is measured on `long` 100 from seed 1 after the 50-campaign check, then kept or reverted:

- **V1a (margin 1 from threat 3)** then **V1b (2 from threat 9)**, each measured on `long` 100 seed 1. Each is kept if the Source of 100 rises by at least 4 over the state before it (50, then V1a's), the first vanguard's win rate at 7 and 9 does not fall by more than 0.02 (the rate at 20 is read, not kept on: the margin sends weaker vanguards there, §4.6), `Kit at 10` mean stays at least 1.90, out of days at most 5 and encampment lost at most 2. A rise of 1 to 3 is read on seed 2 (`long` 100) before deciding.
- **Stop rules:** the plan stops for the user if (a) the 50-campaign hash moves; (b) a change would be kept but takes `Kit at 10` below 1.90 or out of days above 5 of 100; (c) after V1 the Source of 500 is below 320 on either seed (then V3 and Q1 (b) come back to the user with the figures; nothing is tuned past this); (d) the Source of 500 is 320 to 332 on either seed: reported as within noise of two in three, and the user decides whether V3 is tried; (e) a `long` 500 run passes 60 minutes (a hang, not a result).
- **Reported, not kept on:** days, heroes dead, recruits, the workshop and runes at 10, the loot line, the first wipe line, guard wipes.

### 6.3 The order of measuring (`yomi-measure`, one run at a time)

1. **Baseline:** cite stage 17 step 08 (`long` 100: 50; 500: 264, 256) and this design's trace (#1209).
2. **V1a, then V1b:** the 50-campaign check (identical); `long` 100 seed 1 each; seed 2 if §6.2 asks.
3. (V2 is not run.)
4. **R4's line:** the 50-campaign check (identical).
5. **Final:** `long` 500 from seeds 1 and 2 (`--log none`), `long --waiting` (the waiting check: income campaigning above waiting); `standard` is not run while the hash is identical.
6. **V3** only on Q3 and stop rule (c).

**Run times:** `long` 100 took 4 to 8 minutes alone in stage 17; this trace ran 200 in 40 minutes under outside load (3x). `long` 500 is 15 to 30 minutes alone; start it detached (`running.md`).

## 7. Verification

| Rule | Layer |
| --- | --- |
| R1 (the margin, far and near) | domain (`scripts/campaign/targets` tests in `scripts/simulate.test.ts`: a world with nests at the party's level and a level below; near-source returns today's choice) |
| R4 (the first wipe line) | domain (`scripts/simulate.test.ts`) |
| A1 (the early player untouched) | the 50-campaign check and the refactor guard, unedited |

`npm test` passes. No scene or e2e test: nothing in the game changes.

**Play script** (the dev build, `?seed=42`; inferred, as the change is the simulated player's and no rule moves): start a new game and walk to the first Bandit Camp at threat 3 with the party at level 3; hover Auto-resolve and note the estimate (about 0.9 to win, the BC3 cell); level once on a goblin nest (`level 4 all` stands in) and hover again. The difference is what V1 has the careful player wait for. Note it in the implementation notes, marked inferred.

**Done when** the tests pass, the bands hold (the identical hash), V1a and V1b are kept or reverted by §6.2, the final measures are recorded and the docs are current.

## 8. Open questions and assumptions

**Questions for the user** (each has a recommended default, which the design is written to):

- **Q1. Which side closes the gap: the simulated player, the game's rules, or both? (blocks the plan)**
  - (a) **The simulated player's margin (V1).** No rule changes; the early bands cannot move; prototype 104 → 136 of 200 (68%).
  - (b) Rules: one foe fewer, or a weaker block, at the Wolf Pack 7 and the Ogre Camp 9 (the two encounters that end most campaigns; WP7 reads 319 in the expected kit, OC9 465). Moves `rl10` (382, band 370–420) and likely `company` through the spawns at 7 and 9; the cells are report only. Not prototyped.
  - (c) Both: V1, then (b) as a trial only if the Source of 500 stays below 320.
  - **Recommended: (a), with (c)'s fallback.** The trace finds a careful player's choice, not the game, missing: the failed half dies stepping into rings 3, 7 and 9 at its own level, alone.
- **Q2. Accept that the long campaign's player is more careful than the early one? (does not block)**
  - The early bands' player keeps today's rule (and leaves the loot, stage 17 Q2). The long one would take loot and keep a margin.
  - **Recommended: accept, and record it in `simulator.md`;** aligning the early player is the open follow-up of stage 17 Q2, with the early bands at stake.
- **Q3. The ready level for the Source (V3). (blocks V3 only)**
  - (a) **Keep 18;** report the Source's rate at 20 (it may fall below 0.87 as weaker vanguards arrive).
  - (b) Trial 19 if V1 leaves the Source of 500 below 320 (stop rule c); it changes what `long` measures and lengthens campaigns.
  - **Recommended: (a), with (b) as the stop rule's fallback.**
- **Q4. Two in three on one seed or both? (does not block)**
  - **Recommended: both seeds at 320 or more counts as met within noise (one seed of 500 has a standard error of about 11); 333 on both is met outright.** Below 320 on either is stop rule (c).
- **Q5. The reserve (V2) is withdrawn on its prototype. (does not block)** Recommended: record the negative result in `levers.md`; no further trial.

**Assumptions** (non-blocking, recorded):
- **A1.** "Two in three" is the Source of 500 from seed 1 (and seed 2, read together), as stage 17 read it.
- **A2.** The trace and the prototypes ran outside the tracked tree, each change behind an environment flag (`P_MARGIN`, `P_MARGIN9`, `P_RESERVE`); the plan measures with `yomi-measure`. The trace reproduces `long`'s figure (104 of 200 against 264 of 500).
- **A3.** 200 campaigns are noisy (a 52% share has a standard error of about 3.5 points); the prototypes guide the order, the keep rules decide.
- **A4.** A careful player does not step into a new ring at its own level while lower nests are left; that needs no rule.

**Risks:**
- **Longer campaigns.** The margin makes the vanguard wait for spawns at lower threats; days and out-of-days may rise (§6.2's limits).
- **The kit at 10.** More battles at lower threats bring more loot and gold per level, but a slower level; the trace cannot read the kit, and the keep rule holds it at 1.90.
- **The Source fight.** More, weaker vanguards arrive; the rate at 20 may fall below 0.87 while the share beating the Source rises. It is reported, and V3 is its lever.
- **The measure's two players** widen: the long campaign's player now differs from the early one in loot and the margin. `simulator.md` says so.

**Evidence** (outside git, in the worktree's ignored `logs/s18-design/`): `diag.ts` (the trace script), `an.py` (its analysis), `diag-s1-200.jsonl` (runlog #1209, the trace on main), `proto-targets.ts` and `proto-hall.ts` (the scratch copy's two changed files, `P_MARGIN`, `P_MARGIN9`, `P_RESERVE`), `margin1-s1-200.jsonl`, `m1r3-s1-200.jsonl` and `m1m9-s1-200.jsonl` (the prototypes; runlog #1 to #3 of the scratch copy's own store, as it is not a git tree).

## Implementation notes

Built as six steps (`docs/implementation-plans/long-campaign-stage-18/`; every figure is in its `log.md`, seed 1, `long` of 100 campaigns unless marked, one simulation at a time; the decisions are in `docs/features/long-campaign-stage-18.md`). The rules are in `docs/reference/game.md` ("Scaling") and `docs/reference/simulator.md` ("Campaigns"). Step 05 (the rule-lever fallback) was skipped: the measures met two in three outright. `SAVE_VERSION` 37 and `LOG_SCHEMA_VERSION` 27 did not move; no band, rule, scene, sprite or sound changed, and the manual is unchanged.

**What was built and kept.**
- **W, the first-wipe line:** `CampaignRecord.firstWipe` (`{ threat, day }`), set by `noteFirstWipe` in `wipe` before the wipe counters rise, and the summary line `First vanguard wiped: threat 3 n, ...; never n` (`firstWipeLine`), report only; absent with `--near-source`, so the refactor guard's records keep their keys.
- **V1, the careful margin:** with the Source far, `nextTarget` takes a nest of threat 3 or more only at the party's lowest level less `carefulMargin(threat)` (`CAREFUL_MARGIN` 1; `CAREFUL_MARGIN_FAR` 2 from `CAREFUL_FAR_FROM` 9; threats up to `CAREFUL_FREE_THREAT` 2 free) while such a nest is left, else today's choice; never with `--near-source`.
- **Not built:** V2 (withdrawn, Q5), V3 (the ready level 19) and the rule levers: stop rules (c) and (d) never fired.

**The trials** (`long`, 100 from seed 1).

| Change | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | `Kit at 10` mean | First wipes at 9 (never wiped of 100) | Outcome |
| --- | --- | --- | --- | --- | --- |
| Start (stage 17 step 08) | 50 (1) | 0.99; 0.97; 0.87 | 1.97 | 50 of 200 (85) | |
| V1a, margin 1 | 64 (1) | 0.99; 0.97; 0.83 | 1.96 | 24 (55) | kept: the Source +14, every other clause met |
| V1b, margin 2 from threat 9 | 70 (0) | 1.00; 0.97; 0.90 | 1.96 | 22 (62) | kept: +6 on V1a |

**The guard references.** The 50-campaign hash stayed `459aaf71...a913` (21 of 50, 257 days) at steps 01 to 04, so the early campaigns were not re-run; the refactor guard was unedited and green.

**The final figures** (step 04, `long` 500 from seeds 1 and 2, against stage 17's).

| Reading | Stage 17 | Stage 18 |
| --- | --- | --- |
| The Source of 500 (out of days; encampment lost), seed 1; seed 2 | 264 (6); 256 (3) | **349** (3; 0); **360** (5; 0) |
| At the Source at 20 | 280; 280 | 377; 401 |
| `Kit at 10` mean | 1.98; 1.99 | 1.97; 1.98 |
| First vanguard at 7; 9; 20 | 0.99; 0.96; 0.86 (seed 1) | 1.00; 0.97; 0.86 (seed 1); 1.00; 0.98; 0.83 (seed 2) |
| Cost line at 7; 9 | 0.08; 0.13 | 0.04; 0.09 |
| Days; heroes dead | 1,211; 7.0 | 1,419; 6.3 (seed 1) |
| Waiting check | 2.9 against 0.8 | 3.4 against 0.8 |

**Item 3 (the vision's two in three), stated plainly:** 349 of 500 (69.8%) and 360 (72.0%) beat the Source, met outright (333 on both) and past two in three on both seeds. First wipes: 122 and 104 of 500 at threat 9, 294 and 303 never wiped. Seed 2's `long` 500 ran 1h05m against the 60 minute stop rule (e) under machine load and finished normally; the user accepted it as timing only.

**Play (step 06; inferred, as the change is the simulated player's and no rule moved).** Dev build at `?seed=42`, driven headless: a new game, `level 3 all auto`, a Bandit Gang (`spawn bandit_camp 32 36`, threat 3) and the party at 31,36. The Auto-resolve button read `Auto-resolve (win 85%, a hero dies 50%)`; its hover: "Estimate from 40 trial battles with the AI playing your side: it wins about 85% of them, and a hero dies in about 50% (the 15% lost, and 35% won with a hero dead): Delwyn about 45%, Aldric about 25%, Brenna about 15%; 0.8 heroes lost on average. Your own play may do better." After `level 4 all auto` (standing in for a level on a goblin nest) it read `Auto-resolve (win >95%, a hero dies 20%)`; hover: "... it wins over 95% of them, and a hero dies in about 20% (all in battles won): Delwyn about 20%, Aldric about 5%; 0.2 heroes lost on average. Your own play may do better." The step is what V1 has the careful player wait for: at threat 3 a level 3 party's win chance is 85% (the design's 0.9) with a hero dying half the time, a level 4 party's over 95%. No defect found.

**Follow-ups.**
- The early player's loot and margin (stage 17 Q2, now wider): the early bands are tuned without either.
- The first vanguard at 20 sits at 0.83 to 0.86 (reported, Q3); 24 and 20 of 100 first wipes still fall at ring 9.
