import { POST_MATERIALS, shortfall } from '../game/buildings.ts'
import type { FacilityView } from '../game/encampment.ts'
import { RUMOUR_GOLD } from '../game/rumours.ts'
import { goodsForSale, unitPrice } from '../game/tradingPost.ts'
import { materialName, type Material, type Stock } from '../game/territory.ts'
import type { WorldState } from '../game/worldMap.ts'

/**
 * The trading post's Goods filter in words, Phaser-free: the post's own
 * materials ("Stone: 3 gold a unit"), the Market Hall's partners' goods
 * ("Mithril, from Stonehollow"), the rumour row, the amounts Buy offers and
 * what "Buy what is short" would buy. The offers, prices and refusals are
 * buildings.ts's, tradingPost.ts's and rumours.ts's.
 */

/** The amounts the Buy buttons offer: the first is the `confirm` button, the second `confirmAll`. */
export const GOOD_AMOUNTS = [1, 5] as const

/** A row of the Goods list: a material the post sells (`post:<material>`), a partner's good (`good:<partner>:<material>`) or the rumour (`rumour`). */
export interface GoodRow {
  id: string
  kind: 'material' | 'good' | 'rumour'
  /** "Stone: 3 gold a unit", "Mithril, from Stonehollow: 3 gold a unit", "A rumour of a nest: 10 gold". */
  label: string
  /** Gold a unit, or the rumour's price. */
  price: number
  material?: Material
  /** The partner who sells a good. */
  partner?: string
}

/** "wyvern hide" as "Wyvern hide". */
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)

/** The post's materials in `POST_MATERIALS` order, then the partners' goods (from the Market Hall), then the rumour. */
export function goodRows(world: WorldState): GoodRow[] {
  const post = POST_MATERIALS.map(
    (material): GoodRow => {
      const price = unitPrice(world, material)!
      return { id: `post:${material}`, kind: 'material', label: `${capital(materialName(material))}: ${price} gold a unit`, price, material }
    },
  )
  const goods = goodsForSale(world).map(
    ({ partner, name, material }): GoodRow => {
      const price = unitPrice(world, material)!
      return { id: `good:${partner}:${material}`, kind: 'good', label: `${capital(materialName(material))}, from ${name}: ${price} gold a unit`, price, material, partner }
    },
  )
  return [...post, ...goods, { id: 'rumour', kind: 'rumour', label: `A rumour of a nest: ${RUMOUR_GOLD} gold`, price: RUMOUR_GOLD }]
}

/** "Buy 5 for 15 gold". */
export const buyLabel = (amount: number, price: number): string => `Buy ${amount} for ${price * amount} gold`

/** What "Buy what is short" buys: the first facility, in the encampment's order, whose next level the stock is short of the material for, and by how much. */
export interface Shortfall {
  facility: FacilityView
  amount: number
}

export function shortFor(views: readonly FacilityView[], stock: Stock, material: Material): Shortfall | null {
  for (const facility of views) {
    const amount = facility.cost ? shortfall(stock, facility.cost)[material] : undefined
    if (amount) return { facility, amount }
  }
  return null
}
