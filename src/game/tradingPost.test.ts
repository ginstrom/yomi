import { describe, expect, it } from 'vitest'
import { BASE_ITEMS, IRON_SWORD, SPARK_WAND, STORM_WAND, itemById } from '../inventory/inventory.ts'
import { maxHp } from '../character/character.ts'
import { newGame } from './gameState.ts'
import { placeKey, STALE, type ItemPlace } from './itemPlace.ts'
import type { RuneKey } from '../inventory/runes.ts'
import { MATERIAL_PRICE } from './buildings.ts'
import { GOODS_LEVEL, GOOD_PRICE, MAX_TRADING_POST_LEVEL, TIER_TWO_LEVEL, TRADING_POST_COSTS, VALUES, buy, buyPrice, buyRefusal, buyGood, buyGoodRefusal, buyMaterial, buyMaterialRefusal, buyRune, exchangeRuneRefusal, exchangeRunes, goodsForSale, raiseTradingPost, runePrice, runeSalePrice, runeWares, salePrice, sell, sellItems, sellItemsRefusal, sellMaterial, sellRune, sellables, sells, tradingPostName, unitPrice, wares } from './tradingPost.ts'

/** A new game at home, with 100 gold. */
function home() {
  const game = newGame(undefined, null, 1, 'Hearthold')
  game.world.stock = { gold: 100, stone: 50, copper: 50, salt: 4 }
  return game
}

describe('the trading post', () => {
  it('prices a grade at 3 and 8 times the plain price, and pays half, a modifier adding nothing', () => {
    expect(buyPrice(IRON_SWORD)).toBe(12)
    expect(buyPrice(itemById('iron_sword@2')!)).toBe(36)
    expect(buyPrice(itemById('iron_sword@3')!)).toBe(96)
    expect(salePrice(itemById('iron_sword@2')!)).toBe(18)
    expect(salePrice(itemById('iron_sword+balanced1')!)).toBe(6)
    expect(buyPrice(STORM_WAND)).toBeNull()
    expect(salePrice(STORM_WAND)).toBe(25)
    // The Wand of Sparks is plain: the wand family's tier 1, sold and bought as it was valued.
    expect(buyPrice(SPARK_WAND)).toBe(30)
    expect(salePrice(SPARK_WAND)).toBe(15)
  })

  it('sells plain items at level 1, and Fine ones from level 2', () => {
    const game = home()
    expect(wares(game.world).every((item) => !item.grade)).toBe(true)
    expect(buy(game, game.parties[0], 'iron_sword')).toBeNull()
    expect(game.world.stock.gold).toBe(88)
    expect(game.parties[0].baggage).toEqual([IRON_SWORD])
    expect(buy(game, game.parties[0], 'iron_sword@2')).toMatch(/level 2 trading post/)
    expect(raiseTradingPost(game, game.parties[0])).toBeNull()
    expect(wares(game.world).some((item) => item.grade === 2)).toBe(true)
    game.world.stock.gold = 35
    expect(buy(game, game.parties[0], 'iron_sword@2')).toMatch(/costs 36 gold/)
    game.world.stock.gold = 36
    expect(buy(game, game.parties[0], 'iron_sword@2')).toBeNull()
    expect(game.world.stock.gold).toBe(0)
  })

  it('never sells a modified or enchanted item', () => {
    const game = home()
    expect(buy(game, game.parties[0], 'iron_sword+balanced1')).toMatch(/does not sell/)
    expect(buy(game, game.parties[0], 'storm_wand')).toMatch(/does not sell/)
    expect(game.world.stock.gold).toBe(100)
  })

  it('buys from the baggage and backpacks for half, never what is worn', () => {
    const game = home()
    game.parties[0].baggage.push(STORM_WAND)
    const offered = sellables(game, game.parties[0])
    expect(offered.some(({ place }) => place.from === 'worn')).toBe(false)
    const fromPack = offered.find(({ place }) => place.from === 'backpack')!
    const fromBaggage = offered.find(({ place }) => place.from === 'baggage')!
    expect(sell(game, fromPack.place)).toBeNull()
    expect(game.world.stock.gold).toBe(100 + fromPack.price)
    expect(sell(game, fromBaggage.place)).toBeNull()
    expect(game.world.stock.gold).toBe(100 + fromPack.price + 25)
    expect(game.parties[0].baggage).toEqual([])
    const worn = { from: 'worn' as const, party: 'party_1', member: 0, slot: 'mainHand' as const, itemId: game.parties[0].members[0].equipment.mainHand!.id }
    expect(sell(game, worn)).toMatch(/Take it off/)
  })

  it('refuses a stale selection, changing nothing', () => {
    const game = home()
    const { place } = sellables(game, game.parties[0])[0]
    expect(sell(game, place)).toBeNull()
    const gold = game.world.stock.gold
    expect(sell(game, place)).toMatch(/no longer there/)
    expect(game.world.stock.gold).toBe(gold)
  })

  it('buys materials in pairs, a gold piece a pair, and never gold', () => {
    const game = home()
    expect(sellMaterial(game, game.parties[0], 'salt', 4)).toBeNull()
    expect(game.world.stock).toMatchObject({ gold: 102, salt: 0 })
    expect(sellMaterial(game, game.parties[0], 'salt', 2)).toMatch(/only 0 salt/)
    expect(sellMaterial(game, game.parties[0], 'stone', 3)).toMatch(/lots of 2/)
    expect(sellMaterial(game, game.parties[0], 'gold', 2)).toMatch(/Gold/)
  })

  it('buys the outer rings\' materials (stage 9) as any other, in pairs', () => {
    const game = home()
    game.world.stock.mithril = 5
    expect(sellMaterial(game, game.parties[0], 'mithril', 3)).toMatch(/lots of 2/)
    expect(sellMaterial(game, game.parties[0], 'mithril', 4)).toBeNull()
    expect(game.world.stock).toMatchObject({ gold: 102, mithril: 1 })
  })

  it('is refused away from home', () => {
    const game = home()
    game.parties[0].position = { q: game.parties[0].position.q + 1, r: game.parties[0].position.r }
    expect(buy(game, game.parties[0], 'iron_sword')).toMatch(/at Hearthold/)
    expect(sell(game, sellables(game, game.parties[0])[0].place)).toMatch(/at Hearthold/)
    expect(sellMaterial(game, game.parties[0], 'salt', 2)).toMatch(/at Hearthold/)
    expect(raiseTradingPost(game, game.parties[0])).toMatch(/at Hearthold/)
    expect(game.world.stock.gold).toBe(100)
  })
})

describe('the price list', () => {
  it('prices every plain item of tiers 1 and 2 with a finite, positive, whole number, and none above', () => {
    for (const item of BASE_ITEMS) {
      const price = buyPrice(item)
      if (item.tier! >= 3) {
        expect(price, item.id).toBeNull()
        continue
      }
      expect(Number.isInteger(price), item.id).toBe(true)
      expect(price!, item.id).toBeGreaterThan(0)
    }
  })

  it('prices by family, tier and grade', () => {
    expect(buyPrice(itemById('steel_longsword')!)).toBe(30)
    expect(buyPrice(itemById('steel_longsword@3')!)).toBe(240)
    expect(buyPrice(itemById('steel_longsword@3')!)).toBe(240)
    expect(buyPrice(itemById('steel_armor')!)).toBe(20)
    expect(buyPrice(itemById('wolfhide_boots')!)).toBe(10)
  })

  // Stage 15 (trial T): tier 2 from level 2 (`TIER_TWO_LEVEL`; 3 in stages 13 and 14), so tier 1 alone at level 1.
  it('lists tier 1 only at level 1 (below level 2 since stage 15), every family, at grade 1', () => {
    const game = home()
    game.world.tradingPost = 1
    const listed = wares(game.world)
    expect(listed.every((item) => item.tier === 1)).toBe(true)
    expect(new Set(listed.map((item) => item.family)).size).toBe(28)
    expect(Math.max(...listed.map((item) => item.grade ?? 1))).toBe(1)
    expect(listed).toHaveLength(28)
  })

  it('refuses a tier-2 item below level 2 (3 before stage 15) and a grade above the level, naming the level', () => {
    const game = home()
    game.world.tradingPost = 2
    expect(buy(game, game.parties[0], 'iron_sword@3')).toBe('A level 3 trading post sells that.')
    game.world.tradingPost = 1
    expect(buy(game, game.parties[0], 'steel_longsword')).toBe('A level 2 trading post sells that.')
    expect(buy(game, game.parties[0], 'iron_sword@2')).toBe('A level 2 trading post sells that.')
    expect(game.world.stock.gold).toBe(100)
  })
})

describe('trading post level 4', () => {
  it('costs 120 gold and 20 silver', () => {
    expect(TRADING_POST_COSTS[3]).toEqual({ gold: 120, silver: 20 })
    const game = home()
    game.world.tradingPost = 3
    game.world.stock = { gold: 130, silver: 25 }
    expect(raiseTradingPost(game, game.parties[0])).toBeNull()
    expect(game.world.stock).toMatchObject({ gold: 10, silver: 5 })
    expect(raiseTradingPost(game, game.parties[0])).toMatch(/costs/)
  })

  it('sells tier 1 up to grade 3 and tier 2 at every grade from TIER_TWO_LEVEL (level 2 since stage 15; S13-A3)', () => {
    const game = home()
    const tierOne = (grade: number) => itemById(grade === 1 ? 'iron_sword' : `iron_sword@${grade}`)!
    const tierTwo = (grade: number) => itemById(grade === 1 ? 'steel_longsword' : `steel_longsword@${grade}`)!
    for (const level of [1, 2, 3, 4]) {
      game.world.tradingPost = level
      for (const grade of [1, 2, 3]) {
        expect(sells(game.world, tierOne(grade)), `iron ${grade} at ${level}`).toBe(grade <= level)
        expect(sells(game.world, tierTwo(grade)), `steel ${grade} at ${level}`).toBe(level >= TIER_TWO_LEVEL)
      }
    }
    expect(sells(game.world, itemById('iron_sword+balanced1')!)).toBe(false)
    expect(sells(game.world, STORM_WAND)).toBe(false)
  })

  // Stage 15 (trial T): tier 2 from level 2 (3 in stages 13 and 14).
  it('lists tier 2 at grades 1 to 3 from a level 2 post, and none at level 1 (S15-A5)', () => {
    const game = home()
    const tierTwoGrades = () => [...new Set(wares(game.world).filter((item) => item.tier === 2).map((item) => item.grade ?? 1))].sort()
    expect(TIER_TWO_LEVEL).toBe(2)
    game.world.tradingPost = 1
    expect(tierTwoGrades()).toEqual([])
    game.world.tradingPost = 2
    expect(tierTwoGrades()).toEqual([1, 2, 3])
  })

  it('lists 56 bases at three grades, tier 1 first and grades ascending', () => {
    const game = home()
    game.world.tradingPost = 4
    const listed = wares(game.world)
    expect(listed).toHaveLength(168)
    expect(listed.slice(0, 84).every((item) => item.tier === 1)).toBe(true)
    expect(listed.slice(84).every((item) => item.tier === 2)).toBe(true)
    const key = (item: (typeof listed)[number]) => (item.tier! - 1) * 3 + (item.grade ?? 1)
    expect(listed.map(key)).toEqual([...listed.map(key)].sort((a, b) => a - b))
  })

  it('narrows by slot and by family', () => {
    const game = home()
    game.world.tradingPost = 4
    const heads = wares(game.world, { slot: 'head' })
    expect(new Set(heads.map((item) => item.family))).toEqual(new Set(['cap', 'helm']))
    expect(new Set(heads.map((item) => item.tier))).toEqual(new Set([1, 2]))
    expect(wares(game.world, { family: 'longsword' }).map((item) => item.id)).toEqual([
      'iron_sword', 'iron_sword@2', 'iron_sword@3', 'steel_longsword', 'steel_longsword@2', 'steel_longsword@3',
    ])
  })

  it('prices tier 2 by the 2.5 multiplier', () => {
    expect(buyPrice(itemById('steel_longsword')!)).toBe(30)
    expect(buyPrice(itemById('steel_longsword@3')!)).toBe(240)
    expect(buyPrice(itemById('ironwood_shield')!)).toBe(25)
    expect(buyPrice(itemById('silk_robe')!)).toBe(25)
  })

  it('sells tier 2 into the baggage', () => {
    const game = home()
    game.world.tradingPost = 4
    expect(buy(game, game.parties[0], 'steel_longsword')).toBeNull()
    expect(game.world.stock.gold).toBe(70)
  })
})

describe('the trading post\'s runes', () => {
  const away = () => {
    const game = home()
    game.parties[0].position = { q: game.parties[0].position.q + 3, r: game.parties[0].position.r }
    return game
  }

  it('sells six kinds at rank 1 from level 2 and at rank 2 from level 4', () => {
    const game = home()
    const six = ['ember', 'rime', 'storm', 'stone', 'wind', 'life']
    expect(runeWares(game.world)).toEqual([])
    game.world.tradingPost = 2
    expect(runeWares(game.world)).toEqual(six.map((k) => `${k}1`))
    game.world.tradingPost = 3
    expect(runeWares(game.world)).toHaveLength(6)
    game.world.tradingPost = 4
    expect(runeWares(game.world)).toEqual([...six.map((k) => `${k}1`), ...six.map((k) => `${k}2`)])
  })

  it('prices runes by rank and pays a third', () => {
    expect([1, 2, 3, 4].map((r) => runePrice(`dawn${r}` as RuneKey))).toEqual([15, 45, 135, 405])
    expect([1, 2, 3, 4].map((r) => runeSalePrice(`ember${r}` as RuneKey))).toEqual([5, 15, 45, 135])
  })

  it('buys into the pouch, and refuses without changing anything', () => {
    const game = home()
    game.world.tradingPost = 2
    expect(buyRune(game, game.parties[0], 'ember1')).toBeNull()
    expect(game.world.stock.gold).toBe(85)
    expect(game.runes).toEqual({ ember1: 1 })
    const stock = { ...game.world.stock }
    for (const key of ['venom1', 'dawn1', 'ember2', 'ember3'] as RuneKey[]) expect(buyRune(game, game.parties[0], key)).not.toBeNull()
    expect(buyRune(game, game.parties[0], 'ember2')).toMatch(/level 4/)
    game.world.tradingPost = 1
    expect(buyRune(game, game.parties[0], 'ember1')).toMatch(/level 2/)
    game.world.tradingPost = 2
    game.world.stock.gold = 14
    expect(buyRune(game, game.parties[0], 'rime1')).toMatch(/costs 15 gold/)
    expect(game.world.stock.gold).toBe(14)
    expect({ ...game.world.stock, gold: 85 }).toEqual(stock)
    expect(game.runes).toEqual({ ember1: 1 })
    const gone = away()
    gone.world.tradingPost = 2
    expect(buyRune(gone, gone.parties[0], 'ember1')).toMatch(/trading post is at/)
    expect(gone.runes).toEqual({})
  })

  it('sells any rune from the pouch', () => {
    const game = home()
    game.runes = { dawn3: 1 }
    expect(sellRune(game, game.parties[0], 'dawn3')).toBeNull()
    expect(game.world.stock.gold).toBe(145)
    expect(game.runes.dawn3 ?? 0).toBe(0)
    expect(sellRune(game, game.parties[0], 'dawn3')).toMatch(/holds no/)
    const gone = away()
    gone.runes = { ember1: 1 }
    expect(sellRune(gone, gone.parties[0], 'ember1')).toMatch(/trading post is at/)
    expect(gone.runes.ember1).toBe(1)
  })

  it('never sells a runed item, and prices one by its plain item and its runes', () => {
    const runed = itemById('iron_sword@3#ember1')!
    expect(runed).toBeDefined()
    for (let level = 1; level <= 4; level++) {
      const game = home()
      game.world.tradingPost = level
      expect(sells(game.world, runed)).toBe(false)
      expect(buyRefusal(game, game.parties[0], runed.id)).toMatch(/does not sell/)
      expect(wares(game.world).some((item) => item.runes?.length)).toBe(false)
    }
    expect(buyPrice(runed)).toBe(buyPrice(itemById('iron_sword@3')!))
    expect(salePrice(runed)).toBe(Math.floor((96 + 15) / 2))
    expect(salePrice(itemById('steel_longsword@3#ember1.rime2')!)).toBe(Math.floor((buyPrice(itemById('steel_longsword@3')!)! + 60) / 2))
    expect(salePrice(itemById('emberblade#dawn1')!)).toBe(Math.floor((VALUES.emberblade + 15) / 2))
  })
})

describe('trading post levels 5 and 6', () => {
  it('cost what the table says, and 6 is the last level', () => {
    expect(MAX_TRADING_POST_LEVEL).toBe(6)
    expect(TRADING_POST_COSTS[4]).toEqual({ gold: 160, silver: 30, stone: 20 })
    expect(TRADING_POST_COSTS[5]).toEqual({ gold: 220, silver: 40, crystal: 10 })
    const game = home()
    game.world.tradingPost = 4
    game.world.stock = { gold: 400, silver: 100, stone: 30, crystal: 10 }
    expect(raiseTradingPost(game, game.parties[0])).toBeNull()
    expect(game.world.stock).toEqual({ gold: 240, silver: 70, stone: 10, crystal: 10 })
    expect(raiseTradingPost(game, game.parties[0])).toBeNull()
    expect(game.world.tradingPost).toBe(6)
    expect(game.world.stock).toMatchObject({ gold: 20, silver: 30, crystal: 0 })
    expect(raiseTradingPost(game, game.parties[0])).toBe('The trading post is as great as it gets.')
  })

  it('sell as level 4 does', () => {
    const game = home()
    game.world.tradingPost = 4
    const at4 = wares(game.world).map((i) => i.id)
    const runes4 = runeWares(game.world)
    for (const level of [5, 6]) {
      game.world.tradingPost = level
      expect(wares(game.world).map((i) => i.id)).toEqual(at4)
      expect(runeWares(game.world)).toEqual(runes4)
    }
  })

  it('never sell tier 3 and up (long-campaign stage 10: the workshop forges it)', () => {
    const game = home()
    game.world.tradingPost = 6
    game.world.stock.gold = 10_000
    expect(wares(game.world).every((item) => item.tier! <= 2)).toBe(true)
    for (const id of ['mithril_longsword', 'adamant_breastplate@2', 'starweave_robe@3', 'drake_leather', 'elderwood_bow']) {
      const item = itemById(id)!
      expect(sells(game.world, item), id).toBe(false)
      expect(buyPrice(item), id).toBeNull()
      expect(buyRefusal(game, game.parties[0], id), id).toBe('The trading post does not sell that; the workshop forges it.')
    }
    expect(buy(game, game.parties[0], 'mithril_longsword')).toBe('The trading post does not sell that; the workshop forges it.')
    expect(game.world.stock.gold).toBe(10_000)
    expect(game.parties[0].baggage).toEqual([])
  })

  it('buys a forged item for half its forged worth and its runes; tiers 1 and 2 as before', () => {
    expect(salePrice(itemById('mithril_longsword')!)).toBe(22)
    expect(salePrice(itemById('mithril_longsword#ember1')!)).toBe(Math.floor((45 + 15) / 2))
    expect(salePrice(itemById('mithril_longsword@3+balanced2')!)).toBe(90)
    expect(salePrice(itemById('mithril_longsword@2#ember2')!)).toBe(Math.floor((135 + 45) / 2))
    expect(salePrice(itemById('starmetal_plate@3')!)).toBe(Math.floor(345 / 2))
    expect(salePrice(itemById('steel_longsword@3')!)).toBe(buyPrice(itemById('steel_longsword@3')!)! / 2)
    expect(salePrice(itemById('iron_sword@2')!)).toBe(18)
  })

  it('are named Trading Post, Market, Market Hall and Trading House', () => {
    expect([1, 2, 3, 4, 5, 6].map(tradingPostName)).toEqual(['Trading Post', 'Trading Post', 'Trading Post', 'Market', 'Market Hall', 'Trading House'])
  })
})

describe('partners\' goods at the Market Hall', () => {
  const ALL = ['millbrook', 'saltmere', 'stonehollow', 'elder_glade', 'emberwatch']
  function market(level = GOODS_LEVEL, contacted: string[] = ALL) {
    const game = home()
    game.world.tradingPost = level
    game.world.contacted = [...contacted]
    game.world.silent = []
    return game
  }

  it('are sold from level 5 at 3 gold a unit', () => {
    expect(GOODS_LEVEL).toBe(5)
    expect(GOOD_PRICE).toBe(3)
  })

  it('list nothing below level 5, and the level refusal', () => {
    const game = market(4)
    expect(goodsForSale(game.world)).toEqual([])
    expect(buyGoodRefusal(game, game.parties[0], 'mithril', 1)).toBe("A level 5 trading post sells partners' goods.")
  })

  it('list nothing with no partner contacted, else each partner\'s own good in partner order (no stand-in: stage 11 step 09)', () => {
    expect(goodsForSale(market(5, []).world)).toEqual([])
    expect(goodsForSale(market().world).map((o) => `${o.partner}:${o.material}`)).toEqual([
      'millbrook:timber', 'saltmere:salt', 'stonehollow:mithril', 'elder_glade:elderwood', 'emberwatch:adamant',
    ])
    expect(goodsForSale(market().world)[2]).toEqual({ partner: 'stonehollow', name: 'Stonehollow', material: 'mithril' })
  })

  it('drop a silent partner and take it back when it wakes', () => {
    const game = market()
    game.world.silent = ['stonehollow']
    expect(goodsForSale(game.world).some((o) => o.material === 'mithril')).toBe(false)
    game.world.silent = []
    expect(goodsForSale(game.world).some((o) => o.material === 'mithril')).toBe(true)
  })

  it('refuse in order', () => {
    const game = market()
    const party = game.parties[0]
    game.world.stock.gold = 2
    expect(buyGoodRefusal(game, party, 'starmetal', 0)).toBe('No partner sells starmetal here.')
    game.world.silent = ['stonehollow']
    expect(buyGoodRefusal(game, party, 'mithril', 1)).toBe('No partner sells mithril here.')
    game.world.silent = []
    for (const amount of [0, -1, 1.5]) expect(buyGoodRefusal(game, party, 'mithril', amount), String(amount)).toBe('Buy a whole number of at least 1.')
    expect(buyGoodRefusal(game, party, 'mithril', 1)).toBe('It costs 3 gold, more than the stock holds.')
    game.world.stock.gold = 3
    expect(buyGoodRefusal(game, party, 'mithril', 1)).toBeNull()
    expect(buyGoodRefusal(game, party, 'mithril', 2)).toBe('It costs 6 gold, more than the stock holds.')
    game.world.tradingPost = 4
    expect(buyGoodRefusal(game, party, 'mithril', 1)).toBe("A level 5 trading post sells partners' goods.")
    expect(buyGoodRefusal(game, party, 'starmetal', 1)).toBe("A level 5 trading post sells partners' goods.")
    party.position = { q: 40, r: 40 }
    expect(buyGoodRefusal(game, party, 'mithril', 1)).toMatch(/^The trading post is at /)
  })

  it('sell Stonehollow\'s mithril at 3 gold a unit, and Elder Glade\'s elderwood', () => {
    const game = market()
    game.world.stock = { gold: 10 }
    expect(buyGood(game, game.parties[0], 'mithril', 3)).toBeNull()
    expect(game.world.stock).toMatchObject({ gold: 1, mithril: 3 })
    game.world.stock = { gold: 10 }
    expect(buyGood(game, game.parties[0], 'elderwood', 2)).toBeNull()
    expect(game.world.stock).toMatchObject({ gold: 4, elderwood: 2 })
  })

  it('sell no wyvern hide: it comes from wyverns now, and no partner offers it', () => {
    const game = market()
    game.world.stock = { gold: 10 }
    expect(goodsForSale(game.world).some((o) => o.material === 'wyvern_hide')).toBe(false)
    expect(buyGoodRefusal(game, game.parties[0], 'wyvern_hide', 1)).toBe('No partner sells wyvern hide here.')
    expect(buyGood(game, game.parties[0], 'wyvern_hide', 1)).toBe('No partner sells wyvern hide here.')
    expect(game.world.stock).toEqual({ gold: 10 })
  })

  it('leave the stock untouched when refused', () => {
    const game = market()
    game.world.stock = { gold: 2, stone: 5 }
    const before = structuredClone(game.world.stock)
    expect(buyGood(game, game.parties[0], 'mithril', 1)).not.toBeNull()
    expect(game.world.stock).toEqual(before)
  })
})

describe('the price of a unit', () => {
  const market = (level: number, contacted: string[]) => {
    const { world } = newGame(undefined, null, 1, 'Hearthold')
    world.tradingPost = level
    world.contacted = [...contacted]
    world.silent = []
    return world
  }

  it('is MATERIAL_PRICE for a home material', () => {
    expect(unitPrice(market(1, []), 'stone')).toBe(MATERIAL_PRICE)
  })

  it('is GOOD_PRICE for a listed good the post does not sell', () => {
    expect(unitPrice(market(GOODS_LEVEL, ['stonehollow']), 'mithril')).toBe(GOOD_PRICE)
  })

  it('is MATERIAL_PRICE for a partner good the post also sells, the post coming first', () => {
    expect(unitPrice(market(GOODS_LEVEL, ['millbrook']), 'timber')).toBe(MATERIAL_PRICE)
  })

  it('is null for a material not for sale', () => {
    expect(unitPrice(market(GOODS_LEVEL, []), 'mithril')).toBeNull()
    expect(unitPrice(market(GOODS_LEVEL - 1, ['stonehollow']), 'mithril')).toBeNull()
  })
})

describe('buying the home materials', () => {
  const fresh = () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.stock = { gold: 45 }
    return game
  }

  it('buys 15 stone for 45 gold at level 1, then raises the post with the gold left', () => {
    const game = fresh()
    game.world.stock.gold = 85
    expect(buyMaterial(game, game.parties[0], 'stone', 15)).toBeNull()
    expect(game.world.stock).toEqual({ gold: 40, stone: 15 })
    expect(raiseTradingPost(game, game.parties[0])).toBeNull()
    expect(game.world.tradingPost).toBe(2)
    expect(game.world.stock.gold).toBe(0)
  })

  it('refuses in order, changing nothing', () => {
    const game = fresh()
    const party = game.parties[0]
    const before = JSON.stringify(game)
    for (const amount of [1.5, 0, -1]) expect(buyMaterialRefusal(game, party, 'stone', amount), String(amount)).toBe('Buy a whole number of at least 1.')
    expect(buyMaterialRefusal(game, party, 'stone', 16)).toBe('It costs 48 gold, more than the stock holds.')
    expect(buyMaterialRefusal(game, party, 'gold', 1)).toBe('The trading post does not sell gold.')
    expect(buyMaterialRefusal(game, party, 'mithril', 1)).toBe('The trading post does not sell mithril.')
    expect(buyMaterialRefusal(game, party, 'stone', 15)).toBeNull()
    for (const [material, amount] of [['stone', 1.5], ['stone', 0], ['stone', 16], ['gold', 1], ['mithril', 1]] as const) {
      expect(buyMaterial(game, party, material, amount)).not.toBeNull()
    }
    expect(JSON.stringify(game)).toBe(before)
    party.position = { q: 40, r: 40 }
    const away = JSON.stringify(game)
    expect(buyMaterialRefusal(game, party, 'stone', 1)).toMatch(/^The trading post is at Hearthold/)
    expect(buyMaterialRefusal(game, party, 'mithril', 1)).toMatch(/^The trading post is at /)
    expect(buyMaterial(game, party, 'stone', 1)).toMatch(/^The trading post is at /)
    expect(JSON.stringify(game)).toBe(away)
  })

  it('leaves partners\' goods as they were', () => {
    const game = fresh()
    expect(buyGoodRefusal(game, game.parties[0], 'mithril', 1)).toBe("A level 5 trading post sells partners' goods.")
    game.world.tradingPost = 5
    expect(buyGoodRefusal(game, game.parties[0], 'mithril', 1)).toBe('No partner sells mithril here.')
  })
})

describe('the rune exchange', () => {
  const fresh = () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    game.world.stock = { gold: 10 }
    game.runes = { mind2: 2 }
    return game
  }

  it('turns two Mind II into one Ember II for 10 gold, from level 1', () => {
    const game = fresh()
    expect(game.world.tradingPost).toBe(1)
    expect(exchangeRunes(game, game.parties[0], ['mind2', 'mind2'], 'ember')).toBeNull()
    expect(game.runes).toEqual({ ember2: 1 })
    expect(game.world.stock.gold).toBe(0)
  })

  it('charges 5 gold a rank and may give two kinds, or take a kind it was given', () => {
    const game = fresh()
    game.runes = { mind1: 1, life1: 1 }
    game.world.stock.gold = 5
    expect(exchangeRunes(game, game.parties[0], ['mind1', 'life1'], 'life')).toBeNull()
    expect(game.runes).toEqual({ life1: 1 })
    expect(game.world.stock.gold).toBe(0)
  })

  it('refuses each case in order, changing nothing', () => {
    const game = fresh()
    const party = game.parties[0]
    const cases: Array<[string, () => void, [RuneKey, RuneKey], Parameters<typeof exchangeRunes>[3], string | RegExp]> = [
      ['mixed ranks', () => {}, ['mind2', 'mind1'], 'ember', 'Exchange two runes of the same rank.'],
      ['not held', () => {}, ['mind2', 'storm2'], 'ember', 'The pouch holds no Storm Rune.'],
      ['held once, offered twice', () => { game.runes = { mind2: 1 } }, ['mind2', 'mind2'], 'ember', 'The pouch holds only one Mind Rune.'],
      ['outside the shop kinds', () => { game.runes = { mind2: 2 } }, ['mind2', 'mind2'], 'dawn', 'The trading post trades for Ember, Rime, Storm, Stone, Wind or Life.'],
      ['too little gold', () => { game.world.stock.gold = 9 }, ['mind2', 'mind2'], 'ember', 'It costs 10 gold, more than the stock holds.'],
      ['away', () => { party.position = { q: 40, r: 40 } }, ['mind2', 'mind2'], 'ember', /^The trading post is at /],
    ]
    const home = party.position
    for (const [name, setup, give, take, expected] of cases) {
      game.world.stock.gold = 10
      game.runes = { mind2: 2, mind1: 1 }
      party.position = home
      setup()
      const before = JSON.stringify(game)
      const refusal = exchangeRuneRefusal(game, party, give, take)
      if (typeof expected === 'string') expect(refusal, name).toBe(expected)
      else expect(refusal, name).toMatch(expected)
      expect(exchangeRunes(game, party, give, take), name).toBe(refusal)
      expect(JSON.stringify(game), name).toBe(before)
    }
  })

  it('reads a malformed key as not held', () => {
    const game = fresh()
    expect(exchangeRuneRefusal(game, game.parties[0], ['bogus' as RuneKey, 'mind2'], 'ember')).toBe('The pouch holds no bogus.')
  })
})

describe('buying into a member\'s pack', () => {
  it('puts the item in the first empty space and leaves the baggage alone', () => {
    const game = home()
    const party = game.parties[0]
    const pack = party.members[1].backpack
    pack.fill(IRON_SWORD)
    pack[3] = null
    pack[5] = null
    expect(buy(game, party, 'iron_sword', 1)).toBeNull()
    expect(pack.indexOf(null)).toBe(5)
    expect(pack.at(3)?.id).toBe('iron_sword')
    expect(party.baggage).toEqual([])
    expect(game.world.stock.gold).toBe(88)
  })

  it('refuses a full pack and an unknown member, changing nothing', () => {
    const game = home()
    const party = game.parties[0]
    party.members[0].backpack.fill(IRON_SWORD)
    const before = structuredClone(game)
    expect(buy(game, party, 'iron_sword', 0)).toBe(`${party.members[0].name}'s pack is full.`)
    expect(buy(game, party, 'iron_sword', 7)).toBe('That hero is not in the party.')
    expect(game).toEqual(before)
  })

  it('checks away first, then the full pack, then the gold', () => {
    const game = home()
    const party = game.parties[0]
    party.members[0].backpack.fill(IRON_SWORD)
    game.world.stock.gold = 0
    expect(buyRefusal(game, party, 'iron_sword', 0)).toMatch(/pack is full/)
    expect(buyRefusal(game, party, 'iron_sword', 1)).toMatch(/costs 12 gold/)
    party.position = { q: party.position.q + 1, r: party.position.r }
    expect(buyRefusal(game, party, 'iron_sword', 0)).toMatch(/at Hearthold/)
  })
})

describe('selling many at once', () => {
  function stocked() {
    const game = home()
    const party = game.parties[0]
    party.baggage.push(itemById('iron_sword@2')!, IRON_SWORD, STORM_WAND)
    return { game, party }
  }
  const find = (game: ReturnType<typeof home>, party: ReturnType<typeof home>['parties'][0], key: string) =>
    sellables(game, party, true).find(({ place }) => placeKey(place) === key)!

  it('lists worn gear only when asked', () => {
    const { game, party } = stocked()
    expect(sellables(game, party).some(({ place }) => place.from === 'worn')).toBe(false)
    expect(sellables(game, party, true).some(({ place }) => place.from === 'worn')).toBe(true)
  })

  it('sells baggage, pack and worn together for the sum, removing exactly those', () => {
    const { game, party } = stocked()
    const picked = [find(game, party, 'baggage:0'), find(game, party, 'baggage:2'), find(game, party, 'pack:0:0'), find(game, party, 'worn:1:mainHand')]
    const gold = game.world.stock.gold!
    expect(sellItems(game, party, picked.map((p) => p.place))).toBeNull()
    expect(game.world.stock.gold).toBe(gold + picked.reduce((sum, p) => sum + p.price, 0))
    expect(party.baggage.map((item) => item.id)).toEqual(['iron_sword'])
    expect(party.members[0].backpack[0]).toBeNull()
    expect(party.members[1].equipment.mainHand).toBeUndefined()
  })

  it('lowers hit points by the share rule when worn Life gear is sold', () => {
    const { game, party } = stocked()
    const hero = party.members[0]
    hero.equipment.armor = itemById('steel_breastplate@3#life2.life2')!
    hero.hp = maxHp(hero)
    const runed = maxHp(hero)
    const place = find(game, party, 'worn:0:armor').place
    expect(sellItems(game, party, [place])).toBeNull()
    expect(maxHp(hero)).toBe(runed - 16)
    expect(hero.hp).toBe(runed - 16)
  })

  it.each([
    ['an empty list', 'Pick something to sell.', () => []],
    ['a duplicate place', STALE, (g: ReturnType<typeof stocked>) => [find(g.game, g.party, 'baggage:0').place, find(g.game, g.party, 'baggage:0').place]],
    ['another party\'s place', STALE, (g: ReturnType<typeof stocked>) => [{ ...find(g.game, g.party, 'baggage:0').place, party: 'party_9' }]],
    ['a stale place', STALE, (g: ReturnType<typeof stocked>) => [find(g.game, g.party, 'baggage:0').place, { ...find(g.game, g.party, 'baggage:1').place, itemId: 'nothing' }]],
  ] as Array<[string, string, (g: ReturnType<typeof stocked>) => ItemPlace[]]>)('refuses %s, changing nothing', (_name, why, places) => {
    const stock = stocked()
    const list = places(stock)
    const before = structuredClone(stock.game)
    expect(sellItemsRefusal(stock.game, stock.party, list)).toBe(why)
    expect(sellItems(stock.game, stock.party, list)).toBe(why)
    expect(stock.game).toEqual(before)
  })

  it('refuses away from home, changing nothing', () => {
    const { game, party } = stocked()
    const places = [find(game, party, 'baggage:0').place]
    party.position = { q: party.position.q + 1, r: party.position.r }
    const before = structuredClone(game)
    expect(sellItems(game, party, places)).toMatch(/at Hearthold/)
    expect(game).toEqual(before)
  })

  it('still refuses worn gear through sell', () => {
    const { game, party } = stocked()
    expect(sell(game, find(game, party, 'worn:1:mainHand').place)).toBe('Take it off before selling it.')
  })
})

