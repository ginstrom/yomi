import { describe, expect, it } from 'vitest'
import { SAVE_VERSION } from './save.ts'
import type { GameState } from './gameState.ts'
import type { Character } from '../character/character.ts'
import type { WorldState } from './worldMap.ts'
import type { BattleSnapshot } from '../engine/battleEngine.ts'

// The top-level keys of each saved type, beside the save version they belong to. Adding,
// removing or renaming a key on any of them fails `tsc` here until its list changes; when you
// change a list, bump SAVE_VERSION and `version` below together. Top-level keys only: a change
// inside a nested shape (`Expedition`, `UnitRecord`, ...) still needs the bump by hand.

type Shapes = { GameState: GameState; Character: Character; WorldState: WorldState; BattleSnapshot: BattleSnapshot }
/** Every key of every member of `T`, a union's members each counted (plain `keyof` keeps only the shared ones). */
type KeysOf<T> = T extends unknown ? keyof T : never
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type ShapeKeys = { [K in keyof Shapes]: KeysOf<Shapes[K]> }

const SAVED = {
  version: 38,
  keys: {
    GameState: ['parties', 'world', 'runes', 'reserves', 'fallen', 'slot', 'story'],
    Character: [
      'name', 'portrait', 'level', 'xp', 'attributes', 'tagged', 'trained', 'skillPoints', 'perks', 'perkPoints', 'hp',
      'mana', 'equipment', 'backpack',
    ],
    WorldState: [
      'board', 'turn', 'locations', 'blight', 'shift', 'spawnPressure', 'spawns', 'rng', 'seen', 'sighted', 'scouted', 'held',
      'guildHall', 'towers', 'towersBuilt', 'shrine', 'improvements', 'lodge', 'tradingPost', 'workshop', 'infirmary',
      'threatened', 'stock', 'contacted', 'silent', 'routes', 'routesOpened', 'status',
    ],
    BattleSnapshot: ['board', 'units', 'round', 'phase', 'winner', 'seq', 'events', 'rng'],
  },
} as const satisfies { version: typeof SAVE_VERSION; keys: { [K in keyof Shapes]: readonly ShapeKeys[K][] } }

/** The saved types whose list differs from their keys; never when every list is exact. */
type Unlisted = { [K in keyof Shapes]: Same<(typeof SAVED.keys)[K][number], ShapeKeys[K]> extends true ? never : K }[keyof Shapes]
const unlisted: [Unlisted] extends [never] ? true : Unlisted = true

describe('the save schema', () => {
  it('lists the top-level keys of every saved type for the current SAVE_VERSION', () => {
    expect(unlisted).toBe(true)
    expect(SAVED.version).toBe(SAVE_VERSION)
  })
})
