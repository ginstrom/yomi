# Stage 13: Economy, healing and exploration

Part of [the long campaign](index.md). Its source is stage 12's play script, the step 09 notes in [`../../implementation-plans/long-campaign-stage-12/log.md`](../../implementation-plans/long-campaign-stage-12/log.md): sections 1, 3, 4 and 5, and new-design candidates 1, 2, 3, 7 and 8. The feature record is [`../../features/long-campaign-stage-13.md`](../../features/long-campaign-stage-13.md).

## 1. Purpose and status

Stage 12's hand-played campaign got stuck in the same place as the simulator, and found three costs the simulator does not feel:

- **The stone wall (candidate 1).** Every level from 2 of the trading post and the workshop asks for stone, copper or silver. Each of those comes from one home-country site: the Old Quarry at 30 hexes, the Copper Pit at 36 and the Silver Lode at 20. Those sites "stood at blight 3 whenever seen", so the post and the workshop stayed at level 1 all game (observed). `docs/reference/simulator.md`, "Campaigns", and `docs/reference/game.md`, "Scaling", name the same wall as the cause of the long run's gear lag: tier 1.0 at level 10 against the expected kit's 3, and tier 2 out of reach because the post sells it only from level 4.
- **Idle gold (candidate 2).** From about day 600 there were 426 gold and no use for them. The post's plain stock had been bought on day 298, and every upgrade asked for stone or silver.
- **Dead runes (candidate 3).** The pouch ended with 8 Mind II and 2 Mind I, for a party that had lost its mage. In armour a Mind rune gives maximum mana, which is useless without a caster.
- **Healing without a healer (candidate 7).** After the mage died, the party camped 54 days to heal 63 hit points at 1 a day. That is more days than all the fighting in rings 5 to 9.
- **Exploration (candidate 8).** For a player, nests are found in the fog, at about 100 days a ring when sweeping. The simulator sees the true state and pays none of this.

This stage makes five changes:

- the trading post sells the home materials for gold;
- tier 2 is sold one post level earlier;
- rune drops leave out Mind when the company has no caster, and the post exchanges runes two for one;
- a day's rest heals a share of maximum hit points;
- the post sells rumours that reveal the nearest unseen nest.

The simulator uses each new option the way a player would (§5.6). The early figures are held in their bands with the stage 12 levers (§6).

**Status:** done (see [Implementation notes](#implementation-notes)); the bands held with the user's accepted figures (`rl10` 357, BC5 494, SG10 0), and the long campaign's gear and Source targets missed, recorded as follow-ups.

## 2. Scope

**In:**
- **The post sells materials (candidate 1).** From trading post level 1, the post sells the eight home materials (iron, timber, peat, silver, stone, salt, copper, crystal) into the stock at `MATERIAL_PRICE`, 3 gold a unit. They are listed in the existing Goods filter, which shows from level 1. The facilities' refusals say that a missing material can be bought.
- **Cheaper tier 2 (candidate 2).** `TIER_TWO_LEVEL` moves from 4 to 3, so tier 2 at every grade is sold from the Trading Post's third level. The Market (level 4) keeps its income, its rank-2 runes and its routes.
- **Matched rune drops (candidate 3).** A rune's kind is drawn among the kinds the company can use. Mind is left out while no hero in the company (parties and reserves) knows a spell.
- **A rune exchange (candidate 3).** At the trading post, from level 1, two runes of one rank (any kinds) become one rune of that rank, of a kind the post sells (`SHOP_RUNES`). The fee is 5 gold a rank.
- **Rest scaled to maximum hit points (candidate 7).** A day's natural rest heals a tenth of maximum hit points, rounded up, and at least 1. The infirmary's level 3 field dressings heal a fifth, so they stay better than resting.
- **Rumours of nests (candidate 8).** At the trading post, for `RUMOUR_GOLD` (10), the company learns of the unseen monster location nearest the encampment. The Source is never rumoured. The nest is marked sighted, and its hex is marked seen.
- **The simulator** buys missing materials for buildings, exchanges runes it would never embed, and is measured with one possible new errand home to buy (§5.6, trial C).
- **Docs**: the manual, `docs/reference/game.md` and `simulator.md`, the `yomi-balance` levers, and `src/game/CLAUDE.md` where a rule changes.

**Out:**
- **A second stone, copper or silver site, and changed upgrade costs.** These are the alternatives to buying, recorded under Q2.
- **A field-dressing ration** as a stock item (Q5).
- **Watchtower changes:** a sight preview, building on tainted land, or a Survey action (Q6).
- **Recruits, the "+" badge, leaving a lair, and the forecast's death warning** (candidates 4, 5, 6 and 9). These are track A or B of the stage 12 follow-ups, not this stage.
- **Hero-side changes that close the long run's gap** (campaign §6.4). The headline, about 2 in 3 at ready level 18, is reported, not targeted.
- **Selling the outer rings' seven materials or the trophies at the post.** Forge materials stay earned in the far rings and come from partners at the Market Hall.

## 3. Requirements

| ID | Requirement |
| --- | --- |
| S13-R1 | The trading post sells each of `POST_MATERIALS` into the stock at `MATERIAL_PRICE` gold a unit, from level 1, in whole amounts. It never sells gold, the outer rings' seven or the trophies. Partners' goods are unchanged (`GOOD_PRICE`, from level 5). |
| S13-R2 | A facility's "more than the stock holds" refusal names the materials it lacks that the post sells, and their price. |
| S13-R3 | The trading post sells tier 2, at every grade, from level 3 (`TIER_TWO_LEVEL`). |
| S13-R4 | Rune loot draws its kind from the kinds the company can use. Mind is drawn only while some hero of the company knows a spell. With a caster, every draw is exactly what it was before. |
| S13-R5 | At the trading post, from level 1, two held runes of the same rank are exchanged for one of that rank of a kind in `SHOP_RUNES`, for `EXCHANGE_GOLD_PER_RANK` (5) × rank gold. The exchange checks every refusal before changing anything. |
| S13-R6 | A day's natural rest heals `ceil(maxHp / REST_SHARE)` (at least 1, `REST_SHARE` 10). This applies to camping, to an idle party and to a garrisoned one. Field dressings (infirmary 3, away from home) heal `ceil(maxHp / DRESSING_SHARE)` (`DRESSING_SHARE` 5). Healing at the encampment is unchanged. |
| S13-R7 | At the trading post, a rumour for `RUMOUR_GOLD` sights the unsighted monster location nearest the encampment, never the Source, and marks its hex seen. It says what was learned, or why no rumour can be had. No time passes and no RNG is drawn. |
| S13-R8 | The simulator's campaign uses R1, R3 and R5 as §5.6 states, and records `goldOnMaterials` and `runesExchanged`. Its policy order is updated in `visitFacilities`' doc comment, `scripts/CLAUDE.md` and `simulator.md`. |
| S13-R9 | The bands hold (§6), with the stage 12 levers as offsets, or the user decides otherwise (Q8). |
| S13-R10 | The manual, the reference docs and the balance skill are updated, and the manual's screenshots of the trading post are retaken. |

### Acceptance criteria

| ID | Criterion | Covers |
| --- | --- | --- |
| S13-A1 | A party at the encampment with 45 gold and no stone buys 15 stone at a level 1 post, then raises the post to 2 with 40 more gold. Buying away from home, a fraction, 0, or more than the gold covers is refused with the game untouched. Mithril is refused below level 5 and without a contacted Stonehollow, as before. | R1 |
| S13-A2 | Raising the workshop to 2 with no stone is refused with "It costs 40 gold, 15 stone, more than the stock holds. The trading post sells stone at 3 gold a unit." | R2 |
| S13-A3 | A level 3 post lists tier 2 gear at grades 1 to 3, and a level 2 post lists none. | R3 |
| S13-A4 | `rollRunes` with the full kind list returns the same keys as today for a fixed seed table (the existing loot tests unchanged). A company with no spell-knower never receives a Mind rune over 10,000 seeded rolls, and receives each other kind. | R4 |
| S13-A5 | Exchanging Mind II + Mind II for Ember II costs 10 gold and leaves the pouch with one Ember II. Each of these is refused with the pouch and stock untouched: mixed ranks, a rune not held (or one held once and offered twice), a kind outside `SHOP_RUNES`, too little gold, and being away. | R5 |
| S13-A6 | A wounded level 10 fighter (89 max) camping in the field heals 9 a day; with infirmary 3, 18; at the encampment with infirmary 1, 30; with infirmary 2, full. A 5-max hero heals 1. An idle party heals the natural share. | R6 |
| S13-A7 | On a new world, the first rumour names the nearest unsighted nest and adds it to `sighted`. Repeated rumours name the next nearest, ties going by locations order. With every nest but the Source sighted, the rumour is refused ("Travellers know of no nest you have not found.") and no gold is spent. | R7 |
| S13-A8 | The simulator's record shows `goldOnMaterials` > 0 and `runesExchanged` ≥ 0. A seeded campaign raises the post past 1 without holding the Old Quarry. The refactor guard is re-recorded once, in the retune step, with the reason. | R8 |
| S13-A9 | `one`, `company`, `rl10`, the days and the heroes dead are inside their bands, or at stage 12's accepted figures for `rl10`. The cells are unchanged (§6). | R9 |
| S13-A10 | The manual states the new rules and its trading post screenshots show the Goods list at level 1 and the exchange. | R10 |

## 4. Current system (inspected)

- **Costs** (`tradingPost.ts`, `crafting.ts`, `infirmary.ts`, `buildings.ts`, `guildHall.ts`):

  | Facility | Level 2 | Level 3 | Level 4 | Level 5 | Level 6 |
  | --- | --- | --- | --- | --- | --- |
  | Trading post | 40 g, 15 stone | 80 g, 15 copper | 120 g, 20 silver | 160 g, 30 silver, 20 stone | 220 g, 40 silver, 10 crystal |
  | Workshop (built at 25 g, 15 iron) | 40 g, 15 stone | 60 g, 10 crystal | 100 g, 20 mithril | 150 g, 20 adamant | 200 g, 10 starmetal |
  | Infirmary (built at 20 g, 10 timber) | 40 g, 15 peat | 60 g, 20 salt | — | — | — |
  | Shrine (built at 20 g) | 40 g, 15 silver | 80 g, 30 silver | — | — | — |
  | Builders' Lodge (1: 30 g, 20 timber) | 60 g, 25 stone | 100 g, 20 iron, 20 stone | — | — | — |
  | Guild hall | 30 g, 15 iron | 60 g, 30 iron | 120 g, 40 iron, 20 stone | 200 g, 30 silver, 20 stone | — |

- **Sites** (`RESOURCE_YIELDS`, `territory.ts`). Distances are from home on `newWorld(1)`: the Iron Vein 3, the Gold Seam 7, the Timber Stand 10, the Peat Bog 19, the Silver Lode 20, the Old Quarry 30 (6 stone, since stage 12 step 06), the Salt Flats 32, the Copper Pit 36 and the Crystal Cave 49. Each yields every `YIELD_DAYS` (5). The post buys materials at two for a gold piece and sells none. From `GOODS_LEVEL` 5 it sells partners' goods at `GOOD_PRICE` 3 (`goodsForSale`, the Goods filter in `goodsView.ts` and `TradingPostScene`).
- **Tier 2** is sold from `TIER_TWO_LEVEL` 4 (`sells`). Levels 1 to 3 sell tier 1 at grades up to the level.
- **Rune loot** (`loot.ts`). `runeKind` draws the favoured element at `FAVOURED_CHANCE`, else `RUNE_IDS[floor(rng × 10)]`. No favoured element is Mind. `takeRunes(game, threat, encounter, seed)` is called by `BattleScene.endBattle` and the simulator. The pouch (`GameState.runes`) is the company's. Mind adds spell skill in a magic weapon and maximum mana in armour or a shield (`runes.ts`). The post sells `SHOP_RUNES` (Ember, Rime, Storm, Stone, Wind, Life): rank 1 from level 2 and rank 2 from level 4. It buys runes back at a third of their price.
- **Healing** (`infirmary.ts` `restHealing`, `camp.ts` `rest`, `company.ts` `partyDay`). Without an infirmary, rest heals `NATURAL_HEALING_PER_DAY` (1). At the encampment, infirmary 1 heals a third and 2 heals in full. Infirmary 3 adds field dressings, `FIELD_DRESSING_PER_DAY` (3) elsewhere. Idle and garrisoned parties heal `NATURAL_HEALING_PER_DAY` directly (`company.ts`, about line 311). The ready-made party's maximum hit points are 35, 18 and 17 at level 1, 89, 54 and 53 at 10, and 137, 86 and 85 at 18.
- **Vision** (`vision.ts`) is knowledge only. `sighted` and `seen` are saved in `WorldState`. The simulator ignores them. The tower's sight is 8 and the party's 5.
- **The simulator's home visit** (`visitFacilities`, stage 12's one policy) runs in this order:
  1. the hall;
  2. guards;
  3. selling (keeping `materialNeeds`);
  4. forging from workshop 4;
  5. the post, the workshop, the infirmary, routes and the Lodge, each "as the stock allows";
  6. forging again;
  7. tiers 1 and 2 bought, the highest tier first;
  8. tempering, runes (fuse, buy Lessers, embed by `RUNE_ORDER`: weapons Ember, Storm, Stone; shield and armour Stone, Life), crafts and the shrine.

  The vanguard goes home only on `hallErrand` or `forgeErrand`.
- **Versions.** `SAVE_VERSION` is 36 and `LOG_SCHEMA_VERSION` is 27.

## 5. Design

### 5.1 Materials at the post (R1, R2)

- **New, in `tradingPost.ts`:**
  - `POST_MATERIALS: readonly Material[]`, the home sites' materials in `RESOURCE_YIELDS` order, less gold: iron, timber, peat, silver, stone, salt, copper, crystal.
  - `MATERIAL_PRICE = 3`, its own constant, so tuning it leaves partners' goods alone.
  - `buyMaterialRefusal(game, party, material, amount)` checks, in order:
    1. away from the encampment (`notHere`);
    2. a material not in `POST_MATERIALS`: "The trading post does not sell <material>." (a partner's good keeps `buyGoodRefusal`);
    3. an amount that is not a whole number of at least 1: "Buy a whole number of at least 1.";
    4. not enough gold: "It costs N gold, more than the stock holds.".
  - `buyMaterial` spends and adds. No time passes.
- **The Goods filter** shows from level 1. Its rows are the post's materials first ("Stone: 3 gold a unit"), then the partners' goods from level 5 as now ("Mithril, from Stonehollow: 3 gold a unit"). `goodRows` and `buyLabel` take the row's price. The Buy 1 and Buy 5 buttons stay. A third button, "Buy what is short", appears when the selected material is short for some facility's next level. It buys exactly the shortfall of the first such facility, in `FACILITIES` order. This is the one convenience. It is optional for the plan; if left out, the player buys in 5s.
- **Refusal text (R2).** The encampment's "It costs …, more than the stock holds." gains " The trading post sells <stone> at 3 gold a unit." for each lacking material in `POST_MATERIALS` (joined: "sells stone and copper at 3 gold a unit"). The same suffix goes on the hall's upgrade refusal and the Lodge's. The improvements' refusal (`improveRefusal`, in the field) does not get it: the party is not at the post.
- **Why buying, not a second site or other costs (Q2).**
  - Buying is one rule that covers stone, copper, silver, salt, peat and crystal at once.
  - It turns idle gold into progress, so it is also candidate 2's gold sink.
  - It keeps the sites worth holding: a site's 2 a yield day is worth 6 gold at the post's price, against 1 when sold.
  - A second quarry would mean three new sites (stone, copper, silver). It would move `newWorld`'s fixed blight sources and every spawn.
  - Iron or timber costs would leave the far materials with no use and do nothing for the shrine or the infirmary.
- **What it costs a player**, with nothing held and the materials bought at 3:

  | Goal | Gold |
  | --- | --- |
  | Post 2 | 85 |
  | Post 3, and tier 2 with R3 | 125 more, 210 from level 1 |
  | The Market (post 4) | 390 from level 1 |
  | Workshop 2 | 85 |
  | Workshop 3 | 90 |
  | Infirmary 3 | 120 |
  | Shrine 2 | 85 |
  | Guild hall 4 | 300 |

  The play script's 426 idle gold would have bought post 3 and workshop 2, with gold left over for tier-2 gear.
- **No arbitrage.** The post buys at ½ gold a unit and sells at 3.

### 5.2 Tier 2 from post level 3 (R3)

`TIER_TWO_LEVEL` goes from 4 to 3. `sells` and `wareLevel` read the constant already. The post's description (`TRADING_POST_COSTS`' doc comment, `encampment.ts`'s facility text, the manual) says "level 3 adds tier 2". The Market keeps everything else it has: income, rank 2 runes, routes and its name. The simulator's buying rule (highest tier first, stage 12 step 06) needs no change.

This is the "cheaper tier 2" of candidate 2. Together with 5.1, tier 2 costs 210 gold of buildings from a bare start, instead of needing three single-site materials. It is the direct lever on the documented gap: tier 2 at level 10 out of reach (`game.md`, "Scaling", Gear).

### 5.3 Runes matched to the company, and the exchange (R4, R5)

**Matched drops (R4).**
- `rollRunes(threat, encounter, rng, kinds: readonly RuneId[] = RUNE_IDS)`. `runeKind` draws `kinds[floor(rng() × kinds.length)]`. That is still one draw, so the stream's length is unchanged, and with `kinds = RUNE_IDS` the result is identical.
- `usableRunes(game)` returns `RUNE_IDS` less `mind` when no hero of `company(game)` has `knownSpells(hero).length > 0`. `company(game)` is the parties and the reserves; the pouch is company-wide, so a reserve mage counts.
- `takeRunes(game, …)` passes `usableRunes(game)`. Its signature is unchanged, so `BattleScene` and the simulator need no edit.
- The plan checks, in both callers, whether a caster who fell in the won battle is already out of `company(game)` when the runes are rolled (`rewardVictory` buries the fallen). Either order is acceptable, but it must be the same in both callers and written in `takeRunes`' doc comment.
- Only Mind is dead without a caster. Every other rune does something in armour or a shield: an element's ward, Stone's resistance, Wind's armour class, Life's hit points. Acid, which fits only a melee weapon or the crossbow in the main hand, is an acid ward in armour.

**The exchange (R5).**
- In `tradingPost.ts`:
  - `exchangeRuneRefusal(game, party, give: readonly [RuneKey, RuneKey], take: RuneId)` checks, in order:
    1. away;
    2. the two of different ranks: "Exchange two runes of the same rank.";
    3. either not held, counting a key named twice as two: "The pouch holds no <name>." or "The pouch holds only one <name>.";
    4. `take` not in `SHOP_RUNES`: "The trading post trades for Ember, Rime, Storm, Stone, Wind or Life.";
    5. not enough gold: "It costs N gold, more than the stock holds.".
  - `exchangeRunes` takes both, adds `runeKey(take, rank)` and spends `EXCHANGE_GOLD_PER_RANK × rank`.
  - Available from post level 1. It is a trade, not a sale, so it does not give rank 2 runes before the Market except from rank 2 runes already held.
- **Scene.** In the trading post's Runes filter, a held rune's details gain an "Exchange" pair: pick a second rune of its rank, then a kind, then confirm ("Exchange Mind II and Mind II for Ember II: 10 gold"). The scene asks the refusal before it enables the confirm. The exact layout is the planner's. `runecraftView.ts` already lists the pouch by rank.
- **Why both (Q4).** Matched drops stop new dead runes. The exchange rescues the ones already held when the company changes, as the play script's 10 Mind runes were. It also gives the simulator a use for the six kinds its `RUNE_ORDER` never embeds.
- **The rate.** Two for one is half the post's buy-back value at rank 1 (two runes worth 10 at sale become one worth 15 to buy), and dearer than fusing for the same kind.

### 5.4 Rest scaled to maximum hit points (R6)

- **In `infirmary.ts`:**
  - `REST_SHARE = 10` and `DRESSING_SHARE = 5`.
  - `naturalHealing(member) = max(1, ceil(maxHp(member) / REST_SHARE))`.
  - `restHealing`: at the encampment, unchanged (a third, or full). Elsewhere it is `max(1, ceil(maxHp / DRESSING_SHARE))` from infirmary 3, else `naturalHealing`.
  - `NATURAL_HEALING_PER_DAY` and `FIELD_DRESSING_PER_DAY` are removed. `camp.ts` re-exports `NATURAL_HEALING_PER_DAY`; the plan searches every use, including scenes, tests and the manual.
- **`company.ts`'s idle and garrison healing** calls `naturalHealing(member)`.
- **The ladder a player sees:**
  - a tenth in the field;
  - a fifth with field dressings;
  - a third at home with infirmary 1;
  - all of it at home with infirmary 2.

  The play script's 63-hit-point camp at levels 9 to 10 (members of 50 to 90 max) takes about 8 to 12 days instead of 54. A caster's heals still save days, so a healer keeps its value.
- **`campUntilHealed`'s end condition** still holds: "each day heals every wounded member at least a hit point".
- **The words:** `infirmaryEffect` becomes "…elsewhere field dressings heal a fifth of each member's hit points a day". The manual's Camp line becomes "heals every hero a tenth of their hit points (at least 1)".
- **Why a share, not a ration (Q5).** A share is one rule with no new item, stock material, purchase or simulator policy. A ration would need a stock material (dressings), a price, a rule for when it is used, and a policy for the simulator to buy it. The share keeps the infirmary's level 3 meaningful by rescaling it.

### 5.5 Rumours of nests (R7)

- **New, in `vision.ts`, or a new `rumours.ts` if import cycles object (it reads `worldMap.ts` and `buildings.ts`):**
  - `RUMOUR_GOLD = 10`.
  - `rumourTarget(world)`: the monster location, not `SOURCE_ID`, not in `world.sighted`, nearest the encampment by `hexDistance`, ties going by `world.locations` order. It returns null when there is none.
  - `rumourRefusal(game, party)` checks, in order:
    1. away;
    2. no target: "Travellers know of no nest you have not found.";
    3. not enough gold: "A rumour costs 10 gold, more than the stock holds.".
  - `hearRumour` spends the gold, pushes the location to `sighted`, sets `seen` at its hex (its true level, as sight does) and returns `{ location, words }`. The words read "Travellers tell of a Goblin Brood (threat 2), 14 hexes north-east of <encampment>." and give the direction in six compass words from the hex offset.
  - It draws no RNG and passes no time. It emits no `sighted` `WorldEvent`, since nothing is in sight, so it never stops a journey.
  - The world map shows the nest at once, because it reads `sighted` and `seen`.
- **The trading post's Goods filter** ends with a row "A rumour of a nest: 10 gold", with one Buy button. The message line shows the words. A rumour is a Goods row so that the post stays the one place to spend gold on knowledge.
- **The Source is never rumoured.** Its sighting is the story's moment, notable wherever it happens (`vision.ts`).
- **Why rumours only (Q6).** They answer "fogged rings cost about 100 days each" directly: a player buys the next nests and walks to them. They are also a small gold sink. The watchtower ideas each touch the blight's contest (a tower is a clean source of `TOWER_STRENGTH` 4) or add a day action. The play script's towers were affordable all along and the driver simply never built one, so it is not clear they are short.

### 5.6 The simulator (R8)

The simulator must use what a player would. Each change, and how the campaign uses it:

| Change | Simulator use |
| --- | --- |
| Materials (5.1) | **Buys a facility's shortfall when the gold pays for it** (trial A, below). |
| Tier 2 at post 3 (5.2) | Already bought by the highest-tier-first rule; no change. |
| Matched drops (5.3) | Automatic in `takeRunes`. The ready party's mage is a caster, so draws change only after the mage dies with no other caster left. |
| Exchange (5.3) | **Exchanges unused runes for a socket's need** (below). |
| Rest (5.4) | Automatic in `restHealing` and `partyDay`. |
| Rumours (5.5) | None. The simulator's targeting reads the true state, so a rumour tells it nothing. Known difference: a player who buys rumours spends 10 gold each that the simulator keeps. |

**Buying shortfalls (trial A).**
- A helper `purchasable(world, cost)` gives the gold a cost needs: its gold plus `MATERIAL_PRICE` × each `POST_MATERIALS` shortfall. A shortfall in any other material makes it unaffordable.
- `buyAndRaise(game, party, cost, raise)` buys the shortfalls (`buyMaterial`), then calls `raise`.
- Every building step of the home visit uses it: the hall in (1), the post, workshop and infirmary in (5), the Lodge in (5), and the shrine in (8). It is used in the same order as today. `hallErrand` reads `purchasable` in place of `canAfford`, so the walk home for the hall comes when gold alone pays.
- `materialNeeds`' selling is unchanged. It still keeps what the stock means to spend, so nothing is sold to be bought back.
- `goldOnMaterials` is recorded.

**Trial B, if trial A starves gear.** Trial A keeps today's order, buildings before gear, and buying makes buildings eat more gold. If the long run's `goldOnGear` falls or the kit at level 10 does not rise, trial B reorders:
- (5) raises the post only up to `TIER_TWO_LEVEL` with buying;
- the other buildings in (5) raise as today from the stock alone;
- after (7), a new step (7b) raises the remaining buildings with buying, from the gold left.

**Trial C, a buy errand.**
- `buyErrand(game, party)`: the vanguard goes home when the post sells a higher tier of every member's main-hand family than the one worn, and `purchasable` gold pays for all of those (tier 2 grade 1 each). Raising the post to that tier counts in the price.
- It sits beside `hallErrand` and `forgeErrand` in `decide`, under the same "no held site threatened" gate as `hallErrand`.
- Step 05 of stage 12 measured a buy errand as the diagnostic that took the kit at 10 from 1.16 to 1.54 with the post at 4. It adds walking days, and the days sit at 295 against a ceiling of 297.
- **Kept only if** it lifts the long run's kit at level 10 by at least 0.2 and the early days stay in band after the healing change (Q7).

**The exchange policy.**
- At a home visit, in (8) before fusing: for each empty socket the pouch cannot fill, members in order and `WORN_SLOTS` order, the wanted kind is the first of `RUNE_ORDER` for that slot class that `runeFits`.
- If two runes of one rank of kinds no `RUNE_ORDER` list holds (Rime, Venom, Acid, Wind, Mind, Dawn) are held, the highest rank first, they are exchanged for that kind and rank while the gold pays.
- Then fusing, buying Lessers and embedding run as now.
- `runesExchanged` is recorded.
- Exchanging only for a need is the player's reading: runes are traded when a socket wants one.

**Record.** New fields are `goldOnMaterials` and `runesExchanged`. Each gets a summary line ("Materials bought: N gold a campaign; runes exchanged: M"). There is also a report-only `goldAtEnd`: the stock's gold when the campaign ends, for the "gold piles up" reading. These are added in the baseline step with no play change, so the baseline shows them at 0 and the stock as it was.

### 5.7 Versions, assets and docs

- **`SAVE_VERSION`: unchanged (36).** Nothing changes the shape of `GameState`, `Character`, `WorldState` or `BattleSnapshot`:
  - materials go into the existing `stock`;
  - runes into the existing pouch;
  - rumours write the existing `sighted` and `seen`;
  - healing reads, never stores.

  Raise it only if the plan adds state, for example a rumour count for rising prices, which this design does not.
- **`LOG_SCHEMA_VERSION`: unchanged (27).** No battle event changes. The campaign record's new fields are the simulator's, not the event log's.
- **Assets.** There are no new sprites. A purchase, an exchange and a rumour reuse the trading post's existing buy cue (`yomi-sound` is not needed unless the planner wants a distinct rumour cue; if so, it is one sound through the skill).
- **Docs.** The edits, by document:
  - **The manual**, by section:
    - §3, "Camping and other actions": a tenth a day.
    - §9, "The trading post": materials, tier 2 from 3, the exchange and rumours.
    - §9, "Runes": Mind drops only with a caster, and the exchange.
    - §9, "The infirmary": a fifth.
    - §3, "Fog of war": rumours.
    - Screenshots of the trading post's Goods and Runes filters are retaken (`yomi-manual`).
  - **`docs/reference/game.md`**: Trading post, Infirmary, Loot, Fog of war, and Scaling's history line for stage 13.
  - **`docs/reference/simulator.md`**: the home visit's order, the new fields and the errand, if it is kept.
  - **`.claude/skills/yomi-balance/levers.md` and `bands.md`**: the new levers and the "Now" column.
  - **`src/game/CLAUDE.md`**: the infirmary and trading post module lines, if their one-liners change.
  - **`scripts/CLAUDE.md`**: the policy order line.
  - **`docs/designs/long-campaign/index.md`**: the stage row.

## 6. Balance and measurement

**What moves.**
- No single-battle cell can move. Nothing here touches a battle: `sells` is not read by `--player-kit expected`, loot is not rolled in cells, and healing is outside battle. GR3, BC3 to BC5, SN5, SP5, SG7, SG10, F1 to F3 and the ring cells stay as they are. The `standard` run's cells are re-run once at the end to show it.
- Every campaign measure can move, because the early simulator now raises the post, the workshop and the hall with gold:
  - tier 2 from about level 5;
  - Market income, contacts and routes once post 4 is reached;
  - hall 4 and a second party in `company`;
  - exchanged runes in sockets;
  - shorter camps.
- **A known risk** (`levers.md`, Trade): `contactErrand` turns on at post 4, and ungated it once moved the early game by 65 of 500 on its own. Reaching post 4 with bought silver brings it back.

**The bands are the user's and do not move in this design.** Q8 asks the user to confirm holding them. The targets:

| Measure | Band | Stage 12 | Stage 13 target |
| --- | --- | --- | --- |
| `one` | 215–250 | 220 | in band |
| `company` | 220–260 | 220 (floor) | in band; a rise is welcome |
| `rl10` | 370–420 | 360 (accepted) | at least 360; in band if the gear lifts it |
| Days a campaign (`one`) | 243–297 | 295 | in band |
| Heroes dead | ≤ 2.0 | 1.2 | in band |
| Cells | as `bands.md` | — | unchanged (by construction) |
| Waiting check | campaign > waiting | 1.8 vs 0.9 | holds |

**The stage's own targets** are report-only, on `long` (100, seed 1) unless marked. They are what the play notes asked for:

| Reading | Stage 12 | Target |
| --- | --- | --- |
| Trading post level at the end | 2.2 | ≥ 3 |
| Workshop level at the end | 1.5 | ≥ 2 |
| Main-hand tier at level 10 (`Kit at 10`) | 1.0–1.1 | ≥ 2.0, within a tier of the expected kit (stage 12's C5) |
| Tier 2 bought a campaign | 1.2 | up |
| `goldAtEnd` | (new) | down from the baseline |
| Runes worn at level 10 | 0.0–0.8 | up |
| `campDays` a campaign | (baseline) | down |
| Mind runes found while no caster | (baseline) | 0 |
| The long Source, 100 and then 500 | 2 of 100; 6 of 500 | report; not a target |

The early `rl10`, which holds outer sites, also reports the kit at 10.

**The order of measuring** (one run at a time, the `yomi-measure` agent):
1. Baseline at the stage's start: `one`, `company`, `rl10`, `long`, `long-one`, the 50-campaign check, and `--waiting` on `long`.
2. After each change set:
   - (a) materials with trial A;
   - (b) with tier 2 at 3;
   - (c) runes;
   - (d) rest;
   - each with `one`, `company`, `rl10` and `long`.
3. Trials B and C where 2 calls for them.
4. The retune.
5. The final `standard` run, `long` 500 from seeds 1 and 2, and the waiting check.

**Offsets, if a band is pushed out** (stage 12's levers first, each one change, recorded with its effect):

| Pushed | Offset, in order |
| --- | --- |
| `one` or `company` above 250 or 260 | The Blight Horror's hit points (about 7 wins of 500 a point in `one`/`company`, none in `rl10`; above 69 it leaves the yardstick, so past 69 is a question for the user). Then `MATERIAL_PRICE` up (4 or 5). Then `TIER_TWO_LEVEL` back to 4. Then `REST_SHARE` up (12 or 15). |
| `rl10` above 420 (unlikely) | Ring 7 and 9 counts (`ENCOUNTER_COUNTS`), then `MATERIAL_PRICE`. |
| `company` below its 220 floor | Trial B's order (gear before the other buildings), then the hall's purchases left out of trial A. |
| Days above 297 | Drop trial C. Then `REST_SHARE` down (8). `SPAWN_DIVISOR` only with the orchestrator's go-ahead. |
| Days below 243 | `REST_SHARE` up. |
| A move from post 4's contact errand | Keep `contactErrand` gated as now. If the walks alone push a band out, raise it with the user, who decided in stage 7 that contacts begin at post 4. |

`FOE_HP_PER_LEVEL` (1.15) is the finer last lever, as `levers.md` says.

**Guards.** The refactor guard (`scripts/simulate.test.ts`) and the 50-campaign hash move from change set (a) on. They are re-recorded once, in the retune step, with the reason, as stage 12 did. Until then each step reports the moved hash rather than recording it. The policy snapshot (`src/engine/policies.test.ts`) is battle AI and should not move. The rumour step alone must leave the 50-campaign hash identical: it is vision only.

## 7. Verification

**Test layers** (`e2e/CLAUDE.md`, "What belongs here"):

| Rule | Layer |
| --- | --- |
| R1, R2, R3, R5, R7 (refusals, prices, sighting, ties) | domain (`tradingPost.test.ts`, `encampment.test.ts`, `vision.test.ts` or `rumours.test.ts`) |
| R4 (identical draws with a caster; no Mind without; reserves count) | domain (`loot.test.ts`) |
| R6 (`restHealing` and `partyDay` by maximum and infirmary level) | domain (`infirmary.test.ts`, `camp.test.ts`, `company.test.ts`) |
| R8 (`purchasable`, `buyAndRaise`, the exchange policy, the record fields; the errand if kept) | domain (`scripts/simulate.test.ts`) |
| The Goods filter from level 1, the rumour row, the exchange's confirm enabled only when the refusal is null | scene smoke (`TradingPostScene.test.ts`, `goodsView.test.ts`) |
| Buying stone and raising the post in the running game; a rumour putting a nest on the map | e2e (`e2e/encampment.test.ts`, one scenario each), since only the running game shows the map and the encampment redraw together |

`npm test` passes. `npm run test:browser` is run after the scene changes.

**Simulator:** §6.

**Play script** (dev build, `?seed=42`, the debug console; the stage is done when it has been walked and noted):
1. **The wall.** On a new game, at the encampment on day 1, run `stock gold 300`:
   - Open the trading post. See the Goods filter with Stone at 3 gold a unit, and no partners' goods yet.
   - Try to raise the workshop to 2. See the refusal name stone and the post's price.
   - Buy 15 stone and raise the workshop. Buy 15 more and raise the post to 2.
   - Buy 15 copper and raise the post to 3. See tier 2 longswords on sale.
2. **Runes.**
   - Run `hp 0 Delwyn` (or the mage's name) to stage the mage's death and leave the company with no caster.
   - Win three nests at threat 4 or more with `fight`. Their runes are rolled through the battle screen; the debug `fight` rolls none, so use real nests.
   - See no Mind rune among them.
   - With two Mind runes in the pouch (`give` if the console allows runes, else carried over from before the death), exchange them at the post for an Ember of the same rank. See the 5-a-rank fee.
3. **Healing.**
   - With no caster and no infirmary, set the fighter to 10 hit points (`hp 10 Aldric`) at level 10 (`level 10 all auto`).
   - Camp until healed in the field. See about 9 a day, about 9 days, and the Camp line's words.
   - Raise the infirmary to 3 (`facility infirmary 3` if offered, else `stock` and the encampment). Repeat and see about 18 a day.
4. **Rumours.**
   - On a new game, buy a rumour at the post. See the message name a nest, its threat and its direction, and the nest appear on the map in the fog.
   - Buy rumours until refused. See the refusal, and that the Source never appeared.
5. **A stretch of play.**
   - From a new game, with no debug commands, play to the threat 5 ring as step 09 did, buying materials, tier 2 and rumours as a careful player would.
   - Note:
     - the day the post reached 3;
     - the main hand's tier at levels 5 and 7;
     - the gold in the stock at each home visit;
     - camp lengths;
     - days a ring.

     Set these against step 09's pacing table (ring 5 first fought on day 547; post 1 all game).

**Done when** the tests pass, §6's bands hold (or the user decides, Q8), the stage targets are reported, the docs are current, and the play script is walked and noted in the stage's implementation notes.

## 8. Open questions and assumptions

**Questions for the user** (each has a recommended default, which the design is written to):

- **Q1. One stage or two?** The five candidates as one stage would run in seven steps:
  1. baseline, with the record fields;
  2. materials and tier 2, with trials A to C;
  3. runes;
  4. rest;
  5. rumours;
  6. retune and guards;
  7. docs, screenshots and the play script.

  Rumours move no figure and rest is one rule, so the shared retune is the stage's only long part. The split would be stage 13 for candidates 1 to 3 (the economy, which moves balance most) and stage 14 for candidates 7 and 8. **Recommended: one stage.** Each change set is measured on its own in step 2 to 4, so the effects stay attributable.
- **Q2. Candidate 1's lever.** The choices are buying the home materials at the post, a second stone (and copper and silver) site near home, or upgrade costs in iron or timber. **Recommended: buying** (5.1). It covers every wall material with one rule, doubles as the gold sink, and leaves the map and its spawns alone.
- **Q3. Candidate 2: cheaper tier 2 as well as buying?** `TIER_TWO_LEVEL` would move 4 → 3. **Recommended: yes.** Buying alone puts tier 2 at 390 gold of buildings, and the long run's gear gap at level 10 is the documented shortfall. If the early figures rise too far, it is the second offset to undo (§6).
- **Q4. Candidate 3: matched drops, the exchange, or both?** **Recommended: both.** Matched drops alone leave runes already held dead when a caster dies. The exchange at two for one, 5 gold a rank, for the post's six kinds is small.
- **Q5. Candidate 7: rest scaled to maximum (a tenth; field dressings a fifth) or a field-dressing ration?** **Recommended: the share.** It is one rule with no item and no policy, and the 54-day camp becomes about 10 days.
- **Q6. Candidate 8: rumours only, or also a watchtower change** (a sight preview, towers on tainted land, or a Survey day action)? **Recommended: rumours only.** Towers were affordable in play and never tried, and changing them moves the blight.
- **Q7. The simulator's buy errand (trial C).** **Recommended: measure it; keep it only if it lifts `Kit at 10` by at least 0.2 and the days stay in band.** A player does walk home to buy, but stage 12 found walking the main cost of time.
- **Q8. Hold the bands with foe-side offsets, or let the early figures rise?** This stage makes the game easier on purpose: gear sooner, shorter camps. Holding the bands means the offsets in §6 give some of that back to the foes in the simulated early game, while the player keeps the time saved and the choices. **Recommended: hold the bands**, which are the user's measure of difficulty. If the only offset left for `one` or `company` is the Horror above 69 hit points, outside its yardstick, the plan stops and asks. No band needs to move by design.

**Assumptions** (non-blocking, recorded):
- **A1.** The eight home materials, all at one price, are the right list. Crystal is included although its site is in ring 5, because the workshop's level 3 and the post's level 6 ask for it.
- **A2.** `MATERIAL_PRICE` 3 matches `GOOD_PRICE`, so the Market Hall's mithril and the post's stone cost the same per unit. The contact and level 5 gate keep far goods earned.
- **A3.** "A caster" is a hero who knows a spell (`knownSpells`), anywhere in the company.
- **A4.** The rumour's target is the nearest to the encampment, not to a party, because it is bought at the encampment.
- **A5.** The waiting twin is unchanged: it buys nothing. A real player waiting at home could now turn gold into post 4 and Market income. That income (2 gold a yield day) is small against 390 gold, so the waiting check's meaning holds.
- **A6.** The simulator's rumour gap (it never spends the 10 gold a rumour costs) is accepted as a known difference, like vision itself.
- **A7.** Stage 12's accepted `rl10` 360 stays the floor that this stage must not fall below.

**Risks:**
- **Post 4 reached in the early campaign.** It turns on contacts, routes and Market income, which `levers.md` records as having once moved the early figure by about 65.
- **Days at 295 against 297.** The errand adds days and rest removes them; measure each.
- **Buildings starving gear** (trial B).
- **Changes that stack.** The economy changes can push `one` above 250, past the Horror's yardstick room of about 3 hit points (66 → 69, about 21 wins of 500).

## Implementation notes

Built as ten steps (`docs/implementation-plans/long-campaign-stage-13/`; every figure below is in its `log.md`, seed 1, 500 campaigns unless marked, one simulation at a time; the decisions and the user's answers are in `docs/features/long-campaign-stage-13.md`). The rules are in `docs/reference/game.md` ("Trading post", "Infirmary", "Loot", "Fog of war", "Scaling", History), `docs/reference/simulator.md` ("Campaigns") and the player's manual.

**What was built.** The trading post sells the eight home materials (`POST_MATERIALS`) at `MATERIAL_PRICE` 3 from level 1, sells tier 2 from level 3 (`TIER_TWO_LEVEL`, 4 before), exchanges two held runes of a rank for one shop rune (`EXCHANGE_GOLD_PER_RANK` 5 a rank) and tells a rumour (`RUMOUR_GOLD` 10) of the nearest unsighted nest, never the Source; the Goods filter leads with the materials and offers "Buy what is short". Rune loot leaves out Mind while no hero of the company knows a spell, rolled after `rewardVictory` buries the fallen. A day's rest heals a tenth of maximum hit points (`REST_SHARE` 10, at least 1), field dressings a fifth (`DRESSING_SHARE` 5). The simulator buys a building's missing materials (`purchasable`, `buyAndRaise`), exchanges unused runes for a socket's need, and its record has four new fields and two printed lines. `SAVE_VERSION` and `LOG_SCHEMA_VERSION` did not change.

**Trials.** Trial A (buildings buy the post's materials) `one` 220 to 237, `company` 220 to 231, `rl10` 360 to 368; `TIER_TWO_LEVEL` 3 moved no early campaign; trial B (the post to tier 2 first, the other buildings' buying after the gear) 238, 233, 370 and `long`'s `Kit at 10` mean 1.07 to 1.23, kept; **trial C, the buy errand, was measured and reverted** (the mean stayed 1.23, under the keep rule's 0.2). Step 05 moved no early figure. Step 06's rest left the early scores below their floors (`one` 214, `company` 216, `rl10` 357): the party camps until healed, so only the days changed (296 to 263), and a shorter campaign spawns fewer nests and fights fewer battles. Step 07: leaving the hall's purchases out of trial A (trial 1) gave 235, 237 but `rl10` 339; `REST_SHARE` 12 (trial 2, the user's decision) lowered all three; the Blight Horror 66 to 64 hit points (trial 3, the user's decision) gave `one` 224, `company` 227, `rl10` 357. The refactor guard and the 50-campaign reference were re-recorded once (`55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e`, 20 of 50, 257 days; stage 12's `ce0eb94e…`: 23 of 50, 285 days).

**The early guard.** `one` 224 (215 to 250), `company` 227 (220 to 260), days 263 (243 to 297), 1.1 heroes dead, GR3 500, BC3 455, BC4 454, SN5 451, SP5 475, SG7 0, all in band. Out of band and **accepted by the user:** `rl10` 357 (370 to 420; the Horror at 64), BC5 494 (420 to 490; unchanged since stage 12) and SG10 0 (above 2; stage 12). No band moved. The waiting check holds (1.9 a day campaigning, 0.9 waiting).

**C6, the long campaign (`long`, 100) against the design's targets.** Post level 3.2 (target at least 3: met); workshop level 1.6 (at least 2: **missed**); `Kit at 10` main-hand tier mean 1.20 (1.1, 1.4, 1.1; at least 2.0: **missed**); runes worn at 10 0.2, 0.5, 0.2 (from 0.0: met), tier-2 bought 6.8 (from 2.0), gold at the end 145 (from 220), camp days 16.9 (from 50.5), Mind runes found with no caster 0.0, materials bought 66 gold, runes exchanged 1.3. The Source: 0 of 100 in 807 days (from 2, 710); 1 of 500 (seed 1) and 3 of 500 (seed 2), against stage 12's 6 and 5; 5 and 6 of those reached it at level 18 or more. No target is claimed met beyond the table. **The user recorded the gear tier, the workshop and the long Source as follow-ups for a later stage** and finished stage 13 as built.

**The play script** (step 09, the dev build in headless Chromium, `?seed=42`; every note marked observed or inferred in the log): the wall, runes, healing and rumours each ran as the rules say (the Goods list at post 1 leads with the materials and the rumour; refusals name what the post sells; tier 2 appears at post 3; no Mind rune with no caster; a day heals 9 of 89 and dressings 18; 35 rumours in order of distance, then "Travellers know of no nest you have not found.", the Source never named). A careful player's stretch of play reached ring 5 on **day 237** (stage 12 step 09: day 547), the post at 2 on day 113 and 3 on day 295, with 8 rumours (80 gold) and 117 gold of materials bought; rings 1 to 4 took until day 205 to 225, where stage 12 spent about 100 days a ring sweeping the fog. The mage's and fighters' main hands stayed enchanted lair finds, so tier 2 weapons went unbought; the workshop and infirmary were never built. Defects: D1, rumour names that began with "The" read "a The Grey Ruin", fixed after the run (`8c70b77`: "the Grey Ruin"); the rune exchange named rank II runes "Mind II" while the Sell tab says "Mind Rune", fixed (`968ed86`, through `runeName`). Outside the stage (pre-existing): the shrine's unbuilt line reads "oakvale" in lower case, and the map header lists spent materials at 0.

**Simulator.** Four record fields (`goldOnMaterials`, `runesExchanged`, `goldAtEnd`, `mindRunesUncast`) and two printed lines; no flag.

**Candidates for a new design** (nothing was built): the gear tier and the workshop (`Kit at 10` 1.20, workshop 1.6: forging and the workshop do not reach the roster in time) and the long campaign (the Source 0 of 100); rumour directions in eight words or "far to the north-east", so nests either side of the east line are told apart; a use for Mind runes without a workshop, or the exchange saying a rune needs the workshop to be set.
