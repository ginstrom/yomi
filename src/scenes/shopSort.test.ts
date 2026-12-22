import { expect, it } from 'vitest'
import { IRON_GREATSWORD, type Item } from '../inventory/inventory.ts'
import { sortedStock, type SortKey } from './shopSort.ts'

const weapon = (sides: number): Item => ({ ...IRON_GREATSWORD, stats: { damage: { count: 1, sides, bonus: 0 } } })
const rows = [
  { label: 'Rune', kind: 'rune', price: 3 },
  { label: 'Sword', kind: 'item', price: 2, item: weapon(7) },
  { label: 'Blade', kind: 'item', price: 4, item: weapon(8) },
]
const names = (key: SortKey, descending = false) => sortedStock(rows, { key, descending }).map(r => r.label)

it('compares expected damage without rounding and always lists non-weapons last', () => {
  expect(names('Damage', true)).toEqual(['Blade', 'Sword', 'Rune'])
  expect(names('Damage')).toEqual(['Sword', 'Blade', 'Rune'])
})

it('orders by name, type and price without changing the stock', () => {
  expect(names('Name')).toEqual(['Blade', 'Rune', 'Sword'])
  expect(names('Type').indexOf('Rune')).not.toBe(1)
  expect(names('Price', true)).toEqual(['Blade', 'Rune', 'Sword'])
  expect(rows[0].label).toBe('Rune')
})
