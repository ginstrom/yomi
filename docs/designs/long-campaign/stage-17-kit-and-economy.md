# Stage 17: The kit and the economy

Part of [the long campaign](index.md). Its source is stage 16's follow-ups: the design's [implementation notes](stage-16-battle-strength.md#implementation-notes) ("Follow-ups") and its §5.7 and §8 Q4 (the kit target gets a design of its own). The feature record is [`../../features/long-campaign-stage-17.md`](../../features/long-campaign-stage-17.md).

## 1. Purpose and status

Stage 16 left the long campaign here (`long`, 100 from seed 1, stage 16 step 10; this design's traced run reproduces it: the Source 43, 1,083 days, `Kit at 10` 1.646):

| Reading | Stage 16 final | Target, band or constraint |
| --- | --- | --- |
| `Kit at 10` main-hand tier, mean (fighter, archer, mage) | **1.65** (1.60, 1.71, 1.62; 65 campaigns) | **2.0** (missed in stages 13 to 16) |
| `Kit at 15` | 2.5, 2.3, 2.3 | report |
| Workshop at level 10; at the end | 1.2; 2.7 | 1.1 at level 10 accepted by the user (stage 15): a constraint |
| The Source of 100 (out of days); of 500, seeds 1 and 2 | 43 (0); 189, 199 | must not be undone |
| First vanguard's win rate at threat 7; 9; 20 | 0.99; 0.96; 0.85 | must not be undone |
| First vanguard's cost at 7; 9 (won with a hero dead) | 0.10; 0.13 | kept not to rise (stage 16's reading) |
| `one`, `company`, `rl10`; days; heroes dead | 234, 234, 382; 262; 1.0 | the bands (`bands.md`): must hold |

The user asked four things: close the kit gap by the economy's levers without undoing stage 16; stop the world map's button row from moving under the cursor; re-read stage 16's report-only figures once the kit moves; and three small hover fixes if cheap.

This design traces every home visit of the long campaign (§4) and finds:

- **The heroes who reach level 10 in tier 1 are the fast ones.** Campaigns whose lowest level reaches 10 before day 450 (14 of 65) carry tier 1 in every hand (mean 1.00); after day 700 (25 of 65) the mean is 1.97. The kit at level 10 measures the day level 10 comes against the gold the economy has paid by then (§4.4).
- **Tier 2 for a party costs about 280 gold at one shop.** The trading post at the encampment is the only seller, from its level 2 (40 gold and 15 stone, 85 with the stone bought). Five main hands (three steel longswords, a steel bow, a steel wand) cost 195; the wand alone is 75 (§4.3).
- **By level 10 the simulated company has earned about 890 gold** (500 from the sites, 390 from sales) **and spent about 750**: two fifths on the hall, recruits and the other buildings, two fifths on gear. A fast company has earned about 340 by then, less than the hall's levels 2 and 3, the recruits, the post's level 2 and the tier-up together (about 390) (§4.2).
- **The simulated player leaves the loot.** A real player takes a beaten nest's loot (`takeLoot`, `BattleScene`) and sells it at the post. The simulator never does (`runCampaign`: "Item loot is not used"). Before level 10 that loot is about 22 enchanted items, worth **about 485 gold** at the post: more than the sites pay by then, and more than the whole tier-up (§4.5).
- **So the gap is mostly the simulated player's, not the game's.** A real careful player at level 10 has about 485 gold more than the simulator. Taking the loot in a prototype took `Kit at 10` from 1.65 to **1.97**, with the Source of 100 43 → 50 and the first vanguard 0.99, 0.97, 0.87 (§4.7).
- **Taking it in the early campaign breaks its band.** The same change in `one` gave 156 of 500 (band 215 to 250): the early bands were tuned on a player who leaves the loot (§4.7).

It proposes:

| Change | Kind | Prototype (`long` 100, seed 1) |
| --- | --- | --- |
| **K1** The long campaign's company takes the loot of each nest it beats and sells it at its next home visit; the early measures (`--near-source`) leave it, as tuned. A record line counts the loot. | **simulator player (Q1)** | `Kit at 10` 1.65 → **1.97**; the Source 43 → 50; first vanguard 0.99, 0.97, 0.87 |
| **E1** Tier 2 cheaper (`TIER_PRICE[2]` 2.5 → 2) and the post's level 2 without stone | **game economy, conditional trial (Q1)** | not prototyped; inferred ceiling about 1.8 alone (§4.6) |
| **K2** At a home visit, the replaced gear sold before the buildings' second pass, so the workshop, not the shrine, takes its gold | simulator player, optional (Q3) | not prototyped |
| **M1** The world map's monster row keeps its place when the estimate arrives | scene fix | — |
| **U1** The foe hover names its armour class | scene, cheap | — |
| **U2** The estimate's hover splits the death figure into battles lost and battles won with a hero dead | domain and scene, cheap (Q4) | — |
| **U3** The estimate's hover stays clear of the message line | scene, cheap | — |

**What this stage can move, said plainly.**
- **The kit target is reachable by K1 alone,** and K1 changes no rule of the game. It makes the simulated player do what every player already does. The 2.0 the prototype nearly reaches was always the game's; the measure was missing about half the company's gold.
- **Changing the game's economy instead (E1)** would make tier 2 cheaper for real players who already have about 485 gold of loot by level 10, and by the trace it cannot reach the fast fifth of campaigns, which have no home visit with the gold between their hall's level 3 and level 10 (§4.6). It is offered only if the user wants the game itself to change (Q1).
- **Stage 16's figures hold or rise in the prototype.** One reading rises: the first vanguard's won battles with a hero dead at threat 9, 0.13 → 0.16 (§4.7), which the keep rule sends to a seed 2 check, as stage 16's Wolf Pack was.
- **Item 3's figures:** the ring cells, FH18K, BCO12K and SG10 are fought in a fixed kit and cannot move by anything here (§6.4). The Source of 500, the days, the heroes dead and the share reaching the Source are re-read at the end.

**Status:** done (see [Implementation notes](#implementation-notes)); approved by the user 2026-12-05. Answers: Q1 (d), K1 then E1 as a trial only if the kit at 10 stays below 1.90; Q2 a follow-up for a later stage; Q3 (a), accept and report (K2 a trial only if the user asks); Q4 (a), the hover's split; Q5 keep 2.0 at level 10.

## 2. Scope

**In:**
- **K1, the loot.** `fightAt` (`scripts/campaign/run.ts`) takes the beaten location's loot into the party's baggage, as `BattleScene` does, in the long campaign only. `visitFacilities` already sells the baggage. A record count and a summary line.
- **E1, the economy trial** (only on Q1's answer): `TIER_PRICE[2]` and `TRADING_POST_COSTS[1]` in `src/game/tradingPost.ts`.
- **K2, the replaced gear's sale before step 7b** (only on Q3's answer).
- **M1, the button row** (`src/scenes/WorldScene.ts`, `layout`).
- **U1, armour class on the foe hover** (`src/scenes/foeInfo.ts`).
- **U2, the hover's split** (`src/game/forecast.ts`: a count and the hint's sentence).
- **U3, the hover clear of the message line** (`WorldScene.layoutForecastTip`).
- **Item 3, re-read only** in the final measures (§6.4).
- **Docs:** `docs/reference/simulator.md` ("Campaigns": the loot), `docs/reference/game.md` ("Scaling" history; "The auto-resolve estimate" for U2), `.claude/skills/yomi-balance/` (`levers.md`: the loot as the economy's largest income; `bands.md` "Now"; `running.md`: the new line), `scripts/CLAUDE.md` (the home visit's order if K2 is kept), the manual (§6.5) and `index.md`'s stage row.

**Out:**
- **The early bands' loot.** Taking the loot in `--near-source` campaigns took `one` to 156 (§4.7). Re-tuning the early game for a player who takes loot is a stage of its own (Q2).
- **Wearing the loot.** The careful company sells every enchanted item, as it does today with the baggage; wearing a Ring of Protection or the Hawk Bow is battle strength, and would read the kit's tier as 0 (`kitNote` gives an enchanted hand tier 0).
- **The expected kit** (`expectedKit`, tier 3 at levels 9 to 12) and the cells fought in it. Re-basing it on what the company reaches was stage 16 Q4's alternative; the user set 2.0 at level 10 as the target, which this design keeps (A3).
- **Gold income** (site yields, the market) and **drops** as game changes (§4.8).
- **The battle screen's Auto button,** which also widens with its label, but at the row's end, after End Turn (not reported; §5.8).
- **Item 3's figures as tuning subjects** (the user: report only).

## 3. Requirements

| ID | Requirement |
| --- | --- |
| S17-R1 | (Simulator, if Q1 is (a) or (d).) In a campaign whose Source is far (not `--near-source`), every party that wins a battle takes the beaten location's loot into its baggage (`takeLoot`, after the trophies, before `clearLocation`), as `BattleScene` does. A `--near-source` campaign takes none. Nothing else in the policy changes: the baggage is sold at the party's next home visit as today. |
| S17-R2 | The campaign record counts the loot taken, items and gold at the post's price (`salePrice`), in optional fields absent until an item is taken, so `--near-source` records keep their shape. The summary prints `Loot taken: N items, G gold at the post a campaign` after the `Gold at the end:` line, only when a campaign took loot. |
| S17-R3 | (Game rule, if Q1 is (c) or (d), or K1 leaves `Kit at 10` below 1.90.) Trial E1: `TIER_PRICE[2]` 2 (from 2.5) and the post's level 2 costs `{ gold: 40 }` (stone dropped), kept by §6.2's rule. |
| S17-R4 | (Simulator, if Q3 is yes.) Trial K2: at a home visit the replaced gear is sold before step 7b, so the buildings' second pass, not the shrine, has its gold. Kept by §6.2's rule. |
| S17-R5 | The world map's Scout, Wait and Attack buttons keep their positions while the Auto-resolve button's label changes: the monster row is laid out as if the Auto-resolve button had its widest label. |
| S17-R6 | (If cheap; recommended.) The foe hover's first line under the name gives the foe's armour class, and its resistance when it has any: `Armour class 70, resistance 3`. Every foe's hover then has a panel. |
| S17-R7 | (If cheap; Q4.) `Forecast` counts the won trials that ended with a hero at 0 hit points (`wonLost`). The hint says which part of the death figure is lost battles and which won ones, in the hover only; the button's label is unchanged. |
| S17-R8 | (If cheap.) The world map's estimate hover never covers the message line (the "points to spend" prompt and the day's news). |
| S17-R9 | Every band holds; the 50-campaign check and the refactor guard stay identical unless E1 is run; stage 16's figures hold by §6.2's rules or the user decides otherwise. |
| S17-R10 | The docs are updated (§2). |

### Acceptance criteria

| ID | Criterion | Covers |
| --- | --- | --- |
| S17-A1 | A scripted long campaign whose vanguard beats a nest holding a Ring of Protection has it in its baggage after the battle and sells it (20 gold) at its next home visit; the same campaign with `--near-source` leaves it on the location. The record counts 1 item, 20 gold; a `--near-source` record has neither field. | R1, R2 |
| S17-A2 | The 50-campaign check is identical to `459aaf71…a913` and the refactor guard passes unedited after K1. | R1, R9 |
| S17-A3 | `long` (100, seed 1) after K1: `Kit at 10` mean at least 1.90, and §6.2's K1 rule read and recorded in the plan's `log.md`. | R1, R9 |
| S17-A4 | With E1 kept, a steel longsword costs 24 and the post's next level from 1 costs 40 gold alone; with it reverted, `git diff` on `tradingPost.ts` is empty. | R3 |
| S17-A5 | In the world map among monsters, the x of Scout, Wait and Attack is the same with the label "Auto-resolve (…)" and with "Auto-resolve (win 75%, a hero dies 95%)"; at 840 × 560 the row stays inside the window right of the party column. | R5 |
| S17-A6 | `foeInfoLines` for a foe of armour class 70 and resistance 3 gives `['Blight Horror', 'Armour class 70, resistance 3', …]`; for armour class 12 and no resistance, `Armour class 12`. | R6 |
| S17-A7 | A forecast of 40 trials with 30 wins, 38 trials with a hero dead and 28 won with a hero dead has `wonLost` 28, and the hint reads "…and a hero dies in about 95% (the 25% lost, and 70% won with a hero dead)…". With no death the hint is as today. The estimate fixture's samples and hashes are unchanged; only the field is added. | R7 |
| S17-A8 | With a hero who has points to spend, hovering the world map's Auto-resolve button shows the hover entirely above the message line's text. | R8 |
| S17-A9 | `one`, `company`, `rl10`, the days and the heroes dead are inside their bands (cited from the identical hash, or re-measured if E1 runs). | R9 |

## 4. Current system and diagnosis (inspected and measured)

### 4.1 How the trace was made

- **The trace script** (`logs/s17-design/trace.ts`, git-ignored) plays the campaigns exactly as `runCampaign` does (`startCampaign`, `decide` or `decideGuard`, `carryOut`, `advance`, `takeDays`, `finishCampaign`). Around each home visit (`carryOut`'s `'hall'`) it logs the gold in and out, the gold each building's raised levels cost (from the cost tables), the recruits, the gear, rune, forging and material gold (from the record's deltas), and every member's main hand and armour before and after. At the fight that first notes the level 10 mark it logs the stock, the buildings, the days since that party's last visit, each hand's tier and whether the hero joined since, and the gold spent and earned so far by kind.
- **It reproduces stage 16:** `long` 100 from seed 1, the Source 43, 1,082.7 days, `Kit at 10` 1.646 (fighter 1.60, archer 1.71, mage 1.62; 65 campaigns), against step 10's 43, 1,083 and 1.65 (runlog #1094, 4 min 42 s).
- **`trace2.ts`** adds the loot on each fought location (40 campaigns, #1095).
- **The prototypes** run a scratch copy of `src/` and `scripts/` (`logs/s17-design/proto/`) with one change behind an environment flag, `P_LOOT` (the loot taken from nests of that threat or more): `long` 100 (#1096), `one` 500 (#1097), and the trace on the loot prototype (#1098).
- Claims are marked **observed** (counted in a log), **inspected** (read in the code) or **inferred** (reasoned from counts).

### 4.2 Where a level-10 company's gold goes (observed)

At the level 10 mark (65 of 100 campaigns, median day 609), on average a campaign:

| Earned by then | Gold | Spent by then | Gold |
| --- | --- | --- | --- |
| The sites' yields | 500 | The guild hall's levels | 145 |
| Sales (fallen heroes' gear, replaced gear, surplus materials) | 393 | Recruits | 61 |
| The market and routes | 1 | The trading post's levels; materials bought for buildings | 41; 42 |
| | | The workshop, infirmary, Lodge, shrine | 39, 24, 9, 15 |
| | | The vanguard's gear; the guards' | 288; 13 |
| | | Runes | 59 |
| | | Field errands (towers, improvements) | 11 |
| **In all** | **894** | **In all** | **747**, and 101 in the stock at the mark |

- **The vanguard goes home 3 to 9 times before level 10** (median 4 to 5), only on the hall errand (the hall's next level affordable, or an empty place and a recruit's 10 gold) or the forge errand (a level 4 workshop, which one campaign has by level 10). At the mark the last visit was a median 142 days before.
- **The visit that raises the post to 2** (61 campaigns, median day 393) brings a median 122 gold and 142 more from sales. The hall and recruits take 63 on average, the post and its stone 85, and the tier-up a median 105. It leaves 1.8 of 4.7 hands in tier 1, last in party order: the recruits hired at that visit.

### 4.3 What tier 2 costs and where it is sold (inspected)

- **One seller.** Tier 1 and 2 gear is sold only by the trading post at the encampment (`sells`, `wares`, `tradingPost.ts`): tier 2 at every grade from `TIER_TWO_LEVEL` (2). No site, ring or partner sells gear; the Market Hall (post 5) sells partners' materials. Tiers 3 to 5 are forged at a level 4 workshop (`FORGE_LEVEL`).
- **The post's level 2** costs 40 gold and 15 stone (`TRADING_POST_COSTS[1]`); the simulator buys the stone at 3 a unit (`MATERIAL_PRICE`), 85 in all.
- **Prices** are `PRICES[family] × TIER_PRICE[tier] × GRADE_PRICE[grade]`, with `TIER_PRICE` 1 and 2.5. A steel longsword or bow costs 30, a steel staff 40, a steel crossbow 45, **a steel wand 75** (the ready-made mage carries a wand). The careful party's five (three longswords, a bow, a wand) cost 195 at grade 1.
- **The tier-up** (`tierUpGear`, stage 14) buys every main hand first, the cheapest higher tier of the worn family, in party order, then armour and shields.
- **Drops.** A beaten nest holds loot: each fixed nest one enchanted item, a spawned nest one at `SPAWN_LOOT_CHANCE` (0.5) (`worldMap.ts`, `blight.ts`). They sell for half their `VALUES` (20 to 30). No foe drops its gear: bandits wear steel from threat 6 (`banditGear`), and it is not loot. Trophies and runes drop and the simulator takes them.
- **The workshop** makes no tier 2; it crafts modifiers, embeds and fuses runes, and from level 4 forges tiers 3 to 5.

### 4.4 Why hands are tier 1 at level 10 (observed)

Of the 325 main hands at the mark, 103 are tier 1:

| Why the hand is tier 1 at level 10 | Hands |
| --- | --- |
| The post was still at level 1 at the party's last visit: no tier 2 for sale | **72** (16 campaigns) |
| The post sold tier 2, and that visit's gold ran out before this hand | 28 |
| The hero joined since the last visit | 3 |

**By the day level 10 comes:**

| Level 10 reached | Campaigns | `Kit at 10` mean | Post still at 1 | Earned by then | Workshop at the mark |
| --- | --- | --- | --- | --- | --- |
| before day 450 | 14 | **1.00** | 14 | 344 | 0.9 |
| days 450 to 549 | 11 | 1.47 | 2 | 543 | 0.8 |
| days 550 to 699 | 15 | 1.85 | 0 | 790 | 0.9 |
| day 700 or later | 25 | 1.97 | 0 | 1,416 | 1.8 |

- **The fast campaigns never raise the post.** After setting out, each goes home around day 50 to 100 (the hall to 2, a recruit) and around day 210 to 260 (the hall to 3, a recruit; about 110 gold), and not again before level 10. At that second visit the hall and the recruit take about 70, the post's 85 does not fit, and the rest goes to the workshop, infirmary, Lodge or shrine (25 to 50). Level 10 comes about 150 to 200 days later, with 115 to 186 gold idle in the stock.
- **Even a perfect order could not tier them up.** By level 10 a fast campaign has earned about 344 gold. The hall's levels 2 and 3, two recruits, the post's level 2 and the tier-up cost about 390 (inferred from the cost tables).
- **The kit hardly predicts the Source:** campaigns with `Kit at 10` below 1.5 beat it 9 of 19 times, 2.0 21 of 32 (observed; noisy).

### 4.5 The loot the simulated player leaves (observed and inspected)

- **Inspected:** `BattleScene` calls `takeLoot` on every win, so a player's party carries the nest's loot home in its baggage, where the post buys it. `runCampaign` never calls it: "Item loot is not used" (`docs/reference/simulator.md`). `visitFacilities`' comment says the careful party "fights without loot, so all of it is surplus"; the baggage it sells holds only the fallen's gear and what was replaced.
- **Observed** (`trace2`, 29 campaigns at the mark): before level 10 the vanguard beats nests holding a mean **485 gold** of enchanted items at the post's price (about 22 items), 319 of it at threats 1 to 5 and 166 at threats 7 and 9. About **371 of it would be sold at a home visit before the mark.** Three in four of the vanguard's battles are at a location with loot.
- **So the simulated company earns about half what a player's earns by level 10,** and the missing half is more than a whole party's tier-up and post (280).

### 4.6 A cause of the game or of the simulated player? (inferred from §4.2 to §4.5)

| Cause | Side | Weight |
| --- | --- | --- |
| The loot is left on the field: about 371 gold sold before level 10, missing | **simulated player** | the largest: enough for the post and the whole tier-up |
| The vanguard goes home only for the hall; gold idles in the stock while the heroes level | simulated player | decides the fast fifth (72 hands); no visit falls between the hall's level 3 and level 10 |
| At a visit the hall goes first, then cheap buildings take what the post's level 2 cannot use | simulated player | the fast fifth's second visit |
| Tier 2 costs a visit's gold (post 85 and 195 for five hands, the wand 75) | game economy | the 28 hands left at the post's visit |
| Gold income is about 1.5 a day while the fast campaigns level at about 1 a 40 days | game economy | the fast fifth earns about 344 by level 10, against about 390 needed without loot |

- **Without the loot,** the gap is both the economy's pace and the player's errands. **With the loot,** which every player has, the economy pays for tier 2 well before level 10: the prototype carries it in 70 of 72 campaigns (§4.7).
- **What an economy change alone can do.** E1 (tier 2 at 2 times, the post's level 2 at 40 gold) brings the post and five hands from 280 to 196. The fast campaigns' last visit before level 10 still has about 40 gold after the hall and its recruit, and no visit follows, so they stay in tier 1: about 14 of 65 campaigns, which caps the mean near 1.8 (inferred, not prototyped). It would also make tier 2 cheaper for real players, who already have the loot.

### 4.7 The prototypes (observed; they guide the design, not its acceptance)

| Reading | Stage 16 (trace #1094) | K1 prototype, loot taken (#1096, trace #1098) |
| --- | --- | --- |
| `Kit at 10` mean (fighter, archer, mage; campaigns) | 1.65 (1.60, 1.71, 1.62; 65) | **1.97** (1.99, 1.95, 1.97; 72) |
| Hands in tier 1 at level 10 | 103 of 325 | 8 of 307 |
| Level 10 reached, median day | 609 | 544 |
| `Kit at 15` | 2.5, 2.3, 2.3 (46) | 2.6, 2.5, 2.4 (56) |
| Runes worn at 10 | 0.4, 0.7, 0.5 | 0.0, 0.1, 0.0 |
| Workshop at level 10; at the end | 1.2; 2.7 | **0.8**; 3.0 |
| Post at the end | 3.1 | 3.9 |
| The Source of 100 (out of days); fought it at 20, ready | 43 (0); — | **50** (1); 53, 52 |
| First vanguard at 7; 9; 20 | 0.99; 0.96; 0.85 | 0.99; 0.97; 0.87 |
| Cost line at 7; 9 (won with a hero dead; heroes a won battle) | 0.10, 0.15; 0.13, 0.21 | 0.07, 0.09; **0.16, 0.27** |
| Days; heroes dead; recruits | 1,083; 6.5; 20.2 | 1,127; 6.7; 21.8 |
| Gold by source: sites, market, routes, sales | 864, 229, 195, 1,933 | 900, 363, 487, 3,063 |
| `one` (500, `--near-source`): won; days; dead | 234; 262; 1.0 | **156**; 222; 0.7 |

- **K1 closes the kit** in every band of speed: 2.00 before day 450, 2.00, 1.95 and 1.91 after (trace #1098).
- **Stage 16's battle figures hold or rise,** but for the cost line at 9 (+0.03 on one seed).
- **The workshop at level 10 falls** from 1.2 to 0.8, below the user's accepted 1.1, and the runes worn at 10 with it. Two reasons (inferred from #1098): more campaigns reach level 10 before day 450 (25 against 14), and those have no workshop yet (0.0); and at a visit the replaced gear's sale (step 8) comes after the buildings' second pass (7b), so the shrine, not the workshop, takes it (the shrine's gold by the mark 47 against 15). The workshop at the end rises (3.0). Q3.
- **In the early campaign the loot moves `one` from 234 to 156,** out of its band. The hall ends lower (2.2 against 2.5), the campaigns shorter (222 days) and the parties fall more (344 of 500 against 266). The mechanism is not traced. A likely one (inferred): the loot's gold comes at step 3, after the hall's raise at step 1, and goes to the post and the tier-up, so the stock refills more slowly to the hall's level 3 and the party marches on the near Source at four. This is why K1 is for the long campaign only (Q1, Q2).

### 4.8 The levers considered

| Lever | Side | Why chosen or not |
| --- | --- | --- |
| **The loot taken and sold (K1)** | simulated player | **Chosen.** It is the largest missing income, it is what every player does, it changes no rule, and alone it reaches 1.97 with stage 16's figures holding. |
| Tier 2 cheaper, the post's level 2 cheaper (E1) | game | Offered as a trial on Q1's answer only. It cannot reach the fast campaigns (§4.6) and makes the game easier for players who already have the loot. |
| Tier 2 from the post's level 1 (`TIER_TWO_LEVEL` 1) | game | Not proposed. It acts from the first visits, so it reaches the early campaigns (`one`, `rl10`), which stages 13 to 15 kept clear; and the fast campaigns' visits still lack the gold. |
| More gold from the sites or the market | game | Not proposed. The visit spends gold on the hall first, so more gold reaches the kit last; it moves the early figures, the waiting check and every building. |
| Gear drops (bandits' steel left on the field) | game | Not proposed. The careful policy would need a rule to wear it; a threat 6 bandit is met near level 10, too late for the mark. The loot that exists is worth more. |
| The workshop making tier 2 | game | Not proposed. The workshop is at level 1 at the mark; it would be a new crafting rule with costs, for gold the company lacks without the loot. |
| A gear errand (home when the stock affords the post and the tier-up) | simulated player | Not proposed. Stage 14's G3 gave +0.03; without the loot the fast campaigns' stock never reaches about 280 before level 10. |
| The post's level 2 before the hall's level 3 at a visit | simulated player | Not proposed. It trades the party's fifth place for the post, a battle cost; with the loot both fit. |
| The replaced gear sold before step 7b (K2) | simulated player | Optional (Q3): for the workshop at level 10 only. |

### 4.9 The world map's row and hover (inspected)

- **The row.** `layout` (`WorldScene.ts`) centres each footer row under the map. Among monsters the row is Scout, Wait, Attack and Auto-resolve. `setAutoLabel` resizes the Auto-resolve button to its label (`footerWidth`: 10 px a letter and 24, at least 96) and lays the row out again. The label grows from "Auto-resolve (…)" (16 letters) to as much as "Auto-resolve (win >95%, a hero dies >95%)" (41), so the row's centre moves and every button shifts left by half the growth, up to 125 px. A click on Attack just then can land on the Auto-resolve button.
- **The widest label fits.** `e2e/debug.test.ts` already checks that the row with the widest label stays inside an 840-pixel window right of the party column.
- **The estimate's hover** (`layoutForecastTip`) sits 8 px above the Auto-resolve button. The message line (`messageText`, where `advanceMessage` puts "Aldric has points to spend: click the portrait marked "+".") is centred one row higher (`timeY − BUTTON_H / 2 − 26`), so a hover of two or more lines covers it.
- **The foe hover** (`foeInfoLines`, `foeInfo.ts`) gives abilities, spells, wards, piercing and immunities. Armour class and resistance are not shown; a foe with none of those has no panel. `UnitSnapshot` carries `ac` and `resistance`.
- **The death figure.** `Forecaster` counts `heroLost`, the trials that ended with any hero at 0 hit points. A battle lost (not stalled) ends with every hero down, so the figure includes every loss: "win 75%, a hero dies 95%" means 25% lost and 70% won with a hero dead. Neither the label nor the hover says so.

### 4.10 Versions and constants (inspected)

- `SAVE_VERSION` 37 (`src/game/save.ts`), `LOG_SCHEMA_VERSION` 27 (`src/engine/battleEngine.ts`).
- `TIER_TWO_LEVEL` 2, `TIER_PRICE` `{ 1: 1, 2: 2.5 }`, `GRADE_PRICE` `{ 1: 1, 2: 3, 3: 8 }`, `MATERIAL_PRICE` 3, `TRADING_POST_COSTS[1]` `{ gold: 40, stone: 15 }`, `PRICES.wand` 30, `RECRUIT_COST` 10 gold.
- `SPAWN_LOOT_CHANCE` 0.5; `VALUES` 40 to 60 (an enchanted item sells for half).
- The 50-campaign reference `459aaf71…a913` (stage 16 step 02).

## 5. Design

### 5.1 K1: the loot (R1, R2; simulated player, Q1)

- **Change,** in `fightAt` (`scripts/campaign/run.ts`), after `takeTrophies` and before `clearLocation`:

  ```ts
  // A player's party takes a beaten nest's loot (BattleScene); the careful company does too in the long campaign,
  // and sells it at its next home visit. The early measures (--near-source) leave it: their bands were tuned without it (stage 17).
  if (!run.args.nearSource) {
    const found = takeLoot(party, target)
    if (found.length > 0) countLoot(record, found)
  }
  ```

  `countLoot` (in `record.ts`) adds `found.length` to `lootTaken` and `salePrice` of each to `lootGold` (both optional on `CampaignRecord`, absent until set).
- **Every party,** vanguard and guards, as each wins in `fightAt`. A wiped party's baggage and gear are left on the location by `wipeParty` (as today); a party that later beats it takes them, as a player would.
- **Sold as today.** `visitFacilities` step 3 sells the whole baggage first; nothing in the visit's order changes. The enchanted items are never worn (Out).
- **Why the long campaign only.** The `--near-source` measures are the early bands' measuring device. With the loot they read `one` 156 (§4.7), so the bands would need a retune that is not this stage's (Q2). Gated on `args.nearSource`, the 50-campaign check, the refactor guard and every early band cannot move.
- **Why not gated by threat instead** (nests above threat 5, which `--near-source` never meets). It would leave the home rings' loot, 319 of the 485 gold before level 10, and the fast campaigns, which have no visit after their home rings, would stay in tier 1.
- **The record line,** after `Gold at the end:`: `Loot taken: 31.2 items, 690 gold at the post a campaign`, only when some campaign took loot. Sales still count it in `Gold by source:`.
- **Keep rule (§6.2, K1).**

### 5.2 E1: the economy trial (R3; game, conditional, Q1)

- **Run only** if the user answers Q1 with (c) or (d), or if K1 is kept and leaves `Kit at 10` below 1.90.
- **Change,** in `src/game/tradingPost.ts`: `TIER_PRICE[2]` 2 (a steel longsword 24, bow 24, wand 60, staff 32, crossbow 36; every price stays whole, as `PRICES` are even), and `TRADING_POST_COSTS[1]` `{ gold: 40 }`.
- **Why these two.** They are the two costs that stand between a visit's gold and tier 2 (§4.2: the post's level 2 at 85 and the tier-up at 195). Together the post and five hands cost 196 against 280.
- **What it reaches.** A player's game, early and late: tier 2 is cheaper for everyone, and the post's level 2 no longer needs stone. The early campaigns' posts rise (1.3 at the end in `one`), so `one`, `company` and `rl10` may move: the hash will move, and the refactor guard is re-recorded in E1's step if kept.
- **Keep rule (§6.2, E1).** The manual's prices table changes with it (§5.9).

### 5.3 K2: the replaced gear's sale before 7b (R4; simulated player, optional, Q3)

- **Run only** if the user answers Q3 yes.
- **Change,** in `visitFacilities`: the `sellAll()` that follows step 7b moves to just before it, so the gold of the gear the tier-up and step 7 replaced goes to the workshop, post, infirmary and Lodge (7b, the workshop first) before the tempering, runes, crafts and shrine (step 8). The comment list in `visitFacilities` and `scripts/CLAUDE.md`'s order line follow.
- **Why.** §4.7: under K1 the shrine's gold by level 10 rose from 15 to 47 while the workshop at level 10 fell to 0.8.
- **It may reach the early campaign** (a replaced item in `one`'s visits): the 50-campaign check decides whether `one`, `company` and `rl10` are re-measured.

### 5.4 M1: the button row keeps its place (R5)

- **Change,** in `WorldScene.layout`: the monster row (`this.buttons`) is laid out with the Auto-resolve button counted at `AUTO_ROW_W`, the width of its widest label, where

  ```ts
  /** The width of the widest Auto-resolve label: the monster row is laid out for it, so the buttons before it never move as the estimate arrives. */
  private static readonly AUTO_ROW_W = WorldScene.footerWidth(forecastLabel({ samples: 1, wins: 1, heroLost: 1, stalled: 0, fallen: [1] }, false))
  ```

  (the label "Auto-resolve (win >95%, a hero dies >95%)"; the literal gains `wonLost: 1` once U2 adds that field). The row's left edge is placed as if the button were that wide; Scout, Wait and Attack sit where they would, and the Auto-resolve button keeps its own width, its left edge fixed, growing to the right into the room kept for it. The other rows are laid out as today.
- **Why reserve and not fix the width.** A button 434 px wide around "Auto-resolve (…)" would look broken; a left edge that never moves keeps Attack still and the button the size of its words.
- **Why not reorder** (Auto-resolve first, or alone on its own row): the order Scout, Wait, Attack, Auto-resolve is the manual's and the tests'; another row would cover the map.
- **The hover** (`layoutForecastTip`) reads the button's own x, as today.

### 5.5 U1: armour class on the foe hover (R6; cheap)

- **Change,** in `foeInfoLines`: after the name, first, `Armour class ${unit.ac}`, with `, resistance ${unit.resistance}` when it is above 0. The panel's other lines follow as today. `foeInfoLines` no longer returns `[]` (every foe has an armour class); the doc comment says so.
- **Why first.** It is the figure the player compares with the heroes' chance to hit (stage 16's play script read the far Horror's 70 only through a nameplate's 44%).
- **What the player sees:** every monster's and bandit's hover has a panel, two lines for a foe with nothing else.

### 5.6 U2: the hover splits the death figure (R7; cheap, Q4)

- **`Forecast`** gains `wonLost: number`, the won trials that ended with a hero at 0 hit points, raised in `Forecaster.record` beside `heroLost`. No trial changes; the estimate fixture gains the field.
- **The hint,** when `heroLost > 0`, says what the figure holds:
  > Estimate from 40 trial battles with the AI playing your side: it wins about 75% of them, and a hero dies in about 95% (the 25% lost, and 70% won with a hero dead): Aldric about 60%, …; 1.4 heroes lost on average. Your own play may do better.

  The two parts are `forecastFigure` of `samples − wins` and of `wonLost`, rounded as every figure is. The bracket is shown only when both are above 0: with no loss, or no win with a death, the death figure is all of one kind and the sentence reads as today. A stalled trial without a death counts in neither.
- **The label is unchanged.** "win 75%, a hero dies 95%" stays: it is at its widest, M1 lays the row out for it, and the hover is where reading belongs (stage 16 §5.5).
- **Dropped:** a label that shows the clean-win chance instead ("win 75%, clean 5%"): it widens the label past what `e2e/debug.test.ts` allows at 840 px, and "clean" is a new word.

### 5.7 U3: the hover clear of the message line (R8; cheap)

- **Change,** in `layoutForecastTip`: whenever the message line has text, the hover's bottom sits 8 px above the message line's top (`messageText.getBounds().top`) if that is higher on the screen than 8 px above the Auto-resolve button. The x is unchanged.
- **Why not hide the message while hovering:** the message is the day's news and the points prompt; hiding it loses it.

### 5.8 What is not changed, and why

- **The early bands' player.** `--near-source` campaigns leave the loot (§5.1, Q2).
- **The tier-up, the hall errand and the visit's order** (but K2 if asked): with the loot the order already reaches tier 2 before level 10 in 70 of 72 campaigns.
- **The battle screen's Auto button** (`BattleScene.setAutoLabel`): it also widens with its label, but it ends its row, after End Turn, so a growing label moves nothing a player aims at. Not reported; recorded.
- **Every battle rule, foe and encounter.** Nothing here changes how a battle is fought; the policy snapshot cannot move.

### 5.9 Versions, assets and docs

- **`SAVE_VERSION`** unchanged (37): K1, K2 and the record are the simulator's; E1 changes prices (items save by id; nothing saved holds a price); M1 and U1 to U3 are views and an unsaved estimate.
- **`LOG_SCHEMA_VERSION`** unchanged (27): no battle event changes.
- **Assets:** none.
- **The manual** (`yomi-manual`): §5 "Auto-resolve", "The estimate" paragraph (U2: the death figure counts the battles lost, and the hover says how much of it is lost and how much won with a hero dead); §5 "Monsters' special attacks", "Hover over a monster" (U1: the panel opens with the armour class and resistance, so every monster has one; "so even a monster with no special attack has a panel" goes); the trading post's prices and the post's level 2 cost if E1 is kept. Screenshots: any that shows a foe's hover panel (`images/battle-attack.png` is captioned "Hovering a foe shows the attack"), the world map among monsters (M1 moves the row's buttons), and the estimate's hover (U3), each checked against `docs/manual/images/` and retaken where it shows the change. K1 changes nothing a player sees.
- **Reference and skills:** `simulator.md` ("Campaigns": "Item loot is not used" becomes the long campaign's loot and why the early measures leave it; the `Loot taken:` line; K2's order if kept), `game.md` ("Scaling": the stage 17 history line, the kit's figures; "The auto-resolve estimate": `wonLost` and the hint), `levers.md` (the loot is the economy's largest income for a player, about 485 gold by level 10, and the early bands do not count it; E1's figures if run), `running.md` (the `Loot taken:` line), `bands.md` ("Now": the long figures), `scripts/CLAUDE.md` (if K2 is kept).

## 6. Balance and measurement

### 6.1 The bands

**The bands are the user's and do not move.** K1 and M1 to U3 cannot reach an early measure: K1 acts only without `--near-source`, the rest are views or an unsaved estimate. So the early bands are read from the 50-campaign check being identical; they are re-measured only if E1 or K2 moves the hash.

| Measure | Band | Now (stage 16) | Stage 17 |
| --- | --- | --- | --- |
| `one`; `company`; `rl10` | 215–250; 220–260; 370–420 | 234; 234; 382 | unchanged by K1 (identical hash); re-measured after E1 or K2 if the hash moves |
| Days (`one`); heroes dead | 243–297; ≤ 2.0 | 262; 1.0 | as above |
| Cells (GR3 … SG10) | as `bands.md` | as `bands.md` | cannot move (no battle rule changes) |
| The waiting check | campaign > waiting | 2.5 vs 0.8 | holds: the loot is not a yield, so neither side counts it (report) |

### 6.2 Keep rules

**K1, the loot** (`long` 100, seed 1, on the stage's start):
- `Kit at 10` mean rises by at least 0.15 (to 1.80 or more). The target 2.0 is met at 1.95 or more (one seed of 100); the prototype read 1.97.
- **Stage 16's figures hold:**
  - the Source of 100 is at least 40 (43 less 3 for one seed's noise; 40 to 42 is read again on seed 2);
  - the first vanguard's rate at 7, 9 and 20 is each no more than 0.02 below 0.99, 0.96 and 0.85;
  - the cost line at 7 and 9 (won battles with a hero dead) does not rise by more than 0.02; a rise above that is read on seed 2, and kept if seed 2's rise is 0.01 or less (the user's rule for stage 16's Wolf Pack). The prototype rose 0.03 at 9, so this check is expected;
  - out of days at most 5 of 100 (stage 15 Q4's flag);
  - the 50-campaign check identical and the refactor guard untouched.
- **Reported, not kept on:** the workshop at level 10 (accepted 1.1; prototype 0.8: Q3), at the end, the runes worn at 10, `Kit at 15`, the post at the end, the days, heroes dead, recruits, gold by source, the loot line, the Source fought at 20.

**E1, the economy** (if run; `long` 100, then the early bands):
- `Kit at 10` mean rises by at least 0.10 over the state before it;
- stage 16's figures hold as in K1;
- `one`, `company`, `rl10`, the days and the heroes dead in band (`rl10` at least 370);
- and the user agrees (Q1): it changes the game.

**K2, the order** (if run): the workshop at level 10 rises to 1.1 or more, `Kit at 10` does not fall by more than 0.03, stage 16's figures hold as in K1, and if the hash moves the early bands hold.

### 6.3 The order of measuring (`yomi-measure`, one run at a time)

1. **Baseline:** cite stage 16 step 10 (`long` 100: 43, 1.65) and this design's trace (#1094, identical); the 50-campaign reference `459aaf71…a913`.
2. **M1, U1 to U3:** no simulation; the 50-campaign check identical (U2 adds a field to `Forecast`, which no simulation reads).
3. **K1:** the 50-campaign check (identical); `long` 100; the seed 2 `long` 100 if a figure asks for it.
4. **K2** (if Q3): the 50-campaign check; `long` 100; the early bands if the hash moved.
5. **E1** (if Q1 or the shortfall): the 50-campaign check (expected to move); `long` 100; `one`, `company`, `rl10`; re-record the refactor guard if kept.
6. **Final:** `long` 100, `long` 500 from seeds 1 and 2 (`--log none`), and `long --waiting`; `standard` only if E1 or K2 moved the hash, otherwise cite the identical hash.

**Run times** (this machine): `long` 100 took 3.5 to 4.7 min; the loot lengthens campaigns about 4% (1,127 days). `long` 500 about 15 to 25 minutes; start it detached (`running.md`).

### 6.4 Item 3, re-read only

| Figure (stage 16) | Re-read how | Can stage 17 move it? |
| --- | --- | --- |
| The Source of 500, seeds 1 and 2 (189, 199); two in three out of reach | `long` 500 from seeds 1 and 2 (final) | yes, through the kit (prototype 100: 43 → 50) |
| Campaigns of 1,083 days, 6.5 heroes dead | `long` 100 (final) | yes (prototype 1,127; 6.7) |
| FH18K 246 and BCO12K 231 below 300; ten ring cells above 475 | cite stage 16 step 10 | **no:** each is fought in the expected kit (`--player-kit expected`), which K1 and E1 do not touch, and no battle rule changes |
| SG10 at 1 | cite stage 16 step 10 | **no:** a cell in the ready-made party's own kit, no battle rule changes |

The cells are re-run only if a battle rule or `expectedGear` changes, which this design does not do. The final report states each against stage 16's figure.

## 7. Verification

**Test layers:**

| Rule | Layer |
| --- | --- |
| R1, R2 (the loot taken and sold in the long campaign only; the record's fields; the line) | domain (`scripts/simulate.test.ts`, a scripted campaign) |
| R1's early guard (the 50-campaign hash, the refactor guard unedited) | domain (`scripts/simulate.test.ts`) and the 50-campaign check |
| R3 (E1's prices and cost) | domain (`src/game/tradingPost.test.ts`) |
| R4 (K2's order) | domain (`scripts/simulate.test.ts` or the campaign's facilities test) |
| R5 (the row keeps its place) | scene smoke (`src/scenes/WorldScene.test.ts`: the three buttons' x before and after the label changes); e2e (`e2e/world.test.ts` or `e2e/debug.test.ts`: Attack's x before and after the estimate arrives, in the running game, where the race shows) |
| R6 (armour class on the hover) | domain (`src/scenes/foeInfo.test.ts`, Phaser-free) |
| R7 (`wonLost`, the hint) | domain (`src/game/forecast.test.ts`) |
| R8 (the hover above the message) | e2e (a hero with points to spend, the button hovered: the hover box's bottom above the message's top) |

`npm test` passes; `npm run test:browser` once after M1 and U3.

**Simulator:** §6.

**Play script** (the dev build, `?seed=42`; walked and noted in the implementation notes, each note marked observed or inferred):
1. **The row.** A new game; walk to the Goblin Raiders. Before the estimate arrives, note Attack's place; when the label reads its figure, Attack has not moved. Click Attack at once after arriving: the battle opens (not an auto-resolve).
2. **The hover's split.** `hp 1 all` beside a threat 3 nest; hover Auto-resolve; the hover reads "(the N% lost, and M% won with a hero dead)" and sits above the message line.
3. **Points to spend.** `level 3 all` (heroes with points), stand among monsters, hover Auto-resolve: the "points to spend" prompt stays readable.
4. **Armour class.** `fight source_guardians 20`; hover the Horror: "Armour class 70, resistance 3" (its block's figures) under its name; hover a goblin: a panel with its armour class.
5. **The kit,** inferred only: K1 changes the simulated player, not the game. Note in a stretch of play how much the loot of the home rings sells for at the first visits, against the 85 the post's level 2 needs.

**Done when** the tests pass, §6's bands hold, K1 (and E1, K2 if run) is kept or reverted by its rule, the docs are current and the play script is walked.

## 8. Open questions and assumptions

**Questions for the user** (each has a recommended default, which the design is written to):

- **Q1. Which side closes the kit gap: the simulated player, the game's economy, or both? (blocks K1 and E1)**
  - (a) **The simulated player takes the loot in the long campaign (K1).** The game does not change; the measure gains the gold every player has. Prototype: 1.97, the Source 50, stage 16's figures holding but for the cost line at 9 (+0.03, one seed).
  - (b) K1 everywhere, early campaigns included: the truest player, but `one` falls to 156 (prototype), so the early bands would need a retune first (Q2).
  - (c) The game's economy (E1: tier 2 at 2 times, the post's level 2 without stone): changes the game for real players, who already have the loot; inferred to stop near 1.8 because the fast campaigns have no visit with the gold.
  - (d) Both: K1, then E1 as a trial only if K1 leaves the mean below 1.90.
  - **Recommended: (a), with (d)'s fallback.** The trace says the gap is the simulated player's missing income, not the game's prices, and (a) cannot move an early band.
  - Blocks: K1 and E1. M1 and U1 to U3 go ahead.
- **Q2. The early bands and the loot. (does not block)**
  - The early bands were tuned on a player who leaves the loot; with it, `one` reads 156 (prototype), out of band.
  - **Recommended: record it as a follow-up for a later stage,** with the inferred mechanism (the hall's level 3 later). This stage keeps the early measure's player as tuned.
  - The alternative: trace it now. That is a design of its own, with the early bands' tuning at stake.
- **Q3. The workshop at level 10 (accepted at 1.1) falls to 0.8 under K1, and the runes worn at 10 to about 0. (blocks K2 only)**
  - (a) **Accept and report:** the workshop at the end rises (2.7 → 3.0); the fall is mostly the faster campaigns reaching level 10 before any workshop.
  - (b) Trial K2: the replaced gear's sale before step 7b, so the workshop takes it before the shrine.
  - **Recommended: (a),** with K2 written into the plan as a trial to run only if the user wants the workshop at 10 back to 1.1.
- **Q4. The hover's split of the death figure (U2). (blocks U2 only)**
  - (a) **The hover says "(the 25% lost, and 70% won with a hero dead)"**; the label stays.
  - (b) The label changes instead ("win 75%, clean 5%"): wider than the row allows at 840 px, and a new word.
  - (c) Leave it.
  - **Recommended: (a).**
- **Q5. The kit's target and the expected kit. (does not block)**
  - With K1 the mean at level 10 is about 2.0, while `expectedKit` asks tier 3 at levels 9 to 12 and the ring cells are fought in it.
  - **Recommended: keep 2.0 at level 10 as the target, as the user set it,** and leave the expected kit and its cells as they are; the cells' readings are report only.

**Assumptions** (non-blocking, recorded):
- **A1.** A player takes and sells the loot (`BattleScene` takes it on every win, the world map's auto-resolve included); the careful company sells enchanted items rather than wear them.
- **A2.** The traces and prototypes ran in a scratch copy outside the tracked tree, one change behind an environment flag; they guide the design, and the plan measures with `yomi-measure`. The trace reproduces stage 16's `long` line for line in the figures compared (§4.1).
- **A3.** "2.0" is the `Kit at 10, main-hand mean` line (the mean of the three roles), on `long` 100 from seed 1.
- **A4.** 100 campaigns are noisy (one seed): the Source and the cost line are read again on seed 2 where §6.2 says.
- **A5.** M1's reserved room is the widest label the world map can show; `e2e/debug.test.ts` already shows it fits at 840 px.

**Risks:**
- **The measure's two players.** The early bands measure a company that leaves loot, the long campaign one that takes it. Read together, the home rings in `long` are easier than in `one` (§5.1). The design says so in `simulator.md` and `levers.md`.
- **The cost line at 9** rose on one seed in the prototype; a seed 2 run may be needed.
- **Longer campaigns** (1,127 days in the prototype, 1 out of days): the run time rises a little.
- **E1** would move every early figure and is a change of the game's prices that players see.

**Evidence** (outside git, in the worktree's ignored `logs/s17-design/`):
- `trace.ts`, `trace.jsonl` (runlog #1094): stage 16's `long` 100 traced visit by visit; `an.py` (its analysis). `trace2.ts`, `trace2.jsonl` (#1095): the loot on each fought location, 40 campaigns.
- `proto/`: the scratch copy, `P_LOOT` in `scripts/campaign/run.ts`. `p-loot1-long.txt` (#1096): `long` 100 with the loot; `p-loot1-one.txt` (#1097): `one` 500 with the loot; `trace-loot.jsonl` (#1098): the loot prototype traced.
- Stage 16's final `long`: `/Users/ryan/personal/yomi-stage-16/logs/s16-10-long.txt` (step 10).

## Implementation notes

Built as ten steps (`docs/implementation-plans/long-campaign-stage-17/`; every figure is in its `log.md`, seed 1, `long` of 100 campaigns unless marked, one simulation at a time; the decisions are in `docs/features/long-campaign-stage-17.md`). The rules are in `docs/reference/game.md` ("Scaling", "The auto-resolve estimate"), `docs/reference/scenes.md` and `docs/reference/simulator.md` ("Campaigns"). `SAVE_VERSION` and `LOG_SCHEMA_VERSION` did not move.

**What was built and kept.**
- **K1, the loot:** the long campaign's company calls `takeLoot` after each win (after the trophies, before `clearLocation`) and sells the baggage at the next home visit; `--near-source` leaves it. `CampaignRecord` gained `lootTaken` and `lootGold` (`countLoot`) and the summary the `Loot taken:` line (`lootLine`), report only.
- **M1, the button row:** the monster row is laid out for the widest Auto-resolve label (`AUTO_ROW_W`), so Attack, Scout and Wait stay where they are when the estimate arrives. Step 09 saw no button move in any sampled frame, and a click on Attack as the estimate arrived always began a battle.
- **U1, the foe hover's armour class:** the line under the name (the panel's title) gives the foe's current armour class and resistance as `statsIn` has them (statuses and auras counted), so every foe has a panel.
- **U2, the death split:** `Forecast.wonLost`, and the hint's bracket "(the N% lost, and M% won with a hero dead)" when both are above 0 (the lost share is `heroLost - wonLost`). **Rule changed by the user after the simulated user** read "win >95%, a hero dies 80%" as contradictory (every death was in a won battle, so no bracket showed): a one-sided split now shows " (all in battles won)" (no death in a lost trial) or " (all in battles lost)" (none in a won trial); the label is unchanged, and the shorter bracket fits wherever the two-sided one does (`fitHint`). The battle hint falls back to 12px (`fitHint`, `HINT_STYLES` in `headerLines.ts`) when four lines at 13px would overrun the header at 840 x 560.
- **U3, the hover above the message line:** the estimate's hover is lifted to clear the message line (`messageRect` in the world's probe), on the two-party path too. **D1** (found in step 09): at 840 x 560 it ran under the party list; it is now kept inside the map's view, between the party columns, and re-placed after a resize.
- **Not run:** E1 (tier 2 at 2 times and the post's level 2 at 40 gold) and K2 (the replaced gear sold before 7b): their keep rules asked for them only if `Kit at 10` stayed below 1.90 (E1) or the user asked (K2, Q3 (a)).

**The trials.**

| Change | The Source of 100 (out of days) | First vanguard at 7; 9; 20 | Cost line at 7; 9 | `Kit at 10` mean | Workshop at 10; end | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| Start (stage 16 final) | 43 (0) | 0.99; 0.96; 0.85 | 0.10; 0.13 | 1.65 | 1.2; 2.7 | |
| K1, the loot | 50 (1) | 0.99; 0.97; 0.87 | 0.07; 0.16 (seed 2: 0.15 to 0.14) | 1.97 | 0.8; 3.0 | kept: all six clauses met (the cost line at 9 on seed 2) |

K1's working: `Kit at 10` up by at least 0.15 (+0.32), the Source at least 40 (50), the first vanguard no more than 0.02 below stage 16's at 7, 9 and 20, the cost line no more than 0.02 up at 7 and 9 (at 9 +0.03 on seed 1, so seed 2 decided it: -0.01), out of days at most 5 of 100 (1), the 50-campaign hash identical.

**The guard references.** The 50-campaign hash stayed `459aaf71…a913` (21 of 50, 257 days) through every step, so the early campaigns were not re-run (`one` 234, `company` 234, `rl10` 382 and the cells cited from stage 16 step 10); the refactor guard and the policy snapshot were not re-recorded.

**The final figures** (step 08, against stage 16's):

| Reading | Stage 16 | Stage 17 |
| --- | --- | --- |
| The Source of 100 (out of days); at 20, ready | 43 (0); 45, 44 | **50** (1); 53, 52 |
| `Kit at 10` mean (F, A, M); `Kit at 15` | 1.65 (1.60, 1.71, 1.62); 2.5, 2.3, 2.3 | **1.97** (1.99, 1.95, 1.97); 2.6, 2.5, 2.4 |
| First vanguard at 7; 9; 20 | 0.99; 0.96; 0.85 | 0.99; 0.97; 0.87 |
| Cost line at 7; 9 | 0.10; 0.13 | 0.07; 0.16 |
| Workshop at 10; at the end; the post at the end | 1.2; 2.7; 3.1 | 0.8; 3.0; 3.9 |
| Days; heroes dead; recruits | 1,083; 6.5; 20.2 | 1,127; 6.7; 21.8 |
| The waiting check (campaigning; waiting) | 2.5; 0.8 | 2.9; 0.8 |
| Loot taken a campaign | none | 97.6 items, 1,344 gold |

The workshop at level 10 fell below the 1.1 the user accepted in stage 15 (Q3 (a): accepted and reported); runes worn at 10 fell to about 0, as the gold went to tier 2 hands first.

**Item 3, stated plainly.** The Source of 500: 264 (53%) from seed 1 and 256 (51%) from seed 2, against stage 16's 189 and 199 (38% and 40%), with 6 and 3 out of days (12 and 6). That is up by about a third, and **still short of the vision's two in three**. 280 of 500 fight the Source at 20 on each seed (56%, from 44% and 48%; 279 and 280 ready); 264 of those 280 win on seed 1 and 256 on seed 2, so what remains is the campaigns that do not get there.

**Step 09, the play script** (the dev build, `?seed=42`; every note observed or inferred in the log): no defect in K1 or the interface changes but D1, fixed in `8d75cb24` and `269b2699`. The monster row held still in every sampled frame; the split read on the Goblin Reavers (18 of 40 won, all with a death: "the 55% lost, and 45% won with a hero dead") and showed nowhere that no trial was won, as designed; the Horror's hover read "Armour class 70, resistance 3"; and the loot a careful player carried home sold for 20, 35 and 45 gold at the first three visits against the 85 the post's level 2 asks, so the loot is an addition to the gold and not what opens it.

**Out of days.** 1 of 100 on `long`; 6 and 3 of 500 on seeds 1 and 2, below 40 minutes a run (27 and about 18 minutes).

**Follow-ups.**
- **Q2, the early bands with the loot:** `one` reads 156 with it (prototype), so the early measures keep their player; a later stage would trace the mechanism (the hall's level 3 later) and retune the bands.
- **The workshop at 10** (0.8) if the user wants 1.1 back: K2 as a trial.
- **`selectParty` keeps the other party's "points to spend" line** when the player switches parties (older than this stage). When it is fixed, `e2e/world.test.ts`'s S17-A8 test (about lines 110-119) relies on that behaviour to raise the prompt and will need another way.
- **The trading post's level 2 was, inferred, held back by stone, not gold,** in the play script (the loot alone reaches 85 only from the threat 3 to 5 nests); a stone source or a cheaper level 2 is the economy's lever, E1's neighbour.
- **Two in three** is still out of reach (above).
