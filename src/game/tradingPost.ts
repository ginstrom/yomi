import type { FamilyId, Tier } from '../inventory/catalog.ts'
import { GRADES, type Grade } from '../inventory/grades.ts'
import { BASE_ITEMS, baseItem, craftedItem, itemById, unruned, type EquipmentSlot, type Item } from '../inventory/inventory.ts'
import { addToPouch, parseRuneKey, pouchCount, runeKey, runeName, takeFromPouch, type Rank, type RuneId, type RuneKey } from '../inventory/runes.ts'
import { MATERIAL_PRICE, POST_MATERIALS, atEncampment, canAfford, describeCost, spend } from './buildings.ts'
import { forgedValue } from './crafting.ts'
import type { Expedition } from './expedition.ts'
import { partyById, type GameState } from './gameState.ts'
import { STALE, allPlaces, itemAt, placeKey, removeAt, type ItemPlace } from './itemPlace.ts'
import { materialName, type Material, type Stock } from './territory.ts'
import { isContacted, isSilent, partners } from './trade.ts'
import { encampmentName, type WorldState } from './worldMap.ts'

/**
 * The trading post at the encampment (docs/designs/expeditions-and-encampment.md
 * §4.2): it sells plain items, up to the grade its level allows, into the
 * baggage, and buys whatever the party carries (the screen's sale can include
 * what it wears, `sellItems`), and the stock's materials at a poor rate, and
 * sells the home materials (`POST_MATERIALS`) back at `MATERIAL_PRICE` gold a
 * unit from level 1. From level 4 it is a market, and brings
 * gold every yield day (`MARKET_INCOME`, territory.ts). It also sells runes into the pouch (rank 1
 * from level 2, rank 2 from level 4, six kinds) and buys any from it. It
 * exchanges two runes of a rank for one shop rune of it (`exchangeRunes`). From level 5 (the Market Hall) it
 * also sells each contacted, not silent partner's good at `GOOD_PRICE` gold a unit
 * into the stock. It never sells a runed item, nor anything of tier 3 and up, which the
 * workshop forges (long-campaign stage 10). Built from the
 * start; each action returns why it was refused, or null when done.
 */

/** What raising the post to each level costs, from level 1 (built). Levels 1 to 3 sell tier 1 at grades up to the level; level 2 adds tier 2 at every grade (`TIER_TWO_LEVEL`; 3 in stages 13 and 14, 4 before), and levels 4 to 6 sell the gear 3 does. Runes: rank 1 from level 2, rank 2 from level 4. Level 5 and up also sell partners' goods (`goodsForSale`). Levels 4 to 6 also bring gold (`MARKET_INCOME`, territory.ts). */
export const TRADING_POST_COSTS: readonly Stock[] = [
  {},
  { gold: 40, stone: 15 },
  { gold: 80, copper: 15 },
  { gold: 120, silver: 20 },
  { gold: 160, silver: 30, stone: 20 },
  { gold: 220, silver: 40, crystal: 10 },
]
export const MAX_TRADING_POST_LEVEL = TRADING_POST_COSTS.length

/** What the post is called at a level: a Trading Post to level 3, then the Market, the Market Hall and the Trading House. */
export function tradingPostName(level: number): string {
  return level >= 6 ? 'Trading House' : level === 5 ? 'Market Hall' : level === 4 ? 'Market' : 'Trading Post'
}

/** The level from which the post sells tier 2. */
export const TIER_TWO_LEVEL = 2

/** What a plain item of each family costs at tier 1 and grade 1. */
export const PRICES: Readonly<Record<FamilyId, number>> = {
  dagger: 6,
  shortsword: 8,
  rapier: 10,
  longsword: 12,
  mace: 12,
  spear: 12,
  battle_axe: 14,
  war_hammer: 18,
  greatsword: 20,
  halberd: 22,
  bow: 12,
  longbow: 16,
  crossbow: 18,
  wand: 30,
  staff: 16,
  buckler: 6,
  shield: 10,
  tower_shield: 18,
  robe: 10,
  leather: 14,
  breastplate: 20,
  plate: 30,
  cap: 4,
  helm: 6,
  gloves: 4,
  gauntlets: 6,
  boots: 4,
  greaves: 6,
}

/** The tiers the post sells; tier 3 and up are forged at the workshop. */
export type ShopTier = Extract<Tier, 1 | 2>

/** What a tier multiplies a plain price by; every price is even, so tier 2's is whole. */
export const TIER_PRICE: Record<ShopTier, number> = { 1: 1, 2: 2.5 }

const isShopTier = (tier: Tier): tier is ShopTier => tier <= 2

/** What a grade multiplies a plain price by. */
export const GRADE_PRICE: Record<Grade, number> = { 1: 1, 2: 3, 3: 8 }

/** What each enchanted item is worth; never bought, it sells for half. */
export const VALUES: Readonly<Record<string, number>> = {
  storm_wand: 50,
  emberblade: 60,
  hawk_bow: 60,
  ring_protection: 40,
  ring_fortune: 40,
  amulet_focus: 40,
  sage_circlet: 40,
  shadow_cloak: 50,
}

/** How many of a material the post takes for a gold piece. */
export const MATERIALS_PER_GOLD = 2

const notHere = (world: WorldState): string => `The trading post is at ${encampmentName(world)}.`

export function tradingPostCost(world: WorldState): Stock | null {
  return world.tradingPost < MAX_TRADING_POST_LEVEL ? TRADING_POST_COSTS[world.tradingPost] : null
}

/** Raises the trading post a level, at once; returns why it cannot, or null when done. */
export function raiseTradingPost(game: GameState, party: Expedition): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  const cost = tradingPostCost(world)
  if (!cost) return 'The trading post is as great as it gets.'
  if (!canAfford(world.stock, cost)) return `The next level costs ${describeCost(cost)}, more than the stock holds.`
  spend(world.stock, cost)
  world.tradingPost += 1
  return null
}

/** What the post asks for a plain item at its tier and grade, modifier aside; null for an enchanted one or one of tier 3 and up, which it never sells. */
export function buyPrice(item: Item): number | null {
  const base = baseItem(item)
  const tier = base?.tier ?? 1
  if (!base?.family || !isShopTier(tier)) return null
  return PRICES[base.family] * TIER_PRICE[tier] * GRADE_PRICE[item.grade ?? 1]
}

/**
 * What the post pays for an item: half its base-and-grade price, or half an
 * enchanted item's value, plus half of each embedded rune's price, rounded
 * down. A modifier adds nothing. A tier-3+ item, which the post never sells,
 * is worth its `forgedValue` (crafting.ts, called here only, never at load:
 * the import cycle).
 */
export function salePrice(item: Item): number {
  const bare = unruned(item)
  const runes = (item.runes ?? []).reduce((sum, key) => sum + runePrice(key), 0)
  return Math.floor(((buyPrice(bare) ?? VALUES[bare.id] ?? forgedValue(bare)) + runes) / 2)
}

/** Whether the post at its level sells `item`: tier 1 at grades up to min(level, 3); tier 2 at every grade from `TIER_TWO_LEVEL`; never tier 3 and up. */
export function sells(world: WorldState, item: Item): boolean {
  const base = baseItem(item)
  if (!base || item.mod || item.runes?.length || !isShopTier(base.tier ?? 1)) return false
  if (base.tier === 2) return world.tradingPost >= TIER_TWO_LEVEL
  return (item.grade ?? 1) <= Math.min(world.tradingPost, 3)
}

/** The lowest level whose post sells the plain item `item`. */
function sellingLevel(item: Item): number {
  return item.tier === 2 ? TIER_TWO_LEVEL : (item.grade ?? 1)
}

export interface WaresFilter {
  slot?: EquipmentSlot
  family?: FamilyId
}

/** What the post sells, narrowed by `filter`: by tier, then grade, then `FAMILIES` order. */
export function wares(world: WorldState, filter: WaresFilter = {}): Item[] {
  const listed: Item[] = []
  for (const tier of [1, 2]) {
    for (const grade of GRADES) {
      for (const base of BASE_ITEMS) {
        if (base.tier !== tier) continue
        if (filter.slot && base.slot !== filter.slot) continue
        if (filter.family && base.family !== filter.family) continue
        const item = craftedItem(base, grade)
        if (sells(world, item)) listed.push(item)
      }
    }
  }
  return listed
}

/** Why `itemId` cannot be bought now, or null when it can. `into` is a member's index, whose pack takes the item; left out, the baggage does. */
export function buyRefusal(game: GameState, party: Expedition, itemId: string, into?: number): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  const item = itemById(itemId)
  if (item && (item.tier ?? 1) >= 3) return 'The trading post does not sell that; the workshop forges it.'
  const price = item && !item.mod && !item.runes?.length ? buyPrice(item) : null
  if (!item || price === null) return 'The trading post does not sell that.'
  if (!sells(world, item)) return `A level ${sellingLevel(item)} trading post sells that.`
  if (into !== undefined) {
    const member = party.members[into]
    if (!member) return 'That hero is not in the party.'
    if (member.backpack.indexOf(null) === -1) return `${member.name}'s pack is full.`
  }
  if ((world.stock.gold ?? 0) < price) return `It costs ${price} gold, more than the stock holds.`
  return null
}

/** Buys `itemId` for gold into member `into`'s first empty pack space, or the baggage when `into` is left out. */
export function buy(game: GameState, party: Expedition, itemId: string, into?: number): string | null {
  const refusal = buyRefusal(game, party, itemId, into)
  if (refusal) return refusal
  const item = itemById(itemId)!
  spend(game.world.stock, { gold: buyPrice(item)! })
  if (into === undefined) party.baggage.push(item)
  else {
    const { backpack } = party.members[into]
    backpack[backpack.indexOf(null)] = item
  }
  return null
}

/** What the post would buy; with `worn`, what the members wear too (member by member, worn then carried, then the baggage, as `allPlaces` orders). */
export function sellables(game: GameState, party: Expedition, worn = false): Array<{ place: ItemPlace; item: Item; price: number }> {
  return allPlaces(game, party, worn).map(({ place, item }) => ({ place, item, price: salePrice(item) }))
}

/** Sells the item at `place` for gold. A worn item is refused: take it off first (the screen sells worn gear through `sellItems`). */
export function sell(game: GameState, place: ItemPlace): string | null {
  const { world } = game
  const party = partyById(game, place.party)
  if (!party) return STALE
  if (!atEncampment(world, party)) return notHere(world)
  if (place.from === 'worn') return 'Take it off before selling it.'
  const item = itemAt(game, place)
  if (!item) return STALE
  removeAt(game, place)
  world.stock.gold = (world.stock.gold ?? 0) + salePrice(item)
  return null
}

/** Why the items at `places` cannot be sold together now, or null: away, nothing picked, then a place of another party, a repeated place or a stale one. */
export function sellItemsRefusal(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null {
  if (!atEncampment(game.world, party)) return notHere(game.world)
  if (places.length === 0) return 'Pick something to sell.'
  const keys = new Set<string>()
  for (const place of places) {
    if (place.party !== party.id || keys.has(placeKey(place))) return STALE
    keys.add(placeKey(place))
  }
  return places.every((place) => itemAt(game, place)) ? null : STALE
}

/** Sells every item at `places` at once, worn ones included, for the sum of their `salePrice`s; all or nothing. */
export function sellItems(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null {
  const refusal = sellItemsRefusal(game, party, places)
  if (refusal) return refusal
  const gold = places.reduce((sum, place) => sum + salePrice(itemAt(game, place)!), 0)
  // Packs and worn slots keep their indices; the baggage goes last, highest index first, so those stay valid.
  const rank = { backpack: 0, worn: 1, baggage: 2 }
  const index = (place: ItemPlace) => (place.from === 'baggage' ? place.index : 0)
  const order = [...places].sort((a, b) => rank[a.from] - rank[b.from] || index(b) - index(a))
  for (const place of order) removeAt(game, place)
  game.world.stock.gold = (game.world.stock.gold ?? 0) + gold
  return null
}

/** Sells `amount` of a material from the stock, in pairs, a gold piece a pair. Gold is never sold. */
export function sellMaterial(game: GameState, party: Expedition, material: Material, amount: number): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  if (material === 'gold') return 'Gold is what the post pays in.'
  if (!Number.isInteger(amount) || amount < MATERIALS_PER_GOLD || amount % MATERIALS_PER_GOLD !== 0) {
    return `The post buys ${material} in lots of ${MATERIALS_PER_GOLD}.`
  }
  if ((world.stock[material] ?? 0) < amount) return `The stock holds only ${world.stock[material] ?? 0} ${material}.`
  spend(world.stock, { [material]: amount })
  world.stock.gold = (world.stock.gold ?? 0) + amount / MATERIALS_PER_GOLD
  return null
}

/** What a rune is worth by rank, any kind. */
export const RUNE_PRICES: Record<Rank, number> = { 1: 15, 2: 45, 3: 135, 4: 405 }

/** The kinds the post sells; the rest come only from loot and fusing. */
export const SHOP_RUNES: readonly RuneId[] = ['ember', 'rime', 'storm', 'stone', 'wind', 'life']

/** The post level that sells each rank. */
export const RUNE_RANK_LEVELS: Partial<Record<Rank, number>> = { 1: 2, 2: 4 }

export function runePrice(key: RuneKey): number {
  return RUNE_PRICES[parseRuneKey(key)!.rank]
}

/** What the post pays for a rune from the pouch: a third of its price, rounded down. */
export function runeSalePrice(key: RuneKey): number {
  return Math.floor(runePrice(key) / 3)
}

/** The runes the post sells at its level: the shop kinds at rank 1 from level 2, then rank 2 from level 4. */
export function runeWares(world: WorldState): RuneKey[] {
  const listed: RuneKey[] = []
  for (const rank of [1, 2] as const) {
    if (world.tradingPost < RUNE_RANK_LEVELS[rank]!) continue
    for (const id of SHOP_RUNES) listed.push(`${id}${rank}`)
  }
  return listed
}

/** Why `key` cannot be bought now, or null when it can. */
export function buyRuneRefusal(game: GameState, party: Expedition, key: RuneKey): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  const parsed = parseRuneKey(key)
  const level = parsed && SHOP_RUNES.includes(parsed.id) ? RUNE_RANK_LEVELS[parsed.rank] : undefined
  if (!parsed || level === undefined) return 'The trading post does not sell that.'
  if (world.tradingPost < level) return `A level ${level} trading post sells that.`
  const price = runePrice(key)
  if ((world.stock.gold ?? 0) < price) return `It costs ${price} gold, more than the stock holds.`
  return null
}

/** Buys one rune into the pouch for gold. */
export function buyRune(game: GameState, party: Expedition, key: RuneKey): string | null {
  const refusal = buyRuneRefusal(game, party, key)
  if (refusal) return refusal
  spend(game.world.stock, { gold: runePrice(key) })
  addToPouch(game.runes, key)
  return null
}

/** Sells one rune from the pouch. */
export function sellRune(game: GameState, party: Expedition, key: RuneKey): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  if (pouchCount(game.runes, key) < 1) return `The pouch holds no ${runeName(key)}.`
  takeFromPouch(game.runes, key)
  world.stock.gold = (world.stock.gold ?? 0) + runeSalePrice(key)
  return null
}

/** The trading post level (the Market Hall) from which partners' goods are sold. */
export const GOODS_LEVEL = 5
/** Gold a unit of a partner's good. A good the post also sells (`POST_MATERIALS`, such as timber or salt) costs `MATERIAL_PRICE` instead: one price per material (`unitPrice`). */
export const GOOD_PRICE = 3

export interface GoodOffer { partner: string; name: string; material: Material }

/** What the Market Hall sells: each contacted partner that is not silent, in `PARTNERS` order, its own good; nothing below `GOODS_LEVEL`. Trophies come only from kills (`TROPHIES`). */
export function goodsForSale(world: WorldState): GoodOffer[] {
  if (world.tradingPost < GOODS_LEVEL) return []
  const offers: GoodOffer[] = []
  for (const p of partners(world)) {
    if (!isContacted(world, p.id) || isSilent(world, p.id)) continue
    offers.push({ partner: p.id, name: p.name, material: p.good })
  }
  return offers
}

/** Gold a unit of `material` costs to buy now: `MATERIAL_PRICE` for a `POST_MATERIALS` one, else `GOOD_PRICE` for a good the Market Hall lists (`goodsForSale`), else null. */
export function unitPrice(world: WorldState, material: Material): number | null {
  if (POST_MATERIALS.includes(material)) return MATERIAL_PRICE
  if (goodsForSale(world).some((o) => o.material === material)) return GOOD_PRICE
  return null
}

/** Why `amount` of a partner's good cannot be bought now, or null when it can. */
export function buyGoodRefusal(game: GameState, party: Expedition, material: Material, amount: number): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  if (world.tradingPost < GOODS_LEVEL) return `A level ${GOODS_LEVEL} trading post sells partners' goods.`
  if (!goodsForSale(world).some((o) => o.material === material)) return `No partner sells ${materialName(material)} here.`
  if (!Number.isInteger(amount) || amount < 1) return 'Buy a whole number of at least 1.'
  const price = unitPrice(world, material)! * amount
  if ((world.stock.gold ?? 0) < price) return `It costs ${price} gold, more than the stock holds.`
  return null
}

/** Buys `amount` of a partner's good into the stock for `unitPrice` gold a unit. */
export function buyGood(game: GameState, party: Expedition, material: Material, amount: number): string | null {
  const refusal = buyGoodRefusal(game, party, material, amount)
  if (refusal) return refusal
  const { stock } = game.world
  spend(stock, { gold: unitPrice(game.world, material)! * amount })
  stock[material] = (stock[material] ?? 0) + amount
  return null
}

/** Why `amount` of a home material cannot be bought now, or null when it can. */
export function buyMaterialRefusal(game: GameState, party: Expedition, material: Material, amount: number): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  if (!POST_MATERIALS.includes(material)) return `The trading post does not sell ${materialName(material)}.`
  if (!Number.isInteger(amount) || amount < 1) return 'Buy a whole number of at least 1.'
  const price = unitPrice(world, material)! * amount
  if ((world.stock.gold ?? 0) < price) return `It costs ${price} gold, more than the stock holds.`
  return null
}

/** Buys `amount` of a home material into the stock for `unitPrice` gold a unit. No time passes. */
export function buyMaterial(game: GameState, party: Expedition, material: Material, amount: number): string | null {
  const refusal = buyMaterialRefusal(game, party, material, amount)
  if (refusal) return refusal
  const { stock } = game.world
  spend(stock, { gold: unitPrice(game.world, material)! * amount })
  stock[material] = (stock[material] ?? 0) + amount
  return null
}

/** Gold an exchange costs for each rank of the runes given. */
export const EXCHANGE_GOLD_PER_RANK = 5

/** Why two held runes of a rank cannot be exchanged for one rune `take` of it now, or null when they can. */
export function exchangeRuneRefusal(game: GameState, party: Expedition, give: readonly [RuneKey, RuneKey], take: RuneId): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return notHere(world)
  const [a, b] = [parseRuneKey(give[0]), parseRuneKey(give[1])]
  if (a && b && a.rank !== b.rank) return 'Exchange two runes of the same rank.'
  for (const key of give) {
    const held = pouchCount(game.runes, key)
    const needed = give.filter((k) => k === key).length
    if (!parseRuneKey(key) || held < 1) return `The pouch holds no ${parseRuneKey(key) ? runeName(key) : key}.`
    if (held < needed) return `The pouch holds only one ${runeName(key)}.`
  }
  if (!SHOP_RUNES.includes(take)) return 'The trading post trades for Ember, Rime, Storm, Stone, Wind or Life.'
  // The loop above refused any key that does not parse, so `a` is a rune here.
  const price = EXCHANGE_GOLD_PER_RANK * a!.rank
  if ((world.stock.gold ?? 0) < price) return `It costs ${price} gold, more than the stock holds.`
  return null
}

/** Exchanges two held runes of a rank for one `take` of that rank, for `EXCHANGE_GOLD_PER_RANK` gold a rank. */
export function exchangeRunes(game: GameState, party: Expedition, give: readonly [RuneKey, RuneKey], take: RuneId): string | null {
  const refusal = exchangeRuneRefusal(game, party, give, take)
  if (refusal) return refusal
  const { rank } = parseRuneKey(give[0])!
  for (const key of give) takeFromPouch(game.runes, key)
  addToPouch(game.runes, runeKey(take, rank))
  spend(game.world.stock, { gold: EXCHANGE_GOLD_PER_RANK * rank })
  return null
}
