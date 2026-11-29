import { EXCHANGE_GOLD_PER_RANK } from '../game/tradingPost.ts'
import { parseRuneKey, pouchCount, pouchKeys, runeKey, runeLabel, type Pouch, type RuneId, type RuneKey } from '../inventory/runes.ts'

/**
 * The trading post's rune exchange in words, Phaser-free: which held runes
 * can go with the one picked, and the confirm line. Whether it can be done is
 * `exchangeRuneRefusal`'s (tradingPost.ts).
 */

/** The held runes of `give`'s rank, in the pouch's order; `give` itself only while two of it are held. */
export function exchangePartners(pouch: Pouch, give: RuneKey): RuneKey[] {
  const rank = parseRuneKey(give)?.rank
  return pouchKeys(pouch).filter((key) => parseRuneKey(key)!.rank === rank && (key !== give || pouchCount(pouch, key) >= 2))
}

const words = (give: RuneKey, other: RuneKey, take: RuneId) => {
  const { rank } = parseRuneKey(give)!
  return { pair: `${runeLabel(give)} and ${runeLabel(other)} for ${runeLabel(runeKey(take, rank))}`, gold: EXCHANGE_GOLD_PER_RANK * rank }
}

/** The confirm line: "Exchange Mind II and Mind II for Ember II: 10 gold". */
export function exchangeLine(give: RuneKey, other: RuneKey, take: RuneId): string {
  const { pair, gold } = words(give, other, take)
  return `Exchange ${pair}: ${gold} gold`
}

/** Once done: "Exchanged Mind II and Mind II for Ember II for 10 gold." */
export function exchangedLine(give: RuneKey, other: RuneKey, take: RuneId): string {
  const { pair, gold } = words(give, other, take)
  return `Exchanged ${pair} for ${gold} gold.`
}
