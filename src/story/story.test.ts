import { describe, expect, it } from 'vitest'
import { PORTRAIT_IDS } from '../character/portraits.ts'
import { SPELLS } from '../combat/spells.ts'
import { MOVE_AP_COST_PER_HEX } from '../engine/battleEngine.ts'
import { encampment } from '../game/worldMap.ts'
import { hexDistance } from '../grid/hex.ts'
import { facilities } from '../game/encampment.ts'
import { newGame } from '../game/gameState.ts'
import { parseSave, serializeSave } from '../game/save.ts'
import { CUTSCENES } from './cutscenes.ts'
import { fillText, setTutorial, storyFor, type StoryMoment } from './story.ts'
import { TUTORIAL } from './tutorial.ts'

const opened: StoryMoment = { kind: 'world_opened' }
const battleTurn = (round: number, party = 'p1'): StoryMoment => ({ kind: 'battle_turn', round, encounter: 'goblin_raid', threat: 1, party })
const acted = (round: number, heroes: number, canAct: number): StoryMoment => ({ kind: 'battle_acted', round, heroes, canAct })

describe('storyFor', () => {
  it('introduces each building once per campaign, including across a save', () => {
    const game = newGame(undefined, null, 1)
    for (const { id } of facilities(game, game.parties[0])) {
      const visit = { kind: 'building_entered', id } as const
      expect(storyFor(game, visit)).toEqual([{ kind: 'cutscene', id }])
      expect(CUTSCENES[id].beats[0].line).toBe(`building.${id}`)
      const loaded = parseSave(serializeSave({ game, battle: null, savedAt: 1 }))!
      expect(storyFor(loaded.game, visit)).toEqual([])
    }
  })

  it('plays a cutscene once, the first time its moment comes', () => {
    const game = newGame(undefined, null, 1)
    expect(storyFor(game, opened)).toEqual([{ kind: 'cutscene', id: 'intro' }])
    expect(game.story.played).toEqual(['intro'])
    expect(storyFor(game, opened)).toEqual([])
  })

  it('plays nothing whose moment has not come', () => {
    const game = newGame(undefined, null, 1)
    expect(storyFor(game, { kind: 'world_turn', events: [] })).toEqual([])
    expect(storyFor(game, battleTurn(1))).toEqual([])
  })

  it('plays the Source\'s cutscene when a turn brings it into sight', () => {
    const game = newGame(undefined, null, 1)
    const sighted = { type: 'sighted', location: 'source', name: 'The Source', at: { q: 0, r: 0 }, threat: 5, source: true } as const
    expect(storyFor(game, { kind: 'world_turn', events: [sighted] })).toEqual([{ kind: 'cutscene', id: 'source_sighted' }])
  })

  it('shows no tips while the tutorial is off, and goes on from where it was once it is on', () => {
    const game = newGame(undefined, null, 1)
    game.story.played = ['intro']
    expect(storyFor(game, opened)).toEqual([])
    setTutorial(game, true)
    expect(storyFor(game, opened)).toEqual([
      { kind: 'tip', id: 'world_travel' },
    ])
    setTutorial(game, false)
    setTutorial(game, true)
    expect(storyFor(game, opened)).toEqual([])
  })

  it('shows cutscenes before tips', () => {
    const game = newGame(undefined, null, 1, undefined, true)
    expect(storyFor(game, opened).map((item) => item.kind)).toEqual(['cutscene', 'tip'])
  })

  it('holds a tip back until the one it follows has shown', () => {
    const game = newGame(undefined, null, 1, undefined, true)
    expect(storyFor(game, battleTurn(2))).toEqual([])
    expect(storyFor(game, battleTurn(1))).toEqual([{ kind: 'tip', id: 'battle_start' }])
    expect(storyFor(game, battleTurn(2)).map((item) => item.id)).toEqual(['battle_end_turn'])
  })
})

describe('the tutorial tips at their moments', () => {
  const shown = (game: ReturnType<typeof newGame>, moment: StoryMoment) =>
    storyFor(game, moment).flatMap((item) => (item.kind === 'tip' ? [item.id] : []))
  const tutored = () => {
    const game = newGame(undefined, null, 1, undefined, true)
    game.story.played = ['intro']
    return game
  }
  const sighted = (source?: true): StoryMoment => ({
    kind: 'world_turn',
    events: [{ type: 'sighted', location: 'x', name: 'X', at: { q: 1, r: 1 }, threat: 1, ...(source ? { source } : {}) }],
  })
  const travelling = (game: ReturnType<typeof newGame>) => {
    game.parties[0].order = { kind: 'travel', to: { q: 2, r: 0 }, route: [{ q: 2, r: 0 }] }
  }

  it('says the march stopped only for a sighting that is not the Source, with a travel order standing', () => {
    const game = tutored()
    shown(game, opened)
    travelling(game)
    expect(shown(game, sighted(true))).toEqual([])
    game.parties[0].order = { kind: 'idle' }
    expect(shown(game, sighted())).toEqual([])
    travelling(game)
    expect(shown(game, { kind: 'world_turn', events: [] })).toEqual([])
    expect(shown(game, sighted())).toEqual(['world_stopped'])
  })

  it('holds world_stopped until the travelling tip has shown', () => {
    const game = tutored()
    travelling(game)
    expect(shown(game, sighted())).toEqual([])
  })

  it('offers spells only to a party with a hero who knows a foe-targeted spell', () => {
    const game = tutored()
    game.parties[0].members.forEach((member) => { member.perks = {} })
    expect(shown(game, battleTurn(1, game.parties[0].id))).toEqual(['battle_start'])
    const other = tutored()
    other.parties[0].members[0].perks = { magic_arrow: 1 }
    expect(shown(other, battleTurn(1, other.parties[0].id))).toEqual(['battle_start'])
    expect(other.story.tipsShown).not.toContain('battle_spells')
    expect(shown(other, battleTurn(2, other.parties[0].id))).toEqual(['battle_spells'])
  })

  it('reads the fighting party, not the first', () => {
    const game = tutored()
    game.parties[0].members.forEach((member) => { member.perks = {} })
    const second = structuredClone(game.parties[0])
    second.id = 'p2'
    second.members[0].perks = { magic_arrow: 1 }
    game.parties.push(second)
    expect(shown(game, battleTurn(1, game.parties[0].id))).toEqual(['battle_start'])
    expect(shown(game, battleTurn(1, 'p2'))).toEqual(['battle_spells'])
  })

  it('says to end the turn in round 1 once a hero has spent their points, and only once', () => {
    const game = tutored()
    shown(game, battleTurn(1))
    expect(shown(game, acted(1, 3, 3))).toEqual([])
    expect(shown(game, acted(1, 3, 2))).toEqual(['battle_end_turn'])
    expect(shown(game, acted(1, 3, 0))).toEqual([])
    expect(shown(game, battleTurn(2))).toEqual(['battle_flank'])
  })

  it('falls back to round 2 for the end-turn tip, and says nothing of flanking in round 1', () => {
    const game = tutored()
    expect(shown(game, battleTurn(1))).not.toContain('battle_flank')
    expect(shown(game, battleTurn(2))).toEqual(['battle_end_turn'])
  })

  it('congratulates a win only after the lair tip and a hero with experience', () => {
    const game = tutored()
    shown(game, opened)
    game.parties[0].members.forEach((member) => { member.xp = 5 })
    expect(shown(game, opened)).toEqual([])
    game.parties[0].confronting = 'lair' as never
    expect(shown(game, { kind: 'world_turn', events: [] })).toEqual(['world_monsters'])
    game.parties[0].confronting = null
    expect(shown(game, opened)).toEqual(['world_victory'])
  })

  it('does not congratulate a party that has won nothing', () => {
    const game = tutored()
    shown(game, opened)
    game.parties[0].members.forEach((member) => { member.xp = 0 })
    game.parties[0].confronting = 'lair' as never
    shown(game, { kind: 'world_turn', events: [] })
    game.parties[0].confronting = null
    expect(shown(game, opened)).toEqual([])
  })

  it('points to the level-up when a hero has points to spend', () => {
    const game = tutored()
    shown(game, opened)
    expect(shown(game, opened)).toEqual([])
    game.parties[0].members[0].skillPoints = 1
    expect(shown(game, opened)).toEqual(['world_level'])
    const perks = tutored()
    shown(perks, opened)
    perks.parties[0].members[1].perkPoints = 1
    expect(shown(perks, opened)).toEqual(['world_level'])
  })
})

describe('fillText', () => {
  it('names the encampment and the party\'s leader', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    expect(fillText('{leader} of {encampment}', game)).toBe(`${game.parties[0].members[0].name} of Hearthold`)
  })
})

describe('the story and the tutorial as written', () => {
  it('gives every tip an id of its own, and follows only tips that come before it', () => {
    const ids = TUTORIAL.map((tip) => tip.id)
    expect(new Set(ids).size).toBe(ids.length)
    TUTORIAL.forEach((tip, index) => {
      if (tip.after) expect(ids.slice(0, index)).toContain(tip.after)
    })
  })

  it('leaves no placeholder in a tip or a cutscene', () => {
    for (const tip of TUTORIAL) {
      expect(tip.text).not.toContain('[Placeholder]')
      expect(tip.title).not.toContain('[Placeholder]')
    }
    for (const scene of Object.values(CUTSCENES)) {
      for (const beat of scene.beats as Array<{ text: string; spoken?: string; speaker?: string }>) {
        expect(beat.text).not.toContain('[Placeholder]')
        expect(beat.spoken ?? '').not.toContain('[Placeholder]')
        expect(beat.speaker ?? '').not.toContain('[Placeholder]')
      }
    }
  })

  it('opens with four narrator beats voiced as intro.1 to intro.4 and a leader beat that is not', () => {
    const beats = CUTSCENES.intro.beats as Array<{ line?: string; voice?: string; speaker?: string; text: string }>
    expect(beats.map((beat) => beat.line)).toEqual(['intro.1', 'intro.2', 'intro.3', 'intro.4', undefined])
    expect(beats.slice(0, 4).every((beat) => beat.voice === 'narrator')).toBe(true)
    expect(beats[4]).toMatchObject({ speaker: '{leader}' })
    expect(beats[3]!.text).toContain('goblins')
    const source = CUTSCENES.source_sighted.beats as Array<{ line?: string; speaker?: string }>
    expect(source.map((beat) => beat.line)).toEqual(['source.1', undefined])
  })

  it('states the numbers the game plays by: a step\'s AP, Magic Arrow\'s cost and reach, the walk to the Goblin Raiders', () => {
    const game = newGame(undefined, null, 1)
    const text = (id: string): string => TUTORIAL.find((tip) => tip.id === id)!.text
    expect(text('battle_start')).toContain('yellow dot')
    expect(text('battle_start')).toContain(`${MOVE_AP_COST_PER_HEX} AP a hex`)
    expect(JSON.stringify(CUTSCENES.intro.beats)).not.toContain('three heroes')
    const arrow = SPELLS.magic_arrow
    expect(text('battle_spells')).toContain(`Magic Arrow costs ${arrow.apCost} AP and reaches ${arrow.range} hexes`)
    const raiders = game.world.locations.find((location) => location.id === 'goblin_raiders')!
    expect(hexDistance(encampment(game.world).position, raiders.position)).toBe(4)
    expect(text('world_travel')).toContain('four days’ walk east')
  })

  it('gives every cutscene a beat or more, each with a portrait the game has', () => {
    for (const scene of Object.values(CUTSCENES)) {
      expect(scene.beats.length).toBeGreaterThan(0)
      for (const beat of scene.beats as Array<{ portrait?: string }>) {
        if (beat.portrait) expect(['leader', ...PORTRAIT_IDS]).toContain(beat.portrait)
      }
    }
  })
})

describe('saving the story', () => {
  it('keeps what has played, what has shown and whether the tutorial is on', () => {
    const game = newGame(undefined, null, 1, undefined, true)
    storyFor(game, opened)
    const loaded = parseSave(serializeSave({ game, battle: null, savedAt: 1 }))
    expect(loaded?.game.story).toEqual(game.story)
  })

  it('reads a save naming a cutscene the game does not have as unreadable', () => {
    const game = newGame(undefined, null, 1)
    game.story.played = ['gone' as 'intro']
    expect(parseSave(serializeSave({ game, battle: null, savedAt: 1 }))).toBeNull()
  })
})
