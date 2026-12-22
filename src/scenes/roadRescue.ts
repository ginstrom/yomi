import { MAX_BLIGHT, blightAt } from '../game/blight.ts'
import { presences } from '../game/expedition.ts'
import type { GameState } from '../game/gameState.ts'
import { returnWalks } from '../game/siteWarnings.ts'
import { YIELD_DAYS } from '../game/territory.ts'
import { RAID_RADIUS, daysToAbandon, isSilent, partnerById, raiders, routeIncome, routeSecurity } from '../game/trade.ts'
import { theName } from '../game/worldMap.ts'
import { hexDistance, hexEquals, type Hex } from '../grid/hex.ts'
import { duration } from './siteWarnings.ts'

/** All outstanding jobs, including ones masked by the first cause in the day's notice. */
export function roadRaids({ world }: GameState) {
  return world.routes.flatMap(route => {
    const partner = partnerById(world, route.partner)
    if (!partner) return []
    const spots: { at: Hex; task: string }[] = []
    const silent = isSilent(world, partner.id)
    if (silent) spots.push({ at: partner.position, task: `Stay at silent ${partner.name} until its land is clean.` })
    route.road.forEach((at, i) => {
      if (silent && hexEquals(at, partner.position)) return
      if (blightAt(world, at) >= MAX_BLIGHT) {
        spots.push({ at, task: `Hold hex ${i + 1} from home until it drops below corrupted.` })
      }
    })
    for (const nest of raiders(world, route.road)) {
      if (world.sighted.includes(nest.id)) {
        spots.push({ at: nest.position, task: `Defeat ${theName(nest.name)}.` })
      } else {
        // Point to the attacked stretch, never to an undiscovered lair.
        const at = route.road.find(h => hexDistance(h, nest.position) <= RAID_RADIUS)!
        spots.push({ at, task: `Search within ${RAID_RADIUS} hexes of this stretch and defeat the raiders.` })
      }
    }
    return spots.length ? [{ partner, route, spots, days: daysToAbandon(world, route) }] : []
  }).sort((a, b) => a.days - b.days)
}

export function rescueReport(game: GameState, raid: ReturnType<typeof roadRaids>[number], index: number) {
  const { partner, route, spots, days } = raid
  const { at, task } = spots[index]
  const guards = presences(game.parties)
  const security = routeSecurity(game.world, route.road, guards)
  const gold = routeIncome(game.world, route.road, guards)
  const walks = returnWalks(game, at).map(({ name, days: walk }) => {
    if (walk === null) return `${name} can’t travel now`
    if (!walk) return `${name} here`
    return `${name} ${duration(walk)}${walk > days ? ' (late)' : walk === days ? ' (last day)' : ''}`
  })
  return [
    `${partner.name} road • Abandoned in ${duration(days)} unless all threats clear.`,
    `${index + 1} of ${spots.length} • ${task}`,
    `Walk only • ${walks.join(' · ')}`,
    `Pay suspended • ${gold} gold every ${YIELD_DAYS} days at current security (${Math.floor(security * 100)}%).`,
    `1 ${partner.good} every ${2 * YIELD_DAYS} days at 50% security or more.`,
  ].join('\n')
}
