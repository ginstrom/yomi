import type { Character } from '../character/character.ts'
import { canAdvance } from '../character/progression.ts'
import type { WorldEvent } from '../game/blight.ts'
import { isPartyEvent, worldInterrupt, type DayReport, type Interrupt, type PartyEvent } from '../game/company.ts'
import type { Expedition } from '../game/expedition.ts'
import { partyById, type GameState } from '../game/gameState.ts'
import { midSentence, monstersHere, theName, type MonsterLocation, type WorldState } from '../game/worldMap.ts'
import { capitalised, isPluralName, withArticle } from '../game/territory.ts'
import { threatMessage } from './siteWarnings.ts'
import { knownLocationAt } from './partyList.ts'

/** What a razed improvement is called in the message, by level. */
const RAZED = ['', 'outpost', 'works', 'fort'] as const

/**
 * The yields among `events` summed by source, for the stock panel's third
 * line: "Last yield: sites 4 gold, 5 iron; market 3 gold; routes 2 gold, 1 timber".
 * Sites' and routes' materials come in order of first appearance, gold first. Null when none yielded.
 */
export function yieldSummary(events: readonly WorldEvent[], heading = 'Last yield'): string | null {
  const sites = new Map<string, number>()
  const routes = new Map<string, number>()
  let market = 0
  for (const event of events) {
    if (event.type !== 'yield') continue
    if (event.source === 'market') market += event.amount
    else if (event.source === 'route') routes.set(event.material, (routes.get(event.material) ?? 0) + event.amount)
    else sites.set(event.material, (sites.get(event.material) ?? 0) + event.amount)
  }
  const told = (sums: Map<string, number>) =>
    [...sums.entries()]
      .sort(([a], [b]) => Number(b === 'gold') - Number(a === 'gold'))
      .map(([material, amount]) => `${amount} ${material}`)
      .join(', ')
  const parts: string[] = []
  if (sites.size > 0) parts.push(`sites ${told(sites)}`)
  if (market > 0) parts.push(`market ${market} gold`)
  if (routes.size > 0) parts.push(`routes ${told(routes)}`)
  return parts.length > 0 ? `${heading}: ${parts.join('; ')}` : null
}

/** What the player has seen, for naming: a raider is named only once sighted. */
export type Known = Pick<WorldState, 'sighted'>

/**
 * The world map's line for an event, or '' for one too small to tell (a hex's
 * level changing). `known` is what the player has seen: a raid names its nest
 * only when it is sighted (none named without it).
 */
export function describeWorldEvent(event: WorldEvent, known?: Known): string {
  switch (event.type) {
    case 'sighted':
      return event.source
        ? `You have found the heart of the blight, ${midSentence(event.name)} (threat ${event.threat}). Destroy it to end the blight.`
        : `You sight ${theName(event.name)} (threat ${event.threat}).`
    case 'site_threatened':
      return threatMessage(event.name, event.days, event.rescue)
    case 'site_captured':
      return `${event.name} is cleansed, and now yours.`
    case 'site_lost':
      return event.improvement
        ? `${event.name} is lost to the blight, and its ${RAZED[event.improvement]} razed.`
        : `${event.name} is lost to the blight.`
    case 'yield':
      if (event.source === 'route') return `The ${event.name} road brings ${event.amount} ${event.material}.`
      return event.source === 'market' ? `The market at ${event.name} brings ${event.amount} ${event.material}.` : `${event.name} yields ${event.amount} ${event.material}.`
    case 'tower_built':
      return 'A watchtower rises over the land.'
    case 'site_improved': {
      const name = event.level === 1 ? 'outpost' : event.building
      return `${capitalised(withArticle(name))} ${isPluralName(name) ? 'stand' : 'stands'} at ${event.name}.`
    }
    case 'tower_lost':
      return 'A watchtower is lost to the blight.'
    case 'encampment_lost':
      return `The blight has taken ${event.name}.`
    case 'partner_contacted':
      return `${event.name} will trade with ${event.home}.`
    case 'partner_silent':
      return `${event.name} has fallen silent under the blight.`
    case 'partner_restored':
      return `${event.name} is trading again.`
    case 'route_opened':
      return `A road is opened to ${event.name}.`
    case 'route_raided':
      // Told once, the day the road turns raided (days 0); the yield days' counts are left to the map.
      if (event.days !== 0) return ''
      if (event.cause === 'raiders') {
        const named = event.raider !== undefined && event.raiderName !== undefined && known?.sighted.includes(event.raider)
        return named ? `Raiders on the ${event.name} road: ${theName(event.raiderName!)}.` : `Raiders on the ${event.name} road.`
      }
      if (event.cause === 'corrupted') return `The blight has overrun the ${event.name} road.`
      return `The ${event.name} road is idle: ${event.name} is silent.`
    case 'route_restored':
      return `The ${event.name} road is safe again.`
    case 'route_abandoned':
      return `The ${event.name} road is abandoned.`
    // Unseen: a spawn is told when it comes into sight.
    case 'spawned':
    case 'level_changed':
      return ''
  }
}

/**
 * What the message line says of the events of a journey or a stretch of
 * camping: the one that cut it short, or else the last that matters (yields
 * and the land's levels are left to the map and the header), with a count of
 * the rest.
 */
export function describeWorldEvents(events: readonly WorldEvent[], interruptedBy: WorldEvent | null = null, known?: Known): string {
  if (interruptedBy) {
    // A rescue window can close on the same day as a sighting or a raid.
    const warnings = events.filter((e) => e !== interruptedBy && e.type === 'site_threatened' && e.rescue)
    return [interruptedBy, ...warnings].map((e) => describeWorldEvent(e, known)).join(' ')
  }
  const told = events.filter((event) => describeWorldEvent(event, known) !== '' && event.type !== 'yield')
  const last = told.at(-1)
  if (!last) return ''
  const more = told.length - 1
  return more > 0 ? `${describeWorldEvent(last, known)} (${more} more ${more === 1 ? 'event' : 'events'} on the map.)` : describeWorldEvent(last, known)
}

/** The name a message leads with for party `id`: its own while the company has two parties or more, else null (nor for no party, or one gone). */
function speaker(game: GameState, id: string | null): string | null {
  if (id === null || game.parties.length < 2) return null
  return partyById(game, id)?.name ?? null
}

/** `text` led by the name of the party it concerns, where the company has more than one; `after` the days it took, if more than one. */
function spoken(game: GameState, id: string | null, text: string, days = 1): string {
  const name = speaker(game, id)
  const after = days > 1 ? `after ${days} days` : ''
  if (name === null) return after ? `After ${days} days: ${text}` : text
  return after ? `${name}, ${after}: ${text}` : `${name}: ${text}`
}

/**
 * The words for a party's own event (the day loop's). With one party the
 * message speaks to the player ("The party arrives."); with more, it leads
 * with the party's name ("Second Company: arrived at Kobold Scouts.").
 */
export function describePartyEvent(event: PartyEvent, game: GameState): string {
  const { world } = game
  const name = speaker(game, event.party)
  switch (event.type) {
    case 'arrived': {
      if (name === null) return 'The party arrives.'
      const place = knownLocationAt(world, event.at)
      return `${name}: arrived${place ? ` at ${midSentence(place.name)}` : ''}.`
    }
    case 'confronting': {
      const location = world.locations.find((l): l is MonsterLocation => l.id === event.location && l.kind === 'monsters')
      if (!location) return ''
      const met = `${theName(location.name)} (threat ${location.threat})`
      return name === null ? `You come upon ${met}.` : `${name}: came upon ${met}.`
    }
    case 'order_done':
      return name === null ? 'The party has done what it was set to.' : `${name}: has done what it was set to.`
    case 'met': {
      const other = partyById(game, event.other)?.name
      return name === null || !other ? 'The parties meet.' : `${name}: met ${other}.`
    }
  }
}

/** What stopped the days, in words, without the party's name; a party that arrived among monsters is told only of coming upon them. */
function describeInterrupt(interrupt: Interrupt, { events, partyEvents }: DayReport, game: GameState): string {
  const { event } = interrupt
  if (!isPartyEvent(event)) return describeWorldEvents(events, event, game.world)
  const confronting = partyEvents.find((e) => e.type === 'confronting' && e.party === event.party)
  // The party's words, without the name they lead with: `spoken` puts it back with the days.
  const told = describePartyEvent(confronting ?? event, game)
  const name = speaker(game, event.party)
  return name !== null && told.startsWith(`${name}: `) ? told.slice(name.length + 2) : told
}

/**
 * What the message line says of days passed (Next day, Until something
 * happens): the interrupt that stopped them, led by the name of the party it
 * concerns where there are several, else the last event that matters and,
 * once `limit` days passed with nothing happening, that they passed quietly.
 */
export function describeDays(reports: readonly DayReport[], game: GameState, limit: number): string {
  const last = reports.at(-1)
  const healed = reports.reduce((sum, report) => sum + report.parties.reduce((s, day) => s + day.rested + day.cast, 0), 0)
  const rest = healed > 0 ? ` Rest heals ${healed} hp.` : ''
  if (last?.interrupt) {
    return `${spoken(game, last.interrupt.party, describeInterrupt(last.interrupt, last, game), reports.length)}${rest}`
  }
  if (reports.length >= limit && limit > 1) return `${limit} days passed quietly.${rest}`
  const told = describeWorldEvents(reports.flatMap((report) => report.events), null, game.world)
  return told ? `${told}${rest}` : `A quiet day.${rest}`
}

/**
 * What the message line says after the selected party's walk (a click on the
 * map, Home or a meet) and the days it took: an interrupt of another party's
 * as `describeDays` tells it; else a journey cut short by what stopped it,
 * monsters come upon, a meeting, or the last event that matters; led by the
 * party's name where there are several.
 */
export function describeWalk(game: GameState, party: Expedition, reports: readonly DayReport[]): string {
  const last = reports.at(-1)
  const interrupt = last?.interrupt ?? null
  if (interrupt && interrupt.party !== null && interrupt.party !== party.id) return describeDays(reports, game, Infinity)
  const stoppedBy = last ? worldInterrupt(last) : null
  if (last && stoppedBy) return spoken(game, interrupt?.party ?? null, `Your journey stops. ${describeWorldEvents(last.events, stoppedBy, game.world)}`)
  const here = monstersHere(game.world, party)
  if (here) return describePartyEvent({ type: 'confronting', party: party.id, location: here.id }, game)
  if (interrupt && isPartyEvent(interrupt.event) && interrupt.event.type !== 'arrived') return describePartyEvent(interrupt.event, game)
  return describeWorldEvents(reports.flatMap((report) => report.events), null, game.world)
}

/**
 * What else the days the selected party spent on its own one-day action or
 * camp (Scout, Wait, Camp, a building) brought, to follow that action's own
 * words: a notable world event that stopped them, else the first event of
 * another party's (arrived, came upon monsters, met, its order done, a walk
 * stopped short), each as `describeDays` tells it, led by the party's name
 * where there are several; else the days' world events that matter. `party`
 * is the party the map should select and centre, as for an interrupt, or null.
 */
export function describeOthers(game: GameState, party: Expedition, reports: readonly DayReport[]): { text: string; party: string | null } {
  const last = reports.at(-1)
  const interrupt = last?.interrupt ?? null
  if (last && interrupt && !isPartyEvent(interrupt.event)) {
    return { text: spoken(game, interrupt.party, describeInterrupt(interrupt, last, game)), party: interrupt.party }
  }
  const theirs = last?.partyEvents.find((event) => event.party !== party.id)
  if (last && theirs) {
    return { text: spoken(game, theirs.party, describeInterrupt({ party: theirs.party, event: theirs }, last, game)), party: theirs.party }
  }
  return { text: describeWorldEvents(reports.flatMap((report) => report.events), null, game.world), party: null }
}

/** The map's opening words for a party standing before monsters: "You stand before …" with one party, else led by the party's name. */
export function describeStanding(game: GameState, party: Expedition, here: MonsterLocation): string {
  const met = `${theName(here.name)} (threat ${here.threat})`
  return speaker(game, party.id) === null ? `You stand before ${met}.` : `${party.name} stands before ${met}.`
}

/**
 * The map's opening words while heroes of the party shown have points to
 * spend (`canAdvance`, what a portrait's "+" marks): the one hero by name, or
 * how many; empty when none has.
 */
export function advanceMessage(members: readonly Character[]): string {
  const ready = members.filter(canAdvance)
  if (ready.length === 0) return ''
  if (ready.length === 1) return `${ready[0].name} has points to spend: click the portrait marked "+".`
  return `${ready.length} heroes have points to spend: click a portrait marked "+".`
}

/**
 * The message line after the selected party changes, if the line shows nothing
 * or a line this follows (`ours`: the prompt last shown, the standing line last
 * shown); null when it shows another message, which stays. As the map opens: nothing once the game is `won`, the party's
 * `standing` line (its threat) when it stands among monsters, else the prompt
 * to spend points for the new party's `members` (empty when none can advance).
 * `prompt` is the new advance prompt, which a standing line is not.
 */
export function followedPrompt(shown: string, ours: readonly string[], members: readonly Character[], won: boolean, standing: string | null): { text: string; prompt: string } | null {
  if (shown !== '' && !ours.includes(shown)) return null
  if (won) return { text: '', prompt: '' }
  if (standing !== null) return { text: standing, prompt: '' }
  const next = advanceMessage(members)
  return { text: next, prompt: next }
}

/**
 * The prompt to spend points for the heroes whose points rose since `seen` last
 * noted them (or that `seen` has not met and that can advance), worded as
 * `advanceMessage` words it; empty when none has. `seen` is updated in place:
 * every member's skill plus perk points now, so a hero is prompted again only
 * on a gain, not on every overlay close or scene start. Not saved.
 */
export function promptedAdvance(members: readonly Character[], seen: Map<string, number>): string {
  const gained = members.filter((member) => {
    const total = member.skillPoints + member.perkPoints
    const before = seen.get(member.name)
    seen.set(member.name, total)
    return canAdvance(member) && (before === undefined || total > before)
  })
  return advanceMessage(gained)
}
