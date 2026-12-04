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
import { mulberry32, randomSeed } from '../src/combat/rng.ts'
import { BattleEngine, type BattleEvent, type BattleSetup, type Side, type UnitId } from '../src/engine/battleEngine.ts'
import { playOut } from '../src/engine/autoPlay.ts'
import { POLICIES, isPolicyName, type PolicyName } from '../src/engine/policies.ts'
import { autoAdvance, levelUp, planFor, PLAN_IDS, type PlanId } from '../src/character/progression.ts'
import type { Character } from '../src/character/character.ts'
import { calling, capstoneOf, type PathId } from '../src/character/trees.ts'
import { attributesOf, type PerkId } from '../src/character/perks.ts'
import { SKILL_IDS, type SkillId } from '../src/character/skills.ts'
import { ABILITY_IDS, MONSTER_ABILITY_IDS, type AbilityId } from '../src/combat/abilities.ts'
import { ENCOUNTERS, heroId, xpReward, type EncounterId } from '../src/game/encounters.ts'
import { PREROLLS, autoHeal, readyMadeParty, partyFighters, rewardVictory, type Party } from '../src/game/party.ts'
import { blightAt, blightedShare, boardIndex, monsterStrength, seedBlight, type WorldEvent } from '../src/game/blight.ts'
import { seedSight } from '../src/game/vision.ts'
import {
  IMPROVEMENT_COSTS,
  IMPROVEMENT_LODGE,
  LODGE_COSTS,
  MATERIAL_PRICE,
  MAX_LODGE_LEVEL,
  POST_MATERIALS,
  ROAD_LODGE_LEVEL,
  SHRINE_COSTS,
  TOWER_COST,
  atEncampment,
  canAfford,
  canBuildTower,
  improveRefusal,
  lodgeCost,
  nextImprovement,
  raiseLodge,
  raiseShrine,
  shortfall,
  shrineCost,
  towerHexRefusal,
} from '../src/game/buildings.ts'
import { ABANDON_AFTER, GUARD_RADIUS, ROUTE_TIMBER, isContacted, openRoute, openRouteRefusal, partners, raiders, roadTo, routeLimit, routeOf } from '../src/game/trade.ts'
import { FORGE_LEVEL, WORKSHOP_COSTS, craft, craftRefusal, craftTier, forge, forgeCost, forgeOptions, highestGrade, temper, temperCost, temperRefusal, upgradeWorkshop, workshopCost, type ForgeOption } from '../src/game/crafting.ts'
import { MAX_PARTIES, presenceOf, type DayAction, type Expedition } from '../src/game/expedition.ts'
import { newGame, partyById, type GameState } from '../src/game/gameState.ts'
import {
  GUILD_HALL_LEVELS,
  MAX_RESERVES,
  RECRUIT_COST,
  atGuildHall,
  company,
  companyLimit,
  homeParties,
  maxParties,
  partyLimit,
  recruit,
  recruitRefusal,
  toParty,
  upgradeCost,
  upgradeGuildHall,
} from '../src/game/guildHall.ts'
import { canCamp, partyWounded } from '../src/game/camp.ts'
import {
  advance,
  defaultPartyName,
  exchange,
  formParty,
  moveHero,
  orderAction,
  passDay,
  setOrder,
  startTravel,
  wipeParty,
  type DayReport,
  type ExchangeMove,
  type OrderRequest,
} from '../src/game/company.ts'
import { INFIRMARY_COSTS, infirmaryCost, raiseInfirmary } from '../src/game/infirmary.ts'
import { GOOD_PRICE, MATERIALS_PER_GOLD, MAX_TRADING_POST_LEVEL, TIER_TWO_LEVEL, TRADING_POST_COSTS, buy, buyGood, buyMaterial, buyPrice, raiseTradingPost, goodsForSale, salePrice, sell, sellMaterial, tradingPostCost, wares } from '../src/game/tradingPost.ts'
import { YIELD_DAYS, daysToFall, initialHeld, siteImprovement, sites, type Material, type Stock } from '../src/game/territory.ts'
import {
  ENCAMPMENT_ID,
  PARTNERS,
  SOURCE_THREAT,
  clearLocation,
  earlyHex,
  encampment,
  monstersHere,
  newWorld,
  worldActive,
  type MonsterLocation,
  type PartnerLocation,
  type QuietLocation,
  type SourcePlace,
  type WorldState,
} from '../src/game/worldMap.ts'
import { HexBoard, hexDistance, hexEquals, type Hex } from '../src/grid/hex.ts'
import type { FamilyId, Tier } from '../src/inventory/catalog.ts'
import type { ItemStats } from '../src/inventory/inventory.ts'
import { GRADES, GRADE_DEFS, type Grade } from '../src/inventory/grades.ts'
import { BASE_ITEMS, baseItem, craftedItem, itemById, withRunes, strengthShortfall, type EquipmentSlot, type Item } from '../src/inventory/inventory.ts'
import { MODIFIERS, type ModifierId } from '../src/inventory/modifiers.ts'
import { RANKS, RUNE_IDS, parseRuneKey, pouchCount, pouchKeys, runeFits, runeKey, slotClass, socketsOf, type Rank, type RuneId, type RuneKey, type SlotClass } from '../src/inventory/runes.ts'
import { clampHp, deriveCombatStats, maxHp } from '../src/character/character.ts'
import { removeAt, replaceAt, type ItemPlace } from '../src/game/itemPlace.ts'
import { hasCaster, takeRunes, takeTrophies } from '../src/game/loot.ts'
import { embed, extract, extractCost, extractRefusal, fuse, fuseCost, fuseRefusal, embedCost } from '../src/game/runecraft.ts'
import { EXCHANGE_GOLD_PER_RANK, buyRune, buyRuneRefusal, exchangeRuneRefusal, exchangeRunes, runePrice, runeWares } from '../src/game/tradingPost.ts'

/** What a single battle's party wears: its `own` starting gear, or gear §5.8's `expected` kit for its level (`expectedGear`). */
export type PlayerKit = 'own' | 'expected'

export interface CliArgs {
  /** How many battles to fight, or with `campaign` how many campaigns. */
  battles: number
  outPath: string
  /** Where the battles' events go: `'jsonl'` writes them to `outPath`; `'none'` writes no file (every printed figure is the same). */
  log: 'jsonl' | 'none'
  seed: number | null
  maxRounds: number
  policies: Record<Side, PolicyName>
  /** The weapon every party member fights with, graded or modified if its id says so; null leaves the starting gear as it is. */
  playerWeapon: Item | null
  /** `'expected'` (single battles only, never with `playerWeapon`) dresses every member in `expectedGear` for `partyLevel`; `'own'`, the default, leaves the starting gear. */
  playerKit: PlayerKit
  encounter: EncounterId
  /** How dangerous the encounter is made: 1 is the party's home country. */
  threat: number
  /** The level every party member is raised to before the battle, its skill points and perks spent (`autoAdvance`), at full hit points. */
  partyLevel: number
  /** Play whole campaigns over the world map instead of one encounter over and over. */
  campaign: boolean
  /** With `campaign`, the level every member must reach before the party marches on the Source, unless nothing else is left. */
  readyLevel: number
  /**
   * With `campaign`, how many parties the company may field (1 to `MAX_PARTIES`): a vanguard and the rest
   * home guards, formed at the guild hall once its level allows them (`HALL_FOR_PARTIES`).
   */
  parties: number
  /**
   * The plan the player's heroes follow, by the skill they are tagged in (`autoAdvance`), in place of `planFor`;
   * a skill not named keeps `planFor`'s. Never reaches the enemy (bandits keep their role's plan).
   */
  plans: Partial<Record<SkillId, PlanId>>
  /** With `campaign`, run each campaign's waiting twin (`waitingIncome`) and print the waiting check; off, `waitingIncomePerDay` is 0. */
  waiting: boolean
  /**
   * With `campaign`, the trading post's level the world starts at (1 to `MAX_TRADING_POST_LEVEL`), for measuring
   * routes, which open from level 4 (`ROUTE_SLOTS`); null, the default, leaves the new world's level 1 untouched.
   * A measuring flag only: no band is read with it.
   */
  tradingPost: number | null
  /**
   * With `campaign`, each campaign's world (and its waiting twin's) puts the Source at `NEAR_SOURCE`, where it
   * stood before stage 9, at threat 5: the stand-in the early figures, the refactor guard and the 50-campaign
   * check are measured with (decision 2 of stage 9's plan). Off, the Source stands at `SOURCE_PLACE`.
   */
  nearSource: boolean
}

/** The plan a player's hero follows: the one `--plans` names for a skill it is tagged in, else `planFor`'s. */
export function playerPlan(plans: CliArgs['plans'], character: Character): PlanId {
  for (const skill of character.tagged) {
    const plan = plans[skill]
    if (plan) return plan
  }
  return planFor(character)
}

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

export type LoggedEvent = BattleEvent & { battleId: number }

/** A new game's party, with the weapon the run asks for in every hand. */
function startingParty(args: CliArgs): Party {
  const party = readyMadeParty()
  if (args.playerWeapon) {
    for (const member of party) {
      const before = maxHp(member)
      member.equipment.mainHand = args.playerWeapon
      clampHp(member, before)
    }
  }
  return party
}

/** Fights one battle out with the run's policies, and returns the engine with its log complete. */
function fight(setup: BattleSetup, seed: number, party: Party, args: CliArgs, meta: Record<string, unknown>): BattleEngine {
  const engine = new BattleEngine(setup, {
    seed,
    meta: {
      source: 'simulate',
      policies: args.policies,
      // Each member's, in party order: the starting heroes do not all hold the same.
      playerWeapons: party.map((member) => member.equipment.mainHand?.id ?? null),
      ...meta,
    },
  })
  // Policies get their own stream so swapping one doesn't change the dice.
  const policyRng = mulberry32(seed ^ 0x9e3779b9)

  // Aimless policies (e.g. random) can circle forever; log those as abandoned.
  const { over } = playOut(engine, { policies: args.policies, rngs: { player: policyRng, enemy: policyRng }, lastRound: args.maxRounds })
  if (!over) engine.abandon()
  return engine
}

/** The starting party raised to `--party-level`, along the plans. */
export function raisedParty(args: CliArgs): Party {
  const party = startingParty(args)
  for (const member of party) {
    // Spent a level at a time, as a player would: a perk is chosen at the level that brings it.
    while (member.level < args.partyLevel) {
      levelUp(member)
      autoAdvance(member, playerPlan(args.plans, member))
    }
  }
  return party
}

/**
 * The resistance of `encounter`'s lead foe (its first enemy unit) built for `members` at `threat`; 0 if it has none.
 * Building an encounter draws nothing.
 */
export function encounterLeadResistance(encounter: EncounterId, threat: number, members: Party): number {
  const { setup } = ENCOUNTERS[encounter](partyFighters(members), threat)
  return setup.units.find((unit) => unit.side === 'enemy')?.stats.resistance ?? 0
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

/** Seeds apart for the battles of one campaign: more than a campaign fights. */
export const CAMPAIGN_SEED_STEP = 1000

/** The days a campaign may last before it is called off: room for the long campaign to level 20 (campaign §5.7). */
export const MAX_CAMPAIGN_DAYS = 6000
/** The level every member must reach before the party marches on the Source, unless nothing else is left: the long campaign's (the early-game guard runs `--ready-level 7`). */
export const SOURCE_READY_LEVEL = 18
/**
 * `--near-source`'s Source: where it stood before stage 9, at threat 5: stage 8's (58, 19), moved with
 * the home country (`earlyHex`), so it stands where it did relative to home. The real one (`SOURCE_PLACE`)
 * is 122 hexes out, at `SOURCE_THREAT`.
 */
export const NEAR_SOURCE: SourcePlace = { position: earlyHex(58, 19), threat: 5 }

/** How a campaign ended: the Source beaten, the company fallen (no hero left), the encampment lost, or out of days (or of routes). */
export type CampaignOutcome = 'source' | 'fallen' | 'encampment' | 'timeout'

/** What a campaign did besides its battles. */
export interface CampaignRecord {
  outcome: CampaignOutcome
  /** The world turn it ended on. */
  days: number
  battles: number
  spawns: number
  captured: number
  lost: number
  /** The share of the map blighted or worse when it ended. */
  blighted: number
  /** Hit points restored by rest and spells between battles, and the days camped for them. */
  healedHp: number
  campDays: number
  /** Watchtowers built, and lost to the blight. */
  towersBuilt: number
  towersLost: number
  /** Heroes who fell in a won battle, gone for good; those of a wiped party are not counted (see `wipes`). */
  deaths: number
  /** Heroes hired at the guild hall, and its level at the end. */
  recruits: number
  hallLevel: number
  /** The shrine's level at the end. */
  shrineLevel: number
  /** Improvements built (`site_improved`) by level, index level - 1: outposts, works, forts. */
  improvementsBuilt: number[]
  /** The held resources (the encampment not among them) at each improvement level 0 to 3 at the end. */
  improvementLevels: number[]
  /** The Builders' Lodge's level at the end. */
  lodgeLevel: number
  /** Gold come in by source: the sites', the market's and the trade routes' yields, and sales at the trading post (`goldFromSales`). */
  goldBySource: { sites: number; market: number; routes: number; sales: number }
  /** Trade partners contacted (`partner_contacted`). */
  partnersContacted: number
  /** Trade routes opened at home (`route_opened`), raided (runs of raids that reach a yield day: `route_raided` with `days` 1, the first raided yield day of a run) and abandoned. */
  routesOpened: number
  routesRaided: number
  routesAbandoned: number
  /** Raids told: `route_raided` with `days` 0, each a road turned raided. */
  routeRaidsTold: number
  /**
   * Flickers: a `route_restored` after which the same route turns raided again (`route_raided`, `days` 0)
   * within `ABANDON_AFTER * YIELD_DAYS` days, the case whose raid count starts afresh and is never abandoned.
   */
  routeFlickers: number
  /** Routes raided on `ABANDON_AFTER` or more yield days in all since it was last opened (`route_raided` with `days` >= 1) and not abandoned by the end. */
  routesRaidedLong: number
  /** The yields' value a day (gold, and every other material at `MATERIALS_PER_GOLD` to the gold piece; sales left out), over `days`. */
  incomePerDay: number
  /** The same for the waiting twin: the campaign's world with the company idle at home, over the same days (`waitingIncome`). */
  waitingIncomePerDay: number
  /** The trading post's, workshop's and infirmary's levels at the end. */
  tradingPostLevel: number
  workshopLevel: number
  infirmaryLevel: number
  /** Gold spent on gear at the trading post, and taken there for the baggage and surplus materials. */
  goldOnGear: number
  goldFromSales: number
  /** Tier-2 items bought. */
  tierTwoBought: number
  /** Items crafted, in the field and at the workshop, and the days the field crafts took. */
  crafted: number
  fieldCraftDays: number
  /** Runes taken as loot after wins, bought at the trading post, and made by fusing. */
  runesFound: number
  runesBought: number
  runesFused: number
  /** Runes sitting in the company's worn gear at the end, or as the last party fell. */
  socketsFilled: number
  /** Gold spent on runes: buying, fusing, embedding and extracting. */
  goldOnRunes: number
  /** Gold spent forging and tempering at the workshop (tiers 3 to 5). */
  goldOnForging: number
  /** Stage 13: gold spent buying `POST_MATERIALS` at the post (0 until step 04). */
  goldOnMaterials: number
  /** Stage 13: rune exchanges made at the post (0 until step 05). */
  runesExchanged: number
  /** Stage 13, report only: the stock's gold when the campaign ended. */
  goldAtEnd: number
  /** Stage 13: Mind runes taken as loot while no hero of the company knew a spell. */
  mindRunesUncast: number
  /** Each member's level when the campaign ended. */
  finalLevels: number[]
  /** The vanguard's heroes at the end: how many have each path as a calling (the deepest, a tie counting every tied path), and how many hold each capstone. */
  callings: Partial<Record<PathId, number>>
  capstones: Partial<Record<PerkId, number>>
  /** The level of each hero who died in a won battle, in the order they fell. */
  deathsAtLevel: number[]
  /** For 5, 10, 15 and 20: how many battles had been fought when the party's lowest level first reached it; absent if never. */
  battlesToLevel: Partial<Record<LevelMark, number>>
  /** At the same moments as `battlesToLevel`: each of the party's members' kit (`kitNote`); absent if never. */
  kitAtLevel: Partial<Record<LevelMark, KitNote[]>>
  /** The marks of `kitAtLevel` reached with the workshop able to forge (level `FORGE_LEVEL[3]`, 4, or more); absent while none (report only). */
  forgeReadyAt?: LevelMark[]
  /** Stage 14, report only: at the first home visit where the post already sold tier 2 on arrival, how many of the visiting party's members had a main hand of tier 2 or more after it; absent until then. */
  tierUpAtVisit?: { tierTwo: number; members: number }
  /** Stage 14, report only: the day (`world.turn`) a home visit first found the workshop at level 2 or more, and at level 4 or more; each key absent until then. */
  workshopDay?: { 2?: number; 4?: number }
  /** Stage 14, report only: the workshop's level at each mark of `battlesToLevel`; absent before the first mark. */
  workshopAtLevel?: Partial<Record<LevelMark, number>>
  /** Stage 15, report only: by threat of 7 or more, each group's battles as `[fought, won]`: the first vanguard (none wiped yet), later vanguards, guards; absent until a battle at 7 or more. */
  byGeneration?: Record<number, { first: [number, number]; later: [number, number]; guard: [number, number] }>
  /** Stage 15, report only: the first vanguard's battles at threat 7 or more fought below the party limit, as `[fought, won]`; absent until the first vanguard fights short-handed at threat 7 or more. */
  shortHanded?: [number, number]
  /** By role: battles fought, battles lost (each a party wiped), and each party's member levels at the end, in list order. */
  roles: Record<Role, { battles: number; wipes: number; finalLevels: number[][] }>
  /** Parties wiped out in a lost battle, of any role. */
  wipes: number
  /** Heroes moved from a guard to the vanguard (step 10). */
  promotions: number
  /** Days the vanguard (a lone party is the vanguard) walked, on any errand; `vanguardWalkHomeDays` counts those walking home. */
  vanguardWalkDays: number
  /** Days the vanguard walked on its way home to the guild hall. */
  vanguardWalkHomeDays: number
  /** Battles fought by guards. */
  guardBattles: number
  /**
   * The vanguard's lowest level (before the fight's experience) the first time it fought the Source at a threat
   * above `NEAR_SOURCE`'s 5; absent if it never did, so a `--near-source` record has no such key (stage 12, C3).
   */
  sourceLowestLevel?: number
}

/** A party's part in the company: the vanguard marches on the nests and the Source, a guard keeps the land near home. */
export type Role = 'vanguard' | 'guard'

/** The levels a campaign's record notes the battles to. */
export const LEVEL_MARKS = [5, 10, 15, 20] as const
export type LevelMark = (typeof LEVEL_MARKS)[number]

/** What the careful party arms a hero as (gear §5.8): by the hero's first tagged skill. */
export type KitRole = 'fighter' | 'archer' | 'mage'

const KIT_ROLES: readonly KitRole[] = ['fighter', 'archer', 'mage']
const KIT_ROLE: Record<SkillId, KitRole> = { melee: 'fighter', archery: 'archer', magic: 'mage' }

/** A hero's kit role: its first tagged skill, melee a fighter, archery an archer, magic a mage (a recruit's is its pre-roll's). */
export function kitRole(character: Character): KitRole {
  return KIT_ROLE[character.tagged[0] ?? 'melee']
}

/** The kit a hero of a level should have (gear §5.8): its main hand's tier, and ranges of grade, runes filled across its worn gear and their rank. */
export interface ExpectedKit {
  tier: Tier
  grades: readonly [Grade, Grade]
  sockets: readonly [number, number]
  ranks: readonly [Rank, Rank]
}

const EXPECTED_KIT: readonly ExpectedKit[] = [
  { tier: 1, grades: [1, 2], sockets: [0, 0], ranks: [1, 1] },
  { tier: 2, grades: [2, 3], sockets: [1, 2], ranks: [1, 2] },
  { tier: 3, grades: [2, 2], sockets: [2, 3], ranks: [2, 2] },
  { tier: 4, grades: [2, 3], sockets: [3, 4], ranks: [2, 3] },
  { tier: 5, grades: [3, 3], sockets: [4, 6], ranks: [3, 4] },
]

/**
 * Gear §5.8's expected kit at `level` (below 1 as 1, above 20 as 20), the same
 * for every role: levels 1–4, 5–8, 9–12, 13–16 and 17–20 a row each. The
 * yardstick the record's kit is printed against.
 */
export function expectedKit(level: number): ExpectedKit {
  const clamped = Math.min(20, Math.max(1, Math.floor(level)))
  return EXPECTED_KIT[Math.floor((clamped - 1) / 4)]
}

/** One hero's kit as the record notes it: its role, its main hand's tier (0 for an enchanted item or none) and the runes across its worn gear. */
export interface KitNote {
  role: KitRole
  tier: number
  sockets: number
}

/** The kit of `character` now, for the record. */
export function kitNote(character: Character): KitNote {
  const main = character.equipment.mainHand
  return { role: kitRole(character), tier: (main && baseItem(main) && main.tier) || 0, sockets: runesWorn(character) }
}

/**
 * Notes each mark of `LEVEL_MARKS` the party's lowest level reaches for the
 * first time: the battles fought so far and each member's kit, and, when the
 * `workshop` can forge then, the mark in `forgeReadyAt` (report only).
 */
export function noteMarks(record: CampaignRecord, members: Party, battles: number, workshop: number): void {
  for (const mark of LEVEL_MARKS) {
    if (record.battlesToLevel[mark] !== undefined || lowestLevel(members) < mark) continue
    record.battlesToLevel[mark] = battles
    record.kitAtLevel[mark] = members.map(kitNote)
    ;(record.workshopAtLevel ??= {})[mark] = workshop
    if (workshop >= FORGE_LEVEL[3]) (record.forgeReadyAt ??= []).push(mark)
  }
}

/** The runes embedded across a hero's worn gear. */
function runesWorn(character: Character): number {
  return Object.values(character.equipment).reduce((n, item) => n + (item?.runes?.length ?? 0), 0)
}

export interface Campaign {
  battles: LoggedEvent[][]
  record: CampaignRecord
}

/**
 * The guild hall level the careful company raises the hall to, by `--parties`:
 * all that its parties use (level 3 for one party of five, 4 for a second
 * party, 5 for a third).
 */
export const HALL_FOR_PARTIES = [3, 4, 5] as const

/** The hall level a company of at most `parties` parties raises the hall to. */
export const hallCap = (parties: number): number => HALL_FOR_PARTIES[parties - 1]

/** The fewest heroes a new guard is formed with. */
export const GUARD_MIN_SIZE = 3

const lowestLevel = (party: Party) => Math.min(...party.map((member) => member.level))
const meanLevel = (party: Party) => party.reduce((sum, member) => sum + member.level, 0) / party.length

/** How many heroes a new guard could have now: the reserves and the recruits the stock affords and the hall has room for. */
function heroesForGuard(game: GameState): number {
  const { world } = game
  const affordable = Math.floor((world.stock.gold ?? 0) / (RECRUIT_COST.gold ?? 1))
  return game.reserves.length + Math.max(0, Math.min(affordable, companyLimit(world) - company(game).length))
}

/** Whether the hall could hire a recruit now, wherever the party stands: the stock affords one and the company and the reserves have room. */
function canHire(game: GameState): boolean {
  const { world } = game
  return canAfford(world.stock, RECRUIT_COST) && company(game).length < companyLimit(world) && game.reserves.length < MAX_RESERVES
}

/** Whether the company should form another party: the hall allows one, it fields fewer than `parties`, and a guard of `GUARD_MIN_SIZE` can be had. */
function guardWanted(game: GameState, parties: number): boolean {
  return game.parties.length < Math.min(parties, maxParties(game.world)) && heroesForGuard(game) >= GUARD_MIN_SIZE
}

/** The threat of the vanguard's next nest from which only a guard that can reinforce it keeps it from walking home to fill its places (stage 15, C2's gate). */
export const FILL_BEFORE_THREAT = 7

/**
 * Whether the careful party should go home to the guild hall: to raise it,
 * once the stock affords the next level up to `hallCap(parties)`, the post's
 * materials bought with its gold where short (`purchasable`), and no held
 * site is under threat; or to fill an empty place in the party when the stock
 * affords a recruit, unless `guarded`: the vanguard of a company with a guard
 * that can reinforce it (`canReinforce`), whose places the guard fills by
 * promotion (a function, evaluated only once the party is short and can afford
 * a recruit). Only such a guard keeps the vanguard from its refill when its
 * next nest is at `FILL_BEFORE_THREAT` or more (stage 15); nearer in, any guard does.
 * It never walks home only to form a guard: `formGuard` forms one when the
 * party is home for another errand (stage 6 step 11 measured that walk as
 * costing walking days for no more wins).
 */
export function hallErrand(game: GameState, party: Expedition, parties = 1, guarded: boolean | (() => boolean) = false): boolean {
  const { world } = game
  const cost = world.guildHall < hallCap(parties) ? upgradeCost(world) : null
  const needs = cost && purchasable(world, cost)
  if (needs !== null && needs <= (world.stock.gold ?? 0) && world.threatened.length === 0) return true
  return party.members.length < partyLimit(world) && canAfford(world.stock, RECRUIT_COST) && !(typeof guarded === 'function' ? guarded() : guarded)
}

/** Hires the next pre-roll into the reserves (renamed when the name is taken), the `at`th in turn, through party `party` at the hall; whether it did. */
function hire(game: GameState, party: Expedition, at: number): boolean {
  const taken = company(game).map((member) => member.name)
  const base = PREROLLS[at % PREROLLS.length].draft
  let name = base.name
  for (let n = 2; taken.includes(name); n++) name = `${base.name} ${n}`
  return recruit(game, party, { ...base, name }) === null
}

/**
 * At the guild hall: raises it as far as the gold allows, up to
 * `hallCap(parties)`, buying the post's materials it lacks (`buyAndRaise`, the
 * gold added to `trade`), then fills the party's empty places with recruits, the
 * pre-rolls in turn (renamed when the name is taken), their points spent by
 * `autoAdvance`. Returns how many it hired.
 */
export function visitGuildHall(
  game: GameState,
  party: Expedition,
  parties = 1,
  plans: CliArgs['plans'] = {},
  trade: Pick<Trade, 'goldOnMaterials'> = { goldOnMaterials: 0 },
): number {
  while (game.world.guildHall < hallCap(parties) && buyAndRaise(game, party, upgradeCost(game.world), () => upgradeGuildHall(game, party), trade) === null);
  let hired = 0
  while (party.members.length < partyLimit(game.world) && recruitRefusal(game, party) === null) {
    if (!hire(game, party, party.members.length + game.reserves.length)) break
    toParty(game, party, game.reserves.length - 1)
    autoAdvance(party.members.at(-1)!, playerPlan(plans, party.members.at(-1)!))
    hired++
  }
  return hired
}

/**
 * At the guild hall, after `visitGuildHall`: forms a guard when the hall
 * allows another party, the company fields fewer than `parties` and at least
 * `GUARD_MIN_SIZE` heroes can be had: from the reserves first, then recruits
 * at `recruitLevel` (from hall 4, two below the best hero; the pre-rolls in turn), up to the party limit, each
 * spent by `autoAdvance`. Returns the new party and the recruits it took, or
 * null when it formed none.
 */
export function formGuard(game: GameState, parties: number, plans: CliArgs['plans'] = {}): { party: Expedition; hired: number } | null {
  const { world } = game
  const at = homeParties(game)[0]
  if (!at || !guardWanted(game, parties)) return null
  let hired = 0
  const more = () => {
    if (!hire(game, at, company(game).length)) return false
    hired++
    return true
  }
  if (game.reserves.length === 0 && !more()) return null
  const formed = formParty(game, defaultPartyName(game), { from: 'reserves', index: 0 })
  if (typeof formed === 'string') throw new Error(`The guard could not be formed: ${formed}`)
  autoAdvance(formed.members[0], playerPlan(plans, formed.members[0]))
  while (formed.members.length < partyLimit(world)) {
    if (game.reserves.length === 0 && !more()) break
    if (moveHero(game, { from: 'reserves', index: 0 }, { party: formed.id }) !== null) break
    autoAdvance(formed.members.at(-1)!, playerPlan(plans, formed.members.at(-1)!))
  }
  return { party: formed, hired }
}

/** Gold a unit of `material` costs to buy now: the post's price for a `POST_MATERIALS` one, `GOOD_PRICE` for a good the Market Hall lists, else null. */
function unitPrice(world: WorldState, material: Material): number | null {
  if (POST_MATERIALS.includes(material)) return MATERIAL_PRICE
  if (goodsForSale(world).some((o) => o.material === material)) return GOOD_PRICE
  return null
}

/**
 * The gold `cost` needs with what the post sells bought where the stock is
 * short (stage 13, widened in stage 14): its gold, `MATERIAL_PRICE` a unit of
 * each `POST_MATERIALS` material short, and `GOOD_PRICE` a unit of each short
 * material that `goodsForSale` lists (the Market Hall's partner goods); null
 * when a material neither sells is short. Affordable when it is at most the
 * stock's gold.
 */
export function purchasable(world: WorldState, cost: Stock): number | null {
  let gold = cost.gold ?? 0
  for (const [material, lack] of Object.entries(shortfall(world.stock, cost)) as [Material, number][]) {
    if (material === 'gold') continue
    const price = unitPrice(world, material)
    if (price === null) return null
    gold += price * lack
  }
  return gold
}

/**
 * Raises a building whose next level costs `cost` (null at the top), buying
 * exactly the materials the stock lacks, at the post (`buyMaterial`) or, for a
 * partner's good at the Market Hall, `buyGood`, and adding their gold to
 * `trade.goldOnMaterials`; then `raise()`'s answer. Refused, and nothing
 * changed, away from home, at the top level, or when `purchasable` gold is
 * more than the stock holds.
 */
export function buyAndRaise(game: GameState, party: Expedition, cost: Stock | null, raise: () => string | null, trade: Pick<Trade, 'goldOnMaterials'>): string | null {
  const { world } = game
  if (!atEncampment(world, party)) return 'The trading post is not here.'
  if (!cost) return 'There is no next level.'
  const gold = purchasable(world, cost)
  if (gold === null) return 'The trading post does not sell what is short.'
  if (gold > (world.stock.gold ?? 0)) return `It needs ${gold} gold, more than the stock holds.`
  for (const [material, lack] of Object.entries(shortfall(world.stock, cost)) as [Material, number][]) {
    if (material === 'gold') continue
    const price = unitPrice(world, material)
    if (price === null) throw new Error(`Buying ${lack} ${material} was refused: it has no price`)
    const refused = POST_MATERIALS.includes(material) ? buyMaterial(game, party, material, lack) : buyGood(game, party, material, lack)
    if (refused) throw new Error(`Buying ${lack} ${material} was refused: ${refused}`)
    trade.goldOnMaterials += price * lack
  }
  return raise()
}

/** What a home visit or a field craft traded and made, for the campaign's record. */
export interface Trade {
  goldOnGear: number
  goldFromSales: number
  crafted: number
  /** Tier-2 items bought. */
  tierTwoBought: number
  /** Runes bought, fused and embedded, and the gold spent on them, extractions included. */
  runesBought: number
  runesFused: number
  runesEmbedded: number
  goldOnRunes: number
  /** Gold spent forging and tempering. */
  goldOnForging: number
  /** Stage 13: gold spent buying materials, and exchanges of runes made (0 until steps 04 and 05). */
  goldOnMaterials: number
  runesExchanged: number
  /** The `route_opened` events of the routes opened, for the run to tally. */
  events: WorldEvent[]
}

/**
 * The modifier the careful party wants on each plain item, best first: the
 * first of them the place makes is the one put on. Chosen by comparing one
 * cell of scaling (`--player-weapon <id> --encounter goblin_raid --threat 3
 * --party-level 5`) against the plain item; the field's modifiers come first
 * where the workshop's were no better.
 */
export const PREFERRED_MODIFIERS: Readonly<Partial<Record<FamilyId, readonly ModifierId[]>>> = {
  dagger: ['keen'],
  shortsword: ['keen', 'balanced'],
  longsword: ['light', 'balanced', 'keen'],
  battle_axe: ['light', 'bearded'],
  greatsword: ['balanced'],
  bow: ['recurve', 'long'],
  // Stage 10's forged crossbow (decision 13, a first value): Long is the one modifier that fits it, the bow's second.
  crossbow: ['long'],
  shield: ['braced'],
  breastplate: ['reinforced'],
}

/** The slots whose gear the careful party buys better grades of at the trading post: its weapon, shield and armour. */
const GEAR_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'offHand', 'armor']

/** Every slot the careful party crafts on and fills sockets in: the trading post's three, then the small slots it forges (stage 10). */
const WORN_SLOTS: readonly EquipmentSlot[] = [...GEAR_SLOTS, 'head', 'gloves', 'boots']

/** The order the careful party forges and tempers in (gear §5.8 step 2): every member's main hand, then body armour, shield and the small slots. */
export const FORGE_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'armor', 'offHand', 'head', 'gloves', 'boots']

/** The lead foe's resistance from which the careful party's fighter wants the war hammer (decision 13). */
export const HAMMER_RESISTANCE = 4

/**
 * The resistance of the lead foe (the first enemy unit) of `target`'s
 * encounter, built for `party` at the target's threat; 0 without a target.
 * Building an encounter draws nothing.
 */
export function leadFoeResistance(party: Expedition, target: MonsterLocation | null): number {
  return target ? encounterLeadResistance(target.encounter, target.threat, party.members) : 0
}

/**
 * How the careful party ranks body armour and the small slots' families
 * (decision 13): armour class, plus 5 for each point of resistance, plus the
 * to-hit bonus. An armour of `apPenalty` is never wanted (a lost action point
 * each turn outweighs it), nor one whose strength the wearer lacks.
 */
export function armourScore(stats: ItemStats): number {
  return (stats.acBonus ?? 0) + 5 * (stats.resistance ?? 0) + (stats.toHit ?? 0)
}

/**
 * Whether the careful party's policy (gear §5.8 step 1, tier 3 and up) wants
 * `hero` in `family` in `slot`, at an item of these `stats`:
 * - the main hand: the fighter a longsword, or a war hammer when the lead foe's
 *   resistance (`leadResistance`) is `HAMMER_RESISTANCE` or more; the archer a
 *   crossbow; the mage a staff (the main hand's strength is not weighed: the
 *   ready-made fighter and Garrick, the one melee pre-roll besides, carry any hammer);
 * - the off hand: the fighter's shield; the archer's and mage's hands are full;
 * - body armour: the mage's robe; the others any family whose strength they have
 *   and which costs no action point (ranked by `armourScore`);
 * - the small slots: the mage's hide (cap, gloves, boots); the others any family
 *   whose strength they have (ranked by `armourScore`).
 */
export function wantsFamily(hero: Character, slot: EquipmentSlot, family: FamilyId, stats: ItemStats, leadResistance: number): boolean {
  const role = kitRole(hero)
  const strong = strengthShortfall(attributesOf(hero).strength, stats) === 0
  switch (slot) {
    case 'mainHand':
      if (role === 'archer') return family === 'crossbow'
      if (role === 'mage') return family === 'staff'
      return family === (leadResistance >= HAMMER_RESISTANCE ? 'war_hammer' : 'longsword')
    case 'offHand':
      return role === 'fighter' && family === 'shield'
    case 'armor':
      return role === 'mage' ? family === 'robe' : strong && !stats.apPenalty
    default:
      return role === 'mage' ? ['cap', 'gloves', 'boots'].includes(family) : strong
  }
}

/**
 * The runes `expectedGear` fills an item's sockets with, by where it sits (decision 10 of stage 11's plan): the
 * first socket the first kind, every later socket the second. Gear §5.8 step 3's ring wards stay out.
 */
export const EXPECTED_RUNES: Record<SlotClass, readonly [RuneId, RuneId]> = {
  weapon: ['ember', 'stone'],
  shield: ['stone', 'life'],
  armour: ['stone', 'life'],
}

/**
 * Dresses `character` in gear §5.8's expected kit for `level` (`--player-kit expected`), its worn gear replaced:
 * in each slot of `FORGE_SLOTS`, of the plain items of `expectedKit(level).tier` in a family the gear policy
 * wants for its role (`wantsFamily`, against a lead foe of `leadResistance`; but the archer's bow, not the
 * crossbow, below tier 3, as the policy forges from tier 3 only), the best `armourScore`, then the first in
 * `BASE_ITEMS` order (`forgeChoice`'s rule); at the low grade (`grades[0]`). Then the low count of runes
 * (`sockets[0]`) at the low rank (`ranks[0]`), slot by slot in `FORGE_SLOTS` order (the main hand first), each
 * item's sockets by `EXPECTED_RUNES`. Every row of the table fits the sockets its gear has (the main hand's
 * and one of the body armour's), so none is left over; one that did not fit would go unfilled. Draws nothing.
 */
export function expectedGear(character: Character, level: number, leadResistance: number): void {
  const kit = expectedKit(level)
  const role = kitRole(character)
  const before = maxHp(character)
  character.equipment = {}
  let runes = kit.sockets[0]
  for (const slot of FORGE_SLOTS) {
    let best: Item | null = null
    for (const item of BASE_ITEMS) {
      if (item.slot !== slot || item.tier !== kit.tier) continue
      const wanted =
        slot === 'mainHand' && role === 'archer' && kit.tier < 3 ? item.family === 'bow' : wantsFamily(character, slot, item.family!, item.stats ?? {}, leadResistance)
      if (wanted && (!best || armourScore(item.stats ?? {}) > armourScore(best.stats ?? {}))) best = item
    }
    if (!best) continue
    const graded = craftedItem(best, kit.grades[0])
    const [first, later] = EXPECTED_RUNES[slotClass(slot)]
    const keys = Array.from({ length: Math.min(socketsOf(graded), runes) }, (_, socket) => runeKey(socket === 0 ? first : later, kit.ranks[0]))
    runes -= keys.length
    character.equipment[slot] = withRunes(graded, keys)!
  }
  clampHp(character, before)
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

/**
 * The item the careful party would forge for `member`'s `slot` now (gear §5.8
 * steps 1 and 2, tiers 3 to 5): of the families it wants (`wantsFamily`), the
 * forge option the stock affords of the highest tier, then the best
 * `armourScore`, then the first in `forgeOptions`' order. Null when none is
 * affordable, or when it is not of a higher tier than the worn item (none
 * counting 0): a family switch, such as the fighter's longsword and war hammer
 * as the lead foe's resistance crosses `HAMMER_RESISTANCE` between visits,
 * waits for the next tier, so the weapon never flips back and forth.
 * `anywhere` judges an option by the stock alone, as if the party stood at
 * the workshop (for the forge errand, away from home).
 */
export function forgeChoice(game: GameState, party: Expedition, member: number, slot: EquipmentSlot, leadResistance: number, anywhere = false): ForgeOption | null {
  const hero = party.members[member]
  const worn = hero.equipment[slot]
  // A two-handed weapon leaves no hand for a shield.
  if (slot === 'offHand' && hero.equipment.mainHand?.stats?.twoHanded) return null
  let best: ForgeOption | null = null
  for (const option of forgeOptions(game, party, slot)) {
    const usable = anywhere ? canAfford(game.world.stock, option.cost) : option.refusal === null
    if (!usable || !wantsFamily(hero, slot, option.family, option.item.stats ?? {}, leadResistance)) continue
    const better = !best || option.tier > best.tier || (option.tier === best.tier && armourScore(option.item.stats ?? {}) > armourScore(best.item.stats ?? {}))
    if (better) best = option
  }
  if (!best) return null
  const wornTier = (worn && baseItem(worn) && worn.tier) || 0
  return best.tier > wornTier ? best : null
}

/**
 * Whether the careful party should go home to forge (stage 12 step 04): the
 * workshop forges (level `FORGE_LEVEL[3]`, 4, or more) and the stock pays,
 * together, for every member's next main hand that `forgeChoice` would forge
 * (one of a higher tier than worn), at least one. Never below a level 4
 * workshop, which the early campaign (`--near-source`) never reaches. The
 * visit raises the workshop before it forges (`visitFacilities` item 4), which
 * can spend the gold this priced, so the walk home may forge nothing. Kept so
 * (step 05): the raise needs the next tier's metal and opens that tier to the
 * forge, and in the long run a level 4 workshop is rarely reached at all.
 */
export function forgeErrand(game: GameState, party: Expedition, leadResistance: number): boolean {
  if (game.world.workshop < FORGE_LEVEL[3]) return false
  const cost: Stock = {}
  let any = false
  for (const member of party.members.keys()) {
    const choice = forgeChoice(game, party, member, 'mainHand', leadResistance, true)
    if (!choice) continue
    any = true
    for (const [material, amount] of Object.entries(choice.cost)) cost[material as Material] = (cost[material as Material] ?? 0) + (amount ?? 0)
  }
  return any && canAfford(game.world.stock, cost)
}

/**
 * Puts `item` on `member` in `slot`, the worn one (and, for a two-handed main
 * hand, the shield) into the baggage to be sold: each old item's runes taken
 * out first where the workshop can, else sold with it. Returns the gold spent
 * taking runes out.
 */
function wear(game: GameState, party: Expedition, member: number, slot: EquipmentSlot, item: Item): number {
  const hero = party.members[member]
  let gold = 0
  const takeOff = (from: EquipmentSlot) => {
    for (let old = hero.equipment[from]; old?.runes?.length; old = hero.equipment[from]) {
      const place = { from: 'worn', party: party.id, member, slot: from, itemId: old.id } as const
      if (extractRefusal(game, place, 0) !== null) break
      gold += extractCost(old.runes[0]).gold ?? 0
      extract(game, place, 0)
    }
    return hero.equipment[from]
  }
  if (slot === 'mainHand' && item.stats?.twoHanded && hero.equipment.offHand) {
    const shield = takeOff('offHand')!
    removeAt(game, { from: 'worn', party: party.id, member, slot: 'offHand', itemId: shield.id })
    party.baggage.push(shield)
  }
  const old = takeOff(slot)
  if (old) {
    replaceAt(game, { from: 'worn', party: party.id, member, slot, itemId: old.id }, item)
    party.baggage.push(old)
  } else {
    const before = maxHp(hero)
    hero.equipment[slot] = item
    clampHp(hero, before)
  }
  return gold
}

/** Stage 14 G1: the slots the tier-up pass buys, in order, each for every member before the next. */
export const TIER_UP_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'armor', 'offHand']

/**
 * Stage 14 G1 (S14-R1), at a home visit once the post sells tier 2: slot by slot in `TIER_UP_SLOTS` order (each slot for
 * every member in party order before the next), each member bought the cheapest item of a higher tier of the worn
 * family that the post sells and the stock's gold affords (a tie to the first listed), and wears it, the old one to the
 * baggage. Skips an empty slot and an enchanted or forged item (no `baseItem`, no family, or no price at the post).
 */
export function tierUpGear(game: GameState, party: Expedition, trade: Trade): void {
  const { world } = game
  for (const slot of TIER_UP_SLOTS) {
    for (const [member, hero] of party.members.entries()) {
      const worn = hero.equipment[slot]
      const base = worn && baseItem(worn)
      if (!worn || !base || !worn.family) continue
      if (buyPrice(craftedItem(base, worn.grade ?? 1)) === null) continue
      const wornTier = base.tier ?? 1
      let bought: Item | undefined
      for (const candidate of wares(world, { family: worn.family })) {
        const price = buyPrice(candidate)!
        if ((candidate.tier ?? 1) <= wornTier || price > (world.stock.gold ?? 0)) continue
        if (!bought || price < buyPrice(bought)!) bought = candidate
      }
      if (!bought || buy(game, party, bought.id) !== null) continue
      trade.goldOnGear += buyPrice(bought)!
      if (bought.tier === 2) trade.tierTwoBought += 1
      party.baggage.pop()
      trade.goldOnRunes += wear(game, party, member, slot, bought)
    }
  }
}

/**
 * Forges for every member, slot by slot in `FORGE_SLOTS` order (each slot for
 * every member in party order before the next), what `forgeChoice` picks, and
 * wears it, the old item to the baggage. Returns the forge gold spent and the
 * gold spent taking runes out.
 */
export function forgeGear(game: GameState, party: Expedition, leadResistance: () => number): { gold: number; runeGold: number; forged: number } {
  const done = { gold: 0, runeGold: 0, forged: 0 }
  if (craftTier(game.world, party) === 'field' || forgeOptions(game, party).length === 0) return done
  const lead = leadResistance()
  for (const slot of FORGE_SLOTS) {
    for (const member of party.members.keys()) {
      const choice = forgeChoice(game, party, member, slot, lead)
      if (!choice || forge(game, party, choice.family, choice.material) !== null) continue
      done.gold += forgeCost(choice.family, choice.material).gold ?? 0
      done.forged++
      done.runeGold += wear(game, party, member, slot, party.baggage.pop()!)
    }
  }
  return done
}

/**
 * Tempers every member's worn tier-3+ items, slot by slot in `FORGE_SLOTS`
 * order (every main hand first), each to the best grade the stock affords.
 * Returns the gold spent.
 */
export function temperGear(game: GameState, party: Expedition): number {
  let gold = 0
  for (const slot of FORGE_SLOTS) {
    for (const [member, hero] of party.members.entries()) {
      const item = hero.equipment[slot]
      if (!item) continue
      for (const grade of [...GRADES].reverse()) {
        const place = { from: 'worn', party: party.id, member, slot, itemId: item.id } as const
        if (temperRefusal(game, place, grade) !== null) continue
        gold += temperCost(item, grade).gold ?? 0
        temper(game, place, grade)
        break
      }
    }
  }
  return gold
}

/** How a modifier at a grade ranks for an item: lower is better; an item without one ranks last. */
function modifierRank(family: FamilyId | undefined, mod: { id: ModifierId; grade: Grade } | undefined): number {
  const preferred = (family && PREFERRED_MODIFIERS[family]) || []
  const at = mod ? preferred.indexOf(mod.id) : -1
  return at < 0 ? Infinity : at * 10 - mod!.grade
}

/**
 * Walks the crafts the careful party wants, in its order: every member's
 * weapon, shield and armour, the first preferred modifier unlocked where the
 * party stands, the grades best first, skipping any not better than what the
 * item has. `attempt` tries one and says whether it was made, which moves on
 * to the next piece; `done` stops the walk before the next piece.
 */
function eachWantedCraft(game: GameState, party: Expedition, done: () => boolean, attempt: (place: ItemPlace, modifier: ModifierId, grade: Grade) => boolean): void {
  const tier = craftTier(game.world, party)
  for (const [member, hero] of party.members.entries()) {
    for (const slot of WORN_SLOTS) {
      const item = hero.equipment[slot]
      const base = item && baseItem(item)
      if (!item || !base || done()) continue
      for (const id of (base.family && PREFERRED_MODIFIERS[base.family]) || []) {
        const unlocked = MODIFIERS[id].unlock <= (tier === 'field' ? 0 : tier)
        if (!unlocked) continue
        for (const grade of [...GRADES].reverse()) {
          if (grade > highestGrade(tier) || modifierRank(base.family, { id, grade }) >= modifierRank(base.family, item.mod)) continue
          if (attempt({ from: 'worn', party: party.id, member, slot, itemId: item.id }, id, grade)) break
        }
        break
      }
    }
  }
}

/**
 * Crafts what the careful party wants on every member's weapon, shield and
 * armour that the place makes better than what it has: the first preferred
 * modifier unlocked here, at the best grade the stock affords. In the field
 * that is a day each, so it does `limit` at most. Returns how many it made and
 * the events of the days it took (none at a workshop), for the caller to tally.
 */
export function craftGear(game: GameState, party: Expedition, limit = Infinity): { crafted: number; events: WorldEvent[] } {
  let crafted = 0
  const events: WorldEvent[] = []
  eachWantedCraft(game, party, () => crafted >= limit, (place, id, grade) => {
    const result = craft(game, place, id, grade)
    if (result.refusal !== null) return false
    crafted++
    events.push(...result.events)
    return true
  })
  return { crafted, events }
}

/** The field craft `craftGear(game, party, 1)` would make, as a day's action, without making it; null if it would make none. */
export function fieldCraft(game: GameState, party: Expedition): Extract<DayAction, { kind: 'craft' }> | null {
  let action: Extract<DayAction, { kind: 'craft' }> | null = null
  eachWantedCraft(game, party, () => action !== null, (place, modifier, grade) => {
    if (craftRefusal(game, place, modifier, grade) !== null) return false
    action = { kind: 'craft', place, modifier, grade }
    return true
  })
  return action
}

/**
 * What the stock should keep of each material for what the careful party
 * still means to buy: every level left of every building (the Builders' Lodge
 * up to `lodgeCap`), a watchtower, one of each improvement level the Lodge
 * allows now, a craft for each place in the party, and while a contacted
 * partner has no route, a route's timber for each free route slot.
 */
export function materialNeeds(game: GameState, parties = 1): Stock {
  const { world } = game
  const needs: Stock = {}
  const add = (cost: Stock) => {
    for (const [material, amount] of Object.entries(cost)) needs[material as Material] = (needs[material as Material] ?? 0) + (amount ?? 0)
  }
  GUILD_HALL_LEVELS.slice(world.guildHall, hallCap(parties)).forEach(({ cost }) => add(cost))
  SHRINE_COSTS.slice(world.shrine).forEach(add)
  TRADING_POST_COSTS.slice(world.tradingPost).forEach(add)
  WORKSHOP_COSTS.slice(world.workshop).forEach(add)
  INFIRMARY_COSTS.slice(world.infirmary).forEach(add)
  LODGE_COSTS.slice(world.lodge, lodgeCap(world)).forEach(add)
  add(TOWER_COST)
  IMPROVEMENT_COSTS.forEach((cost, i) => {
    if (world.lodge >= IMPROVEMENT_LODGE[i]) add(cost)
  })
  for (const material of ['iron', 'timber', 'copper', 'crystal'] as const) add({ [material]: 5 * partyLimit(world) })
  const free = Math.max(0, routeLimit(world) - world.routes.length)
  if (world.contacted.some((id) => !routeOf(world, id))) add({ timber: ROUTE_TIMBER * free })
  return needs
}

/** The careful party's rune order by where the rune sits; the ward of the next ring's element waits for a ring of one element (stage 9). */
export const RUNE_ORDER: Record<SlotClass, readonly RuneId[]> = {
  weapon: ['ember', 'storm', 'stone'],
  shield: ['stone', 'life'],
  armour: ['stone', 'life'],
}

/** The rune of the pouch, less what is claimed, that the order puts in `item` next: the first kind that fits and is held, at the highest rank held. */
function nextRune(item: Item, kinds: readonly RuneId[], held: (key: RuneKey) => number): RuneKey | null {
  for (const id of kinds) {
    if (!runeFits(id, item)) continue
    for (const rank of [...RANKS].reverse()) if (held(runeKey(id, rank)) > 0) return runeKey(id, rank)
  }
  return null
}

/** The rune kinds no `RUNE_ORDER` list holds, which the careful party never embeds: its runes to exchange (stage 13). */
export const UNUSED_RUNES: readonly RuneId[] = RUNE_IDS.filter((id) => !Object.values(RUNE_ORDER).some((kinds) => kinds.includes(id)))

/** Two held runes of `UNUSED_RUNES` of the highest rank that has two, in `RUNE_IDS` order, or null. */
function unusedPair(game: GameState): [RuneKey, RuneKey] | null {
  for (const rank of [...RANKS].reverse()) {
    const held = UNUSED_RUNES.flatMap((id) => Array<RuneKey>(pouchCount(game.runes, runeKey(id, rank))).fill(runeKey(id, rank)))
    if (held.length >= 2) return [held[0], held[1]]
  }
  return null
}

/**
 * At a workshop, before the fusing (stage 13, S13-R8): for each empty socket of each member's weapon, shield and
 * armour, in `WORN_SLOTS` order, that the pouch (less what earlier sockets claimed) cannot fill, exchanges at the
 * post two runes of `UNUSED_RUNES` of the highest rank held in pairs for one of that rank of the first kind of
 * `RUNE_ORDER` that fits, while `exchangeRuneRefusal` allows. Runes are exchanged only for a socket's need.
 */
export function exchangeForSockets(game: GameState, party: Expedition): { exchanged: number; gold: number } {
  const done = { exchanged: 0, gold: 0 }
  const claimed: Partial<Record<RuneKey, number>> = {}
  const unclaimed = (key: RuneKey) => pouchCount(game.runes, key) - (claimed[key] ?? 0)
  for (const hero of party.members) {
    for (const slot of WORN_SLOTS) {
      const item = hero.equipment[slot]
      if (!item) continue
      const kinds = RUNE_ORDER[slotClass(slot)]
      for (let empty = socketsOf(item) - (item.runes?.length ?? 0); empty > 0; empty--) {
        let key = nextRune(item, kinds, unclaimed)
        if (!key) {
          const kind = kinds.find((id) => runeFits(id, item))
          const give = unusedPair(game)
          if (!kind || !give || exchangeRuneRefusal(game, party, give, kind) !== null) continue
          const { rank } = parseRuneKey(give[0])!
          exchangeRunes(game, party, give, kind)
          done.exchanged++
          done.gold += EXCHANGE_GOLD_PER_RANK * rank
          key = runeKey(kind, rank)
        }
        claimed[key] = (claimed[key] ?? 0) + 1
      }
    }
  }
  return done
}

/**
 * At a workshop: exchanges unused runes for the sockets' needs (`exchangeForSockets`); fuses every Lesser triple
 * it may; buys, for each empty socket of each member's weapon, shield and armour that the pouch cannot fill, a
 * Lesser rune of the first kind of `RUNE_ORDER` the post sells; then embeds by `RUNE_ORDER`, a kind's highest rank
 * first, until a socket is refused. Nothing in the field: embedding there would cost days, so no socket needs a rune.
 */
export function runecraftGear(game: GameState, party: Expedition): { embedded: number; fused: number; bought: number; exchanged: number; gold: number } {
  const done = { embedded: 0, fused: 0, bought: 0, exchanged: 0, gold: 0 }
  const { world } = game
  if (craftTier(world, party) === 'field') return done
  const exchanged = exchangeForSockets(game, party)
  done.exchanged = exchanged.exchanged
  done.gold += exchanged.gold
  // Each rank in turn, from the Lesser up, so that a rune fused to rank 2 may be fused again where the workshop allows.
  for (const rank of RANKS) {
    for (const key of pouchKeys(game.runes)) {
      if (!key.endsWith(String(rank))) continue
      while (fuseRefusal(game, party, key) === null) {
        done.gold += fuseCost(key).gold ?? 0
        fuse(game, party, key)
        done.fused++
      }
    }
  }
  const sold = runeWares(world)
  const claimed: Partial<Record<RuneKey, number>> = {}
  const unclaimed = (key: RuneKey) => pouchCount(game.runes, key) - (claimed[key] ?? 0)
  for (const hero of party.members) {
    for (const slot of WORN_SLOTS) {
      const item = hero.equipment[slot]
      if (!item) continue
      const kinds = RUNE_ORDER[slotClass(slot)]
      for (let empty = socketsOf(item) - (item.runes?.length ?? 0); empty > 0; empty--) {
        let key = nextRune(item, kinds, unclaimed)
        if (!key) {
          const kind = kinds.find((id) => runeFits(id, item) && sold.includes(runeKey(id, 1)))
          if (!kind || buyRuneRefusal(game, party, runeKey(kind, 1)) !== null) continue
          key = runeKey(kind, 1)
          buyRune(game, party, key)
          done.bought++
          done.gold += runePrice(key)
        }
        claimed[key] = (claimed[key] ?? 0) + 1
      }
    }
  }
  for (const [member, hero] of party.members.entries()) {
    for (const slot of WORN_SLOTS) {
      for (let item = hero.equipment[slot]; item && (item.runes?.length ?? 0) < socketsOf(item); item = hero.equipment[slot]) {
        const key = nextRune(item, RUNE_ORDER[slotClass(slot)], (k) => pouchCount(game.runes, k))
        if (!key || embed(game, { from: 'worn', party: party.id, member, slot, itemId: item.id }, key).refusal !== null) break
        done.embedded++
        done.gold += embedCost(key).gold ?? 0
      }
    }
  }
  return done
}

/**
 * The partners the careful party would open routes to at home now: the
 * contacted ones whose route `openRouteRefusal` allows, the shortest road
 * first, ties in contact order. Each is checked again as it is opened.
 */
export function routeChoices(game: GameState, party: Expedition): string[] {
  const { world } = game
  return world.contacted
    .filter((id) => openRouteRefusal(game, party, id) === null)
    .map((id) => ({ id, length: roadTo(world, id)!.length }))
    .sort((a, b) => a.length - b.length)
    .map(({ id }) => id)
}

/** The level the careful party raises the Builders' Lodge to: the level below roads, and `MAX_LODGE_LEVEL` once a route is open (stage 8 decision 12). */
export function lodgeCap(world: WorldState): number {
  return world.routes.length > 0 ? MAX_LODGE_LEVEL : ROAD_LODGE_LEVEL - 1
}

/** Stock the careful party never sells as surplus: the ores and woods of tiers 3 to 5, and the trophies, which forging, tempering and the workshop's levels spend. */
export const NEVER_SOLD: ReadonlySet<Material> = new Set<Material>([
  'mithril', 'adamant', 'starmetal', 'elderwood', 'wyrmwood', 'heartwood', 'wolfhide', 'wyvern_hide', 'basilisk_scale', 'drake_scale',
])

/**
 * At the encampment, after the guild hall. The home visit is one ordered list (stage 12 step 04, contract C4),
 * whichever party makes it (`carryOut`'s 'hall'); a party goes home for the hall errand (`hallErrand`) or, the
 * vanguard, the forge errand (`forgeErrand`). From stage 13 the buildings buy at the post the home materials the stock lacks (`buyAndRaise`,
 * `purchasable`): those of 1 and 8 (trial A), the post up to `TIER_TWO_LEVEL` in 5, and the rest in 7b (trial B):
 * 1. the hall raised to `hallCap(parties)` and the party's empty places filled (`visitGuildHall`);
 * 2. guards formed where the hall allows them (`formGuard`);
 * 3. the baggage sold (the careful party fights without loot, so all of it is surplus), and the materials beyond
 *    `materialNeeds` (never those of `NEVER_SOLD`);
 * 4. from a workshop that forges (level 4), the forge before the other buildings: the workshop raised as far as the
 *    stock allows, then the families of each member's role forged at tiers 3 to 5 (`forgeGear`);
 * 5. the trading post raised to `TIER_TWO_LEVEL`, its materials bought where short; once the post sells tier 2, each
 *    member's tier up (`tierUpGear`: every main hand, then armour, then shields, the cheapest higher tier of the worn
 *    family); then the workshop, the post and the infirmary raised from the stock alone (stage 14 W1: the workshop
 *    first); routes opened to the contacted partners (`routeChoices`); the Builders' Lodge raised (to `lodgeCap`) from
 *    the stock alone;
 * 6. forging again (`forgeGear`): it runs at any workshop of level 4 or more, but finds work only when the
 *    workshop reached level 4 in 5 (else 4 has forged all the stock pays for);
 * 7. each member bought the best it can of its weapon, shield and armour of tiers 1 and 2 (of the worn family the post
 *    sells, the highest tier, then the dearest grade), the old one sold (its runes taken out first where the workshop
 *    can, else sold with it);
 * 7b. the workshop, the post, the infirmary and the Lodge raised as far as the gold left allows, their materials bought
 *    where short (stage 13 trial B: the gear first);
 * 8. what was replaced sold; the tier-3+ gear tempered (`temperGear`); runes exchanged for empty sockets, then fused,
 *    bought and embedded (`runecraftGear`); the best crafts made on the gear (`craftGear`); the shrine raised with what is left, its silver
 *    bought where short.
 * This function is 3 to 8. Below a level 4 workshop (the early campaign never reaches one) 4 and 6 do nothing, and
 * the order is the one stages 4 to 11 measured. `target` is the party's next target, read for the fighter's war hammer.
 */
export function visitFacilities(game: GameState, party: Expedition, parties = 1, target: () => MonsterLocation | null = () => nextTarget(game.world, party)): Trade {
  const { world } = game
  const trade: Trade = {
    goldOnGear: 0, goldFromSales: 0, crafted: 0, tierTwoBought: 0, runesBought: 0, runesFused: 0, runesEmbedded: 0, goldOnRunes: 0, goldOnForging: 0, goldOnMaterials: 0, runesExchanged: 0, events: [],
  }
  const gold = () => world.stock.gold ?? 0
  const sellAll = () => {
    while (party.baggage.length > 0) {
      trade.goldFromSales += salePrice(party.baggage[0])
      sell(game, { from: 'baggage', party: party.id, index: 0, itemId: party.baggage[0].id })
    }
  }
  sellAll()
  const needs = materialNeeds(game, parties)
  for (const [material, amount] of Object.entries(world.stock) as [Material, number][]) {
    const surplus = amount - (needs[material] ?? 0)
    const lots = surplus - (surplus % 2)
    if (material !== 'gold' && !NEVER_SOLD.has(material) && lots >= 2 && sellMaterial(game, party, material, lots) === null) trade.goldFromSales += lots / 2
  }
  // From a workshop that forges, the forge before the other buildings: the workshop raised as far as the stock allows, then tiers 3 to 5.
  const forge = () => {
    const forged = forgeGear(game, party, () => leadFoeResistance(party, target()))
    trade.goldOnForging += forged.gold
    trade.goldOnRunes += forged.runeGold
  }
  if (world.workshop >= FORGE_LEVEL[3]) {
    while (upgradeWorkshop(game, party) === null);
    forge()
  }
  // Stage 13 trial B: the post raised to tier 2 (`TIER_TWO_LEVEL`), its materials bought where short; the rest from the
  // stock alone here, and with buying in 7b, after the gear.
  while (world.tradingPost < TIER_TWO_LEVEL && buyAndRaise(game, party, tradingPostCost(world), () => raiseTradingPost(game, party), trade) === null);
  // Stage 14 G1: once the post sells tier 2, every member's tier up before any other building (below it, as before).
  if (world.tradingPost >= TIER_TWO_LEVEL) tierUpGear(game, party, trade)
  // Stage 14 W1: the workshop before the post.
  while (upgradeWorkshop(game, party) === null);
  while (raiseTradingPost(game, party) === null);
  while (raiseInfirmary(game, party) === null);
  // Routes to the contacted partners, the shortest road first; each opened changes the stock and the slots left.
  for (const id of routeChoices(game, party)) {
    if (openRouteRefusal(game, party, id) === null) trade.events.push(openRoute(game, party, id))
  }
  // Last of the buildings for the gold; to 2, and to 3 (its roads) once a route is open.
  while (game.world.lodge < lodgeCap(world) && raiseLodge(game, party) === null);
  // Tiers 3 to 5 before the post's tiers 1 and 2, by role (decision 12: from tier 3 only); here for a workshop that reached level 4 above.
  forge()
  for (const [member, hero] of party.members.entries()) {
    for (const slot of GEAR_SLOTS) {
      const worn = hero.equipment[slot]
      const base = worn && baseItem(worn)
      if (!worn || !base) continue
      if (!worn.family) continue
      // The post sells tiers 1 and 2 only: a forged item has no price there, and nothing it sells is better.
      const wornPrice = buyPrice(craftedItem(base, worn.grade ?? 1))
      if (wornPrice === null) continue
      // The highest tier of the family the post sells, at least the worn one's, then its dearest grade, costing more than
      // the worn one where the tier is the same (modifier aside); a tie goes to the later. Stage 12 step 06: before, the
      // dearest won, and tier 1 grade 3 (8 times the price) outpriced tier 2 at grades 1 and 2 (2.5 and 7.5).
      const wornTier = base.tier ?? 1
      let bought: Item | undefined
      for (const candidate of wares(world, { family: worn.family })) {
        const price = buyPrice(candidate)!
        const tier = candidate.tier ?? 1
        const better = tier > wornTier || (tier === wornTier && price > wornPrice)
        const beats = !bought || tier > (bought.tier ?? 1) || (tier === (bought.tier ?? 1) && price >= buyPrice(bought)!)
        if (better && price <= gold() && beats) bought = candidate
      }
      if (!bought || buy(game, party, bought.id) !== null) continue
      trade.goldOnGear += buyPrice(bought)!
      if (bought.tier === 2) trade.tierTwoBought += 1
      party.baggage.pop()
      // The old item's runes come back to the pouch where the workshop can take them out; any left are sold with it.
      trade.goldOnRunes += wear(game, party, member, slot, bought)
    }
  }
  // 7b (stage 13 trial B): what the gold leaves after the gear raises the buildings, their materials bought where short.
  while (buyAndRaise(game, party, workshopCost(world), () => upgradeWorkshop(game, party), trade) === null);
  while (buyAndRaise(game, party, tradingPostCost(world), () => raiseTradingPost(game, party), trade) === null);
  while (buyAndRaise(game, party, infirmaryCost(world), () => raiseInfirmary(game, party), trade) === null);
  while (game.world.lodge < lodgeCap(world) && buyAndRaise(game, party, lodgeCost(world), () => raiseLodge(game, party), trade) === null);
  // What was replaced is sold before the tempering, the runes and the crafts, which the gold may pay for.
  sellAll()
  trade.goldOnForging += temperGear(game, party)
  const runes = runecraftGear(game, party)
  trade.runesBought += runes.bought
  trade.runesFused += runes.fused
  trade.runesEmbedded += runes.embedded
  trade.runesExchanged += runes.exchanged
  trade.goldOnRunes += runes.gold
  // Without a workshop, crafting here would be the field's, a day each: that waits for the road.
  if (craftTier(world, party) !== 'field') trade.crafted += craftGear(game, party).crafted
  while (buyAndRaise(game, party, shrineCost(world), () => raiseShrine(world, party), trade) === null);
  return trade
}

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
function heldThreatened(world: WorldState): boolean {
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

/**
 * Where a careful party goes next. First the nest pushing hardest on the held
 * site nearest to falling, if the party is up to its threat; then the nearest
 * nest raiding an open route (`routeRaiders`) that it is up to; then the
 * nearest nest it is up to (a threat no higher than its lowest level); if none,
 * with the Source far (above `NEAR_SOURCE`'s threat) the nearest of the lowest
 * threat left (stage 12 step 07), with it near the nearest of all; and the Source once every member has `readyLevel`
 * (`SOURCE_READY_LEVEL` unless told otherwise) or nothing else is left.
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
  const threatened = sites(world)
    .filter((site) => world.threatened.includes(site.id))
    .map((site) => ({ site, days: daysToFall(world, [presenceOf(party)], site) ?? Infinity }))
    .sort((a, b) => a.days - b.days)
  for (const { site } of threatened) {
    const push = (l: MonsterLocation) => monsterStrength(l) - hexDistance(l.position, site.position)
    const pushing = upTo.filter((l) => push(l) > 0)
    if (pushing.length > 0) return pushing.reduce((a, b) => (push(b) > push(a) ? b : a))
  }
  const near = (a: MonsterLocation, b: MonsterLocation) => (hexDistance(party.position, b.position) < hexDistance(party.position, a.position) ? b : a)
  const raiding = routeRaiders(world).filter((l) => upTo.includes(l))
  if (raiding.length > 0) return raiding.reduce(near)
  // None at its level: with the Source far (above `NEAR_SOURCE`'s threat), the lowest threat left, so a party of
  // recruits clears ring 7 before ring 9 (stage 12 step 07); with it near, the nearest, as before.
  const far = source !== null && source.threat > NEAR_SOURCE.threat
  const lowest = Math.min(...nests.map((l) => l.threat))
  const pool = upTo.length > 0 ? upTo : far ? nests.filter((l) => l.threat === lowest) : nests
  if (pool.length === 0) return null
  return pool.reduce(near)
}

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
      // Not its to fight: it waits a day, and walks off after.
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

/** The stage 15 split: counts one battle at `threat` for its group, `first` when the vanguard has not been wiped yet; a no-op below threat 7. */
export function countGeneration(record: CampaignRecord, role: Role, threat: number, short: boolean, won: boolean): void {
  if (threat < GENERATION_THREAT) return
  const rows = (record.byGeneration ??= {})
  const row = (rows[threat] ??= { first: [0, 0], later: [0, 0], guard: [0, 0] })
  const first = role === 'vanguard' && record.roles.vanguard.wipes === 0
  const pair = role === 'guard' ? row.guard : first ? row.first : row.later
  pair[0]++
  if (won) pair[1]++
  if (first && short) {
    const tally = (record.shortHanded ??= [0, 0])
    tally[0]++
    if (won) tally[1]++
  }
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

/** The strongest of `parties`: the highest lowest level, then the highest mean level, then the lowest id. */
export function strongestParty(parties: readonly Expedition[]): Expedition {
  const better = (a: Expedition, b: Expedition) =>
    lowestLevel(b.members) - lowestLevel(a.members) || meanLevel(b.members) - meanLevel(a.members) || (b.id < a.id ? 1 : -1)
  return parties.reduce((best, party) => (better(best, party) > 0 ? party : best))
}

/** The runes in the worn gear of every member of `parties`. */
function socketsFilled(parties: readonly Expedition[]): number {
  return parties.flatMap((party) => party.members).reduce((n, member) => n + runesWorn(member), 0)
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
 * or `MAX_CAMPAIGN_DAYS` pass. Item loot is left alone: the heroes keep their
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
    } else log(runBattle(run, (baseSeed + run) >>> 0, args))
  }
  if (out !== null) closeSync(out)

  const versus = `seed ${baseSeed}, player ${args.policies.player} vs enemy ${args.policies.enemy}`
  if (!args.campaign) {
    console.log(
      `Simulated ${args.battles} battles of ${args.encounter} at threat ${args.threat}, party level ${args.partyLevel}${kitLabel(args)} (${versus}) -> ${destination}`,
    )
    const { playerTechniques, enemyTechniques, ...scalars } = tally.summary(battles)
    console.table(scalars)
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
  const { playerTechniques, enemyTechniques, ...scalars } = tally.summary(battles)
  console.table(scalars)
  printTechniques(playerTechniques, enemyTechniques)
  printTraits(tally.summary(battles))
}

if (import.meta.main) main()
