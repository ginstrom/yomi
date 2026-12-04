/** The careful party's rune errands: exchanging runes for sockets, buying, fusing and embedding. */
import { craftTier } from '../../src/game/crafting.ts'
import { type Expedition } from '../../src/game/expedition.ts'
import { type GameState } from '../../src/game/gameState.ts'
import { type Item } from '../../src/inventory/inventory.ts'
import { RANKS, RUNE_IDS, parseRuneKey, pouchCount, pouchKeys, runeFits, runeKey, slotClass, socketsOf, type RuneId, type RuneKey, type SlotClass } from '../../src/inventory/runes.ts'
import { embed, fuse, fuseCost, fuseRefusal, embedCost } from '../../src/game/runecraft.ts'
import { EXCHANGE_GOLD_PER_RANK, buyRune, buyRuneRefusal, exchangeRuneRefusal, exchangeRunes, runePrice, runeWares } from '../../src/game/tradingPost.ts'
import { WORN_SLOTS } from './gear.ts'

/** The careful party's rune order by where the rune sits; the ward of the next ring's element waits for a ring of one element (stage 9). */
export const RUNE_ORDER: Record<SlotClass, readonly RuneId[]> = {
  weapon: ['ember', 'storm', 'stone'],
  shield: ['stone', 'life'],
  armour: ['stone', 'life'],
}

/** The rune of the pouch, less what is claimed, that the order puts in `item` next: the first kind that fits and is held, at the highest rank held. */
function nextRune(item: Item, kinds: readonly RuneId[], held: (key: RuneKey) => number): RuneKey | null {
  for (const id of kinds) {
    if (!runeFits(id, item)) continue
    for (const rank of [...RANKS].reverse()) if (held(runeKey(id, rank)) > 0) return runeKey(id, rank)
  }
  return null
}

/** The rune kinds no `RUNE_ORDER` list holds, which the careful party never embeds: its runes to exchange (stage 13). */
export const UNUSED_RUNES: readonly RuneId[] = RUNE_IDS.filter((id) => !Object.values(RUNE_ORDER).some((kinds) => kinds.includes(id)))

/** Two held runes of `UNUSED_RUNES` of the highest rank that has two, in `RUNE_IDS` order, or null. */
function unusedPair(game: GameState): [RuneKey, RuneKey] | null {
  for (const rank of [...RANKS].reverse()) {
    const held = UNUSED_RUNES.flatMap((id) => Array<RuneKey>(pouchCount(game.runes, runeKey(id, rank))).fill(runeKey(id, rank)))
    if (held.length >= 2) return [held[0], held[1]]
  }
  return null
}

/**
 * At a workshop, before the fusing (stage 13, S13-R8): for each empty socket of each member's weapon, shield and
 * armour, in `WORN_SLOTS` order, that the pouch (less what earlier sockets claimed) cannot fill, exchanges at the
 * post two runes of `UNUSED_RUNES` of the highest rank held in pairs for one of that rank of the first kind of
 * `RUNE_ORDER` that fits, while `exchangeRuneRefusal` allows. Runes are exchanged only for a socket's need.
 */
export function exchangeForSockets(game: GameState, party: Expedition): { exchanged: number; gold: number } {
  const done = { exchanged: 0, gold: 0 }
  const claimed: Partial<Record<RuneKey, number>> = {}
  const unclaimed = (key: RuneKey) => pouchCount(game.runes, key) - (claimed[key] ?? 0)
  for (const hero of party.members) {
    for (const slot of WORN_SLOTS) {
      const item = hero.equipment[slot]
      if (!item) continue
      const kinds = RUNE_ORDER[slotClass(slot)]
      for (let empty = socketsOf(item) - (item.runes?.length ?? 0); empty > 0; empty--) {
        let key = nextRune(item, kinds, unclaimed)
        if (!key) {
          const kind = kinds.find((id) => runeFits(id, item))
          const give = unusedPair(game)
          if (!kind || !give || exchangeRuneRefusal(game, party, give, kind) !== null) continue
          const { rank } = parseRuneKey(give[0])!
          exchangeRunes(game, party, give, kind)
          done.exchanged++
          done.gold += EXCHANGE_GOLD_PER_RANK * rank
          key = runeKey(kind, rank)
        }
        claimed[key] = (claimed[key] ?? 0) + 1
      }
    }
  }
  return done
}

/**
 * At a workshop: exchanges unused runes for the sockets' needs (`exchangeForSockets`); fuses every Lesser triple
 * it may; buys, for each empty socket of each member's weapon, shield and armour that the pouch cannot fill, a
 * Lesser rune of the first kind of `RUNE_ORDER` the post sells; then embeds by `RUNE_ORDER`, a kind's highest rank
 * first, until a socket is refused. Nothing in the field: embedding there would cost days, so no socket needs a rune.
 */
export function runecraftGear(game: GameState, party: Expedition): { embedded: number; fused: number; bought: number; exchanged: number; gold: number } {
  const done = { embedded: 0, fused: 0, bought: 0, exchanged: 0, gold: 0 }
  const { world } = game
  if (craftTier(world, party) === 'field') return done
  const exchanged = exchangeForSockets(game, party)
  done.exchanged = exchanged.exchanged
  done.gold += exchanged.gold
  // Each rank in turn, from the Lesser up, so that a rune fused to rank 2 may be fused again where the workshop allows.
  for (const rank of RANKS) {
    for (const key of pouchKeys(game.runes)) {
      if (!key.endsWith(String(rank))) continue
      while (fuseRefusal(game, party, key) === null) {
        done.gold += fuseCost(key).gold ?? 0
        fuse(game, party, key)
        done.fused++
      }
    }
  }
  const sold = runeWares(world)
  const claimed: Partial<Record<RuneKey, number>> = {}
  const unclaimed = (key: RuneKey) => pouchCount(game.runes, key) - (claimed[key] ?? 0)
  for (const hero of party.members) {
    for (const slot of WORN_SLOTS) {
      const item = hero.equipment[slot]
      if (!item) continue
      const kinds = RUNE_ORDER[slotClass(slot)]
      for (let empty = socketsOf(item) - (item.runes?.length ?? 0); empty > 0; empty--) {
        let key = nextRune(item, kinds, unclaimed)
        if (!key) {
          const kind = kinds.find((id) => runeFits(id, item) && sold.includes(runeKey(id, 1)))
          if (!kind || buyRuneRefusal(game, party, runeKey(kind, 1)) !== null) continue
          key = runeKey(kind, 1)
          buyRune(game, party, key)
          done.bought++
          done.gold += runePrice(key)
        }
        claimed[key] = (claimed[key] ?? 0) + 1
      }
    }
  }
  for (const [member, hero] of party.members.entries()) {
    for (const slot of WORN_SLOTS) {
      for (let item = hero.equipment[slot]; item && (item.runes?.length ?? 0) < socketsOf(item); item = hero.equipment[slot]) {
        const key = nextRune(item, RUNE_ORDER[slotClass(slot)], (k) => pouchCount(game.runes, k))
        if (!key || embed(game, { from: 'worn', party: party.id, member, slot, itemId: item.id }, key).refusal !== null) break
        done.embedded++
        done.gold += embedCost(key).gold ?? 0
      }
    }
  }
  return done
}
