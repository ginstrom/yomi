import { hexDistance, type Hex } from '../grid/hex.ts'
import { boardIndex } from './blight.ts'
import { atEncampment, spend } from './buildings.ts'
import type { Expedition } from './expedition.ts'
import type { GameState } from './gameState.ts'
import { withArticle } from './territory.ts'
import { SOURCE_ID, encampment, encampmentName, midSentence, type MonsterLocation, type WorldState } from './worldMap.ts'

/**
 * Rumours (long-campaign stage 13): for `RUMOUR_GOLD` the trading post's
 * travellers tell of the monster location nearest the encampment that the
 * party has not sighted, never the Source. A rumour only sights it (`sighted`,
 * `seen`): no time passes, no random number is drawn and no event is
 * emitted, so it never stops a journey. Imported by the screens and the
 * simulator, never by `vision.ts` or `worldMap.ts` (the import cycles).
 */

/** What a rumour costs, in gold. */
export const RUMOUR_GOLD = 10

export interface Rumour {
  location: MonsterLocation
  words: string
}

/** The nearest monster location to the encampment that is not the Source and not yet sighted; ties by `world.locations` order; null if none. */
export function rumourTarget(world: WorldState): MonsterLocation | null {
  const home = encampment(world).position
  let best: MonsterLocation | null = null
  let bestDistance = Infinity
  for (const l of world.locations) {
    if (l.kind !== 'monsters' || l.source || l.id === SOURCE_ID || world.sighted.includes(l.id)) continue
    const distance = hexDistance(home, l.position)
    if (distance < bestDistance) {
      best = l
      bestDistance = distance
    }
  }
  return best
}

/** Why no rumour can be had now, or null when one can. */
export function rumourRefusal(game: GameState, party: Expedition): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return `The trading post is at ${encampmentName(world)}.`
  if (!rumourTarget(world)) return 'Travellers know of no nest you have not found.'
  if ((world.stock.gold ?? 0) < RUMOUR_GOLD) return `A rumour costs ${RUMOUR_GOLD} gold, more than the stock holds.`
  return null
}

const DIRECTIONS = ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'] as const
/** Lifts an exact half-way angle, which floating point can land a hair below, onto the next direction anticlockwise. */
const HALF_WAY_NUDGE = 1e-9

/** One of eight compass words, each covering a 45 degree sector: the word nearest `to` seen from `from`, north up as the map draws it (pointy-top hexes, rows growing downward); an exact half-way tie goes to the next direction anticlockwise. */
export function directionWord(from: Hex, to: Hex): string {
  const dq = to.q - from.q
  const dr = to.r - from.r
  const x = Math.sqrt(3) * (dq + dr / 2)
  const north = -1.5 * dr
  const turns = Math.atan2(north, x) / (Math.PI / 4)
  return DIRECTIONS[(((Math.floor(turns + 0.5 + HALF_WAY_NUDGE) % 8) + 8) % 8)]
}

/** A nest's name in the rumour: one that begins with "The" reads "the Grey Ruin", any other takes "a"/"an" ("a Goblin Brood"). */
function nameWithArticle(name: string): string {
  return /^the /i.test(name) ? midSentence(name) : withArticle(name)
}

/** Hears a rumour: returns why it cannot be had, or spends the gold, sights the nearest unsighted nest and says where it lies. */
export function hearRumour(game: GameState, party: Expedition): Rumour | string {
  const refusal = rumourRefusal(game, party)
  if (refusal) return refusal
  const { world } = game
  // `rumourRefusal` refused above when there is no target.
  const location = rumourTarget(world)!
  spend(world.stock, { gold: RUMOUR_GOLD })
  world.sighted.push(location.id)
  const index = boardIndex(world.board, location.position)
  world.seen[index] = world.blight[index]
  const home = encampment(world).position
  const words = `Travellers tell of ${nameWithArticle(location.name)} (threat ${location.threat}), ${hexDistance(home, location.position)} hexes ${directionWord(home, location.position)} of ${encampmentName(world)}.`
  return { location, words }
}
