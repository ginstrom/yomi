import { describe, expect, it } from 'vitest'
import { formParty, reorderMember } from '../game/company.ts'
import { newGame, type GameState } from '../game/gameState.ts'
import { RECRUITS_SHOWN, availablePrerolls } from '../game/guildHall.ts'
import { hallAct, hallColumns, recruitOffer, typeInRename } from './hallColumns.ts'

function hall(level = 4): GameState {
  const game = newGame(undefined, null, 1, 'Hearthold')
  game.world.guildHall = level
  return game
}

describe('the recruit offer', () => {
  it('shows the five of the pool the company has not hired', () => {
    const game = hall()
    expect(RECRUITS_SHOWN).toBe(5)
    expect(recruitOffer(game)).toHaveLength(5)
    expect(availablePrerolls(game)).toHaveLength(5)
  })
  it('leaves out a fallen hero', () => {
    const game = hall()
    const [first] = recruitOffer(game)
    game.fallen.push(first.draft.name)
    expect(recruitOffer(game).map((p) => p.draft.name)).not.toContain(first.draft.name)
    expect(recruitOffer(game)).toHaveLength(4)
  })
  it('shows no more than five once the company is smaller', () => {
    const game = hall()
    game.parties[0].members.length = 0
    expect(availablePrerolls(game).length).toBeGreaterThan(5)
    expect(recruitOffer(game)).toHaveLength(5)
  })
})

describe('the hall columns', () => {
  it('lists each party at home, then the reserves', () => {
    const game = hall()
    expect(hallColumns(game).map((c) => [c.party, c.name, c.heroes.length])).toEqual([['party_1', 'First Company', 3], [null, 'Reserves', 0]])
    formParty(game, 'Second Company', { from: 'party', party: 'party_1', index: 0 })
    expect(hallColumns(game).map((c) => c.party)).toEqual(['party_1', 'party_2', null])
  })
  it('moves a hero to a header, passing the refusal through', () => {
    const game = hall()
    expect(hallAct(game, { party: 'party_1', index: 0 }, { party: null })).toBeNull()
    expect(game.reserves).toHaveLength(1)
    expect(hallAct(game, { party: null, index: 0 }, { party: 'party_1' })).toBeNull()
    const first = game.parties[0]
    for (let i = 0; i < 2; i++) hallAct(game, { party: 'party_1', index: 0 }, { party: null })
    expect(first.members).toHaveLength(1)
    expect(hallAct(game, { party: 'party_1', index: 0 }, { party: null })).toMatch(/empty/)
  })
  it('swaps with a hero clicked in another column, reserves or party', () => {
    const game = hall()
    hallAct(game, { party: 'party_1', index: 0 }, { party: null })
    const [reserve] = game.reserves
    const [, b] = game.parties[0].members
    formParty(game, 'Second Company', { from: 'party', party: 'party_1', index: 1 })
    const second = game.parties[1]
    expect(hallAct(game, { party: null, index: 0 }, { party: 'party_2', index: 0 })).toBeNull()
    expect(second.members[0]).toBe(reserve)
    expect(game.reserves[0]).toBe(b)
    const [mine] = game.parties[0].members
    expect(hallAct(game, { party: 'party_1', index: 0 }, { party: 'party_2', index: 0 })).toBeNull()
    expect(second.members[0]).toBe(mine)
  })
  it('does nothing in the same column', () => {
    expect(hallAct(hall(), { party: 'party_1', index: 0 }, { party: 'party_1', index: 1 })).toBeNull()
  })
})

describe('typeInRename', () => {
  const field = { text: 'Second Company', fresh: true }
  const key = (key: string, chord = false) => ({ key, chord })

  it('replaces the old name with the first key typed, and adds to it after', () => {
    const first = typeInRename(field, key('I'), 16)
    expect(first).toEqual({ text: 'I', fresh: false })
    expect(typeInRename(first, key('r'), 16)).toEqual({ text: 'Ir', fresh: false })
  })

  it('clears the old name with Backspace first', () => {
    expect(typeInRename(field, key('Backspace'), 16)).toEqual({ text: '', fresh: false })
  })

  it('types nothing for a chord or a key that types nothing, leaving the old name to be replaced', () => {
    expect(typeInRename(field, key('a', true), 16)).toBe(field)
    expect(typeInRename(field, key('Shift'), 16)).toBe(field)
    const typing = { text: 'Ir', fresh: false }
    expect(typeInRename(typing, key('a', true), 16)).toBe(typing)
  })

  it('stops at the longest name', () => {
    expect(typeInRename({ text: 'x'.repeat(16), fresh: false }, key('y'), 16).text).toHaveLength(16)
  })
})

it('inserts a member at a new position and refuses invalid drops without removing anyone', () => {
  const game = hall()
  const party = game.parties[0]
  const [a, b, c] = party.members
  expect(reorderMember(game, party.id, 2, 0)).toBeNull()
  expect(party.members).toEqual([c, a, b])
  expect(reorderMember(game, party.id, 1, 3)).toBeTruthy()
  expect(reorderMember(game, party.id, -1, 2)).toBeTruthy()
  expect(party.members).toEqual([c, a, b])
})
