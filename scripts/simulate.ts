#!/usr/bin/env node
// Headless battle simulator for balancing: runs the same BattleEngine the
// game uses many times, with each side driven by a named policy, and writes
// every event to a JSONL file plus a summary of win rate / damage / hit rate.
// Each battle's battle_start event records its seed and policies, so any
// single battle can be replayed.
//
// With --campaign each of --battles is a whole campaign instead: a new party
// sets out on a new world with the blight spreading, fights its nests,
// carrying its wounds and spending its levels, and marches on the Source when
// ready, until it beats it, falls, or loses the encampment. That is how
// scaling is judged; see `.claude/skills/yomi-balance/levers.md`.
//
// Usage: node scripts/simulate.ts [--battles 1000] [--out logs/battles.jsonl] [--seed 1] [--max-rounds 200]
//                                 [--player-policy aggressive] [--enemy-policy aggressive]
//                                 [--player-weapon iron_sword] [--player-kit own|expected]
//                                 [--encounter goblin_raid] [--threat 1] [--party-level 1]
//                                 [--log jsonl|none]
//                                 [--campaign] [--ready-level 18] [--parties 3] [--waiting] [--trading-post 4] [--near-source]
//                                 [--plans melee=swordmaster,archery=ranger,magic=cryomancer]
import { closeSync, mkdirSync, openSync, writeSync } from 'node:fs'
import { dirname } from 'node:path'
import { randomSeed } from '../src/combat/rng.ts'
import { type BattleEvent, type Side, type UnitId } from '../src/engine/battleEngine.ts'
import { POLICIES, isPolicyName, type PolicyName } from '../src/engine/policies.ts'
import { PLAN_IDS, type PlanId } from '../src/character/progression.ts'
import { type PathId } from '../src/character/trees.ts'
import { type PerkId } from '../src/character/perks.ts'
import { SKILL_IDS, type SkillId } from '../src/character/skills.ts'
import { ABILITY_IDS, MONSTER_ABILITY_IDS, type AbilityId } from '../src/combat/abilities.ts'
import { ENCOUNTERS, type EncounterId } from '../src/game/encounters.ts'
import { partyFighters, type Party } from '../src/game/party.ts'
import { ABANDON_AFTER } from '../src/game/trade.ts'
import { MAX_PARTIES } from '../src/game/expedition.ts'
import { MAX_TRADING_POST_LEVEL } from '../src/game/tradingPost.ts'
import { YIELD_DAYS } from '../src/game/territory.ts'
import { SOURCE_THREAT } from '../src/game/worldMap.ts'
import { GRADE_DEFS } from '../src/inventory/grades.ts'
import { itemById, type Item } from '../src/inventory/inventory.ts'
import { deriveCombatStats } from '../src/character/character.ts'
import { hallCap } from './campaign/hall.ts'
import { type CliArgs, type LoggedEvent, fight, raisedParty, encounterLeadResistance } from './campaign/battle.ts'
import { CAMPAIGN_SEED_STEP, SOURCE_READY_LEVEL, NEAR_SOURCE, type CampaignOutcome, type CampaignRecord, type Role, LEVEL_MARKS, type LevelMark, type KitRole, KIT_ROLES, expectedKit } from './campaign/record.ts'
import { expectedGear } from './campaign/gear.ts'
import { runCampaign } from './campaign/run.ts'
import { battlePacing, pacingLine, type BattlePacing } from './pacing.ts'

function parsePlans(flag: string, raw: string): CliArgs['plans'] {
  const plans: CliArgs['plans'] = {}
  for (const entry of raw.split(',')) {
    const at = entry.indexOf('=')
    if (at < 0) throw new Error(`${flag} entries are role=plan, got "${entry}"`)
    const role = entry.slice(0, at)
    const plan = entry.slice(at + 1)
    if (!(SKILL_IDS as readonly string[]).includes(role)) throw new Error(`${flag} role must be one of ${SKILL_IDS.join(', ')}, got "${role}"`)
    if (!(PLAN_IDS as readonly string[]).includes(plan)) throw new Error(`${flag} plan must be one of ${PLAN_IDS.join(', ')}, got "${plan}"`)
    if (Object.hasOwn(plans, role)) throw new Error(`${flag} role ${role} given twice`)
    plans[role as SkillId] = plan as PlanId
  }
  return plans
}


function positiveInt(flag: string, raw: string): number {
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1) throw new Error(`${flag} must be a positive integer, got "${raw}"`)
  return n
}

function policyName(flag: string, raw: string): PolicyName {
  if (!isPolicyName(raw)) throw new Error(`${flag} must be one of ${Object.keys(POLICIES).join(', ')}, got "${raw}"`)
  return raw
}

/** Any item that goes in the weapon hand, by any id `itemById` builds: graded and modified ones too. */
function weapon(flag: string, raw: string): Item {
  const item = itemById(raw)
  if (!item || item.slot !== 'mainHand') throw new Error(`${flag} must be the id of a weapon, such as iron_sword, yew_bow@2 or iron_sword+light1, got "${raw}"`)
  return item
}

function encounterId(flag: string, raw: string): EncounterId {
  if (!Object.hasOwn(ENCOUNTERS, raw)) throw new Error(`${flag} must be one of ${Object.keys(ENCOUNTERS).join(', ')}, got "${raw}"`)
  return raw as EncounterId
}

/** The flags that pick one battle to fight, which a campaign picks for itself. */
const SINGLE_BATTLE_FLAGS = ['--encounter', '--threat', '--party-level']

export function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    battles: 1000,
    outPath: 'logs/battles.jsonl',
    log: 'jsonl',
    seed: null,
    maxRounds: 200,
    policies: { player: 'aggressive', enemy: 'aggressive' },
    playerWeapon: null,
    playerKit: 'own',
    encounter: 'goblin_raid',
    threat: 1,
    partyLevel: 1,
    campaign: false,
    readyLevel: SOURCE_READY_LEVEL,
    parties: MAX_PARTIES,
    plans: {},
    waiting: false,
    tradingPost: null,
    nearSource: false,
  }
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]
    const value = () => {
      const v = argv[++i]
      if (v === undefined) throw new Error(`Missing value for ${flag}`)
      return v
    }
    switch (flag) {
      case '--battles':
        args.battles = positiveInt(flag, value())
        break
      case '--out':
        args.outPath = value()
        break
      case '--log': {
        const raw = value()
        if (raw !== 'jsonl' && raw !== 'none') throw new Error(`--log must be jsonl or none, got "${raw}"`)
        args.log = raw
        break
      }
      case '--seed':
        args.seed = Number(value())
        if (!Number.isInteger(args.seed)) throw new Error(`--seed must be an integer`)
        break
      case '--max-rounds':
        args.maxRounds = positiveInt(flag, value())
        break
      case '--player-policy':
        args.policies.player = policyName(flag, value())
        break
      case '--enemy-policy':
        args.policies.enemy = policyName(flag, value())
        break
      case '--player-weapon':
        args.playerWeapon = weapon(flag, value())
        break
      case '--player-kit': {
        const raw = value()
        if (raw !== 'own' && raw !== 'expected') throw new Error(`--player-kit must be own or expected, got "${raw}"`)
        args.playerKit = raw
        break
      }
      case '--encounter':
        args.encounter = encounterId(flag, value())
        break
      case '--threat':
        args.threat = positiveInt(flag, value())
        break
      case '--party-level':
        args.partyLevel = positiveInt(flag, value())
        break
      case '--campaign':
        args.campaign = true
        break
      case '--ready-level':
        args.readyLevel = positiveInt(flag, value())
        break
      case '--parties': {
        const raw = value()
        const n = Number(raw)
        if (!Number.isInteger(n) || n < 1 || n > MAX_PARTIES) throw new Error(`--parties must be from 1 to ${MAX_PARTIES}, got "${raw}"`)
        args.parties = n
        break
      }
      case '--plans':
        args.plans = parsePlans(flag, value())
        break
      case '--waiting':
        args.waiting = true
        break
      case '--trading-post': {
        const raw = value()
        const n = Number(raw)
        if (!Number.isInteger(n) || n < 1 || n > MAX_TRADING_POST_LEVEL) throw new Error(`--trading-post must be from 1 to ${MAX_TRADING_POST_LEVEL}, got "${raw}"`)
        args.tradingPost = n
        break
      }
      case '--near-source':
        args.nearSource = true
        break
      default:
        throw new Error(`Unknown argument: ${flag}`)
    }
  }
  const refused = SINGLE_BATTLE_FLAGS.filter((flag) => argv.includes(flag))
  if (args.campaign && refused.length > 0) {
    throw new Error(`${refused.join(', ')} cannot be used with --campaign, which fights each location at its own threat`)
  }
  if (args.campaign && args.playerKit === 'expected') {
    throw new Error('--player-kit expected cannot be used with --campaign, whose parties buy, forge and rune their own gear')
  }
  if (args.playerKit === 'expected' && args.playerWeapon) throw new Error('choose one of --player-kit expected and --player-weapon')
  if (!args.campaign && argv.includes('--ready-level')) {
    throw new Error('--ready-level applies only to --campaign, which marches on the Source when the party is ready')
  }
  if (!args.campaign && argv.includes('--parties')) {
    throw new Error('--parties applies only to --campaign, whose company fields its parties')
  }
  if (!args.campaign && argv.includes('--waiting')) {
    throw new Error('--waiting applies only to --campaign, whose world the twin waits in')
  }
  if (!args.campaign && argv.includes('--trading-post')) {
    throw new Error('--trading-post applies only to --campaign, whose world has the post')
  }
  if (!args.campaign && argv.includes('--near-source')) {
    throw new Error('--near-source applies only to --campaign, whose world has the Source')
  }
  return args
}

/** The party of one battle: `raisedParty`, and with `--player-kit expected` each member in `expectedGear` for `--party-level`, against the encounter's lead foe at `--threat`. */
function battleParty(args: CliArgs): Party {
  const party = raisedParty(args)
  if (args.playerKit === 'expected') {
    const lead = encounterLeadResistance(args.encounter, args.threat, party)
    for (const member of party) expectedGear(member, args.partyLevel, lead)
  }
  return party
}

/** What the single-battle summary line says of the party's kit: nothing for `own`; for `expected`, its tier, low grade and low runes. */
export function kitLabel(args: CliArgs): string {
  if (args.playerKit !== 'expected') return ''
  const kit = expectedKit(args.partyLevel)
  const grade = GRADE_DEFS[kit.grades[0]].prefix.trim() || 'plain'
  const runes = kit.sockets[0] === 0 ? '0 runes' : `${kit.sockets[0]} ${kit.sockets[0] === 1 ? 'rune' : 'runes'} of rank ${kit.ranks[0]}`
  return `, expected kit (tier ${kit.tier} ${grade}, ${runes})`
}

export function runBattle(battleId: number, seed: number, args: CliArgs): LoggedEvent[] {
  const party = battleParty(args)
  const { setup } = ENCOUNTERS[args.encounter](partyFighters(party), args.threat)
  const meta = { encounter: args.encounter, threat: args.threat, partyLevel: args.partyLevel }
  return fight(setup, seed, party, args, meta).getLog().map((event) => ({ ...event, battleId }))
}

/**
 * One row of `KITTED_FIGHTER_GROWTH` (`src/combat/combat.ts`), measured: the ready-made fighter raised to
 * `level` (`raisedParty`) in `expectedGear(fighter, level, 0)`: [level, chance to hit, hit points, mean damage a
 * turn], the last its attacks a turn (floor(actionPoints / attackApCost)) times the mean of its damage roll plus
 * the damage its on-hit entries add to every hit (a bane entry, which only some foes take, not counted).
 */
export function kittedFighterRow(level: number): [number, number, number, number] {
  const [fighter] = raisedParty({ ...parseArgs([]), partyLevel: level })
  expectedGear(fighter, level, 0)
  const stats = deriveCombatStats(fighter)
  const onHit = (stats.onHit ?? []).reduce((sum, entry) => sum + (entry.bane ? 0 : entry.damage), 0)
  const hit = (stats.damage.count * (stats.damage.sides + 1)) / 2 + stats.damage.bonus + onHit
  return [level, stats.toHit, stats.maxHp, Math.floor(stats.actionPoints / stats.attackApCost) * hit]
}

export interface Summary {
  battles: number
  playerWins: number
  enemyWins: number
  /** Battles abandoned at --max-rounds. */
  unresolved: number
  /** Rounds per decided battle; battles counted under `unresolved` are left out. */
  avgRounds: number
  avgPlayerDamageDealt: number
  avgEnemyDamageDealt: number
  playerHitRate: number
  enemyHitRate: number
  playerCritRate: number
  enemyCritRate: number
  /** Free attacks provoked by leaving a zone of control, per battle. */
  avgOpportunityAttacks: number
  /** Attacks on a defender's side or rear arc, given its facing, per battle. */
  avgSideAttacks: number
  avgRearAttacks: number
  /** Spells cast, per battle. A spell's damage counts in the damage dealt, and so does a status's damage, to the side it hurt the foes of; the hit and critical rates are of weapon attacks only. */
  avgPlayerCasts: number
  avgEnemyCasts: number
  /** Area abilities used, per battle. Their damage counts in the damage dealt by the user's side, and their statuses in its statuses laid. */
  avgPlayerAreaAttacks: number
  avgEnemyAreaAttacks: number
  /** Hit points restored by spells in battle, a drain's included, per battle, by the caster's side. */
  avgPlayerHealing: number
  avgEnemyHealing: number
  /** Statuses laid by spells and area abilities, per battle, by the caster's or user's side. */
  avgPlayerStatuses: number
  avgEnemyStatuses: number
  /** Techniques (the heroes' abilities) used, per battle, by ability id and side; a routine of strikes counts once, and only the ids used appear. */
  playerTechniques: Partial<Record<AbilityId, number>>
  enemyTechniques: Partial<Record<AbilityId, number>>
  /** Units a Taunt laid `taunted` on, and units a strike laid `pinned` on (Pin, Pinning Shot), per battle, by the user's side. */
  avgPlayerTaunts: number
  avgEnemyTaunts: number
  avgPlayerPins: number
  avgEnemyPins: number
  /** Mana spent on techniques, per battle, by side. */
  avgPlayerTechniqueMana: number
  avgEnemyTechniqueMana: number
  /** Stage-3 traits, per battle, by side: counter-attacks and deathblows by the striker's side, revives by the caster's, and Unbreakable saves by the side of the unit kept standing. */
  avgPlayerCounters: number
  avgEnemyCounters: number
  avgPlayerDeathblows: number
  avgEnemyDeathblows: number
  avgPlayerRevives: number
  avgEnemyRevives: number
  avgPlayerUnbreakableSaves: number
  avgEnemyUnbreakableSaves: number
}

/** A hero's technique; the monsters' abilities (`MONSTER_ABILITY_IDS`) are counted with the area attacks and not among them. */
const isTechnique = (id: AbilityId) => !MONSTER_ABILITY_IDS.includes(id)
const sides = (): Record<Side, number> => ({ player: 0, enemy: 0 })

/** Adds up what `summarize` reports, an event at a time, so a long run need not be held in memory. */
class Tally {
  private playerWins = 0
  private enemyWins = 0
  private totalRounds = 0
  private damage: Record<Side, number> = { player: 0, enemy: 0 }
  private attacks: Record<Side, number> = { player: 0, enemy: 0 }
  private hits: Record<Side, number> = { player: 0, enemy: 0 }
  private crits: Record<Side, number> = { player: 0, enemy: 0 }
  private casts: Record<Side, number> = { player: 0, enemy: 0 }
  private areaAttacks: Record<Side, number> = { player: 0, enemy: 0 }
  private healing: Record<Side, number> = { player: 0, enemy: 0 }
  private statuses: Record<Side, number> = { player: 0, enemy: 0 }
  private techniques: Record<Side, Partial<Record<AbilityId, number>>> = { player: {}, enemy: {} }
  private taunts = sides()
  private pins = sides()
  private techniqueMana = sides()
  private counters = sides()
  private deathblows = sides()
  private revives = sides()
  private saves = sides()
  private opportunityAttacks = 0
  private sideAttacks = 0
  private rearAttacks = 0
  // Attacks and casts name units; each battle's battle_start says which side they're on.
  private sideOf = new Map<UnitId, Side>()

  add(event: BattleEvent): void {
    if (event.type === 'battle_start') this.sideOf = new Map(event.units.map((u) => [u.id, u.side]))
    if (event.type === 'battle_end' && event.winner) {
      this.totalRounds += event.round
      if (event.winner === 'player') this.playerWins++
      else this.enemyWins++
    }
    if (event.type === 'attack') {
      if (event.opportunity) this.opportunityAttacks++
      if (event.arc === 'side') this.sideAttacks++
      if (event.arc === 'rear') this.rearAttacks++
      const side = this.sideOf.get(event.attacker) === 'player' ? 'player' : 'enemy'
      this.attacks[side]++
      // The weapon's damage, then its on-hit damage, heal and statuses (runes).
      this.damage[side] += event.damage
      for (const bonus of event.bonus) this.damage[side] += bonus.damage
      this.healing[side] += event.healed ?? 0
      this.statuses[side] += event.onHitStatuses?.length ?? 0
      if (event.hit) this.hits[side]++
      if (event.critical) this.crits[side]++
      if (event.status?.id === 'pinned') this.pins[side]++
      if (event.counter) this.counters[side]++
      if (event.deathblow) this.deathblows[side]++
      if (event.endured) this.saves[this.sideOf.get(event.defender) === 'player' ? 'player' : 'enemy']++
      // A technique's first strike is the one that paid its action points; the rest of a routine are free.
      if (event.ability && isTechnique(event.ability) && !event.opportunity && event.apCost > 0) {
        this.useTechnique(side, event.ability, event.manaCost)
      }
    }
    if (event.type === 'cast') {
      const side = this.sideOf.get(event.caster) === 'player' ? 'player' : 'enemy'
      this.casts[side]++
      this.healing[side] += event.drained
      for (const outcome of event.outcomes) {
        this.damage[side] += outcome.damage
        this.healing[side] += outcome.healed
        if (outcome.status) this.statuses[side]++
        if (outcome.revived) this.revives[side]++
        if (outcome.endured) this.saves[this.sideOf.get(outcome.unit) === 'player' ? 'player' : 'enemy']++
      }
    }
    if (event.type === 'ability') {
      const side = this.sideOf.get(event.unit) === 'player' ? 'player' : 'enemy'
      this.areaAttacks[side]++
      if (isTechnique(event.ability)) this.useTechnique(side, event.ability, event.manaCost)
      for (const outcome of event.outcomes) {
        this.damage[side] += outcome.damage
        if (outcome.status) this.statuses[side]++
        if (outcome.status?.id === 'taunted') this.taunts[side]++
        if (outcome.endured) this.saves[this.sideOf.get(outcome.unit) === 'player' ? 'player' : 'enemy']++
      }
    }
    if (event.type === 'status_tick') {
      if (event.endured) this.saves[this.sideOf.get(event.unit) === 'player' ? 'player' : 'enemy']++
      this.damage[this.sideOf.get(event.unit) === 'player' ? 'enemy' : 'player'] += event.damage
    }
  }

  private useTechnique(side: Side, ability: AbilityId, manaCost: number | undefined): void {
    this.techniques[side][ability] = (this.techniques[side][ability] ?? 0) + 1
    this.techniqueMana[side] += manaCost ?? 0
  }

  summary(battles: number): Summary {
    const perBattle = (counts: Partial<Record<AbilityId, number>>) =>
      Object.fromEntries(ABILITY_IDS.filter((id) => counts[id]).map((id) => [id, counts[id]! / battles])) as Partial<Record<AbilityId, number>>
    const decided = this.playerWins + this.enemyWins
    const rate = (count: number, of: number) => (of ? count / of : 0)
    return {
      battles,
      playerWins: this.playerWins,
      enemyWins: this.enemyWins,
      unresolved: battles - decided,
      avgRounds: rate(this.totalRounds, decided),
      avgPlayerDamageDealt: this.damage.player / battles,
      avgEnemyDamageDealt: this.damage.enemy / battles,
      playerHitRate: rate(this.hits.player, this.attacks.player),
      enemyHitRate: rate(this.hits.enemy, this.attacks.enemy),
      playerCritRate: rate(this.crits.player, this.attacks.player),
      enemyCritRate: rate(this.crits.enemy, this.attacks.enemy),
      avgOpportunityAttacks: this.opportunityAttacks / battles,
      avgSideAttacks: this.sideAttacks / battles,
      avgRearAttacks: this.rearAttacks / battles,
      avgPlayerCasts: this.casts.player / battles,
      avgEnemyCasts: this.casts.enemy / battles,
      avgPlayerAreaAttacks: this.areaAttacks.player / battles,
      avgEnemyAreaAttacks: this.areaAttacks.enemy / battles,
      avgPlayerHealing: this.healing.player / battles,
      avgEnemyHealing: this.healing.enemy / battles,
      avgPlayerStatuses: this.statuses.player / battles,
      avgEnemyStatuses: this.statuses.enemy / battles,
      playerTechniques: perBattle(this.techniques.player),
      enemyTechniques: perBattle(this.techniques.enemy),
      avgPlayerTaunts: this.taunts.player / battles,
      avgEnemyTaunts: this.taunts.enemy / battles,
      avgPlayerPins: this.pins.player / battles,
      avgEnemyPins: this.pins.enemy / battles,
      avgPlayerTechniqueMana: this.techniqueMana.player / battles,
      avgEnemyTechniqueMana: this.techniqueMana.enemy / battles,
      avgPlayerCounters: this.counters.player / battles,
      avgEnemyCounters: this.counters.enemy / battles,
      avgPlayerDeathblows: this.deathblows.player / battles,
      avgEnemyDeathblows: this.deathblows.enemy / battles,
      avgPlayerRevives: this.revives.player / battles,
      avgEnemyRevives: this.revives.enemy / battles,
      avgPlayerUnbreakableSaves: this.saves.player / battles,
      avgEnemyUnbreakableSaves: this.saves.enemy / battles,
    }
  }
}

export function summarize(events: readonly LoggedEvent[], battles: number): Summary {
  const tally = new Tally()
  for (const event of events) tally.add(event)
  return tally.summary(battles)
}

/** How the battles at one threat went, over every campaign of a run. */
export interface ThreatRow {
  threat: number
  battles: number
  won: number
  winRate: number
}

export interface CampaignSummary {
  campaigns: number
  /** How many campaigns ended each way. */
  outcomes: Record<CampaignOutcome, number>
  /** The share that beat the Source: the measure the game is tuned by. */
  sourceShare: number
  avgDays: number
  avgSpawns: number
  avgCaptured: number
  avgLost: number
  avgBlighted: number
  avgBattles: number
  avgHealedHp: number
  avgCampDays: number
  avgTowersBuilt: number
  avgTowersLost: number
  avgRecruits: number
  avgDeaths: number
  avgHallLevel: number
  avgShrineLevel: number
  /** Improvements built a campaign by level (outposts, works, forts), and held resources at each level 0 to 3 at the end. */
  avgImprovementsBuilt: number[]
  avgImprovementLevels: number[]
  avgLodgeLevel: number
  /** Gold a campaign from the sites' yields, the market's, the routes' and sales. */
  avgGoldBySource: { sites: number; market: number; routes: number; sales: number }
  /** Trade partners contacted, and routes opened, raided (runs) and abandoned, a campaign. */
  avgPartnersContacted: number
  avgRoutesOpened: number
  avgRoutesRaided: number
  avgRoutesAbandoned: number
  /** Raids told, flickers and long-raided routes (`routeRaidsTold`, `routeFlickers`, `routesRaidedLong`), a campaign. */
  avgRouteRaidsTold: number
  avgRouteFlickers: number
  avgRoutesRaidedLong: number
  /** Income a day (`incomePerDay`) campaigning, and the waiting twin's (`waitingIncomePerDay`). */
  avgIncomePerDay: number
  avgWaitingIncomePerDay: number
  avgTradingPostLevel: number
  avgWorkshopLevel: number
  avgInfirmaryLevel: number
  avgGoldOnGear: number
  avgTierTwoBought: number
  avgGoldFromSales: number
  avgCrafted: number
  avgFieldCraftDays: number
  /** Runes found, bought and fused, sockets filled at the end, and gold on runes, a campaign. */
  avgRunesFound: number
  avgRunesBought: number
  avgRunesFused: number
  avgSocketsFilled: number
  avgGoldOnRunes: number
  /** Gold spent forging and tempering, a campaign. */
  avgGoldOnForging: number
  /** Gold spent buying materials at the post, a campaign (0 until step 04). */
  avgGoldOnMaterials: number
  /** Rune exchanges made at the post, a campaign (0 until step 05). */
  avgRunesExchanged: number
  /** The stock's gold when the campaign ended, a campaign (report only). */
  avgGoldAtEnd: number
  /** Mind runes taken as loot while no hero of the company knew a spell, a campaign. */
  avgMindRunesUncast: number
  /**
   * For each mark, the campaigns whose party reached it (`kitAtLevel`) and, by
   * kit role, the mean main-hand tier and runes worn of the members of that
   * role then (a role no member had is absent).
   */
  kit: KitSummary[]
  /** As `kit`, over only the campaigns whose workshop could forge when their party reached the mark (`forgeReadyAt`; report only). */
  kitForgeReady: KitSummary[]
  /** The party's lowest and highest level at the end, on average; a campaign with no one left is left out. */
  avgLowestFinalLevel: number
  avgHighestFinalLevel: number
  /** How many heroes died at each level, in rising level; only the levels some hero died at. */
  deathsByLevel: Array<{ level: number; deaths: number }>
  /** For each mark, how many campaigns' lowest level reached it and the battles that took on average over those (0 if none did). */
  toLevel: Array<{ level: LevelMark; campaigns: number; avgBattles: number }>
  /** In rising order of threat; a threat no campaign reached has no row. */
  byThreat: ThreatRow[]
  /** Parties wiped, heroes promoted to the vanguard, the vanguard's days walking home and the guards' battles, a campaign. */
  avgWipes: number
  avgPromotions: number
  /** The vanguard's walked days a campaign, on any errand (`vanguardWalkDays`). */
  avgVanguardWalkDays: number
  avgVanguardWalkHomeDays: number
  avgGuardBattles: number
  /** How many campaigns ended with the guild hall at level 4 or more (a second party allowed), and at 5 (a third). */
  hallFour: number
  hallFive: number
  /** Heroes with each path as a calling and holding each capstone at the end, totalled over the campaigns, and the campaigns whose vanguard ends holding a capstone. */
  callings: Partial<Record<PathId, number>>
  capstones: Partial<Record<PerkId, number>>
  withCapstone: number
  /** By role: battles and wipes a campaign, and the lowest and highest level of its parties at the end, over the campaigns that ended with one. */
  roles: Record<Role, RoleSummary>
}

export interface RoleSummary {
  avgBattles: number
  avgWipes: number
  /** The campaigns that ended with a party of the role, which the levels are averaged over. */
  campaigns: number
  avgLowestFinalLevel: number
  avgHighestFinalLevel: number
}

/** Adds up the battles at each threat, an event at a time. */
class ThreatTally {
  private threats = new Map<number, { battles: number; won: number }>()
  private threat = 0

  add(event: BattleEvent): void {
    if (event.type === 'battle_start') {
      this.threat = Number(event.meta.threat ?? 0)
      const row = this.threats.get(this.threat) ?? { battles: 0, won: 0 }
      row.battles++
      this.threats.set(this.threat, row)
    }
    if (event.type === 'battle_end' && event.winner === 'player') this.threats.get(this.threat)!.won++
  }

  rows(): ThreatRow[] {
    return [...this.threats.entries()]
      .sort(([a], [b]) => a - b)
      .map(([threat, row]) => ({ threat, ...row, winRate: row.won / row.battles }))
  }
}

function total<K extends string>(counts: readonly Partial<Record<K, number>>[]): Partial<Record<K, number>> {
  const sum: Partial<Record<K, number>> = {}
  for (const count of counts) for (const [key, n] of Object.entries(count) as [K, number][]) sum[key] = (sum[key] ?? 0) + n
  return sum
}

export function summarizeCampaigns(events: readonly LoggedEvent[], records: readonly CampaignRecord[]): CampaignSummary {
  const threats = new ThreatTally()
  for (const event of events) threats.add(event)
  const campaigns = records.length
  const avg = (of: (record: CampaignRecord) => number) => records.reduce((sum, r) => sum + of(r), 0) / campaigns
  const outcomes: Record<CampaignOutcome, number> = { source: 0, fallen: 0, encampment: 0, timeout: 0 }
  for (const record of records) outcomes[record.outcome]++
  const ended = records.filter((r) => r.finalLevels.length > 0)
  const deaths = new Map<number, number>()
  for (const level of records.flatMap((r) => r.deathsAtLevel)) deaths.set(level, (deaths.get(level) ?? 0) + 1)
  const toLevel = LEVEL_MARKS.map((level) => {
    const reached = records.flatMap((r) => r.battlesToLevel[level] ?? [])
    return { level, campaigns: reached.length, avgBattles: mean(reached) }
  })
  return {
    campaigns,
    outcomes,
    sourceShare: outcomes.source / campaigns,
    avgDays: avg((r) => r.days),
    avgSpawns: avg((r) => r.spawns),
    avgCaptured: avg((r) => r.captured),
    avgLost: avg((r) => r.lost),
    avgBlighted: avg((r) => r.blighted),
    avgBattles: avg((r) => r.battles),
    avgHealedHp: avg((r) => r.healedHp),
    avgCampDays: avg((r) => r.campDays),
    avgTowersBuilt: avg((r) => r.towersBuilt),
    avgTowersLost: avg((r) => r.towersLost),
    avgRecruits: avg((r) => r.recruits),
    avgDeaths: avg((r) => r.deaths),
    avgHallLevel: avg((r) => r.hallLevel),
    avgShrineLevel: avg((r) => r.shrineLevel),
    avgImprovementsBuilt: [0, 1, 2].map((i) => avg((r) => r.improvementsBuilt[i])),
    avgImprovementLevels: [0, 1, 2, 3].map((i) => avg((r) => r.improvementLevels[i])),
    avgLodgeLevel: avg((r) => r.lodgeLevel),
    avgGoldBySource: {
      sites: avg((r) => r.goldBySource.sites),
      market: avg((r) => r.goldBySource.market),
      routes: avg((r) => r.goldBySource.routes),
      sales: avg((r) => r.goldBySource.sales),
    },
    avgPartnersContacted: avg((r) => r.partnersContacted),
    avgRoutesOpened: avg((r) => r.routesOpened),
    avgRoutesRaided: avg((r) => r.routesRaided),
    avgRoutesAbandoned: avg((r) => r.routesAbandoned),
    avgRouteRaidsTold: avg((r) => r.routeRaidsTold),
    avgRouteFlickers: avg((r) => r.routeFlickers),
    avgRoutesRaidedLong: avg((r) => r.routesRaidedLong),
    avgIncomePerDay: avg((r) => r.incomePerDay),
    avgWaitingIncomePerDay: avg((r) => r.waitingIncomePerDay),
    avgTradingPostLevel: avg((r) => r.tradingPostLevel),
    avgWorkshopLevel: avg((r) => r.workshopLevel),
    avgInfirmaryLevel: avg((r) => r.infirmaryLevel),
    avgGoldOnGear: avg((r) => r.goldOnGear),
    avgTierTwoBought: avg((r) => r.tierTwoBought),
    avgGoldFromSales: avg((r) => r.goldFromSales),
    avgCrafted: avg((r) => r.crafted),
    avgFieldCraftDays: avg((r) => r.fieldCraftDays),
    avgRunesFound: avg((r) => r.runesFound),
    avgRunesBought: avg((r) => r.runesBought),
    avgRunesFused: avg((r) => r.runesFused),
    avgSocketsFilled: avg((r) => r.socketsFilled),
    avgGoldOnRunes: avg((r) => r.goldOnRunes),
    avgGoldOnForging: avg((r) => r.goldOnForging),
    avgGoldOnMaterials: avg((r) => r.goldOnMaterials),
    avgRunesExchanged: avg((r) => r.runesExchanged),
    avgGoldAtEnd: avg((r) => r.goldAtEnd),
    avgMindRunesUncast: avg((r) => r.mindRunesUncast),
    kit: LEVEL_MARKS.map((level) => kitSummary(records, level)),
    kitForgeReady: LEVEL_MARKS.map((level) => kitSummary(records.filter((r) => r.forgeReadyAt?.includes(level)), level)),
    avgLowestFinalLevel: mean(ended.map((r) => Math.min(...r.finalLevels))),
    avgHighestFinalLevel: mean(ended.map((r) => Math.max(...r.finalLevels))),
    deathsByLevel: [...deaths.entries()].sort(([a], [b]) => a - b).map(([level, deaths]) => ({ level, deaths })),
    toLevel,
    byThreat: threats.rows(),
    avgWipes: avg((r) => r.wipes),
    avgPromotions: avg((r) => r.promotions),
    avgVanguardWalkDays: avg((r) => r.vanguardWalkDays),
    avgVanguardWalkHomeDays: avg((r) => r.vanguardWalkHomeDays),
    avgGuardBattles: avg((r) => r.guardBattles),
    hallFour: records.filter((r) => r.hallLevel >= 4).length,
    hallFive: records.filter((r) => r.hallLevel >= 5).length,
    callings: total(records.map((r) => r.callings)),
    capstones: total(records.map((r) => r.capstones)),
    withCapstone: records.filter((r) => Object.keys(r.capstones).length > 0).length,
    roles: { vanguard: roleSummary('vanguard'), guard: roleSummary('guard') },
  }

  function roleSummary(role: Role): RoleSummary {
    const levels = records.map((r) => r.roles[role].finalLevels.flat()).filter((l) => l.length > 0)
    return {
      avgBattles: avg((r) => r.roles[role].battles),
      avgWipes: avg((r) => r.roles[role].wipes),
      campaigns: levels.length,
      avgLowestFinalLevel: mean(levels.map((l) => Math.min(...l))),
      avgHighestFinalLevel: mean(levels.map((l) => Math.max(...l))),
    }
  }
}

/** The summary's trade line: partners contacted; routes opened, raided and abandoned; raids told, flickers and long-raided routes, a campaign. */
export function tradeLine(
  summary: Pick<
    CampaignSummary,
    'avgPartnersContacted' | 'avgRoutesOpened' | 'avgRoutesRaided' | 'avgRoutesAbandoned' | 'avgRouteRaidsTold' | 'avgRouteFlickers' | 'avgRoutesRaidedLong'
  >,
): string {
  const n = (x: number) => x.toFixed(2)
  return (
    `Trade: ${n(summary.avgPartnersContacted)} partners contacted; routes ${n(summary.avgRoutesOpened)} opened, ${n(summary.avgRoutesRaided)} raided, ${n(summary.avgRoutesAbandoned)} abandoned a campaign; ` +
    `${n(summary.avgRouteRaidsTold)} raids told, ${n(summary.avgRouteFlickers)} flickers (raided again within ${ABANDON_AFTER * YIELD_DAYS} days of safe), ${n(summary.avgRoutesRaidedLong)} routes raided ${ABANDON_AFTER}+ yield days and kept`
  )
}

/** A mark's kit: the campaigns whose party reached it and, by kit role, the mean main-hand tier and runes worn of the members of that role then. */
export interface KitSummary {
  level: LevelMark
  campaigns: number
  roles: Partial<Record<KitRole, { tier: number; sockets: number }>>
}

/** The mean of `values`, 0 for none. */
const mean = (values: readonly number[]) => (values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0)

/** The kit at `level` over `records` (those that reached it). */
function kitSummary(records: readonly CampaignRecord[], level: LevelMark): KitSummary {
  const reached = records.flatMap((r) => (r.kitAtLevel[level] ? [r.kitAtLevel[level]] : []))
  const roles: KitSummary['roles'] = {}
  for (const role of KIT_ROLES) {
    const notes = reached.flat().filter((note) => note.role === role)
    if (notes.length > 0) roles[role] = { tier: mean(notes.map((n) => n.tier)), sockets: mean(notes.map((n) => n.sockets)) }
  }
  return { level, campaigns: reached.length, roles }
}

/**
 * The summary's two stage 14 lines (report only): the main hands at the first visit after the post sells tier 2, and
 * the days the workshop reached 2 and 4 with its level when the lowest hero reached 10. A part with no campaigns reads `—`.
 */
export function tierUpLines(records: readonly CampaignRecord[]): string[] {
  const visits = records.flatMap((r) => (r.tierUpAtVisit ? [r.tierUpAtVisit] : []))
  const days = (level: 2 | 4) => records.flatMap((r) => (r.workshopDay?.[level] === undefined ? [] : [r.workshopDay[level]]))
  const day2 = days(2)
  const day4 = days(4)
  const at10 = records.flatMap((r) => (r.workshopAtLevel?.[10] === undefined ? [] : [r.workshopAtLevel[10]]))
  const part = (values: readonly number[], digits: number) => (values.length > 0 ? mean(values).toFixed(digits) : '—')
  const sum = (values: readonly number[]) => values.reduce((total, v) => total + v, 0)
  const tierTwo = sum(visits.map((v) => v.tierTwo))
  const members = sum(visits.map((v) => v.members))
  return [
    `Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: ${visits.length > 0 ? `${tierTwo} of ${members} members` : '—'} (${visits.length} campaigns)`,
    `Workshop: level 2 by day ${part(day2, 0)} (${day2.length} campaigns), level 4 by day ${part(day4, 0)} (${day4.length} campaigns); at level 10: ${part(at10, 1)} (${at10.length} campaigns)`,
  ]
}

/** The summary's `Kit at 10` main-hand mean to two decimals: each role's, and the mean of those present. */
export function kitMeanLine(kit: readonly KitSummary[]): string {
  const at10 = kit.find((k) => k.level === 10)
  if (!at10 || at10.campaigns === 0) return 'Kit at 10, main-hand mean: — (0 campaigns)'
  const tiers = KIT_ROLES.flatMap((role) => (at10.roles[role] ? [at10.roles[role].tier] : []))
  const of = (role: KitRole) => (at10.roles[role] ? at10.roles[role].tier.toFixed(2) : '—')
  return `Kit at 10, main-hand mean: ${mean(tiers).toFixed(2)} (fighter ${of('fighter')}, archer ${of('archer')}, mage ${of('mage')}; ${at10.campaigns} campaigns)`
}

/** The summary's two stage 15 lines: win rates by group and threat over every record, and the first vanguard's short-handed battles. */
export function generationLines(records: readonly CampaignRecord[]): string[] {
  const groups = ['first', 'later', 'guard'] as const
  const totals = new Map<number, Record<(typeof groups)[number], [number, number]>>()
  for (const r of records) {
    for (const [key, row] of Object.entries(r.byGeneration ?? {})) {
      const total = totals.get(Number(key)) ?? { first: [0, 0], later: [0, 0], guard: [0, 0] }
      for (const group of groups) {
        total[group][0] += row[group][0]
        total[group][1] += row[group][1]
      }
      totals.set(Number(key), total)
    }
  }
  const threats = [...totals.keys()].sort((a, b) => a - b)
  const part = (group: (typeof groups)[number]) => {
    const cells = threats.flatMap((t) => {
      const [fought, won] = totals.get(t)![group]
      return fought > 0 ? [{ t, text: `${(won / fought).toFixed(2)} (${fought})` }] : []
    })
    return cells.map(({ t, text }, i) => `${i === 0 ? 'threat ' : ''}${t} ${text}`).join(', ') || '—'
  }
  const short = records.reduce((sum, r) => [sum[0] + (r.shortHanded?.[0] ?? 0), sum[1] + (r.shortHanded?.[1] ?? 0)], [0, 0])
  return [
    `First vanguard: ${part('first')}; later vanguards: ${part('later')}; guards: ${part('guard')}`,
    `First vanguard short-handed at threat 7+: ${short[0]} battles, ${short[1]} won`,
  ]
}

/**
 * The summary's stage 16 line: for each threat of 7 or more the first vanguard
 * fought at, its share of battles fought won with a hero dead, and the heroes
 * fallen a battle won.
 */
export function costLine(records: readonly CampaignRecord[]): string {
  const fought = new Map<number, [number, number]>()
  const cost = new Map<number, [number, number]>()
  for (const r of records) {
    for (const [key, row] of Object.entries(r.byGeneration ?? {})) {
      const t = fought.get(Number(key)) ?? [0, 0]
      fought.set(Number(key), [t[0] + row.first[0], t[1] + row.first[1]])
    }
    for (const [key, pair] of Object.entries(r.firstCost ?? {})) {
      const t = cost.get(Number(key)) ?? [0, 0]
      cost.set(Number(key), [t[0] + pair[0], t[1] + pair[1]])
    }
  }
  const cells = [...fought.entries()]
    .filter(([, [n]]) => n > 0)
    .sort((a, b) => a[0] - b[0])
    .map(([t, [n, won]], i) => {
      const [withDeath, dead] = cost.get(t) ?? [0, 0]
      const a = (withDeath / n).toFixed(2)
      const b = won > 0 ? (dead / won).toFixed(2) : '—'
      return i === 0 ? `threat ${t} ${a} of battles won with a hero dead, ${b} heroes a won battle` : `${t} ${a}, ${b}`
    })
  return `First vanguard's cost: ${cells.join('; ') || '—'}`
}

/**
 * The summary's first-wipe line: how many campaigns lost their first vanguard
 * at each threat, then those that never did.
 */
export function firstWipeLine(records: readonly CampaignRecord[]): string {
  const byThreat = new Map<number, number>()
  let never = 0
  for (const r of records) {
    if (r.firstWipe) byThreat.set(r.firstWipe.threat, (byThreat.get(r.firstWipe.threat) ?? 0) + 1)
    else never++
  }
  const cells = [...byThreat.entries()].sort((a, b) => a[0] - b[0]).map(([t, n], i) => (i === 0 ? `threat ${t} ${n}` : `${t} ${n}`))
  return `First vanguard wiped: ${cells.join(', ') || '—'}; never ${never}`
}

/**
 * The summary's kit lines, two a mark some campaign reached: each role's mean
 * main-hand tier and runes worn then, against `expectedKit`'s tier and runes;
 * then the same over the forge-ready campaigns only, n of the N reaching it.
 */
export function kitLines(summary: Pick<CampaignSummary, 'kit' | 'kitForgeReady'>): string[] {
  const byRole = ({ roles }: KitSummary) => KIT_ROLES.flatMap((role) => (roles[role] ? [`${role} tier ${roles[role].tier.toFixed(1)}, ${roles[role].sockets.toFixed(1)} runes`] : [])).join('; ')
  return summary.kit
    .filter(({ campaigns }) => campaigns > 0)
    .flatMap((kit) => {
      const expected = expectedKit(kit.level)
      const ready = summary.kitForgeReady.find((k) => k.level === kit.level)!
      return [
        `Kit at ${kit.level} (${kit.campaigns} campaigns): ${byRole(kit)}; expected tier ${expected.tier}, ${expected.sockets[0]}–${expected.sockets[1]} runes`,
        `Kit at ${kit.level}, forge-ready campaigns: ${ready.campaigns > 0 ? byRole(ready) : 'none'} (${ready.campaigns} of ${kit.campaigns})`,
      ]
    })
}

/**
 * The summary's Source-level line (stage 12, C3): of the campaigns, how many fought the far Source, how many of those
 * with the vanguard's lowest level at `readyLevel` or more, and that level's mean; null when none fought it.
 */
export function sourceLevelLine(records: readonly CampaignRecord[], readyLevel: number): string | null {
  const levels = records.flatMap((r) => (r.sourceLowestLevel === undefined ? [] : [r.sourceLowestLevel]))
  if (levels.length === 0) return null
  const ready = levels.filter((level) => level >= readyLevel).length
  return `At the Source at ${SOURCE_THREAT}: ${levels.length} of ${records.length} campaigns fought it, ${ready} with the lowest level at ${readyLevel} or more (lowest ${mean(levels).toFixed(1)} on average)`
}

/** The summary's two stage 13 lines: materials bought and runes exchanged, then the gold at the end and the Mind runes found with no caster. */
export function materialsLines(summary: Pick<CampaignSummary, 'avgGoldOnMaterials' | 'avgRunesExchanged' | 'avgGoldAtEnd' | 'avgMindRunesUncast'>): string[] {
  return [
    `Materials bought: ${summary.avgGoldOnMaterials.toFixed(0)} gold a campaign; runes exchanged: ${summary.avgRunesExchanged.toFixed(1)} a campaign`,
    `Gold at the end: ${summary.avgGoldAtEnd.toFixed(0)} a campaign; Mind runes found with no caster: ${summary.avgMindRunesUncast.toFixed(1)} a campaign`,
  ]
}

/**
 * The summary's stage 17 loot line: the items the long campaign took from beaten locations and their price at the
 * post, the means over every record (one without the fields counts 0); null when no campaign took loot (`--near-source`).
 */
export function lootLine(records: readonly CampaignRecord[]): string | null {
  if (!records.some((r) => r.lootTaken !== undefined)) return null
  const items = mean(records.map((r) => r.lootTaken ?? 0))
  const gold = mean(records.map((r) => r.lootGold ?? 0))
  return `Loot taken: ${items.toFixed(1)} items, ${gold.toFixed(0)} gold at the post a campaign`
}

/** The summary's walking line: the vanguard's walked days a campaign, and those walking home. */
export function walkingLine(summary: Pick<CampaignSummary, 'avgVanguardWalkDays' | 'avgVanguardWalkHomeDays'>): string {
  return `Walking: the vanguard walked ${summary.avgVanguardWalkDays.toFixed(1)} days a campaign, ${summary.avgVanguardWalkHomeDays.toFixed(1)} of them walking home`
}

/** The waiting check's summary line (A9): income a day campaigning against the waiting twin's. */
export function waitingLine(summary: Pick<CampaignSummary, 'avgIncomePerDay' | 'avgWaitingIncomePerDay'>): string {
  const verdict = summary.avgWaitingIncomePerDay < summary.avgIncomePerDay ? 'waiting earns less' : 'waiting earns as much or more'
  return `Waiting check: income ${summary.avgIncomePerDay.toFixed(1)} a day campaigning, ${summary.avgWaitingIncomePerDay.toFixed(1)} waiting at home: ${verdict}`
}

function printTraits(summary: Summary): void {
  for (const side of ['Player', 'Enemy'] as const) {
    const n = (key: 'Counters' | 'Deathblows' | 'Revives' | 'UnbreakableSaves') => summary[`avg${side}${key}`].toFixed(3)
    console.log(`Traits (${side.toLowerCase()}): counters ${n('Counters')}, deathblows ${n('Deathblows')}, revives ${n('Revives')}, Unbreakable saves ${n('UnbreakableSaves')} a battle`)
  }
}

function listCounts(counts: Partial<Record<string, number>>): string {
  const list = Object.entries(counts).sort(([, a], [, b]) => b! - a!).map(([id, n]) => `${id} ${n}`)
  return list.length ? list.join(', ') : 'none'
}

function printTechniques(player: Summary['playerTechniques'], enemy: Summary['enemyTechniques']): void {
  for (const [side, used] of [['player', player], ['enemy', enemy]] as const) {
    const list = Object.entries(used).sort(([, a], [, b]) => b - a).map(([id, n]) => `${id} ${n.toFixed(2)}`)
    console.log(`Techniques (${side}): ${list.length ? list.join(', ') : 'none'} a battle`)
  }
}

function main(): void {
  const args = parseArgs(process.argv.slice(2))
  const baseSeed = args.seed ?? randomSeed()
  const tally = new Tally()
  const threats = new ThreatTally()
  const records: CampaignRecord[] = []

  // Written a battle at a time: a run of campaigns is too long to hold in memory. With --log none, no file at all.
  let out: number | null = null
  if (args.log === 'jsonl') {
    mkdirSync(dirname(args.outPath), { recursive: true })
    out = openSync(args.outPath, 'w')
  }
  const destination = out === null ? 'no log' : args.outPath
  let battles = 0
  // A single battle run's pace (report only); a campaign prints none.
  const pacing: BattlePacing[] = []
  const log = (events: readonly LoggedEvent[]) => {
    battles++
    if (out !== null) writeSync(out, events.map((event) => JSON.stringify(event)).join('\n') + '\n')
    for (const event of events) {
      tally.add(event)
      threats.add(event)
    }
  }
  for (let run = 0; run < args.battles; run++) {
    if (args.campaign) {
      const { battles: fought, record } = runCampaign(run, (baseSeed + run * CAMPAIGN_SEED_STEP) >>> 0, args, battles)
      fought.forEach(log)
      records.push(record)
    } else {
      const events = runBattle(run, (baseSeed + run) >>> 0, args)
      log(events)
      pacing.push(battlePacing(events))
    }
  }
  if (out !== null) closeSync(out)

  const versus = `seed ${baseSeed}, player ${args.policies.player} vs enemy ${args.policies.enemy}`
  if (!args.campaign) {
    console.log(
      `Simulated ${args.battles} battles of ${args.encounter} at threat ${args.threat}, party level ${args.partyLevel}${kitLabel(args)} (${versus}) -> ${destination}`,
    )
    const { playerTechniques, enemyTechniques, ...scalars } = tally.summary(battles)
    console.table(scalars)
    const pace = pacingLine(pacing)
    if (pace !== null) console.log(pace)
    printTechniques(playerTechniques, enemyTechniques)
    printTraits(tally.summary(battles))
    return
  }
  // The battles were tallied as they were written; the records hold the rest.
  const summary = { ...summarizeCampaigns([], records), byThreat: threats.rows() }
  const { outcomes } = summary
  const pct = (n: number) => `${((n / summary.campaigns) * 100).toFixed(1)}%`
  console.log(`Simulated ${args.battles} campaigns, ${battles} battles in all (${versus}) -> ${destination}`)
  console.log(
    `Beat the Source: ${outcomes.source} of ${summary.campaigns} (${pct(outcomes.source)}); party fell: ${outcomes.fallen} (${pct(outcomes.fallen)}); encampment lost: ${outcomes.encampment} (${pct(outcomes.encampment)}); out of days: ${outcomes.timeout}`,
  )
  console.log(
    `A campaign: ${summary.avgDays.toFixed(0)} days, ${summary.avgBattles.toFixed(1)} battles, ${summary.avgSpawns.toFixed(1)} spawns, ${summary.avgCaptured.toFixed(1)} sites captured and ${summary.avgLost.toFixed(1)} lost, ${(summary.avgBlighted * 100).toFixed(0)}% of the land blighted at the end`,
  )
  console.log(`Watchtowers: ${summary.avgTowersBuilt.toFixed(1)} built a campaign, ${summary.avgTowersLost.toFixed(1)} lost`)
  console.log(`Shrine: level ${summary.avgShrineLevel.toFixed(1)} at the end; Builders' Lodge: level ${summary.avgLodgeLevel.toFixed(1)} at the end`)
  const [outposts, works, forts] = summary.avgImprovementsBuilt
  const held = summary.avgImprovementLevels.map((n) => n.toFixed(1))
  console.log(
    `Improvements: ${outposts.toFixed(1)} outposts, ${works.toFixed(1)} works, ${forts.toFixed(1)} forts built a campaign; held resources at the end: ${held[0]} bare, ${held[1]} outposts, ${held[2]} works, ${held[3]} forts`,
  )
  const gold = summary.avgGoldBySource
  console.log(`Gold by source: sites ${gold.sites.toFixed(0)}, market ${gold.market.toFixed(0)}, routes ${gold.routes.toFixed(0)}, sales ${gold.sales.toFixed(0)} a campaign`)
  console.log(tradeLine(summary))
  if (args.nearSource) console.log(`Source near (--near-source): at threat ${NEAR_SOURCE.threat}, where it stood before stage 9`)
  if (args.tradingPost !== null) console.log(`Trading post started at level ${args.tradingPost} (--trading-post): a measuring run, read against no band`)
  if (args.waiting) console.log(waitingLine(summary))
  console.log(
    `Trading post, workshop, infirmary: levels ${summary.avgTradingPostLevel.toFixed(1)}, ${summary.avgWorkshopLevel.toFixed(1)}, ${summary.avgInfirmaryLevel.toFixed(1)} at the end; ${summary.avgGoldOnGear.toFixed(0)} gold on gear, ${summary.avgGoldOnForging.toFixed(0)} on forging and tempering and ${summary.avgGoldFromSales.toFixed(0)} from sales, ${summary.avgCrafted.toFixed(1)} items crafted (${summary.avgFieldCraftDays.toFixed(1)} days in the field) a campaign`,
  )
  console.log(`Tier-2 items bought: ${summary.avgTierTwoBought.toFixed(1)} a campaign`)
  for (const line of materialsLines(summary)) console.log(line)
  const loot = lootLine(records)
  if (loot !== null) console.log(loot)
  console.log(
    `Runes: ${summary.avgRunesFound.toFixed(1)} found, ${summary.avgRunesBought.toFixed(1)} bought and ${summary.avgRunesFused.toFixed(1)} fused a campaign, ${summary.avgGoldOnRunes.toFixed(0)} gold on runes; ${summary.avgSocketsFilled.toFixed(1)} sockets filled at the end`,
  )
  console.log(
    `Guild hall: level ${summary.avgHallLevel.toFixed(1)} at the end, ${summary.avgRecruits.toFixed(1)} recruits and ${summary.avgDeaths.toFixed(1)} heroes dead in battles won (a wiped party's not counted) a campaign`,
  )
  console.log(
    `Hit points healed between battles: ${summary.avgHealedHp.toFixed(1)} a campaign, in ${summary.avgCampDays.toFixed(1)} days of camping`,
  )
  const diedAt = summary.deathsByLevel.length > 0 ? summary.deathsByLevel.map(({ level, deaths }) => `${level} (${deaths})`).join(', ') : 'none'
  console.log(
    `Levels at the end (the vanguard's, or as the company fell): lowest ${summary.avgLowestFinalLevel.toFixed(1)}, highest ${summary.avgHighestFinalLevel.toFixed(1)} on average (ready level ${args.readyLevel}); heroes died at level ${diedAt}`,
  )
  const atSource = sourceLevelLine(records, args.readyLevel)
  if (atSource !== null) console.log(atSource)
  console.log(
    `Battles to level ${summary.toLevel.map(({ level, campaigns, avgBattles }) => `${level}: ${campaigns > 0 ? avgBattles.toFixed(1) : '—'} (${campaigns} campaigns)`).join('; ')}`,
  )
  for (const line of kitLines(summary)) console.log(line)
  for (const line of tierUpLines(records)) console.log(line)
  console.log(kitMeanLine(summary.kit))
  console.log(
    `Company (${args.parties} ${args.parties === 1 ? 'party' : 'parties'} allowed, the hall raised to ${hallCap(args.parties)} at most): ${summary.avgWipes.toFixed(1)} parties wiped, ${summary.avgPromotions.toFixed(1)} promotions, ${summary.avgVanguardWalkHomeDays.toFixed(1)} days the vanguard walked home and ${summary.avgGuardBattles.toFixed(1)} guard battles a campaign; the hall at level 4 or more at the end in ${summary.hallFour} campaigns, 5 in ${summary.hallFive}`,
  )
  console.log(walkingLine(summary))
  for (const role of ['vanguard', 'guard'] as const) {
    const r = summary.roles[role]
    console.log(
      `${role === 'vanguard' ? 'Vanguard' : 'Guards'}: ${r.avgBattles.toFixed(1)} battles and ${r.avgWipes.toFixed(1)} wipes a campaign; levels at the end, over the ${r.campaigns} campaigns ending with ${role === 'vanguard' ? 'a vanguard' : 'a guard'}, lowest ${r.avgLowestFinalLevel.toFixed(1)}, highest ${r.avgHighestFinalLevel.toFixed(1)}`,
    )
  }
  console.log(`Capstones: ${summary.withCapstone} of ${summary.campaigns} campaigns (${pct(summary.withCapstone)}) end with a capstone in the vanguard; ${listCounts(summary.capstones)}`)
  console.log(`Callings (the vanguard's heroes at the end, a tie counting every tied path): ${listCounts(summary.callings)}`)
  console.table(summary.byThreat.map((row) => ({ ...row, winRate: Number(row.winRate.toFixed(3)) })))
  for (const line of generationLines(records)) console.log(line)
  console.log(costLine(records))
  if (!args.nearSource) console.log(firstWipeLine(records))
  const { playerTechniques, enemyTechniques, ...scalars } = tally.summary(battles)
  console.table(scalars)
  printTechniques(playerTechniques, enemyTechniques)
  printTraits(tally.summary(battles))
}

if (import.meta.main) main()
