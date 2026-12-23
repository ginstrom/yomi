import { describe, expect, it } from 'vitest'
import { newGame } from './gameState.ts'
import { readyMadeParty } from './party.ts'
import { WAIT_HINT, describeScout, describeWait, plural, scoutHint, scoutLines, scoutReport, type ScoutReport } from './scouting.ts'
import type { MonsterLocation } from './worldMap.ts'

function lair(id: string, threat?: number) {
  const game = newGame(readyMadeParty(), null, 1)
  const found = game.world.locations.find((l): l is MonsterLocation => l.id === id && l.kind === 'monsters')
  if (!found) throw new Error(`no lair ${id}`)
  const location: MonsterLocation = threat === undefined ? found : { ...found, threat }
  return { game, world: game.world, party: game.parties[0], location }
}

describe('scoutReport', () => {
  it('warns of healing at Ironhold and volleys at Ravenhill', () => {
    const ironhold = lair('ironhold_company')
    const ravenhill = lair('ravenhill_company')
    const guard = scoutReport(ironhold.party, ironhold.location)
    expect(guard.foes.map((foe) => foe.style)).toEqual(['melee', 'melee', 'melee', 'caster'])
    expect(guard.warning).toContain('Hedge-Mage heals')
    const bows = scoutReport(ravenhill.party, ravenhill.location)
    expect(bows.foes.filter((foe) => foe.style === 'ranged')).toHaveLength(3)
    expect(bows.warning).toContain('Volley')
  })

  it('reports the Goblin Raiders at threat 1, warning of the Kobold’s armour class', () => {
    const { party, location } = lair('goblin_raiders', 1)
    expect(scoutReport(party, location)).toEqual({
      foes: [
        { name: 'Goblin', count: 1, hp: 12, ac: 15, resistance: 1, style: 'melee', range: 1 },
        { name: 'Kobold', count: 1, hp: 7, ac: 20, resistance: 0, style: 'melee', range: 1 },
      ],
      warning: 'The Kobold is hard to hit (armour class 20): each ally beside it gives +10, and a blow from its side or rear adds more.',
    })
  })

  it('warns of the Goblin Shaman’s healing at threat 2, and calls it a caster', () => {
    const { party, location } = lair('goblin_raiders', 2)
    const report = scoutReport(party, location)
    expect(report.foes.map((f) => f.name)).toEqual(['Goblin', 'Kobold', 'Goblin Shaman'])
    expect(report.foes[2]).toMatchObject({ style: 'caster', range: 5 })
    expect(report.warning).toBe('The Goblin Shaman heals its side: strike it first.')
  })

  it('warns of the Salamander’s cone of fire before its ward', () => {
    const { party, location } = lair('salamander_pool')
    const report = scoutReport(party, location)
    expect(report.foes[0].name).toBe('Salamander')
    expect(report.warning).toBe("The Salamander's Fire Spit hits everyone near its mark: don't stand bunched up.")
  })

  it('calls a ward of 99 immunity, never "does little" (the Stone Golem and poison)', () => {
    const { party, location } = lair('grey_ruin')
    const report = scoutReport(party, location)
    expect(report.warning).toBe('Poison cannot hurt the Stone Golem: bring other damage.')
  })

  it('warns of regeneration at the Troll Lair', () => {
    const { party, location } = lair('troll_lair', 1)
    expect(scoutReport(party, location).warning).toBe('The Troll regenerates: finish it in one turn, or sear it with fire.')
  })

  it('groups foes of one name, in slot order', () => {
    const { world, party, location } = lair('goblin_raiders', 1)
    const report = scoutReport(party, location)
    expect(report.foes).toHaveLength(2)
    // Every lair of the new world reports something, and only foes.
    for (const l of world.locations) {
      if (l.kind !== 'monsters') continue
      const r = scoutReport(party, l)
      expect(r.foes.length).toBeGreaterThan(0)
      expect(r.foes.every((f) => f.count >= 1)).toBe(true)
      expect(r.warning).toMatch(/^.+\.$/)
    }
  })

  it('draws no random number: the world and its RNG are unchanged', () => {
    const { game, world, party, location } = lair('goblin_raiders', 2)
    const before = structuredClone(game)
    scoutReport(party, location)
    expect(world.rng).toBe(before.world.rng)
    expect(game).toEqual(before)
  })
})

const RAIDERS: ScoutReport = {
  foes: [
    { name: 'Goblin', count: 2, hp: 12, ac: 15, resistance: 1, style: 'melee', range: 1 },
    { name: 'Kobold', count: 1, hp: 7, ac: 20, resistance: 0, style: 'melee', range: 1 },
    { name: 'Goblin Archer', count: 1, hp: 9, ac: 10, resistance: 0, style: 'ranged', range: 5 },
  ],
  warning: 'The Goblin Archer shoots from 5 hexes: close in on it.',
}

describe('describeScout', () => {
  it('names the lair, the roster and the warning', () => {
    const { party, location } = lair('goblin_raiders', 1)
    expect(describeScout(scoutReport(party, location), 'Goblin Raiders', false)).toBe(
      'You scout the Goblin Raiders: a Goblin and a Kobold. The Kobold is hard to hit (armour class 20): each ally beside it gives +10, and a blow from its side or rear adds more.',
    )
  })

  it('counts a group and joins three or more with commas', () => {
    expect(describeScout(RAIDERS, 'Goblin Raiders', false)).toBe(
      'You scout the Goblin Raiders: 2 Goblins, a Kobold and a Goblin Archer. The Goblin Archer shoots from 5 hexes: close in on it.',
    )
  })

  it('says nothing has changed when scouted again', () => {
    expect(describeScout(RAIDERS, 'The Blight Source', true)).toBe('You scout the Blight Source again. Nothing has changed since you last scouted them.')
  })
})

describe('plural', () => {
  it('makes the head noun plural', () => {
    expect(['Goblin', 'Grey Wolf', 'Bandit Crossbowman', 'Lich', 'Goblin Shaman', 'Hedge-Mage', 'Worg Rider Chief', 'Kobold Sneak'].map(plural)).toEqual([
      'Goblins', 'Grey Wolves', 'Bandit Crossbowmen', 'Liches', 'Goblin Shamans', 'Hedge-Mages', 'Worg Rider Chiefs', 'Kobold Sneaks',
    ])
  })

  it('is what describeScout counts a group with', () => {
    const wolves: ScoutReport = { foes: [{ name: 'Grey Wolf', count: 3, hp: 20, ac: 20, resistance: 0, style: 'melee', range: 1 }], warning: 'W.' }
    expect(describeScout(wolves, 'Wolf Pack', false)).toBe('You scout the Wolf Pack: 3 Grey Wolves. W.')
  })
})

describe('scoutLines', () => {
  it('gives one line a foe', () => {
    const { party, location } = lair('goblin_raiders', 1)
    expect(scoutLines(scoutReport(party, location))).toEqual(['Goblin: 12 hp, armour class 15, resistance 1, melee', 'Kobold: 7 hp, armour class 20, melee'])
    expect(scoutLines(RAIDERS)).toEqual([
      'Goblin ×2: 12 hp, armour class 15, resistance 1, melee',
      'Kobold: 7 hp, armour class 20, melee',
      'Goblin Archer: 9 hp, armour class 10, ranged (5 hexes)',
    ])
  })
})

describe('scoutHint', () => {
  it('offers to scout, then says the lair is already scouted', () => {
    const { world, location } = lair('goblin_raiders')
    expect(scoutHint(world, location)).toBe(
      'Scout: spend a day watching the lair. You learn who holds it and what to prepare for, and may then walk away.',
    )
    world.scouted.push(location.id)
    expect(scoutHint(world, location)).toBe('Already scouted. Scouting again passes a day and learns nothing new.')
  })
})

describe('Wait’s words', () => {
  it('tells the day’s rest before the lair, through its name', () => {
    expect(describeWait('Goblin Raiders', 12)).toBe('You wait a day before the Goblin Raiders, resting: 12 hp healed, mana restored.')
    // An unhurt party heals nothing: the message leaves the hp out, as Camp's does.
    expect(describeWait('The Blight Source', 0)).toBe('You wait a day before the Blight Source, resting: mana restored.')
  })

  it('hovers as a rest that learns nothing', () => {
    expect(WAIT_HINT).toBe('Wait: spend a day in sight of the lair, resting as in camp (some hp, all mana), and you may then walk away. You learn nothing.')
  })
})
