import { deriveCombatStats } from '../character/character.ts'
import { draftCharacter, type CharacterDraft } from '../character/creation.ts'
import { autoAdvance, levelUp, type PlanId } from '../character/progression.ts'
import type { CombatantStats } from '../combat/combat.ts'
import type { Tier } from '../inventory/catalog.ts'
import { gradedItem, type Grade } from '../inventory/grades.ts'
import { itemById, type Equipment } from '../inventory/inventory.ts'
import type { BanditKind } from './encounters.ts'

/**
 * Bandits: humanoid foes built by the rules heroes are, so that they scale to
 * any level as a hero does. A bandit is a role's draft made a character,
 * dressed in its role's gear, raised to its level and spent by `autoAdvance`;
 * its stats are what `deriveCombatStats` makes of that. Nothing here is a
 * rule of its own: a hero built the same way fights with the same numbers.
 */

export type BanditRole = 'cutthroat' | 'archer' | 'brute' | 'mage' | 'captain' | 'crossbowman'

/** The role behind each bandit kind. */
export const BANDIT_ROLE: Record<BanditKind, BanditRole> = {
  bandit_cutthroat: 'cutthroat',
  bandit_archer: 'archer',
  bandit_brute: 'brute',
  bandit_mage: 'mage',
  bandit_captain: 'captain',
  bandit_crossbowman: 'crossbowman',
}

/** The archer's draft, which the crossbowman shares. */
const ARCHER_DRAFT: CharacterDraft = {
  name: 'Bandit Archer',
  portrait: 'ranger',
  attributes: { strength: 3, perception: 9, endurance: 5, intelligence: 4, agility: 7, luck: 4 },
  tagged: 'archery',
  raises: { melee: 0, archery: 10, magic: 0 },
  perks: ['marksmanship', 'deadly_aim', 'dodger'],
}

/**
 * Each role's draft, a legal creation like the pre-rolls it is modelled on:
 * the captain and brute on Aldric, the archer on Brenna, the mage on Delwyn,
 * the cutthroat a quick blade. Bandits are renamed by their encounter, and
 * their portraits are never shown.
 */
const DRAFTS: Record<BanditRole, CharacterDraft> = {
  cutthroat: {
    name: 'Cutthroat',
    portrait: 'rogue',
    attributes: { strength: 6, perception: 4, endurance: 5, intelligence: 3, agility: 9, luck: 5 },
    tagged: 'melee',
    raises: { melee: 10, archery: 0, magic: 0 },
    perks: ['weapon_training', 'dodger', 'toughness'],
  },
  archer: ARCHER_DRAFT,
  brute: {
    name: 'Bandit Brute',
    portrait: 'barbarian',
    attributes: { strength: 10, perception: 3, endurance: 8, intelligence: 2, agility: 5, luck: 4 },
    tagged: 'melee',
    raises: { melee: 10, archery: 0, magic: 0 },
    perks: ['weapon_training', 'heavy_hand', 'toughness'],
  },
  mage: {
    name: 'Hedge-Mage',
    portrait: 'wizard',
    attributes: { strength: 3, perception: 4, endurance: 4, intelligence: 9, agility: 6, luck: 6 },
    tagged: 'magic',
    raises: { melee: 0, archery: 0, magic: 10 },
    // Its plan (`bandit_mage`) adds Flame Arrow at level 3, Destruction at 4, Fireball at 7, Heal at 8 and Heal All at 10.
    perks: ['magic_arrow', 'shield', 'arcane_study'],
  },
  // The archer with a crossbow: the same draft, so that the two cannot drift apart.
  crossbowman: { ...ARCHER_DRAFT, name: 'Bandit Crossbowman' },
  captain: {
    name: 'Bandit Captain',
    portrait: 'knight',
    attributes: { strength: 9, perception: 3, endurance: 7, intelligence: 3, agility: 6, luck: 4 },
    tagged: 'melee',
    raises: { melee: 10, archery: 0, magic: 0 },
    perks: ['weapon_training', 'toughness', 'dodger'],
  },
}

/** The plan each role grows by (`autoAdvance`), which a hero built the same way must follow. */
export const BANDIT_PLAN: Record<BanditRole, PlanId> = {
  cutthroat: 'rogue',
  archer: 'ranger',
  brute: 'swordmaster',
  mage: 'bandit_mage',
  captain: 'knight',
  crossbowman: 'ranger',
}

/** A copy of `role`'s draft, for building a hero the same way. */
export function banditDraft(role: BanditRole): CharacterDraft {
  const draft = DRAFTS[role]
  return { ...draft, attributes: { ...draft.attributes }, raises: { ...draft.raises }, perks: [...draft.perks] }
}

/** The ids of one item of a role's gear at each tier, one catalog family in each tier's material (iron or oak and yew at tier 1, steel and ironwood at 2, mithril and elderwood at 3, adamant and wyrmwood at 4, starmetal and heartwood at 5). */
type GearIds = readonly [tier1: string, tier2: string, tier3: string, tier4: string, tier5: string]

/** What each role wears and holds; nothing else (no starting breastplate or shield of its own). */
export const GEAR: Record<BanditRole, { mainHand: GearIds; offHand?: GearIds; armor?: GearIds }> = {
  cutthroat: { mainHand: ['iron_dagger', 'steel_dagger', 'mithril_dagger', 'adamant_dagger', 'starmetal_dagger'] },
  archer: { mainHand: ['yew_bow', 'ironwood_bow', 'elderwood_bow', 'wyrmwood_bow', 'heartwood_bow'] },
  brute: {
    mainHand: ['iron_battle_axe', 'steel_battle_axe', 'mithril_battle_axe', 'adamant_battle_axe', 'starmetal_battle_axe'],
    armor: ['iron_breastplate', 'steel_breastplate', 'mithril_breastplate', 'adamant_breastplate', 'starmetal_breastplate'],
  },
  mage: { mainHand: ['spark_wand', 'ironwood_wand', 'elderwood_wand', 'wyrmwood_wand', 'heartwood_wand'] },
  captain: {
    mainHand: ['iron_sword', 'steel_longsword', 'mithril_longsword', 'adamant_longsword', 'starmetal_longsword'],
    offHand: ['oak_shield', 'ironwood_shield', 'elderwood_shield', 'wyrmwood_shield', 'heartwood_shield'],
    armor: ['iron_breastplate', 'steel_breastplate', 'mithril_breastplate', 'adamant_breastplate', 'starmetal_breastplate'],
  },
  crossbowman: { mainHand: ['yew_crossbow', 'ironwood_crossbow', 'elderwood_crossbow', 'wyrmwood_crossbow', 'heartwood_crossbow'] },
}

/** The tier and grade a bandit's gear is made at. */
export interface BanditGear {
  tier: Tier
  grade: Grade
}

function equipmentFor(role: BanditRole, { tier, grade }: BanditGear): Equipment {
  const { mainHand, offHand, armor } = GEAR[role]
  const made = (ids: GearIds) => gradedItem(itemById(ids[tier - 1])!, grade)
  return {
    mainHand: made(mainHand),
    ...(offHand ? { offHand: made(offHand) } : {}),
    ...(armor ? { armor: made(armor) } : {}),
  }
}

const cache = new Map<string, CombatantStats>()

/** Freezes `value` and everything reachable from it, so a shared block cannot be changed. */
function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const inner of Object.values(value)) deepFreeze(inner)
  }
  return value
}

/**
 * A bandit of `role` at `level` (below 1 counts as 1), its gear at `gear`'s tier and grade.
 * Built in this order, which a hero built to match must follow: the draft
 * made a character (`draftCharacter`), its gear put on in place of the
 * starting kit (before levelling, so that `autoAdvance` raises the skill of
 * the weapon it holds), `levelUp` to `level`, one `autoAdvance` by its role's
 * plan (`BANDIT_PLAN`), then
 * `deriveCombatStats`. Cached per (role, level, tier, grade) and deeply frozen:
 * callers spread it and never change it.
 */
export function banditStats(role: BanditRole, level: number, gear: BanditGear): CombatantStats {
  const target = Math.max(1, Math.floor(level))
  const key = `${role}:${target}:${gear.tier}:${gear.grade}`
  const known = cache.get(key)
  if (known) return known
  const bandit = draftCharacter(DRAFTS[role])
  bandit.equipment = equipmentFor(role, gear)
  while (bandit.level < target) levelUp(bandit)
  autoAdvance(bandit, BANDIT_PLAN[role])
  const stats = deepFreeze(deriveCombatStats(bandit))
  cache.set(key, stats)
  return stats
}

/**
 * The gear bandits wear at a threat: Fine iron and oak at threats 3 and 5
 * (today's map's last ring; plain below 5 until skill trees step 24, when a
 * party of the threat's level won the camp 495 times in 500 at threats 3 and
 * 4), plain iron and oak at threat 4 (skill trees step 30: under perk points a
 * level-4 party holds a node fewer and won it 364 times in 500 in Fine), Fine
 * steel and ironwood (tier 2, grade 2) at threats 6 and 7, and Masterwork
 * steel and ironwood (tier 2, grade 3) at threat 8. From threat 9, the far
 * rings wear the high tiers (long-campaign stage 10, at the grades the
 * expected kit has at those levels, gear-and-runes §5.8): Fine mithril and
 * elderwood (tier 3) at 9 to 11, Fine adamant and wyrmwood (tier 4) at 12 to
 * 17, Masterwork starmetal and heartwood (tier 5) from 18.
 */
export function banditGear(threat: number): BanditGear {
  if (threat >= 18) return { tier: 5, grade: 3 }
  if (threat >= 12) return { tier: 4, grade: 2 }
  if (threat >= 9) return { tier: 3, grade: 2 }
  if (threat >= 8) return { tier: 2, grade: 3 }
  return threat >= 6 ? { tier: 2, grade: 2 } : threat === 4 ? { tier: 1, grade: 1 } : { tier: 1, grade: 2 }
}
