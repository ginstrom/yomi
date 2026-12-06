// Playing a campaign out: decisions carried out, fights, wipes, the days, the tallies, starting and finishing a campaign.
import { autoAdvance } from '../../src/character/progression.ts'
import { type Character } from '../../src/character/character.ts'
import { calling, capstoneOf } from '../../src/character/trees.ts'
import { ENCOUNTERS, heroId, xpReward } from '../../src/game/encounters.ts'
import { autoHeal, partyFighters, rewardVictory, type Party } from '../../src/game/party.ts'
import { blightedShare, seedBlight, type WorldEvent } from '../../src/game/blight.ts'
import { seedSight } from '../../src/game/vision.ts'
import { ABANDON_AFTER } from '../../src/game/trade.ts'
import { craftTier } from '../../src/game/crafting.ts'
import { type Expedition } from '../../src/game/expedition.ts'
import { newGame, partyById, takeLoot, type GameState } from '../../src/game/gameState.ts'
import { partyLimit } from '../../src/game/guildHall.ts'
import { advance, exchange, orderAction, passDay, setOrder, startTravel, wipeParty, type DayReport, type ExchangeMove } from '../../src/game/company.ts'
import { MATERIALS_PER_GOLD, TIER_TWO_LEVEL } from '../../src/game/tradingPost.ts'
import { YIELD_DAYS, initialHeld, siteImprovement, sites } from '../../src/game/territory.ts'
import { ENCAMPMENT_ID, PARTNERS, clearLocation, encampment, monstersHere, newWorld, worldActive, type MonsterLocation, type WorldState } from '../../src/game/worldMap.ts'
import { hexDistance } from '../../src/grid/hex.ts'
import { parseRuneKey } from '../../src/inventory/runes.ts'
import { hasCaster, takeRunes, takeTrophies } from '../../src/game/loot.ts'
import { visitGuildHall, formGuard } from './hall.ts'
import { type CliArgs, playerPlan, startingParty, fight } from './battle.ts'
import { NEAR_SOURCE, type CampaignOutcome, type CampaignRecord, type Role, countLoot, kitNote, noteMarks, type Campaign, lowestLevel, socketsFilled } from './record.ts'
import { nextTarget } from './targets.ts'
import { visitFacilities } from './facilities.ts'
import { craftGear, fieldCraft } from './gear.ts'
import { newPlan, type Decision, type CampaignRun, roleOf, setVanguard, planOf, decide, takenTargets, promotedIndex, weakestIndex, decideGuard } from './decide.ts'

/** A campaign about to begin, from a new game of the run's party unless one is given. */
export function startCampaign(campaign: number, seed: number, args: CliArgs, firstBattleId = 0, game = campaignGame(seed, args)): CampaignRun {
  const record: CampaignRecord = {
    outcome: 'timeout', days: 0, battles: 0, spawns: 0, captured: 0, lost: 0, blighted: 0, healedHp: 0, campDays: 0,
    towersBuilt: 0, towersLost: 0, deaths: 0, recruits: 0, hallLevel: 1, shrineLevel: 0,
    tradingPostLevel: 1, workshopLevel: 0, infirmaryLevel: 0, goldOnGear: 0, goldFromSales: 0, tierTwoBought: 0, crafted: 0, fieldCraftDays: 0,
    runesFound: 0, runesBought: 0, runesFused: 0, socketsFilled: 0, goldOnRunes: 0, goldOnForging: 0, goldOnMaterials: 0, runesExchanged: 0, goldAtEnd: 0, mindRunesUncast: 0,
    finalLevels: [], callings: {}, capstones: {}, deathsAtLevel: [], battlesToLevel: {}, kitAtLevel: {},
    roles: { vanguard: { battles: 0, wipes: 0, finalLevels: [] }, guard: { battles: 0, wipes: 0, finalLevels: [] } },
    wipes: 0, promotions: 0, vanguardWalkDays: 0, vanguardWalkHomeDays: 0, guardBattles: 0,
    improvementsBuilt: [0, 0, 0], improvementLevels: [0, 0, 0, 0], lodgeLevel: 0, goldBySource: { sites: 0, market: 0, routes: 0, sales: 0 },
    partnersContacted: 0, routesOpened: 0, routesRaided: 0, routesAbandoned: 0, routeRaidsTold: 0, routeFlickers: 0, routesRaidedLong: 0,
    incomePerDay: 0, waitingIncomePerDay: 0,
  }
  const vanguard = game.parties[0].id
  const roles = new Map<string, Role>(game.parties.map((party) => [party.id, party.id === vanguard ? 'vanguard' : 'guard']))
  return { campaign, seed, args, firstBattleId, game, battles: [], record, income: 0, routes: new Map(), plans: new Map(game.parties.map((party) => [party.id, newPlan()])), vanguard, roles }
}

/** The yields among `events` as value: gold, and every other material at `MATERIALS_PER_GOLD` to the gold piece. */
export function yieldValue(events: readonly WorldEvent[]): number {
  let value = 0
  for (const event of events) {
    if (event.type === 'yield') value += event.material === 'gold' ? event.amount : event.amount / MATERIALS_PER_GOLD
  }
  return value
}

/**
 * Sums what a stretch of days (or a home visit's routes) brought into the run's record: the world's events counted,
 * and the yields' value. `turn` is the world turn the events came on, for the routes' flickers.
 */
export function tally(run: CampaignRun, events: readonly WorldEvent[], turn = run.game.world.turn): void {
  const { record } = run
  run.income += yieldValue(events)
  for (const event of events) {
    if (event.type === 'spawned') record.spawns++
    if (event.type === 'site_captured') record.captured++
    if (event.type === 'site_lost') record.lost++
    if (event.type === 'tower_built') record.towersBuilt++
    if (event.type === 'tower_lost') record.towersLost++
    if (event.type === 'site_improved') record.improvementsBuilt[event.level - 1]++
    if (event.type === 'yield' && event.material === 'gold') {
      record.goldBySource[event.source === 'market' ? 'market' : event.source === 'route' ? 'routes' : 'sites'] += event.amount
    }
    if (event.type === 'partner_contacted') record.partnersContacted++
    if (event.type === 'route_opened') record.routesOpened++
    if (event.type === 'route_raided' && event.days === 1) record.routesRaided++
    if (event.type === 'route_abandoned') record.routesAbandoned++
    if (event.type === 'route_opened' || event.type === 'route_raided' || event.type === 'route_restored' || event.type === 'route_abandoned') {
      tallyRoute(run, event, turn)
    }
  }
}

/** Counts a route event into the record's raids told, flickers and long-raided routes. */
function tallyRoute(run: CampaignRun, event: Extract<WorldEvent, { route: string }>, turn: number): void {
  const { record } = run
  let route = run.routes.get(event.route)
  if (!route || event.type === 'route_opened') run.routes.set(event.route, (route = { restoredOn: null, raidedDays: 0, abandoned: false }))
  if (event.type === 'route_restored') route.restoredOn = turn
  if (event.type === 'route_abandoned') route.abandoned = true
  if (event.type === 'route_raided' && event.days === 0) {
    record.routeRaidsTold++
    if (route.restoredOn !== null && turn - route.restoredOn <= ABANDON_AFTER * YIELD_DAYS) record.routeFlickers++
    route.restoredOn = null
  }
  if (event.type === 'route_raided' && event.days >= 1) route.raidedDays++
  record.routesRaidedLong = [...run.routes.values()].filter((r) => r.raidedDays >= ABANDON_AFTER && !r.abandoned).length
}

/** The lowest threat whose battles the stage 15 split counts. */
const GENERATION_THREAT = 7

/** Whether a battle at `threat` counts toward the split and the cost, and whether `role`'s party is the first vanguard (not yet wiped). */
function firstVanguardAt(record: CampaignRecord, role: Role, threat: number): { counted: boolean; first: boolean } {
  return { counted: threat >= GENERATION_THREAT, first: role === 'vanguard' && record.roles.vanguard.wipes === 0 }
}

/** The stage 15 split: counts one battle at `threat` for its group, `first` when the vanguard has not been wiped yet; a no-op below threat 7. */
export function countGeneration(record: CampaignRecord, role: Role, threat: number, short: boolean, won: boolean): void {
  const { counted, first } = firstVanguardAt(record, role, threat)
  if (!counted) return
  const rows = (record.byGeneration ??= {})
  const row = (rows[threat] ??= { first: [0, 0], later: [0, 0], guard: [0, 0] })
  const pair = role === 'guard' ? row.guard : first ? row.first : row.later
  pair[0]++
  if (won) pair[1]++
  if (first && short) {
    const tally = (record.shortHanded ??= [0, 0])
    tally[0]++
    if (won) tally[1]++
  }
}

/** The stage 16 cost: counts a won battle at `threat` with `dead` heroes fallen for the first vanguard (read as `countGeneration` reads it); a no-op below threat 7 and for any other party. */
export function countCost(record: CampaignRecord, role: Role, threat: number, dead: number): void {
  const { counted, first } = firstVanguardAt(record, role, threat)
  if (!counted || !first) return
  const pair = ((record.firstCost ??= {})[threat] ??= [0, 0])
  if (dead > 0) pair[0]++
  pair[1] += dead
}

/** The first-wipe line's record: the first vanguard's wipe (threat and day), noted before the wipe counters rise; never with `--near-source`, so the refactor guard's records keep their keys. */
export function noteFirstWipe(run: CampaignRun, role: Role, threat: number): void {
  const { record } = run
  if (run.args.nearSource || role !== 'vanguard' || record.roles.vanguard.wipes > 0 || record.firstWipe) return
  record.firstWipe = { threat, day: run.game.world.turn }
}

/**
 * Fights `target`, which the party confronts: the battle logged, and on a win
 * the party's wounds, rewards and runes taken and the location cleared
 * (`'won'`). A battle not won wipes the party out (`wipeParty`, its gear and
 * baggage left on the location): `'fallen'` when no hero is left in the
 * company, else `'wiped'`, the campaign going on without it.
 */
function fightAt(run: CampaignRun, party: Expedition, target: MonsterLocation): 'won' | 'wiped' | 'fallen' {
  const { game, record, battles } = run
  const members = party.members
  const role = roleOf(run, party)
  const short = members.length < partyLimit(game.world)
  const encounter = ENCOUNTERS[target.encounter](partyFighters(members), target.threat)
  const meta = {
    campaign: run.campaign,
    location: target.id,
    encounter: target.encounter,
    threat: target.threat,
    day: game.world.turn,
    partyLevels: members.map((member) => member.level),
    party: party.id,
    role,
  }
  if (role === 'vanguard' && target.encounter === 'source_guardians' && target.threat > NEAR_SOURCE.threat && record.sourceLowestLevel === undefined) {
    record.sourceLowestLevel = Math.min(...meta.partyLevels)
  }
  const battleId = run.firstBattleId + battles.length
  const battleSeed = (run.seed + battles.length) >>> 0
  const engine = fight(encounter.setup, battleSeed, members, run.args, meta)
  battles.push(engine.getLog().map((event) => ({ ...event, battleId })))
  record.roles[role].battles++
  if (role === 'guard') record.guardBattles++

  const state = engine.getState()
  countGeneration(record, role, target.threat, short, state.winner === 'player')
  if (state.winner !== 'player') return wipe(run, party, target)
  // The party's wounds and mana left are its own from here on, as BattleScene makes them.
  members.forEach((member, i) => {
    const unit = state.units.find((u) => u.id === heroId(i))!
    member.hp = unit.hp
    member.mana = unit.mana
  })
  const { dead } = rewardVictory(members, xpReward(encounter), party.baggage)
  record.deaths += dead.length
  countCost(record, role, target.threat, dead.length)
  // The fallen are buried before the experience is given, so each keeps the level it died at.
  record.deathsAtLevel.push(...dead.map((member) => member.level))
  // The runes are rolled once the fallen are buried and before a level gained is spent, as BattleScene rolls them (stage 13).
  const runes = takeRunes(game, target.threat, target.encounter, battleSeed)
  record.runesFound += runes.length
  if (!hasCaster(game)) record.mindRunesUncast += runes.filter((key) => parseRuneKey(key)?.id === 'mind').length
  for (const member of members) autoAdvance(member, playerPlan(run.args.plans, member))
  noteMarks(record, members, battles.length, game.world.workshop)
  // The hides and scales of the kinds `TROPHIES` names (wolves and worg riders from stage 11's ring 7, wyverns from ring 9, basilisks from ring 12, young dragons from ring 15, elder wyrms from ring 18), to the stock.
  takeTrophies(game, encounter.kinds)
  // A player's party takes a beaten nest's loot (BattleScene); the careful company does too in the long campaign,
  // and sells it at its next home visit. The early measures (--near-source) leave it: their bands were tuned without it.
  if (!run.args.nearSource) {
    countLoot(record, takeLoot(party, target))
  }
  clearLocation(game, target.id)
  return 'won'
}

/**
 * Party `party`, beaten at `target`, is wiped out (`wipeParty`) and leaves the
 * run: its plan and role go. The vanguard's levels as it fell are the record's
 * until another vanguard ends the campaign, and if the vanguard was wiped the
 * company's first party (or the one the reserves formed) takes its place.
 */
function wipe(run: CampaignRun, party: Expedition, target: MonsterLocation): 'wiped' | 'fallen' {
  const { game, record } = run
  const role = roleOf(run, party)
  noteFirstWipe(run, role, target.threat)
  record.wipes++
  record.roles[role].wipes++
  if (role === 'vanguard') {
    record.finalLevels = party.members.map((member) => member.level)
    Object.assign(record, vanguardTallies(party.members))
  }
  // Counted before the wipe takes the party's gear, so a fallen company's sockets are those it fell with.
  const sockets = socketsFilled(game.parties)
  const { lost, reformed } = wipeParty(game, party.id, target)
  run.plans.delete(party.id)
  run.roles.delete(party.id)
  if (lost) {
    record.socketsFilled = sockets
    return 'fallen'
  }
  if (role === 'vanguard') {
    // The party the reserves formed, as the only one left; else the strongest left takes the lead, its round begun afresh.
    const next = reformed ?? strongestParty(game.parties)
    setVanguard(run, next.id)
    const plan = newPlan()
    // A guard that stands before the nest it walked to fights it first, as the vanguard's round would.
    const facing = game.world.locations.find((l): l is MonsterLocation => l.kind === 'monsters' && l.id === next.confronting)
    if (facing) Object.assign(plan, { phase: 'target', to: { ...facing.position }, target: facing })
    // Its walk was a guard's: it stops, to be asked at once as the vanguard.
    else setOrder(game, next.id, { kind: 'idle' })
    run.plans.set(next.id, plan)
  }
  return 'wiped'
}

const meanLevel = (party: Party) => party.reduce((sum, member) => sum + member.level, 0) / party.length

/** The strongest of `parties`: the highest lowest level, then the highest mean level, then the lowest id. */
export function strongestParty(parties: readonly Expedition[]): Expedition {
  const better = (a: Expedition, b: Expedition) =>
    lowestLevel(b.members) - lowestLevel(a.members) || meanLevel(b.members) - meanLevel(a.members) || (b.id < a.id ? 1 : -1)
  return parties.reduce((best, party) => (better(best, party) > 0 ? party : best))
}

/**
 * Carries out a decision for `party`: an errand or a day's act at once, or an
 * order given for `advance` to run. Returns the outcome when the campaign
 * ends, `'standing'` when the party now holds an order whose days are to run,
 * else null, to be asked again.
 */
export function carryOut(run: CampaignRun, party: Expedition, decision: Decision): CampaignOutcome | 'standing' | null {
  const { game, record } = run
  const { world } = game
  const plan = planOf(run, party)
  plan.running = null
  switch (decision.kind) {
    case 'finish':
      return decision.outcome
    case 'hall': {
      const postSoldTierTwo = world.tradingPost >= TIER_TWO_LEVEL
      const bought = { goldOnMaterials: 0 }
      record.recruits += visitGuildHall(game, party, run.args.parties, run.args.plans, bought)
      record.goldOnMaterials += bought.goldOnMaterials
      // Then a guard, or two, where the hall allows them and the company can man them.
      for (let formed; (formed = formGuard(game, run.args.parties, run.args.plans)); ) {
        record.recruits += formed.hired
        run.roles.set(formed.party.id, 'guard')
        run.plans.set(formed.party.id, newPlan())
      }
      const trade = visitFacilities(game, party, run.args.parties, () => nextTarget(world, party, run.args.readyLevel, takenTargets(run, party)))
      record.goldOnGear += trade.goldOnGear
      record.goldFromSales += trade.goldFromSales
      record.tierTwoBought += trade.tierTwoBought
      record.crafted += trade.crafted
      record.runesBought += trade.runesBought
      record.runesFused += trade.runesFused
      record.goldOnRunes += trade.goldOnRunes
      record.goldOnForging += trade.goldOnForging
      record.goldOnMaterials += trade.goldOnMaterials
      record.runesExchanged += trade.runesExchanged
      tally(run, trade.events)
      if (postSoldTierTwo && !record.tierUpAtVisit) {
        record.tierUpAtVisit = { tierTwo: party.members.filter((m) => kitNote(m).tier >= 2).length, members: party.members.length }
      }
      for (const level of [2, 4] as const) {
        if (world.workshop >= level && record.workshopDay?.[level] === undefined) (record.workshopDay ??= {})[level] = world.turn
      }
      return null
    }
    case 'fight': {
      const result = fightAt(run, party, decision.target)
      // A wiped party is gone, with nothing more to ask of it.
      return result === 'won' ? null : result === 'wiped' ? 'standing' : 'fallen'
    }
    case 'act':
      // A day order, whose day the next `advance` runs with every other party's.
      if (orderAction(game, party.id, decision.action) !== null) return null
      plan.running = 'day'
      return 'standing'
    case 'craft': {
      if (craftTier(world, party) !== 'field') {
        record.crafted += craftGear(game, party, 1).crafted
        return null
      }
      const action = fieldCraft(game, party)
      if (!action || orderAction(game, party.id, action) !== null) return null
      plan.running = 'day'
      return 'standing'
    }
    case 'heal':
      record.healedHp += autoHeal(party.members)
      return null
    case 'promote': {
      const vanguard = partyById(game, run.vanguard)
      // Into an empty place, or, the vanguard full, in place of its weakest, who joins the guard.
      const move: ExchangeMove | null = !vanguard || vanguard === party ? null
        : vanguard.members.length >= partyLimit(world) ? { kind: 'swap', a: promotedIndex(party), b: weakestIndex(vanguard) }
        : { kind: 'member', from: party.id, index: promotedIndex(party) }
      const moved = move ? exchange(game, party.id, vanguard!.id, [move]) : 'No vanguard.'
      plan.phase = 'start'
      if (moved !== null) {
        // Refused (the vanguard full by now, or one of them facing monsters): the guard takes its next priority.
        plan.skipReinforce = true
        return null
      }
      record.promotions++
      plan.recall = true
      return null
    }
    case 'stand':
      if (party.order.kind !== 'garrison') setOrder(game, party.id, { kind: 'idle' })
      return 'standing'
    case 'order': {
      const { order } = decision
      switch (order.kind) {
        case 'idle':
          setOrder(game, party.id, order)
          return null
        case 'camp':
          setOrder(game, party.id, order)
          plan.running = 'camp'
          return 'standing'
        case 'garrison':
          if (setOrder(game, party.id, order) !== null) {
            plan.stalled = true
            return null
          }
          return 'standing'
        case 'meet':
          if (setOrder(game, party.id, order) !== null) {
            plan.skipReinforce = true
            return null
          }
          plan.running = 'meet'
          return 'standing'
        case 'home':
          if (setOrder(game, party.id, order) !== null) {
            plan.stalled = true
            return null
          }
          plan.running = 'travel'
          return 'standing'
        case 'travel':
          // A fresh route from where the party stands; one that cannot start (no way there, or a nest on its first hex) gets it nowhere.
          if (startTravel(game, party, order.to) !== 'started') {
            plan.stalled = true
            return null
          }
          plan.running = 'travel'
          return 'standing'
      }
    }
  }
}

/**
 * Takes in the days `advance` ran: the events tallied, and each running
 * order's walk, camp or day's craft recorded on its party. A day any party
 * camped counts once in `campDays`; healing from every party counts,
 * including natural healing while idle or garrisoned.
 */
export function takeDays(run: CampaignRun, reports: readonly DayReport[]): void {
  const { game, record } = run
  // Each report is a day passed, the last ending on the world's turn now.
  reports.forEach((report, i) => tally(run, report.events, game.world.turn - (reports.length - 1 - i)))
  if (game.parties.some((party) => planOf(run, party).running === 'camp')) record.campDays += reports.length
  for (const party of game.parties) {
    const plan = planOf(run, party)
    const days = reports.map((report) => report.parties.find((day) => day.party === party.id))
    if (reports.length > 0) plan.skipReinforce = false
    if (plan.running === 'travel') {
      // Stopped a hex short of monsters another party stands on, it waits for them: not stalled.
      plan.stalled = !days.some((day) => day?.walked) && !besideOthersMonsters(game, party)
      if (party.id === run.vanguard && plan.phase === 'home') record.vanguardWalkHomeDays += days.filter((day) => day?.walked).length
      party.confronting = monstersHere(game.world, party)?.id ?? null
    }
    if (party.id === run.vanguard) record.vanguardWalkDays += days.filter((day) => day?.walked).length
    for (const day of days) record.healedHp += (day?.rested ?? 0) + (day?.cast ?? 0)
    if (plan.running === 'day') {
      // A field craft made is a day in the field; the simulator embeds only at the workshop.
      const made = days.filter((day) => day?.made).length
      record.crafted += made
      record.fieldCraftDays += made
    }
  }
}

/** Whether another party stands on monsters beside `party`, as a walk stops a hex short of them. */
function besideOthersMonsters(game: GameState, party: Expedition): boolean {
  return game.parties.some((other) => other !== party && hexDistance(other.position, party.position) === 1 && monstersHere(game.world, other) !== null)
}

/**
 * Whether `party` is to be asked again after the days `advance` ran: it is
 * idle, or what stopped the days concerns it or every party; and a garrisoned
 * guard always, so that it answers a threatened site or a weakened vanguard.
 */
export function needsDecision(run: CampaignRun, party: Expedition, last: DayReport | undefined): boolean {
  if (party.order.kind === 'idle' || !last || !worldActive(run.game.world)) return true
  if (party.order.kind === 'garrison' && roleOf(run, party) === 'guard') return true
  return !last.interrupt || last.interrupt.party === null || last.interrupt.party === party.id
}

/** The days `advance` runs at most when no party holds an order whose days run (all garrisoned or idle), to ask them again. */
export const IDLE_DAYS = 10

/** How many days the next `advance` may run: until an interrupt while some party walks, meets, camps or has a day's act; else `IDLE_DAYS`. */
export function advanceLimit(game: GameState): number {
  return game.parties.some((party) => party.order.kind !== 'idle' && party.order.kind !== 'garrison') ? Infinity : IDLE_DAYS
}

/** The callings and capstones of a vanguard's heroes (`CampaignRecord.callings`, `capstones`). */
export function vanguardTallies(members: readonly Pick<Character, 'perks'>[]): Pick<CampaignRecord, 'callings' | 'capstones'> {
  const callings: CampaignRecord['callings'] = {}
  const capstones: CampaignRecord['capstones'] = {}
  for (const member of members) {
    for (const path of calling(member)) callings[path] = (callings[path] ?? 0) + 1
    const capstone = capstoneOf(member)
    if (capstone) capstones[capstone] = (capstones[capstone] ?? 0) + 1
  }
  return { callings, capstones }
}

/** The campaign's record filled in at its end: the vanguard's levels (as it fell, if it was wiped), each role's, and the sockets of every party. */
export function finishCampaign(run: CampaignRun, outcome: CampaignOutcome): Campaign {
  const { game, record, battles } = run
  const { world } = game
  const vanguard = game.parties.find((party) => party.id === run.vanguard)
  record.outcome = outcome
  record.days = world.turn
  record.battles = battles.length
  record.blighted = blightedShare(world)
  record.hallLevel = world.guildHall
  record.shrineLevel = world.shrine
  record.tradingPostLevel = world.tradingPost
  record.workshopLevel = world.workshop
  record.infirmaryLevel = world.infirmary
  record.lodgeLevel = world.lodge
  record.goldAtEnd = world.stock.gold ?? 0
  record.improvementLevels = [0, 0, 0, 0]
  for (const site of sites(world)) {
    if (site.id !== ENCAMPMENT_ID && world.held.includes(site.id)) record.improvementLevels[siteImprovement(world, site.id)]++
  }
  record.goldBySource.sales = record.goldFromSales
  record.incomePerDay = record.days > 0 ? run.income / record.days : 0
  // The twin costs about a fifth again of a campaign's time (~0.25 s against ~1.18 s): only with --waiting.
  record.waitingIncomePerDay = run.args.waiting ? waitingIncome(run.seed, run.args, record.days) : 0
  if (vanguard) {
    record.finalLevels = vanguard.members.map((member) => member.level)
    Object.assign(record, vanguardTallies(vanguard.members))
  }
  for (const role of ['vanguard', 'guard'] as const) {
    record.roles[role].finalLevels = game.parties.filter((party) => roleOf(run, party) === role).map((party) => party.members.map((member) => member.level))
  }
  // A fallen company's were counted as its last party fell (`wipe`).
  if (game.parties.length > 0) record.socketsFilled = socketsFilled(game.parties)
  return { battles, record }
}

/**
 * `--near-source`'s world, seeded `seed`: the Source at `NEAR_SOURCE`, and none of the fixed nests above its
 * threat (the outer rings', which a party marching on a threat-5 Source never meets; left in, their corruption
 * draws the spawns away from the home country). The far sites and partners stay. The land, the held sites and
 * the sight are seeded again from what is left, as `newWorld` seeds them. Draws nothing.
 */
export function nearSourceWorld(seed: number): WorldState {
  const world = newWorld(seed, undefined, PARTNERS, NEAR_SOURCE)
  world.locations = world.locations.filter((l) => l.kind !== 'monsters' || l.source || l.threat <= NEAR_SOURCE.threat)
  world.held = [ENCAMPMENT_ID]
  seedBlight(world)
  world.held = initialHeld(world)
  seedBlight(world)
  seedSight(world, [{ position: encampment(world).position, levels: [] }])
  return world
}

/**
 * A campaign's new game, seeded `seed`: the ready-made party; with `--near-source` the world rebuilt as
 * `nearSourceWorld` (the encampment, where the party stands, is the same); and the trading post at `--trading-post`'s
 * level if given. Draws nothing more than `newGame`.
 */
export function campaignGame(seed: number, args: CliArgs): GameState {
  const game = newGame(startingParty(args), null, seed)
  if (args.nearSource) game.world = nearSourceWorld(seed)
  if (args.tradingPost !== null) game.world.tradingPost = args.tradingPost
  return game
}

/**
 * The waiting twin (A9): the yields' value a day over `days` of the campaign
 * seeded `seed`, its company left idle at the encampment from the first day.
 * A game of its own, from the same start as `startCampaign`'s: it fights,
 * buys and sells nothing, and shares no game, stream or battle id with the
 * campaign. Days pass until the world turn reaches `days` (as the campaign's
 * `days` is its last turn) or the world is no longer active (the encampment
 * lost); the value is divided by `days` all the same.
 */
export function waitingIncome(seed: number, args: CliArgs, days: number): number {
  if (days <= 0) return 0
  const game = campaignGame(seed, args)
  let value = 0
  while (game.world.turn < days && worldActive(game.world)) {
    const report = passDay(game)
    if (!report) break
    value += yieldValue(report.events)
  }
  return value / days
}

/**
 * Plays one campaign and returns each battle's events, in the order fought,
 * with a record of the rest. A new party sets out from the encampment of a
 * new world (seeded with the campaign's seed) and goes where `nextTarget`
 * sends it, each nest at its own threat. Its days run on the company's day
 * loop (company.ts): the policy (`decide`) gives the party its next order,
 * errand or day's act whenever it is idle or its order was cut short, and
 * `advance` runs the orders' days, the blight going on. It carries its hit
 * points from battle to battle, takes `rewardVictory` after each win and
 * spends what that brought with `autoAdvance`, and camps where it won until
 * its wounds are healed, again whenever an event breaks camp. The campaign
 * ends when the Source is beaten, a battle is not won, the encampment falls,
 * or `MAX_CAMPAIGN_DAYS` pass. Item loot is taken into the baggage after each
 * win and sold at the next home visit, never worn (with `--near-source` it is
 * left alone, as the early bands were tuned without it): the heroes keep their
 * starting gear, bettered at the trading post and by crafting; rune loot is
 * taken after each win (`takeRunes`) and embedded at the workshop.
 */
export function runCampaign(campaign: number, seed: number, args: CliArgs, firstBattleId = 0): Campaign {
  const run = startCampaign(campaign, seed, args, firstBattleId)
  let last: DayReport | undefined
  for (;;) {
    const round = playRound(run, last)
    if (!Array.isArray(round)) return finishCampaign(run, round)
    last = round.at(-1)
  }
}

/**
 * One round of the campaign: each party asked once, in list order (a party a
 * wipe or the hall formed included, a wiped one left out), if it needs a
 * decision (`needsDecision`), the vanguard by `decide` and a guard by
 * `decideGuard`, until it stands under an order; then the days `advance`
 * runs (`advanceLimit`), taken in. Returns those days, or how the campaign ended.
 */
export function playRound(run: CampaignRun, last: DayReport | undefined): DayReport[] | CampaignOutcome {
  const { game } = run
  const asked = new Set<Expedition>()
  for (let party; (party = game.parties.find((p) => !asked.has(p))); ) {
    asked.add(party)
    if (!needsDecision(run, party, last)) continue
    for (;;) {
      const policy = roleOf(run, party) === 'guard' ? decideGuard : decide
      const done = carryOut(run, party, policy(run, party))
      if (done === 'standing') break
      if (done !== null) return done
    }
  }
  const reports = advance(game, advanceLimit(game))
  takeDays(run, reports)
  return reports
}
