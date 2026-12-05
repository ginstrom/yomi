import { ABILITIES } from '../combat/abilities.ts'
import { ELEMENTS, type CombatantStats, type DamageRoll, type Element, type OnHit } from '../combat/combat.ts'
import type { GearChange } from '../engine/battleEngine.ts'
import {
  BACKPACK_SIZE,
  EQUIPMENT_SLOT_ORDER,
  IRON_SWORD,
  OAK_SHIELD,
  SPARK_WAND,
  IRON_BREASTPLATE,
  SHORTFALL_TO_HIT,
  WEAPONS,
  YEW_BOW,
  strengthShortfall,
  type Equipment,
  type EquipmentSlot,
  type Item,
  type ItemStats,
} from '../inventory/inventory.ts'
import type { Attributes } from './attributes.ts'
import { PERKS, PERK_IDS, attributeLevel, attributesOf, knownAbilities, knownSpells, perkBonus, perkRanks, traitsOf, type Perk, type PerkId } from './perks.ts'
import type { PortraitId } from './portraits.ts'
import { SKILL_IDS, skillLevel, type SkillId } from './skills.ts'
import { MANA_PER_TREE_NODE, treeNodes } from './trees.ts'

/**
 * One of the player's persistent characters: what it was born with
 * (`attributes`, `tagged`), what it has learned (`level`, `trained`, `perks`)
 * and what it carries, its wounds and its mana left included. Its other
 * numbers are never stored: maximum hit points, action points, maximum mana
 * and the stats it fights with are derived from those, so every
 * screen agrees on them. That goes for its attributes too: a perk that
 * raises one is added where the attribute is read (`attributeLevel`), never
 * written over the one it was born with.
 */
export interface Character {
  name: string
  /** The face shown for it in the party's column and on its panel. */
  portrait: PortraitId
  level: number
  /** Experience earned towards the next level; see progression.ts. */
  xp: number
  /** The attributes it was born with; read them through `attributeLevel`, which adds what its perks have. */
  attributes: Attributes
  /** The skills the character has a gift for; see skills.ts. */
  tagged: SkillId[]
  /** What skill points have added to each skill, in percent. */
  trained: Record<SkillId, number>
  /** Skill points earned by levelling and not yet spent. */
  skillPoints: number
  /** The skill trees' nodes it holds, each at 1 (every node has one rank). */
  perks: Partial<Record<PerkId, number>>
  /** Perk points earned (at creation and every level) and not yet spent on a node; a node costs its tier's (`perkCost`). */
  perkPoints: number
  hp: number
  /** Mana carried out of the last battle, spent on the world map; read it through `manaOf`. Every battle begins at `maxMana`. */
  mana: number
  equipment: Equipment
  backpack: Array<Item | null>
}

/** Hit points before attributes and levels add theirs. */
const BASE_HP = 10
/** Action points before agility adds its half. */
const BASE_ACTION_POINTS = 5
const UNARMED_ATTACK_AP_COST = 3
const MELEE_RANGE = 1
/** Mana a point of intelligence gives a caster at level 1. */
const MANA_PER_INTELLIGENCE = 2
const UNARMED_WEAPON = 'Fists'
/** What bare hands roll: a fallback, whatever the skill behind them. */
const UNARMED_DAMAGE: DamageRoll = { count: 1, sides: 4, bonus: 0 }

/** The hit points a new level adds: more for the hardy. */
export function hpPerLevel(character: Character): number {
  return 2 + Math.floor(attributeLevel(character, 'endurance') / 2)
}

export function maxHp(character: Character): number {
  const { strength, endurance } = attributesOf(character)
  const gear = wornStats(character).reduce((total, stats) => total + (stats.maxHp ?? 0), 0)
  return BASE_HP + strength + endurance + (character.level - 1) * hpPerLevel(character) + perkBonus(character, 'maxHp') + gear
}

/**
 * How hit points follow a change of the maximum when gear changes: 'share'
 * outside battle, 'cap' in battle, where the engine's `equip` only lowers hit
 * points to the new maximum (so that Life armour put on mid-fight heals nothing,
 * and the character panel shows what the engine holds).
 */
export type HpRule = 'share' | 'cap'

/**
 * Keeps hit points within the maximum after a change to what is worn. By the
 * 'share' rule, if the maximum moved from `maxBefore` and hp > 0, the hero
 * keeps the same share of its hit points,
 * hp = min(max, max(1, round(hp * max / maxBefore))), so a swap of Life gear
 * off and on leaves it where it was; otherwise, and always by the 'cap' rule,
 * hp = min(hp, max). A hero at 0 stays at 0.
 */
export function clampHp(character: Character, maxBefore: number, rule: HpRule = 'share'): void {
  const max = maxHp(character)
  if (rule === 'share' && character.hp > 0 && max !== maxBefore && maxBefore > 0) {
    character.hp = Math.min(max, Math.max(1, Math.round((character.hp * max) / maxBefore)))
  } else {
    character.hp = Math.min(character.hp, max)
  }
}

/**
 * The skill a character strikes with, holding `weapon` or nothing: its chance
 * to hit comes from that skill. A weapon may name its own, as a wand does;
 * otherwise a ranged one is shot with Archery and anything else, bare hands
 * and a reach weapon such as the spear included, is swung with Melee Weapons.
 */
export function weaponSkill(weapon: Item | undefined): SkillId {
  if (weapon?.stats?.skill) return weapon.stats.skill
  return isRangedWeapon(weapon?.stats) ? 'archery' : 'melee'
}

/** Whether a weapon of `stats` is shot: it strikes beyond the next hex and has no reach. Bare hands are not. */
function isRangedWeapon(stats: ItemStats | undefined): boolean {
  return (stats?.attackRange ?? MELEE_RANGE) > MELEE_RANGE && !stats?.reach
}

/** What the character's gear gives it: every item it wears but an off-hand one under a two-handed weapon. */
function wornStats(character: Character): ItemStats[] {
  // A two-handed weapon leaves no hand for a shield. equipFromBackpack() keeps the
  // two apart, so this only matters for equipment put together some other way.
  const { offHand, ...rest } = character.equipment
  const worn = isTwoHanded(character.equipment.mainHand) ? rest : { ...rest, offHand }
  return Object.values(worn).flatMap((item) => (item?.stats ? [item.stats] : []))
}

/** The mana the character has to spend out of battle: what it carried out of its last, within its maximum as it stands. */
export function manaOf(character: Character): number {
  return Math.max(0, Math.min(character.mana, maxMana(character)))
}

/**
 * The mana the character enters every battle with, whether or not it knows a
 * spell: twice its intelligence, half its intelligence more for each level
 * above the first, `MANA_PER_TREE_NODE` for each node it holds in the Mage and
 * Cleric trees, and what its gear and nodes add.
 */
export function maxMana(character: Character): number {
  const intelligence = attributeLevel(character, 'intelligence')
  const gear = wornStats(character).reduce((total, stats) => total + (stats.maxMana ?? 0), 0)
  const perks = perkBonus(character, 'maxMana')
  const nodes = MANA_PER_TREE_NODE * (treeNodes(character, 'mage') + treeNodes(character, 'cleric'))
  return MANA_PER_INTELLIGENCE * intelligence + (character.level - 1) * Math.floor(intelligence / 2) + nodes + gear + perks
}

/** `fields` without its zero entries, or undefined when none is left. */
function nonZero<K extends string>(fields: Record<K, number>): Partial<Record<K, number>> | undefined {
  const kept = Object.fromEntries(Object.entries<number>(fields).filter(([, value]) => value !== 0)) as Partial<Record<K, number>>
  return Object.keys(kept).length > 0 ? kept : undefined
}

/** What the character's nodes do to the spells it casts (C7), each key only when it does something. */
function spellModifiers(character: Character): Omit<NonNullable<CombatantStats['magic']>, 'maxMana' | 'skill' | 'spells'> {
  const bonus = (effect: Parameters<typeof perkBonus>[1]) => perkBonus(character, effect)
  const power = nonZero({ all: bonus('spellDamage'), fire: bonus('fireSpellDamage'), frost: bonus('frostSpellDamage') })
  const extend = nonZero({ hostile: bonus('hostileExtend'), friendly: bonus('friendlyExtend') })
  const apDiscount = nonZero({ all: bonus('spellApDiscount'), heal: bonus('healApDiscount') })
  const healBonus = bonus('healBonus')
  const friendlyRange = bonus('friendlyRange')
  return {
    ...(power ? { power } : {}),
    ...(healBonus !== 0 ? { healBonus } : {}),
    ...(extend ? { extend } : {}),
    ...(friendlyRange !== 0 ? { friendlyRange } : {}),
    ...(apDiscount ? { apDiscount } : {}),
  }
}

/** The on-hit entries of the nodes the character holds (Sacred Weapon), in node order. */
function nodesOnHit(character: Character): OnHit[] {
  return PERK_IDS.flatMap((id) => (perkRanks(character, id) > 0 ? [...((PERKS[id] as Perk).meleeOnHit ?? [])] : []))
}

/** Campaign §6.4's damage line: the level it counts from (the first point comes at `DAMAGE_LINE_FROM + DAMAGE_LINE_STEP`, 9), and the levels each point takes. */
export const DAMAGE_LINE_FROM = 7
export const DAMAGE_LINE_STEP = 2
/** Weapon damage a character's level adds: 0 to level 8, 1 at 9 and 10, 2 at 11 and 12, … 5 at 17 and 18, 6 at 19 and 20. */
export function levelDamage(level: number): number {
  return Math.max(0, Math.floor((level - DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))
}

export function deriveCombatStats(character: Character): CombatantStats {
  const { strength, agility, luck } = attributesOf(character)
  const skill = weaponSkill(character.equipment.mainHand)

  let ac = agility + perkBonus(character, 'armorClass')
  // Shield Wall: only while a shield (every off-hand item is one) is held, which a two-handed weapon leaves no hand for.
  if (character.equipment.offHand && !isTwoHanded(character.equipment.mainHand)) ac += perkBonus(character, 'shieldAc')
  let toHit = skillLevel(character, skill)
  let critChance = luck + perkBonus(character, 'critChance')
  let spellSkill = skillLevel(character, 'magic')
  let damage = UNARMED_DAMAGE
  let attackApCost = UNARMED_ATTACK_AP_COST
  let attackRange = MELEE_RANGE
  let armorPierce = 0
  let resistance = perkBonus(character, 'resistance')
  const wardTotals: Partial<Record<Element, number>> = {}
  let shortfall = 0
  let apPenalty = 0
  for (const stats of wornStats(character)) {
    if (stats.damage) damage = stats.damage
    if (stats.attackApCost !== undefined) attackApCost = stats.attackApCost
    if (stats.attackRange !== undefined) attackRange = stats.attackRange
    ac += stats.acBonus ?? 0
    armorPierce += stats.armorPierce ?? 0
    resistance += stats.resistance ?? 0
    for (const element of ELEMENTS) {
      const ward = stats.wards?.[element] ?? 0
      if (ward > 0) wardTotals[element] = (wardTotals[element] ?? 0) + ward
    }
    toHit += stats.toHit ?? 0
    critChance += stats.critChance ?? 0
    spellSkill += stats.spellSkill ?? 0
    // Gear heavier than the wearer can carry spoils its aim, item by item; spells pay through spellSkill instead.
    shortfall += strengthShortfall(strength, stats)
    apPenalty += stats.apPenalty ?? 0
  }
  const wardAll = perkBonus(character, 'wardAll')
  for (const element of ELEMENTS) {
    const ward = wardAll + (element === 'blight' ? perkBonus(character, 'wardBlight') : 0)
    if (ward > 0) wardTotals[element] = (wardTotals[element] ?? 0) + ward
  }
  toHit -= SHORTFALL_TO_HIT * shortfall
  const weapon = character.equipment.mainHand?.stats
  // By its range and not its skill: a wand is a ranged weapon that strikes with Magic,
  // and a spear, which reaches two hexes, is a melee one.
  const ranged = isRangedWeapon(weapon)
  // Strength tells in a blow, not in a shot.
  const might = ranged ? 0 : Math.max(0, Math.floor((strength - 5) / 2))
  // The damage line: a hero's blows, shots and wand bolts grow with its level, as a monster's do (bandits too); spells do not.
  const damageBonus = might + perkBonus(character, ranged ? 'rangedDamage' : 'meleeDamage') + levelDamage(character.level)
  // Piercing is the melee fighter's answer to armour, as range is the archer's; a crossbow's
  // bolts pierce by their own weight, but the strength perks' piercing is in a blow.
  const pierce = ranged ? (weapon?.rangedPierce ? armorPierce : 0) : armorPierce + perkBonus(character, 'armorPierce')
  const spells = knownSpells(character)
  const abilities = knownAbilities(character)
  // A hero with a technique that costs mana has mana to spend in battle, even with no spell.
  const usesMana = spells.length > 0 || abilities.some((ability) => ABILITIES[ability].manaCost !== undefined)
  const imbueDamage = perkBonus(character, 'imbueDamage')
  const traits = traitsOf(character)
  const traitNumbers = stageThreeNumbers(character)
  const wards: Partial<Record<Element, number>> = {}
  for (const element of ELEMENTS) if (wardTotals[element]) wards[element] = wardTotals[element]
  // A node's on-hit entries (Sacred Weapon) go with a blow, never a shot.
  const onHit = ranged ? (weapon?.onHit ?? []) : [...(weapon?.onHit ?? []), ...nodesOnHit(character)]

  return {
    name: character.name,
    maxHp: maxHp(character),
    ac,
    toHit,
    critChance,
    ...(pierce > 0 ? { armorPierce: pierce } : {}),
    ...(resistance > 0 ? { resistance } : {}),
    ...(Object.keys(wards).length > 0 ? { wards } : {}),
    ...(onHit.length > 0 ? { onHit } : {}),
    damage: { ...damage, bonus: damage.bonus + damageBonus },
    weapon: character.equipment.mainHand?.name ?? UNARMED_WEAPON,
    attackApCost,
    attackRange: attackRange + (ranged ? perkBonus(character, 'range') : 0),
    ...(weapon?.reach ? { reach: true as const } : {}),
    actionPoints: BASE_ACTION_POINTS + Math.floor(agility / 2) + perkBonus(character, 'actionPoints') - apPenalty,
    ...(usesMana ? { magic: { maxMana: maxMana(character), skill: spellSkill, spells, ...spellModifiers(character) } } : {}),
    ...(abilities.length > 0 ? { abilities } : {}),
    ...(imbueDamage !== 0 ? { imbueDamage } : {}),
    ...(traits.length > 0 ? { traits } : {}),
    ...traitNumbers,
  }
}

/** The attack traits' numbers a character's nodes add (`CombatantStats.opportunity` to `manaRegen`), each only when not 0. */
function stageThreeNumbers(character: Character): Partial<CombatantStats> {
  const pair = (toHit: number, damage: number) => (toHit !== 0 || damage !== 0 ? { toHit, damage } : undefined)
  const numbers: Partial<CombatantStats> = {
    opportunity: pair(perkBonus(character, 'opportunityToHit'), perkBonus(character, 'opportunityDamage')),
    rear: pair(perkBonus(character, 'rearToHit'), perkBonus(character, 'rearDamage')),
    movedToHit: perkBonus(character, 'movedToHit'),
    execute: perkBonus(character, 'executeDamage'),
    critDamage: perkBonus(character, 'critDamage'),
    manaOnHit: perkBonus(character, 'manaOnHit'),
    manaRegen: perkBonus(character, 'manaRegen'),
  }
  return Object.fromEntries(Object.entries(numbers).filter(([, value]) => value !== undefined && value !== 0))
}

const RING_SLOTS: readonly EquipmentSlot[] = ['ring1', 'ring2']

/** Whether `item` can be worn in `slot`: its own slot, or either ring slot for a ring. */
export function fitsSlot(item: Item, slot: EquipmentSlot): boolean {
  return slot === item.slot || (item.ring === true && RING_SLOTS.includes(slot))
}

/** Whether `item` is a weapon that takes both hands, leaving none for the off hand. */
export function isTwoHanded(item: Item | undefined): boolean {
  return item?.stats?.twoHanded === true
}

/**
 * Equips the backpack item at `index` in the slot it belongs to; whatever was
 * there takes its place in the backpack. A ring goes on the first ring slot
 * if that is empty, else the second if that is, else in place of the first.
 * A two-handed weapon and an off-hand
 * item cannot be held together, so equipping either also stows the other. If
 * both hands come off and the backpack has room for only one, the other-hand
 * item falls onto `ground`, the pile at the character's feet. Returns false if
 * that backpack space is empty.
 *
 * Given `into`, the item goes into that slot instead (a ring into either ring
 * slot, as dragged there), and nothing changes if it does not fit there.
 * Hit points follow the new maximum by `hpRule` (`clampHp`): 'cap' in battle.
 */
export function equipFromBackpack(
  character: Character,
  index: number,
  ground: Item[],
  into?: EquipmentSlot,
  hpRule: HpRule = 'share',
): boolean {
  const { equipment, backpack } = character
  const item = backpack[index]
  if (!item) return false
  if (into && !fitsSlot(item, into)) return false

  const slot: EquipmentSlot =
    into ?? (item.ring ? (RING_SLOTS.find((ring) => !equipment[ring]) ?? RING_SLOTS[0]) : item.slot)
  const before = maxHp(character)
  const replaced = equipment[slot] ?? null
  const otherHand: EquipmentSlot | null =
    slot === 'mainHand' && isTwoHanded(item)
      ? 'offHand'
      : slot === 'offHand' && isTwoHanded(equipment.mainHand)
        ? 'mainHand'
        : null
  const freed = (otherHand && equipment[otherHand]) ?? null

  // The item's own space takes one of the two; a second needs an empty space.
  backpack[index] = replaced ?? freed
  if (freed) {
    delete equipment[otherHand!]
    if (replaced) {
      const space = backpack.indexOf(null)
      if (space === -1) ground.push(freed)
      else backpack[space] = freed
    }
  }
  equipment[slot] = item
  clampHp(character, before, hpRule)
  return true
}

/**
 * Stows the item in `slot` in the first empty backpack space. Returns false
 * if the slot is empty or the backpack is full. Hit points follow by `hpRule`.
 */
export function unequipToBackpack(character: Character, slot: EquipmentSlot, hpRule: HpRule = 'share'): boolean {
  const item = character.equipment[slot]
  const space = character.backpack.indexOf(null)
  if (!item || space === -1) return false
  const before = maxHp(character)
  character.backpack[space] = item
  delete character.equipment[slot]
  clampHp(character, before, hpRule)
  return true
}

/** Drops the backpack item at `index` onto `ground`. Returns false if that space is empty. */
export function dropFromBackpack(character: Character, index: number, ground: Item[]): boolean {
  const item = character.backpack[index]
  if (!item) return false
  character.backpack[index] = null
  ground.push(item)
  return true
}

/** Drops the item in `slot` onto `ground`. Returns false if the slot is empty. Hit points follow by `hpRule`. */
export function dropEquipped(character: Character, slot: EquipmentSlot, ground: Item[], hpRule: HpRule = 'share'): boolean {
  const item = character.equipment[slot]
  if (!item) return false
  const before = maxHp(character)
  delete character.equipment[slot]
  ground.push(item)
  clampHp(character, before, hpRule)
  return true
}

/**
 * Picks up the item at `index` of `ground` into the first empty backpack
 * space. Returns false if nothing lies there or the backpack is full.
 */
export function pickUp(character: Character, ground: Item[], index: number): boolean {
  const item = ground[index]
  const space = character.backpack.indexOf(null)
  if (!item || space === -1) return false
  ground.splice(index, 1)
  character.backpack[space] = item
  return true
}

/** What differs between two sets of equipment, slot by slot in paperdoll order, for the battle log. */
export function gearChanges(before: Equipment, after: Equipment): GearChange[] {
  const named = (item: Item | undefined) => (item ? { id: item.id, name: item.name } : null)
  return EQUIPMENT_SLOT_ORDER.filter((slot) => before[slot]?.id !== after[slot]?.id).map((slot) => ({
    slot,
    from: named(before[slot]),
    to: named(after[slot]),
  }))
}

/** What a new character is made from: who it is, and what it holds in each hand to begin with. */
export interface Build {
  portrait: PortraitId
  attributes: Attributes
  tagged: SkillId[]
  mainHand: Item
  offHand?: Item
}

/**
 * What a created character holds to begin with: the weapon of its tagged
 * skill. Starting gear is not chosen; the other plain weapons are in its
 * backpack (`createCharacter`), so this is a default and not a limit.
 */
export const STARTING_KIT: Record<SkillId, { mainHand: Item; offHand?: Item }> = {
  melee: { mainHand: IRON_SWORD, offHand: OAK_SHIELD },
  archery: { mainHand: YEW_BOW },
  magic: { mainHand: SPARK_WAND },
}

/** A soldier: strong, hardy and lucky, with a sword and a shield. */
export const WARRIOR_BUILD: Build = {
  portrait: 'knight',
  attributes: { strength: 7, perception: 4, endurance: 7, intelligence: 4, agility: 6, luck: 7 },
  tagged: ['melee'],
  ...STARTING_KIT.melee,
}

/**
 * A level 1 character at full hit points, in an iron breastplate, with every
 * plain weapon it does not hold in its backpack, and the shield too if its
 * hands are full. It has no perks and nothing to spend: creation.ts gives a
 * created character those.
 */
export function createCharacter(name: string, build: Build): Character {
  const spare = [...WEAPONS.filter((weapon) => weapon !== build.mainHand), ...(build.offHand ? [] : [OAK_SHIELD])]
  const character: Character = {
    name,
    portrait: build.portrait,
    level: 1,
    xp: 0,
    attributes: { ...build.attributes },
    tagged: [...build.tagged],
    trained: Object.fromEntries(SKILL_IDS.map((id) => [id, 0])) as Record<SkillId, number>,
    skillPoints: 0,
    perks: {},
    perkPoints: 0,
    hp: 0,
    mana: 0,
    equipment: { armor: IRON_BREASTPLATE, mainHand: build.mainHand, ...(build.offHand ? { offHand: build.offHand } : {}) },
    backpack: Array.from({ length: BACKPACK_SIZE }, (_, i) => spare[i] ?? null),
  }
  character.hp = maxHp(character)
  return character
}

export function createWarrior(name = 'Warrior'): Character {
  return createCharacter(name, WARRIOR_BUILD)
}
