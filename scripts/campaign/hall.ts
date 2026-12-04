// The guild-hall errand: raising the hall, hiring recruits and forming a guard.
import { autoAdvance } from '../../src/character/progression.ts'
import { canAfford } from '../../src/game/buildings.ts'
import type { Expedition } from '../../src/game/expedition.ts'
import type { GameState } from '../../src/game/gameState.ts'
import { PREROLLS } from '../../src/game/party.ts'
import { MAX_RESERVES, RECRUIT_COST, company, companyLimit, homeParties, maxParties, partyLimit, recruit, recruitRefusal, toParty, upgradeCost, upgradeGuildHall } from '../../src/game/guildHall.ts'
import { defaultPartyName, formParty, moveHero } from '../../src/game/company.ts'
import { purchasable, buyAndRaise, type Trade } from './buying.ts'
import { playerPlan, type CliArgs } from './battle.ts'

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

/** How many heroes a new guard could have now: the reserves and the recruits the stock affords and the hall has room for. */
function heroesForGuard(game: GameState): number {
  const { world } = game
  const affordable = Math.floor((world.stock.gold ?? 0) / (RECRUIT_COST.gold ?? 1))
  return game.reserves.length + Math.max(0, Math.min(affordable, companyLimit(world) - company(game).length))
}

/** Whether the hall could hire a recruit now, wherever the party stands: the stock affords one and the company and the reserves have room. */
export function canHire(game: GameState): boolean {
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
