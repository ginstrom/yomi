// Where the careful party goes next: the next target, and the improve, contact and tower errands that send a party out of its way.
import { blightAt, boardIndex, monsterStrength } from '../../src/game/blight.ts'
import { TOWER_COST, canAfford, nextImprovement, towerHexRefusal } from '../../src/game/buildings.ts'
import { GUARD_RADIUS, isContacted, partners, raiders, routeLimit } from '../../src/game/trade.ts'
import { presenceOf, type Expedition } from '../../src/game/expedition.ts'
import { daysToFall, sites } from '../../src/game/territory.ts'
import { ENCAMPMENT_ID, type MonsterLocation, type PartnerLocation, type QuietLocation, type WorldState } from '../../src/game/worldMap.ts'
import { HexBoard, hexDistance, type Hex } from '../../src/grid/hex.ts'
import { SOURCE_READY_LEVEL, NEAR_SOURCE, lowestLevel } from './record.ts'

/** How far the careful party goes out of its way, after a win, to improve a held site. */
export const IMPROVE_ERRAND_RADIUS = 6
/** A site under this many days to fall gets its fort before any nearer improvement. */
export const FORT_FIRST_DAYS = 30

/**
 * The held resource the careful party should raise a level after a win: of
 * those within `IMPROVE_ERRAND_RADIUS` whose next level the Lodge allows and
 * the stock affords, the nearest whose next level is a fort and which falls in
 * under `FORT_FIRST_DAYS` (with the party where it stands), else the nearest.
 * The encampment has its shrine instead. A tie goes to the first in `sites`.
 */
export function improveErrand(world: WorldState, party: Expedition): QuietLocation | null {
  const candidates = sites(world).filter((site) => {
    if (site.id === ENCAMPMENT_ID || !world.held.includes(site.id)) return false
    if (hexDistance(site.position, party.position) > IMPROVE_ERRAND_RADIUS) return false
    const next = nextImprovement(world, site)
    return next !== null && world.lodge >= next.lodge && canAfford(world.stock, next.cost)
  })
  const nearest = (among: QuietLocation[]) =>
    among.length === 0 ? null : among.reduce((a, b) => (hexDistance(party.position, b.position) < hexDistance(party.position, a.position) ? b : a))
  const presence = [presenceOf(party)]
  const forts = candidates.filter((site) => {
    if (nextImprovement(world, site)!.level !== 3) return false
    const days = daysToFall(world, presence, site)
    return days !== null && days < FORT_FIRST_DAYS
  })
  return nearest(forts) ?? nearest(candidates)
}

/** Whether some held site is threatened (a threatened watchtower does not count). */
export function heldThreatened(world: WorldState): boolean {
  return sites(world).some((site) => world.held.includes(site.id) && world.threatened.includes(site.id))
}

/** How far from the vanguard (or a lone party) an uncontacted trade partner may be for it to walk there first. */
export const CONTACT_DETOUR = 8

/**
 * The trade partner the vanguard walks to before its next nest: the nearest
 * uncontacted one within `CONTACT_DETOUR` of the party (ties in locations
 * order), none of `skip` (those it has walked to or given up on already);
 * none until the trading post allows routes (`routeLimit`, from level 4:
 * before that a contact is of no use, and the walks only move the early game),
 * and none while a held site is threatened.
 */
export function contactErrand(world: WorldState, party: Expedition, skip: ReadonlySet<string> = new Set()): PartnerLocation | null {
  if (routeLimit(world) === 0) return null
  if (heldThreatened(world)) return null
  const distance = (p: PartnerLocation) => hexDistance(party.position, p.position)
  const near = partners(world).filter((p) => !isContacted(world, p.id) && !skip.has(p.id) && distance(p) <= CONTACT_DETOUR)
  return near.length === 0 ? null : near.reduce((a, b) => (distance(b) < distance(a) ? b : a))
}

/** The nests raiding the open routes: `raiders` of each route, once each, in route order. */
export function routeRaiders(world: WorldState): MonsterLocation[] {
  const all: MonsterLocation[] = []
  for (const route of world.routes) for (const nest of raiders(world, route.road)) if (!all.includes(nest)) all.push(nest)
  return all
}

/** How far from where it won the careful party walks to raise a watchtower guarding a road. */
export const TOWER_ERRAND_RADIUS = 6

/**
 * Where the careful party raises a watchtower guarding a road, if the stock
 * affords one: the nearest hex within `TOWER_ERRAND_RADIUS` of the party that
 * takes a tower (`towerHexRefusal`) and lies within `GUARD_RADIUS` of a hex of
 * an open road that is tainted or blighted with no watchtower within
 * `GUARD_RADIUS` (parties leave, so they do not count); ties by board index.
 */
export function towerErrand(world: WorldState, party: Expedition): Hex | null {
  if (world.routes.length === 0 || !canAfford(world.stock, TOWER_COST)) return null
  const unguarded = world.routes.flatMap((route) => route.road).filter((at) => {
    const level = blightAt(world, at)
    return level >= 1 && level <= 2 && !world.towers.some((tower) => hexDistance(tower.position, at) <= GUARD_RADIUS)
  })
  if (unguarded.length === 0) return null
  const board = new HexBoard(world.board)
  const { q, r } = party.position
  let best: Hex | null = null
  const better = (h: Hex, than: Hex) => {
    const a = hexDistance(party.position, h)
    const b = hexDistance(party.position, than)
    return a < b || (a === b && boardIndex(world.board, h) < boardIndex(world.board, than))
  }
  for (let dq = -TOWER_ERRAND_RADIUS; dq <= TOWER_ERRAND_RADIUS; dq++) {
    for (let dr = Math.max(-TOWER_ERRAND_RADIUS, -dq - TOWER_ERRAND_RADIUS); dr <= Math.min(TOWER_ERRAND_RADIUS, -dq + TOWER_ERRAND_RADIUS); dr++) {
      const h = { q: q + dq, r: r + dr }
      if (!board.contains(h) || (best && !better(h, best))) continue
      if (!unguarded.some((at) => hexDistance(at, h) <= GUARD_RADIUS) || towerHexRefusal(world, h) !== null) continue
      best = h
    }
  }
  return best
}

/** With the Source far, nests of this threat or lower need no margin: the ready-made party starts at level 1 among them. */
export const CAREFUL_FREE_THREAT = 2
/** With the Source far, the levels the careful party keeps above a nest's threat while such a nest is left. */
export const CAREFUL_MARGIN = 1
/** The margin a far-Source party keeps over a nest's threat from `CAREFUL_FAR_FROM` on. */
export const CAREFUL_MARGIN_FAR = 2
/** The lowest nest threat at which the far-Source party keeps `CAREFUL_MARGIN_FAR`. */
export const CAREFUL_FAR_FROM = 9
export const carefulMargin = (threat: number): number => (threat >= CAREFUL_FAR_FROM ? CAREFUL_MARGIN_FAR : CAREFUL_MARGIN)

/**
 * Where a careful party goes next. First the nest pushing hardest on the held
 * site nearest to falling, if the party is up to its threat; then the nearest
 * nest raiding an open route (`routeRaiders`) that it is up to; then the
 * nearest nest it is up to (a threat no higher than its lowest level); if none,
 * with the Source far (above `NEAR_SOURCE`'s threat) the nearest of the lowest
 * threat left (stage 12 step 07), with it near the nearest of all; and the Source once every member has `readyLevel`
 * (`SOURCE_READY_LEVEL` unless told otherwise) or nothing else is left.
 * With the Source far, each of the first three choices is made among the nests
 * the party has a margin over (`carefulMargin`: 1 below threat 9, 2 from 9 on;
 * threat at most its lowest level less the margin, or at most
 * `CAREFUL_FREE_THREAT`) while such a nest is left, otherwise among all it is
 * up to; never with `--near-source`. It draws nothing.
 */
export function nextTarget(world: WorldState, party: Expedition, readyLevel = SOURCE_READY_LEVEL, taken: ReadonlySet<string> = new Set()): MonsterLocation | null {
  const members = party.members
  const all = world.locations.filter((l): l is MonsterLocation => l.kind === 'monsters')
  const source = all.find((l) => l.source) ?? null
  const every = all.filter((l) => !l.source)
  if (source && (every.length === 0 || lowestLevel(members) >= readyLevel)) return source
  // The nests a guard is after are left to it, unless they are all that is left.
  const free = every.filter((l) => !taken.has(l.id))
  const nests = free.length > 0 ? free : every
  const upTo = nests.filter((l) => l.threat <= Math.max(1, lowestLevel(members)))
  const far = source !== null && source.threat > NEAR_SOURCE.threat
  // With the Source far, the careful party keeps a margin over a nest's threat while such a nest is left.
  const careful = far ? upTo.filter((l) => l.threat <= CAREFUL_FREE_THREAT || l.threat <= lowestLevel(members) - carefulMargin(l.threat)) : upTo
  const pick = careful.length > 0 ? careful : upTo
  const threatened = sites(world)
    .filter((site) => world.threatened.includes(site.id))
    .map((site) => ({ site, days: daysToFall(world, [presenceOf(party)], site) ?? Infinity }))
    .sort((a, b) => a.days - b.days)
  for (const { site } of threatened) {
    const push = (l: MonsterLocation) => monsterStrength(l) - hexDistance(l.position, site.position)
    const pushing = pick.filter((l) => push(l) > 0)
    if (pushing.length > 0) return pushing.reduce((a, b) => (push(b) > push(a) ? b : a))
  }
  const near = (a: MonsterLocation, b: MonsterLocation) => (hexDistance(party.position, b.position) < hexDistance(party.position, a.position) ? b : a)
  const raiding = routeRaiders(world).filter((l) => pick.includes(l))
  if (raiding.length > 0) return raiding.reduce(near)
  // None at its level: with the Source far (above `NEAR_SOURCE`'s threat), the lowest threat left, so a party of
  // recruits clears ring 7 before ring 9 (stage 12 step 07); with it near, the nearest, as before.
  const lowest = Math.min(...nests.map((l) => l.threat))
  const pool = upTo.length > 0 ? pick : far ? nests.filter((l) => l.threat === lowest) : nests
  if (pool.length === 0) return null
  return pool.reduce(near)
}
