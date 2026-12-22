import { describe, expect, it } from 'vitest'
import { hex, hexDistance } from '../grid/hex.ts'
import { boardIndex } from './blight.ts'
import { newGame } from './gameState.ts'
import { RUMOUR_GOLD, directionWord, hearFieldRumours, hearRumour, rumourRefusal, rumourTarget } from './rumours.ts'
import { withArticle } from './territory.ts'
import { SOURCE_ID, encampment, midSentence, type MonsterLocation } from './worldMap.ts'

function fresh() {
  const game = newGame(undefined, null, 1, 'Hearthold')
  game.world.stock = { gold: 100 }
  return game
}

const nests = (game: ReturnType<typeof fresh>) => game.world.locations.filter((l): l is MonsterLocation => l.kind === 'monsters' && !l.source && l.id !== SOURCE_ID)

describe('rumours', () => {
  it('names the nearest unsighted nest, then the next, spending 10 gold each and marking it seen', () => {
    const game = fresh()
    const { world } = game
    const home = encampment(world).position
    const order = nests(game)
      .filter((l) => !world.sighted.includes(l.id))
      .map((l, i) => ({ l, i }))
      .sort((a, b) => hexDistance(home, a.l.position) - hexDistance(home, b.l.position) || a.i - b.i)
      .map(({ l }) => l)
    for (const expected of order.slice(0, 3)) {
      const gold = world.stock.gold!
      const rumour = hearRumour(game, game.parties[0])
      expect(typeof rumour).toBe('object')
      if (typeof rumour === 'string') return
      expect(rumour.location.id).toBe(expected.id)
      expect(world.sighted).toContain(expected.id)
      expect(world.seen[boardIndex(world.board, expected.position)]).toBe(world.blight[boardIndex(world.board, expected.position)])
      expect(world.stock.gold).toBe(gold - RUMOUR_GOLD)
      expect(rumour.words).toMatch(new RegExp(`^Travellers tell of ${/^The /.test(expected.name) ? midSentence(expected.name) : withArticle(expected.name)} \\(threat ${expected.threat}\\), ${hexDistance(home, expected.position)} hexes (east|north-east|north|north-west|west|south-west|south|south-east) of Hearthold\\.$`))
    }
  })

  it('gives a name that begins with The no extra article, and any other its own', () => {
    for (const [name, told] of [['The Grey Ruin', 'the Grey Ruin'], ['Goblin Brood', 'a Goblin Brood']]) {
      const game = fresh()
      const target = rumourTarget(game.world)!
      target.name = name
      const rumour = hearRumour(game, game.parties[0])
      if (typeof rumour === 'string') throw new Error(rumour)
      expect(rumour.words).toMatch(new RegExp(`^Travellers tell of ${told} \\(threat `))
    }
  })

  it('breaks a tie by locations order and never picks the Source', () => {
    const game = fresh()
    const { world } = game
    const home = encampment(world).position
    const [a, b] = nests(game)
    a.position = hex(home.q + 3, home.r)
    b.position = hex(home.q - 3, home.r)
    for (const l of nests(game).slice(2)) l.position = hex(home.q + 30, home.r)
    world.sighted = []
    expect(rumourTarget(world)!.id).toBe(a.id)
    world.sighted = [a.id]
    expect(rumourTarget(world)!.id).toBe(b.id)
    for (const l of nests(game)) world.sighted.push(l.id)
    expect(rumourTarget(world)).toBeNull()
    expect(world.locations.some((l) => l.id === SOURCE_ID && !world.sighted.includes(l.id))).toBe(true)
  })

  it('is refused with every nest but the Source sighted, with the game untouched', () => {
    const game = fresh()
    for (const l of nests(game)) if (!game.world.sighted.includes(l.id)) game.world.sighted.push(l.id)
    const before = JSON.stringify(game)
    expect(rumourRefusal(game, game.parties[0])).toBe('Travellers know of no nest you have not found.')
    expect(hearRumour(game, game.parties[0])).toBe('Travellers know of no nest you have not found.')
    expect(JSON.stringify(game)).toBe(before)
  })

  it('is refused away or for too little gold, with the game untouched', () => {
    const game = fresh()
    game.world.stock.gold = 9
    let before = JSON.stringify(game)
    expect(hearRumour(game, game.parties[0])).toBe('A rumour costs 10 gold, more than the stock holds.')
    expect(JSON.stringify(game)).toBe(before)
    game.parties[0].position = hex(40, 40)
    before = JSON.stringify(game)
    expect(hearRumour(game, game.parties[0])).toBe('The trading post is at Hearthold.')
    expect(JSON.stringify(game)).toBe(before)
  })

  it('passes no time and draws no random number', () => {
    const game = fresh()
    const turn = game.world.turn
    const draw = Math.random
    Math.random = () => {
      throw new Error('drew')
    }
    try {
      expect(typeof hearRumour(game, game.parties[0])).toBe('object')
    } finally {
      Math.random = draw
    }
    expect(game.world.turn).toBe(turn)
  })
})

describe('directionWord', () => {
  const o = hex(10, 10)
  it('names each of the eight directions, north up', () => {
    expect(directionWord(o, hex(14, 10))).toBe('east')
    expect(directionWord(o, hex(10 + 5, 10 - 4))).toBe('north-east')
    expect(directionWord(o, hex(10 + 2, 10 - 4))).toBe('north')
    expect(directionWord(o, hex(10 - 1, 10 - 4))).toBe('north-west')
    expect(directionWord(o, hex(6, 10))).toBe('west')
    expect(directionWord(o, hex(10 - 5, 10 + 4))).toBe('south-west')
    expect(directionWord(o, hex(10 - 2, 10 + 4))).toBe('south')
    expect(directionWord(o, hex(10 + 1, 10 + 4))).toBe('south-east')
  })

  it('takes the nearest of the eight, and ties go anticlockwise', () => {
    // 19 degrees: east. 30 degrees (and 210): nearer north-east and south-west than east and west.
    expect(directionWord(o, hex(13, 9))).toBe('east')
    expect(directionWord(o, hex(10 + 2, 10 - 1))).toBe('north-east')
    expect(directionWord(o, hex(10 - 2, 10 + 1))).toBe('south-west')
    // 60 degrees (and 240): nearer north-east and south-west than north and south.
    expect(directionWord(o, hex(10 + 1, 10 - 1))).toBe('north-east')
    expect(directionWord(o, hex(10 - 1, 10 + 1))).toBe('south-west')
    // No hex lies on a 22.5 degree boundary, so the nudge only guards floating point at the angles it could meet.
  })

  it('reads the Wildland Bandits north-east of the encampment', () => {
    const game = fresh()
    const bandits = game.world.locations.find((l) => l.id === 'wildland_bandits')!
    expect(directionWord(encampment(game.world).position, bandits.position)).toBe('north-east')
  })
})

describe('field rumours', () => {
  function visit() {
    const game = fresh()
    const { world } = game
    const party = game.parties[0]
    party.position = world.locations.find((l) => l.id === 'millbrook')!.position
    world.contacted.push('millbrook')
    return { game, world, party }
  }

  it('marks just the two nearest lairs and gives a repeatable report without scouting or spending', () => {
    const { game, world, party } = visit()
    const before = structuredClone(game)
    const leads = hearFieldRumours(world, party)
    if (typeof leads === 'string') throw new Error(leads)
    const report = leads.map((lead) => lead.words).join('\n')
    expect(report).toContain('Kobold Diggers · threat 2 · 7 days north-east')
    expect(report).toContain('Silver Lode (silver, tainted)')
    expect(report).toContain('Kobold Scouts · threat 1 · 9 days north')
    expect(leads.map((lead) => lead.location.name)).toEqual(['Kobold Diggers', 'Kobold Scouts'])
    expect(hearFieldRumours(world, party)).toEqual(leads)
    for (const name of ['Kobold Diggers', 'Kobold Scouts']) {
      const nest = nests(game).find((l) => l.name === name)!
      const index = boardIndex(world.board, nest.position)
      before.world.sighted.push(nest.id)
      before.world.seen[index] = world.blight[index]
    }
    expect(game).toEqual(before)
  })

  it('requires contact, a speaking partner and the party on its hex', () => {
    const { game, world, party } = visit()
    for (const change of [
      () => world.contacted.pop(),
      () => { world.contacted.push('millbrook'); world.silent.push('millbrook') },
      () => { world.silent.pop(); party.position = encampment(world).position },
    ]) {
      change()
      const before = structuredClone(game)
      expect(hearFieldRumours(world, party)).toMatch(/^Ask at/)
      expect(game).toEqual(before)
    }
  })

  it('routes around the other reported nest and distinguishes cleansing from proximity', () => {
    const { game, world, party } = visit()
    const [near, far] = nests(game)
    const east = (steps: number) => hex(party.position.q + steps, party.position.r)
    near.position = east(1)
    far.position = east(4)
    near.threat = far.threat = 1
    const site = world.locations.find((l) => l.id === 'iron_vein')!
    site.position = east(6)
    world.blight[boardIndex(world.board, site.position)] = 2
    world.routes.push({ id: 'route_millbrook', partner: 'millbrook', road: [party.position], opened: 1, raided: true, raidedDays: 0 })
    const leads = hearFieldRumours(world, party)
    if (typeof leads === 'string') throw new Error(leads)
    const report = leads.map((lead) => lead.words).join('\n')
    expect(report).toContain('1 day east')
    expect(report).toContain('Raids the Millbrook road (timber)')
    expect(report).toContain('5 days east')
    expect(report).toContain('Iron Vein (iron, blighted) · victory reduces blight')
    expect(report.match(/victory reduces blight/g)).toHaveLength(1)
  })

  it('has no lead when only the Source and distant lairs remain', () => {
    const { world, party } = visit()
    world.locations = world.locations.filter((l) => l.kind !== 'monsters' || l.source || l.threat > 12)
    world.locations.find((l) => l.id === SOURCE_ID)!.position = hex(party.position.q + 1, party.position.r)
    const before = structuredClone(world)
    expect(hearFieldRumours(world, party)).toBe('Millbrook has no word of nearby lairs.')
    expect(world).toEqual(before)
  })
})
