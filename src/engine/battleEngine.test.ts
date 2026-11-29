import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ABILITIES, type Ability, type AbilityId } from '../combat/abilities.ts'
import { GOBLIN_STATS, TROLL_STATS, type CombatantStats, type OnHit } from '../combat/combat.ts'
import { mulberry32 } from '../combat/rng.ts'
import { HELPLESS_BONUS, SPELL_IDS, type SpellId } from '../combat/spells.ts'
import { HEX_DIRECTIONS, areaOf, hex, hexAdd, hexDistance, hexKey, type Hex } from '../grid/hex.ts'
import {
  AMBUSH_BONUS,
  ARC_BONUS,
  BattleEngine,
  EQUIP_AP_COST,
  FLANK_BONUS_PER_ALLY,
  LOG_SCHEMA_VERSION,
  areaTouches,
  arcStruck,
  attackArc,
  effectiveStats,
  flankersOf,
  formatEvent,
  isMelee,
  type AbilityEvent,
  type Action,
  type AttackEvent,
  type BattleEvent,
  type BattleStartEvent,
  type CastEvent,
  type GearChange,
  type MoveEvent,
  type StatusEndEvent,
  type StatusTickEvent,
  type StatusLaidEvent,
  TAUNT_PENALTY,
  auraBonus,
  statsIn,
  type RestoreEvent,
  type UnitRecord,
  type UnitSetup,
} from './battleEngine.ts'
import { POLICIES } from './policies.ts'

function sequence(values: number[]): () => number {
  let i = 0
  return () => values[Math.min(i++, values.length - 1)]
}

const WARRIOR_STATS: CombatantStats = {
  name: 'Warrior',
  maxHp: 20,
  ac: 25,
  toHit: 75,
  critChance: 5,
  damage: { count: 1, sides: 8, bonus: 2 },
  attackApCost: 5,
  attackRange: 1,
  actionPoints: 8,
}

const BOARD = { cols: 6, rows: 3 }
const setup = (units: UnitSetup[]) => ({ board: BOARD, units })

// The warrior at (1,1) is flanked by goblin to the east and goblin2 to the
// north-east; the cleric stands behind it to the west.
const WARRIOR: UnitSetup = { id: 'warrior', side: 'player', stats: WARRIOR_STATS, position: hex(1, 1) }
const GOBLIN: UnitSetup = { id: 'goblin', side: 'enemy', stats: GOBLIN_STATS, position: hex(2, 1) }
const GOBLIN2: UnitSetup = { id: 'goblin2', side: 'enemy', stats: GOBLIN_STATS, position: hex(2, 0) }
const CLERIC: UnitSetup = { id: 'cleric', side: 'player', stats: WARRIOR_STATS, position: hex(0, 1) }
const DUEL = setup([WARRIOR, GOBLIN])

const NAMES = { warrior: 'Warrior', goblin: 'Goblin', goblin2: 'Goblin Archer', cleric: 'Cleric' }
const ATTACK_GOBLIN: Action = { type: 'attack', unit: 'warrior', target: 'goblin' }
const ATTACK_WARRIOR: Action = { type: 'attack', unit: 'goblin', target: 'warrior' }
const END_TURN: Action = { type: 'end_turn' }
/** A roll of 100: a fumble, so no damage. */
const FUMBLE = 0
/** A roll of 1 then max damage dice: a crit that fells a Goblin outright. */
const KILL = [0.99, 0.99]
/** A roll of 70: over the Warrior's 60% against a Goblin alone, but within its 70% with one flanker. */
const ROLL_7 = 0.3
/** A roll of 55: over a Goblin's 45% against the Warrior from the front, but within its 55% from behind. */
const ROLL_10 = 0.45

/** Facings, as indices into HEX_DIRECTIONS. */
const EAST = 0
const NORTH_WEST = 2
const WEST = 3
const SOUTH_WEST = 4
const SOUTH_EAST = 5

const unitOf = (engine: BattleEngine, id: string) => engine.getState().units.find((u) => u.id === id)!
const nonMoves = (engine: BattleEngine, unit?: string) => engine.legalActions(unit).filter((a) => a.type !== 'move')
const move = (unit: string, to: Hex): Action => ({ type: 'move', unit, to })

describe('BattleEngine', () => {
  it('starts on the player side with full AP and logs a self-describing battle_start event', () => {
    const engine = new BattleEngine(DUEL, { seed: 42, meta: { source: 'test' } })
    expect(engine.getState()).toMatchObject({ phase: 'player', round: 1, winner: null })
    expect(unitOf(engine, 'warrior')).toMatchObject({ hp: WARRIOR_STATS.maxHp, ap: WARRIOR_STATS.actionPoints })
    // The enemy waits with its free attacks ready.
    expect(unitOf(engine, 'goblin')).toMatchObject({ hp: GOBLIN_STATS.maxHp, ap: 0, reactionReady: true })

    expect(engine.getLog()).toHaveLength(1)
    const start = engine.getLog()[0] as BattleStartEvent
    expect(start).toMatchObject({
      type: 'battle_start',
      schemaVersion: LOG_SCHEMA_VERSION,
      seed: 42,
      meta: { source: 'test' },
      board: BOARD,
      units: [
        { ...WARRIOR_STATS, id: 'warrior', side: 'player', hp: WARRIOR_STATS.maxHp, position: hex(1, 1), ap: 8 },
        { ...GOBLIN_STATS, id: 'goblin', side: 'enemy', hp: GOBLIN_STATS.maxHp, position: hex(2, 1), ap: 0 },
      ],
    })
  })

  it('always records a seed unless the caller injects its own RNG', () => {
    const seeded = new BattleEngine(DUEL).getLog()[0] as BattleStartEvent
    expect(Number.isInteger(seeded.seed)).toBe(true)
    const injected = new BattleEngine(DUEL, { rng: Math.random }).getLog()[0] as BattleStartEvent
    expect(injected.seed).toBeNull()
  })

  it('rejects bad rosters: duplicate ids, a missing side, shared or off-board hexes, unknown facings', () => {
    expect(() => new BattleEngine(setup([WARRIOR, WARRIOR, GOBLIN]))).toThrow(/unique/)
    expect(() => new BattleEngine(setup([WARRIOR]))).toThrow(/No enemy units/)
    expect(() => new BattleEngine(setup([WARRIOR, { ...GOBLIN, position: WARRIOR.position }]))).toThrow(
      /different hexes/,
    )
    expect(() => new BattleEngine(setup([WARRIOR, { ...GOBLIN, position: hex(-5, 0) }]))).toThrow(/off the board/)
    for (const facing of [6, -1, 1.5]) {
      expect(() => new BattleEngine(setup([WARRIOR, { ...GOBLIN, facing }]))).toThrow(/unknown direction/)
    }
  })

  it('can start a unit wounded, capped at maxHp', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, hp: 7 }, { ...GOBLIN, hp: 999 }]))
    expect(unitOf(engine, 'warrior').hp).toBe(7)
    expect(unitOf(engine, 'goblin').hp).toBe(GOBLIN_STATS.maxHp)
  })

  it('offers each unit on the side an attack on each adjacent standing foe, then one end_turn', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, CLERIC, GOBLIN2]))
    expect(nonMoves(engine)).toEqual([ATTACK_GOBLIN, { type: 'attack', unit: 'warrior', target: 'goblin2' }, END_TURN])
    // The cleric touches no foe, so it may only move.
    expect(nonMoves(engine, 'cleric')).toEqual([END_TURN])
    expect(engine.legalActions('cleric').some((a) => a.type === 'move')).toBe(true)
  })

  it('rejects attacks on allies, unknown units, fallen foes and foes out of reach', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, CLERIC]))
    expect(() => engine.step({ type: 'attack', unit: 'warrior', target: 'cleric' })).toThrow(/cannot attack/)
    expect(() => engine.step({ type: 'attack', unit: 'warrior', target: 'nobody' })).toThrow(/cannot attack/)

    const withFallen = new BattleEngine(setup([WARRIOR, GOBLIN, { ...GOBLIN2, hp: 0 }]))
    expect(nonMoves(withFallen)).toEqual([ATTACK_GOBLIN, END_TURN])
    expect(() => withFallen.step({ type: 'attack', unit: 'warrior', target: 'goblin2' })).toThrow(/cannot attack/)

    const apart = new BattleEngine(setup([WARRIOR, { ...GOBLIN, position: hex(4, 1) }]))
    expect(nonMoves(apart)).toEqual([END_TURN])
    expect(() => apart.step(ATTACK_GOBLIN)).toThrow(/cannot attack/)
  })

  it('only lets the side whose turn it is act', () => {
    const engine = new BattleEngine(DUEL)
    expect(() => engine.step(ATTACK_WARRIOR)).toThrow(/goblin cannot act/)
    expect(() => engine.step({ type: 'attack', unit: 'nobody', target: 'goblin' })).toThrow(/cannot act/)
  })

  it('charges AP for an attack without ending the turn, and refuses one it cannot afford', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    expect(engine.step(ATTACK_GOBLIN)).toEqual([
      expect.objectContaining({ type: 'attack', attacker: 'warrior', defender: 'goblin', opportunity: false }),
    ])
    expect(engine.getState().phase).toBe('player')
    expect(unitOf(engine, 'warrior').ap).toBe(WARRIOR_STATS.actionPoints - WARRIOR_STATS.attackApCost)
    expect(nonMoves(engine)).toEqual([END_TURN])
    expect(() => engine.step(ATTACK_GOBLIN)).toThrow(/too few action points/)
  })

  it('charges each unit its own attack cost, so a lighter weapon strikes more often', () => {
    const quick = { ...WARRIOR, stats: { ...WARRIOR_STATS, attackApCost: 3 } }
    const engine = new BattleEngine(setup([quick, GOBLIN]), { rng: sequence([FUMBLE]) })
    engine.step(ATTACK_GOBLIN)
    engine.step(ATTACK_GOBLIN)
    expect(unitOf(engine, 'warrior').ap).toBe(2)
    expect(nonMoves(engine)).toEqual([END_TURN])
  })

  it('refuses any action from a unit with no AP left', () => {
    const warrior = { ...WARRIOR, stats: { ...WARRIOR_STATS, actionPoints: 7 } }
    const engine = new BattleEngine(setup([warrior, { ...GOBLIN, position: hex(4, 1) }]), { rng: sequence([FUMBLE]) })
    engine.step(move('warrior', hex(3, 1))) // 2 hexes: 2 AP
    engine.step(ATTACK_GOBLIN) // 5 AP
    expect(unitOf(engine, 'warrior').ap).toBe(0)
    expect(engine.legalActions()).toEqual([END_TURN])
    expect(() => engine.step(move('warrior', hex(2, 1)))).toThrow(/cannot act/)
  })

  it('ends the side’s turn on end_turn, refilling the other side’s AP and advancing the round after the enemy', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    engine.step(ATTACK_GOBLIN)
    expect(engine.step(END_TURN)).toEqual([expect.objectContaining({ type: 'end_turn', side: 'player' })])
    expect(engine.getState()).toMatchObject({ phase: 'enemy', round: 1 })
    expect(unitOf(engine, 'goblin').ap).toBe(GOBLIN_STATS.actionPoints)

    expect(engine.step(END_TURN)).toEqual([expect.objectContaining({ type: 'end_turn', side: 'enemy' })])
    expect(engine.getState()).toMatchObject({ phase: 'player', round: 2 })
    expect(unitOf(engine, 'warrior').ap).toBe(WARRIOR_STATS.actionPoints)
  })

  it('lets the side’s units act in any order, interleaved', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, CLERIC, GOBLIN2]), { rng: sequence([FUMBLE]) })
    engine.step(move('cleric', hex(1, 2)))
    engine.step(ATTACK_GOBLIN)
    engine.step(move('cleric', hex(0, 2)))
    expect(unitOf(engine, 'cleric')).toMatchObject({ position: hex(0, 2), ap: 5 })
    expect(engine.getState().phase).toBe('player')
  })

  it('leaves fallen units out and keeps fighting while a side still has someone standing', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, GOBLIN2]), { rng: sequence(KILL) })
    const events = engine.step(ATTACK_GOBLIN)
    expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down'])
    expect(engine.getState()).toMatchObject({ phase: 'player', winner: null })
    engine.step(END_TURN)
    expect(unitOf(engine, 'goblin').ap).toBe(0)
    expect(nonMoves(engine)).toEqual([{ type: 'attack', unit: 'goblin2', target: 'warrior' }, END_TURN])
    expect(engine.legalActions().every((a) => a.type === 'end_turn' || a.unit === 'goblin2')).toBe(true)
  })

  it('ends the battle when the last unit on a side falls', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence(KILL) })
    const events = engine.step(ATTACK_GOBLIN)
    expect(events).toEqual([
      expect.objectContaining({ type: 'attack', defenderHpAfter: 0 }),
      expect.objectContaining({ type: 'unit_down', unit: 'goblin' }),
      expect.objectContaining({ type: 'battle_end', winner: 'player', reason: 'defeat' }),
    ])

    expect(engine.getState()).toMatchObject({ phase: 'over', winner: 'player' })
    expect(unitOf(engine, 'goblin').hp).toBe(0)
    expect(engine.legalActions()).toEqual([])
    expect(() => engine.step(ATTACK_GOBLIN)).toThrow(/over/)
    expect(() => engine.step(END_TURN)).toThrow(/over/)
  })

  it('ends at once if a side enters battle with nobody standing', () => {
    const engine = new BattleEngine(setup([WARRIOR, { ...GOBLIN, hp: 0 }]))
    expect(engine.getState()).toMatchObject({ phase: 'over', winner: 'player' })
  })

  it('logs an abandoned battle with no winner, once', () => {
    const engine = new BattleEngine(DUEL)
    expect(engine.abandon()).toEqual([
      expect.objectContaining({ type: 'battle_end', winner: null, reason: 'abandoned' }),
    ])
    expect(engine.getState().phase).toBe('over')
    expect(engine.abandon()).toEqual([])
  })

  it('does not overwrite a finished battle when abandoned', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence(KILL) })
    engine.step(ATTACK_GOBLIN)
    expect(engine.abandon()).toEqual([])
    expect(engine.getState().winner).toBe('player')
  })

  it('replays identically from the logged seed and actions', () => {
    const play = (seed: number) => {
      const engine = new BattleEngine(DUEL, { seed })
      for (let i = 0; i < 12 && engine.legalActions().length; i++) {
        // Attack when possible, otherwise end the turn, whatever side is acting.
        const attack = engine.legalActions().find((a) => a.type === 'attack')
        engine.step(attack ?? END_TURN)
      }
      return engine.getLog()
    }
    expect(play(1234)).toEqual(play(1234))
    expect(play(1234)).not.toEqual(play(4321))
  })

  it('assigns a strictly increasing seq to every event in the log', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    engine.step(ATTACK_GOBLIN)
    engine.step(END_TURN)
    engine.step(ATTACK_WARRIOR)
    engine.abandon()
    const seqs = engine.getLog().map((e) => e.seq)
    expect(seqs).toEqual([...seqs].sort((a, b) => a - b))
    expect(new Set(seqs).size).toBe(seqs.length)
  })
})

describe('BattleEngine movement', () => {
  // Five hexes apart, so nobody starts in a zone of control.
  const apart = () =>
    new BattleEngine(setup([{ ...WARRIOR, position: hex(0, 1) }, { ...GOBLIN, position: hex(4, 1) }]))
  const moveTargets = (engine: BattleEngine) =>
    engine.legalActions().flatMap((a) => (a.type === 'move' ? [hexKey(a.to)] : []))

  it('offers moves to on-board hexes its AP can reach, around other units', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, CLERIC]))
    const targets = moveTargets(engine)
    expect(targets.length).toBeGreaterThan(0)
    for (const key of targets) {
      const [, r] = key.split(',').map(Number)
      expect(r >= 0 && r < BOARD.rows).toBe(true)
    }
    expect(targets).not.toContain(hexKey(GOBLIN.position))
    expect(targets).not.toContain(hexKey(CLERIC.position))
  })

  it('moves along a logged path, charging AP but leaving the turn open', () => {
    const engine = apart()
    const [event] = engine.step(move('warrior', hex(3, 1))) as [MoveEvent]
    expect(event).toMatchObject({
      type: 'move',
      unit: 'warrior',
      from: hex(0, 1),
      to: hex(3, 1),
      destination: hex(3, 1),
      apCost: 3,
    })
    expect(event.path).toEqual([hex(1, 1), hex(2, 1), hex(3, 1)])
    expect(unitOf(engine, 'warrior')).toMatchObject({ position: hex(3, 1), ap: 5 })
    expect(engine.getState().phase).toBe('player')
    // Now adjacent with 5 AP: it can still attack, or move again.
    expect(nonMoves(engine)).toEqual([ATTACK_GOBLIN, END_TURN])
    expect(moveTargets(engine).length).toBeGreaterThan(0)
  })

  it('charges one AP for each hex moved', () => {
    const engine = apart()
    const [event] = engine.step(move('warrior', hex(4, 0))) as [MoveEvent] // 4 hexes
    expect(event.apCost).toBe(4)
    expect(unitOf(engine, 'warrior').ap).toBe(4)
    expect(nonMoves(engine)).toEqual([END_TURN]) // adjacent, but an attack costs 5
  })

  it('rejects moves beyond its AP, off the board or onto a unit', () => {
    const tired = { ...WARRIOR, position: hex(0, 1), stats: { ...WARRIOR_STATS, actionPoints: 3 } }
    const engine = new BattleEngine(setup([tired, { ...GOBLIN, position: hex(4, 1) }]))
    expect(() => engine.step(move('warrior', hex(4, 0)))).toThrow(/cannot move/) // 4 hexes away
    engine.step(move('warrior', hex(1, 1)))
    engine.step(move('warrior', hex(2, 1)))
    engine.step(move('warrior', hex(2, 2))) // 1 AP a hex: all 3 spent
    expect(() => engine.step(move('warrior', hex(1, 2)))).toThrow(/cannot act/)
    const fresh = apart()
    expect(() => fresh.step(move('warrior', hex(0, -1)))).toThrow(/cannot move/)
    expect(() => fresh.step(move('warrior', hex(4, 1)))).toThrow(/cannot move/)
  })

  it('previews a move’s path, cost and provoked foes without changing anything', () => {
    const engine = new BattleEngine(DUEL)
    expect(engine.previewMove('warrior', hex(0, 1))).toEqual({ path: [hex(0, 1)], apCost: 1, provokes: ['goblin'] })
    expect(engine.previewMove('warrior', hex(2, 1))).toBeNull() // occupied
    expect(engine.previewMove('goblin', hex(3, 1))).toBeNull() // not its turn
    expect(unitOf(engine, 'warrior')).toMatchObject({ position: hex(1, 1), ap: 8 })
  })
})

describe('BattleEngine zones of control', () => {
  const opportunity = (events: readonly BattleEvent[]) =>
    events.filter((e): e is AttackEvent => e.type === 'attack' && e.opportunity)

  it('gives a foe a free attack when a unit steps out of its zone, splitting the move around it', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    const events = engine.step(move('warrior', hex(0, 1)))
    expect(events).toEqual([
      expect.objectContaining({ type: 'move', path: [], from: hex(1, 1), to: hex(1, 1), apCost: 1 }),
      expect.objectContaining({ type: 'attack', attacker: 'goblin', defender: 'warrior', opportunity: true }),
      expect.objectContaining({ type: 'move', path: [hex(0, 1)], from: hex(1, 1), to: hex(0, 1), apCost: 0 }),
    ])
    for (const e of events) if (e.type === 'move') expect(e.destination).toEqual(hex(0, 1))
    expect(unitOf(engine, 'goblin').reactionReady).toBe(false)
    expect(unitOf(engine, 'warrior')).toMatchObject({ position: hex(0, 1), ap: 7 })
  })

  it('does not provoke a slide to another hex beside the foe', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    expect(engine.previewMove('warrior', hex(1, 2))!.provokes).toEqual([]) // (1,2) also touches the goblin
    expect(opportunity(engine.step(move('warrior', hex(1, 2))))).toEqual([])
    expect(opportunity(engine.step(move('warrior', hex(1, 1))))).toEqual([])
    expect(unitOf(engine, 'goblin').reactionReady).toBe(true)
  })

  it('gives each foe one free attack per turn', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    expect(opportunity(engine.step(move('warrior', hex(0, 1))))).toHaveLength(1)
    engine.step(move('warrior', hex(1, 1)))
    expect(opportunity(engine.step(move('warrior', hex(0, 1))))).toHaveLength(0) // reaction spent
    engine.step(END_TURN)
    engine.step(END_TURN)
    engine.step(move('warrior', hex(1, 1)))
    expect(opportunity(engine.step(move('warrior', hex(0, 1))))).toHaveLength(1) // ready again
  })

  it('does not provoke when moving into a zone', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, position: hex(0, 1) }, { ...GOBLIN, position: hex(4, 1) }]))
    expect(opportunity(engine.step(move('warrior', hex(3, 1))))).toEqual([])
  })

  it('stops the move where the mover falls', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, hp: 1 }, GOBLIN, CLERIC]), { rng: sequence(KILL) })
    const events = engine.step(move('warrior', hex(0, 2)))
    expect(events.map((e) => e.type)).toEqual(['move', 'attack', 'unit_down'])
    expect(unitOf(engine, 'warrior')).toMatchObject({ hp: 0, position: hex(1, 1), ap: 0 })
    expect(engine.getState()).toMatchObject({ phase: 'player', winner: null })
  })

  it('ends the battle if the free attack fells the last mover', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, hp: 1 }, GOBLIN]), { rng: sequence(KILL) })
    const events = engine.step(move('warrior', hex(0, 1)))
    expect(events.map((e) => e.type)).toEqual(['move', 'attack', 'unit_down', 'battle_end'])
    expect(engine.getState().winner).toBe('enemy')
  })

  it('lets the player react to enemy moves too', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    engine.step(END_TURN)
    expect(opportunity(engine.step(move('goblin', hex(3, 1))))).toEqual([
      expect.objectContaining({ attacker: 'warrior', defender: 'goblin' }),
    ])
  })

  it('routes around zones when an equally short path exists', () => {
    // From (1,1) to (2,2): via (2,1) passes beside the goblin at (3,0); via (1,2) does not.
    const engine = new BattleEngine(setup([WARRIOR, { ...GOBLIN, position: hex(3, 0) }]))
    expect(engine.previewMove('warrior', hex(2, 2))).toEqual({ path: [hex(1, 2), hex(2, 2)], apCost: 2, provokes: [] })
    expect(opportunity(engine.step(move('warrior', hex(2, 2))))).toEqual([])
  })

  it('prefers walking past one foe several times to passing two foes once each', () => {
    const mover: UnitSetup = {
      id: 'mover',
      side: 'player',
      stats: { ...WARRIOR_STATS, actionPoints: 4 },
      position: hex(0, 0),
    }
    const x: UnitSetup = { id: 'x', side: 'enemy', stats: GOBLIN_STATS, position: hex(1, 0) }
    const y: UnitSetup = { id: 'y', side: 'enemy', stats: GOBLIN_STATS, position: hex(3, 1) }
    const engine = new BattleEngine({ board: { cols: 6, rows: 5 }, units: [mover, x, y] }, { rng: sequence([FUMBLE]) })
    expect(engine.previewMove('mover', hex(3, 0))!.provokes).toHaveLength(1)
    expect(opportunity(engine.step(move('mover', hex(3, 0))))).toHaveLength(1)
  })
})

describe('BattleEngine ranged attacks', () => {
  const ARCHER_STATS: CombatantStats = { ...WARRIOR_STATS, name: 'Archer', attackRange: 3 }
  const ARCHER: UnitSetup = { id: 'archer', side: 'player', stats: ARCHER_STATS, position: hex(1, 1) }
  const SHOOT_GOBLIN: Action = { type: 'attack', unit: 'archer', target: 'goblin' }

  it('lets a unit attack any standing foe within its range, and none beyond it', () => {
    const engine = new BattleEngine(
      setup([ARCHER, { ...GOBLIN, position: hex(4, 1) }, { ...GOBLIN2, position: hex(5, 1) }]),
    )
    expect(nonMoves(engine)).toEqual([SHOOT_GOBLIN, END_TURN])
    expect(engine.previewAttack('archer', 'goblin')).not.toBeNull()
    expect(engine.previewAttack('archer', 'goblin2')).toBeNull()
    expect(() => engine.step({ type: 'attack', unit: 'archer', target: 'goblin2' })).toThrow()
  })

  it('still reaches a foe standing next to it', () => {
    const engine = new BattleEngine(setup([ARCHER, GOBLIN]))
    expect(nonMoves(engine)).toEqual([SHOOT_GOBLIN, END_TURN])
  })

  it('turns the shooter towards a distant target and spends the attack cost', () => {
    const engine = new BattleEngine(setup([{ ...ARCHER, facing: WEST }, { ...GOBLIN, position: hex(4, 0) }]), {
      rng: sequence([FUMBLE]),
    })
    const [attack] = engine.step(SHOOT_GOBLIN) as [AttackEvent]
    expect(attack.attackerFacing).toBe(EAST)
    expect(unitOf(engine, 'archer').facing).toBe(EAST)
    expect(unitOf(engine, 'archer').ap).toBe(ARCHER_STATS.actionPoints - ARCHER_STATS.attackApCost)
  })

  it('gains the rear bonus for a shot into a foe’s back, which gives it no turn', () => {
    const engine = new BattleEngine(setup([ARCHER, { ...GOBLIN, position: hex(4, 1), facing: EAST }]), {
      rng: sequence([ROLL_7]),
    })
    expect(unitOf(engine, 'goblin').turnReady).toBe(true)
    expect(engine.previewAttack('archer', 'goblin')).toMatchObject({ arc: 'rear', arcBonus: ARC_BONUS.rear })
    const [attack] = engine.step(SHOOT_GOBLIN) as [AttackEvent]
    expect(attack).toMatchObject({
      melee: false,
      defenderTurned: false,
      defenderFacing: EAST,
      arc: 'rear',
      chance: ARCHER_STATS.toHit + ARC_BONUS.rear - GOBLIN.stats.ac,
      hit: true,
    })
    expect(unitOf(engine, 'goblin')).toMatchObject({ facing: EAST, turnReady: true })
  })

  it('gives no turn against a ranged weapon even from the next hex', () => {
    const engine = new BattleEngine(setup([ARCHER, { ...GOBLIN, facing: EAST }]), { rng: sequence([FUMBLE]) })
    expect(engine.previewAttack('archer', 'goblin')).toMatchObject({ arc: 'rear' })
    expect(engine.step(SHOOT_GOBLIN)[0]).toMatchObject({ defenderTurned: false, arc: 'rear' })
  })

  it('counts allies beside the target as flankers for a shot', () => {
    const engine = new BattleEngine(setup([ARCHER, { ...CLERIC, position: hex(3, 1) }, { ...GOBLIN, position: hex(4, 1) }]))
    expect(engine.previewAttack('archer', 'goblin')).toMatchObject({
      flankers: ['cleric'],
      flankBonus: FLANK_BONUS_PER_ALLY,
    })
  })

  it('holds no zone of control with a ranged weapon', () => {
    // The goblin walks away from the archer beside it and is not struck.
    const engine = new BattleEngine(setup([ARCHER, GOBLIN]))
    engine.step(END_TURN)
    expect(engine.previewMove('goblin', hex(4, 1))!.provokes).toEqual([])
    const events = engine.step(move('goblin', hex(4, 1)))
    expect(events.map((e) => e.type)).toEqual(['move'])
  })

  it('is still struck for walking out of a melee foe’s zone', () => {
    const engine = new BattleEngine(setup([ARCHER, GOBLIN]), { rng: sequence([FUMBLE]) })
    const events = engine.step(move('archer', hex(0, 1)))
    expect(events.map((e) => e.type)).toEqual(['move', 'attack', 'move'])
  })
})

describe('BattleEngine reach', () => {
  // A spear: a melee weapon that strikes from two hexes.
  const SPEAR_STATS: CombatantStats = { ...WARRIOR_STATS, name: 'Spearman', attackRange: 2, reach: true, armorPierce: 1 }
  const SPEARMAN: UnitSetup = { id: 'spearman', side: 'player', stats: SPEAR_STATS, position: hex(1, 1) }
  const THRUST: Action = { type: 'attack', unit: 'spearman', target: 'goblin' }
  const opportunity = (events: readonly BattleEvent[]) =>
    events.filter((e): e is AttackEvent => e.type === 'attack' && e.opportunity)

  it('tells a melee weapon by a range of 1 or by reach', () => {
    expect(isMelee({ attackRange: 1 })).toBe(true)
    expect(isMelee({ attackRange: 2, reach: true })).toBe(true)
    expect(isMelee({ attackRange: 5 })).toBe(false)
  })

  it('strikes a foe two hexes off without moving, as a melee blow the foe turns to meet', () => {
    // The goblin, two hexes east, faces east: the spearman comes at its back.
    const engine = new BattleEngine(setup([SPEARMAN, { ...GOBLIN, position: hex(3, 1), facing: EAST }]), {
      rng: sequence([FUMBLE]),
    })
    expect(nonMoves(engine)).toEqual([THRUST, END_TURN])
    expect(engine.previewAttack('spearman', 'goblin')).toMatchObject({ arc: 'front', arcBonus: 0 })
    const [attack] = engine.step(THRUST) as [AttackEvent]
    expect(attack).toMatchObject({
      distance: 2,
      melee: true,
      armorPierce: 1,
      defenderTurned: true,
      defenderFacing: WEST,
      arc: 'front',
    })
    expect(unitOf(engine, 'goblin').turnReady).toBe(false)
  })

  it('holds a zone of control over the next hexes only', () => {
    const near = new BattleEngine(setup([SPEARMAN, GOBLIN]), { rng: sequence([FUMBLE]) })
    near.step(END_TURN)
    // From beside the spearman to two hexes off: one free attack, a melee one.
    expect(opportunity(near.step(move('goblin', hex(3, 1))))).toEqual([
      expect.objectContaining({ attacker: 'spearman', defender: 'goblin', melee: true, distance: 1 }),
    ])

    const far = new BattleEngine(setup([SPEARMAN, { ...GOBLIN, position: hex(3, 1) }]), { rng: sequence([FUMBLE]) })
    far.step(END_TURN)
    expect(far.previewMove('goblin', hex(4, 1))!.provokes).toEqual([])
    expect(opportunity(far.step(move('goblin', hex(4, 1))))).toEqual([])
    expect(opportunity(far.step(move('goblin', hex(3, 0))))).toEqual([])
  })

  it('does not provoke a slide from one hex beside the spearman to another', () => {
    const engine = new BattleEngine(setup([SPEARMAN, GOBLIN]), { rng: sequence([FUMBLE]) })
    engine.step(END_TURN)
    expect(engine.previewMove('goblin', hex(2, 0))!.provokes).toEqual([])
    expect(opportunity(engine.step(move('goblin', hex(2, 0))))).toEqual([])
  })

  it('judges the arc of a blow as the front of a foe that can still turn, and of a shot as it stands', () => {
    const defender = { position: hex(2, 1), facing: EAST, turnReady: true }
    expect(arcStruck(defender, hex(0, 1), true)).toBe('front')
    expect(arcStruck(defender, hex(0, 1), false)).toBe('rear')
    expect(arcStruck({ ...defender, turnReady: false }, hex(0, 1), true)).toBe('rear')
  })
})

describe('BattleEngine flanking', () => {
  // The goblin at (2,1) has the warrior to its west; (2,2) and (3,0) also touch it.
  const flanker = (id: string, position = hex(2, 2), hp?: number): UnitSetup => ({
    ...CLERIC,
    id,
    position,
    hp,
  })
  const attackOn = (units: UnitSetup[], rolls = [ROLL_7, 0]) =>
    new BattleEngine(setup(units), { rng: sequence(rolls) }).step(ATTACK_GOBLIN)[0] as AttackEvent

  it('turns a miss into a hit with an ally on the other side of the defender', () => {
    expect(attackOn([WARRIOR, GOBLIN])).toMatchObject({ flankers: [], flankBonus: 0, attackRoll: 70, chance: 60, hit: false })
    expect(attackOn([WARRIOR, GOBLIN, flanker('cleric')])).toMatchObject({
      flankers: ['cleric'],
      flankBonus: FLANK_BONUS_PER_ALLY,
      chance: 60 + FLANK_BONUS_PER_ALLY,
      hit: true,
    })
  })

  it('adds a bonus for each adjacent ally', () => {
    const event = attackOn([WARRIOR, GOBLIN, flanker('cleric'), flanker('rogue', hex(3, 0))])
    expect(event).toMatchObject({ flankers: ['cleric', 'rogue'], flankBonus: 2 * FLANK_BONUS_PER_ALLY })
  })

  it('ignores fallen allies, distant allies and the defender’s own side', () => {
    const event = attackOn([
      WARRIOR,
      GOBLIN,
      GOBLIN2, // adjacent to the goblin, but on its side
      flanker('fallen', hex(2, 2), 0),
      flanker('distant', hex(4, 1)),
    ])
    expect(event).toMatchObject({ flankers: [], flankBonus: 0 })
  })

  it('lets enemies flank the player too', () => {
    // goblin2 at (2,0) touches the warrior, so the goblin's attack is flanked.
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, GOBLIN2]), { rng: sequence([FUMBLE]) })
    engine.step(END_TURN)
    const [attack] = engine.step(ATTACK_WARRIOR) as [AttackEvent]
    expect(attack).toMatchObject({ attacker: 'goblin', flankers: ['goblin2'], flankBonus: FLANK_BONUS_PER_ALLY })
  })

  it('exposes the same rule over snapshots for agents', () => {
    const { units } = new BattleEngine(setup([WARRIOR, GOBLIN, flanker('cleric')])).getState()
    const byId = (id: string) => units.find((u) => u.id === id)!
    expect(flankersOf(units, byId('warrior'), byId('goblin'))).toEqual(['cleric'])
    expect(flankersOf(units, byId('goblin'), byId('warrior'))).toEqual([])
  })

  it('previews the flanking and hit chance of a legal attack', () => {
    // FUMBLE: leaving the goblin's zone of control draws a free attack, which must miss.
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, GOBLIN2, flanker('cleric')]), { rng: sequence([FUMBLE]) })
    // Warrior +4 vs AC 13 hits on 9+ (60%); one flanker makes it 7+ (70%).
    expect(engine.previewAttack('warrior', 'goblin')).toEqual({
      flankers: ['cleric'],
      flankBonus: FLANK_BONUS_PER_ALLY,
      arc: 'front',
      arcBonus: 0,
      hitChance: 0.7,
      resistance: 1,
    })
    expect(engine.previewAttack('warrior', 'goblin2')).toEqual({
      flankers: [],
      flankBonus: 0,
      arc: 'front',
      arcBonus: 0,
      hitChance: 0.6,
      resistance: 1,
    })
    expect(engine.previewAttack('cleric', 'goblin2')).toBeNull() // not adjacent
    expect(engine.previewAttack('goblin', 'warrior')).toBeNull() // not the enemy's turn
    engine.step(move('warrior', hex(0, 0)))
    engine.step(move('warrior', hex(1, 1)))
    expect(engine.previewAttack('warrior', 'goblin')).toBeNull() // too few AP
  })

  it('takes the resistance a weapon leaves unpierced off the damage of a hit, never its chance, and logs both', () => {
    const armoured = { ...GOBLIN, stats: { ...GOBLIN_STATS, resistance: 4 } }
    const hit = (pierce: number) => {
      const piercer = { ...WARRIOR, stats: { ...WARRIOR_STATS, armorPierce: pierce } }
      // A roll of 50 hits; the d8 comes up 5, and +2: 7 rolled.
      const engine = new BattleEngine(setup([piercer, armoured]), { rng: sequence([0.5, 0.5]) })
      expect(engine.previewAttack('warrior', 'goblin')).toMatchObject({ hitChance: 0.6, resistance: Math.max(0, 4 - pierce) })
      return engine.step(ATTACK_GOBLIN)[0] as AttackEvent
    }
    expect(hit(0)).toMatchObject({ chance: 60, defenderAc: 15, defenderResistance: 4, armorPierce: 0, rolled: 7, damage: 3 })
    expect(hit(2)).toMatchObject({ chance: 60, armorPierce: 2, rolled: 7, damage: 5 })
    expect(hit(9)).toMatchObject({ rolled: 7, damage: 7 })
  })

  it('lets a hit through the heaviest armour for 1 at least', () => {
    const plated = { ...GOBLIN, stats: { ...GOBLIN_STATS, resistance: 30 } }
    const engine = new BattleEngine(setup([WARRIOR, plated]), { rng: sequence([0.5, 0]) })
    expect(engine.step(ATTACK_GOBLIN)[0]).toMatchObject({ hit: true, rolled: 3, damage: 1 })
  })
})

describe('BattleEngine facing', () => {
  const facingOf = (engine: BattleEngine, id: string) => unitOf(engine, id).facing

  it('starts each side facing the other, unless the setup says otherwise', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, { ...GOBLIN2, facing: SOUTH_EAST }]))
    expect([facingOf(engine, 'warrior'), facingOf(engine, 'goblin'), facingOf(engine, 'goblin2')]).toEqual([
      EAST,
      WEST,
      SOUTH_EAST,
    ])
  })

  it('splits a defender’s six sides into three front, two side and one rear', () => {
    const defender = { position: hex(2, 1), facing: EAST }
    const arcs = HEX_DIRECTIONS.map((d) => attackArc(defender, hexAdd(defender.position, d)))
    expect(arcs).toEqual(['front', 'front', 'side', 'rear', 'side', 'front'])
    expect(attackArc({ ...defender, facing: WEST }, hex(3, 1))).toBe('rear')
    expect(() => attackArc(defender, defender.position)).toThrow()
  })

  it('judges a shot from range by the side it comes in over', () => {
    const defender = { position: hex(2, 1), facing: EAST }
    const arcs = HEX_DIRECTIONS.map((d) => attackArc(defender, hex(2 + 3 * d.q, 1 + 3 * d.r)))
    expect(arcs).toEqual(['front', 'front', 'side', 'rear', 'side', 'front'])
  })

  it('turns a mover towards its last step', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, position: hex(0, 1) }, { ...GOBLIN, position: hex(4, 1) }]))
    const [event] = engine.step(move('warrior', hex(0, 0))) as [MoveEvent]
    expect(event.facing).toBe(NORTH_WEST)
    expect(facingOf(engine, 'warrior')).toBe(NORTH_WEST)
  })

  it('turns an attacker towards its target, and not a defender struck in front', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, facing: WEST }, GOBLIN]), { rng: sequence([FUMBLE]) })
    const [attack] = engine.step(ATTACK_GOBLIN) as [AttackEvent]
    expect(attack).toMatchObject({ attackerFacing: EAST, defenderTurned: false, defenderFacing: WEST })
    expect(facingOf(engine, 'warrior')).toBe(EAST)
    expect(facingOf(engine, 'goblin')).toBe(WEST)
    expect(unitOf(engine, 'goblin').turnReady).toBe(true)
  })

  it('turns a defender struck in its side or rear to face the attacker, even for a miss, once a turn', () => {
    // The goblin faces east; the warrior strikes from its west (rear), then the cleric from its east (now its rear).
    const engine = new BattleEngine(
      setup([WARRIOR, { ...GOBLIN, facing: EAST }, { ...CLERIC, position: hex(3, 1) }]),
      { rng: sequence([FUMBLE]) },
    )
    expect(unitOf(engine, 'goblin').turnReady).toBe(true)
    const [first] = engine.step(ATTACK_GOBLIN) as [AttackEvent]
    expect(first).toMatchObject({ defenderTurned: true, defenderFacing: WEST, arc: 'front', arcBonus: 0, hit: false })
    expect(unitOf(engine, 'goblin')).toMatchObject({ facing: WEST, turnReady: false })
    const [second] = engine.step({ type: 'attack', unit: 'cleric', target: 'goblin' }) as [AttackEvent]
    expect(second).toMatchObject({ defenderTurned: false, defenderFacing: WEST, arc: 'rear', arcBonus: ARC_BONUS.rear })
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(unitOf(engine, 'goblin').turnReady).toBe(true) // ready again on the player's next turn
  })

  it('readies a turn only for the side not taking its turn', () => {
    const engine = new BattleEngine(DUEL)
    expect(unitOf(engine, 'warrior').turnReady).toBe(false)
    expect(unitOf(engine, 'goblin').turnReady).toBe(true)
    engine.step(END_TURN)
    expect(unitOf(engine, 'warrior').turnReady).toBe(true)
    expect(unitOf(engine, 'goblin').turnReady).toBe(false)
  })

  it('turns a miss into a hit when shooting into a back', () => {
    const attack = (warriorFacing: number) => {
      // The goblin archer shoots from the far west.
      const engine = new BattleEngine(
        setup([
          { ...WARRIOR, position: hex(3, 1), facing: warriorFacing },
          { ...GOBLIN2, position: hex(0, 1), stats: { ...GOBLIN_STATS, attackRange: 3 } },
        ]),
        { rng: sequence([ROLL_10, 0]) },
      )
      engine.step(END_TURN)
      return engine.step({ type: 'attack', unit: 'goblin2', target: 'warrior' })[0] as AttackEvent
    }
    expect(attack(WEST)).toMatchObject({ arc: 'front', arcBonus: 0, attackRoll: 55, chance: 45, hit: false })
    expect(attack(EAST)).toMatchObject({ arc: 'rear', arcBonus: ARC_BONUS.rear, chance: 55, hit: true })
  })

  it('previews the front for a foe that will turn, and stacks the arc bonus with flanking once it cannot', () => {
    // The goblin faces east. The cleric strikes from its north-west and it turns that way, which puts the
    // warrior, south-west of it, beside its back.
    const engine = new BattleEngine(
      setup([
        { ...WARRIOR, position: hex(1, 2) },
        { ...GOBLIN, facing: EAST },
        { ...CLERIC, position: hex(2, 0) },
      ]),
      { rng: sequence([FUMBLE]) },
    )
    expect(engine.previewAttack('warrior', 'goblin')).toMatchObject({ arc: 'front', arcBonus: 0, hitChance: 0.7 })
    engine.step({ type: 'attack', unit: 'cleric', target: 'goblin' })
    // 75%, +10 flanking and +5, less the goblin's armour class of 15.
    expect(engine.previewAttack('warrior', 'goblin')).toMatchObject({
      flankBonus: FLANK_BONUS_PER_ALLY,
      arc: 'side',
      arcBonus: ARC_BONUS.side,
      hitChance: 0.75,
    })
  })

  it('judges a free attack mid-move against the mover turned towards its next step', () => {
    const engine = new BattleEngine(
      {
        board: { cols: 6, rows: 4 },
        units: [
          { ...WARRIOR, position: hex(1, 1) },
          { ...GOBLIN, position: hex(0, 0) },
          { ...GOBLIN2, position: hex(1, 2) },
          { ...CLERIC, position: hex(0, 2) }, // blocks the way round
        ],
      },
      { rng: sequence([FUMBLE]) },
    )
    const events = engine.step(move('warrior', hex(-1, 2)))
    const moves = events.filter((e): e is MoveEvent => e.type === 'move')
    const attacks = events.filter((e): e is AttackEvent => e.type === 'attack')
    expect(moves.map((m) => m.path)).toEqual([[], [hex(0, 1)], [hex(-1, 2)]])
    expect(moves[1].facing).toBe(SOUTH_WEST)
    expect(attacks.map((a) => [a.attacker, a.arc])).toEqual([
      ['goblin2', 'side'],
      ['goblin', 'side'], // facing west still, it would be the front
    ])
    expect(attacks.every((a) => !a.defenderTurned)).toBe(true)
  })

  it('exposes the back of a unit that retreats straight away, which cannot turn on its own turn', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    const attack = engine.step(move('warrior', hex(0, 1))).find((e): e is AttackEvent => e.type === 'attack')!
    expect(attack).toMatchObject({ arc: 'rear', arcBonus: ARC_BONUS.rear, defenderTurned: false })
  })
})

describe('formatEvent', () => {
  it('names a status laid twice by one blow once', () => {
    const base = {
      type: 'attack', attacker: 'warrior', defender: 'goblin', attackRoll: 10, chance: 80, hit: true, critical: false, image: false,
      rolled: 5, damage: 5, bonus: [], flank: 0, arcBonus: 0, arc: 'front',
    } as unknown as BattleEvent
    const line = formatEvent(
      { ...base, onHitStatuses: [{ id: 'seared', turnsLeft: 1 }, { id: 'seared', turnsLeft: 1 }] } as BattleEvent,
      NAMES,
    )
    expect(line.match(/seared/g)).toHaveLength(1)
  })

  it('introduces the battle by side', () => {
    expect(formatEvent(new BattleEngine(DUEL).getLog()[0], NAMES)).toBe("Goblin blocks Warrior's path. Battle begins!")
    const party = new BattleEngine(setup([WARRIOR, GOBLIN, CLERIC, GOBLIN2]))
    expect(formatEvent(party.getLog()[0], NAMES)).toBe(
      "Goblin and Goblin Archer block Warrior and Cleric's path. Battle begins!",
    )
  })

  it('describes a move', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, position: hex(0, 1) }, { ...GOBLIN, position: hex(4, 1) }]))
    expect(formatEvent(engine.step(move('warrior', hex(1, 1)))[0], NAMES)).toBe('Warrior moves 1 hex.')
    engine.step(END_TURN)
    expect(formatEvent(engine.step(move('goblin', hex(2, 1)))[0], NAMES)).toBe('Goblin moves 2 hexes.')
  })

  it('describes a free attack interrupting a move', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    expect(engine.step(move('warrior', hex(0, 1))).map((e) => formatEvent(e, NAMES))).toEqual([
      'Warrior starts to move.',
      'Warrior breaks away — free attack! Goblin rolls 100 — fumbles the attack!',
      'Warrior moves 1 hex.',
    ])
  })

  it('describes the end of each side’s turn', () => {
    const engine = new BattleEngine(DUEL)
    expect(formatEvent(engine.step(END_TURN)[0], NAMES)).toBe('You end your turn.')
    expect(formatEvent(engine.step(END_TURN)[0], NAMES)).toBe('The enemy ends its turn.')
  })

  it('describes the flanking bonus in the roll', () => {
    const engine = new BattleEngine(setup([WARRIOR, GOBLIN, { ...CLERIC, position: hex(2, 2) }]), {
      rng: sequence([ROLL_7, 0]),
    })
    expect(formatEvent(engine.step(ATTACK_GOBLIN)[0], NAMES)).toBe(
      'Warrior rolls 70 (needs 70 or less, +10 flanking) — HITS Goblin for 2 dmg (armour stops 1).',
    )
  })

  it('describes a side or rear attack in the roll', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([ROLL_10, 0]) })
    const attack = engine.step(move('warrior', hex(0, 1))).find((e) => e.type === 'attack')!
    expect(formatEvent(attack, NAMES)).toBe(
      'Warrior breaks away — free attack! Goblin rolls 55 (needs 55 or less, +10 from behind) — HITS Warrior for 2 dmg.',
    )
  })

  it('describes a defender turning to meet the attack', () => {
    const engine = new BattleEngine(setup([{ ...WARRIOR, facing: WEST }, GOBLIN]), { rng: sequence([ROLL_10, 0]) })
    engine.step(END_TURN)
    expect(formatEvent(engine.step(ATTACK_WARRIOR)[0], NAMES)).toBe(
      'Warrior turns to face Goblin. Goblin rolls 55 (needs 45 or less) — MISSES Warrior.',
    )
  })

  it('describes a fumble', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence([FUMBLE]) })
    const [attack] = engine.step(ATTACK_GOBLIN)
    expect(formatEvent(attack, NAMES)).toBe('Warrior rolls 100 — fumbles the attack!')
  })

  it('describes a critical hit, the fall and the outcome', () => {
    const engine = new BattleEngine(DUEL, { rng: sequence(KILL) })
    const lines = engine.step(ATTACK_GOBLIN).map((e) => formatEvent(e, NAMES))
    expect(lines[0]).toContain('HITS Goblin')
    expect(lines[0]).toContain('CRITICAL HIT!')
    expect(lines.slice(1)).toEqual(['Goblin falls.', 'Victory!'])
  })

  it('describes an abandoned battle', () => {
    const [end] = new BattleEngine(DUEL).abandon()
    expect(formatEvent(end, NAMES)).toBe('The battle is abandoned.')
  })
})

describe('BattleEngine gear changes', () => {
  const BOW_STATS: CombatantStats = { ...WARRIOR_STATS, damage: { count: 1, sides: 8, bonus: 0 }, attackRange: 5 }
  const DAGGER_STATS: CombatantStats = { ...WARRIOR_STATS, damage: { count: 1, sides: 4, bonus: 0 }, attackApCost: 3 }
  const equip = (stats: CombatantStats, changes?: GearChange[]): Action => ({
    type: 'equip',
    unit: 'warrior',
    stats,
    changes,
  })
  const warriorOf = (engine: BattleEngine) => engine.getState().units.find((u) => u.id === 'warrior')!
  // The goblin stands four hexes east of the warrior: out of a sword's reach, inside a bow's.
  const APART = setup([WARRIOR, { ...GOBLIN, position: hex(5, 1) }])

  it('costs an action point and swaps the stats the unit fights with', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    expect(engine.equipCost('warrior')).toBe(EQUIP_AP_COST)
    expect(engine.legalActions('warrior')).not.toContainEqual(ATTACK_GOBLIN)

    const events = engine.step(equip(BOW_STATS))

    expect(events).toMatchObject([{ type: 'equip', unit: 'warrior', apCost: EQUIP_AP_COST, stats: BOW_STATS }])
    expect(warriorOf(engine)).toMatchObject({ ap: WARRIOR_STATS.actionPoints - EQUIP_AP_COST, attackRange: 5 })
    expect(engine.legalActions('warrior')).toContainEqual(ATTACK_GOBLIN)
    expect(events[0]).toMatchObject({ apAfter: 7, changes: [], statsBefore: WARRIOR_STATS })
    expect(formatEvent(events[0], NAMES)).toBe('Warrior changes gear.')
  })

  it('logs which items changed and names them to the player', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    const sword = { id: 'iron_sword', name: 'Iron Longsword' }
    const bow = { id: 'yew_bow', name: 'Yew Bow' }
    const shield = { id: 'oak_shield', name: 'Oak Shield' }
    const changes = [
      { slot: 'mainHand', from: sword, to: bow },
      { slot: 'offHand', from: shield, to: null },
    ]
    const [event] = engine.step(equip(BOW_STATS, changes))
    expect(event).toMatchObject({ type: 'equip', changes })
    expect(formatEvent(event, NAMES)).toBe(
      'Warrior swaps the Iron Longsword for the Yew Bow and puts away the Oak Shield.',
    )
    const [taken] = engine.step(equip(BOW_STATS, [{ slot: 'offHand', from: null, to: shield }]))
    expect(formatEvent(taken, NAMES)).toBe('Warrior takes up the Oak Shield.')
  })

  it('logs what was dropped and picked up, and where', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    const bow = { id: 'yew_bow', name: 'Yew Bow' }
    const shield = { id: 'oak_shield', name: 'Oak Shield' }
    const dagger = { id: 'iron_dagger', name: 'Iron Dagger' }

    // Dropping from the backpack leaves the unit's stats as they were, and still costs the point.
    const [drop] = engine.step({ type: 'equip', unit: 'warrior', stats: WARRIOR_STATS, dropped: [shield, dagger] })
    expect(drop).toMatchObject({
      type: 'equip',
      apCost: EQUIP_AP_COST,
      position: WARRIOR.position,
      changes: [],
      dropped: [shield, dagger],
      pickedUp: [],
    })
    expect(formatEvent(drop, NAMES)).toBe('Warrior drops the Oak Shield and the Iron Dagger.')

    const [swap] = engine.step({
      type: 'equip',
      unit: 'warrior',
      stats: BOW_STATS,
      changes: [{ slot: 'offHand', from: null, to: shield }],
      dropped: [dagger],
      pickedUp: [bow],
    })
    expect(swap).toMatchObject({ apCost: 0, dropped: [dagger], pickedUp: [bow] })
    expect(formatEvent(swap, NAMES)).toBe(
      'Warrior takes up the Oak Shield, drops the Iron Dagger and picks up the Yew Bow.',
    )
  })

  it('says only that an item dropped straight from its slot was dropped', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    const shield = { id: 'oak_shield', name: 'Oak Shield' }
    const [event] = engine.step({
      type: 'equip',
      unit: 'warrior',
      stats: WARRIOR_STATS,
      changes: [{ slot: 'offHand', from: shield, to: null }],
      dropped: [shield],
    })
    expect(event).toMatchObject({ changes: [{ slot: 'offHand', from: shield, to: null }] })
    expect(formatEvent(event, NAMES)).toBe('Warrior drops the Oak Shield.')
  })

  it('logs the weapon, range, cost and numbers behind an attack', () => {
    const engine = new BattleEngine(APART, { rng: () => 0.5 })
    engine.step(equip({ ...BOW_STATS, weapon: 'Yew Bow' }))
    const [shot] = engine.step({ type: 'attack', unit: 'warrior', target: 'goblin' })
    const ap = WARRIOR_STATS.actionPoints - EQUIP_AP_COST - BOW_STATS.attackApCost
    expect(shot).toMatchObject({
      type: 'attack',
      weapon: 'Yew Bow',
      distance: 4,
      apCost: BOW_STATS.attackApCost,
      apAfter: ap,
      toHit: BOW_STATS.toHit,
      defenderAc: GOBLIN.stats.ac,
      damageDice: BOW_STATS.damage,
    })
    if (shot.type !== 'attack') throw new Error('expected an attack')
    expect(shot.defenderHpBefore - shot.defenderHpAfter).toBe(Math.min(shot.damage, shot.defenderHpBefore))
    const [end] = engine.step({ type: 'end_turn' })
    expect(end).toMatchObject({ type: 'end_turn', unspentAp: { warrior: ap } })
  })

  it('charges once for any number of changes until the unit acts', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    engine.step(equip(BOW_STATS))
    expect(engine.equipCost('warrior')).toBe(0)
    expect(engine.step(equip(DAGGER_STATS))).toMatchObject([{ type: 'equip', apCost: 0 }])
    expect(warriorOf(engine).ap).toBe(WARRIOR_STATS.actionPoints - EQUIP_AP_COST)

    engine.step({ type: 'move', unit: 'warrior', to: hex(2, 1) })
    expect(engine.equipCost('warrior')).toBe(EQUIP_AP_COST)
    expect(engine.step(equip(BOW_STATS))).toMatchObject([{ type: 'equip', apCost: EQUIP_AP_COST }])
  })

  it('charges again after an attack', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    engine.step(equip(BOW_STATS))
    engine.step(ATTACK_GOBLIN)
    expect(engine.equipCost('warrior')).toBe(EQUIP_AP_COST)
  })

  it('charges again on the next turn', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    engine.step(equip(BOW_STATS))
    engine.step(END_TURN)
    expect(engine.equipCost('warrior')).toBeNull()
    engine.step(END_TURN)
    expect(engine.equipCost('warrior')).toBe(EQUIP_AP_COST)
  })

  it('lets a unit that spent its last point on a change go on changing, but not start one without a point', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    engine.step({ type: 'move', unit: 'warrior', to: hex(4, 1) })
    engine.step({ type: 'move', unit: 'warrior', to: hex(0, 1) })
    expect(warriorOf(engine).ap).toBe(1)
    engine.step(equip(BOW_STATS))
    expect(warriorOf(engine).ap).toBe(0)
    expect(engine.step(equip(DAGGER_STATS))).toMatchObject([{ type: 'equip', apCost: 0 }])

    const spent = new BattleEngine(APART, { rng: () => FUMBLE })
    spent.step({ type: 'move', unit: 'warrior', to: hex(4, 1) })
    spent.step({ type: 'move', unit: 'warrior', to: hex(0, 1) })
    spent.step({ type: 'move', unit: 'warrior', to: hex(1, 1) })
    expect(spent.equipCost('warrior')).toBeNull()
    expect(() => spent.step(equip(BOW_STATS))).toThrow('cannot change gear')
  })

  it('refuses a change out of turn', () => {
    const engine = new BattleEngine(APART, { rng: () => FUMBLE })
    expect(engine.equipCost('goblin')).toBeNull()
    expect(() => engine.step({ type: 'equip', unit: 'goblin', stats: BOW_STATS })).toThrow('cannot change gear')
  })

  it('drops the zone of control of a unit that takes up a bow', () => {
    const engine = new BattleEngine(DUEL, { rng: () => FUMBLE })
    engine.step(equip(BOW_STATS))
    engine.step(END_TURN)
    const events = engine.step({ type: 'move', unit: 'goblin', to: hex(4, 1) })
    expect(events.map((e) => e.type)).toEqual(['move'])
  })
})

describe('BattleEngine spells', () => {
  const MAGE_STATS: CombatantStats = {
    ...WARRIOR_STATS,
    name: 'Mage',
    magic: { maxMana: 18, skill: 76, spells: ['magic_arrow'] },
  }
  const WIDE = { cols: 9, rows: 3 }
  const MAGE: UnitSetup = { id: 'mage', side: 'player', stats: MAGE_STATS, position: hex(1, 1) }
  // Four hexes east of the mage: inside Magic Arrow's five, outside a sword's one.
  const FAR_GOBLIN: UnitSetup = { ...GOBLIN, position: hex(5, 1) }
  const battle = (units: UnitSetup[], rng: number[] = [FUMBLE]) =>
    new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
  const cast = (target: string, unit = 'mage'): Action => ({ type: 'cast', unit, spell: 'magic_arrow', target })
  const NAMED = { ...NAMES, mage: 'Mage' }
  /** A roll of 34, within the mage's 61% against a Goblin, then a 7 on the d10. */
  const HIT_FOR_7 = [0.66, 0.6]

  it('starts a caster with its mana, and a unit without magic with none', () => {
    const engine = battle([MAGE, FAR_GOBLIN])
    expect(unitOf(engine, 'mage').mana).toBe(18)
    expect(unitOf(engine, 'goblin').mana).toBe(0)
    expect(engine.getLog()[0]).toMatchObject({ schemaVersion: LOG_SCHEMA_VERSION, units: [{ mana: 18, magic: MAGE_STATS.magic }, {}] })
  })

  it('lists a cast on each foe in the spell’s range, and pays its action points and mana', () => {
    const engine = battle([MAGE, FAR_GOBLIN, { ...GOBLIN2, position: hex(7, 1) }], HIT_FOR_7)
    expect(nonMoves(engine)).toEqual([cast('goblin'), END_TURN])

    const events = engine.step(cast('goblin'))

    expect(events).toEqual([
      expect.objectContaining({
        type: 'cast',
        caster: 'mage',
        spell: 'magic_arrow',
        target: 'goblin',
        distance: 4,
        apCost: 4,
        apAfter: 4,
        manaCost: 3,
        manaAfter: 15,
        casterFacing: EAST,
        skill: 76,
        at: FAR_GOBLIN.position,
        outcomes: [
          {
            unit: 'goblin',
            attackRoll: 34,
            chance: 61,
            defenderAc: 15,
            hit: true,
            critical: false,
            fumble: false,
            image: false,
            damage: 7,
            warded: 0,
            half: false,
            healed: 0,
            hpBefore: 12,
            hpAfter: 5,
            status: null,
          },
        ],
      }),
    ])
    expect(unitOf(engine, 'mage')).toMatchObject({ ap: 4, mana: 15 })
    expect(unitOf(engine, 'goblin').hp).toBe(5)
    expect(formatEvent(events[0], NAMED)).toBe('Mage casts Magic Arrow on Goblin: rolls 34 (needs 61 or less) — HITS Goblin for 7 dmg.')
  })

  it('keeps what mana is left from turn to turn', () => {
    const engine = battle([MAGE, FAR_GOBLIN])
    engine.step(cast('goblin'))
    engine.step(cast('goblin'))
    expect(unitOf(engine, 'mage')).toMatchObject({ ap: 0, mana: 12 })
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(unitOf(engine, 'mage')).toMatchObject({ ap: 8, mana: 12 })
  })

  it('misses, fumbles and strikes critically as an attack does, with nothing for flank or arc', () => {
    // The cleric stands beside the goblin, whose back is to the mage: a blade would gain from both.
    const flanked = [MAGE, { ...CLERIC, position: hex(4, 1) }, { ...FAR_GOBLIN, facing: EAST }]
    const miss = battle(flanked, [0.3]).step(cast('goblin'))
    expect(miss).toMatchObject([{ outcomes: [{ attackRoll: 70, chance: 61, hit: false, fumble: false, damage: 0 }] }])
    expect(formatEvent(miss[0], NAMED)).toBe('Mage casts Magic Arrow on Goblin: rolls 70 (needs 61 or less) — MISSES Goblin.')

    const fumble = battle(flanked, [FUMBLE]).step(cast('goblin'))
    expect(fumble).toMatchObject([{ outcomes: [{ attackRoll: 100, hit: false, fumble: true }] }])
    expect(formatEvent(fumble[0], NAMED)).toBe('Mage casts Magic Arrow on Goblin: rolls 100 — fumbles the spell!')

    // A roll of 5 is within the mage's critical chance: 2d10, here a 3 and a 3.
    const critical = battle(flanked, [0.95, 0.2]).step(cast('goblin'))
    expect(critical[0]).toMatchObject({ outcomes: [{ attackRoll: 5, critical: true, damage: 6 }] })
    expect(formatEvent(critical[0], NAMED)).toBe(
      'Mage casts Magic Arrow on Goblin: rolls 5 (needs 61 or less) — HITS Goblin for 6 dmg (CRITICAL).',
    )
  })

  it('fells its target and wins the battle', () => {
    const engine = battle([MAGE, FAR_GOBLIN], KILL)
    expect(engine.step(cast('goblin')).map((e) => e.type)).toEqual(['cast', 'unit_down', 'battle_end'])
    expect(engine.getState()).toMatchObject({ phase: 'over', winner: 'player' })
  })

  it('provokes nothing, and ends a paid-for change of gear', () => {
    const engine = battle([MAGE, { ...GOBLIN, position: hex(2, 1) }])
    engine.step({ type: 'equip', unit: 'mage', stats: MAGE_STATS })
    expect(engine.equipCost('mage')).toBe(0)
    expect(engine.step(cast('goblin')).map((e) => e.type)).toEqual(['cast'])
    expect(engine.equipCost('mage')).toBe(EQUIP_AP_COST)
  })

  it('lists a cast for a unit with too few action points to attack', () => {
    const quick = { ...MAGE_STATS, attackApCost: 9, attackRange: 5 }
    const engine = battle([{ ...MAGE, stats: quick }, FAR_GOBLIN])
    expect(nonMoves(engine)).toEqual([cast('goblin'), END_TURN])
  })

  describe('refuses a cast', () => {
    const refused = (engine: BattleEngine, action: Action) => {
      expect(engine.legalActions()).not.toContainEqual(action)
      if (action.type === 'cast') expect(engine.previewCast(action.unit, action.spell, 'at' in action ? action.at : action.target)).toBeNull()
      expect(() => engine.step(action)).toThrow(/cannot cast \w+ at|cannot act now/)
    }
    const with_ = (magic: Partial<NonNullable<CombatantStats['magic']>>, stats: Partial<CombatantStats> = {}) => ({
      ...MAGE,
      stats: { ...MAGE_STATS, ...stats, magic: { ...MAGE_STATS.magic!, ...magic } },
    })

    it('with too little mana', () => {
      refused(battle([with_({ maxMana: 2 }), FAR_GOBLIN]), cast('goblin'))
      const engine = battle([with_({ maxMana: 5 }), FAR_GOBLIN])
      engine.step(cast('goblin'))
      refused(engine, cast('goblin'))
    })

    it('with too few action points', () => {
      refused(battle([with_({}, { actionPoints: 3 }), FAR_GOBLIN]), cast('goblin'))
    })

    it('out of range', () => {
      refused(battle([MAGE, { ...GOBLIN, position: hex(7, 1) }]), cast('goblin'))
    })

    it('on an ally', () => {
      refused(battle([MAGE, CLERIC, FAR_GOBLIN]), cast('cleric'))
    })

    it('on a fallen foe', () => {
      const engine = battle([MAGE, FAR_GOBLIN, { ...GOBLIN2, position: hex(5, 0) }], KILL)
      engine.step(cast('goblin'))
      refused(engine, cast('goblin'))
      expect(engine.legalActions()).toContainEqual(cast('goblin2'))
    })

    it('from a unit that knows no spell, or not that one', () => {
      refused(battle([{ ...MAGE, stats: WARRIOR_STATS }, FAR_GOBLIN]), cast('goblin'))
      refused(battle([with_({ spells: [] }), FAR_GOBLIN]), cast('goblin'))
    })

    it('out of turn', () => {
      const engine = battle([MAGE, FAR_GOBLIN])
      engine.step(END_TURN)
      refused(engine, cast('goblin'))
    })
  })

  it('previews the odds the cast is then rolled at', () => {
    const engine = battle([MAGE, FAR_GOBLIN], HIT_FOR_7)
    expect(engine.previewCast('mage', 'magic_arrow', 'goblin')).toEqual({
      apCost: 4,
      manaCost: 3,
      outcomes: [{ unit: 'goblin', hitChance: 0.61 }],
    })
    expect(engine.step(cast('goblin'))[0]).toMatchObject({ outcomes: [{ chance: 61 }] })
    // Armour takes the chance down, but never below 5 in 100.
    const armoured = battle([MAGE, { ...FAR_GOBLIN, stats: { ...GOBLIN_STATS, ac: 90 } }])
    expect(armoured.previewCast('mage', 'magic_arrow', 'goblin')?.outcomes[0].hitChance).toBe(0.05)
    // A spell pierces nothing, whatever the caster's weapon does.
    const piercing = battle([{ ...MAGE, stats: { ...MAGE_STATS, armorPierce: 50 } }, FAR_GOBLIN])
    expect(piercing.previewCast('mage', 'magic_arrow', 'goblin')?.outcomes[0].hitChance).toBe(0.61)
  })

  it('keeps the mana left within the maximum of new gear, and adds none', () => {
    const engine = battle([MAGE, FAR_GOBLIN])
    const equip = (magic?: CombatantStats['magic']): Action => ({
      type: 'equip',
      unit: 'mage',
      stats: { ...WARRIOR_STATS, name: 'Mage', ...(magic ? { magic } : {}) },
    })
    engine.step(equip({ ...MAGE_STATS.magic!, maxMana: 24 }))
    expect(unitOf(engine, 'mage').mana).toBe(18)
    engine.step(equip({ ...MAGE_STATS.magic!, maxMana: 12 }))
    expect(unitOf(engine, 'mage').mana).toBe(12)
    engine.step(equip())
    expect(unitOf(engine, 'mage').mana).toBe(0)
    engine.step(equip(MAGE_STATS.magic))
    expect(unitOf(engine, 'mage').mana).toBe(0)
  })

  it('replays exactly from its seed and its actions, casts included', () => {
    const run = () => {
      const engine = new BattleEngine({ board: WIDE, units: [MAGE, CLERIC, FAR_GOBLIN, GOBLIN2] }, { seed: 7 })
      const actions: Action[] = [cast('goblin'), cast('goblin2'), END_TURN, END_TURN, cast('goblin2'), move('mage', hex(2, 1))]
      for (const action of actions) if (engine.getState().phase !== 'over') engine.step(action)
      return engine.getLog()
    }
    expect(run()).toEqual(run())
    expect(run().filter((e) => e.type === 'cast')).toHaveLength(3)
  })
})

describe('BattleEngine spells of every kind', () => {
  const WIDE = { cols: 9, rows: 3 }
  const ALL_SPELLS = [...SPELL_IDS]
  const caster = (spells: SpellId[] = ALL_SPELLS, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    id: 'mage',
    side: 'player',
    stats: { ...WARRIOR_STATS, name: 'Mage', magic: { maxMana: 60, skill: 76, spells } },
    position: hex(1, 1),
    ...extra,
  })
  const goblinAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...GOBLIN, position, ...extra })
  const allyAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...CLERIC, position, ...extra })
  const battle = (units: UnitSetup[], rng: number[] = [0.66]) => new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
  const at = (spell: SpellId, centre: Hex): Action => ({ type: 'cast', unit: 'mage', spell, at: centre })
  const on = (spell: SpellId, target: string): Action => ({ type: 'cast', unit: 'mage', spell, target })
  const NAMED = { ...NAMES, mage: 'Mage' }
  const statusesOf = (engine: BattleEngine, id: string) => unitOf(engine, id).statuses

  describe('an area spell', () => {
    it('rolls to hit everyone in its area in roster order, allies included, and can hurt both (A4)', () => {
      // A Fireball centred one hex west of the goblin, the cleric beside it: every draw 0.66, a roll of 34 and 4s on the dice.
      const engine = battle([caster(['fireball']), allyAt(hex(5, 0)), goblinAt(hex(5, 1))])
      const events = engine.step(at('fireball', hex(4, 1)))
      expect(events.map((e) => e.type)).toEqual(['cast', 'unit_down', 'battle_end'])
      expect(events[0]).toMatchObject({
        target: null,
        at: hex(4, 1),
        outcomes: [
          { unit: 'cleric', attackRoll: 34, chance: 51, hit: true, damage: 12, hpAfter: 8 },
          { unit: 'goblin', attackRoll: 34, chance: 61, hit: true, damage: 12, hpAfter: 0 },
        ],
      })
      // A spell owes nothing to armour: the goblin's resistance takes nothing off. Fireball sears whoever it leaves standing.
      expect(formatEvent(events[0], NAMED)).toBe('Mage casts Fireball: HITS Cleric for 12 dmg, seared; HITS Goblin for 12 dmg.')
    })

    it('is not legal where its area holds no foe', () => {
      const engine = battle([caster(['fireball']), allyAt(hex(5, 0)), goblinAt(hex(5, 1))])
      const casts = engine.legalActions().filter((a) => a.type === 'cast')
      expect(casts).not.toContainEqual(at('fireball', hex(2, 0)))
      expect(casts).toContainEqual(at('fireball', hex(4, 1)))
      expect(casts.every((a) => 'at' in a)).toBe(true)
      expect(engine.previewCast('mage', 'fireball', hex(2, 0))).toBeNull()
      expect(() => engine.step(at('fireball', hex(2, 0)))).toThrow('cannot cast fireball at')
    })

    it('previews whom it would touch and the odds on each, allies included', () => {
      const engine = battle([caster(['fireball']), allyAt(hex(5, 0)), goblinAt(hex(5, 1))])
      expect(engine.previewCast('mage', 'fireball', hex(4, 1))).toEqual({
        apCost: 6,
        manaCost: 10,
        outcomes: [
          { unit: 'cleric', hitChance: 0.51 },
          { unit: 'goblin', hitChance: 0.61 },
        ],
      })
    })

    it('loses the battle when it fells the last of both sides', () => {
      const engine = battle([caster(['fireball'], { hp: 3 }), goblinAt(hex(2, 1))])
      const events = engine.step(at('fireball', hex(2, 1)))
      expect(events.map((e) => e.type)).toEqual(['cast', 'unit_down', 'unit_down', 'battle_end'])
      expect(engine.getState()).toMatchObject({ phase: 'over', winner: 'enemy' })
    })

    it('of a friendly spell touches only the caster’s side, and is centred on the caster', () => {
      const engine = battle([caster(['bless']), allyAt(hex(2, 1)), goblinAt(hex(3, 1)), allyAt(hex(7, 1), { id: 'far' })])
      expect(nonMoves(engine).filter((a) => a.type === 'cast')).toEqual([at('bless', hex(1, 1))])
      const [event] = engine.step(at('bless', hex(1, 1)))
      expect(event).toMatchObject({ outcomes: [{ unit: 'mage', attackRoll: null, hit: true }, { unit: 'cleric' }] })
      expect(formatEvent(event, NAMED)).toBe('Mage casts Bless: Mage and Cleric are blessed.')
      expect(statusesOf(engine, 'goblin')).toEqual([])
      expect(statusesOf(engine, 'far')).toEqual([])
    })
  })

  describe('a heal', () => {
    it('restores its dice to a wounded ally, never above its maximum, and rolls nothing to hit (A5)', () => {
      const engine = battle([caster(['heal']), allyAt(hex(3, 1), { hp: 3 }), goblinAt(hex(7, 1))])
      const [event] = engine.step(on('heal', 'cleric'))
      expect(event).toMatchObject({ outcomes: [{ unit: 'cleric', attackRoll: null, healed: 8, hpBefore: 3, hpAfter: 11 }] })
      expect(formatEvent(event, NAMED)).toBe('Mage casts Heal on Cleric: +8 (11 hp).')
      const nearlyWhole = battle([caster(['heal']), allyAt(hex(3, 1), { hp: 18 }), goblinAt(hex(7, 1))])
      expect(nearlyWhole.step(on('heal', 'cleric'))[0]).toMatchObject({ outcomes: [{ healed: 2, hpAfter: 20 }] })
    })

    it('is legal on the caster and a standing ally in range, not on a foe or the fallen', () => {
      const engine = battle([caster(['heal']), allyAt(hex(3, 1)), allyAt(hex(2, 0), { id: 'fallen', hp: 0 }), goblinAt(hex(4, 1))])
      expect(nonMoves(engine).filter((a) => a.type === 'cast')).toEqual([on('heal', 'mage'), on('heal', 'cleric')])
    })
  })

  describe('Sleep', () => {
    const asleep = () => {
      const engine = battle([caster(['sleep']), allyAt(hex(4, 1)), goblinAt(hex(5, 1))])
      engine.step(on('sleep', 'goblin'))
      return engine
    }

    it('takes the sleeper’s action points and its zone of control (A6)', () => {
      const engine = asleep()
      expect(statusesOf(engine, 'goblin')).toEqual([{ id: 'asleep', turnsLeft: 2 }])
      expect(unitOf(engine, 'goblin').reactionReady).toBe(false)
      expect(engine.previewMove('cleric', hex(4, 0))?.provokes).toEqual([])
      engine.step(END_TURN)
      expect(unitOf(engine, 'goblin').ap).toBe(0)
      expect(engine.legalActions()).toEqual([END_TURN])
    })

    it('makes the sleeper helpless, and any damage wakes it', () => {
      const engine = asleep()
      expect(engine.previewAttack('cleric', 'goblin')?.hitChance).toBe(0.8)
      const events = engine.step({ type: 'attack', unit: 'cleric', target: 'goblin' })
      expect(events.map((e) => e.type)).toEqual(['attack', 'status_end'])
      expect(events[0]).toMatchObject({ helpless: true, chance: 80, rolled: 8, damage: 7 })
      expect(events[1]).toMatchObject({ unit: 'goblin', status: 'asleep', reason: 'woke' })
      expect(formatEvent(events[1], NAMED)).toBe('Goblin wakes.')
    })

    it('wears off after two of the sleeper’s turns', () => {
      const engine = asleep()
      engine.step(END_TURN)
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
      engine.step(END_TURN)
      expect(unitOf(engine, 'goblin').ap).toBe(0)
      const events = engine.step(END_TURN)
      expect(events.map((e) => e.type)).toEqual(['status_end', 'end_turn'])
      expect(events[0]).toMatchObject({ unit: 'goblin', status: 'asleep', reason: 'expired' })
      engine.step(END_TURN)
      expect(unitOf(engine, 'goblin').ap).toBe(GOBLIN_STATS.actionPoints)
    })
  })

  it('poisons at the start of each of the poisoned unit’s turns, and can fell it then (A7)', () => {
    const engine = battle([caster(['death_cloud']), goblinAt(hex(5, 1))])
    engine.step(at('death_cloud', hex(5, 1)))
    expect(statusesOf(engine, 'goblin')).toEqual([{ id: 'poisoned', turnsLeft: 3 }])
    const first = engine.step(END_TURN)
    expect(first.map((e) => e.type)).toEqual(['end_turn', 'status_tick'])
    expect(first[1]).toMatchObject({ unit: 'goblin', status: 'poisoned', damage: 4, hpBefore: 12, hpAfter: 8 })
    expect(formatEvent(first[1], NAMED)).toBe('Goblin takes 4 from poison.')
    engine.step(END_TURN)
    engine.step(END_TURN)
    engine.step(END_TURN)
    const third = engine.step(END_TURN)
    expect(third.map((e) => e.type)).toEqual(['end_turn', 'status_tick', 'unit_down', 'battle_end'])
    expect(engine.getState()).toMatchObject({ phase: 'over', winner: 'player' })
  })

  describe('regeneration', () => {
    const troll = (extra: Partial<CombatantStats> = {}, hp?: number) =>
      goblinAt(hex(5, 1), { stats: { ...GOBLIN_STATS, maxHp: 30, regeneration: 3, ...extra }, hp })

    it('heals a regenerating unit as its side’s turn begins, never past its maximum', () => {
      const engine = battle([caster(['magic_arrow']), troll({}, 28)])
      const events = engine.step(END_TURN)
      expect(events.map((e) => e.type)).toEqual(['end_turn', 'regenerate'])
      expect(events[1]).toMatchObject({ unit: 'goblin', healed: 2, hpBefore: 28, hpAfter: 30 })
      expect(formatEvent(events[1], NAMED)).toBe('Goblin regenerates 2.')
      engine.step(END_TURN)
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
    })

    it('is stopped by acid while it lasts', () => {
      // A roll of 34 hits; a 6 on the d8, then 3 of acid as the goblin's turn begins.
      const engine = battle([caster(['acid_arrow']), troll()])
      engine.step(on('acid_arrow', 'goblin'))
      expect(unitOf(engine, 'goblin').hp).toBe(24)
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn', 'status_tick'])
      expect(unitOf(engine, 'goblin').hp).toBe(21)
    })

    it('is stopped by fire for the turn after', () => {
      const engine = battle([caster(['fireball']), troll()])
      engine.step(at('fireball', hex(5, 1)))
      expect(statusesOf(engine, 'goblin')).toEqual([{ id: 'seared', turnsLeft: 1 }])
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['status_end', 'end_turn'])
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn', 'regenerate'])
    })

    it('takes 2 points of resistance off while acid lasts', () => {
      const quick = { ...WARRIOR_STATS, name: 'Mage', attackApCost: 2, magic: { maxMana: 60, skill: 76, spells: ['acid_arrow' as const] } }
      const engine = battle([caster(['acid_arrow'], { position: hex(4, 1), stats: quick }), troll({ resistance: 5 })])
      expect(engine.previewAttack('mage', 'goblin')?.resistance).toBe(5)
      engine.step(on('acid_arrow', 'goblin'))
      expect(engine.previewAttack('mage', 'goblin')?.resistance).toBe(3)
    })
  })

  it('lets mirror images take three hits, drawing no damage dice for them, and the fourth hurt (A8)', () => {
    const quick = { ...GOBLIN_STATS, attackApCost: 2 }
    // Five draws: four rolls of 34, all within the goblin's 45%, then a 1 on its damage die.
    const engine = battle([caster(['mirror_image']), goblinAt(hex(2, 1), { stats: quick })], [0.66, 0.66, 0.66, 0.66, 0])
    engine.step(on('mirror_image', 'mage'))
    expect(statusesOf(engine, 'mage')).toEqual([{ id: 'mirrored', turnsLeft: 3, images: 3 }])
    engine.step(END_TURN)
    const strike = () => engine.step({ type: 'attack', unit: 'goblin', target: 'mage' })
    expect(strike()).toMatchObject([{ hit: true, image: true, damage: 0 }])
    expect(formatEvent(strike()[0], NAMED)).toContain('strikes an image of Mage')
    const third = strike()
    expect(third.map((e) => e.type)).toEqual(['attack', 'status_end'])
    expect(third[1]).toMatchObject({ status: 'mirrored', reason: 'spent' })
    expect(strike()).toMatchObject([{ hit: true, image: false, damage: 2, defenderHpAfter: 18 }])
  })

  it('counts a status laid on its unit’s own turn as its first, and refreshes it rather than stacking', () => {
    const engine = battle([caster(['bless', 'shield']), goblinAt(hex(7, 1))])
    engine.step(at('bless', hex(1, 1)))
    engine.step(on('shield', 'mage'))
    expect(statusesOf(engine, 'mage')).toEqual([
      { id: 'blessed', turnsLeft: 3 },
      { id: 'shielded', turnsLeft: 3 },
    ])
    expect(unitOf(engine, 'mage').ac).toBe(WARRIOR_STATS.ac)
    expect(engine.previewAttack('goblin', 'mage')).toBeNull()
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(statusesOf(engine, 'mage').map((s) => s.turnsLeft)).toEqual([2, 2])
    engine.step(at('bless', hex(1, 1)))
    expect(statusesOf(engine, 'mage').map((s) => s.turnsLeft)).toEqual([3, 2])
    engine.step(END_TURN)
    engine.step(END_TURN)
    const events = engine.step(END_TURN)
    expect(events.filter((e) => e.type === 'status_end')).toMatchObject([{ status: 'shielded', reason: 'expired' }])
    expect(formatEvent(events[0], NAMED)).toBe('Mage is no longer shielded.')
  })

  it('adds a status’s armour and chance to hit where both are rolled', () => {
    const engine = battle([caster(['shield', 'bless']), goblinAt(hex(2, 1))])
    engine.step(on('shield', 'mage'))
    engine.step(at('bless', hex(1, 1)))
    // The goblin's 70 against 25 armour and 15 more, from the front.
    engine.step(END_TURN)
    expect(engine.previewAttack('goblin', 'mage')?.hitChance).toBe(0.3)
    engine.step(END_TURN)
    // The mage's 75 and 10 against the goblin's 15.
    expect(engine.previewAttack('mage', 'goblin')?.hitChance).toBe(0.7)
  })

  it('changes action points at once on the unit’s own turn, and at the start of each of its turns', () => {
    const engine = battle([caster(['haste']), allyAt(hex(2, 1)), goblinAt(hex(7, 1))])
    engine.step(on('haste', 'cleric'))
    expect(unitOf(engine, 'cleric').ap).toBe(11)
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(unitOf(engine, 'cleric').ap).toBe(11)
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(unitOf(engine, 'cleric').ap).toBe(8)
  })

  it('chills its own side in a Frost Blast at once', () => {
    const engine = battle([caster(['frost_blast']), allyAt(hex(4, 1)), goblinAt(hex(5, 1))])
    engine.step(at('frost_blast', hex(5, 1)))
    expect(unitOf(engine, 'cleric')).toMatchObject({ ap: 5, statuses: [{ id: 'chilled', turnsLeft: 1 }] })
  })

  it('lays no status on a unit it fells, and a fallen unit loses its statuses', () => {
    const engine = battle([caster(['acid_arrow']), goblinAt(hex(5, 1), { hp: 2 })])
    const [event] = engine.step(on('acid_arrow', 'goblin'))
    expect(event).toMatchObject({ outcomes: [{ hpAfter: 0, status: null }] })
  })

  it('replays exactly, and plays on identically from a snapshot taken with statuses in force (A9)', () => {
    const tireless = caster()
    const units = [{ ...tireless, stats: { ...tireless.stats, actionPoints: 20 } }, allyAt(hex(2, 1)), goblinAt(hex(6, 1)), { ...GOBLIN2, position: hex(6, 0) }]
    const run = (snapAt: number | null) => {
      let engine = new BattleEngine({ board: WIDE, units }, { seed: 9 })
      const actions: Action[] = [on('sleep', 'goblin2'), at('death_cloud', hex(6, 1)), at('bless', hex(1, 1)), END_TURN, END_TURN]
      actions.forEach((action, i) => {
        if (i === snapAt) engine = BattleEngine.restore(JSON.parse(JSON.stringify(engine.snapshot())))
        if (engine.getState().phase !== 'over') engine.step(action)
      })
      const policy = mulberry32(1)
      for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
        engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng: policy }))
      }
      return engine.getLog()
    }
    const log = run(null)
    expect(log.some((e) => e.type === 'status_tick')).toBe(true)
    expect(run(null)).toEqual(log)
    expect(run(3)).toEqual(log)
  })
})

describe('BattleEngine elements, wards and monster spells', () => {
  const WIDE = { cols: 9, rows: 3 }
  const caster = (spells: SpellId[], extra: Partial<UnitSetup> = {}): UnitSetup => ({
    id: 'mage',
    side: 'player',
    stats: { ...WARRIOR_STATS, name: 'Mage', magic: { maxMana: 60, skill: 76, spells } },
    position: hex(1, 1),
    ...extra,
  })
  const goblinAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...GOBLIN, position, ...extra })
  const wardedGoblin = (position: Hex, wards: CombatantStats['wards'], extra: Partial<UnitSetup> = {}): UnitSetup =>
    goblinAt(position, { stats: { ...GOBLIN_STATS, wards }, ...extra })
  const allyAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...CLERIC, position, ...extra })
  /** Every draw 0.66 unless told otherwise: a roll of 34, a 4 on a d6, a 6 on a d8. */
  const battle = (units: UnitSetup[], rng: number[] = [0.66]) => new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
  const at = (spell: SpellId, centre: Hex): Action => ({ type: 'cast', unit: 'mage', spell, at: centre })
  const on = (spell: SpellId, target: string): Action => ({ type: 'cast', unit: 'mage', spell, target })
  const NAMED = { ...NAMES, mage: 'Mage' }

  describe('a ward', () => {
    it('takes its points off a hit of its element, recording what it stopped', () => {
      const engine = battle([caster(['flame_arrow']), wardedGoblin(hex(5, 1), { fire: 4 })])
      const [event] = engine.step(on('flame_arrow', 'goblin'))
      // 2d8, two 6s: 12, less 4.
      expect(event).toMatchObject({ drained: 0, outcomes: [{ hit: true, damage: 8, warded: 4, hpAfter: 4, status: { id: 'seared' } }] })
      expect(formatEvent(event, NAMED)).toBe(
        'Mage casts Flame Arrow on Goblin: rolls 34 (needs 61 or less) — HITS Goblin for 8 dmg (warded 4), seared.',
      )
    })

    it('stands against a critical hit after the dice are doubled', () => {
      const engine = battle([caster(['flame_arrow']), wardedGoblin(hex(5, 1), { fire: 20 }, { stats: { ...GOBLIN_STATS, maxHp: 40, wards: { fire: 20 } } })], [0.95, 0.66])
      const [event] = engine.step(on('flame_arrow', 'goblin'))
      // 4d8 of 6s: 24, less 20.
      expect(event).toMatchObject({ outcomes: [{ critical: true, damage: 4, warded: 20 }] })
    })

    it('stops a whole Fireball, and Seared is laid all the same', () => {
      const engine = battle([caster(['fireball']), wardedGoblin(hex(5, 1), { fire: 99 })])
      const [event] = engine.step(at('fireball', hex(5, 1)))
      expect(event).toMatchObject({ outcomes: [{ hit: true, damage: 0, warded: 12, hpBefore: 12, hpAfter: 12, status: { id: 'seared' } }] })
      expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'seared', turnsLeft: 1 }])
      expect(formatEvent(event, NAMED)).toBe('Mage casts Fireball: HITS Goblin for 0 dmg (warded 12), seared.')
    })

    it('leaves a spell of another element, or of none, as it was', () => {
      const frost = battle([caster(['frost_blast']), wardedGoblin(hex(5, 1), { fire: 99 })]).step(at('frost_blast', hex(5, 1)))
      expect(frost[0]).toMatchObject({ outcomes: [{ damage: 6, warded: 0 }] })
      const arrow = battle([caster(['magic_arrow']), wardedGoblin(hex(5, 1), { fire: 99, poison: 99 })]).step(on('magic_arrow', 'goblin'))
      expect(arrow[0]).toMatchObject({ outcomes: [{ damage: 7, warded: 0 }] })
      expect(formatEvent(arrow[0], NAMED)).toBe('Mage casts Magic Arrow on Goblin: rolls 34 (needs 61 or less) — HITS Goblin for 7 dmg.')
    })

    it('takes its points off each tick of a status of its element', () => {
      const engine = battle([caster(['death_cloud']), wardedGoblin(hex(5, 1), { poison: 3 })])
      engine.step(at('death_cloud', hex(5, 1)))
      const [, tick] = engine.step(END_TURN)
      // A 4 on the d6, less 3.
      expect(tick).toMatchObject({ type: 'status_tick', status: 'poisoned', damage: 1, warded: 3, hpBefore: 12, hpAfter: 11 })
      expect(formatEvent(tick, NAMED)).toBe('Goblin takes 1 from poison (warded 3).')
    })

    it('records no ward on an unwarded tick, and its line is as it was', () => {
      const engine = battle([caster(['death_cloud']), goblinAt(hex(5, 1))])
      engine.step(at('death_cloud', hex(5, 1)))
      const [, tick] = engine.step(END_TURN)
      expect(tick).toMatchObject({ damage: 4, warded: 0 })
      expect(formatEvent(tick, NAMED)).toBe('Goblin takes 4 from poison.')
    })

    it('lets a sleeper sleep on through a tick it stops whole', () => {
      const mage = caster(['sleep', 'death_cloud'])
      const engine = battle([{ ...mage, stats: { ...mage.stats, actionPoints: 20 } }, wardedGoblin(hex(5, 1), { poison: 6 }), { ...GOBLIN2, position: hex(8, 0) }])
      engine.step(on('sleep', 'goblin'))
      engine.step(at('death_cloud', hex(5, 1)))
      const events = engine.step(END_TURN)
      expect(events.map((e) => e.type)).toEqual(['end_turn', 'status_tick'])
      expect(events[1]).toMatchObject({ damage: 0, warded: 4, hpAfter: 12 })
      expect(unitOf(engine, 'goblin').statuses.map((s) => s.id)).toContain('asleep')
    })
  })

  describe('Drain Life', () => {
    // A roll of 34, then three 2s on the d6: 6 damage.
    const DRAIN_6 = [0.66, 0.3]

    it('heals its caster by half the damage dealt, rounded down', () => {
      const engine = battle([caster(['drain_life'], { hp: 10 }), goblinAt(hex(5, 1))], DRAIN_6)
      const [event] = engine.step(on('drain_life', 'goblin'))
      expect(event).toMatchObject({ drained: 3, outcomes: [{ damage: 6, hpAfter: 6 }] })
      expect(unitOf(engine, 'mage').hp).toBe(13)
      expect(formatEvent(event, NAMED)).toBe('Mage casts Drain Life on Goblin: rolls 34 (needs 61 or less) — HITS Goblin for 6 dmg and drains 3.')
    })

    it('heals no more than its caster had lost', () => {
      const engine = battle([caster(['drain_life'], { hp: 19 }), goblinAt(hex(5, 1))], DRAIN_6)
      expect(engine.step(on('drain_life', 'goblin'))[0]).toMatchObject({ drained: 1 })
      expect(unitOf(engine, 'mage').hp).toBe(20)
      const whole = battle([caster(['drain_life']), goblinAt(hex(5, 1))], DRAIN_6)
      const [event] = whole.step(on('drain_life', 'goblin'))
      expect(event).toMatchObject({ drained: 0 })
      expect(formatEvent(event, NAMED)).toBe('Mage casts Drain Life on Goblin: rolls 34 (needs 61 or less) — HITS Goblin for 6 dmg.')
    })

    it('drains only the hit points its target had left', () => {
      const engine = battle([caster(['drain_life'], { hp: 10 }), goblinAt(hex(5, 1), { hp: 2 })], DRAIN_6)
      expect(engine.step(on('drain_life', 'goblin'))[0]).toMatchObject({ drained: 1, outcomes: [{ damage: 6, hpAfter: 0 }] })
      expect(unitOf(engine, 'mage').hp).toBe(11)
    })

    it('drains nothing on a miss', () => {
      const engine = battle([caster(['drain_life'], { hp: 10 }), goblinAt(hex(5, 1))], [0.3])
      expect(engine.step(on('drain_life', 'goblin'))[0]).toMatchObject({ drained: 0, outcomes: [{ hit: false }] })
      expect(unitOf(engine, 'mage').hp).toBe(10)
    })
  })

  it('Web lays Webbed, and the webbed unit has 4 AP fewer on its next turn', () => {
    const engine = battle([caster(['web']), goblinAt(hex(5, 1))])
    const [event] = engine.step(at('web', hex(5, 1)))
    expect(event).toMatchObject({ outcomes: [{ unit: 'goblin', hit: true, damage: 0, warded: 0, status: { id: 'webbed', turnsLeft: 2 } }] })
    expect(formatEvent(event, NAMED)).toBe('Mage casts Web: Goblin is webbed.')
    engine.step(END_TURN)
    expect(unitOf(engine, 'goblin').ap).toBe(GOBLIN_STATS.actionPoints - 4)
  })

  it('Curse takes 15 off the chance to hit and 5 off armour class', () => {
    const engine = battle([caster(['curse']), goblinAt(hex(5, 1))])
    engine.step(on('curse', 'goblin'))
    const goblin = unitOf(engine, 'goblin')
    expect(goblin.statuses).toEqual([{ id: 'cursed', turnsLeft: 3 }])
    expect(effectiveStats({ stats: goblin, statuses: goblin.statuses })).toMatchObject({ toHit: GOBLIN_STATS.toHit - 15, ac: GOBLIN_STATS.ac - 5 })
  })

  it('Dark Shield lays Shielded on its caster', () => {
    const engine = battle([caster(['dark_shield']), goblinAt(hex(5, 1))])
    expect(nonMoves(engine).filter((a) => a.type === 'cast')).toEqual([on('dark_shield', 'mage')])
    const [event] = engine.step(on('dark_shield', 'mage'))
    expect(event).toMatchObject({ drained: 0, outcomes: [{ unit: 'mage', warded: 0, status: { id: 'shielded', turnsLeft: 3 } }] })
    expect(formatEvent(event, NAMED)).toBe('Mage casts Dark Shield: Mage is shielded.')
  })

  describe('Lightning Bolt', () => {
    const units = () => [caster(['lightning_bolt']), allyAt(hex(3, 1)), goblinAt(hex(5, 1)), { ...GOBLIN2, position: hex(8, 0) }]

    it('strikes everyone in a line six hexes long, both sides', () => {
      const engine = battle(units())
      const [event] = engine.step(at('lightning_bolt', hex(2, 1)))
      // 4d6 of 4s: 16 to each.
      expect(event).toMatchObject({
        target: null,
        at: hex(2, 1),
        outcomes: [
          { unit: 'cleric', hit: true, damage: 16, warded: 0, hpAfter: 4 },
          { unit: 'goblin', hit: true, damage: 16, warded: 0, hpAfter: 0 },
        ],
      })
      expect(formatEvent(event, NAMED)).toBe('Mage casts Lightning Bolt: HITS Cleric for 16 dmg; HITS Goblin for 16 dmg.')
    })

    it('is aimed 1 to 6 hexes from its caster, never at the caster’s own hex', () => {
      const engine = battle(units())
      const aims = engine
        .legalActions('mage')
        .filter((a) => a.type === 'cast' && a.spell === 'lightning_bolt')
        .map((a) => ('at' in a ? a.at : null)!)
      expect(aims).toContainEqual(hex(2, 1))
      expect(aims).toContainEqual(hex(7, 1))
      expect(aims).not.toContainEqual(hex(1, 1))
      expect(aims.map((h) => hexDistance(hex(1, 1), h)).every((d) => d >= 1 && d <= 6)).toBe(true)
      expect(aims).not.toContainEqual(hex(8, 1))
      expect(engine.previewCast('mage', 'lightning_bolt', hex(1, 1))).toBeNull()
      expect(() => engine.step(at('lightning_bolt', hex(1, 1)))).toThrow('cannot cast lightning_bolt at')
      expect(() => engine.step(at('lightning_bolt', hex(8, 1)))).toThrow('cannot cast lightning_bolt at')
    })

    it('a ward against lightning stands against it', () => {
      const engine = battle([caster(['lightning_bolt']), wardedGoblin(hex(5, 1), { lightning: 10 }), { ...GOBLIN2, position: hex(8, 0) }])
      const [event] = engine.step(at('lightning_bolt', hex(2, 1)))
      expect(event).toMatchObject({ outcomes: [{ unit: 'goblin', damage: 6, warded: 10 }] })
      expect(formatEvent(event, NAMED)).toBe('Mage casts Lightning Bolt: HITS Goblin for 6 dmg (warded 10).')
    })
  })
})

describe('BattleEngine snapshots', () => {
  const FIELD = { board: { cols: 8, rows: 5 }, units: [WARRIOR, CLERIC, { ...GOBLIN, position: hex(6, 1) }, { ...GOBLIN2, position: hex(6, 3) }] }

  /** Plays the battle out with the aggressive policy on both sides, from wherever the engine stands. */
  const playOut = (engine: BattleEngine, policyRng: () => number): readonly BattleEvent[] => {
    for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
      engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng: policyRng }))
    }
    return engine.getLog()
  }

  it('plays on from a snapshot exactly as the engine it was taken of, through JSON', () => {
    for (const stepsBefore of [0, 3, 9]) {
      const straight = new BattleEngine(FIELD, { seed: 11 })
      const saved = new BattleEngine(FIELD, { seed: 11 })
      const policy = { straight: mulberry32(5), saved: mulberry32(5) }
      for (let i = 0; i < stepsBefore; i++) {
        for (const [engine, rng] of [[straight, policy.straight], [saved, policy.saved]] as const) {
          engine.step(POLICIES.aggressive({ state: engine.getState(), legal: engine.legalActions(), rng }))
        }
      }
      const json = JSON.stringify({ engine: saved.snapshot(), policy: policy.saved.state() })
      const { engine, policy: policyState } = JSON.parse(json)
      const restored = BattleEngine.restore(engine)
      expect(restored.getState()).toEqual(straight.getState())
      expect(restored.legalActions()).toEqual(straight.legalActions())
      const log = playOut(restored, mulberry32(policyState))
      expect(log).toEqual(playOut(straight, policy.straight))
      expect(log.at(-1)?.type).toBe('battle_end')
      expect(log.map((e) => e.seq)).toEqual(log.map((_, i) => i))
    }
  })

  it('records no second battle_start and starts no turn over', () => {
    const engine = new BattleEngine(DUEL, { seed: 3 })
    engine.step({ type: 'move', unit: 'warrior', to: hex(0, 1) })
    const restored = BattleEngine.restore(engine.snapshot())
    expect(restored.getLog()).toEqual(engine.getLog())
    expect(restored.getLog().filter((e) => e.type === 'battle_start')).toHaveLength(1)
    expect(restored.getState()).toEqual(engine.getState())
    expect(restored.getState().units.find((u) => u.id === 'warrior')?.ap).toBe(WARRIOR_STATS.actionPoints - 1)
  })

  it('shares nothing with the engine it was taken of', () => {
    const engine = new BattleEngine(DUEL, { seed: 3 })
    const snapshot = engine.snapshot()
    engine.step({ type: 'move', unit: 'warrior', to: hex(0, 1) })
    expect(snapshot.events).toHaveLength(1)
    expect(snapshot.units[0].position).toEqual(hex(1, 1))
    const restored = BattleEngine.restore(snapshot)
    restored.step(END_TURN)
    expect(snapshot.phase).toBe('player')
  })

  it('cannot be taken of an engine given its own rng', () => {
    expect(() => new BattleEngine(DUEL, { rng: sequence([0.5]) }).snapshot()).toThrow('cannot be snapshotted')
  })
})

describe('areaTouches', () => {
  const unit = (id: string, side: 'player' | 'enemy', q: number, r: number, hp = 5) => ({
    id,
    side,
    hp,
    position: hex(q, r),
  })
  const caster = unit('caster', 'player', 0, 0)
  const units = [
    unit('far', 'enemy', 5, 0),
    caster,
    unit('ally', 'player', 2, 0),
    unit('foe', 'enemy', 1, 1),
    unit('dead', 'enemy', 1, 0, 0),
    unit('off', 'enemy', 0, 3),
  ]
  const ids = (touched: { id: string }[]) => touched.map((u) => u.id)

  it('touches the standing units on a cone, both sides when hostile, in roster order', () => {
    const cone = { shape: 'cone', range: 2 } as const
    expect(ids(areaTouches(units, caster, cone, hex(1, 0), true))).toEqual(['ally', 'foe'])
    expect(ids(areaTouches(units, caster, { shape: 'cone', range: 6 }, hex(1, 0), true))).toEqual(['far', 'ally', 'foe'])
  })

  it("touches on a burst exactly the standing units on areaOf's hexes, by distance (stage 10 step 07)", () => {
    const around = Array.from({ length: 81 }, (_, i) => unit(`u${i}`, i % 2 ? 'enemy' : 'player', (i % 9) - 4, Math.floor(i / 9) - 4, i % 7 ? 5 : 0))
    for (const radius of [0, 1, 2, 3]) {
      for (const at of [hex(0, 0), hex(2, -1), hex(-3, 4)]) {
        const covered = new Set(areaOf('burst', caster.position, at, 9, radius).map(hexKey))
        for (const hostile of [true, false]) {
          const expected = around.filter((u) => u.hp > 0 && covered.has(hexKey(u.position)) && (hostile || u.side === caster.side))
          expect(ids(areaTouches(around, caster, { shape: 'burst', range: 9, radius }, at, hostile))).toEqual(ids(expected))
        }
      }
    }
  })

  it('touches the standing units on a line, the caster excluded', () => {
    const line = { shape: 'line', range: 5 } as const
    expect(ids(areaTouches(units, caster, line, hex(1, 0), true))).toEqual(['far', 'ally'])
  })

  it('touches only the caster\'s side when not hostile', () => {
    const line = { shape: 'line', range: 5 } as const
    expect(ids(areaTouches(units, caster, line, hex(1, 0), false))).toEqual(['ally'])
    expect(ids(areaTouches(units, caster, { shape: 'burst', range: 4, radius: 2 }, hex(1, 0), false))).toEqual([
      'caster',
      'ally',
    ])
  })

  it('touches a burst\'s units within the radius of the aim', () => {
    expect(ids(areaTouches(units, caster, { shape: 'burst', range: 4, radius: 1 }, hex(1, 0), true))).toEqual([
      'caster',
      'ally',
      'foe',
    ])
  })
})

describe('BattleEngine strike routines and recharge', () => {
  const WIDE = { cols: 9, rows: 3 }
  const TROLL: UnitSetup = { id: 'troll', side: 'enemy', stats: TROLL_STATS, position: hex(2, 1) }
  const SPIDER_STATS: CombatantStats = { ...GOBLIN_STATS, name: 'Spider', attackApCost: 4, abilities: ['spider_bite'] }
  const SPIDER: UnitSetup = { id: 'spider', side: 'enemy', stats: SPIDER_STATS, position: hex(2, 1) }
  const playerAt = (id: string, position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...WARRIOR, id, position, ...extra })
  /** Every draw 0.66 unless told otherwise: a roll of 34, a 3 on a d4, a 4 on a d6. Starts on the enemy's turn. */
  const enemyTurn = (units: UnitSetup[], rng: number[] = [0.66]) => {
    const engine = new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
    engine.step(END_TURN)
    return engine
  }
  const claws = (target: string, unit = 'troll'): Action => ({ type: 'ability', unit, ability: 'troll_claws', target })
  const bite = (target: string): Action => ({ type: 'ability', unit: 'spider', ability: 'spider_bite', target })
  const NAMED = { ...NAMES, troll: 'Troll', spider: 'Spider', zed: 'Zed' }

  it('is logged under schema version 27 (stage 11 step 03, `immune` on attack events and outcomes; 26 was skill trees step 17, the traits on attack events; 25 was skill trees step 09; 24 stage 6 step 09, battle_start meta party and role; 23 stage 4 step 05, AttackEvent.bonus)', () => {
    expect(LOG_SCHEMA_VERSION).toBe(27)
  })

  it('makes one attack per strike, the first carrying the ability’s AP and the rest none', () => {
    const engine = enemyTurn([WARRIOR, TROLL])
    const events = engine.step(claws('warrior'))
    expect(events.map((e) => e.type)).toEqual(['attack', 'attack'])
    // A roll of 34 within the Troll's 40% against the Warrior; a 3 on the d4, +2.
    const strike = { attacker: 'troll', defender: 'warrior', ability: 'troll_claws', strike: 'Claw', opportunity: false, weapon: 'Claws', melee: true }
    expect(events[0]).toMatchObject({ ...strike, apCost: 8, apAfter: 0, hit: true, damageDice: TROLL_STATS.damage, rolled: 5, damage: 5, defenderHpAfter: 15 })
    expect(events[1]).toMatchObject({ ...strike, apCost: 0, apAfter: 0, hit: true, rolled: 5, damage: 5, defenderHpAfter: 10 })
    expect(events[0]).not.toHaveProperty('status')
    expect(unitOf(engine, 'troll').ap).toBe(0)
  })

  it('adds the unit’s ability damage bonus to each strike’s dice', () => {
    const engine = enemyTurn([WARRIOR, { ...TROLL, stats: { ...TROLL_STATS, abilityDamageBonus: 2 } }])
    const events = engine.step(claws('warrior')) as AttackEvent[]
    expect(events.map((e) => [e.damageDice, e.rolled])).toEqual([
      [{ count: 1, sides: 4, bonus: 4 }, 7],
      [{ count: 1, sides: 4, bonus: 4 }, 7],
    ])
  })

  it('leaves a plain attack and a free attack without the strike fields', () => {
    const engine = enemyTurn([WARRIOR, TROLL])
    const [event] = engine.step({ type: 'attack', unit: 'troll', target: 'warrior' })
    expect(Object.keys(event)).not.toEqual(expect.arrayContaining(['ability']))
    expect(event).not.toHaveProperty('strike')
    expect(event).not.toHaveProperty('status')
  })

  it('names the strike’s verb in the log line', () => {
    const engine = enemyTurn([WARRIOR, TROLL])
    const [first] = engine.step(claws('warrior'))
    expect(formatEvent(first, NAMED)).toBe('Troll claws Warrior: rolls 34 (needs 40 or less) — HITS Warrior for 5 dmg.')
  })

  it('lays the Venom Bite’s poison on a hit that leaves the target standing, and records it', () => {
    const engine = enemyTurn([WARRIOR, SPIDER])
    const events = engine.step(bite('warrior')) as AttackEvent[]
    expect(events.map((e) => [e.strike, e.damage, e.status])).toEqual([
      ['Bite', 6, undefined],
      ['Venom Bite', 6, { id: 'poisoned', turnsLeft: 3 }],
    ])
    expect(unitOf(engine, 'warrior').statuses).toEqual([{ id: 'poisoned', turnsLeft: 3 }])
    expect(formatEvent(events[1], NAMED)).toBe('Spider bites Warrior: rolls 34 (needs 45 or less) — HITS Warrior for 6 dmg, poisoned.')
  })

  it('lays no poison on a miss, nor on a bite that fells the target', () => {
    // The second roll is a 100.
    const missed = enemyTurn([WARRIOR, SPIDER], [0.66, 0.66, 0])
    const events = missed.step(bite('warrior')) as AttackEvent[]
    expect(events[1]).toMatchObject({ strike: 'Venom Bite', hit: false })
    expect(events[1]).not.toHaveProperty('status')
    expect(unitOf(missed, 'warrior').statuses).toEqual([])

    const felled = enemyTurn([playerAt('warrior', hex(1, 1), { hp: 8 }), playerAt('cleric', hex(7, 1)), SPIDER])
    const fell = felled.step(bite('warrior'))
    expect(fell.map((e) => e.type)).toEqual(['attack', 'attack', 'unit_down'])
    expect(fell[1]).not.toHaveProperty('status')
  })

  it('turns a strike whose target has fallen on the nearest standing foe in reach, the lowest id on a tie', () => {
    // Zed stands before the cleric in the roster; both are beside the Troll.
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { hp: 3 }), playerAt('zed', hex(3, 1)), playerAt('cleric', hex(2, 2)), TROLL])
    const events = engine.step(claws('warrior'))
    expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down', 'attack'])
    expect(events[2]).toMatchObject({ defender: 'cleric', strike: 'Claw', apCost: 0 })
  })

  it('turns a ranged routine on the nearest foe before a lower id further off', () => {
    const reaching = { ...TROLL, stats: { ...TROLL_STATS, attackRange: 3 } }
    const engine = enemyTurn([playerAt('warrior', hex(3, 1), { hp: 3 }), playerAt('cleric', hex(5, 1)), playerAt('zed', hex(4, 1)), reaching])
    const events = engine.step(claws('warrior'))
    expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down', 'attack'])
    expect(events[2]).toMatchObject({ defender: 'zed' })
  })

  it('makes no further strike, and logs nothing for it, with no foe left in reach', () => {
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { hp: 3 }), playerAt('cleric', hex(7, 1)), TROLL])
    expect(engine.step(claws('warrior')).map((e) => e.type)).toEqual(['attack', 'unit_down'])
    expect(engine.getState().phase).toBe('enemy')
  })

  it('stops a routine when the battle ends', () => {
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { hp: 3 }), TROLL])
    expect(engine.step(claws('warrior')).map((e) => e.type)).toEqual(['attack', 'unit_down', 'battle_end'])
  })

  it('lets the first melee strike on a side turn the defender, and the second find it turned', () => {
    // The Warrior faces east; the Troll comes at its back from the west.
    const engine = enemyTurn([WARRIOR, { ...TROLL, position: hex(0, 1) }])
    const events = engine.step(claws('warrior')) as AttackEvent[]
    expect(events.map((e) => [e.defenderTurned, e.arc])).toEqual([
      [true, 'front'],
      [false, 'front'],
    ])
    expect(unitOf(engine, 'warrior').turnReady).toBe(false)
  })

  it('lists a routine at each foe in reach after the unit’s casts, and not without the AP', () => {
    const caster = { ...TROLL, stats: { ...TROLL_STATS, magic: { maxMana: 10, skill: 60, spells: ['magic_arrow' as const] } } }
    const engine = enemyTurn([WARRIOR, playerAt('cleric', hex(2, 2)), playerAt('zed', hex(8, 1)), caster])
    expect(nonMoves(engine, 'troll')).toEqual([
      { type: 'attack', unit: 'troll', target: 'warrior' },
      { type: 'attack', unit: 'troll', target: 'cleric' },
      { type: 'cast', unit: 'troll', spell: 'magic_arrow', target: 'warrior' },
      { type: 'cast', unit: 'troll', spell: 'magic_arrow', target: 'cleric' },
      claws('warrior'),
      claws('cleric'),
      END_TURN,
    ])
    engine.step({ type: 'attack', unit: 'troll', target: 'warrior' })
    expect(nonMoves(engine, 'troll').filter((a) => a.type === 'ability')).toEqual([])
    expect(() => engine.step(claws('warrior'))).toThrow('troll cannot use troll_claws on warrior')
  })

  it('refuses a routine at a foe out of reach, or by a unit without the ability', () => {
    const engine = enemyTurn([WARRIOR, playerAt('zed', hex(7, 1)), TROLL, { ...GOBLIN, position: hex(1, 0) }])
    expect(() => engine.step(claws('zed'))).toThrow('troll cannot use troll_claws on zed')
    expect(() => engine.step(claws('warrior', 'goblin'))).toThrow('goblin cannot use troll_claws on warrior')
  })

  it('keeps an ability of no recharge listed while the AP allow, and records nothing recharging', () => {
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { stats: { ...WARRIOR_STATS, maxHp: 60 } }), TROLL])
    for (let turn = 0; turn < 2; turn++) {
      expect(nonMoves(engine, 'troll')).toContainEqual(claws('warrior'))
      engine.step(claws('warrior'))
      expect(unitOf(engine, 'troll').recharging).toEqual({})
      engine.step(END_TURN)
      engine.step(END_TURN)
    }
  })

  it('recharges the spider’s bite: not again the same turn, ready again as its side’s next turn begins', () => {
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { stats: { ...WARRIOR_STATS, maxHp: 60 } }), SPIDER])
    expect(unitOf(engine, 'spider').recharging).toEqual({})
    engine.step(bite('warrior'))
    expect(unitOf(engine, 'spider')).toMatchObject({ ap: 4, recharging: { spider_bite: 1 } })
    expect(nonMoves(engine, 'spider')).toEqual([{ type: 'attack', unit: 'spider', target: 'warrior' }, END_TURN])
    expect(() => engine.step(bite('warrior'))).toThrow('spider cannot use spider_bite on warrior')
    engine.step(END_TURN)
    // The player's turn begins: the spider's counter waits for its own side's.
    expect(unitOf(engine, 'spider').recharging).toEqual({ spider_bite: 1 })
    engine.step(END_TURN)
    expect(unitOf(engine, 'spider').recharging).toEqual({})
    expect(nonMoves(engine, 'spider')).toContainEqual(bite('warrior'))
  })

  it('counts a recharge down as its side’s turn begins, with its regeneration', () => {
    // A wounded troll that bites as the spider does, so that it regenerates.
    const slow = { ...TROLL, stats: { ...TROLL_STATS, abilities: ['spider_bite' as const] }, hp: 10 }
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { stats: { ...WARRIOR_STATS, maxHp: 60 } }), slow])
    engine.step({ type: 'ability', unit: 'troll', ability: 'spider_bite', target: 'warrior' })
    expect(unitOf(engine, 'troll').recharging).toEqual({ spider_bite: 1 })
    engine.step(END_TURN)
    const events = engine.step(END_TURN)
    expect(events.map((e) => e.type)).toEqual(['end_turn', 'regenerate'])
    expect(unitOf(engine, 'troll').recharging).toEqual({})
  })

  it('counts a sleeper’s recharge down too', () => {
    const mage: UnitSetup = playerAt('mage', hex(6, 1), { stats: { ...WARRIOR_STATS, name: 'Mage', magic: { maxMana: 20, skill: 76, spells: ['sleep'] } } })
    const engine = enemyTurn([playerAt('warrior', hex(1, 1), { stats: { ...WARRIOR_STATS, maxHp: 60 } }), mage, SPIDER])
    engine.step(bite('warrior'))
    engine.step(END_TURN)
    engine.step({ type: 'cast', unit: 'mage', spell: 'sleep', target: 'spider' })
    expect(unitOf(engine, 'spider').statuses).toContainEqual({ id: 'asleep', turnsLeft: 2 })
    engine.step(END_TURN)
    expect(unitOf(engine, 'spider')).toMatchObject({ ap: 0, recharging: {} })
  })

  it('keeps what is recharging through a snapshot, and plays on identically', () => {
    const field = {
      board: { cols: 8, rows: 5 },
      units: [
        playerAt('warrior', hex(1, 1), { stats: { ...WARRIOR_STATS, maxHp: 40 } }),
        playerAt('cleric', hex(1, 3)),
        { ...SPIDER, position: hex(2, 1) },
        { ...TROLL, position: hex(2, 3) },
      ],
    }
    const play = (engine: BattleEngine, rng: () => number) => {
      for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
        engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng }))
      }
      return engine.getLog()
    }
    const straight = new BattleEngine(field, { seed: 4 })
    straight.step(END_TURN)
    straight.step(bite('warrior'))
    expect(unitOf(straight, 'spider').recharging).toEqual({ spider_bite: 1 })
    const restored = BattleEngine.restore(JSON.parse(JSON.stringify(straight.snapshot())))
    expect(unitOf(restored, 'spider').recharging).toEqual({ spider_bite: 1 })
    expect(restored.legalActions()).toEqual(straight.legalActions())
    const log = play(restored, () => 0)
    expect(log).toEqual(play(straight, () => 0))
    expect(log.some((e) => e.type === 'attack' && e.ability === 'troll_claws')).toBe(true)
  })
})

describe('BattleEngine area abilities', () => {
  const WIDE = { cols: 9, rows: 3 }
  const SALAMANDER_STATS: CombatantStats = { ...GOBLIN_STATS, name: 'Salamander', toHit: 80, abilities: ['fire_spit'] }
  // At (3,1), west of it the warrior's (2,1): a cone of 2 aimed there is (2,1), then (1,1), (1,2) and (2,0).
  const SALAMANDER: UnitSetup = { id: 'salamander', side: 'enemy', stats: SALAMANDER_STATS, position: hex(3, 1) }
  const SPIDER_STATS: CombatantStats = { ...GOBLIN_STATS, name: 'Spider', toHit: 80, abilities: ['spider_web'] }
  const SPIDER: UnitSetup = { id: 'spider', side: 'enemy', stats: SPIDER_STATS, position: hex(6, 1) }
  const BOLTER: UnitSetup = { id: 'bolter', side: 'enemy', stats: { ...SALAMANDER_STATS, name: 'Bolter', abilities: ['test_bolt' as AbilityId] }, position: hex(5, 1) }
  const playerAt = (id: string, position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...WARRIOR, id, position, ...extra })
  const goblinAt = (id: string, position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...GOBLIN, id, position, ...extra })
  /** Every draw 0.66 unless told otherwise: a roll of 34, a 4 on a d6. Starts on the enemy's turn. */
  const enemyTurn = (units: UnitSetup[], rng: number[] = [0.66]) => {
    const engine = new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
    engine.step(END_TURN)
    return engine
  }
  const spit = (at: Hex, unit = 'salamander'): Action => ({ type: 'ability', unit, ability: 'fire_spit', at })
  const web = (at: Hex): Action => ({ type: 'ability', unit: 'spider', ability: 'spider_web', at })
  const NAMED = { ...NAMES, salamander: 'Salamander', spider: 'Spider', bolter: 'Bolter', mage: 'Mage', zed: 'Zed' }
  const WEST_OF = hex(2, 1)
  /** A roll of 80: over the Salamander's 55% against the Warrior. */
  const MISS = 0.2
  const onBoard = (h: Hex) => {
    const col = h.q + (h.r - (h.r & 1)) / 2
    return h.r >= 0 && h.r < WIDE.rows && col >= 0 && col < WIDE.cols
  }

  // A line with damage and no half on a miss exists only here, to try the rules no listed ability exercises.
  const TEST_BOLT: Ability = {
    name: 'Test Bolt', verb: 'bolts', description: 'A test line.', apCost: 4, recharge: 0,
    area: { shape: 'line', range: 3, damage: { count: 1, sides: 6, bonus: 0 }, halfOnMiss: false },
  }
  beforeAll(() => {
    ;(ABILITIES as Record<string, Ability>).test_bolt = TEST_BOLT
  })
  afterAll(() => {
    delete (ABILITIES as Record<string, Ability>).test_bolt
  })

  it('touches every unit on a cone’s hexes, both sides, the user excluded, in roster order', () => {
    const engine = enemyTurn([
      playerAt('warrior', WEST_OF),
      goblinAt('goblin', hex(2, 0)),
      playerAt('cleric', hex(1, 2)),
      SALAMANDER,
      playerAt('zed', hex(5, 1)),
    ], [MISS])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    expect(event.type).toBe('ability')
    expect(event.shape).toBe('cone')
    expect(event.hexes).toEqual([hex(2, 1), hex(1, 1), hex(1, 2), hex(2, 0)])
    expect(event.outcomes.map((o) => o.unit)).toEqual(['warrior', 'goblin', 'cleric'])
  })

  it('touches the units on a line and a burst, with only the board’s hexes recorded', () => {
    const line = enemyTurn([playerAt('warrior', hex(4, 1)), playerAt('cleric', hex(2, 1)), playerAt('zed', hex(1, 1)), BOLTER], [MISS])
    const [bolt] = line.step({ type: 'ability', unit: 'bolter', ability: 'test_bolt' as AbilityId, at: hex(4, 1) }) as AbilityEvent[]
    expect(bolt.hexes).toEqual([hex(4, 1), hex(3, 1), hex(2, 1)])
    expect(bolt.outcomes.map((o) => o.unit)).toEqual(['warrior', 'cleric'])

    // A burst of 1 on the top row: the three hexes above it are off the board.
    const burst = enemyTurn([playerAt('warrior', hex(3, 0)), playerAt('cleric', hex(2, 1)), playerAt('zed', hex(4, 1)), SPIDER], [MISS])
    const [webbed] = burst.step(web(hex(3, 0))) as AbilityEvent[]
    expect(webbed.hexes).toEqual(areaOf('burst', hex(6, 1), hex(3, 0), 4, 1).filter(onBoard))
    expect(webbed.hexes).toHaveLength(5)
    expect(webbed.outcomes.map((o) => o.unit)).toEqual(['warrior', 'cleric'])
  })

  it('pays its AP and starts its recharge, turns the user to its aim and records the distance and skill', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF), SALAMANDER], [MISS])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    expect(event).toMatchObject({ unit: 'salamander', ability: 'fire_spit', at: WEST_OF, distance: 1, apCost: 4, apAfter: 4, facing: WEST, skill: 80 })
    expect(unitOf(engine, 'salamander')).toMatchObject({ ap: 4, facing: WEST, recharging: { fire_spit: 2 } })
  })

  it('deals the dice and the ability damage bonus on a hit, with nothing off for resistance, and lays its status', () => {
    const engine = enemyTurn([
      playerAt('warrior', WEST_OF, { stats: { ...WARRIOR_STATS, resistance: 4 } }),
      { ...SALAMANDER, stats: { ...SALAMANDER_STATS, abilityDamageBonus: 1 } },
    ])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    // A roll of 34 within 55%; 4 + 4 + 4 + 4 on the dice, +2, +1.
    expect(event.outcomes).toEqual([
      {
        unit: 'warrior', attackRoll: 34, chance: 55, defenderAc: 25, hit: true, critical: false, fumble: false, image: false,
        damage: 19, warded: 0, half: false, healed: 0, hpBefore: 20, hpAfter: 1, status: { id: 'seared', turnsLeft: 1 },
      },
    ])
    expect(formatEvent(event, NAMED)).toBe('Salamander spits fire: HITS Warrior for 19 dmg, seared.')
  })

  it('deals half the dice, rounded down, on a miss with halfOnMiss, and lays nothing', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF), { ...SALAMANDER, stats: { ...SALAMANDER_STATS, abilityDamageBonus: 1 } }], [MISS, 0.66])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    // 16 on the dice, +2, +1, halved.
    expect(event.outcomes[0]).toMatchObject({ hit: false, half: true, damage: 9, hpAfter: 11, status: null })
    expect(unitOf(engine, 'warrior').statuses).toEqual([])
    expect(formatEvent(event, NAMED)).toBe('Salamander spits fire: MISSES Warrior, 9 dmg (half).')
  })

  it('deals half the dice on a fumble too, a fumble being a miss', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF), SALAMANDER], [0.01, 0.66])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    expect(event.outcomes[0]).toMatchObject({ attackRoll: 99, fumble: true, hit: false, half: true, damage: 9, hpAfter: 11, status: null })
  })

  it('deals nothing on a miss without halfOnMiss, drawing no dice for it', () => {
    // The warrior is missed; the cleric's roll is the next draw, a 34 that hits, then a 4.
    const engine = enemyTurn([playerAt('warrior', hex(4, 1)), playerAt('cleric', hex(3, 1)), BOLTER], [MISS, 0.66])
    const [event] = engine.step({ type: 'ability', unit: 'bolter', ability: 'test_bolt' as AbilityId, at: hex(4, 1) }) as AbilityEvent[]
    expect(event.outcomes.map((o) => [o.unit, o.hit, o.half, o.damage])).toEqual([
      ['warrior', false, false, 0],
      ['cleric', true, false, 4],
    ])
  })

  it('cuts its element by a ward, recording the points stopped, and still lays its status', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF, { stats: { ...WARRIOR_STATS, wards: { fire: 99 } } }), SALAMANDER])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    expect(event.outcomes[0]).toMatchObject({ hit: true, damage: 0, warded: 18, hpAfter: 20, status: { id: 'seared', turnsLeft: 1 } })
    expect(formatEvent(event, NAMED)).toBe('Salamander spits fire: HITS Warrior for 0 dmg (warded 18), seared.')
  })

  it('cuts a half miss by its ward too', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF, { stats: { ...WARRIOR_STATS, wards: { fire: 2 } } }), SALAMANDER], [MISS, 0.66])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    expect(event.outcomes[0]).toMatchObject({ hit: false, half: true, damage: 7, warded: 2 })
    expect(formatEvent(event, NAMED)).toBe('Salamander spits fire: MISSES Warrior, 7 dmg (warded 2) (half).')
  })

  it('doubles the dice on a critical, and fells and ends the battle as a cast does', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF), SALAMANDER], [0.99, 0.66])
    const events = engine.step(spit(WEST_OF))
    expect(events.map((e) => e.type)).toEqual(['ability', 'unit_down', 'battle_end'])
    // Eight dice of 4, +2.
    expect((events[0] as AbilityEvent).outcomes[0]).toMatchObject({ critical: true, damage: 34, hpAfter: 0, status: null })
    expect(engine.getState().winner).toBe('enemy')
  })

  it('puts a critical and a ward in one pair of brackets', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF, { stats: { ...WARRIOR_STATS, maxHp: 40, wards: { fire: 5 } } }), SALAMANDER], [0.99, 0.66])
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    expect(formatEvent(event, NAMED)).toBe('Salamander spits fire: HITS Warrior for 29 dmg (CRITICAL, warded 5), seared.')
  })

  it('strikes a mirror image on a hit, drawing no dice for it', () => {
    const MAGE: UnitSetup = playerAt('mage', WEST_OF, { stats: { ...WARRIOR_STATS, name: 'Mage', magic: { maxMana: 18, skill: 76, spells: ['mirror_image'] } } })
    const engine = new BattleEngine({ board: WIDE, units: [MAGE, playerAt('cleric', hex(1, 1)), SALAMANDER] }, { rng: sequence([0.66, MISS, 0.66]) })
    engine.step({ type: 'cast', unit: 'mage', spell: 'mirror_image', target: 'mage' })
    engine.step(END_TURN)
    const [event] = engine.step(spit(WEST_OF)) as AbilityEvent[]
    // The cleric's roll and dice follow the mage's roll at once: 80 misses, then 18 halved.
    expect(event.outcomes.map((o) => [o.unit, o.hit, o.image, o.damage])).toEqual([
      ['mage', true, true, 0],
      ['cleric', false, false, 9],
    ])
    expect(unitOf(engine, 'mage').statuses).toEqual([{ id: 'mirrored', turnsLeft: 2, images: 2 }])
  })

  it('wakes a sleeper it hurts, as a cast does', () => {
    const MAGE: UnitSetup = playerAt('mage', hex(6, 1), { stats: { ...WARRIOR_STATS, name: 'Mage', magic: { maxMana: 18, skill: 76, spells: ['sleep'] } } })
    const engine = new BattleEngine(
      { board: WIDE, units: [MAGE, playerAt('warrior', WEST_OF), goblinAt('goblin', hex(2, 0), { stats: { ...GOBLIN_STATS, maxHp: 30 } }), SALAMANDER] },
      { rng: sequence([0.66]) },
    )
    engine.step({ type: 'cast', unit: 'mage', spell: 'sleep', target: 'goblin' })
    engine.step(END_TURN)
    expect(unitOf(engine, 'goblin').statuses.map((s) => s.id)).toEqual(['asleep'])
    const events = engine.step(spit(WEST_OF))
    expect(events.map((e) => e.type)).toEqual(['ability', 'status_end'])
    expect(events[1]).toMatchObject({ unit: 'goblin', status: 'asleep', reason: 'woke' })
    expect(unitOf(engine, 'goblin').statuses.map((s) => s.id)).toEqual(['seared'])
  })

  it('webs on a hit with Web, which has no dice to draw', () => {
    // The warrior is hit; the cleric's roll is the very next draw, an 80 that misses.
    const engine = enemyTurn([playerAt('warrior', hex(3, 1)), playerAt('cleric', hex(2, 1)), SPIDER], [0.66, MISS])
    const [event] = engine.step(web(hex(3, 1))) as AbilityEvent[]
    expect(event.outcomes.map((o) => [o.unit, o.hit, o.half, o.damage, o.status])).toEqual([
      ['warrior', true, false, 0, { id: 'webbed', turnsLeft: 2 }],
      ['cleric', false, false, 0, null],
    ])
    expect(formatEvent(event, NAMED)).toBe('Spider spins a web: Warrior is webbed; MISSES Cleric.')
  })

  it('logs a web that hits a unit already webbed as webbing it, never as a miss', () => {
    // Two spiders web the warrior in one turn: the second web finds it webbed already.
    const engine = enemyTurn([playerAt('warrior', hex(3, 1)), SPIDER, { ...SPIDER, id: 'spider2', position: hex(6, 2) }], [0.66])
    engine.step(web(hex(3, 1)))
    expect(unitOf(engine, 'warrior').statuses.map((st) => st.id)).toEqual(['webbed'])
    const [event] = engine.step({ type: 'ability', unit: 'spider2', ability: 'spider_web', at: hex(3, 1) }) as AbilityEvent[]
    expect(event.outcomes[0]).toMatchObject({ hit: true, status: { id: 'webbed', turnsLeft: 2 } })
    expect(formatEvent(event, { ...NAMED, spider2: 'Spider' })).toBe('Spider spins a web: Warrior is webbed.')
  })

  it('lists an area at each legal aim in board order, after the unit’s other actions', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF), SALAMANDER])
    const actions = engine.legalActions('salamander')
    const areas = actions.filter((a) => a.type === 'ability')
    const expected = [...Array(WIDE.rows).keys()]
      .flatMap((row) => [...Array(WIDE.cols).keys()].map((col) => hex(col - (row - (row & 1)) / 2, row)))
      .filter((h) => {
        const d = hexDistance(h, SALAMANDER.position)
        return d >= 1 && d <= 2 && areaOf('cone', SALAMANDER.position, h, 2).some((c) => hexKey(c) === hexKey(WEST_OF))
      })
    expect(expected.length).toBeGreaterThan(1)
    expect(areas).toEqual(expected.map((at) => spit(at)))
    expect(actions.slice(actions.length - areas.length - 1, -1)).toEqual(areas)
  })

  it('refuses an aim that touches no foe, a cone or line at the user’s own hex, and a burst beyond its range', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF), goblinAt('goblin', hex(4, 1)), SALAMANDER, { ...SPIDER, position: hex(8, 1) }])
    const listed = (at: Hex, ability: AbilityId = 'fire_spit', unit = 'salamander') =>
      engine.legalActions().some((a) => a.type === 'ability' && a.ability === ability && a.unit === unit && 'at' in a && hexKey(a.at) === hexKey(at))
    // Eastwards the cone holds only the salamander's ally.
    expect(listed(hex(4, 1))).toBe(false)
    expect(() => engine.step(spit(hex(4, 1)))).toThrow('salamander cannot use fire_spit at 4,1')
    expect(listed(SALAMANDER.position)).toBe(false)
    expect(() => engine.step(spit(SALAMANDER.position))).toThrow()
    // The warrior is 6 hexes from the spider; a burst of 1 around it is aimed 5 or 6 away.
    expect(listed(WEST_OF, 'spider_web', 'spider')).toBe(false)
    expect(() => engine.step({ type: 'ability', unit: 'spider', ability: 'spider_web', at: hex(3, 1) })).toThrow()
    // A routine's target form is refused for an area, and an area's aim for a routine.
    expect(() => engine.step({ type: 'ability', unit: 'salamander', ability: 'fire_spit', target: 'warrior' })).toThrow()
  })

  it('is not listed while it recharges, and is again once its counter runs out', () => {
    const engine = enemyTurn([playerAt('warrior', WEST_OF, { stats: { ...WARRIOR_STATS, maxHp: 99 } }), SALAMANDER], [MISS, 0.66])
    const spits = () => engine.legalActions('salamander').filter((a) => a.type === 'ability').length
    expect(engine.getState().round).toBe(1)
    engine.step(spit(WEST_OF))
    expect(spits()).toBe(0)
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(engine.getState().round).toBe(2)
    expect(spits()).toBe(0)
    expect(() => engine.step(spit(WEST_OF))).toThrow()
    engine.step(END_TURN)
    engine.step(END_TURN)
    expect(engine.getState().round).toBe(3)
    expect(spits()).toBeGreaterThan(0)
  })

  it('names "touches no one" for an area that touched nobody', () => {
    const event: AbilityEvent = {
      type: 'ability', seq: 0, round: 1, unit: 'salamander', ability: 'fire_spit', at: WEST_OF, shape: 'cone', hexes: [],
      distance: 1, apCost: 4, apAfter: 4, facing: WEST, skill: 80, outcomes: [],
    }
    expect(formatEvent(event, NAMED)).toBe('Salamander spits fire: it touches no one.')
  })

  it('restores from a snapshot taken after an area attack and plays on identically', () => {
    const field = {
      board: WIDE,
      units: [playerAt('warrior', WEST_OF, { stats: { ...WARRIOR_STATS, maxHp: 60 } }), playerAt('cleric', hex(1, 2)), { ...SALAMANDER, stats: { ...SALAMANDER_STATS, maxHp: 80 } }],
    }
    const play = (engine: BattleEngine, rng: () => number) => {
      for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
        engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng }))
      }
      return engine.getLog()
    }
    const straight = new BattleEngine(field, { seed: 7 })
    straight.step(END_TURN)
    straight.step(spit(WEST_OF))
    const restored = BattleEngine.restore(JSON.parse(JSON.stringify(straight.snapshot())))
    expect(unitOf(restored, 'salamander').recharging).toEqual({ fire_spit: 2 })
    expect(restored.legalActions()).toEqual(straight.legalActions())
    const log = play(restored, () => 0)
    expect(log).toEqual(play(straight, () => 0))
    expect(log.filter((e) => e.type === 'ability').length).toBeGreaterThan(1)
  })
})

describe('BattleEngine on-hit effects', () => {
  const EMBER3: OnHit = { damage: 3, element: 'fire', status: { id: 'seared', turns: 1 } }
  const striker = (onHit: OnHit[], extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...WARRIOR,
    stats: { ...WARRIOR_STATS, onHit },
    ...extra,
  })
  const foe = (stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...GOBLIN,
    stats: { ...GOBLIN_STATS, maxHp: 30, ...stats },
    ...extra,
  })
  const first = (units: UnitSetup[], rng: number[]) => {
    const engine = new BattleEngine(setup(units), { rng: sequence(rng) })
    const events = engine.step(ATTACK_GOBLIN)
    return { engine, events, attack: events[0] as AttackEvent }
  }
  /** A roll of 50 (a plain hit at 60%), then a 5 on the d8: 7, 6 through the goblin's resistance. */
  const HIT = [0.5, 0.5]
  /** A roll of 1 (a critical), then two 5s: 12, 11 through resistance. */
  const CRIT = [0.99, 0.5, 0.5]
  /** A roll of 90: a miss. */
  const MISS = [0.1]
  const NAMED = { ...NAMES, goblin: 'Troll' }

  it('adds its flat damage on a hit, after resistance, and nothing on a miss', () => {
    const { attack, engine } = first([striker([EMBER3]), foe()], HIT)
    expect(attack).toMatchObject({ hit: true, rolled: 7, damage: 6, bonus: [{ element: 'fire', rolled: 3, damage: 3 }] })
    expect(attack.defenderHpBefore - attack.defenderHpAfter).toBe(9)
    expect(unitOf(engine, 'goblin').hp).toBe(21)
    const missed = first([striker([EMBER3, { damage: 0, heal: 2 }]), foe()], MISS).attack
    expect(missed).toMatchObject({ hit: false, bonus: [] })
    expect(missed.healed).toBeUndefined()
    expect(missed.onHitStatuses).toBeUndefined()
  })

  it('is not doubled by a critical', () => {
    const plain = first([striker([EMBER3]), foe()], HIT).attack
    const critical = first([striker([EMBER3]), foe()], CRIT).attack
    expect(critical).toMatchObject({ critical: true, damage: 11 })
    expect(critical.bonus).toEqual(plain.bonus)
  })

  it('owes nothing to resistance', () => {
    const { attack } = first([striker([EMBER3]), foe({ resistance: 5 })], HIT)
    expect(attack).toMatchObject({ damage: 2, bonus: [{ rolled: 3, damage: 3 }] })
    expect(attack.defenderHpBefore - attack.defenderHpAfter).toBe(5)
  })

  it('is cut by the defender’s ward, and the log says so', () => {
    const { attack } = first([striker([{ damage: 3, element: 'fire' }]), foe({ wards: { fire: 2 } })], HIT)
    expect(attack.bonus).toEqual([{ element: 'fire', rolled: 3, damage: 1 }])
    expect(attack.defenderHpAfter).toBe(30 - 7)
    expect(formatEvent(attack, NAMED)).toBe('Warrior rolls 50 (needs 60 or less) — HITS Troll for 6 dmg (armour stops 1) +1 fire (warded 2).')
    const stopped = first([striker([{ damage: 3, element: 'fire' }]), foe({ wards: { fire: 9 } })], HIT).attack
    expect(stopped.bonus).toEqual([{ element: 'fire', rolled: 3, damage: 0 }])
    expect(formatEvent(stopped, NAMED)).toBe('Warrior rolls 50 (needs 60 or less) — HITS Troll for 6 dmg (armour stops 1).')
  })

  it('wards each entry on its own', () => {
    const { attack } = first([striker([{ damage: 3, element: 'fire' }, { damage: 3, element: 'fire' }]), foe({ wards: { fire: 2 } })], HIT)
    expect(attack.bonus.map((b) => b.damage)).toEqual([1, 1])
    expect(attack.defenderHpAfter).toBe(30 - 8)
  })

  it('takes the total off at once, floored at 0, and fells on the bonus alone', () => {
    const { attack, events, engine } = first([striker([EMBER3]), foe({}, { hp: 8 })], HIT)
    expect(attack).toMatchObject({ damage: 6, defenderHpBefore: 8, defenderHpAfter: 0 })
    expect(attack.onHitStatuses).toBeUndefined()
    expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down', 'battle_end'])
    expect(engine.getState()).toMatchObject({ phase: 'over', winner: 'player' })
  })

  it('wakes a sleeper with the bonus alone', () => {
    // The mage's Sleep hits on a roll of 34; the striker's dice roll 0 on a hit of 50, its fire 2 then waking the goblin.
    const mage: UnitSetup = {
      id: 'mage',
      side: 'player',
      stats: { ...WARRIOR_STATS, name: 'Mage', magic: { maxMana: 20, skill: 76, spells: ['sleep'] } },
      position: hex(0, 1),
    }
    const dud = striker([{ damage: 2, element: 'fire' }], { stats: { ...WARRIOR_STATS, damage: { count: 1, sides: 1, bonus: -1 }, onHit: [{ damage: 2, element: 'fire' }] } })
    const engine = new BattleEngine(setup([mage, dud, foe()]), { rng: sequence([0.66, 0.5, 0.5]) })
    engine.step({ type: 'cast', unit: 'mage', spell: 'sleep', target: 'goblin' })
    expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'asleep', turnsLeft: 2 }])
    const events = engine.step(ATTACK_GOBLIN)
    expect(events[0]).toMatchObject({ hit: true, damage: 0, bonus: [{ damage: 2 }] })
    expect(events.map((e) => e.type)).toEqual(['attack', 'status_end'])
    expect(events[1]).toMatchObject({ unit: 'goblin', status: 'asleep', reason: 'woke' })
  })

  it('records nothing when the hit strikes an image', () => {
    const mage: UnitSetup = {
      id: 'mage',
      side: 'enemy',
      stats: { ...GOBLIN_STATS, name: 'Mage', maxHp: 30, magic: { maxMana: 20, skill: 76, spells: ['mirror_image'] } },
      position: hex(2, 1),
    }
    const engine = new BattleEngine(setup([striker([EMBER3, { damage: 0, heal: 2 }], { hp: 10 }), mage]), { rng: sequence(HIT) })
    engine.step(END_TURN)
    engine.step({ type: 'cast', unit: 'mage', spell: 'mirror_image', target: 'mage' })
    engine.step(END_TURN)
    const [attack] = engine.step({ type: 'attack', unit: 'warrior', target: 'mage' }) as AttackEvent[]
    expect(attack).toMatchObject({ hit: true, image: true, damage: 0, bonus: [], defenderHpAfter: 30 })
    expect(attack.healed).toBeUndefined()
    expect(attack.onHitStatuses).toBeUndefined()
    expect(unitOf(engine, 'warrior').hp).toBe(10)
  })

  it('sears with an Ember III, which stops a troll’s regeneration', () => {
    const troll: UnitSetup = { ...GOBLIN, stats: TROLL_STATS }
    // A roll of 50 within 65%, then 7 on the dice: 6 through the troll's resistance, then 3 of fire.
    const { attack, engine } = first([striker([EMBER3]), troll], HIT)
    expect(attack).toMatchObject({ damage: 6, bonus: [{ element: 'fire', rolled: 3, damage: 3 }], defenderHpAfter: 7 })
    expect(attack.onHitStatuses).toEqual([{ id: 'seared', turnsLeft: 1 }])
    expect(formatEvent(attack, NAMED)).toBe('Warrior rolls 50 (needs 65 or less) — HITS Troll for 6 dmg (armour stops 1) +3 fire, seared.')
    expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
    const plain = first([striker([{ damage: 3, element: 'fire' }]), troll], HIT).engine
    expect(plain.step(END_TURN).map((e) => e.type)).toEqual(['end_turn', 'regenerate'])
  })

  it('lays an on-crit status only on a critical', () => {
    const venom: OnHit = { damage: 2, element: 'poison', status: { id: 'poisoned', turns: 3 }, onCrit: true }
    const rime: OnHit = { damage: 3, element: 'frost', status: { id: 'chilled', turns: 1 }, onCrit: true }
    const plain = first([striker([venom, rime]), foe()], HIT)
    expect(plain.attack.onHitStatuses).toBeUndefined()
    expect(unitOf(plain.engine, 'goblin').statuses).toEqual([])
    const critical = first([striker([venom, rime]), foe()], CRIT)
    expect(critical.attack.onHitStatuses).toEqual([
      { id: 'poisoned', turnsLeft: 3 },
      { id: 'chilled', turnsLeft: 1 },
    ])
    expect(formatEvent(critical.attack, NAMED)).toBe(
      'Warrior rolls 1 (needs 60 or less) — HITS Troll for 11 dmg (armour stops 1) +2 poison +3 frost, poisoned, chilled. CRITICAL HIT!',
    )
  })

  it('heals the wielder on a hit, up to its maximum', () => {
    const life: OnHit = { damage: 0, heal: 2 }
    const wounded = first([striker([life], { hp: 19 }), foe()], HIT)
    expect(wounded.attack).toMatchObject({ healed: 1, bonus: [] })
    expect(unitOf(wounded.engine, 'warrior').hp).toBe(20)
    expect(formatEvent(wounded.attack, NAMED)).toBe('Warrior rolls 50 (needs 60 or less) — HITS Troll for 6 dmg (armour stops 1). Warrior heals 1.')
    expect(first([striker([life]), foe()], HIT).attack).toMatchObject({ healed: 0 })
    expect(first([striker([life], { hp: 19 }), foe()], MISS).attack.healed).toBeUndefined()
    expect(first([striker([]), foe()], HIT).attack.healed).toBeUndefined()
  })

  it('deals a bane only to the regenerating and the blight’s own', () => {
    const dawn: OnHit = { damage: 2, element: 'blight', bane: true }
    expect(first([striker([dawn]), foe({ regeneration: 3 })], HIT).attack.bonus).toEqual([{ element: 'blight', bane: true, rolled: 2, damage: 2 }])
    expect(first([striker([dawn]), foe({ blightborn: true })], HIT).attack.bonus).toEqual([{ element: 'blight', bane: true, rolled: 2, damage: 2 }])
    const goblin = first([striker([dawn]), foe()], HIT).attack
    expect(goblin.bonus).toEqual([])
    expect(goblin.defenderHpAfter).toBe(24)
    expect(first([striker([dawn]), foe({ blightborn: true, wards: { blight: 1 } })], HIT).attack.bonus[0].damage).toBe(1)
  })

  it('comes with free attacks too', () => {
    // The goblin steps away from the warrior, which strikes it on a roll of 50 for 6 and 3 of fire.
    const engine = new BattleEngine(setup([striker([EMBER3]), foe()]), { rng: sequence(HIT) })
    engine.step(END_TURN)
    const events = engine.step({ type: 'move', unit: 'goblin', to: hex(3, 1) })
    const free = events.find((e): e is AttackEvent => e.type === 'attack')!
    expect(free).toMatchObject({ opportunity: true, damage: 6, bonus: [{ damage: 3 }], onHitStatuses: [{ id: 'seared', turnsLeft: 1 }] })
  })

  it('draws nothing from the battle’s RNG', () => {
    const counted = () => {
      const rng = mulberry32(7)
      let draws = 0
      return { rng: () => (draws++, rng()), draws: () => draws }
    }
    const play = (onHit: OnHit[]) => {
      const { rng, draws } = counted()
      const engine = new BattleEngine(setup([striker(onHit, { hp: 15 }), foe()]), { rng })
      const log = [ATTACK_GOBLIN, END_TURN, ATTACK_WARRIOR, END_TURN, ATTACK_GOBLIN].flatMap((action) => engine.step(action))
      return { draws: draws(), rolls: log.filter((e): e is AttackEvent => e.type === 'attack').map((e) => [e.attackRoll, e.rolled]) }
    }
    const runes = play([EMBER3, { damage: 1, element: 'poison', status: { id: 'poisoned', turns: 3 }, onCrit: true }, { damage: 0, heal: 1 }])
    expect(runes).toEqual(play([]))
    expect(runes.draws).toBeGreaterThan(0)
  })

  it('leaves a plain hit’s event and line as they were', () => {
    const { attack } = first([WARRIOR, foe()], HIT)
    expect(attack.bonus).toEqual([])
    expect('healed' in attack).toBe(false)
    expect('onHitStatuses' in attack).toBe(false)
    expect(formatEvent(attack, NAMED)).toBe('Warrior rolls 50 (needs 60 or less) — HITS Troll for 6 dmg (armour stops 1).')
  })

  it('is logged under schema version 27 (26 from skill trees step 17, 25 from step 09, 24 from stage 6 step 09)', () => {
    expect(LOG_SCHEMA_VERSION).toBe(27)
    expect(new BattleEngine(DUEL).getLog()[0]).toMatchObject({ schemaVersion: 27 })
  })
})

describe('BattleEngine stage-1 spells and Warded', () => {
  const WIDE = { cols: 9, rows: 3 }
  const caster = (spells: SpellId[], extra: Partial<UnitSetup> = {}): UnitSetup => ({
    id: 'mage',
    side: 'player',
    stats: { ...WARRIOR_STATS, name: 'Mage', maxHp: 40, actionPoints: 20, magic: { maxMana: 60, skill: 76, spells } },
    position: hex(1, 1),
    ...extra,
  })
  const goblinAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...GOBLIN, position, ...extra })
  const allyAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...CLERIC, stats: { ...WARRIOR_STATS, maxHp: 40 }, position, ...extra })
  /** Every draw 0.66 unless told otherwise: a roll of 34, a 4 on a d6, a 6 on a d8. */
  const battle = (units: UnitSetup[], rng: number[] = [0.66]) => new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
  const at = (spell: SpellId, centre: Hex): Action => ({ type: 'cast', unit: 'mage', spell, at: centre })
  const on = (spell: SpellId, target: string): Action => ({ type: 'cast', unit: 'mage', spell, target })
  const statusesOf = (engine: BattleEngine, id: string) => unitOf(engine, id).statuses

  it('Ward lays Warded for 3 turns on an ally within 4, and not on one beyond', () => {
    const engine = battle([caster(['ward']), allyAt(hex(5, 1)), allyAt(hex(7, 1), { id: 'far' }), goblinAt(hex(8, 0))])
    const casts = engine.legalActions().filter((a) => a.type === 'cast')
    expect(casts).toContainEqual(on('ward', 'cleric'))
    expect(casts).not.toContainEqual(on('ward', 'far'))
    engine.step(on('ward', 'cleric'))
    expect(statusesOf(engine, 'cleric')).toEqual([{ id: 'warded', turnsLeft: 3 }])
  })

  it('a Warded unit takes 4 less from a fire spell, and wards add to a ward it has', () => {
    const plain = battle([caster(['ward', 'fireball']), allyAt(hex(5, 1)), goblinAt(hex(5, 0))])
    plain.step(at('fireball', hex(5, 1)))
    const unwarded = unitOf(plain, 'cleric').hp
    const engine = battle([caster(['ward', 'fireball']), allyAt(hex(5, 1)), goblinAt(hex(5, 0))])
    engine.step(on('ward', 'cleric'))
    const [event] = engine.step(at('fireball', hex(5, 1)))
    expect(event).toMatchObject({ outcomes: expect.arrayContaining([expect.objectContaining({ unit: 'cleric', warded: 4 })]) })
    expect(unitOf(engine, 'cleric').hp).toBe(unwarded + 4)
    const doubled = battle([caster(['ward', 'fireball']), allyAt(hex(5, 1), { stats: { ...WARRIOR_STATS, maxHp: 40, wards: { fire: 99 } } }), goblinAt(hex(5, 0))])
    doubled.step(on('ward', 'cleric'))
    const [stopped] = doubled.step(at('fireball', hex(5, 1)))
    expect(stopped).toMatchObject({ outcomes: expect.arrayContaining([expect.objectContaining({ unit: 'cleric', warded: 12, damage: 0 })]) })
  })

  it('a Warded unit takes 4 less from a poison tick', () => {
    const engine = battle([caster(['ward', 'death_cloud']), allyAt(hex(5, 1)), goblinAt(hex(5, 0))])
    engine.step(on('ward', 'cleric'))
    engine.step(at('death_cloud', hex(5, 1)))
    const events = [...engine.step(END_TURN), ...engine.step(END_TURN)]
    const tick = events.find((e) => e.type === 'status_tick' && e.unit === 'cleric')
    expect(tick).toMatchObject({ status: 'poisoned', damage: 0, warded: 4 })
  })

  it('a Warded unit takes 4 less from an elemental on-hit entry', () => {
    const burner: UnitSetup = goblinAt(hex(2, 1), { stats: { ...GOBLIN_STATS, toHit: 100, onHit: [{ damage: 6, element: 'fire' }] } })
    const hitOn = (warded: boolean) => {
      const engine = battle([caster(['ward'], { position: hex(1, 1) }), burner], [0.5])
      if (warded) engine.step(on('ward', 'mage'))
      engine.step(END_TURN)
      const [attack] = engine.step({ type: 'attack', unit: 'goblin', target: 'mage' })
      return attack as AttackEvent
    }
    const bare = hitOn(false)
    const warded = hitOn(true)
    expect(bare.hit && warded.hit).toBe(true)
    expect(bare.bonus?.[0].damage).toBe(6)
    expect(warded.bonus?.[0].damage).toBe(2)
  })

  it('Lay on Hands heals 2d6+2 up to the maximum on an adjacent ally, and is not legal at range 2', () => {
    const engine = battle([caster(['lay_on_hands']), allyAt(hex(2, 1), { hp: 10 }), allyAt(hex(3, 1), { id: 'two', hp: 10 }), goblinAt(hex(8, 1))])
    const casts = engine.legalActions().filter((a) => a.type === 'cast')
    expect(casts).toContainEqual(on('lay_on_hands', 'cleric'))
    expect(casts).toContainEqual(on('lay_on_hands', 'mage'))
    expect(casts).not.toContainEqual(on('lay_on_hands', 'two'))
    // Every draw 0.66: two 4s on the d6, and 2 more.
    expect(engine.step(on('lay_on_hands', 'cleric'))[0]).toMatchObject({ outcomes: [{ unit: 'cleric', healed: 10, hpBefore: 10, hpAfter: 20 }] })
    const nearly = battle([caster(['lay_on_hands']), allyAt(hex(2, 1), { hp: 35 }), goblinAt(hex(8, 1))])
    expect(nearly.step(on('lay_on_hands', 'cleric'))[0]).toMatchObject({ outcomes: [{ healed: 5, hpAfter: 40 }] })
  })

  it('Mass Haste lays Hasted on every ally within 2 of the caster, itself included, and on no foe', () => {
    const engine = battle([caster(['mass_haste']), allyAt(hex(3, 1)), allyAt(hex(6, 1), { id: 'far' }), goblinAt(hex(2, 0))])
    engine.step(at('mass_haste', hex(1, 1)))
    expect(statusesOf(engine, 'mage')).toEqual([{ id: 'hasted', turnsLeft: 2 }])
    expect(statusesOf(engine, 'cleric')).toEqual([{ id: 'hasted', turnsLeft: 2 }])
    expect(statusesOf(engine, 'far')).toEqual([])
    expect(statusesOf(engine, 'goblin')).toEqual([])
  })

  it('Meteor touches both sides within radius 2 of its centre and lays Seared on a hit', () => {
    const engine = battle([caster(['meteor']), allyAt(hex(4, 1)), goblinAt(hex(6, 1)), goblinAt(hex(8, 1), { id: 'out' })])
    const [event] = engine.step(at('meteor', hex(5, 1)))
    const touched = (event as { outcomes: { unit: string }[] }).outcomes.map((o) => o.unit)
    expect(touched).toEqual(['cleric', 'goblin'])
    expect(statusesOf(engine, 'goblin').map((s) => s.id).includes('seared') || unitOf(engine, 'goblin').hp === 0).toBe(true)
    expect(statusesOf(engine, 'cleric')).toEqual([{ id: 'seared', turnsLeft: 1 }])
    expect(unitOf(engine, 'out').hp).toBe(12)
    // 4d8 of 6s.
    expect(event).toMatchObject({ outcomes: [{ unit: 'cleric', damage: 24, hpAfter: 16 }, { unit: 'goblin' }] })
  })

  it('Frostbite deals 1d6+1 frost and lays Chilled for a turn on a hit', () => {
    const engine = battle([caster(['frostbite']), goblinAt(hex(5, 1))])
    const [event] = engine.step(on('frostbite', 'goblin'))
    // A roll of 34, a 4 on the d6.
    expect(event).toMatchObject({ outcomes: [{ unit: 'goblin', hit: true, damage: 5, hpAfter: 7, status: { id: 'chilled' } }] })
    expect(statusesOf(engine, 'goblin')).toEqual([{ id: 'chilled', turnsLeft: 1 }])
    const frostWarded = battle([caster(['frostbite']), goblinAt(hex(5, 1), { stats: { ...GOBLIN_STATS, wards: { frost: 3 } } })])
    expect(frostWarded.step(on('frostbite', 'goblin'))[0]).toMatchObject({ outcomes: [{ damage: 2, warded: 3 }] })
  })
})

describe('BattleEngine a caster’s spell modifiers', () => {
  const WIDE = { cols: 9, rows: 3 }
  type Magic = NonNullable<CombatantStats['magic']>
  type Modifiers = Omit<Magic, 'maxMana' | 'skill' | 'spells'>
  const caster = (spells: SpellId[], modifiers: Modifiers = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    id: 'mage',
    side: 'player',
    stats: { ...WARRIOR_STATS, name: 'Mage', maxHp: 40, magic: { maxMana: 60, skill: 76, spells, ...modifiers } },
    position: hex(1, 1),
    ...extra,
  })
  const BIG_GOBLIN = { ...GOBLIN_STATS, maxHp: 40 }
  const goblinAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...GOBLIN, stats: BIG_GOBLIN, position, ...extra })
  const allyAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...CLERIC, stats: { ...WARRIOR_STATS, maxHp: 40 }, position, ...extra })
  /** An engine whose RNG counts its draws; every draw 0.66 unless told otherwise. */
  const battle = (units: UnitSetup[], rng: number[] = [0.66]) => {
    const values = sequence(rng)
    let draws = 0
    const engine = new BattleEngine(
      { board: WIDE, units },
      {
        rng: () => {
          draws += 1
          return values()
        },
      },
    )
    return { engine, draws: () => draws }
  }
  const on = (spell: SpellId, target: string): Action => ({ type: 'cast', unit: 'mage', spell, target })
  const at = (spell: SpellId, centre: Hex): Action => ({ type: 'cast', unit: 'mage', spell, at: centre })
  /** Casts `action` with and without `modifiers`, the same draws, and returns both outcomes and draw counts. */
  const castBoth = (spells: SpellId[], modifiers: Modifiers, others: UnitSetup[], action: Action, rng?: number[]) => {
    const plain = battle([caster(spells), ...others], rng)
    const modified = battle([caster(spells, modifiers), ...others], rng)
    const plainEvent = plain.engine.step(action)[0] as CastEvent
    const modifiedEvent = modified.engine.step(action)[0] as CastEvent
    expect(modified.draws()).toBe(plain.draws())
    return { plain: plainEvent, modified: modifiedEvent, plainEngine: plain.engine, engine: modified.engine }
  }

  describe('power', () => {
    it('adds to Magic Arrow’s dice, drawing nothing more', () => {
      // A roll of 34, then a 7 on the d10.
      const { plain, modified } = castBoth(['magic_arrow'], { power: { all: 2 } }, [goblinAt(hex(5, 1))], on('magic_arrow', 'goblin'), [0.66, 0.6])
      expect(plain.outcomes[0]).toMatchObject({ hit: true, damage: 7 })
      expect(modified.outcomes[0]).toMatchObject({ hit: true, damage: 9, hpAfter: 31 })
    })

    it('adds a fire bonus to a fire spell before the ward, and a frost bonus not at all', () => {
      const warded = goblinAt(hex(5, 1), { stats: { ...BIG_GOBLIN, wards: { fire: 2 } } })
      const fire = castBoth(['flame_arrow'], { power: { fire: 3 } }, [warded], on('flame_arrow', 'goblin'))
      // 2d8 of 6s, less the ward's 2.
      expect(fire.plain.outcomes[0]).toMatchObject({ damage: 10, warded: 2 })
      expect(fire.modified.outcomes[0]).toMatchObject({ damage: 13, warded: 2 })
      const frost = castBoth(['flame_arrow'], { power: { frost: 3 } }, [warded], on('flame_arrow', 'goblin'))
      expect(frost.modified.outcomes[0]).toMatchObject({ damage: 10, warded: 2 })
    })

    it('is not doubled by a critical', () => {
      // A roll of 5, within the critical chance: 2d10 of 3s.
      const { plain, modified } = castBoth(['magic_arrow'], { power: { all: 2 } }, [goblinAt(hex(5, 1))], on('magic_arrow', 'goblin'), [0.95, 0.2])
      expect(plain.outcomes[0]).toMatchObject({ critical: true, damage: 6 })
      expect(modified.outcomes[0]).toMatchObject({ critical: true, damage: 8 })
    })

    it('adds nothing to a miss or to a spell that deals no damage', () => {
      const miss = castBoth(['magic_arrow'], { power: { all: 2 } }, [goblinAt(hex(5, 1))], on('magic_arrow', 'goblin'), [0.3])
      expect(miss.modified.outcomes[0]).toMatchObject({ hit: false, damage: 0 })
      const sleep = castBoth(['sleep'], { power: { all: 2 } }, [goblinAt(hex(5, 1))], on('sleep', 'goblin'))
      expect(sleep.modified.outcomes[0]).toMatchObject({ hit: true, damage: 0, hpAfter: 40 })
    })

    it('adds nothing to a status’s tick', () => {
      const tickOf = (modifiers: Modifiers) => {
        const { engine } = battle([caster(['death_cloud'], modifiers), goblinAt(hex(5, 1))])
        engine.step(at('death_cloud', hex(5, 1)))
        return engine.step(END_TURN).find((e) => e.type === 'status_tick')
      }
      expect(tickOf({ power: { all: 2 } })).toEqual(tickOf({}))
    })
  })

  describe('heal bonus', () => {
    it('adds to what Heal restores, up to the maximum', () => {
      const { plain, modified } = castBoth(['heal'], { healBonus: 4 }, [allyAt(hex(3, 1), { hp: 10 }), goblinAt(hex(8, 1))], on('heal', 'cleric'))
      // A 6 on the d8, and 2.
      expect(plain.outcomes[0]).toMatchObject({ healed: 8, hpAfter: 18 })
      expect(modified.outcomes[0]).toMatchObject({ healed: 12, hpAfter: 22 })
      const nearly = castBoth(['heal'], { healBonus: 4 }, [allyAt(hex(3, 1), { hp: 30 }), goblinAt(hex(8, 1))], on('heal', 'cleric'))
      expect(nearly.modified.outcomes[0]).toMatchObject({ healed: 10, hpAfter: 40 })
    })
  })

  describe('extension', () => {
    it('makes Sleep last a turn longer with a hostile extension', () => {
      const { plainEngine, engine } = castBoth(['sleep'], { extend: { hostile: 1 } }, [goblinAt(hex(5, 1))], on('sleep', 'goblin'))
      expect(unitOf(plainEngine, 'goblin').statuses).toEqual([{ id: 'asleep', turnsLeft: 2 }])
      expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'asleep', turnsLeft: 3 }])
    })

    it('makes Bless last a turn longer with a friendly extension, and a hostile one leaves it', () => {
      const friendly = castBoth(['bless'], { extend: { friendly: 1 } }, [allyAt(hex(2, 1)), goblinAt(hex(8, 1))], at('bless', hex(1, 1)))
      expect(unitOf(friendly.plainEngine, 'cleric').statuses).toEqual([{ id: 'blessed', turnsLeft: 3 }])
      expect(unitOf(friendly.engine, 'cleric').statuses).toEqual([{ id: 'blessed', turnsLeft: 4 }])
      const hostile = castBoth(['bless'], { extend: { hostile: 1 } }, [allyAt(hex(2, 1)), goblinAt(hex(8, 1))], at('bless', hex(1, 1)))
      expect(unitOf(hostile.engine, 'cleric').statuses).toEqual([{ id: 'blessed', turnsLeft: 3 }])
    })

    it('leaves a status a weapon lays as it is', () => {
      const chiller = caster([], { extend: { hostile: 1 } }, {
        stats: { ...WARRIOR_STATS, toHit: 100, onHit: [{ damage: 0, status: { id: 'chilled', turns: 1 } }], magic: { maxMana: 10, skill: 50, spells: [], extend: { hostile: 1 } } },
        position: hex(4, 1),
      })
      const { engine } = battle([chiller, goblinAt(hex(5, 1))], [0.5])
      engine.step({ type: 'attack', unit: 'mage', target: 'goblin' })
      expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'chilled', turnsLeft: 1 }])
    })

    it('leaves a status an ability lays (Web) as it is', () => {
      const spinner = caster([], { extend: { hostile: 1 } }, {
        stats: { ...WARRIOR_STATS, toHit: 100, abilities: ['spider_web'], magic: { maxMana: 10, skill: 50, spells: [], extend: { hostile: 1 } } },
      })
      const { engine } = battle([spinner, goblinAt(hex(4, 1))], [0.5])
      engine.step({ type: 'ability', unit: 'mage', ability: 'spider_web', at: hex(4, 1) })
      expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'webbed', turnsLeft: 2 }])
    })
  })

  describe('friendly range', () => {
    it('lets Heal reach 2 hexes further, and no further', () => {
      const units = [caster(['heal'], { friendlyRange: 2 }), allyAt(hex(7, 1), { hp: 10 }), allyAt(hex(8, 1), { id: 'far', hp: 10 }), goblinAt(hex(8, 0))]
      const { engine } = battle(units)
      const casts = engine.legalActions().filter((a) => a.type === 'cast')
      expect(casts).toContainEqual(on('heal', 'cleric'))
      expect(casts).not.toContainEqual(on('heal', 'far'))
      expect(engine.previewCast('mage', 'heal', 'cleric')).not.toBeNull()
      expect(engine.previewCast('mage', 'heal', 'far')).toBeNull()
      expect(engine.step(on('heal', 'cleric'))[0]).toMatchObject({ distance: 6, outcomes: [{ unit: 'cleric', healed: 8 }] })
      const { engine: plain } = battle([caster(['heal']), ...units.slice(1)])
      expect(plain.legalActions().filter((a) => a.type === 'cast')).not.toContainEqual(on('heal', 'cleric'))
    })

    it('leaves Heal All centred on the caster', () => {
      const { engine } = battle([caster(['heal_all'], { friendlyRange: 2 }), allyAt(hex(4, 1), { hp: 10 }), goblinAt(hex(8, 1))])
      expect(engine.legalActions().filter((a) => a.type === 'cast')).toEqual([at('heal_all', hex(1, 1))])
    })
  })

  describe('AP discount', () => {
    it('takes a point off Magic Arrow, in the cast, its preview and what is left', () => {
      const { plain, modified, engine } = castBoth(['magic_arrow'], { apDiscount: { all: 1 } }, [goblinAt(hex(5, 1))], on('magic_arrow', 'goblin'))
      expect(plain).toMatchObject({ apCost: 4, apAfter: 4 })
      expect(modified).toMatchObject({ apCost: 3, apAfter: 5 })
      expect(engine.previewCast('mage', 'magic_arrow', 'goblin')).toMatchObject({ apCost: 3 })
      expect(unitOf(engine, 'mage').ap).toBe(5)
    })

    it('lists a cast for a unit with only the discounted points left', () => {
      const { engine } = battle([caster(['magic_arrow'], { apDiscount: { all: 1 } }, { stats: { ...WARRIOR_STATS, actionPoints: 3, magic: { maxMana: 60, skill: 76, spells: ['magic_arrow'], apDiscount: { all: 1 } } } }), goblinAt(hex(5, 1))])
      expect(engine.legalActions().filter((a) => a.type === 'cast')).toEqual([on('magic_arrow', 'goblin')])
    })

    it('takes the heal discount off Heal and not off Magic Arrow', () => {
      const arrow = castBoth(['magic_arrow'], { apDiscount: { heal: 1 } }, [goblinAt(hex(5, 1))], on('magic_arrow', 'goblin'))
      expect(arrow.modified).toMatchObject({ apCost: 4 })
      const heal = castBoth(['heal'], { apDiscount: { heal: 1 } }, [allyAt(hex(3, 1), { hp: 10 }), goblinAt(hex(8, 1))], on('heal', 'cleric'))
      expect(heal.modified).toMatchObject({ apCost: 3, apAfter: 5 })
    })
  })

  it('plays a cast by a caster with empty modifiers exactly as one with none', () => {
    const empty: Modifiers = { power: {}, extend: {}, apDiscount: {} }
    const run = (modifiers: Modifiers) => {
      const { engine } = battle([caster(['flame_arrow', 'sleep'], modifiers), goblinAt(hex(5, 1))], [0.66, 0.3, 0.9, 0.1])
      return [...engine.step(on('flame_arrow', 'goblin')), ...engine.step(on('sleep', 'goblin'))]
    }
    expect(run(empty)).toEqual(run({}))
  })
})

describe('BattleEngine hero techniques', () => {
  const WIDE = { cols: 9, rows: 3 }
  const MANA = { maxMana: 5, skill: 50, spells: [] }
  /** A warrior with these techniques (and 5 mana, for those that cost some). */
  const hero = (abilities: AbilityId[], stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...WARRIOR,
    stats: { ...WARRIOR_STATS, abilities, magic: MANA, ...stats },
    ...extra,
  })
  /** The same with a bow: 4 AP a shot, reaching 5 hexes. */
  const archer = (abilities: AbilityId[], stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup =>
    hero(abilities, { attackApCost: 4, attackRange: 5, weapon: 'Bow', ...stats }, extra)
  /** A goblin of 30 hit points, so a blow leaves it standing. */
  const goblin = (stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...GOBLIN,
    stats: { ...GOBLIN_STATS, maxHp: 30, ...stats },
    ...extra,
  })
  const battle = (units: UnitSetup[], rng: number[] = [0.5]) => new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
  const use = (ability: AbilityId, target = 'goblin', unit = 'warrior'): Action => ({ type: 'ability', unit, ability, target })
  const abilitiesListed = (engine: BattleEngine, unit = 'warrior') =>
    engine.legalActions(unit).flatMap((a) => (a.type === 'ability' && 'target' in a ? [`${a.ability}@${a.target}`] : []))
  /** A roll of 50 (a hit at 60% against a Goblin), then a 5 on the d8: 7, 6 through its resistance. */
  const HIT = [0.5, 0.5]
  /** A roll of 1 (a critical), then two 5s. */
  const CRIT = [0.99, 0.5, 0.5]
  /** A roll of 100: a fumble. */
  const MISS = [0]
  const NAMED = { ...NAMES, troll: 'Troll' }

  it('has raised the log schema past 25 (skill trees step 09: technique mana on attack and ability events; 26 from step 17, 27 from stage 11 step 03)', () => {
    expect(LOG_SCHEMA_VERSION).toBe(27)
  })

  describe('who may use one', () => {
    it('lists a strike at each standing foe within the weapon’s reach, after the casts', () => {
      const engine = battle([hero(['power_attack']), goblin(), { ...GOBLIN2, position: hex(2, 0) }, { ...GOBLIN2, id: 'far', position: hex(5, 1) }])
      expect(abilitiesListed(engine)).toEqual(['power_attack@goblin', 'power_attack@goblin2'])
    })

    it('asks for the weapon a technique needs: a melee one, reach and bare hands included, or one that is not', () => {
      const engine = battle([hero(['power_attack', 'aimed_shot']), goblin()])
      expect(abilitiesListed(engine)).toEqual(['power_attack@goblin'])
      const bow = battle([archer(['power_attack', 'aimed_shot']), goblin()])
      expect(abilitiesListed(bow)).toEqual(['aimed_shot@goblin'])
      const spear = battle([hero(['power_attack'], { attackRange: 2, reach: true }), goblin({}, { position: hex(3, 1) })])
      expect(abilitiesListed(spear)).toEqual(['power_attack@goblin'])
      expect(() => bow.step(use('power_attack'))).toThrow('cannot use power_attack on goblin')
    })

    it('asks for the mana a technique costs', () => {
      expect(abilitiesListed(battle([hero(['pin'], { magic: { ...MANA, maxMana: 2 } }), goblin()]))).toEqual([])
      expect(abilitiesListed(battle([hero(['pin'], { magic: { ...MANA, maxMana: 3 } }), goblin()]))).toEqual(['pin@goblin'])
      expect(abilitiesListed(battle([hero(['pin'], { magic: undefined }), goblin()]))).toEqual([])
    })

    it('asks for the weapon’s attack AP plus the technique’s', () => {
      expect(abilitiesListed(battle([hero(['power_attack'], { actionPoints: 6 }), goblin()]))).toEqual([])
      expect(abilitiesListed(battle([hero(['power_attack'], { actionPoints: 7 }), goblin()]))).toEqual(['power_attack@goblin'])
      expect(abilitiesListed(battle([hero(['power_attack'], { actionPoints: 6, attackApCost: 4 }), goblin()]))).toEqual(['power_attack@goblin'])
    })

    it('refuses one that is recharging', () => {
      const engine = battle([hero(['cleave'], { actionPoints: 20 }), goblin()], [0])
      engine.step(use('cleave'))
      expect(unitOf(engine, 'warrior').recharging).toEqual({ cleave: 2 })
      expect(abilitiesListed(engine)).toEqual([])
      expect(() => engine.step(use('cleave'))).toThrow('cannot use cleave')
    })

    it('lists Sprint once, at the user itself, and Hunter’s Mark at each standing foe within the weapon’s range', () => {
      const engine = battle([
        archer(['hunters_mark', 'sprint']),
        goblin({}, { position: hex(4, 1) }),
        { ...GOBLIN2, position: hex(6, 0) },
        { ...GOBLIN2, id: 'far', position: hex(8, 1) },
      ])
      expect(abilitiesListed(engine)).toEqual(['hunters_mark@goblin', 'hunters_mark@goblin2', 'sprint@warrior'])
      expect(() => engine.step(use('sprint', 'goblin'))).toThrow('cannot use sprint on goblin')
      expect(() => engine.step(use('hunters_mark', 'far'))).toThrow('cannot use hunters_mark on far')
    })
  })

  describe('a technique strike', () => {
    it('is a weapon blow with its own chance: Power Attack at −10, +6 on a hit, the AP the weapon’s plus 2', () => {
      const engine = battle([hero(['power_attack']), goblin()], HIT)
      const [event] = engine.step(use('power_attack')) as AttackEvent[]
      expect(event).toMatchObject({
        attacker: 'warrior', defender: 'goblin', ability: 'power_attack', strike: 'Power Attack', melee: true,
        apCost: 7, apAfter: 1, toHit: 75, chance: 50, hit: true, damageDice: WARRIOR_STATS.damage, rolled: 13, damage: 12,
      })
      expect(event).not.toHaveProperty('manaCost')
      expect(unitOf(engine, 'goblin').hp).toBe(18)
      expect(formatEvent(event, NAMED)).toBe('Warrior power-attacks Goblin: rolls 50 (needs 50 or less) — HITS Goblin for 12 dmg (armour stops 1).')
    })

    it('never doubles its damage bonus on a critical: only the dice', () => {
      const [event] = battle([hero(['power_attack']), goblin()], CRIT).step(use('power_attack')) as AttackEvent[]
      expect(event).toMatchObject({ critical: true, rolled: 5 + 5 + 2 + 6, damage: 17 })
    })

    it('makes Aimed Shot a shot at +20 for +3', () => {
      const [event] = battle([archer(['aimed_shot']), goblin({}, { position: hex(4, 1) })], HIT).step(use('aimed_shot')) as AttackEvent[]
      expect(event).toMatchObject({ melee: false, apCost: 6, chance: 80, hit: true, rolled: 10, damage: 9 })
    })

    it('adds no ability damage bonus to a weapon strike', () => {
      const [event] = battle([hero(['power_attack'], { abilityDamageBonus: 3 }), goblin()], HIT).step(use('power_attack')) as AttackEvent[]
      expect(event).toMatchObject({ rolled: 13 })
    })

    it('takes flanking, the arc and the defender’s turn as a plain blow does', () => {
      // The goblin faces east, its back to the warrior; the cleric flanks it from the south.
      const units = (abilities: AbilityId[]) => [
        hero(abilities),
        { ...CLERIC, position: hex(2, 2) },
        goblin({}, { facing: EAST }),
      ]
      const plain = battle(units([]), HIT).step(ATTACK_GOBLIN)[0] as AttackEvent
      const power = battle(units(['power_attack']), HIT).step(use('power_attack'))[0] as AttackEvent
      expect(power.flankBonus).toBeGreaterThan(0)
      for (const key of ['flankers', 'flankBonus', 'arc', 'arcBonus', 'defenderTurned', 'defenderFacing'] as const) expect(power[key]).toEqual(plain[key])
      expect(power.defenderTurned).toBe(true)
      expect(power.chance).toBe(plain.chance - 10)
    })

    it('previews a strike’s chance as the first blow would roll it, its toHit included, and its costs', () => {
      const units = (abilities: AbilityId[]) => [hero(abilities), { ...CLERIC, position: hex(2, 2) }, goblin({}, { facing: EAST })]
      const plain = battle(units([])).previewAttack('warrior', 'goblin')!
      const engine = battle(units(['power_attack', 'pin']))
      expect(engine.previewAbility('warrior', 'power_attack', 'goblin')).toEqual({
        apCost: 7, manaCost: 0, outcomes: [{ unit: 'goblin', hitChance: plain.hitChance - 0.1 }],
      })
      expect(engine.previewAbility('warrior', 'pin', 'goblin')).toEqual({ apCost: 6, manaCost: 3, outcomes: [{ unit: 'goblin', hitChance: plain.hitChance }] })
      // It is the chance the blow rolls against.
      const [event] = battle(units(['power_attack']), HIT).step(use('power_attack')) as AttackEvent[]
      expect(event.chance).toBe(Math.round(plain.hitChance * 100) - 10)
    })

    it('previews a status laid with no roll as certain, and nothing that is not legal', () => {
      const engine = battle([archer(['hunters_mark', 'sprint', 'power_attack']), goblin({}, { position: hex(4, 1) })])
      expect(engine.previewAbility('warrior', 'hunters_mark', 'goblin')).toEqual({ apCost: 2, manaCost: 0, outcomes: [{ unit: 'goblin', hitChance: null }] })
      expect(engine.previewAbility('warrior', 'sprint', 'warrior')).toEqual({ apCost: 0, manaCost: 0, outcomes: [{ unit: 'warrior', hitChance: null }] })
      expect(engine.previewAbility('warrior', 'sprint', 'goblin')).toBeNull()
      expect(engine.previewAbility('warrior', 'power_attack', 'goblin')).toBeNull()
    })

    it('makes a shot technique give the defender no turn', () => {
      const [event] = battle([archer(['aimed_shot']), goblin({}, { position: hex(4, 1), facing: EAST })], HIT).step(use('aimed_shot')) as AttackEvent[]
      expect(event.defenderTurned).toBe(false)
    })
  })

  describe('Cleave', () => {
    it('makes two blows at −5, in order, the second at another foe in reach', () => {
      const engine = battle([hero(['cleave']), goblin(), { ...GOBLIN2, stats: { ...GOBLIN_STATS, maxHp: 30 } }], [0.5, 0.5, 0.5, 0.5])
      const events = engine.step(use('cleave')) as AttackEvent[]
      expect(events.map((e) => [e.defender, e.strike, e.apCost])).toEqual([['goblin', 'Cleave', 7], ['goblin2', 'Cleave', 0]])
      expect(events[0].chance).toBe(55)
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 1, recharging: { cleave: 2 } })
    })

    it('makes the second blow at the same foe when no other stands in reach', () => {
      const events = battle([hero(['cleave']), goblin(), { ...GOBLIN2, position: hex(5, 1) }], [0.5, 0.5, 0.5, 0.5]).step(use('cleave')) as AttackEvent[]
      expect(events.map((e) => e.defender)).toEqual(['goblin', 'goblin'])
    })

    it('turns the second blow on the nearest foe in reach when the first fells its target', () => {
      const engine = battle([hero(['cleave']), goblin({}, { hp: 1 }), { ...GOBLIN2, stats: { ...GOBLIN_STATS, maxHp: 30 } }], [0.5, 0.5, 0.5, 0.5])
      const events = engine.step(use('cleave'))
      expect(events.map((e) => (e.type === 'attack' ? `attack ${e.defender}` : e.type))).toEqual(['attack goblin', 'unit_down', 'attack goblin2'])
    })

    it('chooses the second blow’s target before its roll, the nearest other foe and the lowest id on a tie', () => {
      // goblin2 and zed both stand beside the warrior; goblin2 comes first by id.
      const zed = { ...GOBLIN2, id: 'zed', position: hex(1, 2) }
      const events = battle([hero(['cleave']), goblin(), zed, GOBLIN2], [0.5, 0.5, 0.5, 0.5]).step(use('cleave')) as AttackEvent[]
      expect(events.map((e) => e.defender)).toEqual(['goblin', 'goblin2'])
    })
  })

  describe('on-hit additions', () => {
    it('adds Flame Strike’s 5 fire through the ward, sears a foe left standing, and pays 3 mana as it begins', () => {
      const engine = battle([hero(['flame_strike']), goblin({ wards: { fire: 2 } })], HIT)
      const [event] = engine.step(use('flame_strike')) as AttackEvent[]
      expect(event).toMatchObject({
        apCost: 6, damage: 6, bonus: [{ element: 'fire', rolled: 5, damage: 3 }], status: { id: 'seared', turnsLeft: 1 }, manaCost: 3, manaAfter: 2,
      })
      expect(event.defenderHpBefore - event.defenderHpAfter).toBe(9)
      expect(unitOf(engine, 'warrior').mana).toBe(2)
      expect(formatEvent(event, NAMED)).toBe('Warrior flame-strikes Goblin: rolls 50 (needs 60 or less) — HITS Goblin for 6 dmg (armour stops 1) +3 fire (warded 2), seared.')
    })

    it('pays the mana on a miss too, and lays nothing', () => {
      const engine = battle([hero(['flame_strike']), goblin()], MISS)
      const [event] = engine.step(use('flame_strike')) as AttackEvent[]
      expect(event).toMatchObject({ hit: false, bonus: [], manaCost: 3, manaAfter: 2 })
      expect(event).not.toHaveProperty('status')
    })

    it('adds Frost Strike’s 4 frost and chills; Thunder Strike’s 7 lightning at +10', () => {
      const [frost] = battle([hero(['frost_strike']), goblin()], HIT).step(use('frost_strike')) as AttackEvent[]
      expect(frost).toMatchObject({ bonus: [{ element: 'frost', rolled: 4, damage: 4 }], status: { id: 'chilled', turnsLeft: 1 } })
      const [thunder] = battle([hero(['thunder_strike']), goblin()], HIT).step(use('thunder_strike')) as AttackEvent[]
      expect(thunder).toMatchObject({ chance: 70, bonus: [{ element: 'lightning', rolled: 7, damage: 7 }], manaCost: 4, manaAfter: 1 })
    })

    it('adds Smite’s 4, and its 6 of bane only against a foe the bane applies to', () => {
      const [plain] = battle([hero(['smite']), goblin()], HIT).step(use('smite')) as AttackEvent[]
      expect(plain.bonus).toEqual([{ rolled: 4, damage: 4 }])
      const [troll] = battle([hero(['smite']), goblin({ regeneration: 2 })], HIT).step(use('smite')) as AttackEvent[]
      expect(troll.bonus).toEqual([{ rolled: 4, damage: 4 }, { bane: true, rolled: 6, damage: 6 }])
      const [blight] = battle([hero(['smite']), goblin({ blightborn: true })], HIT).step(use('smite')) as AttackEvent[]
      expect(blight.bonus).toHaveLength(2)
    })

    it('puts the weapon’s runes first, and raises only the strike’s elemental entries by the imbued damage', () => {
      const runed = { onHit: [{ damage: 3, element: 'fire' as const }], imbueDamage: 2 }
      const [flame] = battle([hero(['flame_strike'], runed), goblin()], HIT).step(use('flame_strike')) as AttackEvent[]
      expect(flame.bonus).toEqual([{ element: 'fire', rolled: 3, damage: 3 }, { element: 'fire', rolled: 7, damage: 7 }])
      const [smite] = battle([hero(['smite'], { imbueDamage: 2 }), goblin()], HIT).step(use('smite')) as AttackEvent[]
      expect(smite.bonus).toEqual([{ rolled: 4, damage: 4 }])
      const [plain] = battle([hero([], runed), goblin()], HIT).step(ATTACK_GOBLIN) as AttackEvent[]
      expect(plain.bonus).toEqual([{ element: 'fire', rolled: 3, damage: 3 }])
    })
  })

  describe('statuses laid by a strike', () => {
    it.each([
      ['dirty_trick', { id: 'baned', turnsLeft: 2 }],
      ['venom_strike', { id: 'poisoned', turnsLeft: 3 }],
      ['hamstring', { id: 'slowed', turnsLeft: 1 }],
      ['pin', { id: 'pinned', turnsLeft: 1 }],
    ] as const)('makes %s lay its status on a hit that leaves the foe standing, none on a miss or a kill', (ability, status) => {
      const engine = battle([hero([ability]), goblin()], HIT)
      const [event] = engine.step(use(ability)) as AttackEvent[]
      expect(event.status).toEqual(status)
      expect(unitOf(engine, 'goblin').statuses).toEqual([status])
      const missed = battle([hero([ability]), goblin()], MISS)
      missed.step(use(ability))
      expect(unitOf(missed, 'goblin').statuses).toEqual([])
      const felled = battle([hero([ability]), goblin({}, { hp: 1 }), { ...GOBLIN2, position: hex(5, 1) }], HIT)
      const events = felled.step(use(ability))
      expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down'])
      expect(events[0]).not.toHaveProperty('status')
    })

    it('makes Pinning Shot a shot that pins, for 3 mana, recharging a turn', () => {
      const engine = battle([archer(['pinning_shot']), goblin({}, { position: hex(4, 1) })], HIT)
      const [event] = engine.step(use('pinning_shot')) as AttackEvent[]
      expect(event).toMatchObject({ melee: false, apCost: 5, status: { id: 'pinned', turnsLeft: 1 }, manaCost: 3, manaAfter: 2 })
      expect(unitOf(engine, 'warrior').recharging).toEqual({ pinning_shot: 1 })
    })

    it('makes Venom Strike and Hamstring work with a bow too', () => {
      expect(abilitiesListed(battle([archer(['venom_strike', 'hamstring']), goblin({}, { position: hex(4, 1) })]))).toEqual([
        'venom_strike@goblin', 'hamstring@goblin',
      ])
    })

    it('makes a slowed foe start its turn 3 AP short', () => {
      const engine = battle([hero(['hamstring']), goblin()], HIT)
      engine.step(use('hamstring'))
      engine.step(END_TURN)
      expect(unitOf(engine, 'goblin').ap).toBe(GOBLIN_STATS.actionPoints - 3)
    })
  })

  describe('a status laid with no roll', () => {
    /** An RNG that fails the test if anything draws from it. */
    const noDraws = () => {
      throw new Error('drew from the RNG')
    }

    it('makes Sprint haste the user at once, for this turn, drawing nothing', () => {
      const engine = new BattleEngine({ board: WIDE, units: [hero(['sprint']), goblin({}, { position: hex(5, 1) })] }, { rng: noDraws })
      const [event] = engine.step(use('sprint', 'warrior')) as AbilityEvent[]
      expect(event).toMatchObject({
        type: 'ability', unit: 'warrior', ability: 'sprint', at: hex(1, 1), shape: 'burst', hexes: [hex(1, 1)], distance: 0,
        apCost: 0, apAfter: 11, facing: EAST, skill: 75,
        outcomes: [{ unit: 'warrior', attackRoll: null, chance: null, hit: true, damage: 0, healed: 0, status: { id: 'hasted', turnsLeft: 1 } }],
      })
      expect(event).not.toHaveProperty('manaCost')
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 11, recharging: { sprint: 3 } })
      expect(formatEvent(event, NAMED)).toBe('Warrior sprints.')
      // The 3 AP are there to spend this turn: 11 hexes of walking where 8 were.
      expect(engine.previewMove('warrior', hex(1, 2))).not.toBeNull()
      engine.step(END_TURN)
      expect(unitOf(engine, 'warrior').statuses).toEqual([])
    })

    it('makes Hunter’s Mark mark a foe for 2 turns, 10 off its armour class, turning to it and drawing nothing', () => {
      const engine = new BattleEngine(
        { board: WIDE, units: [archer(['hunters_mark'], {}, { facing: WEST }), goblin({}, { position: hex(4, 1) })] },
        { rng: noDraws },
      )
      const before = engine.previewAttack('warrior', 'goblin')!.hitChance
      const [event] = engine.step(use('hunters_mark')) as AbilityEvent[]
      expect(event).toMatchObject({
        ability: 'hunters_mark', at: hex(4, 1), hexes: [hex(4, 1)], distance: 3, apCost: 2, apAfter: 6, facing: EAST,
        outcomes: [{ unit: 'goblin', status: { id: 'marked', turnsLeft: 2 } }],
      })
      expect(effectiveStats({ stats: unitOf(engine, 'goblin'), statuses: unitOf(engine, 'goblin').statuses }).ac).toBe(5)
      expect(engine.previewAttack('warrior', 'goblin')!.hitChance).toBeCloseTo(before + 0.1)
      expect(unitOf(engine, 'warrior').recharging).toEqual({ hunters_mark: 3 })
      expect(formatEvent(event, NAMED)).toBe('Warrior marks Goblin.')
    })
  })

  it('keeps a technique’s recharge and the mana spent through a snapshot, and plays on identically', () => {
    const field = { board: WIDE, units: [hero(['pin', 'cleave'], { actionPoints: 20 }), goblin(), { ...GOBLIN2, stats: { ...GOBLIN_STATS, maxHp: 30 } }] }
    const straight = new BattleEngine(field, { seed: 7 })
    straight.step(use('pin'))
    straight.step(use('cleave'))
    const restored = BattleEngine.restore(JSON.parse(JSON.stringify(straight.snapshot())))
    expect(unitOf(restored, 'warrior')).toMatchObject({ mana: 2, recharging: { pin: 1, cleave: 2 } })
    expect(restored.legalActions()).toEqual(straight.legalActions())
    const play = (engine: BattleEngine) => {
      for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
        engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng: () => 0 }))
      }
      return engine.getLog()
    }
    expect(play(restored)).toEqual(play(straight))
  })
})

describe('BattleEngine area techniques', () => {
  const WIDE = { cols: 9, rows: 3 }
  const MANA = { maxMana: 5, skill: 50, spells: [] }
  const hero = (abilities: AbilityId[], stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...WARRIOR,
    stats: { ...WARRIOR_STATS, abilities, magic: MANA, ...stats },
    ...extra,
  })
  /** A bow: 4 AP a shot, reaching 5 hexes, piercing 1 point of resistance (a shot's, as the crossbow's would be). */
  const archer = (abilities: AbilityId[], stats: Partial<CombatantStats> = {}) =>
    hero(abilities, { attackApCost: 4, attackRange: 5, weapon: 'Bow', armorPierce: 1, ...stats })
  const goblinAt = (id: string, position: Hex, stats: Partial<CombatantStats> = {}): UnitSetup => ({
    ...GOBLIN, id, position, stats: { ...GOBLIN_STATS, maxHp: 30, ...stats },
  })
  const allyAt = (id: string, position: Hex): UnitSetup => ({ ...CLERIC, id, position })
  const battle = (units: UnitSetup[], rng: () => number) => new BattleEngine({ board: WIDE, units }, { rng })
  const aim = (ability: AbilityId, at: Hex, unit = 'warrior'): Action => ({ type: 'ability', unit, ability, at })
  const centres = (engine: BattleEngine, ability: AbilityId, unit = 'warrior') =>
    engine.legalActions(unit).flatMap((a) => (a.type === 'ability' && a.ability === ability && 'at' in a ? [hexKey(a.at)] : []))
  /** An RNG that fails the test if anything draws from it. */
  const noDraws = () => {
    throw new Error('drew from the RNG')
  }
  /** Draws: 0.9 is a roll of 10 (a hit, not a critical), 0.2 a roll of 80 (a miss); on a die 0 is a 1 and 0.99 its top face. */
  const HIT = 0.9
  const MISS = 0.2
  const NAMED = { ...NAMES, troll: 'Troll', far: 'Far Goblin' }
  const boardHexes = () => {
    const hexes: Hex[] = []
    for (let r = 0; r < WIDE.rows; r++) for (let col = 0; col < WIDE.cols; col++) hexes.push(hex(col - (r - (r & 1)) / 2, r))
    return hexes
  }

  describe('Volley', () => {
    it('may be aimed at any hex within the weapon’s range whose burst of 1 touches a standing foe, in board order', () => {
      const foes = [hex(4, 1), hex(7, 1)]
      const engine = battle([archer(['volley']), goblinAt('goblin', foes[0]), goblinAt('far', foes[1])], noDraws)
      const expected = boardHexes()
        .filter((h) => hexDistance(h, hex(1, 1)) <= 5 && foes.some((f) => hexDistance(h, f) <= 1))
        .map(hexKey)
      expect(centres(engine, 'volley')).toEqual(expected)
      expect(expected).toContain(hexKey(hex(6, 1)))
      expect(expected).not.toContain(hexKey(hex(7, 1)))
      // A longer weapon reaches further.
      const long = battle([archer(['volley'], { attackRange: 6 }), goblinAt('goblin', foes[0]), goblinAt('far', foes[1])], noDraws)
      expect(centres(long, 'volley')).toContain(hexKey(hex(7, 1)))
      expect(() => engine.step(aim('volley', hex(7, 1)))).toThrow('cannot use volley')
    })

    it('rolls each unit touched in roster order, allies too, with the weapon’s dice through resistance as a shot’s', () => {
      const engine = battle(
        [archer(['volley']), goblinAt('goblin', hex(4, 1)), allyAt('cleric', hex(3, 1)), goblinAt('goblin2', hex(5, 0), { resistance: 4 })],
        // goblin: hit, a 1 on the d8; cleric: missed, no dice; goblin2: hit, an 8.
        sequence([HIT, 0, MISS, HIT, 0.99]),
      )
      const [event] = engine.step(aim('volley', hex(4, 1))) as AbilityEvent[]
      expect(event).toMatchObject({ type: 'ability', ability: 'volley', shape: 'burst', at: hex(4, 1), distance: 3, apCost: 6, apAfter: 2, skill: 75 })
      expect(event).not.toHaveProperty('manaCost')
      expect(event.outcomes.map((o) => [o.unit, o.attackRoll, o.hit, o.half, o.damage, o.resisted])).toEqual([
        // 1 + 2 = 3; the goblin's 1 point pierced.
        ['goblin', 10, true, false, 3, 0],
        ['cleric', 80, false, false, 0, 0],
        // 8 + 2 = 10, less 4 − 1 pierced.
        ['goblin2', 10, true, false, 7, 3],
      ])
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 2, recharging: { volley: 2 } })
      expect(formatEvent(event, NAMED)).toBe('Warrior volleys: HITS Goblin for 3 dmg; MISSES Cleric; HITS Goblin Archer for 7 dmg (armour stops 3).')
    })

    it('does at least 1 through any armour, and pierces with a shot’s piercing only', () => {
      const engine = battle([archer(['volley'], { armorPierce: undefined }), goblinAt('goblin', hex(4, 1), { resistance: 20 })], sequence([HIT, 0]))
      const [event] = engine.step(aim('volley', hex(4, 1))) as AbilityEvent[]
      expect(event.outcomes[0]).toMatchObject({ hit: true, damage: 1, resisted: 2 })
    })

    it('asks for a ranged weapon', () => {
      const engine = battle([hero(['volley']), goblinAt('goblin', hex(2, 1))], noDraws)
      expect(centres(engine, 'volley')).toEqual([])
    })
    it('previews the odds on everyone the volley would touch, allies included, at its centre', () => {
      const engine = battle([archer(['volley']), goblinAt('goblin', hex(4, 1)), allyAt('cleric', hex(5, 1))], noDraws)
      const preview = engine.previewAbility('warrior', 'volley', hex(4, 1))!
      expect(preview).toMatchObject({ apCost: 6, manaCost: 0 })
      expect(preview.outcomes.map((o) => o.unit)).toEqual(['goblin', 'cleric'])
      for (const o of preview.outcomes) expect(o.hitChance).toBeGreaterThan(0)
      expect(engine.previewAbility('warrior', 'volley', hex(8, 0))).toBeNull()
    })
  })

  describe('Consecrate', () => {
    it('is aimed only at the user’s hex, and only while a foe stands beside it', () => {
      const engine = battle([hero(['consecrate']), goblinAt('goblin', hex(2, 1)), goblinAt('goblin2', hex(4, 1))], noDraws)
      expect(centres(engine, 'consecrate')).toEqual([hexKey(hex(1, 1))])
      expect(() => engine.step(aim('consecrate', hex(2, 1)))).toThrow('cannot use consecrate')
      const alone = battle([hero(['consecrate']), goblinAt('goblin', hex(3, 1)), allyAt('cleric', hex(0, 1))], noDraws)
      expect(centres(alone, 'consecrate')).toEqual([])
      expect(() => alone.step(aim('consecrate', hex(1, 1)))).toThrow('cannot use consecrate')
    })

    it('strikes only the foes beside the user: 2d6 through no resistance, half on a miss, double dice as bane; 5 mana and 5 AP', () => {
      const engine = battle(
        [
          hero(['consecrate']),
          goblinAt('goblin', hex(2, 1), { resistance: 5 }),
          allyAt('cleric', hex(0, 1)),
          { id: 'troll', side: 'enemy', stats: TROLL_STATS, position: hex(2, 0) },
          goblinAt('goblin2', hex(3, 1)),
        ],
        // goblin: hit, 4 and 4; troll: missed, then four dice (bane) 1, 1, 1, 6, halved.
        sequence([HIT, 0.5, 0.5, MISS, 0, 0, 0, 0.99]),
      )
      const [event] = engine.step(aim('consecrate', hex(1, 1))) as AbilityEvent[]
      expect(event).toMatchObject({ ability: 'consecrate', at: hex(1, 1), distance: 0, apCost: 5, apAfter: 3, manaCost: 5, manaAfter: 0, facing: EAST })
      expect(event.outcomes.map((o) => [o.unit, o.hit, o.half, o.damage, o.hpAfter])).toEqual([
        ['goblin', true, false, 8, 22],
        ['troll', false, true, 4, 12],
      ])
      expect(event.outcomes[0]).not.toHaveProperty('resisted')
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 3, mana: 0, recharging: { consecrate: 2 } })
      expect(unitOf(engine, 'cleric').hp).toBe(WARRIOR_STATS.maxHp)
      expect(formatEvent(event, NAMED)).toBe('Warrior consecrates the ground: HITS Goblin for 8 dmg; MISSES Troll, 4 dmg (half).')
    })

    it('rolls 4d6 against the regenerating on a hit and 2d6 against the rest', () => {
      const engine = battle(
        [hero(['consecrate']), { id: 'troll', side: 'enemy', stats: { ...TROLL_STATS, maxHp: 40 }, position: hex(2, 0) }, goblinAt('goblin', hex(2, 1))],
        sequence([HIT, 0.99, 0.99, 0.99, 0.99, HIT, 0.99, 0.99]),
      )
      const [event] = engine.step(aim('consecrate', hex(1, 1))) as AbilityEvent[]
      // Roster order: the troll first (24 on four dice), then the goblin (12 on two).
      expect(event.outcomes.map((o) => [o.unit, o.damage])).toEqual([['troll', 24], ['goblin', 12]])
    })

    it('asks for its mana', () => {
      const engine = battle([hero(['consecrate'], { magic: { ...MANA, maxMana: 4 } }), goblinAt('goblin', hex(2, 1))], noDraws)
      expect(centres(engine, 'consecrate')).toEqual([])
    })
  })

  describe('Taunt', () => {
    it('lays Taunted for a turn on every foe within 2 hexes and no one else, drawing nothing, for 3 AP', () => {
      const engine = battle(
        [hero(['taunt']), goblinAt('goblin', hex(2, 1)), allyAt('cleric', hex(0, 1)), goblinAt('goblin2', hex(3, 1)), goblinAt('far', hex(4, 1))],
        noDraws,
      )
      expect(centres(engine, 'taunt')).toEqual([hexKey(hex(1, 1))])
      expect(engine.previewAbility('warrior', 'taunt', hex(1, 1))).toEqual({
        apCost: 3, manaCost: 0, outcomes: [{ unit: 'goblin', hitChance: null }, { unit: 'goblin2', hitChance: null }],
      })
      expect(engine.previewAbility('warrior', 'taunt', hex(2, 1))).toBeNull()
      const [event] = engine.step(aim('taunt', hex(1, 1))) as AbilityEvent[]
      expect(event).toMatchObject({ ability: 'taunt', at: hex(1, 1), apCost: 3, apAfter: 5 })
      expect(event.outcomes).toEqual(
        ['goblin', 'goblin2'].map((unit) => ({
          unit, attackRoll: null, chance: null, defenderAc: null, hit: true, critical: false, fumble: false, image: false,
          damage: 0, warded: 0, half: false, healed: 0, hpBefore: 30, hpAfter: 30, status: { id: 'taunted', turnsLeft: 1, source: 'warrior' },
        })),
      )
      expect(unitOf(engine, 'far').statuses).toEqual([])
      expect(unitOf(engine, 'cleric').statuses).toEqual([])
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 5, recharging: { taunt: 2 }, statuses: [] })
      expect(formatEvent(event, NAMED)).toBe('Warrior taunts 2 foes.')
      expect(formatEvent({ ...event, outcomes: event.outcomes.slice(0, 1) }, NAMED)).toBe('Warrior taunts 1 foe.')
    })

    it('is not legal with no foe within 2 hexes', () => {
      const engine = battle([hero(['taunt']), goblinAt('goblin', hex(4, 1)), allyAt('cleric', hex(0, 1))], noDraws)
      expect(centres(engine, 'taunt')).toEqual([])
      expect(() => engine.step(aim('taunt', hex(1, 1)))).toThrow('cannot use taunt')
    })

    it('lays Taunted on a mirrored foe without spending an image', () => {
      const plain = new BattleEngine({ board: WIDE, units: [hero(['taunt']), goblinAt('goblin', hex(2, 1))] }, { seed: 1 })
      const saved = JSON.parse(JSON.stringify(plain.snapshot()))
      const goblin = saved.units.find((u: { id: string }) => u.id === 'goblin')
      goblin.statuses = [{ id: 'mirrored', turnsLeft: 2, images: 2 }]
      const engine = BattleEngine.restore(saved)
      const [event] = engine.step(aim('taunt', hex(1, 1))) as AbilityEvent[]
      expect(event.outcomes[0]).toMatchObject({ image: false, status: { id: 'taunted', turnsLeft: 1 } })
      expect(unitOf(engine, 'goblin').statuses).toContainEqual({ id: 'mirrored', turnsLeft: 2, images: 2 })
    })
  })

  it('replays Volley, Consecrate and Taunt from the seed, and plays on identically from a snapshot', () => {
    const field = {
      board: WIDE,
      units: [
        archer(['volley']),
        { ...hero(['consecrate', 'taunt'], { actionPoints: 12 }), id: 'paladin', position: hex(4, 0) },
        goblinAt('goblin', hex(4, 1)),
        goblinAt('goblin2', hex(5, 0)),
        { id: 'troll', side: 'enemy' as const, stats: TROLL_STATS, position: hex(5, 1) },
      ],
    }
    const opening: Action[] = [aim('taunt', hex(4, 0), 'paladin'), aim('consecrate', hex(4, 0), 'paladin'), aim('volley', hex(5, 1))]
    const run = () => {
      const engine = new BattleEngine(field, { seed: 11 })
      for (const action of opening) engine.step(action)
      return engine
    }
    const first = run()
    expect(run().getLog()).toEqual(first.getLog())
    const restored = BattleEngine.restore(JSON.parse(JSON.stringify(first.snapshot())))
    expect(restored.legalActions()).toEqual(first.legalActions())
    const play = (engine: BattleEngine) => {
      for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
        engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng: () => 0 }))
      }
      return engine.getLog()
    }
    expect(play(restored)).toEqual(play(first))
  })

  it('leaves the aggressive policy choosing a legal action for a unit that holds the area techniques', () => {
    const engine = new BattleEngine(
      { board: WIDE, units: [archer(['volley', 'taunt', 'consecrate']), goblinAt('goblin', hex(2, 1)), goblinAt('goblin2', hex(4, 1))] },
      { seed: 3 },
    )
    const legal = engine.legalActions()
    expect(legal.some((a) => a.type === 'ability' && a.ability === 'volley')).toBe(true)
    const chosen = POLICIES.aggressive({ state: engine.getState(), legal, rng: () => 0 })
    expect(legal).toContainEqual(chosen)
  })
})

describe('BattleEngine Taunt, Rooted and Pin', () => {
  const WIDE = { cols: 9, rows: 3 }
  const MANA = { maxMana: 5, skill: 50, spells: [] }
  const hero = (abilities: AbilityId[], stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...WARRIOR,
    stats: { ...WARRIOR_STATS, abilities, magic: MANA, ...stats },
    ...extra,
  })
  /** A goblin of 30 hit points, so a blow leaves it standing. */
  const goblinAt = (id: string, position: Hex, stats: Partial<CombatantStats> = {}): UnitSetup => ({
    ...GOBLIN, id, position, stats: { ...GOBLIN_STATS, maxHp: 30, ...stats },
  })
  /** The cleric beside both the warrior at (1,1) and the goblin at (2,1). */
  const cleric = (extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...CLERIC, position: hex(1, 2), ...extra })
  const battle = (units: UnitSetup[], rng: number[] = [0.5]) => new BattleEngine({ board: WIDE, units }, { rng: sequence(rng) })
  /** The warrior's Taunt, from its hex. */
  const TAUNT: Action = { type: 'ability', unit: 'warrior', ability: 'taunt', at: hex(1, 1) }
  /** A goblin taunted by the warrior, or not, on its own turn: the warrior beside it and the cleric too. */
  const tauntedTurn = (taunted: boolean, goblin: Partial<CombatantStats> = {}, rng: number[] = [0.5]) => {
    const engine = battle([hero(['taunt']), goblinAt('goblin', hex(2, 1), goblin), cleric()], rng)
    if (taunted) engine.step(TAUNT)
    engine.step(END_TURN)
    return engine
  }

  describe('Taunted', () => {
    it('takes TAUNT_PENALTY off a taunted unit’s attack on anyone but its taunter, recorded on the event', () => {
      expect(TAUNT_PENALTY).toBe(25)
      const atCleric: Action = { type: 'attack', unit: 'goblin', target: 'cleric' }
      const [plain] = tauntedTurn(false).step(atCleric) as AttackEvent[]
      const [taunted] = tauntedTurn(true).step(atCleric) as AttackEvent[]
      expect(taunted.chance).toBe(plain.chance - 25)
      expect(taunted.tauntPenalty).toBe(25)
      expect(plain).not.toHaveProperty('tauntPenalty')
      const [atTaunter] = tauntedTurn(true).step(ATTACK_WARRIOR) as AttackEvent[]
      const [atWarrior] = tauntedTurn(false).step(ATTACK_WARRIOR) as AttackEvent[]
      expect(atTaunter.chance).toBe(atWarrior.chance)
      expect(atTaunter).not.toHaveProperty('tauntPenalty')
    })

    it('shows the penalty in previewAttack', () => {
      const plain = tauntedTurn(false).previewAttack('goblin', 'cleric')!
      const taunted = tauntedTurn(true).previewAttack('goblin', 'cleric')!
      expect(taunted.hitChance).toBeCloseTo(plain.hitChance - 0.25)
      expect(tauntedTurn(true).previewAttack('goblin', 'warrior')!.hitChance).toBe(tauntedTurn(false).previewAttack('goblin', 'warrior')!.hitChance)
    })

    it('takes it off a free attack at a mover other than the taunter', () => {
      const run = (taunted: boolean, mover: string, to: Hex) => {
        const engine = battle([hero(['taunt']), goblinAt('goblin', hex(2, 1)), cleric()], [FUMBLE])
        if (taunted) engine.step(TAUNT)
        return engine.step({ type: 'move', unit: mover, to }).find((e): e is AttackEvent => e.type === 'attack')!
      }
      const away = hex(0, 2)
      expect(run(true, 'cleric', away)).toMatchObject({ opportunity: true, tauntPenalty: 25, chance: run(false, 'cleric', away).chance - 25 })
      const back = hex(0, 1)
      expect(run(true, 'warrior', back)).not.toHaveProperty('tauntPenalty')
      expect(run(true, 'warrior', back).chance).toBe(run(false, 'warrior', back).chance)
    })

    it('takes it off each roll of a hostile spell, and previewCast shows it', () => {
      const caster = { magic: { maxMana: 10, skill: 60, spells: ['magic_arrow' as SpellId] } }
      const cast = (target: string): Action => ({ type: 'cast', unit: 'goblin', spell: 'magic_arrow', target })
      const [plain] = tauntedTurn(false, caster).step(cast('cleric')) as CastEvent[]
      const [taunted] = tauntedTurn(true, caster).step(cast('cleric')) as CastEvent[]
      expect(taunted.outcomes[0]).toMatchObject({ tauntPenalty: 25, chance: plain.outcomes[0].chance! - 25 })
      expect(plain.outcomes[0]).not.toHaveProperty('tauntPenalty')
      const [atTaunter] = tauntedTurn(true, caster).step(cast('warrior')) as CastEvent[]
      expect(atTaunter.outcomes[0]).not.toHaveProperty('tauntPenalty')
      const preview = (engine: BattleEngine) => engine.previewCast('goblin', 'magic_arrow', 'cleric')!.outcomes[0].hitChance!
      expect(preview(tauntedTurn(true, caster))).toBeCloseTo(preview(tauntedTurn(false, caster)) - 0.25)
    })

    it('takes it off each roll of an area ability at a unit other than the taunter', () => {
      const web: Action = { type: 'ability', unit: 'goblin', ability: 'spider_web', at: hex(1, 2) }
      const [plain] = tauntedTurn(false, { abilities: ['spider_web'] }).step(web) as AbilityEvent[]
      const [taunted] = tauntedTurn(true, { abilities: ['spider_web'] }).step(web) as AbilityEvent[]
      const outcome = (event: AbilityEvent, unit: string) => event.outcomes.find((o) => o.unit === unit)!
      expect(outcome(taunted, 'cleric')).toMatchObject({ tauntPenalty: 25, chance: outcome(plain, 'cleric').chance! - 25 })
      expect(outcome(taunted, 'warrior')).not.toHaveProperty('tauntPenalty')
      expect(outcome(taunted, 'warrior').chance).toBe(outcome(plain, 'warrior').chance)
    })

    it('names the newer taunter, keeping the longer duration', () => {
      const field = new BattleEngine(
        { board: WIDE, units: [hero(['taunt']), { ...hero(['taunt']), id: 'paladin', position: hex(1, 0) }, goblinAt('goblin', hex(2, 1))] },
        { seed: 1 },
      )
      const saved = JSON.parse(JSON.stringify(field.snapshot()))
      saved.units.find((u: { id: string }) => u.id === 'goblin').statuses = [{ id: 'taunted', turnsLeft: 2, source: 'warrior' }]
      const engine = BattleEngine.restore(saved)
      engine.step({ type: 'ability', unit: 'paladin', ability: 'taunt', at: hex(1, 0) })
      expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'taunted', turnsLeft: 2, source: 'paladin' }])
    })

    it('ends on every unit its taunter taunted when the taunter falls, and on no other', () => {
      const engine = battle(
        [
          hero(['taunt'], {}, { hp: 1 }),
          { ...hero(['taunt']), id: 'paladin', position: hex(6, 1) },
          goblinAt('goblin', hex(2, 1)),
          goblinAt('goblin2', hex(2, 0)),
          goblinAt('goblin3', hex(7, 1)),
        ],
        [0.99, 0.99],
      )
      engine.step(TAUNT)
      engine.step({ type: 'ability', unit: 'paladin', ability: 'taunt', at: hex(6, 1) })
      engine.step(END_TURN)
      const events = engine.step(ATTACK_WARRIOR)
      expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down', 'status_end', 'status_end'])
      expect(events.slice(2)).toMatchObject([
        { unit: 'goblin', status: 'taunted', reason: 'source_fell' },
        { unit: 'goblin2', status: 'taunted', reason: 'source_fell' },
      ])
      expect(formatEvent(events[2], NAMES)).toBe('Goblin is no longer taunted.')
      expect(unitOf(engine, 'goblin3').statuses).toEqual([{ id: 'taunted', turnsLeft: 1, source: 'paladin' }])
    })
  })

  describe('Rooted', () => {
    const ROOTED = { traits: ['rooted' as const] }
    /** The rooted warrior beside a goblin, and the cleric behind it. */
    const field = (warrior: Partial<CombatantStats> = ROOTED, rng: number[] = [FUMBLE]) =>
      battle([hero([], warrior), goblinAt('goblin', hex(2, 1)), CLERIC], rng)

    it('is laid for 2 turns, before the count-down, on a unit with the trait that ends its turn unmoved', () => {
      const engine = field()
      const events = engine.step(END_TURN)
      expect(events[0]).toEqual<StatusLaidEvent>({ type: 'status_laid', seq: events[0].seq, round: 1, unit: 'warrior', status: 'rooted', turns: 2, cause: 'rooted' })
      expect(events.map((e) => e.type)).toEqual(['status_laid', 'end_turn'])
      expect(formatEvent(events[0], NAMES)).toBe('Warrior holds their ground (rooted).')
      const warrior = engine.getState().units.find((u) => u.id === 'warrior')!
      expect(warrior.statuses).toEqual([{ id: 'rooted', turnsLeft: 1 }])
      expect(effectiveStats({ stats: warrior, statuses: warrior.statuses })).toMatchObject({ ac: WARRIOR_STATS.ac + 10, resistance: 2 })
      const [blow] = engine.step(ATTACK_WARRIOR) as AttackEvent[]
      expect(blow).toMatchObject({ defenderAc: WARRIOR_STATS.ac + 10, defenderResistance: 2 })
    })

    it('is laid on no unit without the trait, nor on one that moved', () => {
      expect(field({}).step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
      const moved = field()
      moved.step({ type: 'move', unit: 'warrior', to: hex(1, 0) })
      expect(moved.step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
      expect(unitOf(moved, 'warrior').statuses).toEqual([])
    })

    it('ends on the first step, before the free attack that step provokes is rolled', () => {
      const engine = field()
      engine.step(END_TURN)
      engine.step(END_TURN)
      expect(unitOf(engine, 'warrior').statuses).toEqual([{ id: 'rooted', turnsLeft: 1 }])
      const events = engine.step({ type: 'move', unit: 'warrior', to: hex(1, 0) })
      expect(events.map((e) => e.type)).toEqual(['status_end', 'move', 'attack', 'move'])
      expect(events[0]).toMatchObject<Partial<StatusEndEvent>>({ unit: 'warrior', status: 'rooted', reason: 'moved' })
      expect(formatEvent(events[0], NAMES)).toBe('Warrior is no longer rooted.')
      expect(events[2]).toMatchObject({ opportunity: true, defenderAc: WARRIOR_STATS.ac })
      expect(engine.step(END_TURN).map((e) => e.type)).toEqual(['end_turn'])
    })

    it('lapses after the unit’s next turn without the trait, and is laid again while it stays unmoved', () => {
      const again = field()
      again.step(END_TURN)
      again.step(END_TURN)
      expect(again.step(END_TURN).map((e) => e.type)).toEqual(['status_laid', 'end_turn'])
      expect(unitOf(again, 'warrior').statuses).toEqual([{ id: 'rooted', turnsLeft: 1 }])
      const lapsed = field()
      lapsed.step(END_TURN)
      lapsed.step(END_TURN)
      lapsed.step({ type: 'equip', unit: 'warrior', stats: { ...WARRIOR_STATS, abilities: [], magic: MANA } })
      const events = lapsed.step(END_TURN)
      expect(events.map((e) => e.type)).toEqual(['status_end', 'end_turn'])
      expect(events[0]).toMatchObject({ unit: 'warrior', status: 'rooted', reason: 'expired' })
    })
  })

  describe('Pinned', () => {
    it('leaves a foe hit by Pin no legal move on its next turn, though it still attacks, and ends after that turn', () => {
      const engine = battle([hero(['pin']), goblinAt('goblin', hex(2, 1)), CLERIC], [0.5, 0.5, FUMBLE])
      const [pin] = engine.step({ type: 'ability', unit: 'warrior', ability: 'pin', target: 'goblin' }) as AttackEvent[]
      expect(pin).toMatchObject({ hit: true, status: { id: 'pinned', turnsLeft: 1 }, apCost: WARRIOR_STATS.attackApCost + 1, manaCost: 3, manaAfter: 2 })
      expect(formatEvent(pin, NAMES)).toMatch(/HITS Goblin for 6 dmg \(armour stops 1\), pinned\.$/)
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 8 - (WARRIOR_STATS.attackApCost + 1), mana: 2 })
      engine.step(END_TURN)
      const legal = engine.legalActions('goblin')
      expect(legal.filter((a) => a.type === 'move')).toEqual([])
      expect(legal).toContainEqual(ATTACK_WARRIOR)
      expect(engine.previewMove('goblin', hex(3, 1))).toBeNull()
      expect(() => engine.step({ type: 'move', unit: 'goblin', to: hex(3, 1) })).toThrow('cannot move')
      engine.step(ATTACK_WARRIOR)
      const events = engine.step(END_TURN)
      expect(events[0]).toMatchObject({ type: 'status_end', unit: 'goblin', status: 'pinned', reason: 'expired' })
    })

    it('leaves a pinned unit its free attacks', () => {
      const engine = battle([hero(['pin']), goblinAt('goblin', hex(2, 1)), cleric()], [0.5, 0.5, FUMBLE])
      engine.step({ type: 'ability', unit: 'warrior', ability: 'pin', target: 'goblin' })
      expect(unitOf(engine, 'goblin').statuses).toEqual([{ id: 'pinned', turnsLeft: 1 }])
      const events = engine.step({ type: 'move', unit: 'cleric', to: hex(0, 2) })
      expect(events.find((e) => e.type === 'attack')).toMatchObject({ attacker: 'goblin', defender: 'cleric', opportunity: true })
    })

    it('pins with Pinning Shot from range likewise', () => {
      const archer = hero(['pinning_shot'], { attackApCost: 4, attackRange: 5, weapon: 'Bow' })
      const engine = battle([archer, goblinAt('goblin', hex(4, 1))], [0.5, 0.5])
      const [shot] = engine.step({ type: 'ability', unit: 'warrior', ability: 'pinning_shot', target: 'goblin' }) as AttackEvent[]
      expect(shot).toMatchObject({ melee: false, apCost: 5, manaCost: 3, status: { id: 'pinned', turnsLeft: 1 } })
      engine.step(END_TURN)
      expect(engine.legalActions('goblin').filter((a) => a.type === 'move')).toEqual([])
    })
  })

  describe('snapshots', () => {
    it('carry moved and a taunt’s source, and play on to the same events', () => {
      const units = [hero(['taunt']), goblinAt('goblin', hex(2, 1)), goblinAt('goblin2', hex(5, 1)), cleric({ position: hex(0, 1) })]
      const run = () => {
        const engine = new BattleEngine({ board: WIDE, units }, { seed: 7 })
        engine.step({ type: 'move', unit: 'cleric', to: hex(0, 0) })
        engine.step(TAUNT)
        return engine
      }
      const first = run()
      expect(unitOf(first, 'cleric').moved).toBe(true)
      expect(unitOf(first, 'warrior')).not.toHaveProperty('moved')
      const saved = first.snapshot()
      expect(saved.units.find((u) => u.id === 'cleric')!.moved).toBe(true)
      expect(saved.units.find((u) => u.id === 'goblin')!.statuses).toEqual([{ id: 'taunted', turnsLeft: 1, source: 'warrior' }])
      const restored = BattleEngine.restore(JSON.parse(JSON.stringify(saved)))
      const play = (engine: BattleEngine) => {
        for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
          engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng: () => 0 }))
        }
        return engine.getLog()
      }
      expect(play(restored)).toEqual(play(first))
    })

    it('restore a snapshot without moved (save version 23) as not moved', () => {
      const engine = battle([hero([], { traits: ['rooted'] }), goblinAt('goblin', hex(2, 1))])
      const plain = new BattleEngine({ board: WIDE, units: [hero([], { traits: ['rooted'] }), goblinAt('goblin', hex(2, 1))] }, { seed: 1 })
      expect(engine.getState().units.every((u) => u.moved === undefined)).toBe(true)
      const saved = JSON.parse(JSON.stringify(plain.snapshot()))
      for (const unit of saved.units) delete unit.moved
      const restored = BattleEngine.restore(saved)
      expect(restored.snapshot().units.map((u) => u.moved)).toEqual([false, false])
      expect(restored.step(END_TURN)[0]).toMatchObject({ type: 'status_laid', unit: 'warrior' })
    })
  })
})

describe('BattleEngine attack and movement traits', () => {
  const WIDE = { cols: 9, rows: 3 }
  /** The warrior with `stats` added, at (1,1) unless moved. */
  const fighter = (stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...WARRIOR,
    stats: { ...WARRIOR_STATS, ...stats },
    ...extra,
  })
  /** A goblin of 30 hit points, so a blow leaves it standing. */
  const goblinAt = (position: Hex, stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...GOBLIN, position, stats: { ...GOBLIN_STATS, maxHp: 30, ...stats }, ...extra,
  })
  const ARCHER: Partial<CombatantStats> = { attackApCost: 4, attackRange: 5, weapon: 'Bow' }
  /** An rng that plays `values` (the last repeated) and counts its draws. */
  const counting = (values: number[]) => {
    let i = 0
    const rng = () => values[Math.min(i++, values.length - 1)]
    return { rng, draws: () => i }
  }
  const battle = (units: UnitSetup[], rng: () => number) => new BattleEngine({ board: WIDE, units }, { rng })
  const attacks = (events: readonly BattleEvent[]) => events.filter((e): e is AttackEvent => e.type === 'attack')
  /** A roll of 50: a hit within most chances here, and no critical. */
  const HIT = 0.5
  /** A roll of 1: a critical hit. */
  const CRIT = 0.99
  /** A roll of 60. */
  const ROLL_60 = 0.4

  describe('Iron Skin (free attacks)', () => {
    const IRON = { opportunity: { toHit: 15, damage: 3 } }
    /** The warrior steps away from the goblin, which strikes it as it goes. */
    const breakAway = (goblin: Partial<CombatantStats>, rolls: number[]) => {
      const { rng, draws } = counting(rolls)
      const engine = battle([fighter(), goblinAt(hex(2, 1), goblin)], rng)
      const [free] = attacks(engine.step(move('warrior', hex(0, 1))))
      return { free, draws: draws() }
    }

    it('adds its to-hit and damage to a free attack, and nothing to its own-turn attack', () => {
      const plain = breakAway({}, [ROLL_60, HIT])
      const iron = breakAway(IRON, [ROLL_60, HIT])
      expect(plain.free).toMatchObject({ opportunity: true, hit: false })
      expect(iron.free).toMatchObject({ opportunity: true, hit: true, chance: plain.free.chance + 15 })
      const [plainHit, ironHit] = [breakAway({}, [HIT, HIT]).free, breakAway(IRON, [HIT, HIT]).free]
      expect(ironHit.rolled).toBe(plainHit.rolled + 3)
      const own = (goblin: Partial<CombatantStats>) => {
        const engine = battle([fighter(), goblinAt(hex(2, 1), goblin)], sequence([HIT]))
        engine.step(END_TURN)
        return attacks(engine.step(ATTACK_WARRIOR))[0]
      }
      expect(own(IRON)).toMatchObject({ chance: own({}).chance, rolled: own({}).rolled })
    })

    it('draws as a plain free attack does', () => {
      expect(breakAway(IRON, [HIT, HIT]).draws).toBe(breakAway({}, [HIT, HIT]).draws)
    })
  })

  describe('Counter', () => {
    const COUNTER = { traits: ['counter' as const] }
    /** The warrior and the cleric beside the goblin, the warrior striking first. */
    const field = (goblin: Partial<CombatantStats> = COUNTER, rolls: number[] = [FUMBLE], warrior: Partial<CombatantStats> = {}) =>
      battle([fighter(warrior), goblinAt(hex(2, 1), goblin), { ...CLERIC, position: hex(1, 2) }], sequence(rolls))

    it('strikes back once, free, at a melee attacker of the side in turn that misses it', () => {
      const engine = field()
      const events = engine.step(ATTACK_GOBLIN)
      expect(events.map((e) => e.type)).toEqual(['attack', 'attack'])
      const [miss, back] = attacks(events)
      expect(miss).toMatchObject({ attacker: 'warrior', hit: false })
      expect(miss).not.toHaveProperty('counter')
      expect(back).toMatchObject({ attacker: 'goblin', defender: 'warrior', counter: true, opportunity: true, apCost: 0 })
      expect(formatEvent(back, NAMES)).toMatch(/^Goblin strikes back\. Goblin rolls 100/)
      expect(unitOf(engine, 'goblin').reactionReady).toBe(false)
      // Its reaction is spent: the cleric's miss brings none.
      expect(engine.step({ type: 'attack', unit: 'cleric', target: 'goblin' }).map((e) => e.type)).toEqual(['attack'])
    })

    it('does not strike back at a hit, a shot, or with a bow, nor without the trait', () => {
      expect(field(COUNTER, [HIT, HIT]).step(ATTACK_GOBLIN).map((e) => e.type)).toEqual(['attack'])
      expect(field({}).step(ATTACK_GOBLIN).map((e) => e.type)).toEqual(['attack'])
      expect(field({ ...COUNTER, ...ARCHER }).step(ATTACK_GOBLIN).map((e) => e.type)).toEqual(['attack'])
      const shot = battle([fighter(ARCHER), goblinAt(hex(2, 1), COUNTER)], sequence([FUMBLE]))
      expect(shot.step(ATTACK_GOBLIN).map((e) => e.type)).toEqual(['attack'])
    })

    it('does not strike back at an attacker out of its reach', () => {
      const spear = battle([fighter({ attackRange: 2, reach: true }, { position: hex(0, 1) }), goblinAt(hex(2, 1), COUNTER)], sequence([FUMBLE]))
      expect(spear.step(ATTACK_GOBLIN).map((e) => e.type)).toEqual(['attack'])
    })

    it('never comes in its own side’s turn, nor off a free attack or a counter', () => {
      // The countering warrior is missed by a free attack as it steps away in its own turn.
      const engine = battle([fighter(COUNTER), goblinAt(hex(2, 1), COUNTER)], sequence([FUMBLE]))
      expect(attacks(engine.step(move('warrior', hex(0, 1))))).toHaveLength(1)
      // A counter that misses brings no counter back.
      const both = field(COUNTER, [FUMBLE], COUNTER)
      expect(attacks(both.step(ATTACK_GOBLIN))).toHaveLength(2)
    })

    it('comes straight after the missed strike of a routine, and a counter that fells the attacker ends it', () => {
      const claws = { abilities: ['troll_claws' as AbilityId] }
      const routine: Action = { type: 'ability', unit: 'warrior', ability: 'troll_claws', target: 'goblin' }
      const events = field(COUNTER, [FUMBLE], claws).step(routine)
      expect(attacks(events).map((e) => [e.attacker, e.counter ?? false])).toEqual([['warrior', false], ['goblin', true], ['warrior', false]])
      const felled = battle(
        [fighter(claws, { hp: 1 }), goblinAt(hex(2, 1), COUNTER), { ...CLERIC, position: hex(0, 0) }],
        sequence([FUMBLE, CRIT, CRIT]),
      ).step(routine)
      expect(felled.map((e) => e.type)).toEqual(['attack', 'attack', 'unit_down'])
    })
  })

  describe('Tumble', () => {
    it('provokes no free attack, and previewMove lists none', () => {
      const run = (stats: Partial<CombatantStats>) => battle([fighter(stats), goblinAt(hex(2, 1))], sequence([HIT]))
      expect(run({}).previewMove('warrior', hex(0, 1))!.provokes).toEqual(['goblin'])
      const tumbler = run({ traits: ['tumble'] })
      expect(tumbler.previewMove('warrior', hex(0, 1))!.provokes).toEqual([])
      expect(tumbler.step(move('warrior', hex(0, 1))).map((e) => e.type)).toEqual(['move'])
    })
  })

  describe('Skirmisher', () => {
    const SKIRMISHER = { movedToHit: 10 }
    it('adds its bonus to an attack after a step this turn, and not without one', () => {
      const stepIn = (stats: Partial<CombatantStats>) => {
        const engine = battle([fighter(stats), goblinAt(hex(3, 1))], sequence([HIT]))
        engine.step(move('warrior', hex(2, 1)))
        return attacks(engine.step(ATTACK_GOBLIN))[0]
      }
      expect(stepIn(SKIRMISHER).chance).toBe(stepIn({}).chance + 10)
      const standing = (stats: Partial<CombatantStats>) => attacks(battle([fighter(stats), goblinAt(hex(2, 1))], sequence([HIT])).step(ATTACK_GOBLIN))[0]
      expect(standing(SKIRMISHER).chance).toBe(standing({}).chance)
      expect(battle([fighter(SKIRMISHER), goblinAt(hex(3, 1))], sequence([HIT])).previewAttack('warrior', 'goblin')).toBeNull()
    })

    it('shows it in previewAttack after a step', () => {
      const preview = (stats: Partial<CombatantStats>) => {
        const engine = battle([fighter(stats), goblinAt(hex(3, 1))], sequence([HIT]))
        engine.step(move('warrior', hex(2, 1)))
        return engine.previewAttack('warrior', 'goblin')!.hitChance
      }
      expect(preview(SKIRMISHER)).toBeCloseTo(preview({}) + 0.1)
    })

    it('adds nothing to a free attack, though the unit moved in its own turn', () => {
      const free = (stats: Partial<CombatantStats>) => {
        const engine = battle([fighter(stats), goblinAt(hex(3, 1))], sequence([HIT]))
        engine.step(move('warrior', hex(2, 1)))
        engine.step(END_TURN)
        return attacks(engine.step(move('goblin', hex(4, 1))))[0]
      }
      expect(free(SKIRMISHER)).toMatchObject({ opportunity: true, chance: free({}).chance })
    })

    it('draws as a plain attack after a step does', () => {
      const stepIn = (stats: Partial<CombatantStats>) => {
        const { rng, draws } = counting([HIT])
        const engine = battle([fighter(stats), goblinAt(hex(3, 1))], rng)
        engine.step(move('warrior', hex(2, 1)))
        engine.step(ATTACK_GOBLIN)
        return draws()
      }
      expect(stepIn(SKIRMISHER)).toBe(stepIn({}))
    })
  })

  describe('Backstab', () => {
    const BACKSTAB = { rear: { toHit: 15, damage: 4 } }
    /** The cleric draws the goblin round to face east; the warrior then strikes its rear from the west. */
    const fromRear = (stats: Partial<CombatantStats>, rolls: number[] = [FUMBLE, HIT, HIT]) => {
      const { rng, draws } = counting(rolls)
      const engine = battle([fighter(stats), goblinAt(hex(2, 1)), { ...CLERIC, position: hex(3, 1) }], rng)
      engine.step({ type: 'attack', unit: 'cleric', target: 'goblin' })
      const blow = attacks(engine.step(ATTACK_GOBLIN))[0]
      return { blow, draws: draws() }
    }

    it('adds its to-hit and damage to a blow from the rear', () => {
      const plain = fromRear({}).blow
      const stab = fromRear(BACKSTAB).blow
      expect(plain).toMatchObject({ arc: 'rear', hit: true })
      expect(stab).toMatchObject({ arc: 'rear', chance: plain.chance + 15, rolled: plain.rolled + 4 })
      expect(fromRear(BACKSTAB).draws).toBe(fromRear({}).draws)
    })

    it('adds nothing from the front, and previewAttack shows it from the rear', () => {
      const front = (stats: Partial<CombatantStats>) => attacks(battle([fighter(stats), goblinAt(hex(2, 1))], sequence([HIT])).step(ATTACK_GOBLIN))[0]
      expect(front(BACKSTAB)).toMatchObject({ arc: 'front', chance: front({}).chance, rolled: front({}).rolled })
      const preview = (stats: Partial<CombatantStats>) => {
        const engine = battle([fighter(stats), goblinAt(hex(2, 1)), { ...CLERIC, position: hex(3, 1) }], sequence([FUMBLE]))
        engine.step({ type: 'attack', unit: 'cleric', target: 'goblin' })
        return engine.previewAttack('warrior', 'goblin')!
      }
      expect(preview(BACKSTAB).hitChance).toBeCloseTo(preview({}).hitChance + 0.15)
    })
  })

  describe('Ambush', () => {
    const AMBUSH = { traits: ['ambush' as const], attackApCost: 4 }

    it('adds AMBUSH_BONUS to the first own-turn attack and makes its hit critical, once', () => {
      expect(AMBUSH_BONUS).toBe(25)
      const engine = battle([fighter(AMBUSH), goblinAt(hex(2, 1))], sequence([HIT]))
      expect(engine.previewAttack('warrior', 'goblin')!.hitChance).toBeCloseTo(
        battle([fighter({ attackApCost: 4 }), goblinAt(hex(2, 1))], sequence([HIT])).previewAttack('warrior', 'goblin')!.hitChance + 0.25,
      )
      const [first] = attacks(engine.step(ATTACK_GOBLIN))
      const [second] = attacks(engine.step(ATTACK_GOBLIN))
      const plain = attacks(battle([fighter({ attackApCost: 4 }), goblinAt(hex(2, 1))], sequence([HIT])).step(ATTACK_GOBLIN))[0]
      expect(first).toMatchObject({ ambush: true, hit: true, critical: true, chance: plain.chance + 25 })
      expect(plain.critical).toBe(false)
      expect(second).toMatchObject({ critical: false, chance: plain.chance })
      expect(second).not.toHaveProperty('ambush')
    })

    it('draws for its critical as a natural critical does, and no more', () => {
      const ambush = counting([HIT])
      battle([fighter(AMBUSH), goblinAt(hex(2, 1))], ambush.rng).step(ATTACK_GOBLIN)
      const natural = counting([CRIT, HIT])
      battle([fighter({ attackApCost: 4 }), goblinAt(hex(2, 1))], natural.rng).step(ATTACK_GOBLIN)
      expect(ambush.draws()).toBe(natural.draws())
    })

    it('is not spent by a free attack before it', () => {
      const engine = battle([fighter(AMBUSH), goblinAt(hex(2, 1))], sequence([HIT]))
      engine.step(END_TURN)
      const [free] = attacks(engine.step(move('goblin', hex(3, 1))))
      expect(free).toMatchObject({ attacker: 'warrior', opportunity: true })
      expect(free).not.toHaveProperty('ambush')
      engine.step(END_TURN)
      engine.step(move('warrior', hex(2, 1)))
      expect(attacks(engine.step(ATTACK_GOBLIN))[0]).toMatchObject({ ambush: true, critical: true })
    })
  })

  describe('Executioner', () => {
    it('adds its damage against a foe at half its hit points or less before the blow', () => {
      const blow = (stats: Partial<CombatantStats>, hp: number) =>
        attacks(battle([fighter(stats), goblinAt(hex(2, 1), {}, { hp })], sequence([HIT])).step(ATTACK_GOBLIN))[0]
      expect(blow({ execute: 5 }, 15).rolled).toBe(blow({}, 15).rolled + 5)
      expect(blow({ execute: 5 }, 16).rolled).toBe(blow({}, 16).rolled)
    })

    it('draws as a plain blow does', () => {
      const draws = (stats: Partial<CombatantStats>) => {
        const counted = counting([HIT])
        battle([fighter(stats), goblinAt(hex(2, 1), {}, { hp: 15 })], counted.rng).step(ATTACK_GOBLIN)
        return counted.draws()
      }
      expect(draws({ execute: 5 })).toBe(draws({}))
    })
  })

  describe('Fortune', () => {
    it('adds its damage to a critical after the dice are doubled, and nothing to a plain hit', () => {
      const blow = (stats: Partial<CombatantStats>, roll: number) =>
        attacks(battle([fighter(stats), goblinAt(hex(2, 1))], sequence([roll, HIT])).step(ATTACK_GOBLIN))[0]
      const crit = blow({}, CRIT)
      expect(crit.critical).toBe(true)
      expect(blow({ critDamage: 4 }, CRIT).rolled).toBe(crit.rolled + 4)
      expect(blow({ critDamage: 4 }, HIT).rolled).toBe(blow({}, HIT).rolled)
    })

    it('draws as a plain critical does', () => {
      const draws = (stats: Partial<CombatantStats>) => {
        const counted = counting([CRIT, HIT])
        battle([fighter(stats), goblinAt(hex(2, 1))], counted.rng).step(ATTACK_GOBLIN)
        return counted.draws()
      }
      expect(draws({ critDamage: 4 })).toBe(draws({}))
    })
  })

  describe('Deadeye', () => {
    const DEADEYE = { traits: ['deadeye' as const] }
    const shoot = (stats: Partial<CombatantStats>, roll: number) => {
      const { rng, draws } = counting([roll, 0.5])
      const engine = battle([fighter({ ...ARCHER, damage: { count: 1, sides: 8, bonus: 0 }, ...stats }), goblinAt(hex(4, 1), { resistance: 4 })], rng)
      return { blow: attacks(engine.step(ATTACK_GOBLIN))[0], draws: draws() }
    }

    it('rolls triple dice on a ranged critical, double on a melee one', () => {
      expect(shoot({}, CRIT)).toMatchObject({ blow: { critical: true, rolled: 10 }, draws: 3 })
      expect(shoot(DEADEYE, CRIT)).toMatchObject({ blow: { critical: true, rolled: 15 }, draws: 4 })
      const melee = attacks(battle([fighter({ ...DEADEYE, damage: { count: 1, sides: 8, bonus: 0 } }), goblinAt(hex(2, 1))], sequence([CRIT, 0.5])).step(ATTACK_GOBLIN))[0]
      expect(melee).toMatchObject({ critical: true, rolled: 10 })
    })

    it('pierces 3 more points of resistance with its shots, and previewAttack shows it', () => {
      expect(shoot({}, HIT).blow).toMatchObject({ rolled: 5, damage: 1, armorPierce: 0 })
      expect(shoot(DEADEYE, HIT).blow).toMatchObject({ rolled: 5, damage: 4, armorPierce: 3 })
      expect(shoot(DEADEYE, HIT).draws).toBe(shoot({}, HIT).draws)
      const preview = (stats: Partial<CombatantStats>) =>
        battle([fighter({ ...ARCHER, ...stats }), goblinAt(hex(4, 1), { resistance: 4 })], sequence([HIT])).previewAttack('warrior', 'goblin')!
      expect(preview({}).resistance).toBe(4)
      expect(preview(DEADEYE).resistance).toBe(1)
      const melee = battle([fighter(DEADEYE), goblinAt(hex(2, 1), { resistance: 4 })], sequence([HIT])).previewAttack('warrior', 'goblin')!
      expect(melee.resistance).toBe(4)
    })
  })

  describe('Battle Mage (mana on hit)', () => {
    const MAGE = { magic: { maxMana: 5, skill: 50, spells: [] }, abilities: ['pin' as AbilityId], manaOnHit: 2 }
    const PIN: Action = { type: 'ability', unit: 'warrior', ability: 'pin', target: 'goblin' }

    it('restores its mana on a melee hit, up to the maximum, recorded as manaRestored', () => {
      const { rng, draws } = counting([HIT, HIT])
      const engine = battle([fighter(MAGE), goblinAt(hex(2, 1))], rng)
      const [pin] = attacks(engine.step(PIN))
      expect(pin).toMatchObject({ hit: true, manaCost: 3, manaAfter: 2, manaRestored: 2 })
      expect(unitOf(engine, 'warrior').mana).toBe(4)
      const plain = counting([HIT, HIT])
      battle([fighter({ ...MAGE, manaOnHit: undefined }), goblinAt(hex(2, 1))], plain.rng).step(PIN)
      expect(draws()).toBe(plain.draws())
      const capped = battle([fighter({ ...MAGE, manaOnHit: 5 }), goblinAt(hex(2, 1))], sequence([HIT]))
      expect(attacks(capped.step(PIN))[0].manaRestored).toBe(3)
      expect(unitOf(capped, 'warrior').mana).toBe(5)
    })

    it('restores none on a miss, at full mana, without magic, or on a shot', () => {
      expect(attacks(battle([fighter(MAGE), goblinAt(hex(2, 1))], sequence([FUMBLE])).step(PIN))[0]).not.toHaveProperty('manaRestored')
      expect(attacks(battle([fighter(MAGE), goblinAt(hex(2, 1))], sequence([HIT])).step(ATTACK_GOBLIN))[0]).not.toHaveProperty('manaRestored')
      expect(attacks(battle([fighter({ manaOnHit: 2 }), goblinAt(hex(2, 1))], sequence([HIT])).step(ATTACK_GOBLIN))[0]).not.toHaveProperty('manaRestored')
      const archer = battle([fighter({ ...MAGE, ...ARCHER, abilities: ['pinning_shot'] }), goblinAt(hex(4, 1))], sequence([HIT]))
      const [shot] = attacks(archer.step({ type: 'ability', unit: 'warrior', ability: 'pinning_shot', target: 'goblin' }))
      expect(shot).toMatchObject({ hit: true, manaCost: 3 })
      expect(shot).not.toHaveProperty('manaRestored')
    })

    it('restores none on a hit that strikes an image', () => {
      const engine = battle(
        [fighter(MAGE), goblinAt(hex(2, 1), { magic: { maxMana: 10, skill: 50, spells: ['mirror_image'] } })],
        sequence([HIT]),
      )
      engine.step(END_TURN)
      engine.step({ type: 'cast', unit: 'goblin', spell: 'mirror_image', target: 'goblin' })
      engine.step(END_TURN)
      const [pin] = attacks(engine.step(PIN))
      expect(pin).toMatchObject({ hit: true, image: true })
      expect(pin).not.toHaveProperty('manaRestored')
    })
  })

  describe('snapshots', () => {
    const units = [fighter({ traits: ['ambush'], attackApCost: 4 }), goblinAt(hex(2, 1)), { ...CLERIC, position: hex(0, 0) }]
    const play = (engine: BattleEngine) => {
      for (let state = engine.getState(); state.phase !== 'over'; state = engine.getState()) {
        engine.step(POLICIES.aggressive({ state, legal: engine.legalActions(), rng: () => 0 }))
      }
      return engine.getLog()
    }

    it('start every unit with the stage-3 fields at their defaults, and carry them through a restore', () => {
      const engine = new BattleEngine({ board: WIDE, units }, { seed: 4 })
      expect(engine.snapshot().units.map(({ attackedYet, endured, refunded, fallenThisBattle, usedOnce }) => ({ attackedYet, endured, refunded, fallenThisBattle, usedOnce })))
        .toEqual(units.map(() => ({ attackedYet: false, endured: false, refunded: false, fallenThisBattle: false, usedOnce: [] })))
      const saved = JSON.parse(JSON.stringify(engine.snapshot()))
      for (const unit of saved.units) Object.assign(unit, { attackedYet: true, endured: true, refunded: true, fallenThisBattle: true, usedOnce: ['heal'] })
      const restored = BattleEngine.restore(saved)
      expect(restored.snapshot().units.every((u) => u.attackedYet && u.endured && u.refunded && u.fallenThisBattle && u.usedOnce[0] === 'heal')).toBe(true)
      // With attackedYet set, the ambusher's first attack is no ambush.
      expect(attacks(play(BattleEngine.restore(saved))).some((e) => e.ambush)).toBe(false)
      expect(play(BattleEngine.restore(JSON.parse(JSON.stringify(saved))))).toEqual(play(restored))
    })

    it('restore a snapshot without them (save version 24) with the defaults, playing on as the original', () => {
      const original = new BattleEngine({ board: WIDE, units }, { seed: 4 })
      const saved = JSON.parse(JSON.stringify(original.snapshot()))
      for (const unit of saved.units) for (const field of ['attackedYet', 'endured', 'refunded', 'fallenThisBattle', 'usedOnce']) delete unit[field]
      const restored = BattleEngine.restore(saved)
      expect(restored.snapshot()).toEqual(original.snapshot())
      expect(play(restored)).toEqual(play(original))
    })

    it('show attackedYet in a unit’s state only once it is true', () => {
      const engine = battle(units, sequence([FUMBLE]))
      expect(unitOf(engine, 'warrior')).not.toHaveProperty('attackedYet')
      engine.step(ATTACK_GOBLIN)
      expect(unitOf(engine, 'warrior').attackedYet).toBe(true)
    })
  })
})

describe('BattleEngine kill and survival traits', () => {
  const WIDE = { cols: 9, rows: 3 }
  /** A blow of exactly 10 damage, whatever the dice draw. */
  const TEN = { count: 1, sides: 1, bonus: 9 }
  const fighter = (stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...WARRIOR,
    stats: { ...WARRIOR_STATS, damage: TEN, attackApCost: 4, ...stats },
    ...extra,
  })
  /** A goblin of 30 hit points and no resistance, at `position`. */
  const goblinAt = (id: string, position: Hex, stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    ...GOBLIN, id, position, stats: { ...GOBLIN_STATS, maxHp: 30, resistance: 0, ...stats }, ...extra,
  })
  /** An rng that plays `values` (the last repeated) and counts its draws. */
  const counting = (values: number[]) => {
    let i = 0
    const rng = () => values[Math.min(i++, values.length - 1)]
    return { rng, draws: () => i }
  }
  const battle = (units: UnitSetup[], rng: () => number) => new BattleEngine({ board: WIDE, units }, { rng })
  const attacks = (events: readonly BattleEvent[]) => events.filter((e): e is AttackEvent => e.type === 'attack')
  /** A roll of 50: a hit within the warrior's chance, no critical. */
  const HIT = 0.5
  /** A roll of 1: a critical hit, whatever the armour. */
  const CRIT = 0.99
  const UNBREAKABLE = { traits: ['unbreakable' as const] }
  const DEATHBLOW = { traits: ['deathblow' as const] }
  const BLADEMASTER = { traits: ['blademaster' as const] }
  /** A goblin far off, so that felling the others does not end the battle. */
  const FAR = goblinAt('far', hex(7, 1))
  const MAGE = { magic: { maxMana: 20, skill: 95, spells: ['magic_arrow' as SpellId] } }
  const ARROW: Action = { type: 'cast', unit: 'warrior', spell: 'magic_arrow', target: 'goblin' }

  describe('Unbreakable', () => {
    it('leaves a lethal blow’s target at 1, Shielded for 2 turns, once a battle', () => {
      const engine = battle([fighter(), goblinAt('goblin', hex(2, 1), UNBREAKABLE, { hp: 5 })], sequence([HIT, HIT, CRIT, HIT]))
      const events = engine.step(ATTACK_GOBLIN)
      expect(events.map((e) => e.type)).toEqual(['attack'])
      const [blow] = attacks(events)
      expect(blow).toMatchObject({ hit: true, damage: 10, defenderHpBefore: 5, defenderHpAfter: 1, endured: true })
      expect(formatEvent(blow, NAMES)).toMatch(/ Goblin endures the blow\.$/)
      const goblin = unitOf(engine, 'goblin')
      expect(goblin).toMatchObject({ hp: 1, endured: true })
      expect(goblin.statuses).toEqual([{ id: 'shielded', turnsLeft: 2 }])
      const second = engine.step(ATTACK_GOBLIN)
      expect(second.map((e) => e.type)).toEqual(['attack', 'unit_down', 'battle_end'])
      expect(attacks(second)[0]).not.toHaveProperty('endured')
    })

    it('keeps the longer Shielded when already shielded', () => {
      const engine = battle(
        [fighter(), goblinAt('goblin', hex(2, 1), { ...UNBREAKABLE, magic: { maxMana: 10, skill: 50, spells: ['shield'] } }, { hp: 5 })],
        sequence([CRIT, HIT]),
      )
      engine.step(END_TURN)
      engine.step({ type: 'cast', unit: 'goblin', spell: 'shield', target: 'goblin' })
      const before = unitOf(engine, 'goblin').statuses.find((s) => s.id === 'shielded')!.turnsLeft
      expect(before).toBeGreaterThan(2)
      // It steps away; the warrior's free attack would fell it.
      const [free] = attacks(engine.step(move('goblin', hex(3, 1))))
      expect(free).toMatchObject({ opportunity: true, endured: true })
      expect(unitOf(engine, 'goblin').statuses.find((s) => s.id === 'shielded')!.turnsLeft).toBe(before)
    })

    it('saves from a lethal spell, recorded on the cast outcome', () => {
      const engine = battle([fighter(MAGE), goblinAt('goblin', hex(4, 1), UNBREAKABLE, { hp: 1 })], sequence([HIT]))
      const events = engine.step(ARROW)
      expect(events.map((e) => e.type)).toEqual(['cast'])
      const cast = events[0] as CastEvent
      expect(cast.outcomes[0]).toMatchObject({ hit: true, hpBefore: 1, hpAfter: 1, endured: true })
      expect(formatEvent(cast, NAMES)).toMatch(/Goblin endures the blow\.$/)
    })

    it('saves from a lethal status tick, which leaves the unit standing', () => {
      const venom = { magic: { maxMana: 10, skill: 50, spells: [] }, abilities: ['venom_strike' as AbilityId] }
      const engine = battle([fighter(venom), goblinAt('goblin', hex(2, 1), UNBREAKABLE, { hp: 11 })], sequence([HIT]))
      engine.step({ type: 'ability', unit: 'warrior', ability: 'venom_strike', target: 'goblin' })
      expect(unitOf(engine, 'goblin').hp).toBe(1)
      const events = engine.step(END_TURN)
      const tick = events.find((e): e is StatusTickEvent => e.type === 'status_tick')!
      expect(tick).toMatchObject({ unit: 'goblin', status: 'poisoned', hpBefore: 1, hpAfter: 1, endured: true })
      expect(formatEvent(tick, NAMES)).toMatch(/\. Goblin endures the blow\.$/)
      expect(events.some((e) => e.type === 'unit_down')).toBe(false)
      expect(unitOf(engine, 'goblin').statuses.map((s) => s.id)).toContain('shielded')
    })

    it('does nothing for a blow that is not lethal, nor for a unit without the trait, nor raises the fallen', () => {
      const light = battle([fighter(), goblinAt('goblin', hex(2, 1), UNBREAKABLE, { hp: 11 })], sequence([HIT]))
      expect(attacks(light.step(ATTACK_GOBLIN))[0]).not.toHaveProperty('endured')
      expect(unitOf(light, 'goblin')).toMatchObject({ hp: 1, statuses: [] })
      expect(unitOf(light, 'goblin')).not.toHaveProperty('endured')
      const plain = battle([fighter(), goblinAt('goblin', hex(2, 1), {}, { hp: 5 })], sequence([HIT]))
      expect(plain.step(ATTACK_GOBLIN).map((e) => e.type)).toEqual(['attack', 'unit_down', 'battle_end'])
      const fallen = battle([fighter(), goblinAt('goblin', hex(2, 1), UNBREAKABLE, { hp: 0 }), FAR], sequence([HIT]))
      fallen.step(END_TURN)
      fallen.step(END_TURN)
      expect(unitOf(fallen, 'goblin')).toMatchObject({ hp: 0 })
    })

    it('draws as an unbroken blow does', () => {
      const run = (stats: Partial<CombatantStats>) => {
        const { rng, draws } = counting([HIT])
        battle([fighter(), goblinAt('goblin', hex(2, 1), stats, { hp: 5 }), FAR], rng).step(ATTACK_GOBLIN)
        return draws()
      }
      expect(run(UNBREAKABLE)).toBe(run({}))
    })
  })

  describe('Deathblow', () => {
    const blow = (attacker: Partial<CombatantStats>, hp: number, goblin: Partial<CombatantStats> = {}) => {
      const { rng, draws } = counting([HIT])
      const engine = battle([fighter(attacker), goblinAt('goblin', hex(2, 1), goblin, { hp }), FAR], rng)
      return { events: engine.step(ATTACK_GOBLIN), engine, draws: draws() }
    }

    it('fells a foe a hit leaves at a quarter of its maximum or less', () => {
      // 30 hit points: a quarter is 7; a blow of 10 leaves 17 at 7.
      const { events } = blow(DEATHBLOW, 17)
      expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down'])
      expect(attacks(events)[0]).toMatchObject({ damage: 10, defenderHpAfter: 0, deathblow: true })
      expect(formatEvent(attacks(events)[0], NAMES)).toMatch(/A deathblow!$/)
      const standing = blow(DEATHBLOW, 18)
      expect(standing.events.map((e) => e.type)).toEqual(['attack'])
      expect(attacks(standing.events)[0]).toMatchObject({ defenderHpAfter: 8 })
      expect(attacks(standing.events)[0]).not.toHaveProperty('deathblow')
    })

    it('does nothing without the trait, against the blightborn, or by a spell', () => {
      expect(blow({}, 17).events.map((e) => e.type)).toEqual(['attack'])
      expect(blow(DEATHBLOW, 17, { blightborn: true }).events.map((e) => e.type)).toEqual(['attack'])
      const engine = battle([fighter({ ...DEATHBLOW, ...MAGE }), goblinAt('goblin', hex(4, 1), {}, { hp: 8 }), FAR], sequence([HIT]))
      const [cast] = engine.step(ARROW) as CastEvent[]
      expect(cast.outcomes[0].hpAfter).toBeGreaterThan(0)
      expect(cast.outcomes[0].hpAfter).toBeLessThanOrEqual(7)
      expect(unitOf(engine, 'goblin').hp).toBe(cast.outcomes[0].hpAfter)
    })

    it('fells an Unbreakable foe, which does not endure: its save is not spent and it is not shielded', () => {
      // A blow of 10 leaves 17 at 7, a quarter of 30: Unbreakable has nothing to do with it.
      const low = blow(DEATHBLOW, 17, UNBREAKABLE)
      expect(low.events.map((e) => e.type)).toEqual(['attack', 'unit_down'])
      expect(attacks(low.events)[0]).toMatchObject({ deathblow: true, defenderHpAfter: 0 })
      expect(attacks(low.events)[0]).not.toHaveProperty('endured')
      expect(unitOf(low.engine, 'goblin')).not.toHaveProperty('endured')
      // A blow lethal on its own: Unbreakable would keep it at 1, so Deathblow fells it instead.
      const lethal = blow(DEATHBLOW, 10, UNBREAKABLE)
      expect(lethal.events.map((e) => e.type)).toEqual(['attack', 'unit_down'])
      const [hit] = attacks(lethal.events)
      expect(hit).toMatchObject({ deathblow: true, defenderHpBefore: 10, defenderHpAfter: 0 })
      expect(hit).not.toHaveProperty('endured')
      expect(formatEvent(hit, NAMES)).not.toMatch(/endures/)
      expect(unitOf(lethal.engine, 'goblin')).toMatchObject({ hp: 0, statuses: [] })
      expect(unitOf(lethal.engine, 'goblin')).not.toHaveProperty('endured')
    })

    it('marks no deathblow on a hit that fells a foe without Unbreakable by itself', () => {
      const { events } = blow(DEATHBLOW, 10)
      expect(events.map((e) => e.type)).toEqual(['attack', 'unit_down'])
      expect(attacks(events)[0]).not.toHaveProperty('deathblow')
    })

    it('lets a blightborn Unbreakable foe endure a lethal blow', () => {
      const { events } = blow(DEATHBLOW, 10, { ...UNBREAKABLE, blightborn: true })
      expect(events.map((e) => e.type)).toEqual(['attack'])
      expect(attacks(events)[0]).toMatchObject({ endured: true, defenderHpAfter: 1 })
      expect(attacks(events)[0]).not.toHaveProperty('deathblow')
    })

    it('lays no status on a foe it fells', () => {
      const venom = { ...DEATHBLOW, magic: { maxMana: 10, skill: 50, spells: [] }, abilities: ['venom_strike' as AbilityId] }
      const engine = battle([fighter(venom), goblinAt('goblin', hex(2, 1), {}, { hp: 17 }), FAR], sequence([HIT]))
      const [strike] = attacks(engine.step({ type: 'ability', unit: 'warrior', ability: 'venom_strike', target: 'goblin' }))
      expect(strike).toMatchObject({ deathblow: true })
      expect(strike).not.toHaveProperty('status')
    })

    it('draws as a plain blow does', () => {
      expect(blow(DEATHBLOW, 17).draws).toBe(blow({}, 17).draws)
    })
  })

  describe('Blademaster', () => {
    /** The warrior beside two goblins of 1 hit point, a third far off. */
    const field = (stats: Partial<CombatantStats> = BLADEMASTER, rolls: number[] = [HIT]) =>
      battle(
        [fighter(stats), goblinAt('goblin', hex(2, 1), {}, { hp: 1 }), goblinAt('goblin2', hex(2, 0), {}, { hp: 1 }), FAR],
        sequence(rolls),
      )

    it('gives back a felling attack’s AP once a turn, and is ready again as its side’s next turn begins', () => {
      const engine = field()
      const [first] = attacks(engine.step(ATTACK_GOBLIN))
      expect(first).toMatchObject({ apCost: 4, apAfter: 4, apRefunded: 4 })
      expect(unitOf(engine, 'warrior')).toMatchObject({ ap: 8, refunded: true })
      const [second] = attacks(engine.step({ type: 'attack', unit: 'warrior', target: 'goblin2' }))
      expect(second).not.toHaveProperty('apRefunded')
      expect(unitOf(engine, 'warrior').ap).toBe(4)
      engine.step(END_TURN)
      engine.step(END_TURN)
      expect(unitOf(engine, 'warrior')).not.toHaveProperty('refunded')
    })

    it('refunds nothing for a blow that does not fell, nor without the trait', () => {
      const tough = battle([fighter(BLADEMASTER), goblinAt('goblin', hex(2, 1)), FAR], sequence([HIT]))
      expect(attacks(tough.step(ATTACK_GOBLIN))[0]).not.toHaveProperty('apRefunded')
      expect(attacks(field({}).step(ATTACK_GOBLIN))[0]).not.toHaveProperty('apRefunded')
    })

    it('refunds again on a new turn', () => {
      const engine = battle(
        [fighter(BLADEMASTER), goblinAt('goblin', hex(2, 1), {}, { hp: 1 }), goblinAt('goblin2', hex(2, 0), {}, { hp: 11 }), FAR],
        sequence([HIT]),
      )
      expect(attacks(engine.step(ATTACK_GOBLIN))[0].apRefunded).toBe(4)
      engine.step({ type: 'attack', unit: 'warrior', target: 'goblin2' })
      engine.step(END_TURN)
      engine.step(END_TURN)
      expect(attacks(engine.step({ type: 'attack', unit: 'warrior', target: 'goblin2' }))[0]).toMatchObject({ apRefunded: 4 })
    })

    it('refunds nothing for a free attack or a counter that fells', () => {
      const free = field()
      free.step(END_TURN)
      const [opportunity] = attacks(free.step(move('goblin', hex(3, 1))))
      expect(opportunity).toMatchObject({ attacker: 'warrior', opportunity: true, defenderHpAfter: 0 })
      expect(opportunity).not.toHaveProperty('apRefunded')
      expect(unitOf(free, 'warrior')).not.toHaveProperty('refunded')
      const counter = field({ traits: ['counter', 'blademaster'] }, [FUMBLE, CRIT, HIT])
      counter.step(END_TURN)
      const [, back] = attacks(counter.step({ type: 'attack', unit: 'goblin', target: 'warrior' }))
      expect(back).toMatchObject({ counter: true, defenderHpAfter: 0 })
      expect(back).not.toHaveProperty('apRefunded')
    })

    it('refunds a felling technique its AP, and a routine once, whichever strike fells', () => {
      const power = field({ ...BLADEMASTER, abilities: ['power_attack'] }, [CRIT, HIT])
      const [blow] = attacks(power.step({ type: 'ability', unit: 'warrior', ability: 'power_attack', target: 'goblin' }))
      expect(blow).toMatchObject({ apCost: 6, apAfter: 2, apRefunded: 6 })
      expect(unitOf(power, 'warrior').ap).toBe(8)
      // The routine's first strike misses; its second fells and refunds the routine's AP.
      const claws = battle(
        [fighter({ ...BLADEMASTER, abilities: ['troll_claws'] }), goblinAt('goblin', hex(2, 1), {}, { hp: 1 }), FAR],
        sequence([FUMBLE, CRIT, HIT]),
      )
      const strikes = attacks(claws.step({ type: 'ability', unit: 'warrior', ability: 'troll_claws', target: 'goblin' }))
      expect(strikes.map((s) => s.apRefunded)).toEqual([undefined, ABILITIES.troll_claws.apCost])
      expect(unitOf(claws, 'warrior').ap).toBe(ABILITIES.troll_claws.apCost)
    })

    it('draws as a plain attack does', () => {
      const run = (stats: Partial<CombatantStats>) => {
        const { rng, draws } = counting([HIT])
        battle([fighter(stats), goblinAt('goblin', hex(2, 1), {}, { hp: 1 }), FAR], rng).step(ATTACK_GOBLIN)
        return draws()
      }
      expect(run(BLADEMASTER)).toBe(run({}))
    })
  })

  describe('snapshots', () => {
    it('carry endured and refunded, reached in play, through a restore, playing on as the original', () => {
      // Seed 1: both blows hit; the first fells and refunds, the second is endured.
      const engine = new BattleEngine(
        {
          board: WIDE,
          units: [fighter(BLADEMASTER), goblinAt('goblin', hex(2, 1), {}, { hp: 1 }), goblinAt('goblin2', hex(2, 0), UNBREAKABLE, { hp: 5 }), FAR],
        },
        { seed: 1 },
      )
      expect(attacks(engine.step(ATTACK_GOBLIN))[0]).toMatchObject({ apRefunded: 4 })
      expect(attacks(engine.step({ type: 'attack', unit: 'warrior', target: 'goblin2' }))[0]).toMatchObject({ endured: true })
      const restored = BattleEngine.restore(JSON.parse(JSON.stringify(engine.snapshot())))
      expect(restored.snapshot()).toEqual(engine.snapshot())
      expect(unitOf(restored, 'warrior')).toMatchObject({ refunded: true })
      expect(unitOf(restored, 'goblin2')).toMatchObject({ endured: true, hp: 1 })
      const play = (e: BattleEngine) => {
        for (let state = e.getState(); state.phase !== 'over'; state = e.getState()) {
          e.step(POLICIES.aggressive({ state, legal: e.legalActions(), rng: () => 0 }))
        }
        return e.getLog()
      }
      const original = play(engine)
      expect(original.some((e) => e.type === 'battle_end')).toBe(true)
      expect(play(restored)).toEqual(original)
    })
  })
})

describe('BattleEngine auras and turn-start restores', () => {
  const WIDE = { cols: 9, rows: 3 }
  /** A unit of `side` at `position`, the warrior's stats with `stats` over them. */
  const at = (id: string, side: 'player' | 'enemy', position: Hex, stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    id, side, position, stats: { ...WARRIOR_STATS, ...stats }, ...extra,
  })
  /** A goblin of 30 hit points and no resistance. */
  const goblinAt = (id: string, position: Hex, stats: Partial<CombatantStats> = {}, extra: Partial<UnitSetup> = {}): UnitSetup => ({
    id, side: 'enemy', position, stats: { ...GOBLIN_STATS, maxHp: 30, resistance: 0, ...stats }, ...extra,
  })
  const counting = (values: number[]) => {
    let i = 0
    const rng = () => values[Math.min(i++, values.length - 1)]
    return { rng, draws: () => i }
  }
  const battle = (units: UnitSetup[], rng: () => number = sequence([0.5])) => new BattleEngine({ board: WIDE, units }, { rng })
  const seeded = (units: UnitSetup[]) => new BattleEngine({ board: WIDE, units }, { seed: 1 })
  /** The engine taken up again with `id`'s record changed by `patch`: how a test lays a status nothing lays yet. */
  const patched = (engine: BattleEngine, id: string, patch: Partial<UnitRecord>) => {
    const snap = engine.snapshot()
    Object.assign(snap.units.find((u) => u.id === id)!, patch)
    return BattleEngine.restore(snap)
  }
  const bonusOf = (engine: BattleEngine, id: string) => {
    const { units } = engine.getState()
    return auraBonus(units, units.find((u) => u.id === id)!)
  }
  const restores = (events: readonly BattleEvent[]) => events.filter((e): e is RestoreEvent => e.type === 'restore')
  const attacks = (events: readonly BattleEvent[]) => events.filter((e): e is AttackEvent => e.type === 'attack')
  const ZERO = { ac: 0, toHit: 0, resistance: 0, wardAll: 0 }
  const GUARDIAN = { traits: ['guardian'] as const }
  const COURAGE = { traits: ['courage'] as const }
  const AEGIS = { traits: ['aegis'] as const }
  const SANCTUARY = { traits: ['sanctuary'] as const }
  const SHADOW = { traits: ['shadowdancer'] as const }
  const FAR = goblinAt('far', hex(8, 1))
  const TEN = { count: 1, sides: 1, bonus: 9 }
  /** Both sides' turns ended: the events of the player's next turn start come last. */
  const nextPlayerTurn = (engine: BattleEngine) => [...engine.step(END_TURN), ...engine.step(END_TURN)]

  describe('auraBonus', () => {
    it('Guardian: +5 armour class to an ally within 1, not at 2, not to itself, not to a foe; two do not stack', () => {
      const engine = battle([
        at('guard', 'player', hex(0, 1), GUARDIAN), at('near', 'player', hex(1, 1)), at('off', 'player', hex(2, 1)),
        goblinAt('foe', hex(0, 0)), FAR,
      ])
      expect(hexDistance(hex(0, 0), hex(0, 1))).toBe(1)
      expect(bonusOf(engine, 'near')).toEqual({ ...ZERO, ac: 5 })
      expect(bonusOf(engine, 'off')).toEqual(ZERO)
      expect(bonusOf(engine, 'guard')).toEqual(ZERO)
      expect(bonusOf(engine, 'foe')).toEqual(ZERO)
      const two = battle([at('guard', 'player', hex(0, 1), GUARDIAN), at('near', 'player', hex(1, 1)), at('guard2', 'player', hex(2, 1), GUARDIAN), FAR])
      expect(bonusOf(two, 'near')).toEqual({ ...ZERO, ac: 5 })
    })

    it('Aura of Courage: +5 to hit to an ally within 2, not at 3, not to itself', () => {
      const engine = battle([at('brave', 'player', hex(0, 1), COURAGE), at('two', 'player', hex(2, 1)), at('three', 'player', hex(3, 1)), FAR])
      expect(bonusOf(engine, 'two')).toEqual({ ...ZERO, toHit: 5 })
      expect(bonusOf(engine, 'three')).toEqual(ZERO)
      expect(bonusOf(engine, 'brave')).toEqual(ZERO)
    })

    it('Aegis: +2 resistance and +2 to every ward within 2, itself included', () => {
      const engine = battle([at('aegis', 'player', hex(0, 1), AEGIS), at('two', 'player', hex(2, 1)), at('three', 'player', hex(3, 1)), FAR])
      const aegis = { ...ZERO, resistance: 2, wardAll: 2 }
      expect(bonusOf(engine, 'aegis')).toEqual(aegis)
      expect(bonusOf(engine, 'two')).toEqual(aegis)
      expect(bonusOf(engine, 'three')).toEqual(ZERO)
    })

    it('gives nothing from a fallen holder', () => {
      const engine = battle([at('guard', 'player', hex(0, 1), { traits: ['guardian', 'courage', 'aegis'] }, { hp: 0 }), at('near', 'player', hex(1, 1)), FAR])
      expect(bonusOf(engine, 'near')).toEqual(ZERO)
    })

    it('statsIn adds the bonus to what the statuses make of the unit, spells’ chance included', () => {
      const engine = battle([
        at('aegis', 'player', hex(0, 1), { traits: ['aegis', 'courage'] }),
        at('mage', 'player', hex(1, 1), { resistance: 1, wards: { fire: 3 }, magic: { maxMana: 10, skill: 60, spells: ['magic_arrow'] } }),
        FAR,
      ])
      const { units } = engine.getState()
      const stats = statsIn(units, units.find((u) => u.id === 'mage')!)
      expect(stats).toMatchObject({ ac: WARRIOR_STATS.ac, toHit: WARRIOR_STATS.toHit + 5, resistance: 3, magic: { skill: 65 } })
      expect(stats.wards).toMatchObject({ fire: 5, frost: 2, poison: 2 })
      const plain = statsIn(units, units.find((u) => u.id === 'far')!)
      expect(plain).toEqual(effectiveStats({ stats: plain, statuses: [] }))
    })
  })

  describe('in rolls and previews', () => {
    it('a foe beside a Guardian is struck against 5 more armour class, and previewAttack agrees', () => {
      const strike = (guard: Partial<CombatantStats>) => {
        const engine = battle([at('warrior', 'player', hex(1, 1)), goblinAt('goblin', hex(2, 1)), goblinAt('guard', hex(3, 1), guard)])
        const preview = engine.previewAttack('warrior', 'goblin')!
        const [blow] = attacks(engine.step(ATTACK_GOBLIN))
        expect(preview.hitChance * 100).toBeCloseTo(blow.chance)
        return blow
      }
      const plain = strike({})
      const guarded = strike(GUARDIAN)
      expect(guarded.defenderAc).toBe(plain.defenderAc + 5)
      expect(guarded.chance).toBe(plain.chance - 5)
    })

    it('an ally with Courage raises an attack’s chance and a cast’s by 5, and the previews agree', () => {
      const MAGE = { magic: { maxMana: 20, skill: 60, spells: ['magic_arrow' as SpellId] } }
      const field = (ally: Partial<CombatantStats>) =>
        battle([at('warrior', 'player', hex(1, 1), MAGE), at('ally', 'player', hex(0, 1), ally), goblinAt('goblin', hex(2, 1))])
      const blow = (ally: Partial<CombatantStats>) => attacks(field(ally).step(ATTACK_GOBLIN))[0].chance
      expect(blow(COURAGE)).toBe(blow({}) + 5)
      const cast = (ally: Partial<CombatantStats>) => {
        const engine = field(ally)
        const preview = engine.previewCast('warrior', 'magic_arrow', 'goblin')!
        const event = engine.step({ type: 'cast', unit: 'warrior', spell: 'magic_arrow', target: 'goblin' })[0] as CastEvent
        expect(preview.outcomes[0].hitChance! * 100).toBeCloseTo(event.outcomes[0].chance!)
        return event
      }
      expect(cast(COURAGE).outcomes[0].chance).toBe(cast({}).outcomes[0].chance! + 5)
      expect(cast(COURAGE).skill).toBe(65)
      expect(field(COURAGE).previewAttack('warrior', 'goblin')!.hitChance).toBeCloseTo(field({}).previewAttack('warrior', 'goblin')!.hitChance + 0.05)
    })

    it('Aegis cuts a weapon hit by 2 more resistance and a fire spell by 2 more ward', () => {
      const FIRE = { damage: TEN, magic: { maxMana: 20, skill: 95, spells: ['flame_arrow' as SpellId] } }
      const field = (goblin: Partial<CombatantStats>) => battle([at('warrior', 'player', hex(1, 1), FIRE), goblinAt('goblin', hex(2, 1), goblin)])
      expect(attacks(field({}).step(ATTACK_GOBLIN))[0]).toMatchObject({ hit: true, damage: 10, defenderResistance: 0 })
      expect(attacks(field(AEGIS).step(ATTACK_GOBLIN))[0]).toMatchObject({ hit: true, damage: 8, defenderResistance: 2 })
      const burn = (goblin: Partial<CombatantStats>) =>
        (field(goblin).step({ type: 'cast', unit: 'warrior', spell: 'flame_arrow', target: 'goblin' })[0] as CastEvent).outcomes[0]
      const [plain, warded] = [burn({}), burn(AEGIS)]
      expect(plain).toMatchObject({ hit: true, warded: 0 })
      expect(warded).toMatchObject({ hit: true, warded: 2, damage: plain.damage - 2 })
    })

    it('the policy reads the auras: it strikes the foe no Guardian stands beside', () => {
      // Two goblins alike beside the warrior; a Guardian stands beside the first only.
      const field = (guard: Partial<CombatantStats>) =>
        battle([at('warrior', 'player', hex(1, 1)), goblinAt('open', hex(2, 1)), goblinAt('kept', hex(1, 0)), goblinAt('guard', hex(3, 1), guard)])
      expect(hexDistance(hex(2, 1), hex(3, 1))).toBe(1)
      expect(hexDistance(hex(1, 0), hex(3, 1))).toBeGreaterThan(1)
      const pick = (e: BattleEngine) => POLICIES.aggressive({ state: e.getState(), legal: e.legalActions('warrior'), rng: () => 0 })
      expect(pick(field({}))).toMatchObject({ type: 'attack', target: 'open' })
      expect(pick(field(GUARDIAN))).toMatchObject({ type: 'attack', target: 'kept' })
    })
  })

  describe('Renewing', () => {
    it('heals its 3 as the side’s turn begins, after a poison tick, logged as a restore', () => {
      const start = seeded([at('warrior', 'player', hex(1, 1), {}, { hp: 10 }), FAR])
      const engine = patched(start, 'warrior', { statuses: [{ id: 'poisoned', turnsLeft: 5 }, { id: 'renewing', turnsLeft: 5 }] })
      const events = nextPlayerTurn(engine)
      const tick = events.find((e): e is StatusTickEvent => e.type === 'status_tick')!
      const [restore] = restores(events)
      expect(restore).toMatchObject({ type: 'restore', unit: 'warrior', hp: 3, cause: 'renewing' })
      expect(restore).not.toHaveProperty('source')
      expect(events.indexOf(restore)).toBeGreaterThan(events.indexOf(tick))
      expect(unitOf(engine, 'warrior').hp).toBe(tick.hpAfter + 3)
    })

    it('heals no more than the unit lost, logs nothing at full and nothing while Seared', () => {
      const start = seeded([at('warrior', 'player', hex(1, 1), {}, { hp: 19 }), FAR])
      expect(restores(nextPlayerTurn(patched(start, 'warrior', { statuses: [{ id: 'renewing', turnsLeft: 5 }] })))).toMatchObject([{ hp: 1 }])
      const full = seeded([at('warrior', 'player', hex(1, 1)), FAR])
      expect(restores(nextPlayerTurn(patched(full, 'warrior', { statuses: [{ id: 'renewing', turnsLeft: 5 }] })))).toEqual([])
      const seared = patched(start, 'warrior', { statuses: [{ id: 'renewing', turnsLeft: 5 }, { id: 'seared', turnsLeft: 5 }] })
      expect(restores(nextPlayerTurn(seared))).toEqual([])
      expect(unitOf(seared, 'warrior').hp).toBe(19)
    })
  })

  describe('Sanctuary', () => {
    it('heals the holder and its side within 2 by 3, not at 3, not a foe, naming the source', () => {
      const engine = seeded([
        at('sera', 'player', hex(0, 1), SANCTUARY, { hp: 10 }),
        at('one', 'player', hex(1, 1), {}, { hp: 10 }),
        at('two', 'player', hex(2, 1), {}, { hp: 10 }),
        at('three', 'player', hex(3, 1), {}, { hp: 10 }),
        goblinAt('foe', hex(0, 0), {}, { hp: 10 }),
        FAR,
      ])
      // The battle's first turn start heals, after battle_start.
      const log = engine.getLog()
      expect(log[0].type).toBe('battle_start')
      expect(restores(log)).toEqual([
        expect.objectContaining({ unit: 'sera', hp: 3, cause: 'sanctuary', source: 'sera' }),
        expect.objectContaining({ unit: 'one', hp: 3, cause: 'sanctuary', source: 'sera' }),
        expect.objectContaining({ unit: 'two', hp: 3, cause: 'sanctuary', source: 'sera' }),
      ])
      expect(unitOf(engine, 'three').hp).toBe(10)
      // The enemy's turn heals none of the player's, nor the foe.
      expect(restores(engine.step(END_TURN))).toEqual([])
      expect(unitOf(engine, 'foe').hp).toBe(10)
    })

    it('heals a unit once between two Sanctuaries, naming the first in roster order', () => {
      const engine = seeded([
        at('sera', 'player', hex(0, 1), SANCTUARY),
        at('mid', 'player', hex(1, 1), {}, { hp: 10 }),
        at('lia', 'player', hex(2, 1), SANCTUARY),
        FAR,
      ])
      expect(restores(engine.getLog())).toEqual([expect.objectContaining({ unit: 'mid', hp: 3, source: 'sera' })])
    })
  })

  describe('Serenity', () => {
    const CALM = { manaRegen: 2, magic: { maxMana: 10, skill: 50, spells: [] as SpellId[] } }
    it('restores its manaRegen, never above the maximum, and logs nothing at full', () => {
      const start = seeded([at('sera', 'player', hex(1, 1), CALM), FAR])
      expect(restores(start.getLog())).toEqual([])
      const low = patched(start, 'sera', { mana: 5 })
      expect(restores(nextPlayerTurn(low))).toEqual([expect.objectContaining({ unit: 'sera', mana: 2, cause: 'serenity' })])
      expect(unitOf(low, 'sera').mana).toBe(7)
      const nearly = patched(start, 'sera', { mana: 9 })
      expect(restores(nextPlayerTurn(nearly))).toEqual([expect.objectContaining({ mana: 1 })])
      expect(unitOf(nearly, 'sera').mana).toBe(10)
      const [restore] = restores(nextPlayerTurn(patched(start, 'sera', { mana: 5 })))
      expect(restore).not.toHaveProperty('hp')
    })
  })

  describe('Shadowdancer', () => {
    it('lays one image for 2 turns as its side’s turn begins, not while an image remains, and again once spent', () => {
      // Rolls of 1 hit; the goblin's blow strikes the image.
      const field = () => battle([at('brenna', 'player', hex(1, 1), SHADOW), goblinAt('goblin', hex(2, 1))], sequence([0.99]))
      const laidNow = (events: readonly BattleEvent[]) => events.filter((e): e is StatusLaidEvent => e.type === 'status_laid')
      const engine = field()
      const log = engine.getLog()
      expect(log[0].type).toBe('battle_start')
      expect(laidNow(log)).toEqual([expect.objectContaining({ unit: 'brenna', status: 'mirrored', turns: 2, cause: 'shadowdancer' })])
      expect(unitOf(engine, 'brenna').statuses).toEqual([{ id: 'mirrored', turnsLeft: 2, images: 1 }])
      // Its next turn: the image is still there, and nothing more is laid.
      expect(laidNow(nextPlayerTurn(engine))).toEqual([])
      expect(unitOf(engine, 'brenna').statuses).toEqual([{ id: 'mirrored', turnsLeft: 1, images: 1 }])
      // The goblin strikes the image, the last; the next turn lays another.
      const struck = field()
      struck.step(END_TURN)
      expect(attacks(struck.step({ type: 'attack', unit: 'goblin', target: 'brenna' }))[0]).toMatchObject({ image: true })
      expect(unitOf(struck, 'brenna').statuses).toEqual([])
      expect(laidNow(struck.step(END_TURN))).toEqual([expect.objectContaining({ unit: 'brenna', cause: 'shadowdancer' })])
      expect(unitOf(struck, 'brenna').statuses).toEqual([{ id: 'mirrored', turnsLeft: 2, images: 1 }])
    })
  })

  describe('the turn start', () => {
    it('runs ticks, regeneration, Renewing, Sanctuary, Serenity and Shadowdancer in that order', () => {
      const ALL = {
        traits: ['sanctuary', 'shadowdancer'] as const, regeneration: 1, manaRegen: 2,
        magic: { maxMana: 10, skill: 50, spells: [] as SpellId[] },
      }
      const start = seeded([at('sera', 'player', hex(1, 1), ALL), FAR])
      const engine = patched(start, 'sera', { hp: 10, mana: 2, statuses: [{ id: 'poisoned', turnsLeft: 5 }, { id: 'renewing', turnsLeft: 5 }] })
      const events = nextPlayerTurn(engine)
      const mine = events.filter((e) => 'unit' in e && e.unit === 'sera' && e.type !== 'status_end')
      expect(mine.map((e) => (e.type === 'restore' ? `restore:${e.cause}` : e.type))).toEqual([
        'status_tick', 'regenerate', 'restore:renewing', 'restore:sanctuary', 'restore:serenity', 'status_laid',
      ])
    })

    it('returns before the restores when a tick ends the battle', () => {
      const start = seeded([at('warrior', 'player', hex(1, 1)), goblinAt('far', hex(8, 1), { traits: ['sanctuary', 'shadowdancer'] })])
      const engine = patched(start, 'far', { hp: 1, statuses: [{ id: 'poisoned', turnsLeft: 5 }] })
      const events = engine.step(END_TURN)
      expect(events.map((e) => e.type)).toEqual(['end_turn', 'status_tick', 'unit_down', 'battle_end'])
    })

    it('draws nothing from the RNG for restores and auras', () => {
      const { rng, draws } = counting([0.5])
      const engine = battle(
        [
          at('sera', 'player', hex(1, 1), { traits: ['sanctuary', 'shadowdancer', 'guardian', 'courage', 'aegis'], manaRegen: 2, magic: { maxMana: 10, skill: 50, spells: [] } }, { hp: 5 }),
          goblinAt('far', hex(8, 1), { traits: ['sanctuary', 'aegis'] }, { hp: 5 }),
        ],
        rng,
      )
      nextPlayerTurn(engine)
      engine.step(END_TURN)
      expect(draws()).toBe(0)
      expect(restores(engine.getLog()).length).toBeGreaterThan(0)
      const blow = (traits: Partial<CombatantStats>) => {
        const c = counting([0.5])
        battle([at('warrior', 'player', hex(1, 1)), goblinAt('goblin', hex(2, 1)), goblinAt('guard', hex(3, 1), traits)], c.rng).step(ATTACK_GOBLIN)
        return c.draws()
      }
      expect(blow({ traits: ['guardian', 'aegis'] })).toBe(blow({}))
    })
  })

  describe('snapshots', () => {
    it('carry renewing through a restore, playing on as the original', () => {
      const start = seeded([at('warrior', 'player', hex(1, 1), SANCTUARY, { hp: 8 }), goblinAt('goblin', hex(4, 1), AEGIS)])
      const engine = patched(start, 'warrior', { statuses: [{ id: 'renewing', turnsLeft: 4 }] })
      const restored = BattleEngine.restore(JSON.parse(JSON.stringify(engine.snapshot())))
      expect(restored.snapshot()).toEqual(engine.snapshot())
      const play = (e: BattleEngine) => {
        for (let state = e.getState(); state.phase !== 'over'; state = e.getState()) {
          e.step(POLICIES.aggressive({ state, legal: e.legalActions(), rng: () => 0 }))
        }
        return e.getLog()
      }
      const original = play(engine)
      expect(restores(original).some((e) => e.cause === 'renewing')).toBe(true)
      expect(play(restored)).toEqual(original)
    })
  })

  describe('formatEvent', () => {
    const names = { sera: 'Sera', aldric: 'Aldric', brenna: 'Brenna' }
    const base = { seq: 1, round: 1 }
    it('words each restore and the Shadowdancer’s image', () => {
      expect(formatEvent({ ...base, type: 'restore', unit: 'aldric', hp: 3, cause: 'sanctuary', source: 'sera' }, names)).toBe("Sera's sanctuary restores 3 to Aldric.")
      expect(formatEvent({ ...base, type: 'restore', unit: 'sera', hp: 3, cause: 'sanctuary', source: 'sera' }, names)).toBe("Sera's sanctuary restores 3 to Sera.")
      expect(formatEvent({ ...base, type: 'restore', unit: 'aldric', hp: 3, cause: 'renewing' }, names)).toBe('Aldric is renewed (+3).')
      expect(formatEvent({ ...base, type: 'restore', unit: 'sera', mana: 2, cause: 'serenity' }, names)).toBe('Sera regains 2 mana.')
      expect(formatEvent({ ...base, type: 'status_laid', unit: 'brenna', status: 'mirrored', turns: 2, cause: 'shadowdancer' }, names)).toBe(
        'A mirror image appears beside Brenna.',
      )
    })
  })
})

describe('BattleEngine the special spells (skill trees step 20)', () => {
  const WIDE = { cols: 9, rows: 3 }
  type Magic = NonNullable<CombatantStats['magic']>
  const SPECIAL: SpellId[] = ['ice_lance', 'glacial_prison', 'purify', 'revive', 'renew', 'holy_light']
  const mage = (spells: SpellId[], extra: Partial<UnitSetup> = {}, magic: Partial<Magic> = {}): UnitSetup => ({
    id: 'mage',
    side: 'player',
    stats: { ...WARRIOR_STATS, name: 'Mage', maxHp: 40, actionPoints: 30, magic: { maxMana: 100, skill: 76, spells, ...magic } },
    position: hex(1, 1),
    ...extra,
  })
  const BIG_GOBLIN = { ...GOBLIN_STATS, maxHp: 40 }
  const goblinAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...GOBLIN, stats: BIG_GOBLIN, position, ...extra })
  const allyAt = (position: Hex, extra: Partial<UnitSetup> = {}): UnitSetup => ({ ...CLERIC, stats: { ...WARRIOR_STATS, maxHp: 40 }, position, ...extra })
  /** An engine whose draws come from `queue` while it holds any, else 0.66 (a roll of 34, a 6 on a d8, a 4 on a d6), counted. */
  const battle = (units: UnitSetup[]) => {
    const queue: number[] = []
    let draws = 0
    const engine = new BattleEngine({ board: WIDE, units }, { rng: () => ((draws += 1), queue.length > 0 ? queue.shift()! : 0.66) })
    return { engine, queue, draws: () => draws }
  }
  const on = (spell: SpellId, target: string, unit = 'mage'): Action => ({ type: 'cast', unit, spell, target })
  const at = (spell: SpellId, centre: Hex, unit = 'mage'): Action => ({ type: 'cast', unit, spell, at: centre })
  const statusesOf = (engine: BattleEngine, id: string) => unitOf(engine, id).statuses
  const casts = (engine: BattleEngine, unit = 'mage') => engine.legalActions(unit).filter((a) => a.type === 'cast')
  /** The draws one step takes. */
  const drawsOf = (b: ReturnType<typeof battle>, action: Action) => {
    const before = b.draws()
    const events = b.engine.step(action)
    return { events, draws: b.draws() - before }
  }
  /** A roll of 1: a critical hit. */
  const CRIT = 0.99
  /** A roll of 100: a fumble. */
  const MISS = 0

  describe('Frozen and Glacial Prison', () => {
    it('lays Frozen for 2 turns on a hit, and nothing on a miss', () => {
      const b = battle([mage(['glacial_prison']), goblinAt(hex(4, 1))])
      expect(b.engine.step(on('glacial_prison', 'goblin'))[0]).toMatchObject({ outcomes: [{ hit: true, damage: 0, status: { id: 'frozen', turnsLeft: 2 } }] })
      expect(statusesOf(b.engine, 'goblin')).toEqual([{ id: 'frozen', turnsLeft: 2 }])
      const missed = battle([mage(['glacial_prison']), goblinAt(hex(4, 1))])
      missed.queue.push(MISS)
      missed.engine.step(on('glacial_prison', 'goblin'))
      expect(statusesOf(missed.engine, 'goblin')).toEqual([])
    })

    it('lasts longer by the caster’s hostile extension', () => {
      const b = battle([mage(['glacial_prison'], {}, { extend: { hostile: 1 } }), goblinAt(hex(4, 1))])
      b.engine.step(on('glacial_prison', 'goblin'))
      expect(statusesOf(b.engine, 'goblin')).toEqual([{ id: 'frozen', turnsLeft: 3 }])
    })

    it('gives a frozen unit no AP, and ends after 2 of its turns', () => {
      const b = battle([mage(['glacial_prison']), goblinAt(hex(4, 1))])
      b.engine.step(on('glacial_prison', 'goblin'))
      b.engine.step(END_TURN)
      expect(unitOf(b.engine, 'goblin').ap).toBe(0)
      expect(b.engine.legalActions()).toEqual([END_TURN])
      expect(b.engine.step(END_TURN).filter((e) => e.type === 'status_end')).toEqual([])
      b.engine.step(END_TURN)
      expect(unitOf(b.engine, 'goblin').ap).toBe(0)
      const ends = b.engine.step(END_TURN).filter((e) => e.type === 'status_end')
      expect(ends).toMatchObject([{ unit: 'goblin', status: 'frozen', reason: 'expired' }])
      b.engine.step(END_TURN)
      expect(unitOf(b.engine, 'goblin').ap).toBe(GOBLIN_STATS.actionPoints)
    })

    it('holds no zone of control while frozen', () => {
      const units = [mage(['glacial_prison']), allyAt(hex(3, 1), { id: 'warrior' }), goblinAt(hex(4, 1))]
      const free = battle(units)
      expect(free.engine.previewMove('warrior', hex(2, 1))?.provokes).toEqual(['goblin'])
      const b = battle(units)
      b.engine.step(on('glacial_prison', 'goblin'))
      expect(b.engine.previewMove('warrior', hex(2, 1))?.provokes).toEqual([])
    })

    it('is struck with HELPLESS_BONUS, and damage does not end it', () => {
      const units = [mage(['glacial_prison']), allyAt(hex(3, 1), { id: 'warrior' }), goblinAt(hex(4, 1))]
      const free = battle(units)
      const before = free.engine.previewAttack('warrior', 'goblin')!.hitChance
      const b = battle(units)
      b.engine.step(on('glacial_prison', 'goblin'))
      expect(b.engine.previewAttack('warrior', 'goblin')!.hitChance).toBeCloseTo(before + HELPLESS_BONUS / 100)
      const events = b.engine.step({ type: 'attack', unit: 'warrior', target: 'goblin' })
      expect(events[0]).toMatchObject({ type: 'attack', hit: true })
      expect((events[0] as AttackEvent).damage).toBeGreaterThan(0)
      expect(events.filter((e) => e.type === 'status_end')).toEqual([])
      expect(statusesOf(b.engine, 'goblin')).toEqual([{ id: 'frozen', turnsLeft: 2 }])
    })

    it('is not woken by a spell’s damage either, where a sleeper is', () => {
      const frozen = battle([mage(['glacial_prison', 'magic_arrow']), goblinAt(hex(4, 1))])
      frozen.engine.step(on('glacial_prison', 'goblin'))
      expect(frozen.engine.step(on('magic_arrow', 'goblin')).filter((e) => e.type === 'status_end')).toEqual([])
      const asleep = battle([mage(['sleep', 'magic_arrow']), goblinAt(hex(4, 1))])
      asleep.engine.step(on('sleep', 'goblin'))
      expect(asleep.engine.step(on('magic_arrow', 'goblin')).filter((e) => e.type === 'status_end')).toMatchObject([{ status: 'asleep', reason: 'woke' }])
    })
  })

  describe('Revive', () => {
    /** The mage at (1,1), Cleric at (3,1) on 1 hit point with no armour, a Goblin beside it: a Fireball there fells Cleric. */
    const felled = (extra: UnitSetup[] = [], cleric: Partial<UnitSetup> = {}) => {
      const b = battle([mage(['fireball', 'revive']), allyAt(hex(3, 1), { hp: 1, stats: { ...WARRIOR_STATS, maxHp: 40, ac: 0 }, ...cleric }), goblinAt(hex(4, 1)), ...extra])
      const events = b.engine.step(at('fireball', hex(4, 1)))
      expect(events).toContainEqual(expect.objectContaining({ type: 'unit_down', unit: 'cleric' }))
      return b
    }

    it('targets an ally that fell this battle, within 2 on a free hex, and stands it up at a quarter of its maximum', () => {
      const b = felled()
      expect(unitOf(b.engine, 'cleric')).toMatchObject({ hp: 0, fallenThisBattle: true })
      expect(casts(b.engine)).toContainEqual(on('revive', 'cleric'))
      const { events, draws } = drawsOf(b, on('revive', 'cleric'))
      expect(draws).toBe(0)
      expect(events).toHaveLength(1)
      expect(events[0]).toMatchObject({
        type: 'cast', spell: 'revive', target: 'cleric', manaCost: 20, apCost: 6,
        outcomes: [{ unit: 'cleric', revived: true, hit: true, healed: 10, hpBefore: 0, hpAfter: 10, status: null }],
      })
      expect(unitOf(b.engine, 'cleric')).toMatchObject({ hp: 10, statuses: [], ap: 0, reactionReady: false, fallenThisBattle: true })
      expect(b.engine.getState().phase).toBe('player')
    })

    it('stands a unit of 3 maximum hit points up at 1', () => {
      const b = felled([], { stats: { ...WARRIOR_STATS, maxHp: 3, ac: 0 } })
      b.engine.step(on('revive', 'cleric'))
      expect(unitOf(b.engine, 'cleric').hp).toBe(1)
    })

    it('is not legal on a fallen ally whose hex a standing unit holds', () => {
      const b = felled([allyAt(hex(2, 1), { id: 'warrior' })])
      b.engine.step(move('warrior', hex(3, 1)))
      expect(casts(b.engine)).not.toContainEqual(on('revive', 'cleric'))
      expect(() => b.engine.step(on('revive', 'cleric'))).toThrow()
    })

    it('is not legal beyond its range', () => {
      const b = felled()
      b.engine.step(move('mage', hex(0, 1)))
      expect(casts(b.engine)).not.toContainEqual(on('revive', 'cleric'))
    })

    it('is not legal on a standing ally, on one that entered the battle fallen, or on a fallen foe', () => {
      const b = battle([mage(['revive']), allyAt(hex(2, 1)), allyAt(hex(1, 0), { id: 'warrior', hp: 0 }), goblinAt(hex(5, 1)), goblinAt(hex(2, 0), { id: 'goblin2', hp: 0 })])
      expect(casts(b.engine)).toEqual([])
    })

    it('is once a battle for each caster; another caster may revive the same unit again', () => {
      const second = mage(['revive'], { id: 'priest', position: hex(2, 0) })
      const b = felled([second])
      b.engine.step(on('revive', 'cleric'))
      expect(unitOf(b.engine, 'mage').usedOnce).toEqual(['revive'])
      b.engine.step(at('fireball', hex(4, 1)))
      expect(unitOf(b.engine, 'cleric').hp).toBe(0)
      expect(casts(b.engine)).not.toContainEqual(on('revive', 'cleric'))
      expect(casts(b.engine, 'priest')).toContainEqual(on('revive', 'cleric', 'priest'))
      b.engine.step(on('revive', 'cleric', 'priest'))
      expect(unitOf(b.engine, 'cleric').hp).toBe(10)
    })

    it('keeps the caster’s use through a snapshot and restore', () => {
      const engine = new BattleEngine({ board: WIDE, units: [mage(['revive']), allyAt(hex(2, 1), { hp: 0 }), goblinAt(hex(5, 1))] }, { seed: 7 })
      const saved = engine.snapshot()
      Object.assign(saved.units.find((u) => u.id === 'cleric')!, { fallenThisBattle: true })
      const fallen = BattleEngine.restore(saved)
      fallen.step(on('revive', 'cleric'))
      const restored = BattleEngine.restore(JSON.parse(JSON.stringify(fallen.snapshot())))
      expect(restored.snapshot().units.find((u) => u.id === 'mage')!.usedOnce).toEqual(['revive'])
      expect(restored.legalActions('mage').filter((a) => a.type === 'cast')).toEqual([])
    })

    it('keeps the battle going while another ally stands, and cannot come when the last one falls', () => {
      const b = battle([
        mage(['fireball', 'revive'], { hp: 1, stats: { ...WARRIOR_STATS, maxHp: 40, ac: 0, actionPoints: 30, magic: { maxMana: 100, skill: 76, spells: ['fireball', 'revive'] } } }),
        allyAt(hex(2, 1), { hp: 1, stats: { ...WARRIOR_STATS, maxHp: 40, ac: 0 } }),
        goblinAt(hex(3, 1)),
      ])
      const events = b.engine.step(at('fireball', hex(2, 1)))
      expect(events.at(-1)).toMatchObject({ type: 'battle_end', winner: 'enemy' })
      expect(b.engine.legalActions()).toEqual([])
    })
  })

  describe('Purify', () => {
    it('ends every hostile status on the ally in the order laid, keeps the friendly ones, then heals its dice and the heal bonus', () => {
      const b = battle([mage(['bless', 'death_cloud', 'web', 'purify'], {}, { healBonus: 2 }), allyAt(hex(3, 1), { hp: 20 }), goblinAt(hex(4, 1))])
      b.engine.step(at('bless', hex(1, 1)))
      b.engine.step(at('death_cloud', hex(4, 1)))
      b.engine.step(at('web', hex(4, 1)))
      expect(statusesOf(b.engine, 'cleric').map((s) => s.id)).toEqual(['blessed', 'poisoned', 'webbed'])
      const { events, draws } = drawsOf(b, on('purify', 'cleric'))
      expect(draws).toBe(1)
      expect(events).toMatchObject([
        { type: 'cast', spell: 'purify', outcomes: [{ unit: 'cleric', healed: 6, hpBefore: 20, hpAfter: 26 }] },
        { type: 'status_end', unit: 'cleric', status: 'poisoned', reason: 'cleansed' },
        { type: 'status_end', unit: 'cleric', status: 'webbed', reason: 'cleansed' },
      ])
      expect(statusesOf(b.engine, 'cleric')).toEqual([{ id: 'blessed', turnsLeft: 3 }])
      expect(formatEvent(events[0], { ...NAMES, mage: 'Mage' })).toBe('Mage casts Purify on Cleric: +6 (26 hp).')
      expect(formatEvent(events[1], NAMES)).toBe('Cleric is cleansed, no longer poisoned.')
    })

    it('is legal on an ally with no hostile status, and only heals it', () => {
      const b = battle([mage(['purify']), allyAt(hex(3, 1), { hp: 20 }), goblinAt(hex(6, 1))])
      expect(casts(b.engine)).toContainEqual(on('purify', 'cleric'))
      expect(b.engine.step(on('purify', 'cleric'))).toMatchObject([{ type: 'cast', outcomes: [{ healed: 4 }] }])
    })
  })

  describe('Ice Lance', () => {
    const setups: Record<'chilled' | 'slowed' | 'webbed' | 'asleep' | 'frozen', (b: ReturnType<typeof battle>) => void> = {
      chilled: (b) => b.engine.step(on('frostbite', 'goblin')),
      slowed: (b) => b.engine.step({ type: 'ability', unit: 'mage', ability: 'hamstring', target: 'goblin' }),
      webbed: (b) => b.engine.step(at('web', hex(2, 1))),
      asleep: (b) => b.engine.step(on('sleep', 'goblin')),
      frozen: (b) => b.engine.step(on('glacial_prison', 'goblin')),
    }
    const lancer = (magic: Partial<Magic> = {}, goblin: Partial<UnitSetup> = {}) =>
      battle([
        mage(['frostbite', 'web', 'sleep', 'glacial_prison', 'ice_lance'], { stats: { ...WARRIOR_STATS, name: 'Mage', maxHp: 40, actionPoints: 30, abilities: ['hamstring'], magic: { maxMana: 100, skill: 76, spells: ['frostbite', 'web', 'sleep', 'glacial_prison', 'ice_lance'], ...magic } } }),
        goblinAt(hex(2, 1), { stats: { ...BIG_GOBLIN, maxHp: 80 }, ...goblin }),
      ])

    it('draws its own 2d8 alone against an unaffected foe', () => {
      const b = lancer()
      const { events, draws } = drawsOf(b, on('ice_lance', 'goblin'))
      expect(draws).toBe(3)
      expect(events[0]).toMatchObject({ outcomes: [{ hit: true, damage: 12 }] })
    })

    for (const [status, lay] of Object.entries(setups)) {
      it(`draws 2d8 more after its own against a ${status} foe`, () => {
        const b = lancer()
        lay(b)
        expect(statusesOf(b.engine, 'goblin').map((s) => s.id)).toContain(status)
        const { events, draws } = drawsOf(b, on('ice_lance', 'goblin'))
        expect(draws).toBe(5)
        expect(events[0]).toMatchObject({ outcomes: [{ hit: true, damage: 24 }] })
      })
    }

    it('draws no damage dice on a miss', () => {
      const b = lancer()
      setups.chilled(b)
      b.queue.push(MISS)
      const { events, draws } = drawsOf(b, on('ice_lance', 'goblin'))
      expect(draws).toBe(1)
      expect(events[0]).toMatchObject({ outcomes: [{ hit: false, damage: 0 }] })
    })

    it('doubles both its dice and the bonus on a critical', () => {
      const b = lancer()
      setups.chilled(b)
      b.queue.push(CRIT)
      const { events, draws } = drawsOf(b, on('ice_lance', 'goblin'))
      expect(draws).toBe(9)
      expect(events[0]).toMatchObject({ outcomes: [{ hit: true, critical: true, damage: 48 }] })
    })

    it('adds frost power once and loses a frost ward once', () => {
      const b = lancer({ power: { frost: 3 } }, { stats: { ...BIG_GOBLIN, maxHp: 80, wards: { frost: 2 } } })
      setups.chilled(b)
      expect(b.engine.step(on('ice_lance', 'goblin'))[0]).toMatchObject({ outcomes: [{ damage: 25, warded: 2 }] })
    })
  })

  describe('Holy Light', () => {
    it('draws 6d6 against a regenerating or blightborn foe and 3d6 against any other', () => {
      const against = (stats: CombatantStats) => {
        const b = battle([mage(['holy_light']), goblinAt(hex(4, 1), { stats: { ...stats, maxHp: 80 } })])
        return drawsOf(b, on('holy_light', 'goblin'))
      }
      expect(against(GOBLIN_STATS)).toMatchObject({ draws: 4, events: [{ outcomes: [{ damage: 12 }] }] })
      expect(against(TROLL_STATS)).toMatchObject({ draws: 7, events: [{ outcomes: [{ damage: 24 }] }] })
      expect(against({ ...GOBLIN_STATS, blightborn: true })).toMatchObject({ draws: 7, events: [{ outcomes: [{ damage: 24 }] }] })
    })
  })

  describe('Renew', () => {
    it('lays Renewing for 3 turns on each ally within 2 of the caster, itself included, and no foe; it heals 3 as their turn begins', () => {
      const b = battle([mage(['renew'], { hp: 30 }), allyAt(hex(3, 1), { hp: 20 }), allyAt(hex(4, 1), { id: 'warrior' }), goblinAt(hex(2, 1))])
      b.engine.step(at('renew', hex(1, 1)))
      expect(statusesOf(b.engine, 'mage')).toEqual([{ id: 'renewing', turnsLeft: 3 }])
      expect(statusesOf(b.engine, 'cleric')).toEqual([{ id: 'renewing', turnsLeft: 3 }])
      expect(statusesOf(b.engine, 'warrior')).toEqual([])
      expect(statusesOf(b.engine, 'goblin')).toEqual([])
      b.engine.step(END_TURN)
      const events = b.engine.step(END_TURN)
      expect(events.filter((e) => e.type === 'restore')).toMatchObject([
        { unit: 'mage', hp: 3, cause: 'renewing' },
        { unit: 'cleric', hp: 3, cause: 'renewing' },
      ])
    })
  })

  describe('a battle of all six', () => {
    const units = (): UnitSetup[] => [
      mage(SPECIAL.concat('fireball'), { stats: { ...WARRIOR_STATS, name: 'Mage', maxHp: 40, actionPoints: 40, magic: { maxMana: 100, skill: 200, spells: [...SPECIAL, 'fireball'] } } }),
      allyAt(hex(2, 1), { hp: 1, stats: { ...WARRIOR_STATS, maxHp: 40, ac: 0 } }),
      goblinAt(hex(3, 1), { stats: { ...BIG_GOBLIN, maxHp: 200 } }),
      goblinAt(hex(6, 1), { id: 'troll', stats: { ...TROLL_STATS, maxHp: 200 } }),
    ]
    const first: Action[] = [at('fireball', hex(3, 1)), on('revive', 'cleric'), at('renew', hex(1, 1)), on('glacial_prison', 'goblin'), on('ice_lance', 'goblin')]
    const rest: Action[] = [END_TURN, END_TURN, on('holy_light', 'troll'), on('purify', 'cleric'), END_TURN]
    const SEED = 1

    it('replays to the same events from its seed, and through a snapshot and restore', () => {
      const play = (engine: BattleEngine, actions: Action[]) => {
        for (const action of actions) engine.step(action)
        return engine
      }
      const original = play(play(new BattleEngine({ board: WIDE, units: units() }, { seed: SEED }), first), rest)
      const log = original.getLog()
      expect(log.filter((e): e is CastEvent => e.type === 'cast').map((e) => e.spell)).toEqual(['fireball', 'revive', 'renew', 'glacial_prison', 'ice_lance', 'holy_light', 'purify'])
      expect(log).toContainEqual(expect.objectContaining({ type: 'unit_down', unit: 'cleric' }))
      expect(log.find((e): e is CastEvent => e.type === 'cast' && e.spell === 'revive')!.outcomes[0].revived).toBe(true)
      expect(play(play(new BattleEngine({ board: WIDE, units: units() }, { seed: SEED }), first), rest).getLog()).toEqual(log)
      const midway = play(new BattleEngine({ board: WIDE, units: units() }, { seed: SEED }), first)
      const restored = BattleEngine.restore(JSON.parse(JSON.stringify(midway.snapshot())))
      expect(play(restored, rest).getLog()).toEqual(log)
    })
  })

  describe('formatEvent', () => {
    it('words a revive, and a status cleansed', () => {
      const base = { seq: 1, round: 1 }
      const revive: CastEvent = {
        ...base, type: 'cast', caster: 'cleric', spell: 'revive', target: 'warrior', at: hex(1, 1), distance: 1, apCost: 6, apAfter: 2,
        manaCost: 20, manaAfter: 0, casterFacing: 0, skill: 70, drained: 0,
        outcomes: [{ unit: 'warrior', attackRoll: null, chance: null, defenderAc: null, hit: true, critical: false, fumble: false, image: false,
          damage: 0, warded: 0, half: false, healed: 5, hpBefore: 0, hpAfter: 5, status: null, revived: true }],
      }
      expect(formatEvent(revive, NAMES)).toBe('Cleric revives Warrior.')
      expect(formatEvent({ ...base, type: 'status_end', unit: 'warrior', status: 'asleep', reason: 'cleansed' }, NAMES)).toBe('Warrior is cleansed, no longer asleep.')
    })
  })
})
