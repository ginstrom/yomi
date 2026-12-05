import type { Expedition } from '../game/expedition.ts'
import type { GameState } from '../game/gameState.ts'
import { itemAt, placeKey, type ItemPlace } from '../game/itemPlace.ts'
import { sellables } from '../game/tradingPost.ts'
import { EQUIPMENT_SLOT_ORDER, type Item } from '../inventory/inventory.ts'

/**
 * The trading post's Sell tab in words, Phaser-free: the gear lines (baggage,
 * packs, worn), the filters, the queue of places to sell and its warning. What
 * sells and for how much is tradingPost.ts's; this only orders and words it.
 */

/** A line of the Sell tab: a place, its item, what the post pays, who has it and who wears it. */
export interface SaleLine {
  /** `placeKey(place)`. */
  key: string
  place: ItemPlace
  item: Item
  price: number
  /** "baggage", "Aldric's pack" or "worn by Aldric". */
  owner: string
  /** The wearer's name for a worn line, else null. */
  wearer: string | null
}

/** Every gear line: the baggage (by index), then member by member their pack (by index) and what they wear (paperdoll order). */
export function saleLines(game: GameState, party: Expedition): SaleLine[] {
  const all = sellables(game, party, true)
  const make = (entry: (typeof all)[number]): SaleLine => {
    const { place, item, price } = entry
    const name = place.from === 'baggage' ? '' : party.members[place.member].name
    return {
      key: placeKey(place),
      place,
      item,
      price,
      owner: place.from === 'baggage' ? 'baggage' : place.from === 'worn' ? `worn by ${name}` : `${name}'s pack`,
      wearer: place.from === 'worn' ? name : null,
    }
  }
  const lines = all.map(make)
  const placed = (from: ItemPlace['from'], member?: number) =>
    lines.filter((l) => l.place.from === from && (member === undefined || (l.place.from !== 'baggage' && l.place.member === member)))
  const worn = (member: number) =>
    placed('worn', member).sort((a, b) => slotOf(a) - slotOf(b))
  return [...placed('baggage'), ...party.members.flatMap((_, m) => [...placed('backpack', m), ...worn(m)])]
}

const slotOf = (line: SaleLine) => (line.place.from === 'worn' ? EQUIPMENT_SLOT_ORDER.indexOf(line.place.slot) : -1)

export type SellFilter = 'all' | 'baggage' | 'materials' | 'runes' | { member: number }

/** The gear lines a filter shows: all; the baggage's; a member's pack and worn; none under 'materials' or 'runes'. */
export function filterLines(lines: readonly SaleLine[], filter: SellFilter): SaleLine[] {
  if (filter === 'all') return [...lines]
  if (filter === 'baggage') return lines.filter((l) => l.place.from === 'baggage')
  if (typeof filter === 'object') return lines.filter((l) => l.place.from !== 'baggage' && l.place.member === filter.member)
  return []
}

/** The words right of a list line: "baggage", "<name>" (a pack item) or "worn · <name>". */
export function listTag(line: SaleLine): string {
  if (line.wearer) return `worn · ${line.wearer}`
  return line.place.from === 'baggage' ? 'baggage' : line.owner.replace(/'s pack$/, '')
}

/** Adds `place` at the end, or takes it out if a place of the same `placeKey` is queued. */
export function toggleQueued(queue: readonly ItemPlace[], place: ItemPlace): ItemPlace[] {
  const key = placeKey(place)
  return queue.some((q) => placeKey(q) === key) ? queue.filter((q) => placeKey(q) !== key) : [...queue, place]
}

/** Keeps the places `itemAt` still finds; `dropped` counts the rest. */
export function pruneQueue(game: GameState, queue: readonly ItemPlace[]): { kept: ItemPlace[]; dropped: number } {
  const kept = queue.filter((place) => itemAt(game, place))
  return { kept, dropped: queue.length - kept.length }
}

/** The lines of the queued places, in queue order. */
export function queuedLines(lines: readonly SaleLine[], queue: readonly ItemPlace[]): SaleLine[] {
  return queue.flatMap((place) => lines.filter((l) => l.key === placeKey(place)))
}

export const queueTotal = (lines: readonly SaleLine[]): number => lines.reduce((sum, l) => sum + l.price, 0)

const WARNING_LINES = 6

/** "<wearer> loses the <item>." for each worn line in order; past 6, the first 6 and "…and N more." */
export function wornWarning(lines: readonly SaleLine[]): string[] {
  const worn = lines.filter((l) => l.wearer).map((l) => `${l.wearer} loses the ${l.item.name}.`)
  return worn.length > WARNING_LINES ? [...worn.slice(0, WARNING_LINES), `…and ${worn.length - WARNING_LINES} more.`] : worn
}

const items = (n: number): string => (n === 1 ? '1 item' : `${n} items`)

/** "Sold 4 items for 84 gold." ("1 item"). */
export const saleMessage = (count: number, gold: number): string => `Sold ${items(count)} for ${gold} gold.`

/** "The sale lost 2 items that moved." ("1 item"). */
export const lostMessage = (dropped: number): string => `The sale lost ${items(dropped)} that moved.`

/**
 * The widths of a filter row `total` wide, a button for each of `needs`: equal shares, but a fixed label (its
 * width in `needs`) too wide for its share takes what it needs and the rest share what is left, so a word such as
 * "Materials" is never cut; a null (a hero's name, cut with an ellipsis) only ever shares.
 */
export function filterWidths(total: number, needs: ReadonlyArray<number | null>): number[] {
  const taken = new Set<number>()
  let share = total / needs.length
  for (;;) {
    const more = needs.flatMap((need, i) => (need !== null && !taken.has(i) && need > share ? [i] : []))
    if (!more.length) break
    for (const i of more) taken.add(i)
    if (taken.size === needs.length) break
    const used = [...taken].reduce((sum, i) => sum + needs[i]!, 0)
    share = (total - used) / (needs.length - taken.size)
  }
  return needs.map((need, i) => (taken.has(i) ? need! : share))
}
