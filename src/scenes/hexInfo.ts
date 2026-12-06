import { maxHp } from '../character/character.ts'
import { BLIGHT_NAMES, boardIndex, netInfluence, siteStrength } from '../game/blight.ts'
import { MAX_SHRINE_LEVEL, describeCost, nextImprovement } from '../game/buildings.ts'
import { presences, type Expedition, type PartyPresence } from '../game/expedition.ts'
import type { GameState } from '../game/gameState.ts'
import { MAX_GUILD_HALL_LEVEL } from '../game/guildHall.ts'
import { scoutLines, scoutReport } from '../game/scouting.ts'
import { YIELD_DAYS, daysToFall, improvementName, siteImprovement, siteYield, withArticle } from '../game/territory.ts'
import { UNEXPLORED } from '../game/vision.ts'
import { ENCAMPMENT_ID, locationAt, routeTo, type WorldState } from '../game/worldMap.ts'
import { hexEquals, type Hex } from '../grid/hex.ts'
import { SINGLE_PARTY_NAME } from './partyList.ts'
import { partnerInfoLines, roadInfoLines } from './roadsView.ts'

/** What the world map's info panel says of a hex: a title and the lines under it. */
export interface HexInfo {
  title: string
  lines: string[]
}

/**
 * What the player knows of the hex under the pointer, for the world map's
 * info panel: what stands there, its blight as last seen (and, in sight,
 * whether the blight is gaining on it), every party of the company there, and how
 * many days' walk it is for the selected party. Tells nothing the fog hides: a monster location only
 * once sighted, a resource only once its land is explored.
 */
export function hexInfo(game: GameState, party: Expedition, visible: ReadonlySet<number>, at: Hex, known: readonly number[] = game.world.seen): HexInfo {
  const { world } = game
  const present = presences(game.parties)
  const i = boardIndex(world.board, at)
  const seen = known[i]
  const inSight = visible.has(i)
  const lines: string[] = []
  let title = seen === UNEXPLORED ? 'Unexplored' : 'Open land'

  const location = locationAt(world, at)
  // A lair needs both: sighted is the game's, which a walk shown on the map has already finished.
  const isKnown = location && seen !== UNEXPLORED && (location.kind !== 'monsters' || world.sighted.includes(location.id))
  const tower = world.towers.find((t) => hexEquals(t.position, at))
  if (location && isKnown) {
    title = location.name
    if (location.kind === 'monsters') {
      if (location.source) lines.push('The Source of the blight: beat it to win.')
      lines.push(`Monsters, threat ${location.threat}: foes of level ${location.threat}.`)
      lines.push(...(world.scouted.includes(location.id) ? scoutLines(scoutReport(world, party, location)) : ['Not scouted.']))
    } else if (location.kind === 'partner') {
      lines.push(...partnerInfoLines(world, location, inSight))
    } else {
      const held = world.held.includes(location.id)
      lines.push(location.kind === 'encampment' ? 'Your encampment.' : `Resource, ${held ? 'held' : 'not held'}.`)
      if (location.id === ENCAMPMENT_ID) {
        lines.push(`Guild hall level ${world.guildHall}/${MAX_GUILD_HALL_LEVEL}, shrine ${world.shrine}/${MAX_SHRINE_LEVEL}.`)
      } else {
        const { material, amount } = siteYield(world, location)
        const level = siteImprovement(world, location.id)
        if (level === 0) {
          lines.push(`Yields ${amount} ${material}${held ? '' : ' once held'}.`)
        } else {
          lines.push(`${improvementName(location, level)}: ${amount} ${material} every ${YIELD_DAYS} days.`)
          lines.push(`Strength ${siteStrength(world, location.id)} against the blight.`)
          if (level === 3) lines.push('Lost only when corrupted.')
        }
        const next = held ? nextImprovement(world, location) : null
        if (next) {
          const needs = world.lodge < next.lodge ? ` (needs Lodge ${next.lodge})` : ''
          lines.push(`Next: ${withArticle(next.name)}, ${describeCost(next.cost)}${needs}.`)
        }
      }
      if (held && world.threatened.includes(location.id)) lines.push(fallsIn(world, present, location))
    }
  } else if (tower) {
    title = 'Watchtower'
    if (world.threatened.includes(tower.id)) lines.push(fallsIn(world, present, tower))
  }

  // The roads are the company's own: told through the fog.
  lines.push(...roadInfoLines(world, present, at))

  if (seen !== UNEXPLORED) {
    lines.push(`Blight: ${BLIGHT_NAMES[seen]}${inSight ? '' : ' (as last seen)'}.`)
    if (inSight) {
      const net = netInfluence(world, present, at)
      if (net > 0) lines.push('The blight is gaining here.')
      else if (net < 0 && seen > 0) lines.push('The blight is receding here.')
    } else {
      lines.push('Out of sight.')
    }
  }

  // The company's own parties are always known, fog or not.
  for (const here of game.parties.filter((p) => p.members.length > 0 && hexEquals(p.position, at))) {
    lines.push(`${game.parties.length === 1 ? SINGLE_PARTY_NAME : here.name}:`)
    for (const member of here.members) lines.push(`  ${member.name}, level ${member.level}, ${member.hp}/${maxHp(member)} hp`)
  }
  if (!hexEquals(at, party.position)) {
    const route = routeTo(world, party, at)
    if (route) lines.push(`${route.length} ${route.length === 1 ? 'day' : 'days'} away.`)
  }
  return { title, lines }
}

function fallsIn(world: WorldState, present: readonly PartyPresence[], site: { id: string; position: Hex }): string {
  const days = daysToFall(world, present, site)
  return days === null ? 'Under threat.' : `Under threat: falls in ${days} ${days === 1 ? 'day' : 'days'}.`
}
