# The game outside battle

Loaded when working in `src/game/`: encounters and bandits, the company and its day loop, the world map, the blight, the encampment and its facilities, and saving. The full rules, with every constant, encounter, bandit role, facility level, price and save migration, are in `docs/reference/game.md`. The simulator is in `scripts/CLAUDE.md`; the balance figures are in `.claude/skills/yomi-balance/`.

## Contracts

- **The day loop is the only clock.** Every party has a standing `Order`, and time passes only through `company.ts` (`passDay`, `advance` until an `Interrupt`; `docs/reference/game.md`, "Orders and the day loop"). An order outlasts an interrupt. A one-day action is `orderAction` then a day (`act`); `travel`, `campUntilHealed` and the rest give an order and advance. Never pass time any other way.
- **Time-free parts and day-passing parts are separate.** Each module that does a thing in a day has a refusal (`craftRefusal`, `embedRefusal`, `canBuildTower`, …) and a time-free apply (`applyCraft`, `applyEmbed`, `raiseTower`, `raiseImprovement`, `rest`); `company.ts` calls only those. Anything at the encampment (the hall, the trading post, the workshop, the shrine, the Builders' Lodge) passes no time.
- **Actions return a refusal or null, and check before changing.** Every action returns why it was refused (a string) or null, and checks everything before it changes anything; a refused action leaves the game untouched. Its words are shown to the player.
- **The party is passed explicitly.** Functions take `(game, party)` (anything that passes a day) or `(world, party)` (read-only checks such as `monstersHere`, `routeTo`, `canCamp`, `restHealing`, `craftTier`). A reader resolves it with `partyById` or `selectedParty(game, id)`; a company-wide reader walks `game.parties`. The world's rules (`passTurn`, `isNotable`, blight, territory, vision) take the parties as `presences(game.parties)`, whose levels are their influence. Functions that list, buy or recruit take the acting party after `game`; the encampment acts for `homeParty(game, preferred?)`.
- **Import cycles are safe only while nothing calls across at load.** `blight.ts`, `territory.ts`, `worldMap.ts`, `trade.ts` and `buildings.ts` (for `ROAD_LODGE_LEVEL`) import one another, as do `company.ts`, `worldMap.ts`, `camp.ts`, `buildings.ts`, `crafting.ts`, `runecraft.ts` and `trade.ts`. `tradingPost.ts` calls `crafting.ts`'s `forgedValue` and, with `trade.ts` (which imports it), the trade readers, inside functions. Never call into one of them at module top level. `company.ts` imports `guildHall.ts`, which must never import it.
- **RNG streams.** The world RNG (its state saved in `WorldState`) draws spawns and nothing else; rune loot draws from `lootRng`, seeded from the battle's seed, so the battle's dice are untouched and a reloaded battle finds the same runes. Do not draw world or loot randomness from a battle's stream or `Math.random`. The auto-resolve estimate (`forecast.ts`) draws from neither (its own streams).
- **Vision is knowledge only.** `vision.ts` says what the player has seen (`seen`, `sighted`); the rules run on the true state and the simulator ignores it. Every change to the land ends with `updateSight`.
- **Hit points follow gear.** A worn item replaced or removed (`ItemPlace`, runecraft's `replaceAt`) ends with `clampHp` on the wearer.
- **Balance.** Anything that changes a battle's outcome, a foe or an encounter moves balance: `.claude/skills/yomi-balance/`.
- **Saves.** Changing the shape of `GameState`, `Character`, `WorldState` or `BattleSnapshot`: raise `SAVE_VERSION`. Write a migration only when a design asks for one; otherwise older saves read as unreadable, which is fine in development.
- **The game state lives in scene data**, never in a module global. A game with no `slot` (`newGame()`'s default) is never saved.

## The modules

- `encounters.ts`: battle setups by id (`ENCOUNTERS`), built for a party and a threat; foe kinds, bands and counts, `xpReward`, `TROPHIES`; the Source's two forms (`sourceGuardians`: threats 1 to 5 near home, `SOURCE_AT_20` above); a hero's unit is `heroId(i)`.
- `bandits.ts`: bandits, foes built by hero rules from a fixed draft per role, dressed by `banditGear(threat)` and levelled by `autoAdvance`.
- `party.ts`: the `Party`, the pre-rolls and the ready-made party, `rewardVictory` (experience, the fallen buried) and `autoHeal`.
- `expedition.ts`: the `Expedition` (a party of the company: members, baggage, position, confronting, order), party ids and names, and `PartyPresence`.
- `company.ts`: the day loop and orders, the hall's company actions (`formParty`, `renameParty`, `disband`, `moveHero`), and `exchange` and `wipeParty` in the field.
- `worldMap.ts`: `WorldState` and what changes it (`passTurn`, `travel`, `walkTo`, `followOrder`, `linger`, `clearLocation`), routing and `isNotable`.
- `camp.ts`: camping, a day's rest and camping until healed.
- `blight.ts`: each hex's level, the day's contest of influence, growth with time, spawning and cleansing; the `WorldEvent`s a turn returns.
- `territory.ts`: the stock's materials (`materialName`), resources and the encampment held and lost, warnings of a site under threat, yields to the stock, the market's gold among them (`MARKET_INCOME`).
- `trade.ts`: trade partners, contact and silence (`partnerDay`); trade routes, their roads, security and guards, raids and abandonment (`tradeDay`, run daily by `territory.ts`).
- `vision.ts`: fog of war.
- `buildings.ts`: the stock's arithmetic, the watchtower and shrine, a held resource's improvements (outpost, works, fort) and the Builders' Lodge that allows them (at 3, roads push).
- `encampment.ts`: the facilities as the encampment screen shows them, and `improveFacility`.
- `guildHall.ts`: the hall's level and what it allows (party size, parties, company size), recruiting and the reserves, `homeParties` and `homeParty`.
- `tradingPost.ts`: items, runes (and the two-for-one exchange), materials (the home ones bought at `MATERIAL_PRICE`) and partners' goods.
- `rumours.ts`: the post's rumour of the nearest unsighted nest; never import it from `vision.ts` or `worldMap.ts`.
- `crafting.ts`: modifiers on items, in the field or at the workshop; the workshop's levels, forging and tempering tiers 3 to 5.
- `runecraft.ts`: embedding, fusing, extracting runes; `runeSettingNote`.
- `infirmary.ts`: the infirmary, `restHealing`, `naturalHealing` (a tenth of maximum hit points).
- `itemPlace.ts`: where an item acted on lies, refused as stale when it is no longer there.
- `loot.ts`: rune loot (kinds the company can use, `usableRunes`) and trophies after a win (`takeRunes`, `takeTrophies`).
- `forecast.ts`: the auto-resolve estimate.
- `ground.ts`: the loose items on a battlefield, one pile per hex.
- `gameState.ts`: state that outlives a scene: the parties, the world, the rune pouch, the reserves, the story and the save slot.
- `save.ts`, `saveSlots.ts`: the save format and the three `localStorage` slots (through `src/storage.ts`).

## The rules

World map, blight and territory, scaling, encounters, bandits and saving each have a section in `docs/reference/game.md`; read it before changing one. Three easy to get wrong: the encampment's name is the player's (read through `encampmentName`, never assumed); a site lost razes its improvement; and the home country is stage 8's map moved by `EARLY_SHIFT`, so a test's fixed world hex is `earlyHex(col, row)` of stage 8's offset (threat comes from `THREAT_RINGS`). Scaling (`docs/reference/game.md`, "Scaling"; `--near-source`: `one` 224, `company` 227, `rl10` 357, accepted): ring 7's and 9's kinds join the `SPAWN_KINDS` that `spawn` draws from at threats 7 and 9, so early campaigns that spawn there meet them. The 50-campaign check never spawns at 7 and cannot catch this; run `one` and `rl10`.

## Adding content

Adding a facility, encounter, foe kind or one-day action: `.claude/skills/yomi-add-content/`.
