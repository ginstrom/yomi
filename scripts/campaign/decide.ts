// Each party's plan, and the vanguard's and guards' choice of what to do next.
import { monsterStrength } from '../../src/game/blight.ts'
import { canBuildTower, improveRefusal } from '../../src/game/buildings.ts'
import { isContacted } from '../../src/game/trade.ts'
import { FORGE_LEVEL } from '../../src/game/crafting.ts'
import { presenceOf, type DayAction, type Expedition } from '../../src/game/expedition.ts'
import { partyById, type GameState } from '../../src/game/gameState.ts'
import { atGuildHall, partyLimit } from '../../src/game/guildHall.ts'
import { canCamp, partyWounded } from '../../src/game/camp.ts'
import { type OrderRequest } from '../../src/game/company.ts'
import { daysToFall, sites } from '../../src/game/territory.ts'
import { ENCAMPMENT_ID, encampment, worldActive, type MonsterLocation, type QuietLocation, type WorldState } from '../../src/game/worldMap.ts'
import { hexDistance, hexEquals, type Hex } from '../../src/grid/hex.ts'
import { FILL_BEFORE_THREAT, hallErrand, GUARD_MIN_SIZE, canHire } from './hall.ts'
import { type CliArgs, type LoggedEvent } from './battle.ts'
import { MAX_CAMPAIGN_DAYS, type CampaignOutcome, type CampaignRecord, type Role, lowestLevel } from './record.ts'
import { heldThreatened, improveErrand, contactErrand, routeRaiders, towerErrand, nextTarget } from './targets.ts'
import { leadFoeResistance, forgeErrand } from './gear.ts'

/**
 * Where a party stands in the careful party's round, which runs: home to the
 * guild hall when there is a hall errand (`home`), the hall's and facilities'
 * errands there (`hall`), the vanguard's walk to a trade partner to contact
 * (`contact`, from `choose` and back), the walk to the next target (`target`),
 * the battle (`fight`, then `won`), a watchtower (`tower`, or first the walk
 * to a hex where one guards a road, `road_tower`), the improve errand
 * (`improve`, then `build` once there), a field craft (`craft`, then
 * `crafted`), camping until healed (`heal`, casting the party's heals, then
 * `camp`, the camp order), and back to the top (`start`). A guard's round
 * (`decideGuard`) chooses at `start` and walks in its choice's phase
 * (`reinforce`, `defend`, `train`, `garrison`, or `return` home, then `idle`
 * there), sharing the vanguard's from `fight` to `camp`.
 */
export type Phase =
  | 'start'
  | 'reinforce'
  | 'defend'
  | 'train'
  | 'garrison'
  | 'return'
  | 'idle'
  | 'home'
  | 'hall'
  | 'choose'
  | 'contact'
  | 'target'
  | 'fight'
  | 'won'
  | 'tower'
  | 'road_tower'
  | 'improve'
  | 'build'
  | 'craft'
  | 'crafted'
  | 'heal'
  | 'camp'

/** A party's place in the round, and what it is walking to. */
export interface Plan {
  phase: Phase
  /** Where the walk of a walking phase (`home`, `target`, `build`) is going. */
  to: Hex | null
  /** The nest or the Source it is walking to and fights. */
  target: MonsterLocation | null
  /** Whether the walk's last order got the party nowhere: no way there, or a nest on the road's first hex. */
  stalled: boolean
  /** The order whose days the next `advance` runs for it, if any. */
  running: 'travel' | 'camp' | 'day' | 'meet' | null
  /** A guard's: the held site it garrisons or walks to garrison. */
  site: string | null
  /** A guard's: reinforcing was refused (a meet or an exchange), so it takes its next priority until days pass. */
  skipReinforce: boolean
  /** A guard's: it promoted a hero and goes home before anything else. */
  recall: boolean
  /** A guard's: the day it last ran the hall's errands, and last waited on monsters, so neither repeats within a day. */
  hallDay: number
  waitDay: number
  /** The vanguard's: the partners it has walked to (or given up walking to) on a contact errand, never sought again. */
  contactsTried: string[]
}

export function newPlan(): Plan {
  return { phase: 'start', to: null, target: null, stalled: false, running: null, site: null, skipReinforce: false, recall: false, hallDay: -1, waitDay: -1, contactsTried: [] }
}

/** What the policy has a party do next. */
export type Decision =
  | { kind: 'finish'; outcome: CampaignOutcome }
  /** At the guild hall: `visitGuildHall`, then `visitFacilities`; no time passes. */
  | { kind: 'hall' }
  /** Fight the target it confronts. */
  | { kind: 'fight'; target: MonsterLocation }
  /** A standing order, whose days `advance` runs (none for idle or garrison). */
  | { kind: 'order'; order: OrderRequest }
  /** A guard's: its highest-level hero joins the vanguard on its hex (`exchange`). */
  | { kind: 'promote' }
  /** A guard's: it stands as it is (idle, or garrisoned) while the days run. */
  | { kind: 'stand' }
  /** A one-day action. */
  | { kind: 'act'; action: DayAction }
  /** One craft: at a workshop `craftGear` with a limit of 1, at once; in the field the one it would make (`fieldCraft`), a day's act. */
  | { kind: 'craft' }
  /** Cast the party's heals (`autoHeal`); no time passes. */
  | { kind: 'heal' }

/** A campaign under way: the game, what it has fought and recorded, and each party's plan by id. */
export interface CampaignRun {
  campaign: number
  seed: number
  args: CliArgs
  firstBattleId: number
  game: GameState
  battles: LoggedEvent[][]
  record: CampaignRecord
  plans: Map<string, Plan>
  /** The vanguard's party id: the party that marches on the nests and the Source, whose levels the record ends with. */
  vanguard: string
  /** Each party's role, by id; `vanguard` is the one truth for which party is the vanguard. */
  roles: Map<string, Role>
  /** The yields' value so far (`yieldValue`), which `incomePerDay` is made of. */
  income: number
  /** Each trade route's raids so far, by route id, for the record's route counts (`tally`). */
  routes: Map<string, RouteTally>
}

/**
 * What `tally` keeps of one trade route since it was last opened (`route_opened` starts it afresh: an abandoned route
 * may be opened again under the same id): the turn it was last told safe (null once a raid answered it), its raided
 * yield days in all, and whether it was abandoned.
 */
export interface RouteTally {
  restoredOn: number | null
  raidedDays: number
  abandoned: boolean
}

/** Party `party`'s role in the run, a guard's for a party the run has no role for. */
export function roleOf(run: CampaignRun, party: Expedition): Role {
  return run.roles.get(party.id) ?? 'guard'
}

/** Makes party `id` the vanguard, the one it replaces a guard. */
export function setVanguard(run: CampaignRun, id: string): void {
  if (run.roles.get(run.vanguard) === 'vanguard') run.roles.set(run.vanguard, 'guard')
  run.vanguard = id
  run.roles.set(id, 'vanguard')
}

/** The plan of party `party`, a new one if it has none yet. */
export function planOf(run: CampaignRun, party: Expedition): Plan {
  let plan = run.plans.get(party.id)
  if (!plan) run.plans.set(party.id, (plan = newPlan()))
  return plan
}

/** Starts a walk to `to` in the plan's next phase. */
function walk(plan: Plan, phase: Phase, to: Hex): void {
  plan.phase = phase
  plan.to = to
  plan.stalled = false
}

/**
 * Where a walk stands: arrived (true), given up (false: its last order got
 * nowhere, the game is over or the days are out), or `'go'`, a fresh travel
 * order wanted, planned from where the party stands.
 */
function walking(world: WorldState, party: Expedition, plan: Plan): boolean | 'go' {
  if (plan.stalled) return false
  if (hexEquals(party.position, plan.to!)) return true
  if (!worldActive(world) || world.turn > MAX_CAMPAIGN_DAYS) return false
  return 'go'
}

/**
 * The careful party's policy: what `party` does next, moving its plan on
 * through the phases that need nothing done. Asked whenever the party is idle
 * or its order was cut short; a walk cut short is ordered again to the same
 * hex, and a camp cut short casts the party's heals again before its next
 * camp order, as calling `travel` and `campUntilHealed` again did.
 */
export function decide(run: CampaignRun, party: Expedition): Decision {
  const { game, args } = run
  const { world } = game
  const plan = planOf(run, party)
  const finish = (outcome: CampaignOutcome): Decision => ({ kind: 'finish', outcome })
  for (;;) {
    switch (plan.phase) {
      case 'start': {
        if (world.status === 'lost') return finish('encampment')
        if (world.turn > MAX_CAMPAIGN_DAYS) return finish('timeout')
        // A guard made the vanguard may come upon the nest it was walking to: that it fights first.
        const facing = world.locations.find((l): l is MonsterLocation => l.kind === 'monsters' && l.id === party.confronting)
        if (facing) {
          plan.target = facing
          walk(plan, 'target', facing.position)
          continue
        }
        // A guard walking to meet the vanguard: the vanguard walks to meet it too (stage 12 step 06; the guard's walk
        // alone left promotions at about 0 in the long campaign).
        const meeting = game.parties.find((p) => p !== party && p.order.kind === 'meet' && p.order.party === party.id && !hexEquals(p.position, party.position))
        if (meeting && !plan.skipReinforce) return { kind: 'order', order: { kind: 'meet', party: meeting.id } }
        const home = world.locations.find((l) => l.id === ENCAMPMENT_ID)!.position
        // Only a guard that can really reinforce keeps the vanguard from its refill when its next nest is in the outer
        // rings (stage 15, C2, gated by step 05); nearer in, any guard does, as before.
        const guards = game.parties.filter((p) => p !== party && roleOf(run, p) === 'guard')
        const guarded = () =>
          guards.length > 0 &&
          (guards.some((p) => canReinforce(world, p, party)) ||
            (nextTarget(world, party, args.readyLevel, takenTargets(run, party))?.threat ?? 0) < FILL_BEFORE_THREAT)
        // The workshop check repeats forgeErrand's own, so nextTarget is not walked on every decide below level 4.
        const errand = () =>
          hallErrand(game, party, args.parties, guarded) ||
          (world.workshop >= FORGE_LEVEL[3] && forgeErrand(game, party, leadFoeResistance(party, nextTarget(world, party, args.readyLevel, takenTargets(run, party)))))
        if (!hexEquals(party.position, home) && errand()) walk(plan, 'home', home)
        else plan.phase = 'hall'
        continue
      }
      case 'home': {
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        if (!walked) return finish(worldActive(world) ? 'timeout' : 'encampment')
        plan.phase = 'hall'
        continue
      }
      case 'hall':
        // Done at once, whatever brought the party home.
        plan.phase = 'choose'
        if (atGuildHall(world, party)) return { kind: 'hall' }
        continue
      case 'choose': {
        // A trade partner near, before the next nest.
        const partner = contactErrand(world, party, new Set(plan.contactsTried))
        if (partner) {
          plan.contactsTried.push(partner.id)
          plan.target = null
          walk(plan, 'contact', partner.position)
          continue
        }
        const next = nextTarget(world, party, args.readyLevel, takenTargets(run, party))
        if (!next) return finish('timeout')
        plan.target = next
        walk(plan, 'target', next.position)
        continue
      }
      case 'contact': {
        // Contact comes with the day the party ends on the partner's hex; a walk given up chooses again, as does one
        // whose partner was contacted on the way or which a threatened held site calls off.
        if (isContacted(world, plan.contactsTried.at(-1)!) || heldThreatened(world)) {
          plan.phase = 'choose'
          continue
        }
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        plan.phase = 'choose'
        continue
      }
      case 'target': {
        // A guard may have beaten it first: the party chooses again.
        if (plan.target && !world.locations.some((l) => l.id === plan.target!.id)) {
          plan.phase = 'choose'
          continue
        }
        // The journey stops for what happens on the way; the careful party takes note and goes on.
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        if (!worldActive(world)) return finish('encampment')
        if (!walked) return finish('timeout')
        plan.phase = 'fight'
        continue
      }
      default: {
        const next = afterBattle(world, party, plan)
        if (next) return next
        continue
      }
    }
  }
}

/**
 * One step of the round the vanguard and a guard share, from the battle to
 * camping until healed (`fight` to `camp`): the decision it makes, or null
 * when the plan moved on with nothing to do (to `start` at its end).
 */
function afterBattle(world: WorldState, party: Expedition, plan: Plan): Decision | null {
  const finish = (outcome: CampaignOutcome): Decision => ({ kind: 'finish', outcome })
  for (;;) {
    switch (plan.phase) {
      case 'fight':
        plan.phase = 'won'
        return { kind: 'fight', target: plan.target! }
      case 'won':
        if (world.status === 'won') return finish('source')
        plan.phase = 'tower'
        continue
      case 'tower': {
        // First a watchtower guarding an open road nearby; else one wherever the party stops on land that takes one and the stock affords it.
        const road = towerErrand(world, party)
        if (road && !hexEquals(road, party.position)) {
          walk(plan, 'road_tower', road)
          continue
        }
        plan.phase = 'improve'
        if (canBuildTower(world, party) === null) return { kind: 'act', action: { kind: 'tower' } }
        continue
      }
      case 'road_tower': {
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        plan.phase = 'improve'
        if (walked && canBuildTower(world, party) === null) return { kind: 'act', action: { kind: 'tower' } }
        continue
      }
      case 'improve': {
        // The next level of a held site nearby, if the Lodge allows it and the stock affords it; the party camps there.
        const site = improveErrand(world, party)
        if (site) walk(plan, 'build', site.position)
        else plan.phase = 'craft'
        continue
      }
      case 'build': {
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        plan.phase = 'craft'
        if (walked && improveRefusal(world, party) === null) return { kind: 'act', action: { kind: 'improve' } }
        continue
      }
      case 'craft':
        // A field craft on one piece of gear the stock affords, a day's work.
        plan.phase = 'crafted'
        if (canCamp(world, party)) return { kind: 'craft' }
        continue
      case 'crafted':
        if (!worldActive(world)) return finish('encampment')
        plan.phase = 'heal'
        continue
      case 'heal':
        if (partyWounded(party.members) && canCamp(world, party)) {
          plan.phase = 'camp'
          return { kind: 'heal' }
        }
        plan.phase = 'start'
        return null
      case 'camp':
        // Whole after the cast, it camps no day and stands under no order.
        plan.phase = 'heal'
        return { kind: 'order', order: partyWounded(party.members) ? { kind: 'camp' } : { kind: 'idle' } }
      default:
        throw new Error(`Not a phase after a battle: ${plan.phase}`)
    }
  }
}

/** The nests the other parties' plans are after (a cleared one is gone from the map, and so harmless). */
export function takenTargets(run: CampaignRun, party: Expedition): Set<string> {
  const taken = new Set<string>()
  for (const other of run.game.parties) {
    const target = other === party ? null : run.plans.get(other.id)?.target
    if (target) taken.add(target.id)
  }
  return taken
}

/** The held sites the other parties garrison or walk to garrison. */
function takenSites(run: CampaignRun, party: Expedition): Set<string> {
  const taken = new Set<string>()
  for (const other of run.game.parties) {
    const site = other === party ? null : run.plans.get(other.id)?.site
    if (site) taken.add(site)
  }
  return taken
}

/** What a guard means to do, by its priorities (decision 16). */
export type GuardChoice =
  | { kind: 'reinforce' }
  | { kind: 'defend'; target: MonsterLocation }
  | { kind: 'train'; target: MonsterLocation }
  | { kind: 'garrison'; site: QuietLocation }
  | { kind: 'home' }

/** How many levels a guard's best must outrank a full vanguard's lowest by for the two to swap (decision 16 as amended by the user). */
export const SWAP_LEVELS = 2

/**
 * Whether `guard` can reinforce `vanguard`: by joining it, when the vanguard
 * is under the party limit and the guard has two heroes or more, one within 3
 * levels of the vanguard's lowest; or by a swap, when the vanguard is full and
 * the guard's best outranks its lowest by `SWAP_LEVELS` or more.
 */
export function canReinforce(world: WorldState, guard: Expedition, vanguard: Expedition): boolean {
  const lowest = lowestLevel(vanguard.members)
  if (vanguard.members.length >= partyLimit(world)) return guard.members[promotedIndex(guard)].level >= lowest + SWAP_LEVELS
  if (guard.members.length < 2) return false
  return guard.members.some((member) => member.level >= lowest - 3)
}

/** The guard's hero a promotion sends to the vanguard: the highest level, the first on a tie. */
export function promotedIndex(guard: Expedition): number {
  return guard.members.reduce((best, member, i) => (member.level > guard.members[best].level ? i : best), 0)
}

/** The vanguard's hero a swap sends to the guard: the lowest level, the first on a tie. */
export function weakestIndex(party: Expedition): number {
  return party.members.reduce((worst, member, i) => (member.level < party.members[worst].level ? i : worst), 0)
}

/** Ties go to the lower location id. */
const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

/**
 * A guard's choice, in order (decision 16): reinforce the vanguard, by
 * meeting it; defend the threatened held site nearest to falling from the
 * nest pushing hardest on it; defend the open routes from the nearest nest
 * raiding one (`routeRaiders`); train on the nearest nest; garrison the
 * threatened held resource site with the fewest days to fall; else go home.
 * Only nests of a threat no higher than the guard's lowest level (at least 1),
 * never the Source, and none another party's plan is after; no site another
 * guard garrisons. Back home first after a promotion, and home to refill
 * when worn below `GUARD_MIN_SIZE` while a recruit can be had.
 */
export function guardChoice(run: CampaignRun, party: Expedition): GuardChoice {
  const { world } = run.game
  const plan = planOf(run, party)
  if (plan.recall) return { kind: 'home' }
  const vanguard = partyById(run.game, run.vanguard)
  if (!plan.skipReinforce && vanguard && vanguard !== party && canReinforce(world, party, vanguard)) return { kind: 'reinforce' }
  // Worn below a guard's smallest size, it goes home to refill while a recruit can be had.
  if (party.members.length < GUARD_MIN_SIZE && canHire(run.game)) return { kind: 'home' }
  const level = Math.max(1, lowestLevel(party.members))
  const taken = takenTargets(run, party)
  const nests = world.locations
    .filter((l): l is MonsterLocation => l.kind === 'monsters' && !l.source && l.threat <= level && !taken.has(l.id))
    .sort(byId)
  const threatened = sites(world)
    .filter((site) => world.threatened.includes(site.id) && world.held.includes(site.id))
    .map((site) => ({ site, days: daysToFall(world, [presenceOf(party)], site) ?? Infinity }))
    .sort((a, b) => a.days - b.days || byId(a.site, b.site))
  for (const { site } of threatened) {
    const push = (l: MonsterLocation) => monsterStrength(l) - hexDistance(l.position, site.position)
    const pushing = nests.filter((l) => push(l) > 0)
    if (pushing.length > 0) return { kind: 'defend', target: pushing.reduce((a, b) => (push(b) > push(a) ? b : a)) }
  }
  const distance = (l: MonsterLocation) => hexDistance(party.position, l.position)
  const nearest = (a: MonsterLocation, b: MonsterLocation) => (distance(b) < distance(a) ? b : a)
  const raiding = routeRaiders(world)
  const raidingNests = nests.filter((l) => raiding.includes(l))
  if (raidingNests.length > 0) return { kind: 'defend', target: raidingNests.reduce(nearest) }
  if (nests.length > 0) return { kind: 'train', target: nests.reduce(nearest) }
  const held = takenSites(run, party)
  const garrison = threatened.find(({ site }) => site.kind !== 'encampment' && !held.has(site.id))
  if (garrison) return { kind: 'garrison', site: garrison.site }
  return { kind: 'home' }
}

/**
 * A guard's policy (decision 16), over the same plan and decisions as the
 * vanguard's: asked whenever it is idle, garrisoned, or its order was cut
 * short, it answers monsters it confronts (fights a nest it is up to and no
 * one else is after, else waits a day), then makes its choice afresh
 * (`guardChoice`) and goes on with it: meets the vanguard and promotes a hero
 * on its hex; walks to a nest and fights it, then the vanguard's round after
 * a battle; walks to a site and garrisons it; or goes home, where it runs the
 * hall's errands on arrival and whenever there is a hall errand, and stands
 * idle. A walk that gets nowhere stands for the days, to choose again.
 */
export function decideGuard(run: CampaignRun, party: Expedition): Decision {
  const { game, args } = run
  const { world } = game
  const plan = planOf(run, party)
  const stand = (): Decision => {
    plan.phase = 'start'
    plan.target = null
    plan.site = null
    return { kind: 'stand' }
  }
  for (;;) {
    if (AFTER_BATTLE.has(plan.phase)) {
      const next = afterBattle(world, party, plan)
      if (next) return next
      continue
    }
    if (world.status === 'lost') return { kind: 'finish', outcome: 'encampment' }
    if (!worldActive(world)) return { kind: 'finish', outcome: 'source' }
    if (world.turn > MAX_CAMPAIGN_DAYS) return { kind: 'finish', outcome: 'timeout' }
    if (party.confronting !== null) {
      const here = world.locations.find((l): l is MonsterLocation => l.id === party.confronting && l.kind === 'monsters')
      const vanguard = partyById(game, run.vanguard)
      const withVanguard = vanguard && vanguard !== party && hexEquals(vanguard.position, party.position)
      if (withVanguard && !plan.skipReinforce && !plan.recall && canReinforce(world, party, vanguard)) return { kind: 'promote' }
      if (here && !withVanguard && !here.source && here.threat <= Math.max(1, lowestLevel(party.members)) && !takenTargets(run, party).has(here.id)) {
        plan.target = here
        plan.site = null
        plan.phase = 'fight'
        continue
      }
      // Not its to fight: it waits a day, resting as in camp, and walks off after.
      if (plan.waitDay === world.turn) return stand()
      plan.waitDay = world.turn
      return { kind: 'act', action: { kind: 'wait' } }
    }
    const choice = guardChoice(run, party)
    switch (choice.kind) {
      case 'reinforce': {
        plan.phase = 'reinforce'
        plan.target = null
        plan.site = null
        const vanguard = partyById(game, run.vanguard)!
        if (hexEquals(vanguard.position, party.position)) return { kind: 'promote' }
        return { kind: 'order', order: { kind: 'meet', party: vanguard.id } }
      }
      case 'defend':
      case 'train': {
        if (plan.phase !== choice.kind || plan.target?.id !== choice.target.id) {
          walk(plan, choice.kind, choice.target.position)
          plan.target = choice.target
          plan.site = null
        }
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        if (!walked) return stand()
        plan.phase = 'fight'
        continue
      }
      case 'garrison': {
        if (plan.phase !== 'garrison' || plan.site !== choice.site.id) {
          walk(plan, 'garrison', choice.site.position)
          plan.target = null
          plan.site = choice.site.id
        }
        const walked = walking(world, party, plan)
        if (walked === 'go') return { kind: 'order', order: { kind: 'travel', to: plan.to! } }
        if (!walked) return stand()
        if (party.order.kind === 'garrison') return { kind: 'stand' }
        return { kind: 'order', order: { kind: 'garrison' } }
      }
      case 'home': {
        const home = encampment(world).position
        plan.target = null
        plan.site = null
        if (!hexEquals(party.position, home)) {
          if (plan.phase !== 'return') walk(plan, 'return', home)
          if (walking(world, party, plan) === 'go') return { kind: 'order', order: { kind: 'home' } }
          return stand()
        }
        // Home: the hall's errands on arrival, and again when there is one, once a day at most.
        const arrived = plan.phase !== 'idle'
        plan.phase = 'idle'
        plan.recall = false
        if (plan.hallDay !== world.turn && (arrived || hallErrand(game, party, args.parties))) {
          plan.hallDay = world.turn
          return { kind: 'hall' }
        }
        return { kind: 'stand' }
      }
    }
  }
}

/** The phases from the battle to camping until healed, which the vanguard and a guard share (`afterBattle`). */
const AFTER_BATTLE: ReadonlySet<Phase> = new Set(['fight', 'won', 'tower', 'road_tower', 'improve', 'build', 'craft', 'crafted', 'heal', 'camp'])
