import { describe, expect, it } from 'vitest'
import { facilities } from '../game/encampment.ts'
import { newGame } from '../game/gameState.ts'
import { GOODS_LEVEL } from '../game/tradingPost.ts'
import { buyLabel, goodRows, shortFor } from './goodsView.ts'

const POST_LABELS = [
  'Iron: 3 gold a unit',
  'Timber: 3 gold a unit',
  'Peat: 3 gold a unit',
  'Silver: 3 gold a unit',
  'Stone: 3 gold a unit',
  'Salt: 3 gold a unit',
  'Copper: 3 gold a unit',
  'Crystal: 3 gold a unit',
]

describe('the Goods rows', () => {
  it('are the post’s eight materials and a rumour at level 1, with no partner’s goods', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.tradingPost = 1
    game.world.contacted = ['stonehollow']
    const rows = goodRows(game.world)
    expect(rows.map((r) => r.label)).toEqual([...POST_LABELS, 'A rumour of a nest: 10 gold'])
    expect(rows[4]).toEqual({ id: 'post:stone', kind: 'material', label: 'Stone: 3 gold a unit', price: 3, material: 'stone' })
    expect(rows.at(-1)).toEqual({ id: 'rumour', kind: 'rumour', label: 'A rumour of a nest: 10 gold', price: 10 })
  })

  it('put a contacted partner’s goods after the materials and before the rumour from the Market Hall', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.tradingPost = GOODS_LEVEL
    game.world.contacted = ['stonehollow']
    const rows = goodRows(game.world)
    expect(rows.slice(0, 8).map((r) => r.label)).toEqual(POST_LABELS)
    expect(rows.at(-1)!.id).toBe('rumour')
    const partners = rows.slice(8, -1)
    expect(partners.map((r) => r.label)).toContain('Mithril, from Stonehollow: 3 gold a unit')
    expect(partners[0]).toMatchObject({ id: 'good:stonehollow:mithril', kind: 'good', price: 3, material: 'mithril', partner: 'stonehollow' })
  })

  it('word the buy buttons by the row’s price', () => {
    expect(buyLabel(5, 3)).toBe('Buy 5 for 15 gold')
    expect(buyLabel(1, 10)).toBe('Buy 1 for 10 gold')
  })
})

describe('what is short', () => {
  it('is the first facility’s shortfall of the material, in the encampment’s order', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.stock = { gold: 200, stone: 4 }
    const views = facilities(game, game.parties[0])
    const first = views.find((view) => view.cost && (view.cost.stone ?? 0) > 4)!
    const short = shortFor(views, game.world.stock, 'stone')!
    expect(short.facility.id).toBe(first.id)
    expect(short.amount).toBe(first.cost!.stone! - 4)
  })

  it('is null when no facility’s next level lacks the material', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.stock = { gold: 200, stone: 999, salt: 999 }
    const views = facilities(game, game.parties[0])
    expect(shortFor(views, game.world.stock, 'stone')).toBeNull()
    expect(shortFor(views, game.world.stock, 'mithril')).toBeNull()
  })

  it('skips a facility at its top level', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.stock = { gold: 0 }
    const views = facilities(game, game.parties[0]).map((view) => ({ ...view, cost: null }))
    expect(shortFor(views, game.world.stock, 'stone')).toBeNull()
  })
})
