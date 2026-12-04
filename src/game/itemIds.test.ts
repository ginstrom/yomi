import { describe, expect, it } from 'vitest'
import type { Item } from '../inventory/inventory.ts'
import { itemById } from '../inventory/inventory.ts'
import { GEAR } from './bandits.ts'
import { readyMadeParty } from './party.ts'
import { newWorld } from './worldMap.ts'

/** The ids of `items` that `itemById` does not give back as the very same item: a save holding one cannot load. */
function unresolved(items: readonly Item[]): string[] {
  return items.filter((item) => itemById(item.id) !== item).map((item) => item.id)
}

describe('items resolve by their id', () => {
  it('every world reward does', () => {
    const loot = newWorld(1).locations.flatMap((location) => ('loot' in location ? location.loot : []))
    expect(loot.length).toBeGreaterThan(0)
    expect(unresolved(loot)).toEqual([])
  })

  it('every item the starting party carries does', () => {
    const carried = readyMadeParty().flatMap((member) => [...Object.values(member.equipment), ...member.backpack])
    expect(unresolved(carried.filter((item): item is Item => !!item))).toEqual([])
  })

  it('every id in a bandit role\'s gear does', () => {
    const ids = Object.values(GEAR).flatMap((gear) => [gear.mainHand, gear.offHand, gear.armor].flatMap((tiers) => tiers ?? []))
    expect(ids.length).toBeGreaterThan(0)
    expect(ids.filter((id) => itemById(id)?.id !== id)).toEqual([])
  })
})
