# Stage 14: The gear tier and the workshop

Part of [the long campaign](index.md). Its source is stage 13's follow-ups: the design's [implementation notes](stage-13-economy-healing-exploration.md#implementation-notes), and steps 08 ("Follow-ups for a later stage") and 09 ("New-design candidates", "Defects and other findings") of [`../../implementation-plans/long-campaign-stage-13/log.md`](../../implementation-plans/long-campaign-stage-13/log.md). The feature record is [`../../features/long-campaign-stage-14.md`](../../features/long-campaign-stage-14.md).

## 1. Purpose and status

Stage 13 left four figures short in the long campaign (`long`, 100 from seed 1):

| Reading | Stage 13 | Target |
| --- | --- | --- |
| `Kit at 10` main-hand tier (fighter, archer, mage; mean) | 1.1, 1.4, 1.1; **1.20** | at least 2.0 (expected kit 3) |
| Workshop level at the end | **1.6** | at least 2 |
| The Source | **0 of 100**; 1 and 3 of 500 (seeds 1 and 2) | the vision: about two in three |
| `rl10` (early, 500) | **357** | band 370 to 420 (357 accepted by the user) |

It also left four small items: rumour directions in six words, Mind runes held with no workshop to set them, the shrine's unbuilt line reading "oakvale", and the map header listing spent materials at 0.

This design finds why the heroes reach level 10 in tier 1 (§4), and makes these changes:

- the simulator's home visit buys a tier up for every member, main hands first, before it raises buildings past what tier 2 needs (§5.1);
- it raises the workshop before the post's levels past tier 2 (§5.2);
- three measured trials, each with a keep rule: the hall's levels past the party limit after the tier-up (§5.3), a walk home to buy the tier up (§5.4), and tier 2 sold from the post's level 2 (§5.4b, a rule change, Q2);
- the simulator buys mithril from a contacted Stonehollow at the Market Hall for the workshop's level 4, as a player would (§5.5);
- the four small items, as plain fixes (§5.7).

No rule of play changes but the small items' words and, if kept, trial T. Every balance change is the simulator's policy, which must play the game as a careful player would.

**What this stage can move, said plainly.** The gear and the workshop are targets. The design's prototype (§4.4) reached a `Kit at 10` mean of about 1.55 by policy alone, against the 2.0 target. Trial T (tier 2 sold from post 2), a rule change Q2 puts to the user, is the measured way to the rest. The Source is **report-only**: the prototype lifted ring 9's win rate from 0.33 to about 0.57 a battle, and beat the Source 0 to 2 times in 100. Two in three needs hero-side work beyond gear (recruits that join near the vanguard's level, campaign §6.4), which is Q6's subject. `rl10` is reported against its band with 357 as its floor.

**Status:** done (see [Implementation notes](#implementation-notes)); it was ready for planning when written. The open questions (§8) each have a recommended default, which this design is written to; none blocks the plan.

## 2. Scope

**In:**
- **The tier-up pass (G1).** The prototype's main lever (§4.4). At a home visit, once the post sells tier 2, every member is bought the cheapest item of a higher tier of the worn family: every main hand first, then body armour, then shields. It runs before any building is raised past the post's `TIER_TWO_LEVEL`.
- **The workshop before the post (W1).** Where the visit raises buildings from the stock (step 5) and with what the gold leaves (step 7b), the workshop is raised before the post's levels 4 to 6.
- **Trial G2: the hall past the party limit after the tier-up.** Kept only by its keep rule (§5.3).
- **Trial G3: the tier-up errand.** A walk home when the stock pays for every member's main-hand tier up. Stage 13's trial C, re-tried on G1. Kept only by its keep rule (§5.4).
- **Bought mithril (W2).** `purchasable` counts a partner's good the Market Hall sells (`goodsForSale`) at `GOOD_PRICE`, so the workshop's level 4 can be bought with Stonehollow's mithril.
- **Trial T: tier 2 from post 2.** `TIER_TWO_LEVEL` 3 → 2, measured last, kept only by its keep rule and the user's answer to Q2.
- **Two report lines** in the simulator's summary: the main hand's tier at the first home visit after the post sells tier 2, and the day of the workshop's level 2 and 4 (§5.6).
- **Small items (§5.7):** rumour directions in eight words; a line saying where runes are set while the workshop is not built; the shrine's unbuilt line keeping the encampment's name; the map header and the debug `stock` line leaving out materials at 0.
- **Docs:** `docs/reference/simulator.md` ("Campaigns", the home visit's order), `docs/reference/game.md` ("Scaling", the stage 14 history line; "Fog of war"), `scripts/CLAUDE.md` (the policy order line), `.claude/skills/yomi-balance/` (`levers.md`, `bands.md` "Now"), the manual (rumour directions, the rune line), and `index.md`'s stage row.

**Out:**
- **Rule changes to buy or forge costs**: `TIER_PRICE`, `GRADE_PRICE`, `MATERIAL_PRICE`, `WORKSHOP_COSTS`, `FORGE_LEVEL` and `FORGE_GOLD` all stay. The only rule trial is T's `TIER_TWO_LEVEL` (Q2).
- **Selling mithril at the post**, or moving the Mithril Lode nearer. Forge materials stay earned in the far rings or bought from a contacted partner (stage 13's out list).
- **Item loot in the simulator.** The play script's heroes carried enchanted lair finds (tier 0 in the kit line). The simulator ignores item loot, as it has since stage 4.
- **Hero-side changes for the Source**: recruits nearer the vanguard's level, training, damage perks, higher-tier spells. These are Q6's subject, for a later stage.
- **Foe-side tuning for `rl10`.** Ring 7's and 9's counts would also move the ring cells and the long run (Q4).
- **New flags.** The two report lines print in every campaign run.

## 3. Requirements

| ID | Requirement |
| --- | --- |
| S14-R1 | At a home visit with the post at `TIER_TWO_LEVEL` or above, the simulator buys, for each member in turn, the cheapest plain item of a higher tier of the worn item's family that the post sells and the gold affords. It does every main hand first, then every body armour, then every shield. This runs after the post is raised to `TIER_TWO_LEVEL` (step 5's first line) and before any other building is raised that visit. Below `TIER_TWO_LEVEL` the visit is exactly as today. |
| S14-R2 | In step 5 (from the stock) and step 7b (with buying), the workshop is raised before the trading post. The post's raise to `TIER_TWO_LEVEL` keeps its place first in step 5. |
| S14-R3 | Trial G2: with the post at `TIER_TWO_LEVEL` or above, the hall's levels above `PARTY_HALL` (3, where `partyLimit` reaches 5) are raised after R1's pass instead of before it, and guards are formed after them. Below `TIER_TWO_LEVEL` the hall is raised as today. Kept by §5.3's rule. |
| S14-R4 | Trial G3: `tierUpErrand(game, party)` sends the vanguard home when the post sells tier 2, some member's main hand is below tier 2, the stock's gold pays for every such member's cheapest tier 2 main hand together, and no held site is threatened. Kept by §5.4's rule. |
| S14-R4b | Trial T: `TIER_TWO_LEVEL` is 2. The post's level texts and the manual read the constant. Kept only by §5.4b's rule and the user's answer to Q2. |
| S14-R5 | `purchasable` and `buyAndRaise` also buy, where the post's materials do not cover a shortfall, a good that `goodsForSale` lists, at `GOOD_PRICE` a unit through `buyGood`. A cost short of a material neither sells stays unaffordable. |
| S14-R6 | The summary prints two report-only lines: `Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: X of Y members (Z campaigns)` and `Workshop: level 2 by day D2 (n2 campaigns), level 4 by day D4 (n4 campaigns)`. Each is from new `CampaignRecord` fields. |
| S14-R7 | A rumour's direction is one of eight compass words: east, north-east, north, north-west, west, south-west, south, south-east. Each is a 45° sector, with ties going anticlockwise as today. |
| S14-R8 | While the workshop is not built, the trading post's Runes filter and the exchange panel say where runes are set: "Runes are set at the workshop, which is not built. A Lesser rune can be set in the field, in a day." |
| S14-R9 | A facility's unbuilt line keeps the encampment's name as written: "Not built. Once built: Oakvale pushes back the blight with 3 more strength." Every other facility's line is unchanged. |
| S14-R10 | The world map's header and the debug `stock` line leave out materials at 0, as the encampment's stock line does. A stock of nothing still reads "nothing yet" (header) or "nothing" (debug). |
| S14-R11 | The early bands hold (§6), or the user decides otherwise. |
| S14-R12 | The docs are updated (§2 "Docs"). |

### Acceptance criteria

| ID | Criterion | Covers |
| --- | --- | --- |
| S14-A1 | A seeded home visit, with a party of three in tier 1, the post at 3 and 100 gold, buys three tier 2 main hands at grade 1 before any building is raised. With 50 gold it buys the first member's and then the second's in party order, and no armour. A tier 2 main hand already worn is not replaced. With the post at 2, the visit's purchases and raises equal today's on the same state. | R1 |
| S14-A2 | A seeded visit holding the stone for both and gold for one raises the workshop, not the post. | R2 |
| S14-A3 | G2 and G3 each have a unit test of the rule (the hall's order at post 3 and at post 2; the errand true at the gold and false a gold less, false with every main hand at tier 2, false while a held site is threatened). Each trial's `long` figures are in the plan's log. A reverted trial leaves no code. | R3, R4 |
| S14-A3b | With T kept, a level 2 post lists tier 2 at every grade and a level 1 post lists none (stage 13's S13-A3, moved down a level). The manual and the post's level texts say level 2. | R4b |
| S14-A4 | `purchasable` with the post at 5, Stonehollow contacted and 20 mithril short gives the gold plus 60. With Stonehollow not contacted, or the post at 4, it gives null. `buyAndRaise` raises the workshop to 4 and `goldOnMaterials` counts the 60. | R5 |
| S14-A5 | The two lines print in `long`. Their fields are absent, not 0, in a record where nothing happened, so `--near-source` records are unchanged. | R6 |
| S14-A6 | `directionWord` gives each of the eight words for a hex in its sector, and the existing tie tests hold with the new sectors. The Wildland Bandits' offset (46 columns east, 30 rows north) reads "north-east". | R7 |
| S14-A7 | The trading post's Runes filter shows R8's line with workshop 0, and not with workshop 1 (scene smoke). | R8 |
| S14-A8 | The shrine's unbuilt line on a new game reads "Not built. Once built: Oakvale pushes back the blight with 3 more strength." The workshop's unbuilt line is unchanged. | R9 |
| S14-A9 | After spending all iron, the world map's header has no "iron 0", and the debug `stock` line has none either. | R10 |
| S14-A10 | `one`, `company`, the days and the heroes dead are inside their bands. `rl10` is at least 357. | R11 |

## 4. Current system and diagnosis (inspected)

### 4.1 Where the gold goes at a home visit

`visitFacilities` (`scripts/simulate.ts`) and `carryOut`'s `'hall'` case run the visit in this order:

1. The hall is raised to `hallCap` (5 with three parties), buying its materials, and the party's empty places are filled (`visitGuildHall`).
2. Guards are formed.
3. The baggage and surplus are sold.
4. Forging, from a level 4 workshop only.
5. The post is raised to `TIER_TWO_LEVEL` with buying. Then **the post, the workshop and the infirmary are raised from the stock**. "From the stock" means without buying materials, but their gold still comes out of the stock. Then routes, then the Lodge.
6. Forging again.
7. Tiers 1 and 2 are bought, **member by member**: each member's weapon, then shield, then armour, the highest tier first, then the dearest grade.
7b. The post, then the workshop, the infirmary and the Lodge are raised with buying.
8. Tempering, runes, crafts, the shrine.

Stage 13's trial B ("gear before buying") moved only the *buying* after the gear. Raising from the stock in step 5 still spends gold before step 7.

### 4.2 A trace of the long campaign (observed)

A throwaway script drove `startCampaign`, `decide` and `carryOut` from the code at `3f75dd2`, unchanged. It traced 30 long campaigns from seed 1 and logged each home visit: the day, the gold before and after, the hall, post and workshop levels, and each member's main-hand tier. The script is outside the repository (§8, evidence).

- **Every visit ends with 0 to 15 gold.** A visit brings home 100 to 250 gold. The hall, recruits, the post to 3, then the post's, workshop's and infirmary's raises from the stock take nearly all of it.
- **Visits come every 110 to 150 days.** The vanguard goes home only for the hall errand (the hall's next level affordable, or an empty place and a recruit's 10 gold) or the forge errand, which needs a level 4 workshop.
- **The tier-2 visit buys nothing.** The visit that raises the post to 3 spends the gold on it. For example, campaign 1 on day 386 had 137 gold: the post went 1 → 3, and 3 gold were left. At the next visit (day 510, 103 gold) the workshop went 1 → 3 from the stock in step 5, and no tier-2 item was bought, although a steel longsword costs 30 gold. Campaign 0 on day 882 had 337 gold: the hall went to 5 and the post to 6, and no gear was bought.
- **Level 10 comes about 110 days after the last visit** (median 108). The lowest level reaches 10 on day 583 (median, 16 campaigns). The post sold tier 2 before level 10 in 13 of those 16, but the gold had gone to buildings.
- **The workshop.** It reached 2 before level 10 in 5 of 16 campaigns. It reached 4 in 6 of 30 campaigns, at a median of day 1,059. Two things hold it back. Step 7b raises the post to 4, 5 and 6 before the workshop, and those levels cost 120 to 220 gold with silver. And level 4 needs 20 mithril, which the simulator gets only by holding the Mithril Lode (ring 7, about 62 hexes out). It never buys the Market Hall's mithril, though a player can.

### 4.3 Why `Kit at 10` reads tier 1

The heroes reach level 10 in tier 1 because the visit spends its gold on buildings before gear, not because gold is short. Over the first 580 days a campaign takes in about 1,300 gold (sites, market, routes and sales; stage 13's `long` gives 2,218 gold in 807 days). Five tier-2 main hands at grade 1 cost about 150. Stage 13's trial C (a walk home to buy) changed nothing, as the trace explains: the walk brought the gold home, and the hall and step 5's raises spent it first.

The gear reference ([`reference/gear-and-runes.md`](reference/gear-and-runes.md) §5.8, step 2) states the careful party's order as "buy or forge the highest tier affordable for each member's main hand, then body armour, then shield". The simulator never adopted it below tier 3 (stage 10 decision 12).

### 4.4 A prototype of the levers (observed, not code)

A scratch copy of `scripts/simulate.ts`, outside the repository, with only `visitFacilities` changed, was checked first. Unchanged, it reproduces stage 13's `long` exactly: 0 of 100, 807 days, `Kit at 10` 1.1, 1.4, 1.1. It was then run on `long` (100, seed 1):

| Reading | Today (`3f75dd2`) | G1 (tier-up pass) | G1 + W1 (workshop first) | G1 + W1 + workshop to 2 bought | G1 + W1 + G3 (errand) |
| --- | --- | --- | --- | --- | --- |
| `Kit at 10` main hand (fighter, archer, mage; mean) | 1.1, 1.4, 1.1; 1.20 (37 campaigns) | 1.5, 1.6, 1.5; 1.53 (40) | 1.5, 1.6, 1.5; 1.53 (40) | 1.5, 1.5, 1.4; 1.47 (38) | 1.6, 1.6, 1.5; 1.57 (40) |
| Runes worn at 10 | 0.2, 0.5, 0.2 | 0.5, 0.6, 0.6 | 0.5, 0.6, 0.5 | 0.4, 0.6, 0.4 | 0.6, 0.8, 0.6 |
| Workshop, post, infirmary at the end | 1.6, 3.2, 1.4 | 1.4, 2.8, 1.1 | 1.5, 2.6, 1.2 | 1.6, 2.6, 1.0 | 1.6, 2.7, 1.2 |
| Tier-2 items bought | 6.8 | 12.1 | 11.0 | 10.5 | 13.9 |
| Win rate at threat 7, 9, 12 | 0.89, 0.33, 0.17 | 0.94, 0.57, 0.64 | 0.94, 0.57, 0.70 | 0.94, 0.63, 0.69 | 0.94, 0.55, 0.86 |
| Fought the Source at 20 (all with lowest 18+) | 0 | 5 | 3 | 3 | 4 |
| The Source; days | 0 of 100; 807 | 0 of 100; 788 (2 out of days) | 1 of 100; 708 | 1 of 100; 666 | 2 of 100; 742 |
| Vanguard's walking days (home) | 781 (155) | — | 678 (159) | — | 712 (172) |

These figures guide the design; they are not its acceptance. The plan measures with the `yomi-measure` agent.

- **G1 is the lever.** It takes the mean from 1.20 to 1.53 and lifts ring 9's win rate from 0.33 to about 0.57. Three to five campaigns now reach the Source ready, where none did.
- **The rest adds little.** W1 leaves the kit as G1 left it. Forcing the workshop to 2 with bought stone, right after the tier-up, does not lift the workshop at the end (1.6) and costs kit. The errand (G3) adds 0.04 and about 13 days walking home.
- **No policy variant passes about 1.6.** Two things set this ceiling. Every variant ends with the post at 2.6 to 2.8: campaigns are shorter (666 to 788 days against 807), because a stronger vanguard reaches ring 12 sooner and dies there. And a post that has not reached 3 sells no tier 2. Reaching 2.0 at level 10 needs tier 2 sold sooner (trial T, §5.4b; Q2).
- **The workshop at the end reads about 1.5 to 1.6 in every variant.** It follows the campaign's length and the post more than the spend order. So §6 reads the workshop where the kit is read, at level 10, as well as at the end (Q7).
- **The Source**: a ready vanguard reaches it now and then, and wins 0 to 2 of 100. Two in three is not in reach of gear alone (§6, Q6).

### 4.5 Versions and constants

- `SAVE_VERSION` is 37 and `LOG_SCHEMA_VERSION` 27.
- `TIER_TWO_LEVEL` 3, `MATERIAL_PRICE` 3, `GOOD_PRICE` 3, `GOODS_LEVEL` 5.
- `WORKSHOP_COSTS`: 25 g 15 iron, 40 g 15 stone, 60 g 10 crystal, 100 g 20 mithril, 150 g 20 adamant, 200 g 10 starmetal.
- `PRICES` × `TIER_PRICE` (1, 2.5) × `GRADE_PRICE` (1, 3, 8): a steel longsword costs 30 gold.
- `RECRUIT_COST` is 10 gold.
- Stonehollow (good: mithril) stands at offset (58, 13), in the threat 7 ring's edge. The Mithril Lode is at (70, 10).

## 5. Design

### 5.1 The tier-up pass (G1, R1)

- **New, in `scripts/simulate.ts`:** `tierUpGear(game, party, trade)`.
  - For each slot of `TIER_UP_SLOTS` (`['mainHand', 'armor', 'offHand']`), then each member in party order:
    - Skip a slot that is empty, enchanted (no `baseItem`), forged (`buyPrice` null) or of no family.
    - Of `wares(world, { family })`, take the items of a higher tier than the worn one. Pick the cheapest the stock's gold covers; a tie goes to the first listed.
    - Buy it and `wear` it, as step 7 does: runes come out where the workshop can, and the old item goes to the baggage to be sold in step 8's `sellAll`.
  - It counts in `trade.goldOnGear` and `trade.tierTwoBought`.
  - It buys no grade above the cheapest. Step 7 still buys the dearest grade of the highest tier with the gold left after the buildings.
- **Where:** in `visitFacilities`, right after `while (world.tradingPost < TIER_TWO_LEVEL && buyAndRaise(…))`, and only when `world.tradingPost >= TIER_TWO_LEVEL`.
- **Why cheapest first.** A player gets everyone into steel before buying anyone a Masterwork. This is the reference's "highest tier for each main hand, then armour, then shield".
- **Why main hands first.** The main hand is what the kit line and ring 9's damage read. Armour follows, then shields.
- **Early guard.** `one` and `company` end with the post at 1.3. Stage 13 step 04(b) found no early 50-campaign post reaching 3. So the pass rarely runs there, and the 50-campaign hash should be identical. The step records "identical" or the diff.

### 5.2 The workshop before the post (W1, R2)

- In step 5, the post's raise to `TIER_TWO_LEVEL` stays first. The from-the-stock raises run in a new order: the **workshop**, then the post, then the infirmary.
- In step 7b, the new order is: the **workshop**, then the post, the infirmary and the Lodge, all with buying.
- **Why:** workshops 2 and 3 cost 85 and 90 gold with their stone and crystal bought. Post 4 to 6 cost 180 to 370 gold each with silver bought. The workshop sets runes, fuses, extracts (from 2), crafts at higher grades and leads to forging. Market income at post 4 (2 gold every 5 days) repays 180 gold in about 450 days.
- **Measured in the prototype (§4.4):** W1 alone leaves the end figure at 1.5 against G1's 1.4. It is kept because it costs nothing in kit and puts the workshop ahead of the Market, as a player building toward forging would. W2 and Q7 carry the workshop target.
- **Early guard.** The order changes only when both could be raised. In the early campaigns that is rare: the post stays below 3, and its raise to 3 keeps its place. The plan reports the 50-campaign hash and moves on if it is identical. If it moved, it measures `one`, `company` and `rl10` (§6).

### 5.3 Trial G2: the hall past the party limit after the tier-up (R3)

- `visitGuildHall` takes a ceiling. In `carryOut`'s `'hall'` case, with `world.tradingPost >= TIER_TWO_LEVEL`, the hall is raised only to `PARTY_HALL` (3, new constant: the level where `partyLimit` is 5). Recruits fill the places as before.
- `visitFacilities` runs as R1 and R2 say. After `tierUpGear` it raises the hall to `hallCap(parties)` with buying, then forms guards (`formGuard`, moved here for this case).
- Below `TIER_TWO_LEVEL` the order is today's, so `company`'s early figures do not move by construction.
- **Keep rule:** kept if `long`'s `Kit at 10` mean rises by at least 0.15 over G1 + W1 + W2, and the Source's figure and threat 9's win rate do not fall. Hall 4 is the second party, and the replacement vanguards come from it.

### 5.4 Trial G3: the tier-up errand (R4)

- `tierUpErrand(game, party)` is true when all of these hold:
  - `world.tradingPost >= TIER_TWO_LEVEL`;
  - some member's main hand is a shop-tier item below tier 2;
  - the stock's gold is at least the sum of each such member's cheapest tier-2 main hand of its family;
  - `world.threatened.length === 0`.
- In `decide`'s `errand()`, it comes after `hallErrand` and before `forgeErrand`.
- Stage 13's trial C also priced raising the post to 3. G3 does not: R1 and the post's own raise handle that at the visit.
- **Keep rule:** kept if `long`'s `Kit at 10` mean rises by at least 0.15 over the kept state before it, and `one`'s days stay inside 243 to 297. The early campaigns rarely reach post 3, so it should not fire there. The 50-campaign hash says so.

### 5.4b Trial T: tier 2 from post 2 (R4b)

- **Change:** `TIER_TWO_LEVEL` 3 → 2. `sells`, `wareLevel`, G1's gate and the post's texts all read the constant.
- **Why:** §4.4's variants end with the post at 2.6 to 2.8, and the trace's last visit before level 10 often has the post below 3. Post 2 costs 85 gold from level 1 with its stone bought, against 210 for post 3. That brings tier 2 a visit or two sooner, which is the gap left at level 10.
- **It is a rule of play,** so it moves the player's game too: steel from the second level, and Masterwork tier 1 still from 3. Stage 13 moved it 4 → 3 on the same reasoning.
- **Early guard:** `one` and `company` end with the post at 1.3, so a few early campaigns reach 2 and would now buy steel. Stage 13's `TIER_TWO_LEVEL` 3 moved no early campaign; 2 may move them a few wins.
- **Keep rule:** run last, on the kept state, only if `Kit at 10` is still below 2.0. Kept if the mean rises by at least 0.2, `one`, `company` and the days stay in band, and the user agrees (Q2). Otherwise revert it and report the figure.

### 5.5 Bought mithril for the workshop (W2, R5)

- `purchasable(world, cost)`, for each short material:
  - one in `POST_MATERIALS` costs `MATERIAL_PRICE` a unit, as today;
  - one that `goodsForSale(world)` lists (the Market Hall, `GOODS_LEVEL` 5, a contacted partner not silent) costs `GOOD_PRICE` a unit;
  - any other makes the cost unaffordable (null).
- `buyAndRaise` buys each shortfall from its source (`buyMaterial` or `buyGood`), and the gold counts in `goldOnMaterials`.
- **Effect:** with post 5 and Stonehollow contacted, the workshop's level 4 costs 100 + 60 gold. Adamant (Ironhelm or whichever partner sells it) opens level 5 the same way, if that partner is contacted. `materialNeeds` and `NEVER_SOLD` are unchanged: bought goods are spent at once.
- **Forging.** `forgeChoice` and `forgeErrand` still read the stock as it stands. They do not buy forge materials: buying for forging is a larger policy, left out (Q3).
- **Early guard.** No early post reaches 5, so nothing changes there.

### 5.6 The record (R6)

- **New optional `CampaignRecord` fields** (absent when not reached, so the refactor guard's records and `--near-source` records do not change shape):
  - `tierUpAtVisit?: { tierTwo: number; members: number }`: at the first home visit that starts with the post at `TIER_TWO_LEVEL` or more, counted after the visit, how many members' main hands are tier 2 or more, of how many.
  - `workshopDay?: { 2?: number; 4?: number }`: the world turn when the workshop first stood at 2 and at 4.
  - `workshopAtLevel?: Partial<Record<LevelMark, number>>`: the workshop's level when `noteMarks` notes a mark, printed on the `Workshop:` line as `at level 10: 1.9 (40 campaigns)`.
- **Two summary lines**, printed after the `Kit at` lines:
  - `Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: 31 of 45 members (12 campaigns)`;
  - `Workshop: level 2 by day 412 (61 campaigns), level 4 by day 980 (14 campaigns)`.

  The days are the mean over the campaigns that reached the level.
- Their purpose is to tell the plan which lever is still short: a low first figure means the visit's gold, and late days mean the workshop.

### 5.7 Small items (R7 to R10)

These are plain fixes. None moves a figure, and the simulator reads none of them.

- **Eight directions (R7, `src/game/rumours.ts`).**
  - `DIRECTIONS` becomes `['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east']`.
  - `turns` is measured in 45° steps (`Math.PI / 4`), and the index is taken mod 8.
  - The tie nudge and its comment stay.
  - On pointy-top hexes, "north" and "south" are true screen north and south: `north = -1.5 × dr` already is.
  - The rumour words are otherwise unchanged. "Far to the north-east" was the alternative and is not taken (Q5): the distance is already in the words.
- **Where runes are set (R8).**
  - A pure helper, `runeSettingNote(world): string | null`, in `src/game/runecraft.ts`. It returns R8's sentence when `world.workshop === 0`, else null.
  - The trading post's Runes filter (`TradingPostScene`) and the exchange panel (`runeExchange.ts`) show it under the pouch.
  - No rule changes: a Lesser rune can already be set in the field, in a day (`embedRefusal`).
  - Q1 records the alternative, a rule that lets any rank be set in the field.
- **The shrine's name (R9, `src/game/encampment.ts`).** The unbuilt line lowers the effect's first letter only when it does not begin with `encampmentName(game.world)`.
- **Zero materials (R10).**
  - `WorldScene.refreshStatus` filters `amount > 0`, as `EncampmentScene` does.
  - The debug `stock` command's reply does the same.
  - `CraftingScene`'s and `GuildHallScene`'s stock lines are checked by the plan and given the same filter if they list zeros.

### 5.8 Versions, assets and docs

- **`SAVE_VERSION` unchanged (37).** No saved shape changes. The record's new fields are the simulator's.
- **`LOG_SCHEMA_VERSION` unchanged (27).** No event changes.
- **Assets:** none.
- **The manual:**
  - §3 "Fog of war": the rumour's direction in eight words; its example is checked against the new word.
  - §9 "The trading post": R8's line.
  - The trading post Runes screenshot is retaken only if the line shows in it (`yomi-manual`).
  - The simulator's policy is not in the manual.
- **Reference and skills:**
  - `simulator.md` "Campaigns": the visit's order with G1, W1, W2 and any kept trial.
  - `scripts/CLAUDE.md`: the policy line.
  - `game.md` "Scaling": the stage 14 lines and history.
  - `levers.md`: the gold order, the tier-up and bought goods as levers.
  - `bands.md`: "Now".

## 6. Balance and measurement

**The bands are the user's and do not move in this design.**

| Measure | Band | Now (stage 13) | Stage 14 target |
| --- | --- | --- | --- |
| `one` | 215–250 | 224 | in band |
| `company` | 220–260 | 227 | in band |
| `rl10` | 370–420 | 357 (accepted) | at least 357; in band if the gear lifts it (report) |
| Days (`one`) | 243–297 | 263 | in band |
| Heroes dead | ≤ 2.0 | 1.1 | in band |
| Cells | as `bands.md` | — | unchanged (nothing here reaches a cell) |
| Waiting check | campaign > waiting | 1.9 vs 0.9 | holds |

**Why the early guard holds by design.**
- G1, G2 and G3 act only from post 3, which the early campaigns rarely reach (`one` and `company` end at 1.3).
- W1 reorders only raises that both fit.
- W2 acts only from post 5.
- So `one` and `company` should move by a few wins at most, through the rare early post 3. `rl10` holds outer sites and ends with the post at 2.6, so it may rise a little. Stage 13's trial B lifted it by 5.

**Levers that would hold them if a band is pushed** (each one change, recorded):

| Pushed | Offset, in order |
| --- | --- |
| `one` or `company` above 250 or 260 | Revert T if kept, then gate G1 on the vanguard's lowest level reaching 5 (the expected kit's tier-2 row), then the Blight Horror's hit points (about 7 wins of 500 a point; 64 now, past 69 is the user's) |
| `one` or `company` below 215 or 220 | Revert W1 in step 5 only (keep it in 7b), then G2 |
| Days outside 243–297 | Drop G3 |
| `rl10` below 357 | Revert the change that moved it, and ask the user |

**The stage's own targets** (`long`, 100, seed 1):

| Reading | Stage 13 | Target | Kind |
| --- | --- | --- | --- |
| `Kit at 10` main-hand tier, mean | 1.20 | at least 2.0 | **target** |
| Workshop level at the end | 1.6 | at least 2 | **target** (Q7: read also at level 10) |
| Workshop level when the lowest level reaches 10 (new, §5.6) | — | at least 2 | **target** if Q7's default holds |
| Post level at the end | 3.2 | at least 3 | holds (stage 13's) |
| Runes worn at 10 | 0.2, 0.5, 0.2 | up | report |
| Threat 9 win rate (the `byThreat` table) | 0.33 | up | report: ring 9 decides the Source (stage 12) |
| The two new lines (§5.6) | — | — | report |
| `Kit at 15`, forge-ready share | 2 campaigns | up | report |
| The Source, 100 then 500 (seeds 1 and 2) | 0 of 100; 1, 3 of 500 | report | **report-only**, not a target |
| At the Source ready (18+) | 0 of 100; 5 and 6 of 500 | up | report |

If G1, W1, W2 and the kept trials G2 and G3 leave `Kit at 10` below 2.0 (the prototype says they will, at about 1.55), trial T is run. If T is not kept, the plan stops and reports the figure with the two new lines. It tunes no other cost.

**The order of measuring** (`yomi-measure`, one run at a time):
1. **Baseline at `3f75dd2`**: `long`; and `one`, `company` and `rl10` only if the code has moved since stage 13 step 08. Otherwise cite step 08.
2. **Record lines alone** (no play change): the 50-campaign hash identical, and `long`'s two new lines.
3. **G1**: `long`, and the 50-campaign hash.
4. **W1** on G1: `long` and the hash. `one`, `company` and `rl10` if the hash moved.
5. **W2** on G1 + W1: `long`.
6. **G2**, then **G3**, each on the kept state: `long`, and `one` for G3's days. Each is kept or reverted by its rule.
6b. **T**, if `Kit at 10` is still below 2.0: `long`, `one`, `company` and `rl10`.
7. **Final**: `standard` (`one`, `company`, `rl10` and the cells), `long` 100, `long` 500 from seeds 1 and 2 (`--log none`), and `long --waiting`.

**Guards.** The refactor guard and the 50-campaign reference should not move. G1, W1 and W2 act past what the guard's five early campaigns reach. If the hash moves, the step that moved it re-records it once with the reason, as stage 13 did. The policy snapshot (battle AI) must not move.

## 7. Verification

**Test layers:**

| Rule | Layer |
| --- | --- |
| R1 to R6 (`tierUpGear`, the visit's order, `tierUpErrand`, `purchasable` with goods, the record fields and lines) | domain (`scripts/simulate.test.ts`) |
| R7 (`directionWord`'s eight sectors and ties) | domain (`src/game/rumours.test.ts`) |
| R8 (`runeSettingNote`) | domain (`runecraft.test.ts`); the line in the Runes filter: scene smoke (`TradingPostScene.test.ts`) |
| R9 (the unbuilt line) | domain (`encampment.test.ts`) |
| R10 (no zeros) | scene smoke (`WorldScene.test.ts`) and the debug command's unit test |

No e2e test is needed: nothing here is seen only in the running game. `npm test` passes. Run `npm run test:browser` once after the scene changes, as the root guide asks.

**Simulator:** §6.

**Play script** (the dev build, `?seed=42`, the debug console; walked and noted in the implementation notes):
1. **Rumours.** New game, `stock gold 500`, buy rumours until refused. See the eight words in use: at least one "north" or "south", and nests either side of the east line told apart. Expect the Wildland Bandits as "north-east".
2. **Runes without a workshop.** New game, `give mind2 2`. At the trading post's Runes filter, see R8's line. Run `facility workshop 1` and see the line gone.
3. **The shrine and the header.** On a new game, see the shrine read "Once built: Oakvale pushes back…". Buy 15 iron, build the workshop, and see no "iron 0" in the map header or in `stock`.
4. **A stretch of play** (no debug commands), as stage 13's section 5. Play to ring 5, buying as a careful player would: everyone into steel as soon as the post sells it, the workshop before the Market. Note the day the post reaches 3, the day every main hand is steel, the workshop's level on day 300, and ring 5's first battle (stage 13: day 237). Lair finds will carry some hands; note them as in stage 13.

**Done when** the tests pass, §6's bands hold (or the user decides), the two targets are met or reported with the new lines, the docs are current, and the play script is walked.

## 8. Open questions and assumptions

**Questions for the user** (each has a recommended default, which the design is written to):

- **Q1. Mind runes without a workshop: words or a rule?**
  - The choices: R8's line only, or letting a rune of any rank be set in the field in a day.
  - **Recommended: the line only.** A field rule changes the workshop's value and the simulator's rune policy (it would set runes without a workshop and move `long`). Stage 13 found the dead runes are only felt before the workshop is built, and W1 builds it sooner.
  - Blocks: only R8's shape.
- **Q2. Trial T: tier 2 from the post's level 2?**
  - Policy alone reached a `Kit at 10` mean of about 1.55 in the prototype (§4.4). The gap left is the post still below 3 at level 10. Trial T moves `TIER_TWO_LEVEL` 3 → 2, a rule of play.
  - The alternatives: a cheaper tier 2 (`TIER_PRICE[2]` 2.5 → 2), which does not help a post that sells none; or accepting about 1.6 and moving the target.
  - **Recommended: measure T last, and keep it if it lifts the mean by 0.2 with the early bands holding.** It is the one lever the trace points to, and it is stage 13's own lever taken a step further.
  - Blocks: trial T's keeping, not the plan.
- **Q3. Buy forge materials too?**
  - Should the simulator also buy a partner's good for forging, and not only for the workshop's level?
  - **Recommended: not this stage.** Forging is past level 10, so it does not reach this stage's targets. It would add a third gold sink before the gear. Revisit with Q6.
  - Blocks: nothing.
- **Q4. `rl10`.**
  - Is `rl10` held at its accepted 357 floor (report), or tuned into 370 to 420 with ring 7's and 9's counts?
  - **Recommended: report it, floor 357.** The counts move the ring cells and the long run. The gear may lift `rl10` (stage 13 trial B: +5).
  - Blocks: nothing.
- **Q5. "Far to the north-east" as well as eight words?**
  - **Recommended: eight words only.** The rumour already says "101 hexes".
  - Blocks: nothing.
- **Q6. The Source: report-only, and a later stage for hero-side work?**
  - Gear alone took the prototype's ready arrivals from 0 to 5 of 100, all lost at the Source. Stage 12 found the replacement vanguards win about one battle in twenty at threat 9.
  - **Recommended: the Source stays report-only this stage. A stage 15 design takes the hero side**: recruits who join nearer the vanguard's level, or a training errand, then campaign §6.4's damage line if needed. It is measured on this stage's kept gear.
  - Blocks: nothing here. It sets the next stage.

- **Q7. Where the workshop target is read.**
  - The workshop at the end reads 1.5 to 1.6 in every prototype variant. It follows the campaign's length, because shorter campaigns end with lower buildings, more than the policy.
  - **Recommended: read the target at level 10 (the new record field) as well as at the end.** The target is met if either is at least 2. The end figure is still reported.
  - Blocks: nothing; it only says how the target is judged.

**Assumptions** (non-blocking, recorded):
- **A1.** The careful player's order is reasonable for the simulator: steel for everyone before buildings past tier 2, and the workshop before the Market. Stage 13's play script bought gear and buildings in about this order.
- **A2.** The tier-up buys the cheapest grade. Step 7 still buys the dearest with what is left.
- **A3.** A shield counts after body armour. The reference orders "main hand, then body armour, then shield".
- **A4.** Buying a partner's good for a building (W2) is what a player at the Market Hall does. It needs no new rule: `buyGood` exists.
- **A5.** The prototype's figures (§4.4) come from a scratch copy that reproduces stage 13 exactly. They guide the design and are not its acceptance.

**Risks:**
- **G1 starves the buildings.** The prototype's workshop fell to 1.4 and its post to 2.8. W1 and W2 answer this, and the post must hold at least 3.
- **G2 delays the second party.** Fewer guards to promote means weaker replacement vanguards. Its keep rule watches threat 9 and the Source.
- **G3 adds walking days** (the prototype: 13 more a campaign walking home). It is held to the days band.
- **T moves the player's game** and may move `one` and `company` a few wins.
- **The target may stay short of 2.0** after every policy lever: the prototype reached 1.47 to 1.57. Trial T is the stated last step. If it is not kept, the plan stops and reports.
- **A rare early post 3** could move `one` or `company` by a few wins. §6's offsets cover it.

**Evidence** (outside the repository, not committed):
- The trace script and its 30-campaign output: `/private/tmp/claude-501/-Users-ryan-personal-yomi/f862bcb0-0e9a-4deb-b696-85bc76529005/scratchpad/trace/` (`trace.ts`, `t30.json`, `an.py`).
- The prototype and its runs: `…/scratchpad/proto/` (`sim.ts`, with the variants behind the `G1`, `W1`, `W1B` and `G3` environment flags; `base.txt`, `g1.txt`, `g1w1.txt`, `g1w1b.txt`, `g1w1g3.txt`; 100 long campaigns each from seed 1).
- Stage 13's logs: `/Users/ryan/personal/yomi-stage-13/logs/s13-08-*.txt`.

## Implementation notes

Built as ten steps (`docs/implementation-plans/long-campaign-stage-14/`; every figure is in its `log.md`, seed 1, 500 campaigns unless marked, one simulation at a time; the decisions and the user's answers are in `docs/features/long-campaign-stage-14.md`). The rules are in `docs/reference/simulator.md` ("Campaigns") and `docs/reference/game.md` ("Scaling", "Fog of war", "Trading post"). `SAVE_VERSION` (37) and `LOG_SCHEMA_VERSION` (27) did not move.

**What was built and kept.**
- **G1:** `tierUpGear` over `TIER_UP_SLOTS` (main hand, body armour, shield): once the post sells tier 2, each hero is bought the cheapest higher tier of the worn family before any other building. The user kept it with the post ending below 3 (report only, 2026-12-02).
- **W1:** the workshop before the post, in the stock pass and in (7b).
- **W2:** `purchasable` and `buyAndRaise` buy a Market Hall good at `GOOD_PRICE` for a building (Stonehollow's mithril for the workshop's level 4); forging does not.
- **The record:** `tierUpAtVisit`, `workshopDay` and `workshopAtLevel`, and the `Tier up:` and `Workshop:` report lines.
- **The four small fixes:** rumours in eight directions, `runeSettingNote` (the Runes filter and the exchange say where runes are set while no workshop stands), the shrine's unbuilt line with its capital, and no materials at 0 in the map header.

**The kept state and the trials (kept only by C11's rule; none of G2, G3, T kept).**

| Trial | `Kit at 10` mean | Other readings | Outcome |
| --- | --- | --- | --- |
| G1 + W1 + W2 (kept state) | 1.20 to 1.53 | threat 9 0.33 to 0.57; post 3.2 to 2.6; workshop 1.6 to 1.5; days 807 to 708 | kept (approved policy) |
| G2, the hall past the party limit after the tier-up | 1.50 | threat 9 0.709; days 636; Source 1 | reverted: −0.03 against +0.15 |
| G3, a walk home to buy the tier-up | 1.57 | days 742; `one` unchanged (224, 263 days) | reverted: +0.03 against +0.15 |
| T, `TIER_TWO_LEVEL` 2 | 1.73 | `one` 228, `company` 227, **`rl10` 356**; workshop at 10 1.0; post 2.1; days 810 | met C11's mean on the printed figures (+0.20) but `rl10` fell below 357 (decision 7); the user left it reverted (2026-12-03), so tier 2 stays at the post's level 3 |

Step 07 (hold the bands) was skipped: no kept change pushed a band.

**The early guard** (step 08, `standard`): `one` 224 (215 to 250), `company` 227 (220 to 260), days 263, 1.1 heroes dead, GR3 500, BC3 455, BC4 454, SN5 451, SP5 475, SG7 0, all in band. Out of band and accepted by the user: `rl10` 358 (370 to 420; floor 357, moved from 357 by W1 and W2), BC5 494, SG10 0. The 50-campaign reference moved once, at G1 (`5fc4a8f3…7533`).

**The targets, missed.** Stated plainly: **`Kit at 10` main-hand tier mean 1.53 against the target of at least 2.0 (1.5, 1.6, 1.5), and the workshop 1.5 at the end and at level 10 against at least 2, are both missed.** They were not tuned further: no trial cleared its keep rule, and T, the one that raised the mean past 1.7, was left reverted by the user. Reported with them (`long`, 100): `Tier up:` 162 of 199 members at tier 2 at the first visit after the post sells it (41 campaigns); runes worn at 10 0.5, 0.6, 0.5; tier-2 items bought 11.0; `Kit at 15` 2.3, 2.3, 2.0; the Source 1 of 100 (stage 13: 0), 6 of 500 from seed 1 and 2 from seed 2 (1 and 3), with 18 and 15 reaching it ready (5 and 6); the waiting check 1.8 against 0.9. The long Source stays report-only (Q6).

**The play script** (step 09; every note marked observed or inferred in the log; no defects): the eight words were heard (east 28, north-east 3, south-east 2, north 1, south 1 in 35 rumours, each in its 45 degree sector), the rune line and the shrine's line read as designed, and no zero material showed in the header. A careful player (no debug commands) raised the post to 3 on day 275 (stage 13: 295), bought the steel, built the workshop at level 1 and reached ring 5 on day 327 (237): the home visit for the post and the steel cost the days. One wording note, not a defect: the header reads "Stock: nothing yet" after everything held is spent. The manual's rumour example ("101 hexes east of Oakvale") was checked against `directionWord` and stands.

**Follow-ups for a stage 15 design:** the gear and workshop gap (`Kit at 10` and the workshop, short with every policy lever tried); the long Source, on the hero side (Q6); and G2's threat 9 lead (0.566 to 0.709), which came with a lower mean and a lower post and workshop.
