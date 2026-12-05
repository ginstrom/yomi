import type { Hex } from '../grid/hex.ts'
import type { PartyPresence } from '../game/expedition.ts'
import { visibleHexes } from '../game/vision.ts'
import type { WorldState } from '../game/worldMap.ts'

/** What the map shows while the party walks: the land known and the hexes in sight. */
export interface WalkSightNow {
  seen: number[]
  visible: Set<number>
}

/**
 * The fog while a walk plays. The game has made the whole journey already, so
 * `world.seen` holds everything the walk will reveal; this shows it a step at a
 * time. `before` is what the map knew when the walk began, `presences` the
 * parties as the game now has them, and `walker` the index in them of the party
 * that walks. `step(hex)` for each hex the walker reaches returns the knowledge
 * then: what was known before, plus every hex any step so far has had in sight.
 * Drawing only, nothing here changes the game.
 */
export function walkSight(world: WorldState, presences: readonly PartyPresence[], walker: number, before: readonly number[]) {
  const revealed = new Set<number>()
  return {
    step(at: Hex): WalkSightNow {
      const standing = presences.map((p, i) => (i === walker ? { ...p, position: at } : p))
      const visible = visibleHexes(world, standing)
      for (const i of visible) revealed.add(i)
      return { seen: world.seen.map((level, i) => (revealed.has(i) ? level : before[i])), visible }
    },
  }
}
