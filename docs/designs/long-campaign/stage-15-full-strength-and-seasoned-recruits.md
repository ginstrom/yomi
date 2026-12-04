# Stage 15: Full strength, seasoned recruits and the gear gap

Part of [the long campaign](index.md). Its source is stage 14's follow-ups: the design's [implementation notes](stage-14-gear-tier-and-workshop.md#implementation-notes) ("Follow-ups for a stage 15 design") and its §8 Q6, with the figures in [`../../implementation-plans/long-campaign-stage-14/log.md`](../../implementation-plans/long-campaign-stage-14/log.md). The feature record is [`../../features/long-campaign-stage-15.md`](../../features/long-campaign-stage-15.md).

## 1. Purpose and status

Stage 14 left three follow-ups (`long`, 100 from seed 1, stage 14 final):

| Reading | Stage 14 final | Target or lead |
| --- | --- | --- |
| `Kit at 10` main-hand tier, mean | **1.53** (1.5, 1.6, 1.5) | at least 2.0 |
| Workshop at the end; at level 10 | **1.5; 1.5** | at least 2 at either |
| The Source | **1 of 100**; 6 and 2 of 500 (seeds 1, 2) | the vision: about two in three |
| Threat 9 win rate | 0.57 | G2's trial read 0.71 |
| `rl10` (early, 500) | 358 | band 370 to 420, floor 357 accepted |

This design traces the long campaign battle by battle (§4) and finds:

- **G2's threat 9 lead is not a stronger vanguard.** The threat 9 figure mixes the first vanguard, which wins 0.85 a battle there, with the recruit parties that replace it, which win 0.04. G2 left the first vanguard where it was (0.84) and cut the replacements' hopeless battles from 138 to 53. There is no benefit to keep without its cost, because there is no benefit (§4.3).
- **The long Source is decided by the first vanguard's survival.** In 66 of 100 campaigns the company falls with the first vanguard, because no other party or reserve exists. Of the first vanguard's 81 wipes from threat 7 on, 35 came in a short-handed party. In 26 of those a guard stood at home, and that guard blocks the walk home to refill, though it is too green ever to reinforce (§4.4).
- **The gear and the workshop are short because of the visits' timing and gold, not materials.** The visit that raises the post to 3 spends its gold on the post. The tier-up waits for the next visit, which in most campaigns comes after level 10 (§4.5).

It proposes, safest first (§5):

| Change | Kind | Prototype (`long` 100) |
| --- | --- | --- |
| **C1** Report the first vanguard's win rates apart from the replacements' | record only | — |
| **C2** A short-handed vanguard goes home to refill unless a guard can really reinforce it | simulator policy | Source 1 → 5; 13 reach it ready (from 3) |
| **C3** Seasoned recruits: from hall level 4, a recruit joins at the company's highest level less 2 | **rule of play (Q1)** | with C2: Source 10; 20 reach it ready |
| **C4** Trial: form a guard before ring 9 | simulator policy, trial | not prototyped |
| **C5** Trial T again (tier 2 from post 2), read with C1's split | **rule of play (Q2)** | stage 14: `Kit at 10` 1.73 |

**What this stage can move, said plainly.**
- **The Source:** from 1 to about 10 of 100 in the prototype, with C2 and C3. It cannot reach two in three. After C2 and C3 the first vanguard still dies in rings 7 and 9 in about 65 campaigns of 100 (0.95 and 0.86 a battle). A ready vanguard also wins the Source only about 0.4 of the time: 6 of 10 in all-tier-4 main hands, 2 of 6 in tier 3. Those are battle strength: campaign §6.4's damage line, forging to tier 4 and 5, or the Source's own tuning. They are a stage 16's subject (Q5).
- **`Kit at 10`:** no policy reaches 2.0. The prototype's C2 and C3 leave it at 1.53. Only a rule change moves it: trial T (1.73 in stage 14) or another (Q2, Q3).
- **The workshop:** C2 lengthens the campaigns, and the workshop ends at 1.8 to 1.9 against 1.5. It stays at 1.5 to 1.6 at level 10.

**Status:** done (see [Implementation notes](#implementation-notes)); it was ready for planning when written, once the user answered Q1 and Q2 (both yes, 2026-12-03). C1 and C2 needed no answer.

## 2. Scope

**In:**
- **C1, the record:** the win rate by threat for the first vanguard, for the replacement vanguards and for guards. Also the first vanguard's battles fought short-handed. Printed in every campaign run.
- **C2, fill before fighting** (policy). `decide`'s `guarded` counts only a guard that `canReinforce` the vanguard. A short-handed vanguard with only a green guard walks home to recruit, as one with no guard does now.
- **C3, seasoned recruits** (rule, Q1). From guild hall level `SEASONED_HALL` (4), `recruitLevel` is the hall's level or the company's highest level less `SEASONED_GAP` (2), whichever is higher. The hall's effect line and the manual say so.
- **C4, a guard before ring 9** (policy trial). A hall errand raises the hall to 4 and forms a guard before the vanguard's first target at threat 9 or more. Kept only by its rule (§5.4).
- **C5, trial T re-run** (rule trial, Q2). `TIER_TWO_LEVEL` 3 → 2 on the kept state, read with C1's split. It is kept only by its rule and the user's yes.
- **Docs:** `docs/reference/simulator.md` ("Campaigns": the refill and, if kept, C4; the new lines), `docs/reference/game.md` ("Scaling" history; the guild hall's recruit rule if C3), `scripts/CLAUDE.md` (the policy line), `.claude/skills/yomi-balance/` (`levers.md`, `bands.md` "Now"), the manual (§ guild hall, if C3), and `index.md`'s stage row.

**Out:**
- **G2** (the hall past the party limit after the tier-up). Not re-tried: §4.3 shows its threat 9 rise is a change of who fights, not of how well.
- **Battle strength at the Source and in rings 7 and 9:** the damage perk line, grades 4 and 5, higher-tier spells, forge-material buying (stage 14 Q3), the Source's own tuning. These are for a stage 16 (Q5).
- **The recruit loop** (§4.4, last point). A few campaigns send level-5 recruit parties at threat 18 dozens of times. That inflates the days and the out-of-days count, but it decides no Source. It is reported, not fixed (Q4).
- **A training facility or drill** (company §8.4 said no). C3 is the smaller rule, and Q1 records the drill as an alternative.
- **Cost changes** to tiers, buildings or recruits.
- **Foe-side tuning** and every band.

## 3. Requirements

| ID | Requirement |
| --- | --- |
| S15-R1 | The campaign record counts, for each threat of 7 or more, the battles fought and won by the first vanguard (no vanguard wiped yet), by later vanguards and by guards. It also counts the first vanguard's battles at threat 7 or more fought below the party limit, and how many it won. The summary prints both (§5.1). No play changes. |
| S15-R2 | In `decide`, a guard keeps the vanguard from its refill errand only when that guard `canReinforce` the vanguard. Otherwise `hallErrand` treats the vanguard as unguarded: it walks home to fill an empty place when the stock affords a recruit. |
| S15-R3 | (Rule, if Q1 is yes.) `recruitLevel(game)` is `world.guildHall` below `SEASONED_HALL` (4). From it, it is `max(world.guildHall, highest − SEASONED_GAP)`, where `highest` is the highest level among the company's heroes (every party and the reserves) and `SEASONED_GAP` is 2. A recruit's skill and perk points for those levels are left to spend, as now. |
| S15-R4 | (Rule, with R3.) The guild hall's effect line and the manual state the rule. From level 4 the line reads "recruits join at level N" with N from `recruitLevel`, and the next level's line says "from level 4, recruits join two levels below your best hero". |
| S15-R5 | Trial C4: `guardErrand(game, party, target)` sends the vanguard home when the company fields one party, `parties` allows more, the vanguard's next target is at threat 9 or more, the stock affords the hall's levels up to 4 (if below it, with the post's materials bought) and a guard of `GUARD_MIN_SIZE` recruits, and no held site is threatened. Kept by §5.4's rule. |
| S15-R6 | Trial C5: `TIER_TWO_LEVEL` 2, as stage 14's S14-R4b. Kept by §5.5's rule and the user's answer to Q2. |
| S15-R7 | The early bands hold (§6), or the user decides otherwise. The refactor guard and the 50-campaign reference do not move. |
| S15-R8 | The docs are updated (§2). |

### Acceptance criteria

| ID | Criterion | Covers |
| --- | --- | --- |
| S15-A1 | A scripted campaign whose vanguard wins at 9 and is then wiped at 9 counts one first-vanguard battle won and one lost at 9. The next vanguard's battles count under later vanguards. A battle at threat 5 counts in neither. A four-member first vanguard at threat 7, with a party limit of 5, counts one short-handed battle. The fields are absent in a record with no battle at 7 or more, so `--near-source` records and the refactor guard's fixture keep their shape. | R1 |
| S15-A2 | With a vanguard of four (limit 5), 10 gold in stock and a guard of level 4 recruits beside a level 11 vanguard, `hallErrand` (through `decide`) sends the vanguard home. With a guard holding a level 9 hero and two heroes, it does not, and the guard's promotion is ordered as today. With no guard the behaviour is unchanged. | R2 |
| S15-A3 | With the hall at 3 and a level 12 hero in the company, a recruit joins at level 3. With the hall at 4 it joins at 10; at 5, with the company's best at 6, at 5. Reserves count toward `highest`; the recruit itself does not. The recruit's points of those levels are unspent. | R3 |
| S15-A4 | The guild hall's effect line at level 4 with a level 12 hero reads "recruits join at level 10". The manual's guild hall section states the rule. | R4 |
| S15-A5 | C4 and C5 each have a unit test of the rule (C4: true at the gold for hall 4 plus three recruits and false a gold less; false with a guard fielded, with the next target at 7, or with a held site threatened). A reverted trial leaves no code. Each trial's `long` figures and its keep or revert are in the plan's log. | R5, R6 |
| S15-A6 | `one`, `company`, the days and the heroes dead are inside their bands. `rl10` is at least 357. The 50-campaign hash is the last reference in the plan's `log.md` (`122e7d56…a0e1`, since T was kept), and the refactor guard passes unedited. | R7 |

## 4. Current system and diagnosis (inspected and measured)

### 4.1 How the trace was made

A scratch copy of `scripts/simulate.ts` at `e5d935d` was made outside the repository, with imports made absolute. It adds trace lines only: each battle at threat 7 or more, the level 10 mark, each home visit and the campaign's end. Unchanged, it reproduces stage 14's final `long` summary line for line (`logs/s15-design/base.txt` against stage 14's `logs/s14-08-long.txt`). Stage 14's G2 patch, applied to the copy, reproduces stage 14's G2 run line for line. The variants below are environment flags in the copy. Every run is `long`, 100 campaigns from seed 1, unless marked. The evidence is listed in §8.

### 4.2 Who fights at threat 9

The vanguard's **generation** is the number of vanguards wiped before it. The first vanguard is generation 0. A replacement is formed from the reserves or the strongest party left (`wipe` in `simulate.ts`). Replacements are recruits at the hall's level, 3 to 5 (`recruitLevel`, `src/game/guildHall.ts`).

| Stage 14 final | Threat 7 | Threat 9 | Threat 12 |
| --- | --- | --- | --- |
| First vanguard | 586 of 616, **0.95** | 217 of 256, **0.85** | 70 of 78, **0.90** |
| Replacements (generations 1 to 38) | 13 of 19 | 6 of 138, **0.04** | 1 of 24 |
| All (the summary's table) | 0.943 | **0.566** | 0.696 |

- 152 threat 9 battles were fought by a party whose lowest level was 6 or less. It won 14 of them.
- `nextTarget`'s lowest-threat rule (stage 12 step 07) sends a green replacement to the nearest nest left, which is usually at threat 9 once ring 7 is cleared.
- One campaign had 38 vanguards wiped, and three more had 15 to 24. Their recruit parties fight most of the replacements' threat 9 battles.

### 4.3 Why G2 lifted threat 9 (answer to the brief's question 1c)

| Reading | Stage 14 final | G2 |
| --- | --- | --- |
| First vanguard at 9 | 0.85 (256) | **0.84** (246) |
| First vanguard at 12 | 0.90 (78) | 0.81 (53) |
| Replacements at 9 | 6 of 138 | 6 of 53 |
| Threat 9, all | 0.566 | 0.709 |
| Campaigns with a guard or reserve at the first vanguard's wipe | 33 | 34 |
| Recruits a campaign | 12.5 | 7.8 |
| Days | 708 | 636 |

- **G2 did not make the vanguard stronger.** It held the hall at 3 longer, which meant fewer recruits and fewer campaigns with a long string of recruit parties. The worst campaign had 13 vanguards wiped, against 38. So 85 fewer hopeless threat 9 battles were fought, and the share won rose. The Source stayed at 1.
- **The same confound touched stage 14's verdict on trial T.** T's threat 9 fell from 0.57 to 0.53 with more wipes (3.5 against 2.6). Part of that is more replacement battles, not a weaker vanguard. C1 makes this readable. Q2 asks whether to re-run T on that reading.
- **Can G2's benefit be had without its cost?** There is no benefit to keep: the first vanguard's rate did not move. The stage drops G2. The useful idea behind it, a company that does not burn its gold on recruits who cannot win, is C3's subject.

### 4.4 What decides the long Source now

- **The company falls with the first vanguard.** At the first vanguard's wipe, 48 of 81 campaigns had no other party and no reserve, so the company fell at once. In 66 of 100 campaigns exactly one vanguard was wiped. The hall stood at 3 or less in 57 campaigns at the end.
- **A short-handed first vanguard is where it dies.** Its battles at threat 7 or more:

  | Party | Won | Rate |
  | --- | --- | --- |
  | Full, no guard | 571 of 610 | 0.94 |
  | Full, a guard at home | 288 of 295 | **0.98** |
  | Short, a guard at home | 34 of 60 | **0.57** |
  | Short, no guard | 2 of 11 | 0.18 |

  35 of its 81 wipes at threat 7 or more came short-handed. At threat 9, parties of one to three won 2 of 11.
- **Why it fights short.** A hero who dies in a won battle leaves an empty place (3.3 dead a campaign). `hallErrand` sends the vanguard home to fill the place, but not when `guarded` is true: a guard exists, and promotion is meant to fill the place. `canReinforce` asks for a guard hero within 3 levels of the vanguard's lowest. The guard is made of recruits at 4 or 5, and the vanguard is at 9 or more, so promotion never comes (3 promotions in 100 campaigns). The vanguard fights on short until it is wiped. This is a policy fault, and C2 fixes it.
- **A refill is a level 3 to 5 recruit.** 21 of the 81 wipes came in full parties with a member four or more levels below the best. That is the hero side, C3's subject.
- **Gear helps at 9.** First-vanguard threat 9 battles with the lowest level at 9 or more: a main-hand mean below 1.5 won 0.75 (52 battles), and 2 or more won 0.89 (123).
- **The recruit loop.** When the company holds reserves and gold, wiped parties are replaced again and again by recruits who march at threat 9, or at threat 18 once lower nests are gone. In C2's prototype, level 5 parties fought elder wyrms and Blight Cults at 18 about 80 times. Those battles decide nothing, but they lengthen campaigns. A few run to `MAX_CAMPAIGN_DAYS` (Q4).

### 4.5 Why the gear and the workshop stay short (answer to question 1a)

At the level 10 mark (40 of 100 campaigns, median day 605):

| Post at level 10 | Campaigns | Main-hand mean |
| --- | --- | --- |
| 1 or 2 | 10 | 1.0 |
| 3 | 23 | 1.59 |
| 4 or 5 | 7 | 2.0 |

- **Ten campaigns have no tier 2 for sale.** The post is below 3.
- **In the other 30, 40 of 125 hands are still tier 1.** The last visit was a median 105 days before. The stock holds a median 95 gold that cannot be spent in the field.
- **The visit that raises the post to 3 spends its gold on the post.** Post 1 to 3 costs about 210 gold with its materials bought. A visit brings 100 to 190 gold. For example, campaign 16 on day 441 had 154 gold and raised the post 1 → 3 and the hall 3 → 4, with no gear bought. Campaign 5 on day 391 raised the post 1 → 3, spent 25 on gear, and kept 0.
- **The tier-up waits for the next visit.** Visits come every 110 to 230 days, on the hall or forge errand. In most campaigns the next one falls after level 10.
- **So the limit is gold at the right visit, not materials or total gold.** Materials are bought (62 gold a campaign). Total gold is ample: 99 left at the end, 852 from sales.
- **Policy can only add a visit,** which costs walking. That was G3, +0.03. Or it can delay the post, which delays tier 2. A rule can make tier 2 come sooner (T: post 2 costs about 85 gold against 210) or cost less.
- **The workshop** competes for the same visit gold. It reads about 1.5 at level 10 in every variant. At the end it follows the campaign's length: 1.9 under C2, whose campaigns are longer.
- **Campaign length** is not the gear's limit. Level 10 comes on about day 600 in every variant.

### 4.6 The prototype's figures (observed; they guide the design, not its acceptance)

| Reading | Stage 14 final | G2 | C2 | C2 + C3 ungated | **C2 + C3** (hall 4 gate) |
| --- | --- | --- | --- | --- | --- |
| The Source of 100 (out of days) | 1 (0) | 1 (0) | 5 (2) | 11 (7) | **10** (4) |
| Campaigns that fought the Source, all ready (18+); Source battles won of fought | 3; 1 of 3 | 2; 1 of 2 | 13; 5 of 13 | 19; 11 of 23 | **20; 10 of 25** |
| First vanguard at 7, 9, 12 | 0.95, 0.85, 0.90 | 0.95, 0.84, 0.81 | 0.95, 0.90, 0.99 | 0.98, 0.86, 0.99 | 0.95, 0.86, 0.99 |
| Replacements at 9 | 6 of 138 | 6 of 53 | 2 of 107 | 22 of 41 | **53 of 137** |
| Threat 9, all | 0.566 | 0.709 | 0.689 | 0.78 | 0.672 |
| First vanguard's wipes at 7+ (short-handed) | 81 (35) | 81 | 77 (15) | — | 77 (19) |
| `Kit at 10` mean | 1.53 | 1.50 | 1.53 | 1.50 | **1.53** |
| Workshop at the end; at 10 | 1.5; 1.5 | 1.2; 1.1 | 1.9; 1.5 | 1.8; 1.1 | 1.8; 1.6 |
| Post at the end | 2.6 | 2.4 | 2.9 | 2.9 | 2.9 |
| Days; walking home | 708; 159 | 636; 156 | 1043; 232 | 1083; 228 | 1032; 226 |
| Recruits a campaign | 12.5 | 7.8 | 20.2 | 25.4 | 24.3 |
| `Kit at 15` (campaigns) | 2.2 (8) | 2.1 (6) | 2.7 (16) | 2.7 (20) | 2.5 (21) |
| `one` (500, early) | 224 | — | unchanged (no guard with one party) | **192** | unchanged (hall capped at 3 with one party) |
| Wall time, `long` 100 | 81 s | — | 128 s | 150 s | 134 s |

- **C2 is the policy lever.** Once the first vanguard passes ring 9 at full strength, it hardly loses: 0.99 at 12 and 1.0 at 15 under C2. Thirteen campaigns reach the Source ready, against 3.
- **C3 makes the replacement a real vanguard.** Replacements win about half their threat 9 battles. Recruits who refill the vanguard no longer drag down its lowest level. The Source doubles again.
- **C3 must be gated.** Ungated, it took the early `one` from 224 to 192, out of band. The days fell from 263 to 250, which suggests the party reaches its ready level sooner with less gear. This is inferred, not traced. Gated at hall 4, `one` cannot move, because one party caps the hall at 3. The long figures are almost the same: 10 against 11.
- **Neither moves the gear.** C2 and the gated C3 leave `Kit at 10` at 1.53. The ungated C3 spends more gold on recruits and drops it to 1.50.
- **The Source fight itself:** 10 of 25 Source battles won. All-tier-4 main hands won 6 of 10, and tier 3 won 2 of 6. In the ungated run, parties of three or four won 0 of 4.

### 4.7 Versions and constants

- `SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27.
- `RECRUIT_COST` 10 gold.
- `SWAP_LEVELS` 2; `canReinforce` needs a guard hero within 3 levels of the vanguard's lowest.
- `GUARD_MIN_SIZE` 3; `HALL_FOR_PARTIES` [3, 4, 5].
- `TIER_TWO_LEVEL` 3.
- `MAX_CAMPAIGN_DAYS` 6000.

## 5. Design

### 5.1 C1: the record (R1)

- **New optional `CampaignRecord` fields** in `scripts/simulate.ts`, counted in `fightAt`. Each is absent until a battle at threat 7 or more:
  - `byGeneration?: Record<number, { first: [fought, won]; later: [fought, won]; guard: [fought, won] }>`, keyed by threat. "First" means `record.roles.vanguard.wipes === 0` when the battle is fought.
  - `shortHanded?: [fought, won]`: first-vanguard battles at threat 7 or more with `members.length < partyLimit(world)`.
- **New summary lines,** after the threat table:
  - `First vanguard: threat 7 0.95 (616), 9 0.85 (256), 12 0.90 (78), …; later vanguards: 9 0.04 (138), …; guards: …`
  - `First vanguard short-handed at threat 7+: 71 battles, 36 won`
- **Why:** threat 9's single figure moved under G2 and T for reasons that were not strength. Every keep rule below reads the first vanguard's rate.
- No battle event changes, because the counts are the record's. So `LOG_SCHEMA_VERSION` does not move. The 50-campaign hash and the refactor guard do not move.

### 5.2 C2: fill before fighting (R2)

- **Change:** in `decide`'s `'start'` phase:

  ```ts
  const guarded = game.parties.some((p) => p !== party && roleOf(run, p) === 'guard' && canReinforce(world, p, party))
  ```

  It was the same test without `canReinforce`.
- **Effect:** a short-handed vanguard with a green guard goes home on `hallErrand`'s second clause and fills its places. A guard that can reinforce still does, as today.
- **Why it is the careful player's move:** no player marches a party of two into a wyvern roost while 10 gold buys a third hero at home. Stage 12's play script recorded the same instinct.
- **Cost:** about 70 more days walking home a campaign, and longer campaigns (708 → about 1040 days). The days band is `one`'s, which C2 does not reach.
- **Early guard:** with `--parties 1` there is never a guard. So `one`, the refactor guard and the 50-campaign check are unchanged by construction. `company` and `rl10` form a guard only once the hall reaches 4, which is rare by their ready levels. The plan measures both.
- **Keep rule (K2):** kept if `long`'s Source of 100 rises by at least 2 (from 1), the first vanguard's threat 9 rate does not fall, `company` is in band and `rl10` is at least 357. Prototype: 5 of 100, 0.90.

### 5.3 C3: seasoned recruits (R3, R4; rule, Q1)

- **Rule,** in `src/game/guildHall.ts`:

  ```ts
  export const SEASONED_HALL = 4
  export const SEASONED_GAP = 2
  export function recruitLevel(game: GameState): number {
    const hall = Math.max(1, game.world.guildHall)
    if (hall < SEASONED_HALL) return hall
    const highest = Math.max(0, ...company(game).map((hero) => hero.level))
    return Math.max(hall, highest - SEASONED_GAP)
  }
  ```

  `company(game)` is every party's members and the reserves. The recruit is not yet among them when its level is read.
- **The player's view:**
  - The hall's effect line uses `recruitLevel` for its level and the next level's line names the rule (R4).
  - The recruit view already shows the level a recruit joins at.
  - The manual's guild hall section (`docs/manual/README.md`, "Recruit") replaces "A recruit joins at the hall's level" with the rule.
- **Why from hall 4:**
  - Hall 4 is where the company begins: the second party.
  - With one party the hall stops at 3, so `one` cannot move (§4.6: ungated, 224 → 192).
  - In the player's game it makes the hall's upper levels the answer to a lost veteran. The multiple-parties design (§8.5) chose recruits at the hall's level, with promotion filling late gaps. §4.4 shows promotion never happens, because green guards never come within 3 levels of the vanguard.
- **Why the highest less 2, not the lowest:** it matches the campaign design's original rule (campaign R13, "highest − 2", which multiple-parties §8.5 replaced). The highest does not fall when a hero dies.
- **The simulator** needs no new policy. `hire` goes through `recruit`, which reads `recruitLevel`, and `autoAdvance` spends the points.
- **Gear:** a seasoned recruit still comes in the pre-roll's tier 1 gear. `tierUpGear` at the same visit buys its tier up when the post sells tier 2, as for any member.
- **Keep rule (K3):**
  - the Source of 100 rises by at least 3 over C2's kept state;
  - the first vanguard's threat 9 rate does not fall;
  - `Kit at 10` falls by no more than 0.05;
  - `company` and the days are in band, and `rl10` is at least 357;
  - and the user agrees (Q1).

  Prototype: 10 against 5, 0.86 against 0.90 (within noise), and a kit of 1.53.

  If the first vanguard's rate falls by more than 0.03, the plan reports it and asks: it is a noise-sized figure on about 260 battles.

### 5.4 C4: a guard before ring 9 (R5; policy trial)

- **Why:** after C2 and C3, the first vanguard is still wiped at threat 7 or more in 77 campaigns of 100. In 49 of those wipes nothing stands behind it. The hall was at 3 or less in 39 of them, and at 4 or 5 with no guard formed in 10. A guard at home at the first wipe becomes the next vanguard, seasoned by C3.
- **Rule:** `guardErrand` (R5) comes in `decide`'s `errand()` after `hallErrand` and before the forge errand. At home, `visitGuildHall` and `formGuard` do the rest as today.
- **Interaction:** C4 makes C3's hall 4 gate open sooner. It is measured after C3, or after C2 alone if Q1 is no.
- **Cost:** hall 4 is 120 gold with its materials, and a guard of three recruits is 30. That gold is taken from the gear at that visit.
- **Keep rule (K4):** kept if the Source of 100 rises by at least 3 over the kept state before it, `Kit at 10` falls by no more than 0.05, and `company`, `rl10` and the days hold. It was not prototyped (§8, A3).

### 5.5 C5: trial T re-run (R6; rule, Q2)

- **Why again:** the user left T reverted on 2026-12-03. The reasons were that its +0.20 sat on the rounding edge, and that the workshop at 10, threat 9 and the days were worse. §4.3 shows threat 9's aggregate is mostly who fights. The kept state of this stage is also different: longer campaigns and seasoned recruits.
- **Change:** as S14-R4b. `TIER_TWO_LEVEL` 3 → 2, with the post's texts and the manual reading the constant.
- **Keep rule (K5):**
  - `Kit at 10` rises by at least 0.2, read to two decimals from the record and not from the printed tiers;
  - the first vanguard's threat 9 rate does not fall;
  - the workshop at 10 does not fall below 1.3;
  - `one`, `company`, the days and `rl10` (at least 357) hold;
  - and the user says yes (Q2).

  Otherwise it is reverted and the figures reported.
- **Order:** last. It is the one change that reaches `one` (stage 14: 224 → 228).

### 5.6 What is not changed, and why

- **G2:** see §4.3.
- **Workshop policy:** stage 14's W1 and W2 stand. Forcing the workshop to 2 before the tier-up cost kit in stage 14's prototype (1.47) and did not lift the workshop at the end. The workshop target is read as stage 14's Q7 said: at least 2 at either the end or level 10.
- **Gear policy:** G1 stands. Policy cannot add gold to the post-3 visit (§4.5). Q3 asks how the gear targets are to be judged.

### 5.7 Versions, assets and docs

- **`SAVE_VERSION`** unchanged (37): no saved shape changes. C3 changes a derived value, not a stored one.
- **`LOG_SCHEMA_VERSION`** unchanged (27): no event changes.
- **Assets:** none.
- **The manual:**
  - with C3, the guild hall section's recruit sentence and the hall's level line;
  - its guild hall screenshot (`images/guild-hall-recruit.png`) is retaken only if the line shows in it (`yomi-manual`);
  - with C5, the trading post's tier 2 level, as S14-A3b.
- **Reference and skills:**
  - `simulator.md` "Campaigns": the refill rule, C4 if kept, and C1's lines;
  - `game.md` "Scaling": the stage 15 history line, and the recruit rule if C3;
  - `scripts/CLAUDE.md`: the policy line;
  - `levers.md`: the refill and seasoned recruits as levers, and the threat 9 split as the reading;
  - `bands.md`: "Now".

## 6. Balance and measurement

**The bands are the user's and do not move in this design.**

| Measure | Band | Now (stage 14) | Stage 15 |
| --- | --- | --- | --- |
| `one` | 215–250 | 224 | in band. C1 to C4 cannot move it (one party: no guard, hall at most 3). C5 can (stage 14: 228). |
| `company` | 220–260 | 227 | in band (C2 to C5 may move it a little) |
| `rl10` | 370–420 | 358 (floor 357) | at least 357 |
| Days (`one`) | 243–297 | 263 | in band |
| Heroes dead | ≤ 2.0 | 1.1 | in band |
| Cells | as `bands.md` | — | unchanged (no battle rule changes) |
| Waiting check | campaign > waiting | 1.8 vs 0.9 | holds (report) |
| Refactor guard; 50-campaign hash | — | `5fc4a8f3…db7533` | unchanged by construction for C1 to C4 (both run `--parties 1`). C5 moved it in stage 14 (`122e7d56…`). The requirement is the last reference in the plan's `log.md`: `122e7d56…a0e1`, since T was kept. |

**Levers that would hold them if a band is pushed** (each one change, recorded):

| Pushed | Offset, in order |
| --- | --- |
| `company` or `rl10` by C2 | Gate C2 on the vanguard's next target being at threat 7 or more (the outer rings), then revert C2 and ask the user. |
| `company` or `rl10` by C3 | Raise `SEASONED_GAP` to 3, then gate C3 on hall 5, then revert and ask. |
| `company` or `rl10` by C4 | Revert C4. |
| `one`, `company` or `rl10` by C5 | Revert C5 (stage 14's decision 7). |

**The stage's own figures** (`long`, 100, seed 1, then 500 from seeds 1 and 2 at the end):

| Reading | Stage 14 | Stage 15 | Kind |
| --- | --- | --- | --- |
| The Source of 100; 500 (seeds 1, 2) | 1; 6, 2 | up (prototype about 10 of 100) | **report**, read by K2 to K4 |
| Fought the Source ready | 3; 18, 15 | up | report |
| First vanguard's rate at 7, 9, 12 (C1) | 0.95, 0.85, 0.90 | not down | keep-rule input |
| Replacements at 9 (C1) | 0.04 | up with C3 | report |
| `Kit at 10` mean | 1.53 | at least 2.0 (target, Q3) | **target**: reachable only with C5 or another rule |
| Workshop at the end; at 10 | 1.5; 1.5 | at least 2 at either (target, Q3) | **target**: prototype 1.8; 1.6 |
| Days; out of days | 708; 0 | report (prototype about 1030; 4) | report (Q4) |

**The order of measuring** (`yomi-measure`, one run at a time):
1. **Baseline:** cite stage 14 step 08 for `long`, `one`, `company` and `rl10`. Nothing has moved since.
2. **C1:** the 50-campaign hash is identical; `long` gives the new lines (the baseline split).
3. **C2:** the hash; `long`; `company`; `rl10`. Keep or revert by K2.
4. **C3** (if Q1 is yes): the hash; `long`; `company`; `rl10`; the days. K3.
5. **C4:** the hash; `long`; `company`; `rl10`. K4.
6. **C5** (if Q2 allows): `long`, `one`, `company`, `rl10`. K5.
7. **Final:** `standard` (`one`, `company`, `rl10` and the cells), `long` 100, `long` 500 from seeds 1 and 2 (`--log none`), and `long --waiting`.

**Run times.** C2's and C3's campaigns are longer: the prototype's `long` 100 took 128 to 150 s against 81 s. Expect `long` 500 to take about 1.6 times stage 14's 1,210 s, about 30 to 35 minutes. Start it detached, as `running.md` says.

## 7. Verification

**Test layers:**

| Rule | Layer |
| --- | --- |
| R1 (the record's split, the short-handed count, absent fields) | domain (`scripts/simulate.test.ts`) |
| R2 (`guarded` with a green guard, with a reinforcing guard, with none) | domain (`scripts/simulate.test.ts`) |
| R3 (`recruitLevel` below and from hall 4; reserves counted; points unspent) | domain (`src/game/guildHall.test.ts`) |
| R4 (the hall's effect line) | domain (`src/game/encampment.test.ts`); the guild hall screen's line, if it shows: scene smoke (`GuildHallScene.test.ts`) |
| R5 (`guardErrand`) | domain (`scripts/simulate.test.ts`) |
| R6 (T) | domain (`src/game/tradingPost` tests, as S14-A3b) |

No e2e test is needed: nothing here is seen only in the running game. `npm test` passes. If C3 changes a scene's text, run `npm run test:browser` once.

**Simulator:** §6.

**Play script** (the dev build, `?seed=42`, walked and noted in the implementation notes):
1. **Seasoned recruits** (if C3). On a new game, run `facility guild_hall 3`, and see "recruits join at level 3". Raise a hero to 12 with the debug console, run `facility guild_hall 4`, and see "recruits join at level 10". Recruit one and see it join at 10 with its points to spend.
2. **The refill** is the simulator's policy. The script notes it as a careful player's choice: after a hero dies far out with a green second party at home, the player walks home to recruit. Note the walk in days.
3. **A stretch of play** as in stage 14's section 4, to ring 7. Note the hall's level when the first hero dies, and the level the replacement joins at.

**Done when** the tests pass, §6's bands hold (or the user decides), the trials are kept or reverted by their rules, the targets are met or reported with C1's lines, the docs are current, and the play script is walked.

## 8. Open questions and assumptions

**Questions for the user** (each has a recommended default, which the design is written to):

- **Q1. Seasoned recruits (C3): a rule of play.**
  - From hall level 4, a recruit joins two levels below the company's best hero, not at the hall's level.
  - The alternatives:
    - keep recruits at the hall's level, and accept that the long Source stays near 5 of 100 with C2 alone;
    - a drill or training facility at the hall (company §8.4 said no; larger, with a new facility, sprites and a gold sink);
    - a gap of 3, or the gate at hall 5 (smaller effect).
  - **Recommended: yes, as written.** It is the one prototyped change that doubles the Source again (5 → 10 of 100). It cannot move `one` (one party caps the hall at 3). It gives the hall's upper levels a use the player can feel.
  - Its cost to the game's feel: a lost veteran is replaced two levels down, not by a scrub, so death stings less past hall 4.
  - Blocks: C3 and C3's docs. C1, C2 and C4 go ahead without it.
- **Q2. Re-run trial T on C1's reading?**
  - Stage 14's verdict leaned on threat 9's fall, which §4.3 shows is mostly who fights.
  - **Recommended: re-run T last, under K5, and bring the figures to the user before keeping it.** Revert it if `rl10` falls below 357, as before.
  - The alternative: leave T reverted, and judge the gear targets as Q3 says.
  - Blocks: C5 only.
- **Q3. How are the gear and workshop targets judged this stage?**
  - Policy cannot reach `Kit at 10` 2.0 (§4.5). C2 lifts the workshop at the end to about 1.8 to 1.9, not 2.
  - **Recommended: keep both as targets, reachable only through C5. If C5 is not kept, report them as missed with C1's lines.** Re-setting a target is the user's call.
  - The alternatives: make both report-only from this stage; or read the kit when the first vanguard first fights at threat 9 rather than at level 10.
  - Blocks: nothing; it says how the stage is judged.
- **Q4. The recruit loop: report it, or stop it?**
  - A few campaigns send level 5 recruit parties at threat 9 or 18 dozens of times. That gives the out-of-days count of 2 to 7 of 100 and longer runs.
  - A stop would be a policy, such as recruit parties not marching at more than a set gap above their level. Stage 12's trial 5 (wait for a lower nest) added 138 days and no wins.
  - **Recommended: report it this stage** (C1's later-vanguard line shows it). Revisit if out of days passes 5 of 100 or `long` 500 runs past 40 minutes.
  - Blocks: nothing.
- **Q5. The next stage's subject: battle strength.**
  - After C2 and C3, rings 7 and 9 (0.95, 0.86 a battle for the first vanguard) and the Source fight (about 0.4 when ready) decide the rest.
  - **Recommended: a stage 16 design on battle strength,** measured on this stage's kept state: campaign §6.4's damage line, forging and forge-material buying (stage 14 Q3), and the Source's own tuning as a last resort.
  - Blocks: nothing here.

**Assumptions** (non-blocking, recorded):
- **A1.** Walking home to fill an empty place is what a careful player does. It is `hallErrand`'s own rule without a guard; C2 only stops a guard that cannot help from suppressing it.
- **A2.** "The company's highest level" counts every party and the reserves, not the dead.
- **A3.** C4 was not prototyped (the prototyping budget). Its effect is inferred from §4.4 and §5.4: 49 of the gated prototype's 77 first-vanguard wipes at threat 7 or more left nothing behind.
- **A4.** The prototype's figures come from a scratch copy that reproduces stage 14's final and G2 runs exactly. They guide the design; the plan measures with `yomi-measure`.
- **A5.** 100 campaigns are noisy for the Source (1 against 5 against 10). The keep rules ask for rises of 2 or 3 and read the 500-campaign figures at the end.

**Risks:**
- **C2 lengthens campaigns** (about 1,040 days against 708) and the runs. Only `one`'s days are banded, and C2 cannot reach them.
- **C3 changes the player's game past hall 4.** A late death is cheaper. The gate keeps the early game as it is.
- **C3 spends gold on recruits** (24 against 12.5 a campaign). The gated prototype kept `Kit at 10` at 1.53. The ungated one fell to 1.50.
- **C4 takes gold from the gear** at the visit that raises the hall. K4 watches the kit.
- **`company` and `rl10`** may move under C2 to C4, because their guards form at hall 4. §6's offsets cover it.
- **Noise:** the first vanguard's threat 9 rate is about 260 battles; a 0.03 move is noise. K3 says so.

**Evidence** (outside git, in the worktree's ignored `logs/s15-design/`; a copy is in the session scratchpad `/private/tmp/claude-501/s/519278231847/scratchpad/`):
- `sim.ts`: the traced scratch copy of `scripts/simulate.ts` at `e5d935d`. `TRACE_OUT` writes the trace; the variants are `P1=1` (C2), `H1=2` (C3's gap) and `H1_HALL=4` (C3's gate).
- `sim-g2.ts`, `g2-sim.patch`: the same with stage 14's G2 patch.
- Runs, `long` 100 seed 1: `base.txt`, `g2.txt`, `p1.txt`, `p1h1.txt` (ungated), `p1h1g.txt` (gated), with their traces `*.jsonl.gz`. `h1-one.txt` is `one` (500) under the ungated C3.
- `an.py`: the analysis.
- Stage 14's runs: `/Users/ryan/personal/yomi-stage-14/logs/` (`s14-08-long.txt`, `s14-05-g2-long.txt`, `s14-05/g2.patch`).

## Implementation notes

Built as nine steps (`docs/implementation-plans/long-campaign-stage-15/`; every figure is in its `log.md`, seed 1, `long` of 100 campaigns unless marked, one simulation at a time; the decisions and the user's answers are in `docs/features/long-campaign-stage-15.md`). The rules are in `docs/reference/simulator.md` ("Campaigns") and `docs/reference/game.md` ("Scaling", "Guild hall", "Trading post"). `SAVE_VERSION` (37) and `LOG_SCHEMA_VERSION` (27) did not move.

**What was built and kept.**
- **C1, the record:** `byGeneration` and `shortHanded` on `CampaignRecord`, and the three summary lines (`Kit at 10, main-hand mean`, `First vanguard:`, `First vanguard short-handed at threat 7+:`). Report only. The short-handed line counts below `partyLimit`, so it reads 64 battles, 34 won at the baseline, not the trace's 71 and 36 (which used a fixed size of 5).
- **C2, fill before fighting:** `decide`'s `guarded` counts a guard only if it `canReinforce` the vanguard, gated at `FILL_BEFORE_THREAT` (7): nearer in, any guard counts as before. Ungated it pushed `rl10` to 355, so step 05 applied design §6's offset 1.
- **C3, seasoned recruits:** `recruitLevel(game, hall?)`, `SEASONED_HALL` 4 and `SEASONED_GAP` 2; the guild hall's effect line says the rule from level 4, and its Next line at 3. The routes test in `simulate.test.ts` runs with `--parties 1`, which C3 cannot reach.
- **C5, trial T:** `TIER_TWO_LEVEL` 2, with the post's level texts, the tests and the manual's three places.

**The trials** (each on the kept state before it; the keep rule of §6 and the working are in `log.md`).

| Change | The Source of 100 (out of days) | First vanguard at 9 | `Kit at 10` mean | Workshop end / at 10 | Early | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| Baseline (stage 14 final, C1 in) | 1 (0) | 0.85 (256) | 1.52 | 1.5 / 1.5 | `one` 224, `company` 227, `rl10` 358 | — |
| C2 ungated | 5 (2) | 0.90 | 1.52 | 1.5 / 1.5 | **`rl10` 355** | stopped on a band (decision 6) |
| C2 gated at threat 7 | 6 (2) | 0.90 (344) | 1.52 | 1.9 / 1.5 | `company` 227, `rl10` 357 | kept (K2 met) |
| C3, hall 4, gap 2 | 10 (4) | **0.86** (265) | 1.50 | 1.8 / 1.6 | `company` 227, `rl10` 358 | kept on the user's decision: the fall of 0.04 against the 0.03 allowance accepted (2026-12-03) |
| C4, a guard before ring 9 | 11 (5) | 0.83 (238) | 1.51 | 1.8 / 1.7 | `company` 227, `rl10` 359 | reverted: the Source rose 1, not 3 |
| C5 (T), `TIER_TWO_LEVEL` 2 | 10 (0) | 0.90 (355) | **1.71** | 2.1 / **1.1** | `one` 228, `company` 227, `rl10` 359 | kept on the user's yes (2026-12-04), accepting the workshop at level 10 at 1.1 against K5's 1.3 |

C4 did little because `hallErrand` already sends the vanguard home whenever the hall's next level is affordable, so C4 raised the hall no sooner; what it added was a walk home on 30 gold to form a guard, which cost days (walking home 226 to 260; the campaign 1,032 to 1,148) and left the later vanguards at 9 at 0.12 on 224 battles (0.39 before; the cause not traced).

**The guard references.** The 50-campaign check was identical (`5fc4a8f3…7533`, 20 of 50, 257 days) through steps 01 to 05, as the design said it must be (`--parties 1` has no guard and its hall stops at 3). It moved once, under T, to `122e7d56…a0e1` (19 of 50, 257 days; stage 14's T hash), the new reference, unchanged to the end (step 07). The refactor guard and the policy snapshot did not move.

**The early guard** (step 07, `standard`): `one` 228 (215 to 250), `company` 227 (220 to 260), days 262, 1.1 heroes dead, GR3 500, BC3 455, BC4 454, SN5 451, SP5 475, SG7 0, all in band. Out of band and accepted by the user: `rl10` 359 (370 to 420; the floor 357, stage 13), BC5 494, SG10 0. Every cell equals stage 14's.

**The targets (Q3), stated plainly.** **`Kit at 10` main-hand tier mean 1.71 against at least 2.0: missed** (1.67, 1.79, 1.66; 48 campaigns), by 0.29; T was the one lever that moved it (+0.21) and no other trial changed it by more than 0.02. **The workshop: met at the end** (2.1 against at least 2) and **1.1 at level 10** (stage 14: 1.5; accepted by the user with T). Reported with them (`long`, 100): the Source 10 of 100 (stage 14: 1; 0 out of days); 60 of 500 from seed 1 (12 out of days) and 48 from seed 2 (13) against 6 and 2, with 110 and 93 reaching it ready (18 and 15); threat 9 win rate 0.566 to 0.776; recruits 21.5 and 5.8 heroes dead a campaign (12.5 and 3.3); days 708 to 1,026; the post 2.7; `Kit at 15` 2.9, 2.7, 2.7 (27 campaigns). The waiting check holds (2.2 a day campaigning, 0.9 waiting). The Source at 10 of 100 is far from the vision (two in three); what remains is battle strength (Q5).

**What C1 showed.** At threat 9 the first vanguard won 0.85 at stage 14's end and 0.90 here (355 battles); the later vanguards won 0.04 (138 battles) and 0.52 (82); guards 0.52 (95). Stage 14's G2 lead in the mixed rate (0.566 to 0.709) was who fought, as §4.3 said.

**The play script** (step 08; the dev build, `?seed=42`; every note marked observed or inferred in the log):
- The hall's lines read verbatim at level 3 ("recruits join at level 3.") and, with a level 12 hero, at level 4 ("recruits join at level 10: 2 below your best hero, or the hall's level if higher."); the Next line at 3 named the rule. A recruit joined at level 10 with 27 skill points and 9 perk points unspent, and the stock fell by its 10 gold.
- The refill: a party sent to a threat 7 nest lost two heroes to an ogre camp; the walk home took 61 days and the whole refill about 125 (inferred). The recruits who joined on the spot were level 7, as high as the second party waiting at home.
- A careful player's stretch (no debug command that changed the game): ring 7 reached on day 537 (Salamander Spring); the first heroes died there at a 95% forecast, with the hall at 2; the replacements joined at level 6 after the player raised the hall to 4 (the Next line made its 240 gold look worth it); the party then beat the Hollow Riders on day 664. Steel sold at post 2 (day 113). At threat 7 the forecast speaks of the win, not the cost: two wins above 95% killed front-liners (inferred; design Q5's subject, not a defect).
- **D1 (minor, layout), found in play:** in the encampment's details panel a two-line refusal under the details is crossed by the buttons' top edge, and its first line touches the Next line's second (seen at hall 3 and 4, and in ordinary play on day 600 of the careful player's stretch). Steps: a new game, `facility guild_hall 3` with an empty stock, Enter Oakvale, click the Guild Hall. Inferred cause: `EncampmentScene.drawDetails` fits the details above `MESSAGE_Y − 8`, but the message is centred on `MESSAGE_Y` and wraps to two lines, reaching past the buttons; not C3's: the refusal has been two lines since stage 13 (`postSellsNote`, `d213724`), and `MESSAGE_Y` 446 assumes one line while the buttons' top is at 456. **Fixed in `2f41ff0`** (`EncampmentScene.ts`): the refusal is bottom-aligned above the buttons, the details fit above it, and the frame grew from 720×500 to 524 (`ead138c`, keeping 2x at 1920×1080).
- Not a game defect: the debug `fight <encounter> <threat>` below the encounter's band echoes the threat asked for but fights at the band's floor (7).

**The recruit loop (Q4), reported and not fixed.** Out of days in `long` (100): 2 with C2 ungated and 2 gated, 4 with C3, 5 with C4 (at the limit of more than 5 that flags), 0 with T and at the end. In `long` of 500: 12 (seed 1) and 13 (seed 2), 2.4% and 2.6%. No run was flagged: `long` of 500 took 18 and 16 minutes (against 40). The later-vanguard line at 9 was 0.04 (138) at the baseline, 0.02 (107) after C2, 0.39 (137) after C3 and 0.52 (82) at the end: seasoned recruits turned the replacements from hopeless into a party that wins about half its battles there.

**Follow-ups.**
- **Stage 16, battle strength (Q5):** what remains is the first vanguard's wipes in rings 7 and 9 (0.96 and 0.90 a battle), forecasts that say nothing of cost at threat 7, and a ready party's win at the Source. The levers are the damage line (campaign §6.4), grades 4 and 5, higher-tier spells and the Source's tuning.
- **The kit target (2.0):** policy and tier 2 from post 2 got to 1.71, and no lever left in this stage's scope is known to reach 2.0; it needs a design of its own.
- **The workshop at level 10** (1.1): T's price; gold that went to the workshop goes to steel.
- **`rl10` 359:** below its 370 band, above the floor 357 accepted in stage 13; the user's bands are unchanged.
- **Tried and not kept**: C4 (a guard before ring 9); G2 (stage 14) is not re-tried.
