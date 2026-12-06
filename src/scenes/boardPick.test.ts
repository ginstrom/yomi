import { describe, expect, it } from 'vitest'
import { pickedHex } from './boardPick.ts'

const floor = { q: 3, r: 2 }
const goblin = { at: { q: 3, r: 3 }, feetY: 120 }
const troll = { at: { q: 4, r: 4 }, feetY: 156 }

describe('pickedHex', () => {
  it('picks the floor hex where no figure is drawn under the pointer, an empty hex included', () => {
    expect(pickedHex(floor, [])).toEqual(floor)
    expect(pickedHex(null, [])).toBeNull()
  })

  it('picks the unit whose figure the pointer is on, though its head reaches over the hex behind (#31)', () => {
    expect(pickedHex(floor, [goblin])).toEqual(goblin.at)
    expect(pickedHex(null, [goblin])).toEqual(goblin.at)
  })

  it('picks the front-most of overlapping figures, the one drawn over the others', () => {
    expect(pickedHex(floor, [goblin, troll])).toEqual(troll.at)
    expect(pickedHex(floor, [troll, goblin])).toEqual(troll.at)
  })
})
