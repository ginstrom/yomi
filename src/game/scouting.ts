import { ABILITIES } from '../combat/abilities.ts'
import type { CombatantStats, DamageRoll, Element } from '../combat/combat.ts'
import { SPELLS, isHealing, spellRange } from '../combat/spells.ts'
import { isMelee } from '../engine/battleEngine.ts'
import { ENCOUNTERS } from './encounters.ts'
import type { Expedition } from './expedition.ts'
import { partyFighters } from './party.ts'
import { withArticle } from './territory.ts'
import { monstersHere, theName, type MonsterLocation, type WorldState } from './worldMap.ts'

/**
 * What Scout tells of a lair. Scouting is knowledge, as vision is: it reads
 * the stat blocks of the battle the party would fight and draws no random
 * number, and the world keeps only which lairs were scouted
 * (`WorldState.scouted`), which no rule and not the simulator read.
 */

/**
 * One kind of foe of a lair. `style`: `caster` when it has a damaging hostile
 * spell that reaches at least as far as its weapon, else `ranged` for a
 * weapon that is not melee (`isMelee`: a spear's reach is melee), else
 * `melee`. `range` is the reach of what makes its style: the spell's, or
 * the weapon's.
 */
export interface ScoutFoe { name: string; count: number; hp: number; ac: number; resistance: number; style: 'melee' | 'ranged' | 'caster'; range: number }
export interface ScoutReport { foes: ScoutFoe[]; warning: string }

const SCOUT_HINT = 'Scout: spend a day watching the lair. You learn who holds it and what to prepare for, and may then walk away.'
const SCOUTED_HINT = 'Already scouted. Scouting again passes a day and learns nothing new.'

/** A foe of the battle: its stat block, whose `name` is its slot's. */
type Foe = CombatantStats

/** Builds ENCOUNTERS[location.encounter](partyFighters(party), location.threat) and reads its enemy stat blocks; foes grouped by name in slot order; draws no random number. */
export function scoutReport(_world: WorldState, party: Expedition, location: MonsterLocation): ScoutReport {
  const { setup } = ENCOUNTERS[location.encounter](partyFighters(party.members), location.threat)
  const enemies = setup.units.filter((u) => u.side === 'enemy').map((u) => u.stats)
  const foes: ScoutFoe[] = []
  for (const stats of enemies) {
    const same = foes.find((f) => f.name === stats.name)
    if (same) same.count++
    else foes.push({ name: stats.name, count: 1, hp: stats.maxHp, ac: stats.ac, resistance: stats.resistance ?? 0, ...styleOf(stats) })
  }
  return { foes, warning: warningFor(enemies) }
}

/** The footer message: "You scout the Goblin Raiders: a Goblin and a Kobold. <warning>"; with `again`, "You scout the Goblin Raiders again. Nothing has changed since you last scouted them." */
export function describeScout(report: ScoutReport, locationName: string, again: boolean): string {
  const lair = theName(locationName)
  if (again) return `You scout ${lair} again. Nothing has changed since you last scouted them.`
  const roster = report.foes.map((f) => (f.count === 1 ? withArticle(f.name) : `${f.count} ${plural(f.name)}`))
  return `You scout ${lair}: ${joinAnd(roster)}. ${report.warning}`
}

/** One hover line a foe: "Kobold: 7 hp, armour class 20, melee" (count > 1: "Goblin ×2: …"); a resistance above 0 and a ranged or caster's reach are added. */
export function scoutLines(report: ScoutReport): string[] {
  return report.foes.map((f) => {
    const name = f.count === 1 ? f.name : `${f.name} ×${f.count}`
    const resistance = f.resistance > 0 ? `, resistance ${f.resistance}` : ''
    const style = f.style === 'melee' ? 'melee' : `${f.style} (${f.range} hexes)`
    return `${name}: ${f.hp} hp, armour class ${f.ac}${resistance}, ${style}`
  })
}

/** Wait's hover. Wait rests the party as a camp day does (`rest`), though camping is refused before a lair. */
export const WAIT_HINT = 'Wait: spend a day in sight of the lair, resting as in camp (some hp, all mana), and you may then walk away. You learn nothing.'

/** "You wait a day before the Goblin Raiders, resting: 12 hp healed, mana restored."; an unhurt party (nothing healed) hears "resting: mana restored." */
export function describeWait(locationName: string, healed: number): string {
  return `You wait a day before ${theName(locationName)}, resting: ${healed > 0 ? `${healed} hp healed, ` : ''}mana restored.`
}

/** Scout's hover: the first text, or the "Already scouted" one when `world.scouted` holds the lair. */
export function scoutHint(world: WorldState, location: MonsterLocation): string {
  return world.scouted.includes(location.id) ? SCOUTED_HINT : SCOUT_HINT
}

/** Scout's time-free apply: marks the lair the party stands among scouted, once. Knowledge only: no rule reads `scouted`. */
export function markScouted(world: WorldState, party: Expedition): void {
  const lair = monstersHere(world, party)
  if (lair && !world.scouted.includes(lair.id)) world.scouted.push(lair.id)
}

/**
 * A foe name's plural, its last word's (the head noun's): "Grey Wolves",
 * "Bandit Crossbowmen", "Liches", "Goblin Shamans" (a shaman is no man). English enough for the
 * catalog's names, which have no plural of their own.
 */
export function plural(name: string): string {
  const words = name.split(' ')
  const head = words.pop()!
  const many = /[^a]man$/.test(head) ? head.replace(/man$/, 'men')
    : /lf$/.test(head) ? head.replace(/lf$/, 'lves')
    : /(s|x|ch|sh)$/.test(head) ? `${head}es`
    : /[^aeiou]y$/.test(head) ? head.replace(/y$/, 'ies')
    : `${head}s`
  return [...words, many].join(' ')
}

function joinAnd(parts: readonly string[]): string {
  return parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

/** The farthest reach of the foe's damaging hostile spells, 0 when it has none. */
function spellReach(foe: Foe): number {
  const damaging = (foe.magic?.spells ?? []).filter((id) => SPELLS[id].hostile && SPELLS[id].damage !== undefined)
  return Math.max(0, ...damaging.map((id) => spellRange(foe, id)))
}

function styleOf(foe: Foe): Pick<ScoutFoe, 'style' | 'range'> {
  const spells = spellReach(foe)
  if (spells > 0 && spells >= foe.attackRange) return { style: 'caster', range: spells }
  return { style: isMelee(foe) ? 'melee' : 'ranged', range: foe.attackRange }
}

/** The name of the foe's first ability or spell that strikes an area (a hostile one: not Taunt's), or null. */
function areaAttack(foe: Foe): string | null {
  const ability = (foe.abilities ?? []).find((id) => ABILITIES[id].area && !ABILITIES[id].area.auto)
  if (ability) return ABILITIES[ability].name
  const spell = (foe.magic?.spells ?? []).find((id) => SPELLS[id].target === 'area' && SPELLS[id].hostile)
  return spell ? SPELLS[spell].name : null
}

/** The foe's strongest ward, or null when it has none. */
function strongestWard(foe: Foe): { element: Element; ward: number } | null {
  const wards = Object.entries(foe.wards ?? {}) as Array<[Element, number]>
  const [best] = wards.filter(([, ward]) => ward > 0).sort((a, b) => b[1] - a[1])
  return best ? { element: best[0], ward: best[1] } : null
}

/** A ward this strong stops any hit of its element: the catalog's way of writing immune (the Salamander's fire, the Stone Golem's poison). */
const IMMUNE_WARD = 99

const maxRoll = (roll: DamageRoll): number => roll.count * roll.sides + roll.bonus

/** The most one blow of the foe can deal: its weapon, or a strike of its abilities (their own dice, or the weapon's with a bonus). */
function hardestBlow(foe: Foe): number {
  const strikes = (foe.abilities ?? []).flatMap((id) => ABILITIES[id].strikes ?? [])
  const blows = strikes.map((s) => (s.damage ? maxRoll(s.damage) + (foe.abilityDamageBonus ?? 0) : maxRoll(foe.damage) + (s.damageBonus ?? 0)))
  return Math.max(maxRoll(foe.damage), ...blows)
}

/** The first foe, in slot order, with the highest `score`. */
function most(foes: readonly Foe[], score: (foe: Foe) => number): Foe {
  return foes.reduce((best, foe) => (score(foe) > score(best) ? foe : best))
}

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1)

/** The one threat worth preparing for: the first of the rules, in order, that some foe matches (stat-block fields only). */
function warningFor(foes: readonly Foe[]): string {
  const healer = foes.find((f) => (f.magic?.spells ?? []).some(isHealing))
  if (healer) return `The ${healer.name} heals its side: strike it first.`
  for (const foe of foes) {
    const attack = areaAttack(foe)
    if (attack) return `The ${foe.name}'s ${attack} hits everyone near its mark: don't stand bunched up.`
  }
  for (const foe of foes) {
    const ward = strongestWard(foe)
    if (!ward) continue
    if (ward.ward >= IMMUNE_WARD) return `${capital(ward.element)} cannot hurt the ${foe.name}: bring other damage.`
    return `${capital(ward.element)} does little to the ${foe.name} (ward ${ward.ward}): bring other damage.`
  }
  const regenerates = foes.find((f) => (f.regeneration ?? 0) > 0)
  if (regenerates) return `The ${regenerates.name} regenerates: finish it in one turn, or sear it with fire.`
  for (const foe of foes) {
    const { style, range } = styleOf(foe)
    if (style !== 'melee') return `The ${foe.name} ${style === 'caster' ? 'casts' : 'shoots'} from ${range} hexes: close in on it.`
  }
  const guarded = most(foes, (f) => f.ac)
  if (guarded.ac >= 20) {
    return `The ${guarded.name} is hard to hit (armour class ${guarded.ac}): each ally beside it gives +10, and a blow from its side or rear adds more.`
  }
  const armoured = most(foes, (f) => f.resistance ?? 0)
  if ((armoured.resistance ?? 0) >= 3) return `The ${armoured.name}'s armour stops ${armoured.resistance} of every weapon hit: spells and heavy weapons get through.`
  const hitter = most(foes, hardestBlow)
  return `The ${hitter.name} hits hardest (up to ${hardestBlow(hitter)} a blow): keep your sturdiest hero in front.`
}
