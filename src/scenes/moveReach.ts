import type { CombatantStats } from '../combat/combat.ts'
import { ALL_SPELL_IDS, SPELLS, spellApCost, spellRange, type SpellId } from '../combat/spells.ts'
import type { UnitSnapshot } from '../engine/battleEngine.ts'
import { hexDistance, type Hex } from '../grid/hex.ts'
import type { SkillMenuRow } from './skillMenu.ts'

/** One way to strike from a destination: its cost, whether it can be made there this turn, and the foes it reaches. */
export interface StrikeReach {
  name: string
  cost: number
  castable: boolean
  foes: string[]
}

/** What a unit could strike from a move destination, with the AP it would have left. */
export interface Reach {
  apLeft: number
  weapon: StrikeReach
  spells: Array<StrikeReach & { spell: SpellId }>
}

/** The Skills-row reasons that a move could cure: no foe near enough now, or too few AP now. */
function movable(row: SkillMenuRow | undefined): boolean {
  if (!row || row.kind !== 'spell') return false
  return row.enabled || row.why === 'No foe in range' || /^Needs \d+ AP$/.test(row.why ?? '')
}

/**
 * What `self` could strike from `to` with `apAfter` AP left. Weapon: its attack cost and range.
 * Spells: each foe-targeted spell it knows and has the mana for, whose Skills row is enabled or
 * greyed only for "No foe in range" or "Needs N AP" (recharging and once-a-battle spells are
 * left out). Foes are the standing foes within reach of `to`, in roster order; castable spells
 * come first.
 */
export function reachFrom(
  units: readonly UnitSnapshot[],
  self: UnitSnapshot,
  to: Hex,
  apAfter: number,
  rows: readonly SkillMenuRow[],
): Reach {
  const foesWithin = (range: number) =>
    units.filter((u) => u.side !== self.side && u.hp > 0 && hexDistance(to, u.position) <= range).map((u) => u.name)
  const strike = (name: string, cost: number, range: number): StrikeReach => {
    const foes = foesWithin(range)
    return { name, cost, castable: apAfter >= cost && foes.length > 0, foes }
  }
  const known = self.magic?.spells ?? []
  const spells = ALL_SPELL_IDS.filter((id) => known.includes(id) && SPELLS[id].target === 'foe')
    .filter((id) => self.mana >= SPELLS[id].manaCost)
    .filter((id) => movable(rows.find((r) => r.kind === 'spell' && r.id === id)))
    .map((id) => ({ spell: id, ...strike(SPELLS[id].name, spellApCost(self, id), spellRange(self, id)) }))
  return {
    apLeft: apAfter,
    weapon: strike(self.weapon ?? 'Weapon', self.attackApCost, self.attackRange),
    spells: [...spells.filter((s) => s.castable), ...spells.filter((s) => !s.castable)],
  }
}

function describe(strike: StrikeReach, apLeft: number): string {
  const head = `${strike.name} (${strike.cost} AP)`
  if (apLeft < strike.cost) return `${head}: too few AP.`
  if (strike.foes.length === 0) return `${head}: no foe in reach.`
  const shown = strike.foes.slice(0, 3).join(', ')
  const more = strike.foes.length > 3 ? ` +${strike.foes.length - 3} more` : ''
  return `${head} reaches ${shown}${more}.`
}

/** "From here: 4 AP left. Magic Arrow (4 AP) reaches Goblin, Kobold. Wand (5 AP): too few AP." At most three spells, then the weapon. */
export function reachLine(reach: Reach): string {
  const parts = [...reach.spells.slice(0, 3), reach.weapon].map((s) => describe(s, reach.apLeft))
  return `From here: ${reach.apLeft} AP left. ${parts.join(' ')}`
}

/** The legal destinations (`moves`, each with its previewed apCost) from which `spell` is castable. */
export function castableFrom(
  units: readonly UnitSnapshot[],
  self: UnitSnapshot,
  moves: readonly { to: Hex; apCost: number }[],
  rows: readonly SkillMenuRow[],
  spell: SpellId,
): Hex[] {
  return moves
    .filter(({ to, apCost }) => reachFrom(units, self, to, self.ap - apCost, rows).spells.some((s) => s.spell === spell && s.castable))
    .map(({ to }) => to)
}

/** Whether the unit knows a foe-targeted spell. */
export function knowsFoeSpell(self: Pick<CombatantStats, 'magic'>): boolean {
  return (self.magic?.spells ?? []).some((id) => SPELLS[id].target === 'foe')
}

/** The battle legend while a unit's moves show; the hover sentence is added for a unit with a foe spell. */
export function moveLegend(spells: boolean): string {
  const base = 'Tab/Shift+Tab cycles heroes. Blue: move (faint: too few AP to attack). Orange: free attack. Click a foe to attack.'
  return spells ? `${base} Hover a hex for spell reach.` : base
}

export const OUTLINED_REASON = 'No foe in range: outlined hexes reach one'
