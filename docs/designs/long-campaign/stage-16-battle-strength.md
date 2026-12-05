# Stage 16: Battle strength

Part of [the long campaign](index.md). Its source is stage 15's follow-ups: the design's [implementation notes](stage-15-full-strength-and-seasoned-recruits.md#implementation-notes) ("Follow-ups") and its §8 Q5, with the figures in [`../../implementation-plans/long-campaign-stage-15/log.md`](../../implementation-plans/long-campaign-stage-15/log.md). The feature record is [`../../features/long-campaign-stage-16.md`](../../features/long-campaign-stage-16.md).

## 1. Purpose and status

Stage 15 left the long campaign here (`long`, 100 from seed 1, stage 15 final, reproduced line for line by this design's traced run, runlog #886):

| Reading | Stage 15 final | Target, band or constraint |
| --- | --- | --- |
| The Source of 100 (out of days) | **10** (0); 60 and 48 of 500 (seeds 1, 2) | the vision: about two in three |
| Fought the Source, all ready (18+); Source battles won | 25; 10 of 26 | — |
| First vanguard's win rate at threat 7; 9; 20 | **0.96** (634); **0.90** (355); 0.33 (18) | — |
| `Kit at 10` main-hand tier, mean | 1.71 | at least 2.0 (missed in stages 13 to 15) |
| Workshop at the end; at level 10 | 2.1; 1.1 | 1.1 at level 10 accepted by the user (T's cost): a constraint |
| `one`, `company`, `rl10` (early, 500) | 228, 227, 359 | 215–250, 220–260, 370–420 with the floor 357 accepted: a constraint |

**What "0.96 and 0.90 a battle" measures.** They are the first vanguard's win rates per battle: 611 of 634 battles won at threat 7 and 321 of 355 at threat 9, where the first vanguard is the company's vanguard before any vanguard has been wiped (stage 15's C1 split, `countGeneration` in `scripts/campaign/run.ts`). A battle not won is a wipe: the simulator never retreats, and none of the 989 battles stalled at the round limit (observed). They are not the share of campaigns that lose a vanguard there. That share is larger, because the rates compound over the battles of each ring (6.3 at threat 7 and 3.6 at threat 9 a campaign): **57 of 100 first vanguards are wiped at threat 7 or 9** (23 and 34), and with them most campaigns end (§4.2).

This design traces the long campaign battle by battle (§4) and finds:

- **The heroes' damage is the line that lags.** From threat 7 to the Source the foes' armour class rises 5 a level and their hit points with it, while the vanguard's damage a hit rises from 8.9 to 16.7 and its chance to hit falls from 67% to 44% at the Source (§4.4). A replay of the campaign's own battles shows +2 weapon damage is worth about as much as +10 to hit or −10 to the foes' armour class at every threat (§4.6).
- **Five encounters make most of the losses in rings 7 and 9.** The Bandit Camp at threat 7 (13 of the 23 wipes there), and at threat 9 the Worg Riders (0.63), the Wolf Pack (0.77), the Salamander Pool (0.83) and the Ogre Camp (0.87). The Worg Riders jump from 3 foes at threat 8 to 5 at 9 (§4.3).
- **Wins cost front-liners.** About a fifth of the first vanguard's battles at threats 7 and 9 are won at the cost of a hero (0.17 and 0.20), and 258 of the 290 heroes buried were melee front-liners (§4.3). The world map's estimate already shows the chance a hero dies; it does not say how many or who (§4.7).
- **At the Source the cultists kill and the Horror holds.** The ready vanguard hits its foes 44% of the time and is hit 78%. Of 103 heroes dead there, 79 fell to the two Blight Cultists, but lowering the Horror's armour class moves the result most, because the Horror soaks the party's blows while the cultists work (§4.5).
- **The in-play cells overstate the campaign's parties.** They are fought in the expected kit, which the campaign does not reach (tier 3.5 at the Source against 5). The Source's cell in the expected kit wins 0.80 to 1.00; the campaign's own Source parties, replayed, win 0.32 (§4.5).
- **The kit target buys little battle strength.** The 0.29 tier between `Kit at 10` 1.71 and 2.0 is about 0.6 weapon damage, worth about +0.01 a battle at threat 9 by the replay (inferred). It belongs to the economy, not to this stage (§5.7, Q4).

It proposes, safest first (§5):

| Change | Kind | Prototype (`long` 100, seed 1, each on the one before) |
| --- | --- | --- |
| **B0** The cost in the record: won battles with a hero dead and heroes dead a won battle, for the first vanguard by threat | record only | — |
| **B1** The damage line: every character adds 1 weapon damage at level 9 and 1 more every second level (+6 at 19 and 20) | **rule of play (Q1)** | Source 10 → **19**; first vanguard at 20 0.33 → 0.65 |
| **B2** Ring outliers: the Worg Riders and the Wolf Pack field 4 at threat 9 (from 5), the Bandit Camp 3 at threat 7 (from 4) | foe tuning, trial (Q2) | with B1 and B3: Source **43**; first vanguard at 7 and 9 0.99 and 0.96 |
| **B3** The far Source: the Blight Horror's armour class 80 → 70 | foe tuning, trial, last (Q3) | with B1 and B2: first vanguard at 20 0.85 (replay on stage 15's parties alone: 0.32 → 0.52) |
| **F1** The estimate names who is at risk: each hero's chance to fall, and the heroes lost on average | **player-facing (Q5)** | — |

**What this stage can move, said plainly.**
- **The Source:** from 10 to about 19 of 100 with B1 alone, and to about 43 with B1, B2 and B3 together (prototype, one seed; §4.8), with `one` 234 and `rl10` 382 (B1 and B2; B3 cannot reach the early campaign). That is the most this design finds inside the early bands.
- **Two in three is not reachable in this stage.** 17 of 100 first vanguards are wiped in the home rings (13 at threat 3, the early bands' fights), and a campaign that loses its first vanguard before guild hall 4 almost always ends. Even at 0.98 a battle in rings 7 and 9 and 0.8 at the Source, about 45 to 55 of 100 is the ceiling the trace supports (inferred). Q6 asks how the user wants the headline read.
- **Forecasts:** F1 makes the cost of a battle readable before it is fought. B1 and B2 also make it lower: won battles with a hero dead at threat 9 fall from 0.20 to 0.14 in the prototype (#888: the line from level 8, B2's threat 9 counts and B3).
- **The kit target:** not in this stage. It gets a design of its own (Q4, recommended), because its levers are the economy's (gold at the post-3 visit, tier and building costs), its measure is not a battle, and stage 15 showed that two changes measured in one stage confound each other's keep rules.

**Status:** done (see [Implementation notes](#implementation-notes)); approved by the user, 2026-12-04, with Q1 to Q5 answered at the recommendations: the damage line as a rule of play, both foe trials (counts, then the far Horror), the forecast's hover naming the heroes at risk, and the kit target to a design of its own. B0 needed no answer; Q6 (the headline) stayed report only.

## 2. Scope

**In:**
- **B0, the cost in the record.** For each threat of 7 or more, the first vanguard's won battles that buried a hero and the heroes buried, printed beside C1's split. Report only.
- **B1, the damage line** (rule, Q1). `levelDamage(level)` in `src/character/character.ts`, added to the weapon damage bonus in `deriveCombatStats`. The character panel shows it; the manual says so.
- **B2, the ring outliers** (trial, Q2). `ENCOUNTER_COUNTS`: Worg Riders `[3, 3, 5]` → `[3, 3, 4]`, Wolf Pack `[4, 4, 4, 5]` → `[4, 4, 4, 4]`, Bandit Camp `[2, 2, 2, 4, 4]` → `[2, 2, 2, 4, 3]`. Each kept by its rule.
- **B3, the far Source** (trial, last, Q3). `SOURCE_HORROR_STATS.ac` 80 → 70. The near-home Horror and threats 1 to 5 untouched.
- **F1, who is at risk** (player-facing, Q5). `Forecast` counts each hero's falls across the trials; the hint names them; the button's label is unchanged.
- **Docs:** `docs/reference/characters.md` (the damage line), `docs/reference/game.md` ("Scaling" history, the counts, the far Source, "The auto-resolve estimate"), `docs/reference/simulator.md` (B0's line), `scripts/CLAUDE.md` if a policy line moves (none expected), `.claude/skills/yomi-balance/` (`levers.md`, `bands.md` "Now"), the manual (§5 Auto-resolve, §7 Experience and levels, §11 if a table carries derived damage) and `index.md`'s stage row.

**Out:**
- **The kit target** (`Kit at 10` 2.0): a design of its own (Q4).
- **Grades 4 and 5.** They act on the main hand only once the post or workshop sells them, which in the campaign is late (the workshop ends at 2.1, forge-ready at level 15 in 23 of 27 campaigns). Their effect would be about +1 to +2 damage at the Source, which B1 gives without the economy, item ids, names and save surface (§5.6). Recorded as an alternative in Q1.
- **Higher-tier spells.** The casters deal about a third of the damage at every threat, and +4 spell power to every caster moved the Source replay from 0.32 to 0.40, against 0.58 for +4 weapon damage to everyone (§4.6). A new spell is a node, a look, a sound and a policy rule each (`yomi-add-content/spell.md`). Recorded in Q1.
- **Foe-side tuning beyond B2 and B3,** the early encounters and every band. The 300 to 475 reading of the ring cells stays the user's; B2 reports where it moves them.
- **The home rings' losses** (17 first vanguards at threats 2 to 5): the early bands' fights (Q6).
- **The recruit loop** (stage 15 Q4): reported, as before; its flag is out of days above 5 of 100.
- **A simulator policy that reads the forecast** (declining a battle on its cost): an estimate costs 40 battles, which would multiply the run time; not proposed.

## 3. Requirements

| ID | Requirement |
| --- | --- |
| S16-R1 | The campaign record counts, for each threat of 7 or more, the first vanguard's won battles in which a hero fell, and the heroes who fell in them. The summary prints them beside the `First vanguard:` line (§5.1). No play changes. |
| S16-R2 | (Rule, if Q1 is yes.) `deriveCombatStats` adds `levelDamage(character.level)` to the weapon damage bonus of every character, heroes and bandits alike, for melee, ranged and wand blows, where `levelDamage(level) = max(0, floor((level − DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))`, `DAMAGE_LINE_FROM` 7 and `DAMAGE_LINE_STEP` 2. Spells, techniques' own dice, on-hit damage and monsters are unchanged. |
| S16-R3 | (With R2.) The character panel's damage reads the derived figure, as today, and its hover names the damage line's share ("+2 from level" at level 11). The manual's "Experience and levels" states the rule. |
| S16-R4 | Trial B2: the three counts of §2, each measured and kept by §5.3's rule. A count not kept leaves no change. |
| S16-R5 | Trial B3: `SOURCE_HORROR_STATS.ac` 70, kept by §5.4's rule and the user's answer to Q3. |
| S16-R6 | (Player-facing, if Q5 is yes.) `Forecast` gains `fallen: number[]`, the trials in which each player unit (in setup order) ended at 0 hit points. `forecastHint` adds, after the death figure, the heroes whose figure rounds to 5% or more, highest first, at most three ("Aldric about 25%, Garrick about 15%"), and the heroes lost on average to one decimal ("0.4 heroes lost on average"). `forecastLabel` is unchanged. |
| S16-R7 | The early bands hold (§6) or the user decides otherwise. `rl10` is at least 357. The refactor guard and the 50-campaign reference move only in the step the plan names, with the reason. |
| S16-R8 | The docs are updated (§2). |

### Acceptance criteria

| ID | Criterion | Covers |
| --- | --- | --- |
| S16-A1 | A scripted campaign whose first vanguard wins two battles at threat 9, one burying two heroes, counts 2 won, 1 with a hero dead and 2 heroes dead at 9. A later vanguard's battles count in neither. The fields are absent with no battle at 7 or more, so `--near-source` records and the refactor guard's fixture keep their shape. | R1 |
| S16-A2 | `levelDamage` is 0 at levels 1 to 8, 1 at 9 and 10, 2 at 11, 5 at 18 and 6 at 20. A level 11 hero's derived damage bonus is 2 more than the same hero's at level 8 with the same attributes, nodes and gear; a level 9 bandit's is 1 more than the formula without the line; a monster's block is unchanged. | R2 |
| S16-A3 | The character panel's damage hover for a level 13 hero names "+3 from level"; the manual states the rule with its two numbers. | R3 |
| S16-A4 | Each kept count has its encounter test updated; a count not kept leaves `git diff` on `encounters.ts` empty for it. Each trial's figures and its keep or revert are in the plan's `log.md`. | R4 |
| S16-A5 | With B3 kept, `source_guardians` at threat 20 fields a Horror of armour class 70; at threats 1 to 5 the near-home Horror is unchanged (its block and `--near-source` hash). | R5 |
| S16-A6 | A forecast of 40 trials in which hero 1 falls in 10 and hero 2 in 6 has `fallen` [10, 6, 0] and a hint naming "Aldric about 25%, Brenna about 15%; 0.4 heroes lost on average". With no fall the hint is as today. The estimate fixture's samples and hashes are unchanged; only the field is added. | R6 |
| S16-A7 | `one`, `company`, the days and the heroes dead are inside their bands; `rl10` is at least 357; each band read in §6's table. | R7 |

## 4. Current system and diagnosis (inspected and measured)

### 4.1 How the trace was made

- **The campaign log.** `long` 100 from seed 1 with `--log jsonl` at `ce0d980` (runlog #886, 4 min 13 s). Its summary equals stage 15's final run (step 07, #783) line for line, so the trace is the stage 15 state. Every battle's `battle_start` carries the party's stats, levels and main hands; `attack`, `cast`, `ability`, `status_tick` and `battle_end` carry every blow and who stood at the end.
- **`an.py`** walks the log: for each battle at threat 7 or more it records the generation (vanguard wipes so far in the campaign), the party, the outcome, the heroes dead (not standing at `battle_end`) and the last blow each took, damage dealt and taken, and the mean chance to hit each way. Its counts equal C1's (634 and 355 battles; 611 and 321 won).
- **`replay.ts`** replays logged battles: it rebuilds each `battle_start`'s units as a `BattleSetup` and fights it again on fresh seeds with the simulator's policies, optionally with a patch to the heroes' or foes' stats. Unpatched it reproduces the campaign: 0.959 at threat 7 (campaign 0.964), 0.889 at 9 (0.904), 0.32 at the Source (0.33 first vanguard, 0.38 all). It measures one battle's sensitivity, not the campaign's feedback (a stronger party levels differently).
- **`cell.ts`** fights one encounter with the ready-made party at a level, in the expected kit of another level, of three or five heroes.
- **The campaign prototypes** run a scratch copy of `src/` and `scripts/` with each change behind an environment flag, `long` 100 from seed 1: B1 from level 8 (#887); B1 from 8 with B2's threat 9 counts and B3 (#888); the same with B2's threat 7 count (#889); then, after `one` came out at 252 with the line from 8 (#891), B1 from level 9 alone and with all of B2 and B3 (#893), and the early figures for B1 from 9 with B2 (`one` #892, `rl10` #894).
- Every claim below is marked **observed** (counted in a log) or **inferred** (reasoned from counts). The evidence is listed in §8.

### 4.2 Where the first vanguard ends (observed)

| The first vanguard | Campaigns |
| --- | --- |
| Wiped at threats 2 to 5 | 17 (3 at 2, 13 at 3, 1 at 5) |
| Wiped at threat 7 | **23** |
| Wiped at threat 9 | **34** |
| Wiped at threats 12 to 18 | 8 |
| Wiped at the Source | 12 |
| Never wiped (beat the Source at its first try) | 6 |

- **Rings 7 and 9 decide most campaigns:** 57 of the 83 first vanguards that reach threat 7 die there.
- **Losses are not stalls:** none of the 989 first-vanguard battles at 7 and 9 reached the round limit. 11 of the 57 losses came short-handed (below the party limit).
- **A first vanguard that passes ring 9 hardly loses until the Source:** 0.98 at 12 (232 battles), 0.99 at 15 (170).

### 4.3 Who dies, to what (observed)

**The five encounters** (first vanguard; won battles with a hero dead, as a share of all its battles there):

| Threat, encounter | Battles | Won | Won with a hero dead | Heroes dead a battle | Party's mean level (lowest) |
| --- | --- | --- | --- | --- | --- |
| 7 Bandit Camp | 179 | **0.93** | 0.21 | 0.33 | 8.0 (6.1) |
| 7 Wolf Pack | 112 | 0.96 | 0.19 | 0.27 | 8.5 (6.8) |
| 7 the other four | 343 | 0.98–1.00 | 0.06–0.24 | | |
| 9 Worg Riders | 27 | **0.63** | 0.37 | 0.59 | 11.7 (10.6) |
| 9 Wolf Pack | 31 | **0.77** | 0.29 | 0.52 | 11.5 (10.4) |
| 9 Salamander Pool | 30 | **0.83** | 0.43 | 0.87 | 12.8 (11.7) |
| 9 Ogre Camp | 61 | **0.87** | 0.30 | 0.48 | 11.5 (10.3) |
| 9 Wyvern Roost, Bandit Company, Spider Nest | 206 | 0.96–1.00 | 0.05–0.15 | | |

- **The outliers field more and tougher foes:** the Worg Riders and the Wolf Pack at 9 field five foes with 455 and 415 hit points among them, against 224 to 255 for the three easy encounters. `WORG_RIDERS.counts` is `[3, 3, 5]`: two more foes from threat 8 to 9. The ring cells (expected kit, party of the threat's level) read them lowest of ring 9 already: WR9 326, WP9 358, against 312 to 442 (`bands.md`).
- **Wins cost front-liners.** At 7 and 9 the first vanguard won 932 battles and buried 290 heroes: 258 melee, 24 casters, 8 archers. The blows that killed most: the Ogre Brute (33), the Pool Salamander's fire spit (28), the Worg Rider (27), the wolves (46 among three kinds), the bandits' Hedge-Mage and Crossbowman (37).
- **What a death costs** (stage 15): a hero dead far out sends the vanguard home to refill (C2), about 125 days, and a refilled vanguard fights below its best hero's level. Heroes dead a campaign: 5.8.

### 4.4 The damage line, by threat (observed; first vanguard)

| Threat | Battles | Won | Mean level | Main-hand tier | Heroes' chance to hit | Foes' chance to hit | Damage a hero's hit | Hit points a foe | Rounds | Dealt / taken a round |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | 634 | 0.96 | 8.4 | 1.57 | 67% | 55% | 8.9 | 62 | 7.3 | 36 / 16 |
| 9 | 355 | 0.90 | 11.6 | 2.0 | 72% | 62% | 11.1 | 70 | 7.5 | 48 / 22 |
| 12 | 232 | 0.98 | 14.9 | 2.7 | 76% | 58% | 13.8 | 96 | 6.7 | 59 / 20 |
| 15 | 170 | 0.99 | 16.9 | 3.2 | 67% | 59% | 14.7 | 107 | 8.0 | 54 / 22 |
| 20 (the Source) | 18 | 0.33 | 18.6 | 3.5 | **44%** | **78%** | 16.7 | 130 | 12.9 | **28 / 55** |

- **The hero ceiling (campaign §6.4) is real at the Source.** Damage a hit roughly doubles from 7 to 20, but foe hit points double too and the foes' armour class grows 5 a level (`FOE_AC_PER_LEVEL`). The ready vanguard deals half what it takes each round.
- **Rings 7 and 9 are not a wall.** Hit chances there are 67 to 72%; the losses come from the five encounters (§4.3), not from armour.
- **Every hero kind pulls its weight:** melee, archers and casters each deal about a third of the damage at every threat (observed). So a change to spells alone moves a third of the damage.

### 4.5 The Source (observed)

- **26 Source battles in 25 campaigns, 10 won.** Parties of five at levels 18 to 20, main hands of tier 3 (1 of 8 parties all tier 3 won) or tier 4 (4 of 8 won). The foes: the Horror (171 hit points, armour class 80, chance to hit 125, piercing 21, regeneration 2) and two Blight Cultists at level 20 (109 hit points, armour class 82, chance to hit 130).
- **The cultists kill; the Horror holds.** Of 103 heroes dead there, 79 fell to the cultists' blows and lightning, 24 to the Horror. But replays that lower one foe's armour class and chance to hit by 10 give: the Horror 0.61, the Acolyte 0.41, the Zealot 0.39 (from 0.32). The Horror's 171 hit points behind armour class 80 keep the party's blows off the cultists' backs.
- **The cells overstate the campaign's parties.** `cell.ts` at level 18 with five heroes (three fighters, the archer and the mage) wins 1.00 in the expected kit of level 18, 0.98 in that of 14 (tier 4) and 0.77 in that of 10 (tier 3). The campaign's own tier-4 parties won 4 of 8. Their stats are close (to hit 105 to 112, damage +12 to +15, armour class 50 to 66); what differs is runes (0.5 worn against 3 to 4), the recruits' builds and the copied fighters (inferred, not traced). **The ring and Source cells, read in the expected kit, are not the campaign's battles; the replay is.**

### 4.6 What moves a battle (observed; `replay.ts`, the campaign's own battles)

| Patch (each alone) | Threat 7 (634 × 4) | Threat 9 (355 × 4) | The Source (26 × 20) |
| --- | --- | --- | --- |
| None | 0.959 | 0.889 | 0.32 |
| Heroes' weapon damage +2 | 0.984 | 0.936 | 0.42 |
| Heroes' weapon damage +4 | 0.993 | 0.965 | 0.58 |
| Heroes' weapon damage +6 | — | — | 0.70 |
| Heroes' to hit and spell skill +10 | 0.984 | 0.933 | 0.63 |
| Heroes' armour class +10 | 0.982 | 0.934 | 0.52 |
| Heroes' resistance +2 (+3 at 20) | 0.978 | 0.923 | 0.43 |
| Casters' spell power +4 | — | — | 0.40 |
| Foes' armour class −10 | 0.980 | 0.935 | 0.63 |
| Foes' chance to hit −10 | 0.983 | 0.933 | 0.52 |
| The Horror's armour class −10 | — | — | 0.52 |
| One foe fewer: Worg Riders 9; Wolf Pack 9; Ogre Camp 9; Salamander Pool 9; Bandit Camp 7 | 0.916 → 0.991 (BC7) | 0.66 → 0.97; 0.71 → 0.94; 0.84 → 0.97; 0.86 → 0.99 | — |

- **Damage is the cheapest lever per point.** +2 weapon damage buys as much at 7 and 9 as +10 to hit or −10 to the foes' armour class.
- **A foe fewer is a cliff.** Each outlier goes from the worst of its ring to among the best; B2 takes one foe from three of them, not five (§5.3).
- **Spell power is weak** at the Source (+0.08 for +4), because spells already ignore resistance and the casters deal a third.

### 4.7 The forecast at threat 7 (inspected and observed)

- **The estimate already shows a cost.** `forecastLabel` (`src/game/forecast.ts`) adds the chance a hero dies whenever a trial saw one: "Auto-resolve (win >95%, a hero dies 20%)" on the world map, "Auto (>95%, dies 20%)" in battle; the hint says "a hero dies in about 20%". The manual's Auto-resolve section says so, and `e2e/debug.test.ts` checks both labels. Stage 15's play note ("the forecast speaks of the win, not of the cost") recorded the win figure only; whether the death figure showed was not noted (inferred: it almost certainly did, below).
- **What it would read.** The estimate plays the same `aggressive` policies as the simulator, so the campaign's battles are draws from it. For the first vanguard at threat 7 some hero fell in 21% of battles (0.17 in won ones), at 9 in 29%, at the Source in 94%. With a 20% chance, 40 trials miss every death about once in 7,000 estimates (inferred). At the Salamander Pool at 7, where stage 15's player lost two front-liners at "95%", 24% of won battles buried a hero (63 battles): the label would read about "dies 25%".
- **What it does not show:** how many heroes fall (0.28 a won battle at 7, but 0.87 at the Salamander Pool at 9) and **who** (nine in ten are the front-liners). A player who sees "dies 25%" cannot tell whether to swap, heal or armour the front, or whether two heroes are at stake.

### 4.8 The prototypes (observed; guide the design, not its acceptance)

Two settings of the line were tried: from level 8 (`DAMAGE_LINE_FROM` 6, +1 at 8, +7 at 20) and from level 9 (7, +1 at 9, +6 at 20). The first put `one` at 252, above its band; the second is the one §5.2 proposes.

| Reading (`long` 100, seed 1) | Stage 15 final | B1 from 8 | B1 from 8 + B2 (threat 9) + B3 | B1 from 8 + B2 + B3 | **B1 from 9** | **B1 from 9 + B2 + B3** |
| --- | --- | --- | --- | --- | --- | --- |
| The Source of 100 (out of days) | 10 (0) | 20 (1) | 34 (5) | 46 (1) | **19** (2) | **43** (0) |
| Fought the Source, all ready | 25 | 30 | 43 | 51 | 26 | 45 |
| First vanguard at 7; 9; 20 | 0.96; 0.90; 0.33 | 0.96; 0.91; 0.64 | 0.96; 0.96; 0.71 | 0.98; 0.97; 0.77 | 0.97; 0.91; 0.65 | **0.99; 0.96; 0.85** |
| First vanguard wiped at 7; 9 | 23; 34 | 23; 33 | 23; 21 | — | — | — |
| Won with a hero dead at 7; 9 (first vanguard) | 0.17; 0.20 | 0.14; 0.20 | 0.13; 0.14 | — | — | — |
| `Kit at 10` mean | 1.71 | 1.62 | 1.64 | 1.59 | 1.66 | 1.65 |
| Days; heroes dead a campaign; recruits | 1026; 5.8; 21.5 | 915; 5.0; 15.8 | 1245; 6.2; 25.9 | 1213; 6.9; 23.4 | 1031; 5.5; 21.6 | 1083; 6.5; 20.2 |
| Early: `one`; `rl10` (500, B1 and B2; B3 cannot reach them) | 228; 359 | — | — | **252**; 382 (#891, #890) | — | **234; 382** (#892, #894) |
| Runlog | #886 | #887 | #888 | #889 | #893 (first run) | #893 (second run) |

(The last two columns ran as one runlog entry, #893, one after the other; "—" is a reading the run did not log.)

- **B1 alone doubles the Source** through the Source fight itself (0.33 → 0.65). It hardly moves rings 7 and 9 in the campaign (0.97, 0.91), though the replay gave +2 damage 0.94 at 9: the line gives +1 to +2 at ring 9's levels (10 to 12), and the vanguard reaches ring 9 a little sooner (inferred).
- **B2 is what moves rings 7 and 9,** and with B1 and B3 the first vanguard reaches the Source in about half the campaigns and wins there 0.85.
- **The early figures:** the line from 8 reaches the near-home Source's parties (`one` heroes end at 7.7 at most on average, some at 8 or 9) and took `one` to 252; from 9 it is 234. `rl10` rose into its band (382 from 8): its parties fight at 8 to 10, where the line acts.
- **The kit falls a little** (1.71 to 1.59–1.66): more campaigns reach level 10 (45 to 65 against 48), some sooner and with less gold spent (inferred). Read against the kit's own design (Q4), not against this stage.
- **The days:** longer with B2 and B3 (1,083 to 1,245 against 1,026), because more campaigns live to the Source; out of days 0 to 5 of 100 (stage 15 Q4's flag is above 5).

### 4.9 Versions and constants (inspected)

- `SAVE_VERSION` 37 (`src/game/save.ts`), `LOG_SCHEMA_VERSION` 27 (`src/engine/battleEngine.ts`).
- `FOE_AC_PER_LEVEL` 5, `FOE_TO_HIT_PER_LEVEL` 5, `FOE_DAMAGE_LEVEL_STEP` 2, `FOE_HP_PER_LEVEL` 1.15 (`src/combat/combat.ts`).
- `SOURCE_HORROR_STATS`: 171 hit points, armour class 80, resistance 3, chance to hit 125, piercing 21, regeneration 2.
- `ENCOUNTER_COUNTS`: Bandit Camp `[2, 2, 2, 4, 4]` (3 to 7), Wolf Pack `[4, 4, 4, 5]` (6 to 9), Worg Riders `[3, 3, 5]` (7 to 9).
- The hero's weapon damage bonus today: strength's might (melee only), Heavy Hand or Deadly Aim (+2), Weapon Mastery (+2), the tier (+2 a tier) and the grade (+1, +2). Nothing grows with level.
- `FORECAST_SAMPLES` 40; `Forecast` is `{ samples, wins, heroLost, stalled }`.
- `KITTED_FIGHTER_GROWTH` (`combat.ts`) is recomputed by a test in `scripts/simulate.test.ts` from `deriveCombatStats`, and `foeYardstick(level, 'expected')` reads it.

## 5. Design

### 5.1 B0: the cost in the record (R1)

- **New optional `CampaignRecord` field** in `scripts/campaign/record.ts`, counted in `countGeneration`'s caller (`fightAt`, `scripts/campaign/run.ts`) after `rewardVictory`: `firstCost?: Record<number, [wonWithDeath, heroesDead]>`, by threat, for the first vanguard's won battles only. Absent until such a battle.
- **New summary line** directly after `First vanguard short-handed at threat 7+:`
  `First vanguard's cost: threat 7 0.17 of battles won with a hero dead, 0.28 heroes a won battle; 9 0.20, 0.37; …`
- **Why:** the user's "cost" is a reading no line gives now; the keep rules of B1 and B2 read it, and F1's play script compares it with the estimate.
- No event changes; `LOG_SCHEMA_VERSION`, the 50-campaign hash and the refactor guard do not move (the guard's five campaigns never reach threat 7).

### 5.2 B1: the damage line (R2, R3; rule, Q1)

- **Rule,** in `src/character/character.ts`:

  ```ts
  /** The level from which a character's blows grow, and the levels each further point takes (campaign §6.4's damage line). */
  export const DAMAGE_LINE_FROM = 7
  export const DAMAGE_LINE_STEP = 2
  /** Weapon damage a character's level adds: 0 to level 8, 1 at 9 and 10, 2 at 11 and 12, … 5 at 17 and 18, 6 at 19 and 20. */
  export function levelDamage(level: number): number {
    return Math.max(0, Math.floor((level - DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))
  }
  ```

  `deriveCombatStats` adds `levelDamage(character.level)` to `damageBonus`, for every weapon (a wand's and a bow's shots too) and bare hands. Spells, techniques' own damage, on-hit damage and monsters' blocks are untouched.
- **Why weapon damage and not to hit or spells.** §4.6: +2 damage buys as much as +10 to hit at 7 and 9, and spells are the weakest lever. Damage is also the line campaign §6.4 names: heroes grow in hit points and accuracy, foes in armour class and damage, and the heroes' damage is the column that does not grow (bare fighter 10.5 to 13.5 a turn from level 1 to 20, `FIGHTER_GROWTH`).
- **Why from level 9, every second level.** It leaves levels 1 to 8 alone. From level 8 (`DAMAGE_LINE_FROM` 6) the prototype took `one` to 252, above its 250 band: the near-home campaign's heroes reach 8 and 9 before the Source (§4.8). From level 9 `one` is 234 (#892). +5 or +6 at the Source (levels 18 to 20) is a little under the damage of the gap between the campaign's tier 3.5 and the expected tier 5 (`TIER_BONUS` gives +2 a tier; §4.5). The prototype took the Source fight from 0.33 to 0.65.
- **Why a step of 2.** The replay (§4.6) puts +6 damage at the Source at 0.70; a step of 1 would give +11 by 18, which would make the late rings trivial (the first vanguard at 12 and 15 already wins 0.98 and 0.99). A step of 3 is the offset if `rl10` passes 420.
- **Why for bandits too.** Bandits are built by hero rules to mirror the party (`bandits.ts`). A Bandit Company at 9 gains +1, a Freebooter Host at 18 +5. No Bandit Camp gains it (threats 3 to 7, levels 3 to 7). A rule for heroes alone would need a flag through `deriveCombatStats` and break the mirror.
- **What the player sees:** the character panel's damage figure includes it (it is derived). Its hover adds the line's share: "+2 from level" at level 11 (R3). The manual's "Experience and levels" (§7) gains one sentence: "From level 9 every hero's weapon blows do 1 more damage, and 1 more every second level after (+6 at levels 19 and 20); bandits grow the same way." Bandits' stats in battle show the figure as they do today.
- **Consequences for the yardstick:** `KITTED_FIGHTER_GROWTH`'s damage column rises from level 9 (+1 to +6). The test that recomputes it fails by design and the rows are re-recorded in B1's step. `foeYardstick(level, 'expected')` then asks foes for more hit points (3 to 6 blows): a kind below the new lower bound is named in `EXCEPTIONS` with "the damage line (stage 16)", not retuned; this stage does not retune foes to the yardstick.
- **The bandit cells and the policy snapshot** may move (bandits at 9 or more): re-record the snapshot only if it fails, saying why.
- **Keep rule (K1):**
  - the Source of 100 rises by at least 5 (from 10);
  - the first vanguard's rate at 7 and 9 does not fall by more than 0.03;
  - the cost line at 7 and 9 does not rise;
  - `one`, `company`, the days and the heroes dead are in band and `rl10` is at least 357 (and not above 420);
  - and the user says yes (Q1).

  Prototype (from level 9): 19 of 100; 0.97, 0.91; `one` 234 (with B2). From level 8 the cost line read 0.14 and 0.20 against 0.17 and 0.20.

### 5.3 B2: the ring outliers (R4; foe trial, Q2)

- **Changes** (`src/game/encounters.ts`, `ENCOUNTER_COUNTS` through each `EncounterDef`), measured one at a time on B1's kept state, in this order:
  1. **Worg Riders** `[3, 3, 5]` → `[3, 3, 4]`: the worst encounter of ring 9 (0.63), and the only count that rises by two in one threat.
  2. **Wolf Pack** `[4, 4, 4, 5]` → `[4, 4, 4, 4]`: the second worst (0.77).
  3. **Bandit Camp** `[2, 2, 2, 4, 4]` → `[2, 2, 2, 4, 3]`: 13 of ring 7's 23 wipes. Threats 3 to 6 are unchanged, so BC3, BC4 and BC5 cannot move.
- **Why counts.** They are the lever `levers.md` puts first for the high roster's encounters, and a count that falls as the threat rises has precedent (the Wyvern Roost, the Barrow Wights, the Hill Giant Steading, the Blight Cult, the Lich's Court). A block change would move the kind wherever it is fought.
- **Why not the Ogre Camp and the Salamander Pool.** They lose less (0.87, 0.83 on 61 and 30 battles), their cells sit mid-reading (OC9 442, SP9K 397), and the replay's cliff (§4.6) says one foe fewer would make them easy. They are reported, and the next step if K2 leaves ring 9 short.
- **What it moves early:** threats 7 and 9 reach `rl10` through `SPAWN_KINDS` (`levers.md`). The prototype's `rl10` with B1 and all three: 382 with the line from 8 (#890), 382 with it from 9 (#894). The two settings of the line gave the same 382, which suggests the rise is B2's counts, not the line (inferred; B1 and B2 were not measured apart on `rl10`; the plan does). 382 is inside the band (370 to 420), above stage 15's 359.
- **The cells:** WR9, WP9 and BC7K are re-measured and reported against the 300 to 475 reading; a cell above 475 is reported, and the user decides (Q2).
- **Experience:** one foe fewer gives less experience at that threat. Threat 9 still gives more than threat 7 for each (Worg Riders 4 level-9 riders against 3 level-7; Wolf Pack 4 against 4 at higher level); the Bandit Camp at 7 gives less than at 6 (3 against 4), the precedent the Wyvern Roost set at 11.
- **Keep rule (K2), each count:** the first vanguard's rate at its threat rises by at least 0.01 (it is about 350 to 650 battles), the Source of 100 does not fall, the cost line at its threat does not rise, `company` and the days hold and `rl10` is at least 357. Prototype (all three, with B1 and B3): 0.98 and 0.97, the Source 46.

### 5.4 B3: the far Source (R5; foe trial, last, Q3)

- **Change:** `SOURCE_HORROR_STATS.ac` 80 → 70 (`src/combat/combat.ts`). Only the Source at 20 (`SOURCE_AT_20`) fields it; the near-home Horror (`BLIGHT_HORROR_STATS`) and every early figure are untouched (the 50-campaign hash and `--near-source` runs cannot move).
- **Why the Horror and its armour.** §4.5: the Horror is the lever (0.61 for −10 armour class and chance to hit together, 0.52 for armour class alone, against 0.41 and 0.39 for a cultist). Armour class keeps its blows as they are, so the fight's danger (the cultists' lightning, the Horror's breath) stays.
- **Why last.** It is the only change that makes the Source easier rather than the heroes stronger, and stage 15's Q5 named it a last resort. It is measured after B1 and B2, on what they leave.
- **The yardstick:** the Horror's armour class falls from 80 inside `foeYardstick(20, 'expected')` to 70; if outside, it is named in `EXCEPTIONS` ("tuned to the campaign's kit, stage 16").
- **The cell SGK20** (expected kit, 445 now) rises; it is report only.
- **Keep rule (K3):** the Source of 100 rises by at least 5 over B2's kept state, the first vanguard's rate at 20 rises, and the user agrees (Q3). Prototype (with B1 and B2's threat 9 counts): 34 of 100, 0.71 at 20; the replay on stage 15's parties alone: 0.32 → 0.52.

### 5.5 F1: who is at risk (R6; player-facing, Q5)

- **`Forecast`** (`src/game/forecast.ts`) gains `fallen: number[]`, one count per player unit in setup order, raised in `Forecaster.record` for each player unit at 0 hit points when a trial ends. `heroLost`, `wins` and `stalled` are unchanged; no trial changes.
- **The hint** (`forecastHint`), after "a hero dies in about 25%", adds the heroes whose own figure rounds to 5% or more, highest first, at most three, and the heroes lost on average:
  > Estimate from 40 trial battles with the AI playing your side: it wins over 95% of them, and a hero dies in about 25%: Aldric about 20%, Garrick about 10%; 0.3 heroes lost on average. Your own play may do better.

  With no fall in any trial the hint is as today. The names come from the caller: `forecastHint(forecast, names)`, where `WorldScene` passes the party's members' names in order and `BattleScene` the player units' names.
- **The button's label does not change.** It is already at its widest ("Auto-resolve (win >95%, a hero dies >95%)", checked by `e2e/debug.test.ts`), and the names belong in the hover.
- **Why this and not a cost on the label.** §4.7: the label already carries the death chance. What the player lacks is who and how many; that is a reading, not a figure to fit in a button.
- **No save or log change:** `Forecast` is never saved and no event changes.
- **The manual:** §5 "Auto-resolve", "The estimate" paragraph: the hover names the heroes most at risk and the heroes lost on average. The screenshot that shows the world map's estimate panel, if any shows the hover, is retaken (`yomi-manual`); none is known to (the plan checks `docs/manual/images/`).

### 5.6 What is not changed, and why

- **Grades 4 and 5.** In the campaign they would sell or forge only once the post or workshop reach levels the careful company reaches late (the workshop at 2.1 at the end; forge-ready by level 15 in 23 of 27 campaigns). They would add about +1 to +2 damage a grade at the Source, which B1 already gives to every hero. They need item ids that parse (`isGrade`), names, the post's and workshop's lines, saves by id and the manual's grade table. Recorded as Q1's alternative.
- **Higher-tier spells.** §4.6: spell power is the weakest lever (+0.08 for +4 at the Source); each new spell is a node, a look, a sound and a policy rule. Recorded as Q1's alternative.
- **The policy.** The simulator does not read the estimate (§2, Out).
- **The Ogre Camp and the Salamander Pool** (§5.3).

### 5.7 The kit target: a design of its own (Q4)

- **The answer:** the kit target (`Kit at 10` main-hand mean 2.0) is **not** in stage 16; it gets its own design.
- **Why:**
  - **Its levers are the economy's.** Stage 15 §4.5 showed the limit is gold at the visit that raises the post to 3, and the tier-up that waits for the next visit. What moves it is a tier's or building's cost, the post's or workshop's levels, or when the company walks home: none is a battle rule.
  - **It buys little battle strength.** 0.29 tier is about 0.6 weapon damage (`TIER_BONUS`, +2 a tier). By the replay that is about +0.01 a battle at threat 9 (inferred, linear from +2's +0.047). B1 gives +2 to +3 at ring 9's levels.
  - **Measured together they confound.** B1 and B2 move the kit (1.71 to 1.59–1.64 in the prototypes) by changing when campaigns reach level 10. A kit change in the same stage would be read through that shift, as stage 14's G2 was read through who fought (stage 15 §4.3).
  - **Its question is the user's.** After three stages of misses (1.20, 1.53, 1.71), the next design should start by asking whether 2.0 at level 10 is still the target, or whether the expected kit itself is re-based on what the company reaches (§4.5: the cells overstate the campaign's parties).
- **What stage 16 does for it:** reports `Kit at 10` and `Kit at 15` each trial, and notes the fall B1 and B2 cause, so the kit's design starts from a measured baseline.

### 5.8 Versions, assets and docs

- **`SAVE_VERSION`** unchanged (37): B1 is derived (`deriveCombatStats`), B2 and B3 change encounter data, F1 an unsaved estimate.
- **`LOG_SCHEMA_VERSION`** unchanged (27): no event's shape changes; attack events carry the larger damage as numbers.
- **Assets:** none. No spell, grade, unit or icon is added. (Q1's alternatives would need them: a new spell needs a battle look and a sound; a grade needs none, sharing its family's icon.)
- **The manual** (`yomi-manual`): §7 "Experience and levels" (B1), §5 "Auto-resolve" (F1), §3 "Monsters" only if it states a count (B2; it does not today), and any screenshot of a level 9+ character panel whose damage figure changes (the plan lists `docs/manual/images/` against it).
- **Reference and skills:** `characters.md` (B1: the damage line in the weapon damage bonus), `game.md` ("Scaling": the stage 16 history line, the counts, the far Horror; "The auto-resolve estimate": `fallen`), `simulator.md` (B0's line), `levers.md` (the damage line as a lever; B2's counts; the replay as the reading for a battle change), `bands.md` ("Now").

## 6. Balance and measurement

**The bands are the user's and do not move in this design.**

| Measure | Band | Now (stage 15) | Stage 16 |
| --- | --- | --- | --- |
| `one` | 215–250 | 228 | in band. B1 reaches heroes of 9 or more only; B2's Bandit Camp count is at threat 7. Prototype (B1 from 9 + B2): 234 (#892); from 8: 252 (#891). |
| `company` | 220–260 | 227 | in band |
| `rl10` | 370–420 | 359 (floor 357) | at least 357, at most 420. Prototype (B1 from 9 + B2): 382 (#894); from 8: 382 (#890). |
| Days (`one`) | 243–297 | 262 | in band |
| Heroes dead | ≤ 2.0 | 1.1 | in band |
| Cells | as `bands.md` | — | BC3 to BC5, SN5, SP5, GR3, SG7, SG10 cannot move by B2 or B3; B1 reaches none of their levels (3 to 5) but SG10 (level 10, accepted at 0), which may rise |
| Waiting check | campaign > waiting | 2.2 vs 0.9 | holds (report) |
| Refactor guard; 50-campaign hash | — | `122e7d56…a0e1` | B0 and B3 cannot move them. B1 and B2 may (a hero at 8 in the five or fifty early campaigns, a Bandit Camp at 7): the plan names B1's step as the one that re-records them, and B2's if it moves them again, with the figures. |

**Offsets if a band is pushed** (each one change, recorded):

| Pushed | Offset, in order |
| --- | --- |
| `one` or `company` by B1 | `DAMAGE_LINE_FROM` 8 (the line from level 10), then revert and ask. |
| `rl10` below 357 by B2 | Revert the last count kept, then ask. |
| `rl10` above 420 by B1 | `DAMAGE_LINE_STEP` 3 (from level 10 every third level), then ask. |
| A ring cell above 475 by B2 | Report; the user decides (Q2). |

**The stage's own figures** (`long`, 100, seed 1; 500 from seeds 1 and 2 at the end):

| Reading | Stage 15 | Stage 16 | Kind |
| --- | --- | --- | --- |
| The Source of 100; 500 (seeds 1, 2) | 10; 60, 48 | up (prototype about 20 to 46 of 100) | **report**, read by K1 to K3 |
| First vanguard at 7, 9, 20 | 0.96, 0.90, 0.33 | not down; up with B2 | keep-rule input |
| B0's cost at 7, 9 | 0.17, 0.20 won with a death | not up | keep-rule input |
| `Kit at 10`; `Kit at 15` | 1.71; 2.9 | reported (prototype 1.59–1.64) | report (Q4) |
| Workshop at the end; at 10 | 2.1; 1.1 | reported | report (accepted at 1.1) |
| Days; out of days | 1026; 0 | reported (prototype 915 to 1245; 1 to 5) | report (stage 15 Q4's flag: above 5) |

**The order of measuring** (`yomi-measure`, one run at a time):
1. **Baseline:** cite stage 15 step 07 and this design's #886 (identical).
2. **B0:** the 50-campaign hash identical; `long` gives the cost line.
3. **B1:** the hash and the refactor guard (re-recorded here if moved); `long`; `one`; `company`; `rl10`; the cells `sg10`, `bco9k`, `fh15k`. K1.
4. **B2,** each count in turn: the hash; `long`; `company`; `rl10`; its cell (`wr9`, `wp9`, `bc7k`). K2.
5. **B3:** `long`; `sgk20`. K3.
6. **Final:** `standard` (`one`, `company`, `rl10` and the cells), `long` 100, `long` 500 from seeds 1 and 2 (`--log none`), and `long --waiting`.

**Run times** (this machine, under load): `long` 100 took 3.5 to 4.2 min in the prototypes; longer campaigns (B2, B3) about 1.2 times stage 15's. `long` 500 about 20 to 25 minutes; start it detached (`running.md`).

## 7. Verification

**Test layers:**

| Rule | Layer |
| --- | --- |
| R1 (the cost counts and line; absent fields) | domain (`scripts/simulate.test.ts`) |
| R2 (`levelDamage`; heroes and bandits; monsters untouched) | domain (`src/character/character.test.ts`, `src/game/bandits.test.ts`) |
| R2's yardstick consequence (`KITTED_FIGHTER_GROWTH` re-recorded; `EXCEPTIONS`) | domain (`scripts/simulate.test.ts`, `src/game/encounters.test.ts`) |
| R3 (the panel's hover) | scene smoke (the character panel's test) |
| R4 (the counts) | domain (`src/game/encounters.test.ts`) |
| R5 (the far Horror; the near one unchanged) | domain (`src/game/encounters.test.ts`) |
| R6 (`fallen`, the hint) | domain (`src/game/forecast.test.ts`); the world map's hover text in the running game: e2e (`e2e/debug.test.ts`, which already reads the label) |

`npm test` passes; `npm run test:browser` once after F1 and B1's panel change.

**Simulator:** §6.

**Play script** (the dev build, `?seed=42`, walked and noted in the implementation notes, each note marked observed or inferred):
1. **The damage line.** A new game; `level 8 all auto`, read Aldric's damage in the character panel; `level 9 all auto`, read it again: 1 more, and the hover names "+1 from level". At `level 13`: "+3 from level".
2. **Who is at risk.** `goto` a threat 7 nest (an ogre camp or a salamander pool) with a level 8 party; read the world map's Auto-resolve label and its hover verbatim (the death chance, the named heroes, the heroes lost on average). Auto-resolve; note who fell against who was named.
3. **The outliers** (if kept): `fight worg_riders 9` and `fight wolf_pack 9` show four foes; `fight bandit_camp 7` three.
4. **The Source** (if B3): `fight source_guardians 20` with a level 18 party (`level 18 all auto`, tier 4 gear by the console); note the Horror's armour class on hover (70) and the estimate.
5. **A stretch of play** as stage 15's section 3, to ring 7: note each estimate's hover before a threat 7 battle and the heroes who fell.

**Done when** the tests pass, §6's bands hold (or the user decides), the trials are kept or reverted by their rules, the docs are current and the play script is walked.

## 8. Open questions and assumptions

**Questions for the user** (each has a recommended default, which the design is written to):

- **Q1. The damage line (B1): a rule of play.**
  - From level 9 every character's weapon blows do 1 more damage, and 1 more every second level (+6 at 19 and 20), bandits included.
  - The alternatives:
    - a damage perk line (nodes heroes choose): the reference's wording, but a node a tier per tree, the tree view, the plans (`AUTO_PLANS` must take them or the simulator never does) and path parity;
    - grades 4 and 5 (§5.6): reach the vanguard late and only through the economy;
    - higher-tier spells (§5.6): the weakest lever, and content per spell;
    - to hit instead of damage (+5 every second level from 9): about as strong by the replay, but it closes on the 95% cap at the home rings' armour.
  - **Recommended: yes, as written.** It is the one change that doubles the Source alone (10 → 19), it acts where the ceiling is (the Source), it needs no content, it leaves levels 1 to 8 alone, and with B2 it keeps `one` in band (234) and `rl10` back in its band (382, the rise inferred to be B2's).
  - Blocks: B1 and its docs. B0 and F1 go ahead without it; B2 and B3 are then measured on B0.
- **Q2. The ring outliers (B2): foe tuning in rings 7 and 9.**
  - Three counts fall by one (§5.3), each kept only by K2. The ring cells (300 to 475, read in the expected kit) will rise; a cell above 475 is reported, not offset.
  - **Recommended: yes, as trials.** They are the only changes that move the first vanguard's rate at 7 and 9 in the prototype (0.96, 0.91 → 0.98, 0.97), which is where 57 of 100 campaigns end.
  - The alternative: leave the encounters as tuned, and accept the Source at about 20 with B1.
  - Blocks: B2.
- **Q3. The far Source (B3): the Horror's armour class 80 → 70.**
  - **Recommended: yes, as the last trial,** kept only if it adds 5 of 100 on what B1 and B2 leave. It touches no early figure.
  - The alternatives: leave the Source as tuned to the expected kit; or tune it after the kit's own design (Q4) has moved the kit.
  - Blocks: B3.
- **Q4. The kit target: in stage 16, or a design of its own?**
  - **Recommended: a design of its own** (§5.7), opening with whether 2.0 at level 10 stays the target or the expected kit is re-based on what the company reaches. Stage 16 reports the kit only.
  - The alternative: a kit trial in this stage (for example tier 2 cheaper, or the tier-up bought before the post's level 3), measured after B3 with its own keep rule; it would be read through B1's and B2's shift of the kit.
  - Blocks: nothing in this stage; it decides what the next design is.
- **Q5. The forecast (F1): name who is at risk.**
  - The label already shows the chance a hero dies (§4.7). F1 adds, in the hover, each hero's chance and the heroes lost on average.
  - **Recommended: yes.** It answers "who and how many" without widening the button, changes no estimate, and costs no save or log version.
  - The alternatives: leave the estimate as it is (the label already gives a cost); or put the expected heroes lost on the label ("win >95%, 0.3 lost"), which would need the label's width checked again.
  - Blocks: F1.
- **Q6. The headline.** Two in three needs the first vanguard to survive the home rings, where 17 of 100 die today in the early bands' fights. This stage's prototype ceiling is about 46 of 100.
  - **Recommended: keep the vision as the measure, report the Source of 100 and 500 as before, and record that two in three needs the home rings and the kit (Q4) as well.** A target figure for this stage is the user's to set; the design proposes none.
  - Blocks: nothing; it says how the stage is judged.

**Assumptions** (non-blocking, recorded):
- **A1.** A careful player auto-resolves the long campaign's battles as the simulator plays them; the estimate and the simulator play the same policies (`AUTO_POLICY`, `ENEMY_POLICY`, `aggressive`), so the campaign's battles stand for what the estimate would show (§4.7).
- **A2.** The replay measures one battle's sensitivity with the party, foes and wounds held as the campaign had them; the campaign's feedback (levels, gold, refills) is measured only by the `long` prototypes.
- **A3.** The prototypes ran in a scratch copy outside the tracked tree, the changes behind environment flags; B1's prototype added the line to `damageBonus` as §5.2 states. They guide the design; the plan measures with `yomi-measure`.
- **A4.** 100 campaigns are noisy for the Source (one seed). The keep rules ask for rises of 5 of 100 and read the 500-campaign figures at the end.
- **A5.** "Who is at risk" counts a hero at 0 hit points when a trial ends; a hero Revive raised in that trial does not count, as `heroLost` does today.

**Risks:**
- **B1 changes the whole game from level 9,** bandits included: fights from ring 7 on are shorter and the late rings easier (the first vanguard at 12 and 15 already wins 0.98 and 0.99). The vision's "inside a ring the party outgrows its foes" is kept; "stepping into the next ring makes the fights hard again" holds less. The ring cells will read higher.
- **B1 moves the yardstick** (§5.2); kinds may need naming as exceptions.
- **B2 lowers experience at three threats;** the experience order is checked (§5.3).
- **Longer campaigns:** more campaigns reach the Source, so the days rise (1,213 to 1,245 in the prototypes) and with them the run time.
- **Noise:** ring 9's outliers are 27 to 61 battles each; the keep rules read the first vanguard's rate over the threat, not the encounter.

**Evidence** (outside git, in the worktree's ignored `logs/s16-design/`):
- `base.jsonl`, `base.txt` (runlog #886): stage 15 final, traced. `d1.*` (#887), `p2.*` (#888), `p3.txt` (#889): the prototypes. `p3-rl10.txt` (#890), `p3-one.txt` (#891): the early figures under B1 from 8 and B2; `p3-one-from7.txt` (#892), `p3f7-rl10.txt` (#894): from 9 and B2; `b1f7.txt`, `p3f7.txt` (#893): `long` with the line from 9.
- `an.py` (the battle analysis), `*-an.json` (its output), `q1.py` to `q3.py`, `ends.py` (where each first vanguard ends), `extract.py` (the battle starts), `starts-7.jsonl`, `starts-9.jsonl`, `starts-20.jsonl`.
- `replay.ts`, `battery.sh`, `replay-20.txt`, `replay-79.txt`: §4.6. `cell.ts`: §4.5.
- `proto-d1/`: the scratch copy (`EDGE_FROM`, default 6, and `EDGE_STEP` for the line; `P_RING9`, `P_BC7`, `P_HORROR_AC`).

## Implementation notes

Built as twelve steps (`docs/implementation-plans/long-campaign-stage-16/`; every figure is in its `log.md`, seed 1, `long` of 100 campaigns unless marked, one simulation at a time; the decisions and the user's answers are in `docs/features/long-campaign-stage-16.md`). The rules are in `docs/reference/characters.md` ("What a level brings"), `docs/reference/game.md` ("Scaling", "The auto-resolve estimate") and `docs/reference/simulator.md` ("Campaigns"). `SAVE_VERSION` (37) and `LOG_SCHEMA_VERSION` (27) did not move.

**What was built and kept.**
- **B0, the cost in the record:** `firstCost` on `CampaignRecord`, counted by `countCost` in `fightAt`, and the summary line `First vanguard's cost:` (`costLine`). Report only; the 50-campaign hash did not move.
- **B1, the damage line:** `levelDamage` (`DAMAGE_LINE_FROM` 7, `DAMAGE_LINE_STEP` 2) added to every character's weapon damage bonus in `deriveCombatStats`, bandits' too; monsters, spells and on-hit damage unchanged. `KITTED_FIGHTER_GROWTH` was re-recorded (a row at every level from 8) and the yardstick test's `EXCEPTIONS` follow: the Wyvern's hit points named, the Elder Wyrm's dropped.
- **B1-P, the panel hover:** pointing at the Character tab's `Damage:` line shows what the level adds and the rule (`damageHoverLines`, the `damageLine` probe).
- **B2, the counts:** the Worg Riders at 9 `[3, 3, 4]`, the Wolf Pack at 9 `[4, 4, 4, 4]` and the Bandit Camp at 7 `[2, 2, 2, 4, 3]`, all three kept (the Bandit Camp's count now falls at 7, as the Wyvern Roost's does).
- **B3, the far Horror:** `SOURCE_HORROR_STATS.ac` 70, from 80.
- **F1, who is at risk:** `Forecast.fallen`, and the hint naming up to three heroes and the average lost; the button's label unchanged. Step 09 also fixed a racy e2e test.
- **Not built:** step 07's offsets, which hold the bands if a trial pushes one; no band was pushed, so none ran.

**The trials** (each on the kept state before it; the keep rules of §6 and their working are in `log.md`).

| Change | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | Cost line at 7; 9 | Its cell | Early | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| Baseline (stage 15 final, B0 in) | 10 (0) | 0.96; 0.90; 0.33 | 0.17; 0.20 | — | `one` 228, `company` 227, `rl10` 359 | — |
| B1, the damage line | 19 (2) | 0.97; 0.91; 0.65 | 0.14; 0.15 | SG10 1; BCO9K 499; FH15K 463 | `one` 234, `company` 234, `rl10` 373 | kept (K1 met) |
| B2, Worg Riders 4 at 9 | 26 (2) | 0.97; 0.95; 0.67 | 0.13; 0.13 | WR9 497 | `company` 234, `rl10` 381 | kept (the user accepted WR9 497) |
| B2, Wolf Pack 4 at 9 | 33 (4) | 0.97; 0.96; 0.64 | 0.13; 0.16 | WP9 498 | `company` 234, `rl10` 387 | seed 1: the cost line at 9 rose 0.03, reverted; kept after the user's seed 2 check (0.14 to 0.15) |
| B2, Bandit Camp 3 at 7 | 33 (2) | 0.99; 0.96; 0.63 | 0.10; 0.13 | BC7K 482 | `company` 234, `rl10` 382 | kept (K2 met; the cell above 475 reported under the user's rule) |
| B3, far Horror armour class 70 | 43 (0) | 0.99; 0.96; 0.85 | 0.10; 0.13 | SGK20 445 to 495 | not in the early campaign | kept (K3 met) |

The Wolf Pack's seed 2 check, by the user's decision (2026-12-04): the first vanguard's cost line at 9 rose 0.01, within the rule he set; seed 2's Source went 20 to 25 with 6 campaigns out of days, above the flag of 5 (a flag, not a stop).

**The guard references.** The 50-campaign check moved once, at B1, to `459aaf71…a913` (21 of 50 from 19, 257 days), the new reference; it stayed identical through the counts and B3, as the near-source campaigns do not meet them. The refactor guard's events hash was re-recorded at B1 (the records unchanged). The policy snapshot was re-recorded at B1 (threat 9 and above), at each kept count (that encounter's lines alone) and at B3 (the far Source's lines alone), each re-record accepted as forced by the orchestrator, not the user (as at B1); the estimate fixture's entries moved with B1 and B3 and gained `fallen` with F1.

**The final figures** (step 10, `long`, 100 from seed 1, against stage 15's):

| Reading | Stage 15 | Stage 16 |
| --- | --- | --- |
| The Source of 100 (out of days) | 10 (0) | **43** (0) |
| The Source of 500, seed 1; seed 2 (out of days) | 60 (12); 48 (13) | **189** (12); **199** (6) |
| Fought it at 20, of 500 (ready, level 18 or more) | 110 and 93 (ready) | 221 and 242 (218 and 238) |
| First vanguard at 7; 9; 20 | 0.96; 0.90; 0.33 | 0.99; 0.96; 0.85 |
| Cost line at 7; 9 (a: won with a hero dead; b: heroes a won battle) | 0.17, 0.28; 0.20, 0.37 | 0.10, 0.15; 0.13, 0.21 |
| `one`; `company`; `rl10` | 228; 227; 359 | 234; 234; 382 (all in band) |
| Days; heroes dead; recruits | 1,026; 5.8; 21.5 | 1,083; 6.5; 20.2 |
| The waiting check (a day campaigning; waiting) | 2.2; 0.9 | 2.5; 0.8 |

The bands hold: `one`, `company`, `rl10` (back inside 370 to 420), the days (262) and the heroes dead (1.0), and every standard cell but SG10 (1, against the accepted 0).

**The kit (Q4), reported for its own design.** `Kit at 10` mean 1.71 to 1.65 (`long`; 1.40 in `rl10`); `Kit at 15` 2.9, 2.7, 2.7 to 2.5, 2.3, 2.3; the workshop 2.1 to 2.7 at the end and 1.1 to 1.2 at level 10. The mean fell a little with the trials because more campaigns reach level 10, some sooner and with less gold spent (§4.8, inferred); the 2.0 target stays missed and goes to a design of its own.

**The headline (Q6), stated plainly.** The vision is about two in three of 500 campaigns beating the Source. This stage reached **189 of 500 (37.8%) and 199 (39.8%)**, from 60 and 48: more than three times as many, **and short of the vision**. It is the most the design found inside the early bands (§1). What remains is the home rings' losses (stage 15's figure, not re-measured: 17 of 100 first vanguards are wiped in rings 2 to 5), the cell above 475 and a ready party's win at the Source.

**The play script** (step 11; the dev build, `?seed=42`; every note marked observed or inferred in the log):
- No defect in stage 16's changes. The `Damage:` hover read `+1 from level` at level 9 and `+3` at 13, and nothing for a level 8 hero beyond the rule line; the foes of the three trials were as counted (4, 4 and 3); the far Horror's armour class was 70 in the state, and the 44% a level 18 archer's nameplate showed agrees (114 to hit against 70).
- The estimate's hover named, most falls first, the heroes who then fell: against three bandits at level 8 it read "Delwyn about 90%, Aldric about 85%, Brenna about 80%; 2.5 heroes lost on average", and Aldric and Delwyn fell. A careful player's stretch (762 days) reached ring 7 on day 438 and won both its threat 7 battles with no hero lost, at forecasts above 95% that named no one; its one hero lost, Garrick, on day 639 at a threat 9 Ogre Camp, had been named first (45%) with 1.4 lost on average.
- Noted, not defects: the foe hover shows no armour class (§7 asked for the Horror's 70 on hover; it shows only through the chance to hit); the world map's tooltip over the Auto-resolve button overlaps the message line while it shows.
- **Found in step 09, older than this stage:** the world map's button row re-centres when the estimate arrives, so a click on Attack made just then can land on Auto-resolve. Not fixed here.

**The recruit loop (stage 15 Q4), reported and not fixed.** Out of days in `long` (100): 0 at the end (2 under B1, 4 under the Wolf Pack's count, 2 under the Bandit Camp's); in `long` of 500: 12 (seed 1) and 6 (seed 2), against 12 and 13. No 500-campaign run passed 40 minutes (`long` of 500 took about 15); the Wolf Pack's seed 2 check was flagged (6 out of days of 100, above 5), not a stop.

**Follow-ups.**
- **The kit target (2.0) gets its own design** (Q4): the levers are the economy's.
- **Two in three is still out of reach:** 38% and 40% of 500. The levers left are the home rings' losses (rings 2 to 5), the Ogre Camp and the Salamander Pool if ring 9 is still short, and a ready party's win at the Source.
- **Ring cells:** BCO12K fell to 231 and FH18K from 477 to 246, below the reading's 300; ten cells sit above 475 (WP9 498, WR9 497, BC7K 482, SGK20 495, SN7K 490, SN9K 495, BCO9K 499, BW12 480, YD15 488, EW18 486). They are reported, not bands; a stage that tunes the rings reads them.
- **The foe hover shows no armour class,** so the design's "note the Horror's armour class on hover" is read through the chance to hit; showing it is a small scene change.
- **The world map's button row re-centres when the estimate arrives**, so a quick click on Attack lands on Auto-resolve (step 09; older than this stage).
- **The recruit loop** (stage 15 Q4): reported only; out of days 0 of 100 at the end, 12 and 6 of 500.
- **Reverted and prototypes:** the Wolf Pack's count on seed 1 alone (reverted, then kept on the user's seed 2 check); the design's prototype of the line from level 8 (`one` 252) was not run as a trial.
