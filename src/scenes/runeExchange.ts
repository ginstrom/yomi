import { EXCHANGE_GOLD_PER_RANK } from '../game/tradingPost.ts'
import { parseRuneKey, pouchCount, pouchKeys, runeKey, runeName, type Pouch, type RuneId, type RuneKey } from '../inventory/runes.ts'

/**
 * The trading post's rune exchange in words, Phaser-free: which held runes
 * can go with the one picked, and the confirm line. Whether it can be done is
 * `exchangeRuneRefusal`'s (tradingPost.ts).
 */

/** The exchange's pickers lay out two buttons a row: "Greater Ember" at the normal size needs more than a third of the details column. */
export const PICK_COLUMNS = 2
/** The width of a letter of the 11 px monospace a picker button is drawn in, rounded up. */
export const PICK_CHAR_W = 7

/** A picker button's label: the rune's name without the word Rune ("Greater Ember", "Storm"), as the heading above it already says what is picked. */
export function pickLabel(key: RuneKey): string {
  return runeName(key).replace(/ Rune$/, '')
}

/** The held runes of `give`'s rank, in the pouch's order; `give` itself only while two of it are held. */
export function exchangePartners(pouch: Pouch, give: RuneKey): RuneKey[] {
  const rank = parseRuneKey(give)?.rank
  return pouchKeys(pouch).filter((key) => parseRuneKey(key)!.rank === rank && (key !== give || pouchCount(pouch, key) >= 2))
}

const words = (give: RuneKey, other: RuneKey, take: RuneId) => {
  const { rank } = parseRuneKey(give)!
  return { pair: `${runeName(give)} and ${runeName(other)} for ${runeName(runeKey(take, rank))}`, gold: EXCHANGE_GOLD_PER_RANK * rank }
}

/** The confirm line: "Exchange Mind Rune and Mind Rune for Ember Rune: 10 gold". */
export function exchangeLine(give: RuneKey, other: RuneKey, take: RuneId): string {
  const { pair, gold } = words(give, other, take)
  return `Exchange ${pair}: ${gold} gold`
}

/** Once done: "Exchanged Mind Rune and Mind Rune for Ember Rune for 10 gold." */
export function exchangedLine(give: RuneKey, other: RuneKey, take: RuneId): string {
  const { pair, gold } = words(give, other, take)
  return `Exchanged ${pair} for ${gold} gold.`
}
