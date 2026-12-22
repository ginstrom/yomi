import { maxHp } from '../character/character.ts'
import { BLIGHT_NAMES, MAX_BLIGHT, boardIndex, netInfluence, siteStrength } from '../game/blight.ts'
import { MAX_SHRINE_LEVEL, describeCost, nextImprovement } from '../game/buildings.ts'
import { presences, type Expedition } from '../game/expedition.ts'
import type { GameState } from '../game/gameState.ts'
import { MAX_GUILD_HALL_LEVEL } from '../game/guildHall.ts'
import { scoutLines, scoutReport } from '../game/scouting.ts'
import { YIELD_DAYS, daysToFall, improvementName, siteImprovement, siteYield, withArticle } from '../game/territory.ts'
import { returnWalks, withoutParty } from '../game/siteWarnings.ts'
import { duration, returnLines } from './siteWarnings.ts'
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
  let showedWalks = false
  let title = seen === UNEXPLORED ? 'Unexplored' : 'Open land'

  const location = locationAt(world, at)
  // A lair needs both: sighted is the game's, which a walk shown on the map has already finished.
  const isKnown = location && seen !== UNEXPLORED && (location.kind !== 'monsters' || world.sighted.includes(location.id))
  const tower = world.towers.find((t) => hexEquals(t.position, at))
  if (location && isKnown) {
    title = location.name
    if (location.kind === 'monsters') {
      if (location.source) lines.push('The Source of the blight: beat it to win.')
      else lines.push(location.id === 'goblin_raiders' ? 'Suggested first battle.' : 'Optional lair.')
      lines.push(`Monsters, threat ${location.threat}: foes of level ${location.threat}.`)
      lines.push(...(world.scouted.includes(location.id) ? scoutLines(scoutReport(party, location)) : ['Not scouted.']))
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
      if (held) {
        const days = daysToFall(world, present, location)
        if (days !== null) lines.push(`Under threat. Loss in ~${duration(days)} at this rate.`)
        if (location.kind === 'resource') {
          const away = withoutParty(game, party, location)
          if (away === null) lines.push(`Holds without ${game.parties.length === 1 ? 'your party' : party.name} at this rate.`)
          else {
            if (away !== days) lines.push(`Without ${game.parties.length === 1 ? 'your party' : party.name}, loss in ~${duration(away)} at today’s pressure.`)
            lines.push(...returnLines(returnWalks(game, at), away))
            showedWalks = true
          }
        }
      }
    }
  } else if (tower) {
    title = 'Watchtower'
    const days = daysToFall(world, present, tower)
    if (days !== null) lines.push(`Under threat. Loss in ~${duration(days)} at this rate.`)
  }

  // The roads are the company's own: told through the fog.
  lines.push(...roadInfoLines(world, present, at))

  if (seen !== UNEXPLORED) {
    lines.push(`Land: ${BLIGHT_NAMES[seen]}${inSight ? '' : ' (as last seen)'}.`)
    if (inSight) {
      const net = netInfluence(world, present, at)
      if (net > 0) lines.push(seen === MAX_BLIGHT ? 'The blight still holds this land.' : 'The blight is spreading here.')
      else if (net < 0 && seen > 0) lines.push('The land is recovering as the blight recedes.')
    } else {
      lines.push('Out of sight.')
    }
  }

  // The company's own parties are always known, fog or not.
  for (const here of game.parties.filter((p) => p.members.length > 0 && hexEquals(p.position, at))) {
    lines.push(`${game.parties.length === 1 ? SINGLE_PARTY_NAME : here.name}:`)
    for (const member of here.members) lines.push(`  ${member.name}, level ${member.level}, ${member.hp}/${maxHp(member)} hp`)
  }
  if (!showedWalks && !hexEquals(at, party.position)) {
    const route = routeTo(world, party, at)
    if (route) lines.push(`${route.length} ${route.length === 1 ? 'day’s' : 'days’'} walk.`)
  }
  return { title, lines }
}

/** Travel advice between encounters, including when the tutorial is off. */
export function travelHint(world: WorldState): string {
  if (world.status !== 'playing' || world.locations.some((l) => l.id === 'goblin_raiders')) {
    return 'Click a hex to travel there, or camp or pass days below. Each day takes a turn.'
  }
  if (world.sighted.includes('kobold_scouts')) return 'Try the Kobold Scouts (optional) or explore east for the Source.'
  return 'Clear lairs near your level as you head east to defeat the Source.'
}
