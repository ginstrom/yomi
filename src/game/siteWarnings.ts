import { hexDistance, hexEquals, type Hex } from '../grid/hex.ts'
import type { WorldEvent } from './blight.ts'
import { presences, type Expedition } from './expedition.ts'
import type { GameState } from './gameState.ts'
import { daysToFall, improvementName, siteImprovement, sites, siteYield } from './territory.ts'
import { routeTo, type WorldState } from './worldMap.ts'

export interface Rescue {
  building: string | null
  yield: ReturnType<typeof siteYield>
  walks: ReturnType<typeof returnWalks>
  reminder: boolean
}

/** Arrival protects the hex before that day's blight, so even zero days spare is in time. */
export function returnWalks(game: GameState, at: Hex) {
  return game.parties.filter((p) => p.members.length > 0).map((p) => ({
    id: p.id,
    name: p.name,
    days: hexEquals(p.position, at) ? 0 : routeTo(game.world, p, at)?.length ?? null,
  }))
}

export function withoutParty(game: GameState, party: Expedition, site: { id: string; position: Hex }): number | null {
  return daysToFall(game.world, presences(game.parties.filter((p) => p.id !== party.id)), site)
}

function threatenedResources(world: WorldState) {
  return sites(world).filter((site) => site.kind === 'resource' && world.threatened.includes(site.id))
}

const RETURN_MARGIN = 2

/** Compare the two ends of a day. A party walking away and a sudden rise in
 * pressure can both skip straight past the two-day mark. */
export function partiesWithTime(game: GameState): Map<string, Set<string>> {
  const before = new Map<string, Set<string>>()
  const present = presences(game.parties)
  for (const site of threatenedResources(game.world)) {
    const days = daysToFall(game.world, present, site)
    if (days === null) continue
    const early = new Set<string>()
    for (const party of game.parties) {
      // If even a straight walk is tight, there's no need to search the board.
      if (!party.members.length || days - hexDistance(party.position, site.position) <= RETURN_MARGIN) continue
      const route = routeTo(game.world, party, site.position)
      if (route && days - route.length > RETURN_MARGIN) early.add(party.id)
    }
    if (early.size) before.set(site.id, early)
  }
  return before
}

export function warnOfReturns(game: GameState, before: ReturnType<typeof partiesWithTime>, events: WorldEvent[]): void {
  const { world } = game
  const present = presences(game.parties)
  for (const site of threatenedResources(world)) {
    const first = events.find((e) => e.type === 'site_threatened' && e.site === site.id)
    const early = before.get(site.id)
    if (!first && !early) continue
    const days = daysToFall(world, present, site)
    if (days === null) continue
    const walks = returnWalks(game, site.position)
    if (!first && !walks.some((w) => early?.has(w.id) && w.days !== null && days - w.days <= RETURN_MARGIN)) continue
    const level = siteImprovement(world, site.id)
    const rescue = {
      building: level ? improvementName(site, level) : null,
      yield: siteYield(world, site),
      walks,
      reminder: !first,
    }
    if (first?.type === 'site_threatened') first.rescue = rescue
    else events.push({ type: 'site_threatened', site: site.id, name: site.name, days, rescue })
  }
}
