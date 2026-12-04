// The run's arguments (`CliArgs`) and how one battle is fought, shared by single
// battles and campaigns alike: the starting party, raising it, and `fight`.
import { mulberry32 } from '../../src/combat/rng.ts'
import { BattleEngine, type BattleEvent, type BattleSetup, type Side } from '../../src/engine/battleEngine.ts'
import { playOut } from '../../src/engine/autoPlay.ts'
import type { PolicyName } from '../../src/engine/policies.ts'
import { autoAdvance, levelUp, planFor, type PlanId } from '../../src/character/progression.ts'
import type { Character } from '../../src/character/character.ts'
import type { SkillId } from '../../src/character/skills.ts'
import { ENCOUNTERS, type EncounterId } from '../../src/game/encounters.ts'
import { readyMadeParty, partyFighters, type Party } from '../../src/game/party.ts'
import type { Item } from '../../src/inventory/inventory.ts'
import { clampHp, maxHp } from '../../src/character/character.ts'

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

export type LoggedEvent = BattleEvent & { battleId: number }

/** A new game's party, with the weapon the run asks for in every hand. */
export function startingParty(args: CliArgs): Party {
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
export function fight(setup: BattleSetup, seed: number, party: Party, args: CliArgs, meta: Record<string, unknown>): BattleEngine {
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
