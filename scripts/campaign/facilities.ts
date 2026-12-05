// The home visit: the careful party's buildings, trade and gear upkeep.
import { IMPROVEMENT_COSTS, IMPROVEMENT_LODGE, LODGE_COSTS, MAX_LODGE_LEVEL, ROAD_LODGE_LEVEL, SHRINE_COSTS, TOWER_COST, lodgeCost, raiseLodge, raiseShrine, shrineCost } from '../../src/game/buildings.ts'
import { ROUTE_TIMBER, openRoute, openRouteRefusal, roadTo, routeLimit, routeOf } from '../../src/game/trade.ts'
import { FORGE_LEVEL, WORKSHOP_COSTS, craftTier, upgradeWorkshop, workshopCost } from '../../src/game/crafting.ts'
import { type Expedition } from '../../src/game/expedition.ts'
import { type GameState } from '../../src/game/gameState.ts'
import { GUILD_HALL_LEVELS, partyLimit } from '../../src/game/guildHall.ts'
import { INFIRMARY_COSTS, infirmaryCost, raiseInfirmary } from '../../src/game/infirmary.ts'
import { TIER_TWO_LEVEL, TRADING_POST_COSTS, buy, buyPrice, raiseTradingPost, salePrice, sell, sellMaterial, tradingPostCost, wares } from '../../src/game/tradingPost.ts'
import { type Material, type Stock } from '../../src/game/territory.ts'
import { type MonsterLocation, type WorldState } from '../../src/game/worldMap.ts'
import { baseItem, craftedItem, type Item } from '../../src/inventory/inventory.ts'
import { hallCap } from './hall.ts'
import { type Trade, buyAndRaise } from './buying.ts'
import { GEAR_SLOTS, wear, leadFoeResistance, tierUpGear, forgeGear, temperGear, craftGear } from './gear.ts'
import { runecraftGear } from './runes.ts'
import { nextTarget } from './targets.ts'

/**
 * What the stock should keep of each material for what the careful party
 * still means to buy: every level left of every building (the Builders' Lodge
 * up to `lodgeCap`), a watchtower, one of each improvement level the Lodge
 * allows now, a craft for each place in the party, and while a contacted
 * partner has no route, a route's timber for each free route slot.
 */
export function materialNeeds(game: GameState, parties = 1): Stock {
  const { world } = game
  const needs: Stock = {}
  const add = (cost: Stock) => {
    for (const [material, amount] of Object.entries(cost)) needs[material as Material] = (needs[material as Material] ?? 0) + (amount ?? 0)
  }
  GUILD_HALL_LEVELS.slice(world.guildHall, hallCap(parties)).forEach(({ cost }) => add(cost))
  SHRINE_COSTS.slice(world.shrine).forEach(add)
  TRADING_POST_COSTS.slice(world.tradingPost).forEach(add)
  WORKSHOP_COSTS.slice(world.workshop).forEach(add)
  INFIRMARY_COSTS.slice(world.infirmary).forEach(add)
  LODGE_COSTS.slice(world.lodge, lodgeCap(world)).forEach(add)
  add(TOWER_COST)
  IMPROVEMENT_COSTS.forEach((cost, i) => {
    if (world.lodge >= IMPROVEMENT_LODGE[i]) add(cost)
  })
  for (const material of ['iron', 'timber', 'copper', 'crystal'] as const) add({ [material]: 5 * partyLimit(world) })
  const free = Math.max(0, routeLimit(world) - world.routes.length)
  if (world.contacted.some((id) => !routeOf(world, id))) add({ timber: ROUTE_TIMBER * free })
  return needs
}

/**
 * The partners the careful party would open routes to at home now: the
 * contacted ones whose route `openRouteRefusal` allows, the shortest road
 * first, ties in contact order. Each is checked again as it is opened.
 */
export function routeChoices(game: GameState, party: Expedition): string[] {
  const { world } = game
  return world.contacted
    .filter((id) => openRouteRefusal(game, party, id) === null)
    .map((id) => ({ id, length: roadTo(world, id)!.length }))
    .sort((a, b) => a.length - b.length)
    .map(({ id }) => id)
}

/** The level the careful party raises the Builders' Lodge to: the level below roads, and `MAX_LODGE_LEVEL` once a route is open (stage 8 decision 12). */
export function lodgeCap(world: WorldState): number {
  return world.routes.length > 0 ? MAX_LODGE_LEVEL : ROAD_LODGE_LEVEL - 1
}

/** Stock the careful party never sells as surplus: the ores and woods of tiers 3 to 5, and the trophies, which forging, tempering and the workshop's levels spend. */
export const NEVER_SOLD: ReadonlySet<Material> = new Set<Material>([
  'mithril', 'adamant', 'starmetal', 'elderwood', 'wyrmwood', 'heartwood', 'wolfhide', 'wyvern_hide', 'basilisk_scale', 'drake_scale',
])

/**
 * At the encampment, after the guild hall. The home visit is one ordered list (stage 12 step 04, contract C4),
 * whichever party makes it (`carryOut`'s 'hall'); a party goes home for the hall errand (`hallErrand`) or, the
 * vanguard, the forge errand (`forgeErrand`). From stage 13 the buildings buy at the post the home materials the stock lacks (`buyAndRaise`,
 * `purchasable`): those of 1 and 8 (trial A), the post up to `TIER_TWO_LEVEL` in 5, and the rest in 7b (trial B):
 * 1. the hall raised to `hallCap(parties)` and the party's empty places filled (`visitGuildHall`);
 * 2. guards formed where the hall allows them (`formGuard`);
 * 3. the baggage sold (the loot of the long campaign, never worn, and the fallen's gear: all of it surplus), and the materials beyond
 *    `materialNeeds` (never those of `NEVER_SOLD`);
 * 4. from a workshop that forges (level 4), the forge before the other buildings: the workshop raised as far as the
 *    stock allows, then the families of each member's role forged at tiers 3 to 5 (`forgeGear`);
 * 5. the trading post raised to `TIER_TWO_LEVEL`, its materials bought where short; once the post sells tier 2, each
 *    member's tier up (`tierUpGear`: every main hand, then armour, then shields, the cheapest higher tier of the worn
 *    family); then the workshop, the post and the infirmary raised from the stock alone (stage 14 W1: the workshop
 *    first); routes opened to the contacted partners (`routeChoices`); the Builders' Lodge raised (to `lodgeCap`) from
 *    the stock alone;
 * 6. forging again (`forgeGear`): it runs at any workshop of level 4 or more, but finds work only when the
 *    workshop reached level 4 in 5 (else 4 has forged all the stock pays for);
 * 7. each member bought the best it can of its weapon, shield and armour of tiers 1 and 2 (of the worn family the post
 *    sells, the highest tier, then the dearest grade), the old one sold (its runes taken out first where the workshop
 *    can, else sold with it);
 * 7b. the workshop, the post, the infirmary and the Lodge raised as far as the gold left allows, their materials bought
 *    where short (stage 13 trial B: the gear first);
 * 8. what was replaced sold; the tier-3+ gear tempered (`temperGear`); runes exchanged for empty sockets, then fused,
 *    bought and embedded (`runecraftGear`); the best crafts made on the gear (`craftGear`); the shrine raised with what is left, its silver
 *    bought where short.
 * This function is 3 to 8. Below a level 4 workshop (the early campaign never reaches one) 4 and 6 do nothing, and
 * the order is the one stages 4 to 11 measured. `target` is the party's next target, read for the fighter's war hammer.
 */
export function visitFacilities(game: GameState, party: Expedition, parties = 1, target: () => MonsterLocation | null = () => nextTarget(game.world, party)): Trade {
  const { world } = game
  const trade: Trade = {
    goldOnGear: 0, goldFromSales: 0, crafted: 0, tierTwoBought: 0, runesBought: 0, runesFused: 0, runesEmbedded: 0, goldOnRunes: 0, goldOnForging: 0, goldOnMaterials: 0, runesExchanged: 0, events: [],
  }
  const gold = () => world.stock.gold ?? 0
  const sellAll = () => {
    while (party.baggage.length > 0) {
      trade.goldFromSales += salePrice(party.baggage[0])
      sell(game, { from: 'baggage', party: party.id, index: 0, itemId: party.baggage[0].id })
    }
  }
  sellAll()
  const needs = materialNeeds(game, parties)
  for (const [material, amount] of Object.entries(world.stock) as [Material, number][]) {
    const surplus = amount - (needs[material] ?? 0)
    const lots = surplus - (surplus % 2)
    if (material !== 'gold' && !NEVER_SOLD.has(material) && lots >= 2 && sellMaterial(game, party, material, lots) === null) trade.goldFromSales += lots / 2
  }
  // From a workshop that forges, the forge before the other buildings: the workshop raised as far as the stock allows, then tiers 3 to 5.
  const forge = () => {
    const forged = forgeGear(game, party, () => leadFoeResistance(party, target()))
    trade.goldOnForging += forged.gold
    trade.goldOnRunes += forged.runeGold
  }
  if (world.workshop >= FORGE_LEVEL[3]) {
    while (upgradeWorkshop(game, party) === null);
    forge()
  }
  // Stage 13 trial B: the post raised to tier 2 (`TIER_TWO_LEVEL`), its materials bought where short; the rest from the
  // stock alone here, and with buying in 7b, after the gear.
  while (world.tradingPost < TIER_TWO_LEVEL && buyAndRaise(game, party, tradingPostCost(world), () => raiseTradingPost(game, party), trade) === null);
  // Stage 14 G1: once the post sells tier 2, every member's tier up before any other building (below it, as before).
  if (world.tradingPost >= TIER_TWO_LEVEL) tierUpGear(game, party, trade)
  // Stage 14 W1: the workshop before the post.
  while (upgradeWorkshop(game, party) === null);
  while (raiseTradingPost(game, party) === null);
  while (raiseInfirmary(game, party) === null);
  // Routes to the contacted partners, the shortest road first; each opened changes the stock and the slots left.
  for (const id of routeChoices(game, party)) {
    if (openRouteRefusal(game, party, id) === null) trade.events.push(openRoute(game, party, id))
  }
  // Last of the buildings for the gold; to 2, and to 3 (its roads) once a route is open.
  while (game.world.lodge < lodgeCap(world) && raiseLodge(game, party) === null);
  // Tiers 3 to 5 before the post's tiers 1 and 2, by role (decision 12: from tier 3 only); here for a workshop that reached level 4 above.
  forge()
  for (const [member, hero] of party.members.entries()) {
    for (const slot of GEAR_SLOTS) {
      const worn = hero.equipment[slot]
      const base = worn && baseItem(worn)
      if (!worn || !base) continue
      if (!worn.family) continue
      // The post sells tiers 1 and 2 only: a forged item has no price there, and nothing it sells is better.
      const wornPrice = buyPrice(craftedItem(base, worn.grade ?? 1))
      if (wornPrice === null) continue
      // The highest tier of the family the post sells, at least the worn one's, then its dearest grade, costing more than
      // the worn one where the tier is the same (modifier aside); a tie goes to the later. Stage 12 step 06: before, the
      // dearest won, and tier 1 grade 3 (8 times the price) outpriced tier 2 at grades 1 and 2 (2.5 and 7.5).
      const wornTier = base.tier ?? 1
      let bought: Item | undefined
      for (const candidate of wares(world, { family: worn.family })) {
        const price = buyPrice(candidate)!
        const tier = candidate.tier ?? 1
        const better = tier > wornTier || (tier === wornTier && price > wornPrice)
        const beats = !bought || tier > (bought.tier ?? 1) || (tier === (bought.tier ?? 1) && price >= buyPrice(bought)!)
        if (better && price <= gold() && beats) bought = candidate
      }
      if (!bought || buy(game, party, bought.id) !== null) continue
      trade.goldOnGear += buyPrice(bought)!
      if (bought.tier === 2) trade.tierTwoBought += 1
      party.baggage.pop()
      // The old item's runes come back to the pouch where the workshop can take them out; any left are sold with it.
      trade.goldOnRunes += wear(game, party, member, slot, bought)
    }
  }
  // 7b (stage 13 trial B): what the gold leaves after the gear raises the buildings, their materials bought where short.
  while (buyAndRaise(game, party, workshopCost(world), () => upgradeWorkshop(game, party), trade) === null);
  while (buyAndRaise(game, party, tradingPostCost(world), () => raiseTradingPost(game, party), trade) === null);
  while (buyAndRaise(game, party, infirmaryCost(world), () => raiseInfirmary(game, party), trade) === null);
  while (game.world.lodge < lodgeCap(world) && buyAndRaise(game, party, lodgeCost(world), () => raiseLodge(game, party), trade) === null);
  // What was replaced is sold before the tempering, the runes and the crafts, which the gold may pay for.
  sellAll()
  trade.goldOnForging += temperGear(game, party)
  const runes = runecraftGear(game, party)
  trade.runesBought += runes.bought
  trade.runesFused += runes.fused
  trade.runesEmbedded += runes.embedded
  trade.runesExchanged += runes.exchanged
  trade.goldOnRunes += runes.gold
  // Without a workshop, crafting here would be the field's, a day each: that waits for the road.
  if (craftTier(world, party) !== 'field') trade.crafted += craftGear(game, party).crafted
  while (buyAndRaise(game, party, shrineCost(world), () => raiseShrine(world, party), trade) === null);
  return trade
}
