import { describe, expect, it } from 'vitest'
import { newGame } from '../game/gameState.ts'
import { placeKey, removeAt, type ItemPlace } from '../game/itemPlace.ts'
import { EQUIPMENT_SLOT_ORDER, itemById } from '../inventory/inventory.ts'
import {
  filterLines,
  filterWidths,
  listTag,
  lostMessage,
  pruneQueue,
  queuedLines,
  queueTotal,
  saleLines,
  saleMessage,
  toggleQueued,
  wornWarning,
  type SaleLine,
} from './sellQueue.ts'

function setup() {
  const game = newGame(undefined, null, 1, 'Hearthold')
  const party = game.parties[0]
  party.baggage.push(itemById('iron_sword')!, itemById('iron_shortsword')!)
  party.members[0].backpack[0] = itemById('iron_sword')!
  party.members[1].backpack[0] = itemById('iron_shortsword')!
  return { game, party }
}

describe('saleLines', () => {
  it('lists the baggage, then each member pack and worn gear, with owner words', () => {
    const { game, party } = setup()
    const lines = saleLines(game, party)
    expect(lines.slice(0, 2).map((l) => l.owner)).toEqual(['baggage', 'baggage'])
    expect(lines.slice(0, 2).map((l) => l.key)).toEqual(['baggage:0', 'baggage:1'])
    const first = lines.slice(2)
    const a = party.members[0].name
    const b = party.members[1].name
    expect(first[0].owner).toBe(`${a}'s pack`)
    const worn0 = first.filter((l) => l.owner === `worn by ${a}`)
    expect(worn0.length).toBeGreaterThan(0)
    expect(first.findIndex((l) => l.owner === `${b}'s pack`)).toBeGreaterThan(first.indexOf(worn0[worn0.length - 1]))
    const order: string[] = EQUIPMENT_SLOT_ORDER
    const slots = worn0.map((l) => (l.place.from === 'worn' ? l.place.slot : ''))
    expect(slots).toEqual([...slots].sort((x, y) => order.indexOf(x) - order.indexOf(y)))
    for (const l of lines) {
      expect(l.key).toBe(placeKey(l.place))
      expect(l.wearer).toBe(l.place.from === 'worn' ? party.members[l.place.member].name : null)
    }
  })
})

describe('filters and tags', () => {
  it('shows all, the baggage, a member (pack and worn), and no gear for materials or runes', () => {
    const { game, party } = setup()
    const lines = saleLines(game, party)
    expect(filterLines(lines, 'all')).toEqual(lines)
    expect(filterLines(lines, 'baggage').every((l) => l.place.from === 'baggage')).toBe(true)
    expect(filterLines(lines, 'baggage')).toHaveLength(2)
    const m1 = filterLines(lines, { member: 1 })
    expect(m1.length).toBeGreaterThan(1)
    expect(m1.every((l) => l.place.from !== 'baggage' && l.place.member === 1)).toBe(true)
    expect(m1.some((l) => l.place.from === 'backpack')).toBe(true)
    expect(m1.some((l) => l.place.from === 'worn')).toBe(true)
    expect(filterLines(lines, 'materials')).toEqual([])
    expect(filterLines(lines, 'runes')).toEqual([])
  })

  it('tags baggage, a pack item by name and a worn one with its wearer', () => {
    const { game, party } = setup()
    const lines = saleLines(game, party)
    const name = party.members[0].name
    expect(listTag(lines[0])).toBe('baggage')
    expect(listTag(lines.find((l) => l.owner === `${name}'s pack`)!)).toBe(name)
    expect(listTag(lines.find((l) => l.owner === `worn by ${name}`)!)).toBe(`worn · ${name}`)
  })
})

describe('the queue', () => {
  it('toggles a place in and out, keeping queue order', () => {
    const { game, party } = setup()
    const [a, b] = saleLines(game, party).map((l) => l.place)
    let queue = toggleQueued([], b)
    queue = toggleQueued(queue, a)
    expect(queue.map(placeKey)).toEqual([placeKey(b), placeKey(a)])
    expect(toggleQueued(queue, b).map(placeKey)).toEqual([placeKey(a)])
  })

  it('prunes places whose item moved and counts them', () => {
    const { game, party } = setup()
    const places: ItemPlace[] = saleLines(game, party)
      .slice(0, 2)
      .map((l) => l.place)
    removeAt(game, places[1])
    const { kept, dropped } = pruneQueue(game, places)
    expect(dropped).toBe(1)
    expect(kept.map(placeKey)).toEqual([placeKey(places[0])])
  })

  it('drops later baggage places that shift after an earlier index is removed', () => {
    const { game, party } = setup()
    const places = saleLines(game, party)
      .slice(0, 2)
      .map((l) => l.place)
    removeAt(game, places[0])
    const { kept, dropped } = pruneQueue(game, places)
    expect(kept).toEqual([])
    expect(dropped).toBe(2)
  })

  it('returns the queued lines in queue order and totals them', () => {
    const { game, party } = setup()
    const lines = saleLines(game, party)
    const queue = [lines[3].place, lines[0].place]
    const queued = queuedLines(lines, queue)
    expect(queued.map((l) => l.key)).toEqual([lines[3].key, lines[0].key])
    expect(queueTotal(queued)).toBe(lines[3].price + lines[0].price)
    expect(queueTotal([])).toBe(0)
  })
})

describe('words', () => {
  const worn = (i: number): SaleLine =>
    ({ key: `worn:${i}`, item: { name: `Blade ${i}` }, wearer: 'Aldric', price: 1, owner: '', place: {} }) as unknown as SaleLine

  it('warns of each worn item, capping at six lines', () => {
    expect(wornWarning([])).toEqual([])
    expect(wornWarning([worn(1), { ...worn(2), wearer: null }])).toEqual(['Aldric loses the Blade 1.'])
    const many = wornWarning(Array.from({ length: 8 }, (_, i) => worn(i)))
    expect(many).toHaveLength(7)
    expect(many[0]).toBe('Aldric loses the Blade 0.')
    expect(many[6]).toBe('…and 2 more.')
  })

  it('words the sale and the loss, singular and plural', () => {
    expect(saleMessage(4, 84)).toBe('Sold 4 items for 84 gold.')
    expect(saleMessage(1, 5)).toBe('Sold 1 item for 5 gold.')
    expect(lostMessage(2)).toBe('The sale lost 2 items that moved.')
    expect(lostMessage(1)).toBe('The sale lost 1 item that moved.')
  })
})

describe('filterWidths', () => {
  it('shares the row equally while every fixed label fits its share', () => {
    expect(filterWidths(700, [30, 60, null, null, null, 70, 40])).toEqual(Array(7).fill(100))
  })

  it('gives a fixed label too wide for its share what it needs, the hero buttons sharing what is left', () => {
    // Ten across 670 is 67 each; Materials needs 72, so the six heroes and the other three fixed share 598.
    const widths = filterWidths(670, [30, 60, null, null, null, null, null, null, 72, 40])
    expect(widths[8]).toBe(72)
    expect(widths.reduce((a, b) => a + b, 0)).toBeCloseTo(670)
    for (const [i, need] of [30, 60, null, null, null, null, null, null, 72, 40].entries()) if (need !== null) expect(widths[i]).toBeGreaterThanOrEqual(need)
    expect(new Set(widths.filter((_, i) => i >= 2 && i <= 7)).size).toBe(1)
  })

  it('takes a second fixed label that no longer fits once the first has taken its need', () => {
    // 4 across 200 is 50; the 90 takes its need, leaving 110 for three (36.7), under the second's 45.
    expect(filterWidths(200, [90, 45, null, null])).toEqual([90, 45, 32.5, 32.5])
  })
})
