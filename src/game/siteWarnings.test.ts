import { describe, expect, it } from 'vitest'
import { boardIndex } from './blight.ts'
import { advance, passDay } from './company.ts'
import { newExpedition, presences } from './expedition.ts'
import { newGame } from './gameState.ts'
import { readyMadeParty } from './party.ts'
import { returnWalks, withoutParty } from './siteWarnings.ts'
import { daysToFall } from './territory.ts'
import { encampment } from './worldMap.ts'

/** The outpost pushes back with six against eight from a single nest. */
function cave() {
  const game = newGame(readyMadeParty(), null, 1)
  const { world } = game
  const site = world.locations.find(l => l.id === 'crystal_cave')!
  const offset = (q: number) => ({ q: site.position.q + q, r: site.position.r })
  world.locations = [encampment(world), site, {
    id: 'nest', name: 'Nest', kind: 'monsters', position: offset(2), encounter: 'goblin_raid', threat: 5, loot: [],
  }]
  world.sighted = ['nest']
  world.held = [encampment(world).id, site.id]
  world.improvements[site.id] = 1
  world.blight.fill(0)
  const i = boardIndex(world.board, site.position)
  world.blight[i] = 1
  world.shift[i] = 36
  const party = game.parties[0]
  party.position = offset(-6)
  return { game, world, site, party, offset }
}

describe('returning to Crystal Cave', () => {
  it('removes only the selected party, keeping the outpost and any other garrison', () => {
    const { game, world, site, party } = cave()
    party.position = site.position
    expect(daysToFall(world, presences(game.parties), site)).toBeNull()
    expect(withoutParty(game, party, site)).toBe(12)
    game.parties.push(newExpedition(readyMadeParty(), site.position, 'other'))
    expect(withoutParty(game, party, site)).toBeNull()
  })

  it('breaks a wait again with two days to spare, once per crossing even after a reload', () => {
    const { game } = cave()
    expect(passDay(game)?.interrupt?.event).toMatchObject({
      type: 'site_threatened', days: 11,
      rescue: { reminder: false, building: 'Outpost', yield: { amount: 3, material: 'crystal' }, walks: [{ days: 6 }] },
    })
    const reports = advance(game)
    expect(reports).toHaveLength(3)
    expect(reports.at(-1)?.interrupt?.event).toMatchObject({ type: 'site_threatened', days: 8, rescue: { reminder: true } })
    expect(passDay(structuredClone(game))?.interrupt).toBeNull()
  })

  it('catches a jump past the margin when a neighbouring hex turns corrupt', () => {
    const { game, world, offset } = cave()
    passDay(game)
    const i = boardIndex(world.board, offset(1))
    world.blight[i] = 2
    world.shift[i] = 59
    expect(passDay(game)?.interrupt?.event).toMatchObject({ type: 'site_threatened', days: 7, rescue: { reminder: true } })
  })

  it('counts a detour around a known nest, a party already there and a blocked party separately', () => {
    const { game, site, party, offset } = cave()
    party.position = offset(4)
    const blocked = newExpedition(readyMadeParty(), offset(2), 'blocked')
    blocked.confronting = 'nest'
    game.parties.push(newExpedition(readyMadeParty(), site.position, 'guard'), blocked)
    expect(returnWalks(game, site.position).map(w => w.days)).toEqual([5, 0, null])
  })
})
