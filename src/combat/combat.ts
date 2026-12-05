import type { AbilityId } from './abilities.ts'
import type { SpellId, StatusLaid } from './spells.ts'

/** The kinds of damage a ward can stand against; damage of none is a weapon's or Magic Arrow's. */
export const ELEMENTS = ['fire', 'frost', 'lightning', 'acid', 'poison', 'blight'] as const

export type Element = (typeof ELEMENTS)[number]

export interface DamageRoll {
  count: number
  sides: number
  bonus: number
}

/** What a weapon does on a hit besides its dice (runes): flat damage after resistance, warded by its element; a status; healing. Draws nothing. */
export interface OnHit {
  /** Flat damage added after resistance, less the defender's ward of `element`; 0 for an effect that only heals or lays. */
  damage: number
  element?: Element
  /** Only against a unit with regeneration or `blightborn` (the Dawn rune). */
  bane?: true
  /** Laid on the defender after all the damage, if it still stands: on every hit, or with `onCrit` on a critical only. */
  status?: StatusLaid
  onCrit?: true
  /** Hit points the wielder regains on a hit, up to its maximum (Life). */
  heal?: number
}

export interface CombatantStats {
  name: string
  maxHp: number
  /** Armour class: the points it takes off an attacker's chance to hit, in percent. */
  ac: number
  /** The chance in percent of hitting a foe of armour class 0, before flanking and the like: a hero's skill with its weapon. */
  toHit: number
  /** The chance in percent that an attack is a critical hit; one that would not hit at all cannot be. */
  critChance: number
  /** Points of a foe's resistance its weapon passes through, none when left out (`effectiveResistance`). */
  armorPierce?: number
  /** Points taken off the damage of every weapon hit it takes, what it wears and its own hide together; none when left out (`damageThrough`). */
  resistance?: number
  /** Points taken off each instance of damage of an element; none when left out (`warded`). */
  wards?: Partial<Record<Element, number>>
  /** Hit points it regains as its side's turn begins, unless a status stops it (`StatusRule.stopsRegeneration`); none when left out. */
  regeneration?: number
  damage: DamageRoll
  /** The weapon by name, for the log; left out for a unit that names none. */
  weapon?: string
  /** Action points one attack costs; set by the weapon. */
  attackApCost: number
  /** How many hexes away the unit can strike: 1 for a melee weapon, more for a ranged one or one with `reach`. */
  attackRange: number
  /** Its weapon is melee though it strikes beyond the next hex (a spear); none when left out. */
  reach?: true
  /** Action points the unit gets at the start of each of its side's turns. */
  actionPoints: number
  /** What the unit casts with; left out for a unit that knows no spell. */
  magic?: {
    maxMana: number
    /** The chance in percent of a spell striking a foe of armour class 0. */
    skill: number
    /** In `ALL_SPELL_IDS` order. */
    spells: readonly SpellId[]
    /** Added to each damaging outcome of its spells, by element (`all` to every one), after a critical's doubling and before wards; none when left out. */
    power?: { all?: number; fire?: number; frost?: number }
    /** Added to what each of its heals restores, before the cap at the maximum. */
    healBonus?: number
    /** Turns added to the statuses its hostile and its friendly spells lay. */
    extend?: { hostile?: number; friendly?: number }
    /** Hexes added to the range of its friendly spells aimed at an ally or at an area of range above 0 (`spellRange`). */
    friendlyRange?: number
    /** Action points off its spells (`heal`: only those that heal), never below 2 (`spellApCost`). */
    apDiscount?: { all?: number; heal?: number }
  }
  /** What the unit can do besides its weapon and spells (abilities.ts), in ABILITY_IDS order; none when left out. */
  abilities?: readonly AbilityId[]
  /** Added to the damage bonus of every strike with its own dice and every area of its abilities (foeAtLevel's damage step), never to a weapon strike; 0 when left out. */
  abilityDamageBonus?: number
  /** What its main hand's weapon does on a hit besides its dice (runes); none when left out. */
  onHit?: readonly OnHit[]
  /** Added to the damage of each on-hit entry with an element of a technique's strike (Battle Mage), never to the weapon's runes; 0 when left out. */
  imbueDamage?: number
  /** The blight's own: a Dawn rune's bane applies to it (`baneApplies`). */
  blightborn?: true
  /** No status whose rule has a `tick` (Poisoned, Corroded) is ever laid on it (`refusesStatus`); every other status is. Its wards, not this, are what stop the damage. */
  immune?: true
  /** The rules its nodes give it that the engine reads by name (`TRAIT_IDS` order); left out when none. */
  traits?: readonly TraitId[]
  /** Added to the chance and to a hit's damage (after the dice, never doubled) of its free attacks, counters included (Iron Skin); none when left out. */
  opportunity?: { toHit: number; damage: number }
  /** Added to the chance and to a hit's damage (after the dice, never doubled) of its weapon attacks that strike a foe's rear arc (Backstab); none when left out. */
  rear?: { toHit: number; damage: number }
  /** Added to the chance of its attacks in its own turn once it has taken a step that turn (Skirmisher); 0 when left out. */
  movedToHit?: number
  /** Added to a hit's damage against a foe at half its hit points or less before the blow (Executioner); 0 when left out. */
  execute?: number
  /** Added to a critical hit's damage after the dice are multiplied (Fortune); 0 when left out. */
  critDamage?: number
  /** Mana a melee hit that strikes no image restores, up to its maximum (Battle Mage); 0 when left out. */
  manaOnHit?: number
  /** Mana regained as its side's turn begins (Serenity, read from skill trees step 19); 0 when left out. */
  manaRegen?: number
}

/**
 * The rules a node may give a hero that are neither a number nor an action,
 * read by the engine by name: `rooted` from skill trees step 11, the rest
 * named for the steps that add them.
 */
export const TRAIT_IDS = [
  'rooted',
  'tumble',
  'counter',
  'ambush',
  'deathblow',
  'blademaster',
  'deadeye',
  'unbreakable',
  'shadowdancer',
  'guardian',
  'courage',
  'aegis',
  'sanctuary',
  'arcane_knight',
] as const

export type TraitId = (typeof TRAIT_IDS)[number]

/** Whether a bane (the Dawn rune's on-hit damage) applies to a unit of `stats`: one that regenerates or is the blight's own. */
export function baneApplies(stats: CombatantStats): boolean {
  return (stats.regeneration ?? 0) > 0 || stats.blightborn === true
}

function sameMagic(a: CombatantStats['magic'], b: CombatantStats['magic']): boolean {
  if (!a || !b) return a === b
  return (
    a.maxMana === b.maxMana &&
    a.skill === b.skill &&
    a.spells.length === b.spells.length &&
    a.spells.every((spell, i) => spell === b.spells[i]) &&
    (a.power?.all ?? 0) === (b.power?.all ?? 0) &&
    (a.power?.fire ?? 0) === (b.power?.fire ?? 0) &&
    (a.power?.frost ?? 0) === (b.power?.frost ?? 0) &&
    (a.healBonus ?? 0) === (b.healBonus ?? 0) &&
    (a.extend?.hostile ?? 0) === (b.extend?.hostile ?? 0) &&
    (a.extend?.friendly ?? 0) === (b.extend?.friendly ?? 0) &&
    (a.friendlyRange ?? 0) === (b.friendlyRange ?? 0) &&
    (a.apDiscount?.all ?? 0) === (b.apDiscount?.all ?? 0) &&
    (a.apDiscount?.heal ?? 0) === (b.apDiscount?.heal ?? 0)
  )
}

function sameList<T>(a: readonly T[] | undefined, b: readonly T[] | undefined): boolean {
  const left = a ?? []
  const right = b ?? []
  return left.length === right.length && left.every((item, i) => item === right[i])
}

function sameOnHit(a: CombatantStats['onHit'], b: CombatantStats['onHit']): boolean {
  const left = a ?? []
  const right = b ?? []
  return (
    left.length === right.length &&
    left.every((x, i) => {
      const y = right[i]
      return (
        x.damage === y.damage &&
        x.element === y.element &&
        (x.bane ?? false) === (y.bane ?? false) &&
        (x.onCrit ?? false) === (y.onCrit ?? false) &&
        (x.heal ?? 0) === (y.heal ?? 0) &&
        x.status?.id === y.status?.id &&
        x.status?.turns === y.status?.turns &&
        x.status?.images === y.status?.images
      )
    })
  )
}

function samePair(a: { toHit: number; damage: number } | undefined, b: { toHit: number; damage: number } | undefined): boolean {
  return (a?.toHit ?? 0) === (b?.toHit ?? 0) && (a?.damage ?? 0) === (b?.damage ?? 0)
}

function sameWards(a: CombatantStats['wards'], b: CombatantStats['wards']): boolean {
  return ELEMENTS.every((element) => (a?.[element] ?? 0) === (b?.[element] ?? 0))
}

/** Damage of `element` after `stats`' ward against it: max(0, damage − ward); damage of no element is unchanged. */
export function warded(damage: number, element: Element | undefined, stats: CombatantStats): number {
  const ward = element ? (stats.wards?.[element] ?? 0) : 0
  return ward > 0 ? Math.max(0, damage - ward) : damage
}

/** Whether two stat blocks are the same in every respect. */
export function sameCombatStats(a: CombatantStats, b: CombatantStats): boolean {
  return (
    a.name === b.name &&
    a.maxHp === b.maxHp &&
    a.ac === b.ac &&
    a.toHit === b.toHit &&
    a.critChance === b.critChance &&
    (a.armorPierce ?? 0) === (b.armorPierce ?? 0) &&
    (a.resistance ?? 0) === (b.resistance ?? 0) &&
    (a.regeneration ?? 0) === (b.regeneration ?? 0) &&
    sameWards(a.wards, b.wards) &&
    a.damage.count === b.damage.count &&
    a.damage.sides === b.damage.sides &&
    a.damage.bonus === b.damage.bonus &&
    a.weapon === b.weapon &&
    a.attackApCost === b.attackApCost &&
    a.attackRange === b.attackRange &&
    (a.reach ?? false) === (b.reach ?? false) &&
    a.actionPoints === b.actionPoints &&
    sameMagic(a.magic, b.magic) &&
    sameList(a.abilities, b.abilities) &&
    (a.abilityDamageBonus ?? 0) === (b.abilityDamageBonus ?? 0) &&
    sameOnHit(a.onHit, b.onHit) &&
    (a.imbueDamage ?? 0) === (b.imbueDamage ?? 0) &&
    (a.blightborn ?? false) === (b.blightborn ?? false) &&
    (a.immune ?? false) === (b.immune ?? false) &&
    sameList(a.traits, b.traits) &&
    samePair(a.opportunity, b.opportunity) &&
    samePair(a.rear, b.rear) &&
    (a.movedToHit ?? 0) === (b.movedToHit ?? 0) &&
    (a.execute ?? 0) === (b.execute ?? 0) &&
    (a.critDamage ?? 0) === (b.critDamage ?? 0) &&
    (a.manaOnHit ?? 0) === (b.manaOnHit ?? 0) &&
    (a.manaRegen ?? 0) === (b.manaRegen ?? 0)
  )
}

export interface AttackResult {
  /** 1 to 100; low is good. */
  attackRoll: number
  /** The chance in percent the roll had to come within. */
  chance: number
  hit: boolean
  critical: boolean
  fumble: boolean
  damage: number
}

export type RNG = () => number

export function rollDie(sides: number, rng: RNG): number {
  return Math.floor(rng() * sides) + 1
}

export function rollDamage(roll: DamageRoll, rng: RNG): number {
  let total = roll.bonus
  for (let i = 0; i < roll.count; i++) {
    total += rollDie(roll.sides, rng)
  }
  return total
}

/** However the numbers fall, an attack has at least this chance in percent of hitting, and at most the other. */
export const MIN_HIT_CHANCE = 5
export const MAX_HIT_CHANCE = 95

/**
 * The chance in percent that an attack hits: the attacker's `toHit`, plus any
 * situational bonus (flanking, say), less the defender's armour class, kept
 * between `MIN_HIT_CHANCE` and `MAX_HIT_CHANCE`. Armour class is what turns a
 * blow aside; what the blow then does against armour is resistance's
 * business (`damageThrough`), and no weapon pierces armour class.
 */
export function hitPercent(attacker: CombatantStats, defenderAc: number, situationalBonus = 0): number {
  return Math.min(MAX_HIT_CHANCE, Math.max(MIN_HIT_CHANCE, attacker.toHit + situationalBonus - defenderAc))
}

/** A weapon hit that does any harm does at least this much, however heavy the armour. */
export const MIN_HIT_DAMAGE = 1

/**
 * The defender's resistance that counts against the attacker: what is left of
 * it once the attacker's weapon has pierced its points, never below 0.
 */
export function effectiveResistance(attacker: CombatantStats, defenderResistance: number): number {
  return Math.max(0, defenderResistance - Math.max(0, attacker.armorPierce ?? 0))
}

/**
 * What a weapon hit that rolled `rolled` does through `resistance` (already
 * pierced): the roll less the resistance, but at least `MIN_HIT_DAMAGE`
 * unless the roll itself came to nothing. A flat cut and not a share, so that
 * armour tells most against the weapons that hit often and lightly, and the
 * heavy ones, which also pierce more, are its answer.
 */
export function damageThrough(rolled: number, resistance: number): number {
  return rolled <= 0 ? 0 : Math.max(MIN_HIT_DAMAGE, rolled - Math.max(0, resistance))
}

/**
 * Percentile resolution: a roll of 1 to 100 hits when it is no higher than
 * the chance to hit (`hitPercent`), and a hit is critical, doubling the
 * damage dice, when the roll is also within the attacker's `critChance`. A
 * hit's damage comes through the defender's resistance (`damageThrough`). A
 * roll above `MAX_HIT_CHANCE` always misses and is a fumble. The roll counts
 * down from the top of `rng`'s range, so a high `rng()` is a lucky one.
 */
export function resolveAttack(
  attacker: CombatantStats,
  defenderAc: number,
  rng: RNG,
  situationalBonus = 0,
  defenderResistance = 0,
): AttackResult {
  const roll = rollToHit(attacker, defenderAc, rng, situationalBonus)
  if (!roll.hit) return { ...roll, damage: 0 }
  const rolled = rollHitDamage(attacker.damage, roll.critical, rng)
  return { ...roll, damage: damageThrough(rolled, effectiveResistance(attacker, defenderResistance)) }
}

/**
 * The first half of `resolveAttack`: the roll to hit, without the damage. The
 * engine rolls the two apart where a hit may do no harm (it strikes a mirror
 * image), so that no dice are drawn for it.
 */
export function rollToHit(
  attacker: CombatantStats,
  defenderAc: number,
  rng: RNG,
  situationalBonus = 0,
): Omit<AttackResult, 'damage'> {
  const attackRoll = 101 - rollDie(100, rng)
  const chance = hitPercent(attacker, defenderAc, situationalBonus)
  const fumble = attackRoll > MAX_HIT_CHANCE
  const hit = attackRoll <= chance
  const critical = hit && attackRoll <= attacker.critChance
  return { attackRoll, chance, hit, critical, fumble }
}

/**
 * The second half of `resolveAttack`: the damage of a hit, a critical
 * multiplying the dice's count by `critMultiplier` (2, or 3 for Deadeye's
 * shots); never below 0, as a modifier may lower a weapon's bonus.
 */
export function rollHitDamage(dice: DamageRoll, critical: boolean, rng: RNG, critMultiplier = 2): number {
  return Math.max(0, rollDamage(critical ? { ...dice, count: dice.count * critMultiplier } : dice, rng))
}

/** Probability that resolveAttack hits, from 0.05 to 0.95. */
export function hitChance(attacker: CombatantStats, defenderAc: number, situationalBonus = 0): number {
  return hitPercent(attacker, defenderAc, situationalBonus) / 100
}

/** "1d8+2" notation. */
export function formatDamage(roll: DamageRoll): string {
  const bonus = roll.bonus > 0 ? `+${roll.bonus}` : roll.bonus < 0 ? `${roll.bonus}` : ''
  return `${roll.count}d${roll.sides}${bonus}`
}

/** A goblin in a leather jerkin, which turns a little of a blow. */
export const GOBLIN_STATS: CombatantStats = {
  name: 'Goblin',
  maxHp: 12,
  ac: 15,
  resistance: 1,
  toHit: 70,
  critChance: 5,
  damage: { count: 1, sides: 6, bonus: 1 },
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
}

/** A fragile skirmisher: harder to hit than a Goblin, but light on hit points and damage, and nothing on it stops a blow. */
export const KOBOLD_STATS: CombatantStats = {
  name: 'Kobold',
  maxHp: 7,
  ac: 20,
  toHit: 65,
  critChance: 5,
  damage: { count: 1, sides: 4, bonus: 1 },
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
}

/**
 * A goblin caster that keeps to the back: frail and a poor fighter, it heals
 * its side, curses the party with Bane and throws Magic Arrows.
 */
export const GOBLIN_SHAMAN_STATS: CombatantStats = {
  name: 'Goblin Shaman',
  maxHp: 10,
  ac: 10,
  toHit: 50,
  critChance: 5,
  damage: { count: 1, sides: 4, bonus: 0 },
  weapon: 'Staff',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 8,
  magic: { maxMana: 14, skill: 60, spells: ['magic_arrow', 'heal', 'bane'] },
}

/**
 * What guards the blight's Source: a hulk of corrupted flesh that tears with
 * its claws, through some of any armour, and breathes the blight out as
 * Death Cloud and Bane. Fought only at the top threat, so its level 1 block
 * is a sketch for `foeAtLevel` to raise. Its hit points are the near-home
 * Source's lever: 63 (skill trees step 25), 66 from stage 12 step 06, 64 from
 * stage 13 step 07.
 */
export const BLIGHT_HORROR_STATS: CombatantStats = {
  name: 'Blight Horror',
  maxHp: 64,
  ac: 15,
  toHit: 70,
  critChance: 5,
  armorPierce: 2,
  damage: { count: 2, sides: 6, bonus: 2 },
  weapon: 'Claws',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 8,
  magic: { maxMana: 16, skill: 60, spells: ['death_cloud', 'bane'] },
  blightborn: true,
}

/**
 * A goblin war leader in a coat of mail: slow to dodge, but the mail stops
 * most of what a dagger or a shortsword does, and its morning star bites
 * through a little armour. A foe for the heavy weapons and the spells.
 */
export const HOBGOBLIN_CHIEF_STATS: CombatantStats = {
  name: 'Hobgoblin Chief',
  maxHp: 16,
  ac: 10,
  resistance: 4,
  toHit: 70,
  critChance: 5,
  armorPierce: 1,
  damage: { count: 1, sides: 8, bonus: 2 },
  weapon: 'Morning Star',
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
}

/**
 * A gangling brute that rakes twice a turn with its claws, both at once
 * standing still (`troll_claws`) or one after a move, and knits its
 * wounds back together as its turn begins, unless acid or fire has caught it
 * (`STATUSES`, `stopsRegeneration`). Its hide is thick, but no armour.
 */
export const TROLL_STATS: CombatantStats = {
  name: 'Troll',
  maxHp: 16,
  ac: 10,
  resistance: 1,
  regeneration: 3,
  toHit: 65,
  critChance: 5,
  damage: { count: 1, sides: 4, bonus: 2 },
  weapon: 'Claws',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 8,
  abilities: ['troll_claws'],
}

/**
 * A troll grown over with plates of bone: easy to hit and hard to hurt, so
 * that the light blades and the bow scarcely scratch it while it regenerates
 * as a troll does, and so heavy that it swings once a turn, not twice.
 * Fielded only at the higher threats (`FoeSlot.fromThreat`).
 */
export const ARMORED_TROLL_STATS: CombatantStats = {
  name: 'Armoured Troll',
  maxHp: 18,
  ac: 5,
  resistance: 5,
  regeneration: 2,
  toHit: 65,
  critChance: 5,
  armorPierce: 1,
  damage: { count: 2, sides: 6, bonus: 2 },
  weapon: 'Claws',
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
}

/**
 * A spider the size of a dog, native to level 4: fragile, but it webs a hero
 * from four hexes off (`spider_web`), closes, and bites twice, the second
 * bite poisoning (`spider_bite`). It has no magic; its Web is an ability.
 */
export const GIANT_SPIDER_STATS: CombatantStats = {
  name: 'Giant Spider',
  maxHp: 20,
  ac: 25,
  resistance: 1,
  toHit: 80,
  critChance: 5,
  damage: { count: 1, sides: 6, bonus: 2 },
  weapon: 'Fangs',
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
  abilities: ['spider_bite', 'spider_web'],
}

/**
 * A lizard of living flame, native to level 5: it spits a cone of fire that
 * burns whatever stands in it, its own kobolds too (`fire_spit`), and is
 * warded against fire, so that Flame Arrow and Fireball scarcely touch it.
 */
export const SALAMANDER_STATS: CombatantStats = {
  name: 'Salamander',
  maxHp: 26,
  ac: 30,
  resistance: 2,
  toHit: 85,
  critChance: 5,
  damage: { count: 1, sides: 8, bonus: 2 },
  weapon: 'Claws',
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
  wards: { fire: 99 },
  abilities: ['fire_spit'],
}

/**
 * A grey wolf of the outer wilds, native to level 6: fast (10 action points
 * where other foes have 8), so it runs round the front rank to the archer and
 * the mage, and bites once a turn, hard, its jaws finding the gaps in armour
 * (`armorPierce`). Nothing on it stops a blow. Its pack bonus is deferred
 * (long-campaign stage 11, decision 11): a plain block.
 */
export const WOLF_STATS: CombatantStats = {
  name: 'Wolf',
  maxHp: 55,
  ac: 40,
  toHit: 85,
  critChance: 5,
  armorPierce: 4,
  damage: { count: 2, sides: 6, bonus: 3 },
  weapon: 'Fangs',
  attackApCost: 6,
  attackRange: 1,
  actionPoints: 10,
}

/**
 * A goblin on a worg, native to level 7: in one action the rider's spear and
 * the worg's bite at one foe (`worg_strikes`), or the spear alone after a
 * long move. The rider's leathers turn a little of a blow; its spear and
 * the worg's jaws go through most of a hero's armour (`armorPierce` 6, and
 * 80 hit points, from 4 and 62: at threat 9 four of the first block's were
 * won 500 times in 500 by a party in the expected kit, resistance 11).
 */
export const WORG_RIDER_STATS: CombatantStats = {
  name: 'Worg Rider',
  maxHp: 80,
  ac: 44,
  resistance: 1,
  toHit: 85,
  critChance: 5,
  armorPierce: 6,
  damage: { count: 1, sides: 8, bonus: 2 },
  weapon: 'Spear',
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
  abilities: ['worg_strikes'],
}

/**
 * A brute twice a man's height, native to level 7: easy to hit and slow to
 * fall, its club staving in armour (`armorPierce`), one blow a turn; with two
 * foes beside it, it sweeps the club round at all of them (`ogre_sweep`).
 */
export const OGRE_STATS: CombatantStats = {
  name: 'Ogre',
  maxHp: 90,
  ac: 34,
  resistance: 2,
  toHit: 85,
  critChance: 5,
  armorPierce: 5,
  damage: { count: 2, sides: 8, bonus: 2 },
  weapon: 'Club',
  attackApCost: 6,
  attackRange: 1,
  actionPoints: 8,
  abilities: ['ogre_sweep'],
}

/**
 * A wyvern, native to level 9: a winged hunter that closes fast (10 action
 * points, as the Wolf) and in one action bites and stings with its tail
 * (`wyvern_strikes`), the sting poisoning. Its hide turns a little of a blow.
 * A hero in the expected kit has resistance 11 at its levels, so its bite
 * goes through all of it (`armorPierce` 11) and its poison works whatever
 * the armour; the sting itself is light. It hits often and falls fast (the
 * third block tried against the cells: the plan's log has the trials). Its flight (moving over units) is
 * deferred (long-campaign stage 11, decision 11): a plain block that moves
 * as any unit.
 */
export const WYVERN_STATS: CombatantStats = {
  name: 'Wyvern',
  maxHp: 56,
  ac: 50,
  resistance: 2,
  toHit: 100,
  critChance: 5,
  armorPierce: 11,
  damage: { count: 2, sides: 6, bonus: 2 },
  weapon: 'Fangs',
  attackApCost: 6,
  attackRange: 1,
  actionPoints: 10,
  abilities: ['wyvern_strikes'],
}

/**
 * A barrow wight, native to level 11: the dead of an old war, in the mail it
 * was buried in. It drains the life of a foe 5 hexes off (`drain_life`,
 * which no armour turns) and heals by half of it, with mana for one casting
 * at its native level, and then closes with a blade that goes through much
 * of a hero's armour (`armorPierce` 8 of the expected kit's 11 to 13). Its half damage from weapons that are not magic is
 * deferred (long-campaign stage 11, decision 11): a plain block.
 */
export const BARROW_WIGHT_STATS: CombatantStats = {
  name: 'Barrow Wight',
  maxHp: 66,
  ac: 54,
  resistance: 3,
  toHit: 95,
  critChance: 5,
  armorPierce: 8,
  damage: { count: 2, sides: 8, bonus: 3 },
  weapon: 'Barrow Blade',
  attackApCost: 6,
  attackRange: 1,
  actionPoints: 8,
  magic: { maxMana: 6, skill: 90, spells: ['drain_life'] },
}

/**
 * A basilisk, native to level 11: slow (7 action points) and tough, in
 * scales that turn a good part of a blow. Its gaze (`basilisk_gaze`) chills
 * everyone in a cone before it, and it has the action points to gaze and
 * bite in one turn; the bite goes through most of a hero's armour.
 */
export const BASILISK_STATS: CombatantStats = {
  name: 'Basilisk',
  maxHp: 110,
  ac: 46,
  resistance: 4,
  toHit: 95,
  critChance: 5,
  armorPierce: 9,
  damage: { count: 2, sides: 10, bonus: 3 },
  weapon: 'Jaws',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 7,
  abilities: ['basilisk_gaze'],
}

/**
 * A hill giant, native to level 12: an ogre's bigger cousin, one blow of its
 * club a turn, and a rock thrown 4 hexes (`giant_rock`) at whoever it cannot
 * reach. The rock goes through resistance as a blow does (long-campaign
 * stage 11, decision 11), so the giant's `armorPierce` serves both: a hero
 * in the expected kit has resistance 11 to 13 at its levels, and without
 * piercing the rock and the club would do next to nothing to two of three.
 * Its hit points and dice are the third block tried against the cells (the
 * plan's log has the trials): a monster raised from a lower native level,
 * as the Ogre beside it, outgrows a block written at 12.
 */
export const HILL_GIANT_STATS: CombatantStats = {
  name: 'Hill Giant',
  maxHp: 100,
  ac: 48,
  resistance: 3,
  toHit: 95,
  critChance: 5,
  armorPierce: 9,
  damage: { count: 3, sides: 6, bonus: 3 },
  weapon: 'Club',
  attackApCost: 6,
  attackRange: 1,
  actionPoints: 8,
  abilities: ['giant_rock'],
}

/**
 * A stone golem, native to level 14: a wall. Its stone (resistance 8) turns
 * all of a light weapon's blow, so it wants a hammer, a piercing shot or a
 * spell; it is `immune` to the statuses that tick (Poisoned, Corroded) and
 * warded against poison altogether. It slams once a turn, through most of a
 * hero's armour.
 */
export const STONE_GOLEM_STATS: CombatantStats = {
  name: 'Stone Golem',
  maxHp: 120,
  ac: 50,
  resistance: 8,
  toHit: 95,
  critChance: 5,
  armorPierce: 9,
  damage: { count: 3, sides: 6, bonus: 4 },
  weapon: 'Slam',
  attackApCost: 6,
  attackRange: 1,
  actionPoints: 8,
  wards: { poison: 99 },
  immune: true,
}

/**
 * A blight cultist, native to level 14: a frail caster and the blight's own
 * (Dawn's bane applies). It throws a Lightning Bolt down a line of heroes,
 * which no armour turns, curses one, and heals its fellows; between spells
 * it throws darts of blight from 4 hexes off, which go through most of a
 * hero's armour (with a knife it was no danger: five of the cult were beaten
 * 499 times in 500). Mana for two bolts at its native level.
 */
export const BLIGHT_CULTIST_STATS: CombatantStats = {
  name: 'Blight Cultist',
  maxHp: 76,
  ac: 52,
  resistance: 1,
  toHit: 100,
  critChance: 5,
  armorPierce: 10,
  damage: { count: 1, sides: 8, bonus: 4 },
  weapon: 'Blight Dart',
  attackApCost: 4,
  attackRange: 4,
  actionPoints: 8,
  magic: { maxMana: 16, skill: 95, spells: ['heal', 'curse', 'lightning_bolt'] },
  blightborn: true,
}

/**
 * A young dragon, native to level 15: the boss of its lair. Its Fire Breath
 * (`dragon_breath`) burns a cone 3 hexes long whatever the armour (a breath
 * ignores resistance; only a fire ward cuts it), then recharges for 3 turns,
 * in which it bites and claws (`dragon_strikes`) through most of a hero's
 * armour; with 10 action points it breathes and strikes in one turn. Warded
 * against fire by 10, so Flame Arrow scarcely touches it.
 */
export const YOUNG_DRAGON_STATS: CombatantStats = {
  name: 'Young Dragon',
  maxHp: 125,
  ac: 58,
  resistance: 4,
  toHit: 100,
  critChance: 5,
  armorPierce: 14,
  damage: { count: 1, sides: 8, bonus: 3 },
  weapon: 'Claws',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 10,
  wards: { fire: 10 },
  abilities: ['dragon_breath', 'dragon_strikes'],
}

/**
 * A blight lich, native to level 17: the caster boss of ring 18 and the
 * blight's own (Dawn's bane applies). It poisons a knot of heroes with Death
 * Cloud, throws a Lightning Bolt down a line, drains the life of one 5 hexes
 * off (no armour turns it) to heal itself by half, and wraps itself in Dark
 * Shield; mana for several castings. It knits back 3 a turn unless Seared or
 * Corroded. Between spells its touch withers through most of a hero's armour.
 */
export const BLIGHT_LICH_STATS: CombatantStats = {
  name: 'Blight Lich',
  maxHp: 110,
  ac: 62,
  resistance: 3,
  toHit: 100,
  critChance: 5,
  armorPierce: 14,
  damage: { count: 1, sides: 8, bonus: 4 },
  weapon: 'Withering Touch',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 8,
  regeneration: 3,
  magic: { maxMana: 30, skill: 100, spells: ['death_cloud', 'lightning_bolt', 'drain_life', 'dark_shield'] },
  blightborn: true,
}

/**
 * An elder wyrm, native to level 18: the top threat of the far land. Its
 * Fire Breath (`wyrm_breath`) burns a cone 4 hexes long whatever the armour
 * (only a fire ward cuts it), then recharges for 3 turns, in which it bites
 * and claws (`wyrm_strikes`) through most of a hero's armour; with 10 action
 * points it breathes and strikes in one turn. Warded against fire by 15, so
 * Ember runes and Flame Arrow scarcely touch it; it knits back 2 a turn
 * unless Seared or Corroded. It hits as a Young Dragon raised to 18 does,
 * pierces all of the expected kit's resistance from 17 (21), and has a
 * boss's hit points: the plan's log has the trials.
 */
export const ELDER_WYRM_STATS: CombatantStats = {
  name: 'Elder Wyrm',
  maxHp: 185,
  ac: 76,
  resistance: 5,
  toHit: 115,
  critChance: 5,
  armorPierce: 21,
  damage: { count: 1, sides: 10, bonus: 4 },
  weapon: 'Claws',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 10,
  regeneration: 2,
  wards: { fire: 15 },
  abilities: ['wyrm_breath', 'wyrm_strikes'],
}

/**
 * The Blight Horror the Source raises at the top threat, native to level 20
 * (the near-home Source keeps `BLIGHT_HORROR_STATS`). It breathes the blight
 * on every foe within 2 hexes (`blight_breath`: whatever the armour, only a
 * blight ward cuts it, and Corroded), sparing the cultists who guard it,
 * then recharges for 3 turns, in which it claws (`horror_claws`) through all
 * of the expected kit's resistance (21); with 10 action points it breathes
 * and claws in one turn. It knits back 2 a turn unless Seared or Corroded.
 * Blightborn, so Dawn's bane takes it. It hits as the Elder Wyrm and the
 * Young Dragon raised to 20 do (125): the plan's log has the trial. Its armour
 * class (70) is tuned to the campaign's kit, stage 16: at 80 its 171 hit points
 * kept the party's blows off the cultists.
 */
export const SOURCE_HORROR_STATS: CombatantStats = {
  name: 'Blight Horror',
  maxHp: 171,
  ac: 70,
  resistance: 3,
  toHit: 125,
  critChance: 5,
  armorPierce: 21,
  damage: { count: 1, sides: 10, bonus: 4 },
  weapon: 'Claws',
  attackApCost: 4,
  attackRange: 1,
  actionPoints: 10,
  regeneration: 2,
  abilities: ['blight_breath', 'horror_claws'],
  blightborn: true,
}

/** What each level above the first adds to a monster: this share of its level 1 hit points... */
export const FOE_HP_PER_LEVEL = 1.15
/** ...this many points to its chance to hit and to its armour class... */
export const FOE_TO_HIT_PER_LEVEL = 5
export const FOE_AC_PER_LEVEL = 5
/** ...and 1 to its damage every this many levels... */
export const FOE_DAMAGE_LEVEL_STEP = 2
/** ...and to a caster this much mana, besides `FOE_TO_HIT_PER_LEVEL` to its spells' chance. */
export const FOE_MANA_PER_LEVEL = 3

/**
 * A monster's stat block at `level`, from its level 1 block. A monster grows
 * about as fast as a hero who puts every skill point into one weapon, until
 * the hero's points come dearer from 80% (skills.ts), and faster than one
 * who does not, and its armour grows where a hero's does not
 * (character.ts, progression.ts): the lands further out are meant to be
 * harder for the party that has earned its way there, not merely to keep
 * pace with it. Its resistance and regeneration are its kind's at any
 * level: how heavily a monster is armoured is what sets the weapons to fight
 * it with, and a regeneration that grew with its hit points outpaced what a
 * party deals in a round. A kind with a `native` level above 1 has its block
 * written for that level: it is that block at `native` (a lower level is
 * taken as `native`), and grows from there by the same steps. A kind with
 * abilities gains the damage step on them too (`abilityDamageBonus`).
 */
export function foeAtLevel(base: CombatantStats, level: number, native = 1): CombatantStats {
  const at = Math.max(level, native)
  const above = at - native
  return {
    ...base,
    maxHp: Math.round((base.maxHp * (1 + FOE_HP_PER_LEVEL * (at - 1))) / (1 + FOE_HP_PER_LEVEL * (native - 1))),
    ac: base.ac + FOE_AC_PER_LEVEL * above,
    toHit: base.toHit + FOE_TO_HIT_PER_LEVEL * above,
    damage: { ...base.damage, bonus: base.damage.bonus + Math.floor(above / FOE_DAMAGE_LEVEL_STEP) },
    ...(base.magic
      ? {
          magic: {
            ...base.magic,
            maxMana: base.magic.maxMana + FOE_MANA_PER_LEVEL * above,
            skill: base.magic.skill + FOE_TO_HIT_PER_LEVEL * above,
          },
        }
      : {}),
    ...(base.abilities ? { abilityDamageBonus: (base.abilityDamageBonus ?? 0) + Math.floor(above / FOE_DAMAGE_LEVEL_STEP) } : {}),
  }
}

/** The measured growth of the ready-made fighter (campaign reference §3) at the levels it was measured: [level, hero hit, hit points, mean damage a turn]. */
const FIGHTER_GROWTH: ReadonlyArray<readonly [number, number, number, number]> = [
  [1, 60, 32, 10.5],
  [5, 82, 58, 10.5],
  [10, 104, 83, 12.5],
  [15, 114, 108, 12.5],
  [20, 124, 133, 13.5],
]

/**
 * The same fighter in the expected kit a campaign has reached by each level:
 * [level, hero hit, hit points, mean damage a turn] of the ready-made fighter raised to each level and dressed by
 * `expectedGear(fighter, level, 0)` (`scripts/campaign/gear.ts`, from `expectedKit` in `record.ts`), read from
 * `deriveCombatStats`: its chance to hit, its hit points, and its attacks a turn times the mean of its damage roll
 * and on-hit damage. Rows at both ends of each of `expectedKit`'s tiers (1-4, 5-8, 9-12, 13-16, 17-20), so the
 * interpolation never crosses a change of tier, and at every level from 8, as the damage line (`levelDamage`,
 * character.ts) steps at odd levels inside a tier. Measured 2026-12-04 by `kittedFighterRow`, for the damage line
 * (long-campaign stage 16), which added 1 to 6 to the damage column from level 9; a test in `scripts/simulate.test.ts`
 * recomputes the rows and must match.
 */
export const KITTED_FIGHTER_GROWTH: ReadonlyArray<readonly [number, number, number, number]> = [
  [1, 65, 35, 11.5],
  [4, 81, 53, 11.5],
  [5, 83, 59, 15.5],
  [8, 89, 77, 15.5],
  [9, 96, 83, 19.5],
  [10, 98, 89, 19.5],
  [11, 100, 95, 20.5],
  [12, 102, 101, 20.5],
  [13, 104, 107, 24.5],
  [14, 105, 113, 24.5],
  [15, 105, 119, 25.5],
  [16, 105, 125, 25.5],
  [17, 115, 131, 33.5],
  [18, 115, 137, 33.5],
  [19, 115, 143, 34.5],
  [20, 115, 149, 34.5],
]

/** The fighter's `column` of `table` at `level`: linear between the levels measured, held at the first and the last outside them. */
function fighterGrowth(table: typeof FIGHTER_GROWTH, level: number, column: 1 | 2 | 3): number {
  const last = table[table.length - 1]
  if (level <= table[0][0]) return table[0][column]
  if (level >= last[0]) return last[column]
  const next = table.findIndex((row) => row[0] >= level)
  const from = table[next - 1]
  const to = table[next]
  return from[column] + ((to[column] - from[column]) * (level - from[0])) / (to[0] - from[0])
}

/** The ranges a foe of a level should sit in, as [low, high]; see `foeYardstick`. */
export interface FoeYardstick {
  ac: readonly [number, number]
  toHit: readonly [number, number]
  maxHp: readonly [number, number]
  /** Mean damage a turn: attacks a turn (floor(actionPoints / attackApCost), at least 1) times the mean of its damage roll. */
  meanDamage: readonly [number, number]
}

/**
 * What a foe of `level` should look like against the ready-made fighter's
 * growth: armour class 35 to 55 below the hero's chance to hit, a chance to
 * hit of 80 to 100, hit points 3 to 6 of the fighter's blows, and a turn's
 * damage a sixth to a tenth of the fighter's hit points. A yardstick for
 * a new kind, not a rule: a kind outside it should say why. `kit` picks the
 * fighter: `'expected'`, in the expected kit (`KITTED_FIGHTER_GROWTH`), which
 * every kind is held to at its native level (long-campaign stage 12, S12-R1);
 * `'bare'`, in its starting gear (`FIGHTER_GROWTH`), kept as the reference for
 * the bare fighter's table and its tests.
 */
export function foeYardstick(level: number, kit: 'bare' | 'expected' = 'bare'): FoeYardstick {
  const table = kit === 'expected' ? KITTED_FIGHTER_GROWTH : FIGHTER_GROWTH
  const hit = fighterGrowth(table, level, 1)
  const hp = fighterGrowth(table, level, 2)
  const damage = fighterGrowth(table, level, 3)
  return {
    ac: [hit - 55, hit - 35],
    toHit: [80, 100],
    maxHp: [3 * damage, 6 * damage],
    meanDamage: [hp / 10, hp / 6],
  }
}
