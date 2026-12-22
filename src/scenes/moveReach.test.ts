import { describe, expect, it } from 'vitest'
import { GOBLIN_STATS, KOBOLD_STATS, type CombatantStats } from '../combat/combat.ts'
import { BattleEngine, type UnitSetup } from '../engine/battleEngine.ts'
import { hex, hexDistance } from '../grid/hex.ts'
import { OUTLINED_REASON, castableFrom, knowsFoeSpell, moveLegend, reachFrom, reachLine } from './moveReach.ts'
import { skillMenuRows } from './skillMenu.ts'

const DELWYN: CombatantStats = {
  name: 'Delwyn',
  maxHp: 14,
  ac: 12,
  toHit: 60,
  critChance: 5,
  damage: { count: 1, sides: 4, bonus: 0 },
  weapon: 'Wand',
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
  magic: { maxMana: 12, skill: 60, spells: ['magic_arrow', 'heal'] },
}

function setup(delwyn: Partial<CombatantStats> = {}, extra: UnitSetup[] = []) {
  const units: UnitSetup[] = [
    { id: 'delwyn', side: 'player', stats: { ...DELWYN, ...delwyn }, position: hex(0, 6) },
    { id: 'goblin', side: 'enemy', stats: GOBLIN_STATS, position: hex(6, 4) },
    { id: 'kobold', side: 'enemy', stats: KOBOLD_STATS, position: hex(6, 5) },
    ...extra,
  ]
  const engine = new BattleEngine({ board: { cols: 10, rows: 9 }, units }, { seed: 1 })
  const state = engine.getState().units
  const self = state.find((u) => u.id === 'delwyn')!
  const rows = skillMenuRows(self, engine.legalActions('delwyn'), state)
  return { engine, state, self, rows }
}

describe('reachFrom and reachLine', () => {
  it("Delwyn's case: four hexes toward the Goblin leave 4 AP; Magic Arrow reaches both foes, the wand has too few AP", () => {
    const { state, self, rows } = setup()
    const reach = reachFrom(state, self, hex(4, 5), 4, rows)
    expect(reach.spells.map((s) => [s.spell, s.castable, s.foes])).toEqual([['magic_arrow', true, ['Goblin', 'Kobold']]])
    expect(reach.weapon.castable).toBe(false)
    expect(reachLine(reach)).toBe(
      'From here: 4 AP left. Magic Arrow (4 AP) reaches Goblin, Kobold. Wand (5 AP): too few AP.',
    )
  })

  it('names the weapon "Weapon" when it has none, and says when no foe is in reach with AP to spare', () => {
    const { state, self, rows } = setup({ weapon: undefined })
    const reach = reachFrom(state, self, hex(0, 6), 8, rows)
    expect(reach.weapon.name).toBe('Weapon')
    expect(reachLine(reach)).toBe('From here: 8 AP left. Magic Arrow (4 AP): no foe in reach. Weapon (5 AP): no foe in reach.')
  })

  it('lists castable spells first, whatever their order in the spell list', () => {
    // Magic Arrow (range 5) precedes Ice Lance (range 6) in the list; from here only the lance reaches a foe.
    const { state, self, rows } = setup({ magic: { maxMana: 12, skill: 60, spells: ['magic_arrow', 'ice_lance'] } })
    const to = [hex(0, 6), hex(0, 5), hex(0, 4), hex(1, 6), hex(0, 7)].find(
      (h) => hexDistance(h, hex(6, 4)) === 6 && hexDistance(h, hex(6, 5)) === 6,
    ) ?? hex(0, 4)
    const reach = reachFrom(state, self, to, 4, rows)
    expect(reach.spells.map((s) => [s.spell, s.castable])).toEqual([
      ['ice_lance', true],
      ['magic_arrow', false],
    ])
  })

  it('has a castable weapon when a foe is within its range and the AP covers it', () => {
    const { state, self, rows } = setup()
    const reach = reachFrom(state, self, hex(5, 4), 5, rows)
    expect(reach.weapon).toEqual({ name: 'Wand', cost: 5, castable: true, foes: ['Goblin'] })
    expect(reachLine(reach)).toContain('Wand (5 AP) reaches Goblin.')
  })

  it('keeps a spell greyed for "Needs N AP" in the list (real rows, the unit short of AP)', () => {
    const { state, self, rows } = setup({ actionPoints: 3 })
    expect(rows.find((r) => r.kind === 'spell' && r.id === 'magic_arrow')?.why).toBe('Needs 4 AP')
    const reach = reachFrom(state, self, hex(4, 5), 3, rows)
    expect(reach.spells.map((s) => [s.spell, s.castable])).toEqual([['magic_arrow', false]])
  })

  it('excludes a spell the unit lacks the mana for', () => {
    const { state, self, rows } = setup({ magic: { maxMana: 2, skill: 60, spells: ['magic_arrow'] } })
    // The row is enabled (as if it were a stale menu), so only reachFrom's own mana check excludes the spell.
    const enabled = rows.map((r) => ({ ...r, enabled: true, why: undefined }))
    expect(reachFrom(state, self, hex(4, 5), 4, enabled).spells).toEqual([])
  })

  it('excludes a spell whose row is greyed for another reason, and one with no row', () => {
    const { state, self, rows } = setup()
    const recharging = rows.map((r) => (r.kind === 'spell' && r.id === 'magic_arrow' ? { ...r, enabled: false, why: 'Recharging (ready in 2)' } : r))
    expect(reachFrom(state, self, hex(4, 5), 4, recharging).spells).toEqual([])
    const once = rows.map((r) => (r.kind === 'spell' && r.id === 'magic_arrow' ? { ...r, enabled: false, why: 'Once a battle' } : r))
    expect(reachFrom(state, self, hex(4, 5), 4, once).spells).toEqual([])
    expect(reachFrom(state, self, hex(4, 5), 4, []).spells).toEqual([])
  })

  it('keeps a spell greyed only for range or AP', () => {
    const { state, self, rows } = setup()
    expect(rows.find((r) => r.kind === 'spell' && r.id === 'magic_arrow')?.why).toBe('No foe in range')
    expect(reachFrom(state, self, hex(0, 6), 8, rows).spells).toHaveLength(1)
  })

  it('ignores allies, fallen foes and non-foe spells', () => {
    const { state, self, rows } = setup()
    const down = state.map((u) => (u.id === 'kobold' ? { ...u, hp: 0 } : u))
    const reach = reachFrom(down, self, hex(4, 5), 4, rows)
    expect(reach.spells[0].foes).toEqual(['Goblin'])
    expect(reach.spells.map((s) => s.spell)).not.toContain('heal')
  })

  it('cuts foe names past three to "+N more"', () => {
    const extra: UnitSetup[] = ['a', 'b', 'c'].map((id, i) => ({
      id,
      side: 'enemy',
      stats: { ...GOBLIN_STATS, name: `Imp ${id}` },
      position: hex(7, i + 2),
    }))
    const { state, self, rows } = setup({}, extra)
    const reach = reachFrom(state, self, hex(4, 4), 8, rows)
    expect(reach.spells[0].foes).toHaveLength(5)
    expect(reachLine(reach)).toContain('Magic Arrow (4 AP) reaches Goblin, Kobold, Imp a +2 more.')
    expect(rows.find((r) => r.kind === 'spell' && r.id === 'magic_arrow')?.enabled).toBe(false)
  })
})

describe('castableFrom', () => {
  it('lists only destinations with enough AP and a foe in reach', () => {
    const { state, self, rows } = setup()
    const moves = [
      { to: hex(0, 6), apCost: 2 }, // no foe in reach
      { to: hex(4, 5), apCost: 5 }, // in reach, 3 AP left: too few
      { to: hex(3, 5), apCost: 4 }, // in reach, 4 AP left
      { to: hex(5, 5), apCost: 3 }, // in reach, 5 AP left
    ]
    expect(castableFrom(state, self, moves, rows, 'magic_arrow')).toEqual([hex(3, 5), hex(5, 5)])
  })
})

describe('knowsFoeSpell, moveLegend', () => {
  it('is true for a mage with Magic Arrow, false for a fighter or a healer', () => {
    expect(knowsFoeSpell(DELWYN)).toBe(true)
    expect(knowsFoeSpell({})).toBe(false)
    expect(knowsFoeSpell({ magic: { maxMana: 5, skill: 50, spells: ['heal'] } })).toBe(false)
  })

  it('says the blue is about weapon attacks, and offers the hover for a caster', () => {
    expect(moveLegend(false)).toBe('Tab/Shift+Tab cycles heroes. Blue: move (faint: too few AP to attack). Orange: free attack. Click a foe to attack.')
    expect(moveLegend(true)).toBe(`${moveLegend(false)} Hover a hex for spell reach.`)
    expect(OUTLINED_REASON).toBe('No foe in range: outlined hexes reach one')
  })
})
