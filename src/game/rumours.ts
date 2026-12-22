import { hexDistance, type Hex } from '../grid/hex.ts'
import { BLIGHT_NAMES, blightAt, boardIndex, cleanseRadius } from './blight.ts'
import { atEncampment, spend } from './buildings.ts'
import type { Expedition } from './expedition.ts'
import type { GameState } from './gameState.ts'
import { isContacted, isSilent, partnerById, raiders } from './trade.ts'
import { materialName, sites, siteYield, withArticle } from './territory.ts'
import { SOURCE_ID, encampment, encampmentName, midSentence, locationAt, routeTo, worldActive, type MonsterLocation, type WorldState } from './worldMap.ts'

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
  markNest(world, location)
  const home = encampment(world).position
  const words = `Travellers tell of ${nameWithArticle(location.name)} (threat ${location.threat}), ${hexDistance(home, location.position)} hexes ${directionWord(home, location.position)} of ${encampmentName(world)}.`
  return { location, words }
}

function markNest(world: WorldState, location: MonsterLocation): void {
  if (!world.sighted.includes(location.id)) world.sighted.push(location.id)
  const index = boardIndex(world.board, location.position)
  world.seen[index] = world.blight[index]
}

// Covers the two closest starting lairs even at Saltmere. Asking again
// brings the same news until the local lairs change.
export const FIELD_RADIUS = 16

export function fieldPartner(world: WorldState, party: Expedition) {
  const here = locationAt(world, party.position)
  return worldActive(world) && here?.kind === 'partner' && isContacted(world, here.id) && !isSilent(world, here.id) ? here : null
}

function stakes(world: WorldState, nest: MonsterLocation): string {
  const distance = (site: { position: Hex }) => hexDistance(nest.position, site.position)
  const nearby = sites(world)
    .filter((site) => site.kind === 'resource' && distance(site) <= FIELD_RADIUS)
    .sort((a, b) => distance(a) - distance(b))
  const affected = nearby.filter((site) => distance(site) <= cleanseRadius(nest.threat) && blightAt(world, site.position) > 0)
  const lines = (affected.length ? affected : nearby.slice(0, 1)).map((site) => {
    const level = BLIGHT_NAMES[blightAt(world, site.position)]
    const material = materialName(siteYield(world, site).material)
    const effect = affected.length ? 'victory reduces blight' : `${distance(site)} hexes ${directionWord(nest.position, site.position)} of lair`
    return `${site.name} (${material}, ${level}) · ${effect}`
  })
  for (const route of world.routes) {
    const partner = partnerById(world, route.partner)
    if (partner && raiders(world, route.road).includes(nest)) lines.push(`Raids the ${partner.name} road (${materialName(partner.good)})`)
  }
  return lines.join(' · ') || 'No nearby resource or threatened road.'
}

/** Mark both before routing so paths avoid the other lair, just as a map click will. */
export function hearFieldRumours(world: WorldState, party: Expedition): Rumour[] | string {
  const partner = fieldPartner(world, party)
  if (!partner) return 'Ask at a trade partner that is in contact and speaking.'
  const distance = (nest: MonsterLocation) => hexDistance(partner.position, nest.position)
  const nests = world.locations
    .filter((l): l is MonsterLocation => l.kind === 'monsters' && !l.source && l.id !== SOURCE_ID && distance(l) <= FIELD_RADIUS)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 2)
  if (!nests.length) return `${partner.name} has no word of nearby lairs.`
  for (const nest of nests) markNest(world, nest)
  return nests.map((nest) => {
    const days = routeTo(world, party, nest.position)?.length
    const walk = days ? `${days} ${days === 1 ? 'day' : 'days'}` : 'no known path'
    const words = `${nest.name} · threat ${nest.threat} · ${walk} ${directionWord(partner.position, nest.position)}\n${stakes(world, nest)}`
    return { location: nest, words }
  })
}
