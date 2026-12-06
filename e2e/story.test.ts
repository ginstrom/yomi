import { describe, expect, it } from 'vitest'
import { hexDistance, offsetToHex } from '../src/grid/hex.ts'
import { RAIDERS, battleHexOnScreen, useGames, worldHexOnScreen, type Game } from './driver.ts'

describe('cutscenes and the tutorial', () => {
  const games = useGames()

  /**
   * Walks to the Goblin Raiders as a player would, clicking again whenever a sighting stops the march; the
   * "march stops" tip that sighting tells is skipped, and the walk ends with the lair's tip showing.
   */
  async function walkToRaiders(game: Game): Promise<void> {
    for (let tries = 0; tries < 6; tries++) {
      const world = await game.waitFor('World', (w) => !w.walking)
      await game.click(worldHexOnScreen(world, RAIDERS.position))
      const turn = world.world.turn
      // Whichever comes first: a tip over the map, or the map at rest after the march.
      for (let frames = 0; frames < 600; frames++) {
        const running = (await game.scenes()).running
        if (running.includes('Story')) break
        const now = await game.probe('World')
        if (running.includes('World') && now && !now.walking && now.world.turn !== turn) break
        await game.frames(1)
      }
      if (!(await game.scenes()).running.includes('Story')) continue
      const story = await game.settled('Story', (s) => s.kind === 'tip')
      if (story.id === 'world_monsters') return
      expect(story.id).toBe('world_stopped')
      await game.skipStory()
    }
    throw new Error('the party did not come before the Goblin Raiders')
  }

  /** From the main menu: the ready-made party, begun with the tutorial ticked, up to the intro over the paused map. */
  async function beginWithTutorial(game: Awaited<ReturnType<typeof games.open>>) {
    const choice = await game.openPartyScreen()
    await game.click(choice.buttons.readyMade)
    const roster = await game.settled('Party', (p) => p.view === 'roster')
    expect(roster.tutorial).toBe(true)
    await game.begin(roster, { tutorial: true })
    await game.waitForScenes(['Story'], ['World'])
    return game.settled('Story')
  }

  it('plays the intro over the paused map as a new game begins, a beat a click, then the tutorial\'s first tips', async () => {
    const game = await games.open()
    const intro = await beginWithTutorial(game)
    expect(intro).toMatchObject({ kind: 'cutscene', id: 'intro', beat: 0 })
    expect(intro.beats).toBeGreaterThan(1)

    expect(intro.beats).toBe(5)
    for (let beat = 1; beat < intro.beats; beat++) {
      await game.click((await game.settled('Story', (s) => s.beat === beat - 1)).buttons.next)
      await game.settled('Story', (s) => s.beat === beat)
    }
    // The leader speaks the last beat, by name.
    expect((await game.settled('Story', (s) => s.beat === 4)).speaker).toBe('Aldric')
    await game.click((await game.settled('Story', (s) => s.beat === 4)).buttons.next)

    const tip = await game.settled('Story', (s) => s.kind === 'tip')
    expect(tip.id).toBe('world_travel')
    await game.press('Enter')
    const pointing = await game.settled('Story', (s) => s.id === 'world_party')
    expect(pointing.anchor).not.toBeNull()
    await game.click(pointing.buttons.next)
    await game.waitForScenes(['World'])

    // Shown once, and saved so: the map opening again from the slot brings nothing back.
    const menu = await game.reload()
    await game.click(menu.buttons.continue)
    await game.waitForScenes(['World'])
    await game.frames(4)
    expect(await game.scenes()).toEqual({ running: ['World'], paused: [] })
  })

  it('turns the tutorial off from a tip, and back on from the menu\'s options', async () => {
    const game = await games.open()
    await beginWithTutorial(game)
    await game.press('Escape')
    const tip = await game.settled('Story', (s) => s.kind === 'tip')
    await game.click(tip.buttons.tutorialOff)
    // The tip after it is dropped with it.
    await game.waitForScenes(['World'])

    await game.press('Escape')
    await game.waitForScenes(['Menu'], ['World'])
    await game.click((await game.settled('Menu')).buttons.options)
    const options = await game.settled('Menu', (m) => m.showingOptions)
    expect(options.tutorial).toBe(false)
    expect(options.buttons.tutorial.visible).toBe(true)
    await game.click(options.buttons.tutorial)
    await game.waitFor('Menu', (m) => m.tutorial === true)
    await game.press('Escape')
    await game.press('Escape')
    await game.waitForScenes(['World'])

    // On again, the tutorial goes on from where it was: the next tip waits for monsters.
    await walkToRaiders(game)
    const monsters = await game.settled('Story', (s) => s.kind === 'tip')
    expect(monsters.id).toBe('world_monsters')
    await game.skipStory()
    await game.waitForScenes(['World'])
  })

  it('tells the tutorial over a battle as the player\'s first turn begins, and the battle goes on after', async () => {
    const game = await games.open()
    await beginWithTutorial(game)
    await game.skipStory()
    await walkToRaiders(game)
    await game.skipStory()
    const near = await game.waitFor('World', (w) => !w.walking)
    await game.click(near.buttons.attack)
    await game.waitForScenes(['Story'], ['Battle'])
    expect(await game.settled('Story')).toMatchObject({ kind: 'tip', id: 'battle_start' })
    await game.skipStory()
    await game.waitForScenes(['Battle'])
    expect((await game.waitFor('Battle')).playerControl).toBe(true)
  })

  it('tells the end-turn tip in round 1, once a hero has spent their points and before End Turn is pressed', async () => {
    const game = await games.open()
    await beginWithTutorial(game)
    await game.skipStory()
    await walkToRaiders(game)
    await game.skipStory()
    const near = await game.waitFor('World', (w) => !w.walking)
    await game.click(near.buttons.attack)
    await game.waitForScenes(['Story'], ['Battle'])
    await game.skipStory()
    await game.waitForScenes(['Battle'])
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    expect(battle.state.round).toBe(1)
    const start = battle.state.units.find((u) => u.id === 'hero_1')!
    // A free hex as far as the hero's points reach: one walk spends them all, while the others still can act.
    const occupied = (q: number, r: number) => battle.state.units.some((u) => u.hp > 0 && u.position.q === offsetToHex(q, r).q && u.position.r === offsetToHex(q, r).r)
    const opening = battle.log.find((e) => e.type === 'battle_start')
    if (opening?.type !== 'battle_start') throw new Error('the log has no battle_start')
    const { cols, rows } = opening.board
    const far: Array<[number, number]> = []
    for (let q = 0; q < cols; q++) for (let r = 0; r < rows; r++) if (!occupied(q, r) && hexDistance(start.position, offsetToHex(q, r)) === start.ap) far.push([q, r])
    for (const [q, r] of far) {
      await game.click(battleHexOnScreen(battle, offsetToHex(q, r)))
      await game.frames(30)
      if ((await game.probe('Story'))?.kind === 'tip') break
    }
    const tip = await game.settled('Story', (s) => s.kind === 'tip')
    expect(tip.id).toBe('battle_end_turn')
    expect((await game.probe('Battle'))!.state.round).toBe(1)
    await game.skipStory()
    await game.waitForScenes(['Battle'])
  })

  // The one full journey, from Begin to the encampment: it runs longer than the default 60 s under load.
  it('first run: the intro, the first tips, a sighting, the lair, Scout, round 1 of the first battle and the encampment, each told at its moment', async () => {
    const game = await games.open({ seed: 1 })
    const seen: string[] = []

    // The intro: five beats, the last by the leader.
    const intro = await beginWithTutorial(game)
    expect(intro).toMatchObject({ kind: 'cutscene', id: 'intro', beat: 0, beats: 5 })
    for (let beat = 1; beat < intro.beats; beat++) {
      await game.click((await game.settled('Story', (s) => s.beat === beat - 1)).buttons.next)
      await game.settled('Story', (s) => s.beat === beat)
    }
    expect((await game.settled('Story', (s) => s.beat === 4)).speaker).toBe('Aldric')
    await game.click((await game.settled('Story', (s) => s.beat === 4)).buttons.next)

    // The map's tips, then the march toward the Goblin Raiders: a sighting stops it and tells its tip; the lair's tip comes on arrival.
    const travel = await game.settled('Story', (s) => s.kind === 'tip')
    seen.push(travel.id!)
    await game.press('Enter')
    seen.push((await game.settled('Story', (s) => s.id === 'world_party')).id!)
    await game.press('Enter')
    await game.waitForScenes(['World'])
    for (let tries = 0; tries < 6 && !seen.includes('world_monsters'); tries++) {
      const world = await game.waitFor('World', (w) => !w.walking)
      await game.click(worldHexOnScreen(world, RAIDERS.position))
      const turn = world.world.turn
      for (let frames = 0; frames < 600; frames++) {
        const running = (await game.scenes()).running
        if (running.includes('Story')) break
        const now = await game.probe('World')
        if (running.includes('World') && now && !now.walking && now.world.turn !== turn) break
        await game.frames(1)
      }
      if (!(await game.scenes()).running.includes('Story')) continue
      const tip = await game.settled('Story', (s) => s.kind === 'tip')
      seen.push(tip.id!)
      await game.skipStory()
    }
    expect(seen).toEqual(['world_travel', 'world_party', 'world_stopped', 'world_monsters'])
    await game.waitForScenes(['World'])

    // Scout: the message names the Kobold and its armour class, and the lair is marked scouted.
    const before = await game.waitFor('World', (w) => !w.walking)
    expect(before.scouted).toBe(false)
    await game.click(before.buttons.scout)
    const scouted = await game.waitFor('World', (w) => w.scouted)
    expect(scouted.message).toContain('Kobold')
    expect(scouted.message).toContain('armour class 20')

    // The battle: its first tips, then the end-turn tip once a hero is spent and before End Turn.
    await game.click(scouted.buttons.attack)
    await game.waitForScenes(['Story'], ['Battle'])
    expect(await game.settled('Story')).toMatchObject({ kind: 'tip', id: 'battle_start' })
    await game.press('Enter')
    expect(await game.settled('Story', (s) => s.kind === 'tip')).toMatchObject({ id: 'battle_spells' })
    await game.skipStory()
    await game.waitForScenes(['Battle'])
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    expect(battle.state.round).toBe(1)
    const start = battle.state.units.find((u) => u.id === 'hero_1')!
    const occupied = (q: number, r: number) => battle.state.units.some((u) => u.hp > 0 && u.position.q === offsetToHex(q, r).q && u.position.r === offsetToHex(q, r).r)
    const opening = battle.log.find((e) => e.type === 'battle_start')
    if (opening?.type !== 'battle_start') throw new Error('the log has no battle_start')
    const { cols, rows } = opening.board
    const far: Array<[number, number]> = []
    for (let q = 0; q < cols; q++) for (let r = 0; r < rows; r++) if (!occupied(q, r) && hexDistance(start.position, offsetToHex(q, r)) === start.ap) far.push([q, r])
    for (const [q, r] of far) {
      await game.click(battleHexOnScreen(battle, offsetToHex(q, r)))
      // A walk spends the hero's points and the tip follows; an unreachable hex changes nothing, so the wait is bounded.
      let spentNow = false
      for (let frames = 0; frames < 120 && !spentNow; frames++) {
        const now = await game.probe('Battle')
        spentNow = (await game.probe('Story'))?.kind === 'tip' || now!.state.units.find((u) => u.id === 'hero_1')!.ap < start.ap
        if (!spentNow) await game.frames(1)
      }
      if (spentNow) break
    }
    expect((await game.settled('Story', (s) => s.kind === 'tip')).id).toBe('battle_end_turn')
    expect((await game.probe('Battle'))!.state.round).toBe(1)
    await game.skipStory()
    await game.waitForScenes(['Battle'])

    // Fight it out (later rounds tell their own tips, skipped as they come), then home to the encampment.
    await game.fightBattle({ skipTips: true })
    const result = await game.waitFor('Battle', (b) => b.buttons.result.visible)
    expect(result.state.winner).toBe('player')
    await game.click(result.buttons.result)
    await game.waitForScenes(['Story'], ['World'])
    expect(await game.settled('Story')).toMatchObject({ kind: 'tip', id: 'world_victory' })
    await game.skipStory()
    await game.waitForScenes(['World'])
    const won = await game.waitFor('World', (w) => !w.walking)
    await game.click(won.buttons.home)
    let home = await game.waitFor('World', (w) => !w.walking)
    for (let days = 0; days < 20 && !home.buttons.enterEncampment.visible; days++) {
      await game.click(home.buttons.nextDay)
      await game.skipStory()
      await game.waitForScenes(['World'])
      home = await game.waitFor('World', (w) => !w.walking)
    }
    await game.click(home.buttons.enterEncampment)
    await game.waitForScenes(['Story'], ['World', 'Encampment'])
    expect(await game.settled('Story')).toMatchObject({ kind: 'tip', id: 'encampment' })
    await game.skipStory()
    await game.waitForScenes(['Encampment'], ['World'])
  }, 120_000)

  it('offers no tutorial switch in the options without a game under the menu', async () => {
    const game = await games.open()
    await game.click((await game.settled('Menu')).buttons.options)
    const options = await game.settled('Menu', (m) => m.showingOptions)
    expect(options.tutorial).toBeNull()
    expect(options.buttons.tutorial.visible).toBe(false)
  })

  describe('the voice', () => {
    const musicVolume = (game: Game) => game.page.evaluate(() => window.__yomi!.musicVolume())

    /** The music's volume once it has stopped moving (a duck's ramp done). */
    async function settledMusic(game: Game): Promise<number> {
      let last = -1
      for (let tries = 0; tries < 200; tries++) {
        const now = await musicVolume(game)
        if (now !== null && Math.abs(now - last) < 1e-4) return now
        last = now ?? -1
        await game.frames(3)
      }
      throw new Error('the music never settled')
    }

    const db = (ratio: number) => 20 * Math.log10(ratio)

    /** Click Next until the scene is at `beat`. */
    const nextTo = async (game: Game, beat: number, from = 0) => {
      for (let at = from; at < beat; at++) {
        await game.click((await game.waitFor('Story', (s) => s.beat === at)).buttons.next)
        await game.waitFor('Story', (s) => s.beat === at + 1)
      }
    }

    it('speaks each narrator beat of the intro, which Next cuts, and leaves the leader\'s beat silent', async () => {
      const game = await games.open()
      const intro = await beginWithTutorial(game)
      expect(intro.voice.line).toBe('intro.1')
      await game.waitFor('Story', (s) => s.voice.playing)
      await nextTo(game, 1)
      expect((await game.waitFor('Story', (s) => s.beat === 1)).voice.line).toBe('intro.2')
      await game.waitFor('Story', (s) => s.voice.playing)
      await nextTo(game, 4, 1)
      const last = await game.waitFor('Story', (s) => s.beat === 4)
      expect(last.voice.line).toBeNull()
      expect(last.voice.playing).toBe(false)
      await game.frames(20)
      expect((await game.waitFor('Story')).voice.playing).toBe(false)
      const log = await game.page.evaluate(() => window.__yomi!.audioLog())
      expect(log.filter((entry) => entry.bus === 'voice').map((entry) => entry.cue)).toEqual(['voice_intro.1', 'voice_intro.2', 'voice_intro.3', 'voice_intro.4'])
    })

    it('stops the line on Esc and skips as before', async () => {
      const game = await games.open()
      await beginWithTutorial(game)
      await game.waitFor('Story', (s) => s.voice.playing)
      await game.press('Escape')
      const tip = await game.settled('Story', (s) => s.kind === 'tip')
      expect(tip.voice).toEqual({ line: null, playing: false })
    })

    it('shows and advances a cutscene whose voice files fail to load, silently', async () => {
      const game = await games.open()
      await game.page.route('**/assets/voice/**', (route) => route.fulfill({ status: 404 }))
      const intro = await beginWithTutorial(game)
      expect(intro.voice.line).toBe('intro.1')
      await game.frames(30)
      expect((await game.waitFor('Story')).voice.playing).toBe(false)
      await nextTo(game, 4)
      expect(await game.settled('Story', (s) => s.beat === 4)).toMatchObject({ speaker: 'Aldric' })
      // The failed loads are the point of the test, not a problem with the game.
      game.problems.splice(0, game.problems.length, ...game.problems.filter((p) => !p.includes('/assets/voice/') && !p.includes('status of 404')))
    })

    it('AC10: ducks the music 10 dB under a line and brings it back when the line is cut', async () => {
      const game = await games.open()
      await beginWithTutorial(game)
      await game.waitFor('Story', (s) => s.voice.playing)
      const ducked = await settledMusic(game)
      await nextTo(game, 4)
      const restored = await settledMusic(game)
      expect(Math.abs(db(ducked / restored) - -10)).toBeLessThan(1)
    })

    it('AC10: with the Voice slider at 0 the line does not play and the music is not ducked', async () => {
      const game = await games.open()
      await game.page.evaluate(() => localStorage.setItem('yomi.audio', JSON.stringify({ voice: 0 })))
      await game.reload()
      const intro = await beginWithTutorial(game)
      expect(intro.voice.line).toBe('intro.1')
      const before = await settledMusic(game)
      await game.frames(30)
      expect((await game.waitFor('Story')).voice.playing).toBe(false)
      expect(await settledMusic(game)).toBeCloseTo(before, 4)
      expect((await game.page.evaluate(() => window.__yomi!.audioLog())).filter((entry) => entry.bus === 'voice')).toEqual([])
    })
  })
})
