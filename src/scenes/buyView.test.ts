import { describe, expect, it } from 'vitest'
import { equipFromBackpack } from '../character/character.ts'
import { newGame } from '../game/gameState.ts'
import { buyPrice } from '../game/tradingPost.ts'
import { EQUIPMENT_SLOT_ORDER, itemById } from '../inventory/inventory.ts'
import { boughtMessage, buyPreview, equippedMessage, recipients, wornStrip } from './buyView.ts'
import { wornComparison } from './forgeView.ts'

const game = () => newGame(undefined, null, 1, 'Hearthold')
const item = (id: string) => itemById(id)!

describe('recipients', () => {
  it('lists each member by index, then the baggage', () => {
    const party = game().parties[0]
    const list = recipients(party)
    expect(list.slice(0, -1)).toEqual(party.members.map((m, id) => ({ id, label: m.name })))
    expect(list[list.length - 1]).toEqual({ id: 'baggage', label: 'Baggage' })
  })
})

describe('buyPreview', () => {
  it('compares to what a member wears, or says nothing is worn, or shows stats for the baggage', () => {
    const member = game().parties[0].members[0]
    const sword = item('iron_sword')
    const priced = `Costs ${buyPrice(sword)} gold.`
    const worn = buyPreview(sword, member)
    expect(worn).toEqual([...wornComparison(member, sword), priced])
    expect(worn[0]).toMatch(/ wears the /)
    delete member.equipment.mainHand
    const bare = buyPreview(sword, member)
    expect(bare[0]).toBe(`${member.name} wears nothing there:`)
    expect(bare[bare.length - 1]).toBe(priced)
    const baggage = buyPreview(sword, null)
    expect(baggage[0]).not.toMatch(/wears/)
    expect(baggage[baggage.length - 1]).toBe(priced)
  })
})

describe('messages', () => {
  it('words a purchase into a pack or the baggage', () => {
    const member = game().parties[0].members[0]
    const sword = item('iron_sword')
    expect(boughtMessage(sword, 12, member)).toBe(`Bought the Iron Longsword for 12 gold. It is in ${member.name}'s pack.`)
    expect(boughtMessage(sword, 12, null)).toBe('Bought the Iron Longsword for 12 gold. It is in the baggage.')
  })

  function equip(setup: (c: ReturnType<typeof game>['parties'][0]['members'][0]) => void, ids: string[]) {
    const g = game()
    const member = g.parties[0].members[0]
    member.backpack.fill(null)
    setup(member)
    const before = { ...member.equipment }
    const ground: ReturnType<typeof item>[] = []
    member.backpack[0] = item(ids[0])
    equipFromBackpack(member, 0, ground)
    return { member, before, after: { ...member.equipment }, ground }
  }

  it('names the old item after a plain swap', () => {
    const { member, before, after } = equip((m) => (m.equipment.mainHand = item('iron_shortsword')), ['iron_sword'])
    expect(equippedMessage(member, before, after)).toBe(`${member.name} wears the Iron Longsword now; the Iron Shortsword is in the pack.`)
  })

  it('has no clause when nothing came off', () => {
    const { member, before, after } = equip((m) => delete m.equipment.mainHand, ['iron_sword'])
    expect(equippedMessage(member, before, after)).toBe(`${member.name} wears the Iron Longsword now.`)
  })

  it('names a stowed shield, in the pack or, when it fell, in the baggage', () => {
    const setup = (m: Parameters<Parameters<typeof equip>[0]>[0]) => {
      m.equipment.mainHand = item('iron_shortsword')
      m.equipment.offHand = item('oak_shield')
    }
    const a = equip(setup, ['iron_greatsword'])
    expect(equippedMessage(a.member, a.before, a.after)).toBe(
      `${a.member.name} wears the Iron Greatsword now; the Iron Shortsword is in the pack; the Oak Shield is in the pack.`,
    )
    expect(equippedMessage(a.member, a.before, a.after, ['oak_shield'])).toContain('the Oak Shield is in the baggage')
    expect(equippedMessage(a.member, a.before, a.after, ['oak_shield'])).toContain('the Iron Shortsword is in the pack')
    const twice = equippedMessage(a.member, a.before, a.after, ['oak_shield', 'oak_shield'])
    expect(twice.match(/in the baggage/g)).toHaveLength(1)
    expect(twice).toContain('the Iron Shortsword is in the pack')
  })
})

describe('wornStrip', () => {
  it('has the 11 slots in order with ids and the marked one', () => {
    const member = game().parties[0].members[0]
    const strip = wornStrip(member, 'mainHand')
    expect(strip.map((c) => c.slot)).toEqual(EQUIPMENT_SLOT_ORDER)
    expect(strip).toHaveLength(11)
    expect(strip.filter((c) => c.marked).map((c) => c.slot)).toEqual(['mainHand'])
    expect(strip.find((c) => c.slot === 'mainHand')!.itemId).toBe(member.equipment.mainHand?.id ?? null)
    expect(strip.find((c) => c.slot === 'head')!.itemId).toBe(member.equipment.head?.id ?? null)
    expect(wornStrip(member, null).some((c) => c.marked)).toBe(false)
  })
})
