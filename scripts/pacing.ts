// The pacing line a single-battle run prints (report only): how quickly the party's first fight is felt, read
// from the events a battle already logs. It moves no play and adds no event.
import type { BattleEvent, UnitId } from '../src/engine/battleEngine.ts'

/** What one battle's events say of its pace. */
export interface BattlePacing {
  /** The round the battle ended in (`battle_end`). */
  rounds: number
  /** Rounds, from 1 to `rounds`, in which the player side took no hit points off any foe. */
  quietRounds: number
  /** The round of the first foe's `unit_down`; null if none fell. */
  firstFoeDown: number | null
  /** For each hero, in party order, the round of its first landed hit; null if it never landed one. */
  firstHit: Array<{ name: string; round: number | null }>
}

/**
 * One battle's pacing. Damage dealt by the player side is a weapon attack's `damage` and on-hit `bonus`, a cast's or
 * an area ability's outcome `damage` on a foe, and a status's tick on a foe. A landed hit by a hero is an attack
 * (a free attack too) that hit and dealt damage, or a cast or ability that hit a foe and dealt damage.
 */
export function battlePacing(events: readonly BattleEvent[]): BattlePacing {
  const side = new Map<UnitId, 'player' | 'enemy'>()
  const heroes: string[] = []
  const names = new Map<UnitId, string>()
  const dealt = new Set<number>()
  const first = new Map<string, number>()
  let rounds = 0
  let firstFoeDown: number | null = null
  const landed = (hero: UnitId, round: number) => {
    const name = names.get(hero)
    if (name !== undefined && side.get(hero) === 'player' && !first.has(name)) first.set(name, round)
  }
  const struck = (by: UnitId, outcomes: ReadonlyArray<{ unit: UnitId; hit: boolean; damage: number }>, round: number) => {
    if (side.get(by) !== 'player') return
    for (const outcome of outcomes) {
      if (side.get(outcome.unit) !== 'enemy' || outcome.damage <= 0) continue
      dealt.add(round)
      if (outcome.hit) landed(by, round)
    }
  }
  for (const event of events) {
    if (event.type === 'battle_start') {
      for (const unit of event.units) {
        side.set(unit.id, unit.side)
        names.set(unit.id, unit.name)
        if (unit.side === 'player') heroes.push(unit.name)
      }
    } else if (event.type === 'attack') {
      if (side.get(event.attacker) === 'player' && side.get(event.defender) === 'enemy') {
        const through = event.damage + event.bonus.reduce((sum, bonus) => sum + bonus.damage, 0)
        if (through > 0) dealt.add(event.round)
        if (event.hit && through > 0) landed(event.attacker, event.round)
      }
    } else if (event.type === 'cast') struck(event.caster, event.outcomes, event.round)
    else if (event.type === 'ability') struck(event.unit, event.outcomes, event.round)
    else if (event.type === 'status_tick') {
      if (side.get(event.unit) === 'enemy' && event.damage > 0) dealt.add(event.round)
    } else if (event.type === 'unit_down') {
      if (firstFoeDown === null && side.get(event.unit) === 'enemy') firstFoeDown = event.round
    } else if (event.type === 'battle_end') rounds = event.round
  }
  let quietRounds = 0
  for (let round = 1; round <= rounds; round++) if (!dealt.has(round)) quietRounds++
  return { rounds, quietRounds, firstFoeDown, firstHit: heroes.map((name) => ({ name, round: first.get(name) ?? null })) }
}

const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** The pacing line over a run's battles, or null when none was fought. */
export function pacingLine(battles: readonly BattlePacing[]): string | null {
  if (battles.length === 0) return null
  const rounds = battles.reduce((sum, b) => sum + b.rounds, 0)
  const quiet = battles.reduce((sum, b) => sum + b.quietRounds, 0)
  const down = battles.flatMap((b) => (b.firstFoeDown === null ? [] : [b.firstFoeDown]))
  const names: string[] = []
  for (const b of battles) for (const { name } of b.firstHit) if (!names.includes(name)) names.push(name)
  const heroes = names.map((name) => {
    const hits = battles.flatMap((b) => b.firstHit.filter((h) => h.name === name && h.round !== null).map((h) => h.round as number))
    const fought = battles.filter((b) => b.firstHit.some((h) => h.name === name)).length
    const never = fought - hits.length
    const figure = hits.length > 0 ? mean(hits).toFixed(2) : '—'
    return `${name} ${figure}${never > 0 ? ` (never in ${never} of ${fought})` : ''}`
  })
  const pct = rounds > 0 ? ((quiet / rounds) * 100).toFixed(1) : '0.0'
  const downFigure = down.length > 0 ? mean(down).toFixed(2) : '—'
  return `Pacing: rounds ${(rounds / battles.length).toFixed(2)}; rounds with no damage dealt ${pct}%; first foe down in round ${downFigure}; first landed hit by hero: ${heroes.join(', ')}`
}
