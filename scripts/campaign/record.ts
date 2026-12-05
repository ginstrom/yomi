// The campaign's constants, its record (`CampaignRecord`) and the kit notes it
// keeps at each level mark.
import type { Character } from '../../src/character/character.ts'
import type { PathId } from '../../src/character/trees.ts'
import type { PerkId } from '../../src/character/perks.ts'
import type { SkillId } from '../../src/character/skills.ts'
import type { Party } from '../../src/game/party.ts'
import type { Expedition } from '../../src/game/expedition.ts'
import { salePrice } from '../../src/game/tradingPost.ts'
import { FORGE_LEVEL } from '../../src/game/crafting.ts'
import { earlyHex, type SourcePlace } from '../../src/game/worldMap.ts'
import type { Tier } from '../../src/inventory/catalog.ts'
import type { Grade } from '../../src/inventory/grades.ts'
import { baseItem, type Item } from '../../src/inventory/inventory.ts'
import type { Rank } from '../../src/inventory/runes.ts'
import type { LoggedEvent } from './battle.ts'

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
  /** Gold spent buying short materials at the post or, for a partner's good, the Market Hall. */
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
  /** Stage 16, report only: by threat of 7 or more, the first vanguard's won battles as `[wonWithDeath, heroesDead]` (battles with a hero fallen, and the heroes fallen in them); absent until it wins a battle at 7 or more. */
  firstCost?: Record<number, [number, number]>
  /** Stage 17, report only: the items taken as loot from beaten locations (never with `--near-source`); absent until the first. */
  lootTaken?: number
  /** Stage 17, report only: those items' price at the post (`salePrice`); absent until the first item. */
  lootGold?: number
  /** Stage 18, report only: the threat and day (`world.turn`) of the first vanguard's wipe (none before it); absent if it was never wiped, and always with `--near-source`. */
  firstWipe?: { threat: number; day: number }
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

export const KIT_ROLES: readonly KitRole[] = ['fighter', 'archer', 'mage']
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

export const lowestLevel = (party: Party) => Math.min(...party.map((member) => member.level))

/** The runes in the worn gear of every member of `parties`. */
export function socketsFilled(parties: readonly Expedition[]): number {
  return parties.flatMap((party) => party.members).reduce((n, member) => n + runesWorn(member), 0)
}

/** Stage 17: counts the loot `found` at a beaten location, items and their price at the post, creating the fields at 0; a no-op for nothing found. */
export function countLoot(record: CampaignRecord, found: readonly Item[]): void {
  if (found.length === 0) return
  record.lootTaken = (record.lootTaken ?? 0) + found.length
  record.lootGold = (record.lootGold ?? 0) + found.reduce((sum, item) => sum + salePrice(item), 0)
}
