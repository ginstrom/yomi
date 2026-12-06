import { describe, expect, it } from 'vitest'
import { maxHp } from '../character/character.ts'
import { itemById } from '../inventory/inventory.ts'
import { newGame } from './gameState.ts'
import { STALE, allPlaces, equipFromPack, itemAt, removeAt, replaceAt, type ItemPlace } from './itemPlace.ts'

describe('worn changes keep hit points within the maximum', () => {
  const lifeArmour = 'steel_breastplate@3#life2.life2'
  function dressed() {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const hero = game.parties[0].members[0]
    hero.equipment.armor = itemById(lifeArmour)!
    hero.hp = maxHp(hero)
    const place: ItemPlace = { from: 'worn', party: 'party_1', member: 0, slot: 'armor', itemId: lifeArmour }
    return { game, hero, place }
  }

  it('replaceAt with plain armour keeps a full hero full at the lower maximum', () => {
    const { game, hero, place } = dressed()
    replaceAt(game, place, itemById('steel_breastplate@3')!)
    expect(hero.hp).toBe(maxHp(hero))
  })

  it('removeAt keeps a full hero full at the lower maximum', () => {
    const { game, hero, place } = dressed()
    const runed = maxHp(hero)
    removeAt(game, place)
    expect(maxHp(hero)).toBe(runed - 16)
    expect(hero.hp).toBe(runed - 16)
  })
})

describe('a place names its party', () => {
  it('is stale when its party is unknown', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const sword = game.parties[0].members[0].equipment.mainHand!
    const place: ItemPlace = { from: 'worn', party: 'party_1', member: 0, slot: 'mainHand', itemId: sword.id }
    expect(itemAt(game, place)).toBe(sword)
    expect(itemAt(game, { ...place, party: 'party_9' })).toBeNull()
  })

  it('lists a party’s places, each carrying the party’s id', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const party = game.parties[0]
    party.baggage.push(itemById('yew_bow')!)
    const places = allPlaces(game, party)
    expect(places.length).toBeGreaterThan(3)
    expect(places.every(({ place }) => place.party === party.id)).toBe(true)
    expect(places.at(-1)!.place).toEqual({ from: 'baggage', party: 'party_1', index: 0, itemId: 'yew_bow' })
    expect(allPlaces(game, party, false).some(({ place }) => place.from === 'worn')).toBe(false)
  })
})

describe('equipFromPack', () => {
  const packPlace = (index: number, itemId: string): ItemPlace => ({ from: 'backpack', party: 'party_1', member: 0, index, itemId })

  it('swaps the worn item into the pack space', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const hero = game.parties[0].members[0]
    const sword = hero.equipment.mainHand!
    hero.backpack[2] = itemById('yew_bow')!
    expect(equipFromPack(game, packPlace(2, 'yew_bow'))).toBeNull()
    expect(hero.equipment.mainHand!.id).toBe('yew_bow')
    expect(hero.backpack[2]).toBe(sword)
  })

  it('stows the off hand for a two-hander, into the baggage when the pack is full', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const hero = game.parties[0].members[0]
    const shield = hero.equipment.offHand!
    hero.backpack.fill(itemById('yew_bow')!)
    hero.backpack[0] = itemById('iron_greatsword')!
    expect(equipFromPack(game, packPlace(0, 'iron_greatsword'))).toBeNull()
    expect(hero.equipment.offHand).toBeUndefined()
    expect(game.parties[0].baggage).toEqual([shield])
    const roomy = newGame(undefined, null, 1, 'Hearthold')
    const other = roomy.parties[0].members[0]
    other.backpack.fill(null)
    other.backpack[0] = itemById('iron_greatsword')!
    expect(equipFromPack(roomy, packPlace(0, 'iron_greatsword'))).toBeNull()
    expect(other.backpack.filter(Boolean).length).toBe(2)
    expect(roomy.parties[0].baggage).toEqual([])
  })

  it('moves hit points by share when a Life item goes on', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const hero = game.parties[0].members[0]
    hero.hp = maxHp(hero)
    const before = maxHp(hero)
    hero.backpack[1] = itemById('steel_breastplate@3#life2.life2')!
    expect(equipFromPack(game, packPlace(1, 'steel_breastplate@3#life2.life2'))).toBeNull()
    expect(maxHp(hero)).toBeGreaterThan(before)
    expect(hero.hp).toBe(maxHp(hero))
  })

  it('refuses a stale place and a non-pack place, changing nothing', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const hero = game.parties[0].members[0]
    hero.backpack[2] = itemById('yew_bow')!
    const before = structuredClone(game)
    expect(equipFromPack(game, packPlace(2, 'nothing'))).toBe(STALE)
    expect(equipFromPack(game, { ...packPlace(2, 'yew_bow'), party: 'party_9' })).toBe(STALE)
    expect(equipFromPack(game, { from: 'baggage', party: 'party_1', index: 0, itemId: 'yew_bow' })).toBe('Only an item in a pack can be put on.')
    expect(equipFromPack(game, { from: 'worn', party: 'party_1', member: 0, slot: 'mainHand', itemId: hero.equipment.mainHand!.id })).toBe('Only an item in a pack can be put on.')
    expect(game).toEqual(before)
  })
})
