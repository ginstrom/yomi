import { describe, expect, it } from 'vitest'
import { LOG_SCHEMA_VERSION, type BattleEvent } from './battleEngine.ts'

// Each event type's top-level keys, beside the log schema version they belong to. Adding,
// removing or renaming a key on any event fails `tsc` here until its list changes; when you
// change a list, bump LOG_SCHEMA_VERSION and `version` below together. Top-level keys only:
// a change inside a nested shape (`meta`, `units`, `outcomes`) still needs the bump by hand.

/** Every key of every member of `T`, a union's members each counted (plain `keyof` keeps only the shared ones). */
type KeysOf<T> = T extends unknown ? keyof T : never
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type EventKeys = { [K in BattleEvent['type']]: KeysOf<Extract<BattleEvent, { type: K }>> }

const LOGGED = {
  version: 27,
  keys: {
    battle_start: ['type', 'schemaVersion', 'seed', 'meta', 'board', 'units', 'seq', 'round'],
    move: ['type', 'unit', 'from', 'to', 'path', 'destination', 'apCost', 'apAfter', 'facing', 'seq', 'round'],
    attack: [
      'type', 'attacker', 'defender', 'opportunity', 'weapon', 'distance', 'melee', 'apCost', 'apAfter', 'flankers',
      'flankBonus', 'defenderTurned', 'defenderFacing', 'arc', 'arcBonus', 'attackerFacing', 'helpless', 'attackRoll',
      'toHit', 'chance', 'defenderAc', 'defenderResistance', 'armorPierce', 'hit', 'critical', 'fumble', 'image',
      'damageDice', 'rolled', 'damage', 'defenderHpBefore', 'defenderHpAfter', 'ability', 'strike', 'status', 'bonus',
      'healed', 'onHitStatuses', 'immune', 'manaCost', 'manaAfter', 'tauntPenalty', 'traitBonus', 'counter', 'ambush',
      'deathblow', 'apRefunded', 'endured', 'manaRestored', 'seq', 'round',
    ],
    cast: [
      'type', 'caster', 'spell', 'target', 'at', 'distance', 'apCost', 'apAfter', 'manaCost', 'manaAfter',
      'casterFacing', 'skill', 'outcomes', 'drained', 'seq', 'round',
    ],
    ability: [
      'type', 'unit', 'ability', 'at', 'shape', 'hexes', 'distance', 'apCost', 'apAfter', 'facing', 'skill', 'outcomes',
      'manaCost', 'manaAfter', 'seq', 'round',
    ],
    status_tick: ['type', 'unit', 'status', 'damage', 'warded', 'hpBefore', 'hpAfter', 'endured', 'seq', 'round'],
    regenerate: ['type', 'unit', 'healed', 'hpBefore', 'hpAfter', 'seq', 'round'],
    restore: ['type', 'unit', 'hp', 'mana', 'cause', 'source', 'seq', 'round'],
    status_end: ['type', 'unit', 'status', 'reason', 'seq', 'round'],
    status_laid: ['type', 'unit', 'status', 'turns', 'cause', 'seq', 'round'],
    equip: [
      'type', 'unit', 'apCost', 'apAfter', 'position', 'changes', 'dropped', 'pickedUp', 'statsBefore', 'stats', 'seq',
      'round',
    ],
    unit_down: ['type', 'unit', 'seq', 'round'],
    end_turn: ['type', 'side', 'unspentAp', 'seq', 'round'],
    battle_end: ['type', 'winner', 'reason', 'survivors', 'seq', 'round'],
  },
} as const satisfies { version: typeof LOG_SCHEMA_VERSION; keys: { [K in BattleEvent['type']]: readonly EventKeys[K][] } }

type Listed = { [K in keyof typeof LOGGED.keys]: (typeof LOGGED.keys)[K][number] }
/** The event types whose list differs from their keys; never when every list is exact. */
type Unlisted = { [K in BattleEvent['type']]: Same<Listed[K], EventKeys[K]> extends true ? never : K }[BattleEvent['type']]
const unlisted: [Unlisted] extends [never] ? true : Unlisted = true

describe('the log schema', () => {
  it('lists every event type’s keys for the current LOG_SCHEMA_VERSION', () => {
    expect(unlisted).toBe(true)
    expect(LOGGED.version).toBe(LOG_SCHEMA_VERSION)
  })
})
