import { gearChanges, type Character } from '../character/character.ts'
import type { Expedition } from '../game/expedition.ts'
import { buyPrice } from '../game/tradingPost.ts'
import { EQUIPMENT_SLOT_ORDER, type Equipment, type EquipmentSlot, type Item } from '../inventory/inventory.ts'
import { wornComparison } from './forgeView.ts'
import { statLines } from './gearCompare.ts'

/** The trading post's Buy tab in words, Phaser-free: who a purchase goes to, its preview and the messages. Prices and refusals are tradingPost.ts's. */

/** A member by index, or the baggage. */
export type Recipient = number | 'baggage'

/** Each member by name (id: its index), then the baggage. */
export function recipients(party: Expedition): Array<{ id: Recipient; label: string }> {
  return [...party.members.map((m, id) => ({ id: id as Recipient, label: m.name })), { id: 'baggage', label: 'Baggage' }]
}

/** Against what the member wears in the slot, or the item's stats for the baggage; the cost last. */
export function buyPreview(item: Item, member: Character | null): string[] {
  return [...(member ? wornComparison(member, item) : statLines(item)), `Costs ${buyPrice(item)} gold.`]
}

const where = (member: Character | null): string => (member ? `${member.name}'s pack` : 'the baggage')

/** "Bought the <item> for N gold. It is in <name>'s pack." or "… It is in the baggage." */
export const boughtMessage = (item: Item, price: number, member: Character | null): string =>
  `Bought the ${item.name} for ${price} gold. It is in ${where(member)}.`

/** "<name> wears the <new> now; the <old> is in the pack." One clause per item taken off; "in the baggage" for an id in `fell` (each used once). */
export function equippedMessage(member: Character, before: Equipment, after: Equipment, fell: readonly string[] = []): string {
  const changes = gearChanges(before, after)
  const put = changes.find((c) => c.to)
  const loose = [...fell]
  const clauses = changes
    .filter((c) => c.from && c.from.id !== put?.to?.id)
    .map((c) => {
      const i = loose.indexOf(c.from!.id)
      if (i >= 0) loose.splice(i, 1)
      return `the ${c.from!.name} is in the ${i >= 0 ? 'baggage' : 'pack'}`
    })
  return [`${member.name} wears the ${put?.to?.name ?? 'nothing'} now`, ...clauses].join('; ') + '.'
}

/** The 11 slots in paperdoll order: what the member wears there, and whether it is the selected one. */
export function wornStrip(member: Character, selectedSlot: EquipmentSlot | null): Array<{ slot: EquipmentSlot; itemId: string | null; marked: boolean }> {
  return EQUIPMENT_SLOT_ORDER.map((slot) => ({ slot, itemId: member.equipment[slot]?.id ?? null, marked: slot === selectedSlot }))
}
