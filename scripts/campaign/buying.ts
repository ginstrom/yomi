// Buying what the stock lacks at the trading post and Market Hall, so a
// building can be raised; and the `Trade` tally of what a home visit spent.
import { atEncampment, POST_MATERIALS, shortfall } from '../../src/game/buildings.ts'
import { buyGood, buyMaterial, unitPrice } from '../../src/game/tradingPost.ts'
import type { Stock, Material } from '../../src/game/territory.ts'
import type { WorldEvent } from '../../src/game/blight.ts'
import type { Expedition } from '../../src/game/expedition.ts'
import type { GameState } from '../../src/game/gameState.ts'
import type { WorldState } from '../../src/game/worldMap.ts'

/**
 * The gold `cost` needs with what the post sells bought where the stock is
 * short: its gold, plus `unitPrice` a unit of each material short; null when
 * a short material is not for sale (neither a home material nor a good the
 * Market Hall lists). Affordable when it is at most the stock's gold.
 */
export function purchasable(world: WorldState, cost: Stock): number | null {
  let gold = cost.gold ?? 0
  for (const [material, lack] of Object.entries(shortfall(world.stock, cost)) as [Material, number][]) {
    if (material === 'gold') continue
    const price = unitPrice(world, material)
    if (price === null) return null
    gold += price * lack
  }
  return gold
}

/**
 * Raises a building whose next level costs `cost` (null at the top), buying
 * exactly the materials the stock lacks, at the post (`buyMaterial`) or, for a
 * partner's good at the Market Hall, `buyGood`, and adding the gold the stock
 * lost to `trade.goldOnMaterials`; then `raise()`'s answer. Refused, and nothing
 * changed, away from home, at the top level, or when `purchasable` gold is
 * more than the stock holds.
 */
export function buyAndRaise(game: GameState, party: Expedition, cost: Stock | null, raise: () => string | null, trade: Pick<Trade, 'goldOnMaterials'>): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return 'The trading post is not here.'
  if (!cost) return 'There is no next level.'
  const gold = purchasable(world, cost)
  if (gold === null) return 'The trading post does not sell what is short.'
  if (gold > (world.stock.gold ?? 0)) return `It needs ${gold} gold, more than the stock holds.`
  for (const [material, lack] of Object.entries(shortfall(world.stock, cost)) as [Material, number][]) {
    if (material === 'gold') continue
    const before = world.stock.gold ?? 0
    const refused = POST_MATERIALS.includes(material) ? buyMaterial(game, party, material, lack) : buyGood(game, party, material, lack)
    if (refused) throw new Error(`Buying ${lack} ${material} was refused: ${refused}`)
    trade.goldOnMaterials += before - (world.stock.gold ?? 0)
  }
  return raise()
}

/** What a home visit or a field craft traded and made, for the campaign's record. */
export interface Trade {
  goldOnGear: number
  goldFromSales: number
  crafted: number
  /** Tier-2 items bought. */
  tierTwoBought: number
  /** Runes bought, fused and embedded, and the gold spent on them, extractions included. */
  runesBought: number
  runesFused: number
  runesEmbedded: number
  goldOnRunes: number
  /** Gold spent forging and tempering. */
  goldOnForging: number
  /** Gold spent buying short materials at the post or the Market Hall, and rune exchanges made. */
  goldOnMaterials: number
  runesExchanged: number
  /** The `route_opened` events of the routes opened, for the run to tally. */
  events: WorldEvent[]
}
