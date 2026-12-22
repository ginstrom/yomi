import type { Item } from '../inventory/inventory.ts'

export const SORT_KEYS = ['Price', 'Name', 'Type', 'Damage'] as const
export type SortKey = typeof SORT_KEYS[number]
export interface ShopSort { key: SortKey; descending: boolean }

interface Line { sortName?: string; label: string; kind: string; price: number; item?: Item }

function damage(line: Line): number | undefined {
  const dice = line.item?.stats?.damage
  return dice && dice.count * (dice.sides + 1) / 2 + dice.bonus
}

const nameOf = (line: Line) => line.sortName ?? line.label
const typeOf = (line: Line) => line.item?.family ?? line.item?.slot ?? line.kind

/** Sort before taking the visible slice. Non-weapons follow weapons in either direction. */
export function sortedStock<T extends Line>(rows: T[], { key, descending }: ShopSort): T[] {
  return rows.toSorted((a, b) => {
    let delta: number
    switch (key) {
      case 'Price': delta = a.price - b.price; break
      case 'Name': delta = nameOf(a).localeCompare(nameOf(b)); break
      case 'Type': delta = typeOf(a).localeCompare(typeOf(b)); break
      case 'Damage': {
        const left = damage(a)
        const right = damage(b)
        if (left === undefined || right === undefined) return Number(left === undefined) - Number(right === undefined)
        delta = left - right
      }
    }
    return (descending ? -delta : delta) || nameOf(a).localeCompare(nameOf(b))
  })
}
