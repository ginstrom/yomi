import { describe, expect, it } from 'vitest'
import type { BattleEvent } from '../src/engine/battleEngine.ts'
import { battlePacing, pacingLine } from './pacing.ts'

const e = (event: Record<string, unknown>) => ({ seq: 0, ...event }) as unknown as BattleEvent
const start = e({
  type: 'battle_start',
  round: 1,
  units: [
    { id: 'a', side: 'player', name: 'Aldric' },
    { id: 'b', side: 'player', name: 'Brenna' },
    { id: 'g', side: 'enemy', name: 'Goblin' },
    { id: 'h', side: 'enemy', name: 'Goblin 2' },
  ],
})
const attack = (round: number, attacker: string, defender: string, hit: boolean, damage: number) =>
  e({ type: 'attack', round, attacker, defender, hit, damage, bonus: [] })

describe('battlePacing', () => {
  const events = [
    start,
    attack(1, 'g', 'a', true, 5), // a foe's blow is not the party's damage
    attack(1, 'a', 'g', false, 0),
    attack(2, 'a', 'g', true, 4),
    e({ type: 'cast', round: 3, caster: 'b', outcomes: [{ unit: 'h', hit: true, damage: 3 }] }),
    e({ type: 'unit_down', round: 3, unit: 'g' }),
    e({ type: 'battle_end', round: 4, winner: 'player' }),
  ]

  it('reads rounds, quiet rounds, the first foe down and each hero first landed hit', () => {
    expect(battlePacing(events)).toEqual({
      rounds: 4,
      quietRounds: 2,
      firstFoeDown: 3,
      firstHit: [
        { name: 'Aldric', round: 2 },
        { name: 'Brenna', round: 3 },
      ],
    })
  })

  it('counts a status tick or on-hit bonus as damage dealt, and a hit through no damage as no hit', () => {
    const p = battlePacing([
      start,
      e({ type: 'attack', round: 1, attacker: 'a', defender: 'g', hit: true, damage: 0, bonus: [{ damage: 2 }] }),
      e({ type: 'status_tick', round: 2, unit: 'g', damage: 1 }),
      e({ type: 'battle_end', round: 2, winner: 'player' }),
    ])
    expect(p.quietRounds).toBe(0)
    expect(p.firstHit[0]).toEqual({ name: 'Aldric', round: 1 })
    expect(p.firstFoeDown).toBeNull()
  })
})

describe('battlePacing, what does not count', () => {
  it('a missed cast or ability is no landed hit even with damage above 0', () => {
    const p = battlePacing([
      start,
      e({ type: 'cast', round: 1, caster: 'b', outcomes: [{ unit: 'g', hit: false, damage: 3 }] }),
      e({ type: 'ability', round: 1, unit: 'a', outcomes: [{ unit: 'g', hit: false, damage: 2 }] }),
      e({ type: 'battle_end', round: 1, winner: 'player' }),
    ])
    expect(p.firstHit).toEqual([
      { name: 'Aldric', round: null },
      { name: 'Brenna', round: null },
    ])
  })

  it('a heal cast on an ally is neither damage dealt nor a landed hit', () => {
    const p = battlePacing([
      start,
      e({ type: 'cast', round: 1, caster: 'b', outcomes: [{ unit: 'a', hit: true, damage: 0, healed: 4 }] }),
      e({ type: 'battle_end', round: 1, winner: 'player' }),
    ])
    expect(p.quietRounds).toBe(1)
    expect(p.firstHit[1]).toEqual({ name: 'Brenna', round: null })
  })
})

describe('pacingLine', () => {
  it('formats the means and names the battles a hero never landed in', () => {
    const one = battlePacing([
      start,
      attack(1, 'a', 'g', true, 4),
      e({ type: 'unit_down', round: 2, unit: 'g' }),
      e({ type: 'battle_end', round: 2, winner: 'player' }),
    ])
    const two = battlePacing([
      start,
      attack(3, 'a', 'g', true, 4),
      attack(1, 'b', 'g', true, 4),
      e({ type: 'unit_down', round: 3, unit: 'g' }),
      e({ type: 'battle_end', round: 4, winner: 'player' }),
    ])
    expect(pacingLine([one, two])).toBe(
      'Pacing: rounds 3.00; rounds with no damage dealt 50.0%; first foe down in round 2.50; first landed hit by hero: Aldric 2.00, Brenna 1.00 (never in 1 of 2)',
    )
  })

  it('prints nothing for no battles', () => {
    expect(pacingLine([])).toBeNull()
  })
})
