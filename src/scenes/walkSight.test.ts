import { describe, expect, it } from 'vitest'
import { hexDistance } from '../grid/hex.ts'
import { boardHex, boardIndex } from '../game/blight.ts'
import { presences } from '../game/expedition.ts'
import { newGame } from '../game/gameState.ts'
import { readyMadeParty } from '../game/party.ts'
import { PARTY_VISION, UNEXPLORED, updateSight } from '../game/vision.ts'
import { walkSight } from './walkSight.ts'

describe('walkSight', () => {
  it('reveals the land around each hex of a walk as the party reaches it, and ends at what the game knows', () => {
    const game = newGame(readyMadeParty(), null, 1)
    const { world } = game
    const party = game.parties[0]
    const before = [...world.seen]
    const route = [1, 2, 3, 4, 5, 6, 7, 8].map((d) => ({ q: party.position.q + d, r: party.position.r }))
    party.position = route.at(-1)!
    updateSight(world, presences(game.parties))
    const sight = walkSight(world, presences(game.parties), 0, before)
    const unexplored = (i: number) => before[i] === UNEXPLORED && world.seen[i] !== UNEXPLORED

    const first = sight.step(route[0])
    const far = [...Array(world.seen.length).keys()].filter(unexplored).filter((i) => hexDistance(boardHex(world.board, i), route[0]) > PARTY_VISION)
    expect(far.length).toBeGreaterThan(0)
    // Only what the first hex sees has been revealed; the land the walk comes to later is still dark.
    for (const i of far) expect(first.seen[i]).toBe(UNEXPLORED)
    const near = [...Array(world.seen.length).keys()].filter(unexplored).filter((i) => hexDistance(boardHex(world.board, i), route[0]) <= PARTY_VISION)
    for (const i of near) expect(first.seen[i]).toBe(world.seen[i])
    expect(first.visible.has(boardIndex(world.board, route[0]))).toBe(true)

    // Reaching the last hex shows what the game says.
    let last = first
    for (const h of route.slice(1)) last = sight.step(h)
    for (const i of far) expect(last.seen[i]).toBe(world.seen[i])
    expect(last.seen).toEqual(world.seen)
  })
})
