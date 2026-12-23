import { describe, expect, it } from 'vitest'
import type { CreationStep } from '../src/testHook.ts'
import { WORLD_SIZE, earlyHex } from '../src/game/worldMap.ts'
import { hexDistance, hexNeighbors, hexToOffset, offsetToHex, type Hex } from '../src/grid/hex.ts'
import { RAIDERS, battleHexOnScreen, worldHexOnScreen, useGames, type Game } from './driver.ts'

/**
 * Not a test: plays the game to the screens the manual shows and saves a
 * screenshot of each in docs/manual/images/. Run with `npm run manual:screenshots`
 * after a change to how a screen looks, and check the manual still reads true.
 */

const DIR = 'docs/manual/images'

async function shot(game: Game, name: string): Promise<void> {
  await game.frames(4)
  await game.page.screenshot({ path: `${DIR}/${name}.png` })
}

describe('the manual’s screenshots', () => {
  const games = useGames()

  it('menu, party screen and character creation', async () => {
    const game = await games.open()
    await game.waitFor('Menu')
    await shot(game, 'menu')

    const choice = await game.openPartyScreen()
    await game.hover(choice.readyMade[2])
    await game.waitFor('Party', (p) => p.info.length > 0)
    await shot(game, 'party-choice')

    await game.click(choice.buttons.readyMade)
    const roster = await game.settled('Party', (p) => p.view === 'roster')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'party-roster')

    await game.click(roster.rows[0].remove)
    const gap = await game.settled('Party', (p) => p.view === 'roster' && p.rows[0].name !== 'Aldric')
    const empty = gap.rows.find((row) => row.preroll.visible)!
    await game.click(empty.preroll)
    await game.settled('Party', (p) => p.view === 'prerolls')
    await shot(game, 'party-prerolls')
    await game.press('Escape')

    // Creation, through editing the mage, whose every step is filled.
    const back = await game.settled('Party', (p) => p.view === 'roster')
    const mage = back.rows.find((row) => row.name === 'Delwyn')!
    await game.click(mage.edit)
    await game.waitForScenes(['Creation'])
    let creation = await game.settled('Creation')
    for (const step of ['attributes', 'skills', 'perks', 'name'] as CreationStep[]) {
      await game.click(creation.steps[step])
      creation = await game.settled('Creation', (c) => c.step === step)
      await shot(game, `creation-${step}`)
      if (step === 'perks') {
        await game.click(creation.trees.mage)
        creation = await game.settled('Creation', (c) => c.tree === 'mage')
        await shot(game, 'creation-spells')
      }
    }
  })

  it('the world map, the character panel and a battle', async () => {
    const game = await games.open()
    const world = await game.newGame()
    await game.hover(worldHexOnScreen(world, RAIDERS.position))
    await shot(game, 'world-start')

    // A walk cut short keeps its order: the line says where the party is going.
    await game.click(worldHexOnScreen(world, earlyHex(19, 19)))
    const cut = await game.waitFor('World', (w) => !w.walking && w.world.turn > world.world.turn)
    // The seed cuts this walk short; if a change of rules lets it arrive, pick another hex, or the image goes stale.
    expect(cut.parties[0].order).toMatch(/^Travelling/)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-travelling')

    await game.press('c')
    await game.waitForScenes(['Inventory'], ['World'])
    await game.settled('Inventory')
    await shot(game, 'panel-character')
    for (const [key, tab, name] of [
      ['s', 'skills', 'panel-skills'],
      ['p', 'trees', 'panel-perk-tree'],
      ['i', 'inventory', 'panel-inventory'],
    ] as const) {
      await game.press(key)
      const shown = await game.settled('Inventory', (p) => p.tab === tab)
      if (tab === 'trees') await game.click(shown.perks.find((node) => node.perk === 'armor_breaker')!)
      await shot(game, name)
    }
    const panel = (await game.probe('Inventory'))!
    await game.click(panel.party[2])
    await game.settled('Inventory', (p) => p.party[2].active)
    await game.press('b')
    await game.settled('Inventory', (p) => p.tab === 'abilities')
    await shot(game, 'panel-spells-mage')
    // The mage, of strength 3, hovering the Iron Greatsword it carries, which asks 6.
    await game.press('i')
    const pack = await game.settled('Inventory', (p) => p.tab === 'inventory')
    await game.hover(pack.backpack.find((slot) => slot.item === 'iron_greatsword')!)
    await shot(game, 'panel-strength')
    await game.press('Escape')
    await game.waitForScenes(['World'])

    const near = await game.travelTo(RAIDERS.position)
    await game.waitFor('World', (w) => w.forecast !== null)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-confront')
    await game.hover(near.buttons.autoResolve)
    await game.waitFor('World', (w) => w.forecastTip !== null)
    await shot(game, 'world-estimate')
    await game.hover({ x: 0, y: 0 })
    // Scouted: the lair's hover lists who holds it, and the message says what to prepare for.
    await game.click(near.buttons.scout)
    const scouted = await game.waitFor('World', (w) => w.scouted)
    await game.hover(worldHexOnScreen(scouted, RAIDERS.position))
    await game.waitFor('World', (w) => w.info.startsWith('Goblin Raiders'))
    await shot(game, 'world-scouted')
    await game.hover({ x: 0, y: 0 })

    await game.click(near.buttons.attack)
    await game.waitForScenes(['Battle'])
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    await game.waitFor('Battle', (b) => b.forecast !== null)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'battle-start')

    const hero = battle.state.units.find((u) => u.id === 'hero_1')!
    const foes = battle.state.units.filter((u) => u.side === 'enemy')
    const nearest = foes.reduce((a, b) => (hexDistance(hero.position, b.position) < hexDistance(hero.position, a.position) ? b : a))
    // The mage, four hexes toward the nearest foe: the path, and the "From here:" line of what would reach whom.
    await game.click(battle.party[2])
    await game.waitFor('Battle', (b) => b.selected === 'hero_3')
    const caster = battle.state.units.find((u) => u.id === 'hero_3')!
    const casterFoe = foes.reduce((a, b) => (hexDistance(caster.position, b.position) < hexDistance(caster.position, a.position) ? b : a))
    let step = caster.position
    for (let i = 0; i < 4; i++) {
      step = hexNeighbors(step).reduce((a, b) => (hexDistance(b, casterFoe.position) < hexDistance(a, casterFoe.position) ? b : a))
    }
    await game.hover(battleHexOnScreen(battle, step))
    await game.waitFor('Battle', (b) => b.reachHint !== null)
    await shot(game, 'battle-move')
    // The archer, who can walk into range of a foe and still shoot it this turn: the path and the crossed swords.
    await game.click(battle.party[1])
    await game.waitFor('Battle', (b) => b.selected === 'hero_2')
    const archer = battle.state.units.find((u) => u.id === 'hero_2')!
    const walkable = (foe: (typeof foes)[number]) => {
      const beyond = hexDistance(archer.position, foe.position) - archer.attackRange
      return beyond > 0 && beyond <= archer.ap - archer.attackApCost
    }
    await game.hover(battleHexOnScreen(battle, (foes.find(walkable) ?? nearest).position))
    await game.waitFor('Battle', (b) => b.forecast !== null)
    await shot(game, 'battle-attack')

    // The mage steps two hexes forward, to bring a foe within Magic Arrow's reach.
    await game.click(battle.party[2])
    await game.waitFor('Battle', (b) => b.selected === 'hero_3')
    const mage = battle.state.units.find((u) => u.id === 'hero_3')!
    await game.click(battleHexOnScreen(battle, { q: mage.position.q + 2, r: mage.position.r }))
    const stepped = await game.waitFor('Battle', (b) => b.playerControl && b.state.units.find((u) => u.id === 'hero_3')!.ap === 6)
    await game.press('m')
    const menu = await game.waitFor('Battle', (b) => b.skillMenu !== null)
    await game.waitFor('Battle', (b) => b.forecast !== null)
    await shot(game, 'battle-spell-menu')
    await game.click(menu.skillMenu!.find((row) => row.id === 'magic_arrow')!)
    await game.waitFor('Battle', (b) => b.aiming?.id === 'magic_arrow')
    const target = stepped.state.units.filter((u) => u.side === 'enemy').find((u) => hexDistance(stepped.state.units.find((m) => m.id === 'hero_3')!.position, u.position) <= 5)!
    await game.hover(battleHexOnScreen(battle, target.position))
    await game.waitFor('Battle', (b) => b.forecast !== null)
    await shot(game, 'battle-targeting')
    await game.press('Escape')
    await game.waitFor('Battle', (b) => b.aiming === null)

    const over = await game.fightBattle()
    await game.waitFor('Battle', (b) => b.buttons.result.visible)
    await shot(game, 'battle-victory')
    await game.click(over.buttons.result)
    await game.waitForScenes(['World'])
    await game.settled('World')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-after-victory')
    await game.press('c')
    await game.waitForScenes(['Inventory'], ['World'])
    const grown = await game.settled('Inventory')
    if (grown.tab !== 'skills') await game.press('s')
    await game.settled('Inventory', (p) => p.tab === 'skills')
    await shot(game, 'panel-level-up')
  })

  it('a battle with bandits', async () => {
    // Started from the debug console, at threat 5, where the Captain and the Archer take the field.
    const game = await games.open()
    await game.newGame()
    await game.press('Shift+Backquote')
    for (const line of ['xp 2000 all', 'fight bandit_camp 5']) {
      await game.page.locator('#yomi-debug input').fill(line)
      await game.press('Enter')
    }
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    await game.waitFor('Battle', (b) => b.playerControl && b.forecast !== null)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'battle-bandits')
  })

  it('a battle at the Salamander Pool', async () => {
    // Started from the debug console; hovering the Salamander shows its abilities and ward.
    const game = await games.open()
    await game.newGame()
    await game.press('Shift+Backquote')
    for (const line of ['xp 2000 all', 'fight salamander_pool 5']) {
      await game.page.locator('#yomi-debug input').fill(line)
      await game.press('Enter')
    }
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const battle = await game.waitFor('Battle', (b) => b.playerControl && b.forecast !== null)
    const salamander = battle.state.units.find((u) => u.id === 'salamander')!
    await game.hover(battleHexOnScreen(battle, salamander.position))
    await game.waitFor('Battle', (b) => b.foeInfo.length > 0)
    await shot(game, 'battle-salamander')
  })

  it('a Young Dragon of the far rings, its Fire Breath shown on hover', async () => {
    const game = await games.open()
    await game.newGame()
    await game.press('Shift+Backquote')
    for (const line of ['level 15 all auto', 'fight young_dragon 15']) {
      await game.page.locator('#yomi-debug input').fill(line)
      await game.press('Enter')
    }
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const battle = await game.waitFor('Battle', (b) => b.playerControl && b.forecast !== null)
    const dragon = battle.state.units.find((u) => u.side === 'enemy' && u.abilities?.includes('dragon_breath'))!
    await game.hover(battleHexOnScreen(battle, dragon.position))
    await game.waitFor('Battle', (b) => b.foeInfo.length > 0)
    await shot(game, 'battle-dragon')
  })

  it('the trading post and the workshop', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.stock = { gold: 600, iron: 50, timber: 20, stone: 40, copper: 40, silver: 30 }
      // A Masterwork Steel Longsword with a Storm rune in one of its two sockets, and runes in the pouch, for the Runes tab.
      saved.game.parties[0].baggage.push('steel_longsword@3#storm1')
      saved.game.runes = { ember1: 2, life1: 1 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    const menu = await game.reload()
    await game.click(menu.buttons.continue)
    await game.waitForScenes(['World'])
    await game.click((await game.settled('World')).buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    let camp = await game.settled('Encampment')
    const facility = (c: typeof camp, id: string) => c.facilities.find((f) => f.id === id)!
    for (const [id, level] of [['trading_post', 2], ['trading_post', 3], ['trading_post', 4], ['workshop', 1], ['workshop', 2]] as const) {
      await game.click(facility(camp, id))
      const shown = await game.settled('Encampment', (c) => c.selected === id)
      await game.click(shown.buttons.improve)
      camp = await game.settled('Encampment', (c) => facility(c, id).level === level)
    }
    await game.click(facility(camp, 'trading_post'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    // The Buy tab opens on weapons; the war hammer's family button narrows it, steel included at level 4.
    const post = await game.settled('TradingPost', (p) => p.filter.slot === 'mainHand')
    await game.click(post.familyButtons.find((b) => b.family === 'war_hammer')!)
    const hammers = await game.settled('TradingPost', (p) => p.filter.family === 'war_hammer')
    await game.click(hammers.rows.find((row) => row.id === 'steel_war_hammer')!)
    await game.settled('TradingPost', (p) => p.selected === 'steel_war_hammer')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post')
    await game.press('Escape')
    const unselected = await game.settled('TradingPost', (p) => p.selected === null)
    await game.click(unselected.runesButton)
    await game.settled('TradingPost', (p) => p.filter.slot === 'runes' && p.rows.length > 0)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-runes')
    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    camp = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(facility(camp, 'workshop'))
    camp = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(camp.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    await game.click(bench.items.find((item) => item.id === 'worn:0:mainHand')!)
    const sword = await game.settled('Crafting', (c) => c.selected === 'worn:0:mainHand')
    await game.click(sword.options.find((o) => o.id === 'light2')!)
    await game.settled('Crafting', (c) => c.chosen === 'light2')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'crafting')
    const modify = await game.settled('Crafting')
    await game.click(modify.buttons.runesTab)
    const runes = await game.settled('Crafting', (c) => c.tab === 'runes')
    const longsword = runes.items.find((item) => item.itemId === 'steel_longsword@3#storm1')!
    await game.click(longsword)
    const chosen = await game.settled('Crafting', (c) => c.selected === longsword.id)
    await game.click(chosen.pouch.find((p) => p.key === 'ember1')!.embed)
    await game.settled('Crafting', (c) => c.chosen === 'embed:ember1')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'crafting-runes')
  })

  it('the encampment, the guild hall and the blight', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.stock = { gold: 100, iron: 50 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    const menu = await game.reload()
    await game.click(menu.buttons.continue)
    await game.waitForScenes(['World'])
    const home = await game.settled('World')
    await game.click(home.buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    const camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'shrine')!)
    const plot = await game.settled('Encampment', (c) => c.selected === 'shrine')
    await game.click(plot.buttons.improve)
    const built = await game.settled('Encampment', (c) => c.facilities.some((f) => f.id === 'shrine' && f.level === 1))
    await game.click(built.facilities.find((f) => f.id === 'guild_hall')!)
    const shown = await game.settled('Encampment', (c) => c.selected === 'guild_hall')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'encampment')
    await game.click(shown.buttons.improve)
    const raised = await game.settled('Encampment', (c) => c.facilities.some((f) => f.id === 'guild_hall' && f.level === 2))
    await game.click(raised.buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])
    const hall = await game.settled('GuildHall')
    await shot(game, 'guild-hall')
    await game.click(hall.buttons.recruit)
    await game.settled('GuildHall', (h) => h.view === 'recruit')
    await shot(game, 'guild-hall-recruit')
    await game.press('Escape')
    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    await game.settled('Encampment')
    await game.press('Escape')
    await game.press('Escape')
    await game.waitForScenes(['World'])

    // Days pass in camp while the blight spreads from the nests.
    for (let day = 0; day < 60; day++) {
      const world = await game.settled('World', (w) => !w.walking && w.outcome === '')
      if (!world.buttons.camp.visible) break
      await game.click(world.buttons.camp)
      await game.waitFor('World', (w) => w.world.turn > world.world.turn)
    }

    // Then a walk to the edge of the nearest corrupted land, to see it.
    const camped = await game.settled('World')
    const { blight } = camped.world
    const party = camped.partyAt
    const hexAt = (i: number) => offsetToHex(i % WORLD_SIZE.cols, Math.floor(i / WORLD_SIZE.cols))
    const byDistance = (from: Hex) => (a: number, b: number) => hexDistance(from, hexAt(a)) - hexDistance(from, hexAt(b))
    const corrupted = blight.map((_, i) => i).filter((i) => blight[i] === 3).sort(byDistance(party))[0]
    const clean = blight
      .map((_, i) => i)
      .filter((i) => blight[i] === 0 && hexDistance(hexAt(i), hexAt(corrupted)) === 4)
      .sort(byDistance(party))[0]
    try {
      await game.travelTo(hexAt(clean))
    } catch {
      // Stopped short by monsters on the road: the view is as good from there.
    }
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-blight')
  })

  it('an improved site: a Mine at Iron Vein, with the Improve button offering the fort', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.stock = { gold: 120, iron: 30, stone: 20 }
      saved.game.world.lodge = 2
      saved.game.world.improvements = { iron_vein: 2 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    const menu = await game.reload()
    await game.click(menu.buttons.continue)
    await game.waitForScenes(['World'])
    const home = await game.settled('World')
    const vein = home.world.locations.find((l) => l.id === 'iron_vein')!
    const there = await game.travelTo(vein.position)
    expect(there.improveLabel).toMatch(/^Build a Fort/)
    await game.hover(worldHexOnScreen(there, vein.position))
    await game.waitFor('World', (w) => w.info.includes('Mine: 5 iron'))
    await shot(game, 'world-improve')
  })

  it('field rumours at Millbrook', async () => {
    const game = await games.open()
    await game.newGame()
    await game.travelTo(earlyHex(12, 23))
    await game.travelTo(earlyHex(15, 27))
    const there = await game.travelTo(earlyHex(18, 30))
    await game.click(there.buttons.fieldRumours)
    await shot(game, 'field-rumours')
  })

  it('trade: the Routes tab, and Millbrook’s road on the world map by its security', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.contacted = ['millbrook', 'saltmere']
      saved.game.world.tradingPost = 5
      saved.game.world.stock = { gold: 100, timber: 30 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    await game.click((await game.settled('World')).buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    const camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'trading_post')!)
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    await game.click((await game.settled('TradingPost')).buttons.routesTab)
    const tab = await game.settled('TradingPost', (p) => p.tab === 'routes' && p.routes.length === 2)
    // Millbrook's route opened; Saltmere's offer shown with its road on the minimap.
    await game.click(tab.routes[0].open!)
    const opened = await game.settled('TradingPost', (p) => p.routes[0]?.status === 'open')
    await game.click({ x: opened.routes[1].open!.x - 200, y: opened.routes[1].open!.y })
    await game.settled('TradingPost', (p) => p.routes[1]?.selected === true)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-routes')
    await game.click(opened.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    await game.settled('World', (w) => w.world.routes.length === 1)

    // Taint the road's middle (amber), blight a stretch further out (red, beyond the party's guard at home),
    // and lay darker blight beside it, seen, so the road shows over the tints.
    const road = await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      return saved.game.world.routes[0].road as { q: number; r: number }[]
    })
    const key = (h: Hex) => `${h.q},${h.r}`
    const onRoad = new Set(road.map(key))
    const levels = new Map<string, { hex: Hex; level: number }>()
    const set = (h: Hex, level: number) => levels.set(key(h), { hex: h, level })
    for (let i = 8; i < road.length - 1; i++) {
      for (const n of hexNeighbors(road[i])) if (!onRoad.has(key(n))) set(n, i % 3 === 0 ? 3 : 2)
    }
    for (const i of [5, 6, 7]) set(road[i], 1)
    for (const i of [9, 10]) set(road[i], 2)
    const cols = WORLD_SIZE.cols
    const indexOf = (h: Hex) => {
      const { col, row } = hexToOffset(h)
      return row * cols + col
    }
    const marks = [...levels.values()].map(({ hex, level }) => ({ index: indexOf(hex), level }))
    // The land within two hexes of the road seen as it is, so the road runs through explored country to Millbrook.
    const near = new Set<number>()
    for (const h of road) for (const n of [h, ...hexNeighbors(h)]) for (const m of [n, ...hexNeighbors(n)]) near.add(indexOf(m))
    await game.page.evaluate(({ planted, explored }) => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      const { world } = saved.game
      for (const index of explored) if (index >= 0 && index < world.blight.length) world.seen[index] = world.blight[index]
      for (const { index, level } of planted) {
        world.blight[index] = level
        world.shift[index] = 0
        world.seen[index] = level
      }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    }, { planted: marks, explored: [...near] })
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    const map = await game.settled('World', (w) => w.roads.length === 1)
    expect(map.roads[0].shades).toContain('tainted')
    expect(map.roads[0].shades).toContain('secure')
    // Pan the view so the road's far half, below the home, is in the middle of it.
    await game.drag(worldHexOnScreen(map, road[6]), { x: 600, y: 250 })
    await game.settled('World', (w) => w.walking === false)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-road')

    await game.page.evaluate((index) => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      const { world } = saved.game
      world.blight[index] = world.seen[index] = 3
      world.routes[0].raided = true
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    }, indexOf(road[9]))
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    await game.click((await game.settled('World', w => w.locateRaid.visible)).locateRaid)
    await game.settled('World', w => w.message.includes('Abandoned in'))
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-raid')
  })

  it('the outer rings: a far partner and its nest, and the Routes tab’s second page', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.contacted = ['millbrook', 'saltmere', 'stonehollow', 'elder_glade', 'emberwatch']
      saved.game.world.tradingPost = 5
      saved.game.world.stock = { gold: 300, timber: 40 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    // Out among the far rings: the console reveals the map and stands the party beside Stonehollow.
    await game.press('Shift+Backquote')
    for (const line of ['reveal', 'goto 56 13']) {
      await game.page.locator('#yomi-debug input').fill(line)
      await game.press('Enter')
    }
    await game.press('Escape')
    await game.settled('World', (w) => w.world.seen.every((level) => level !== -1))
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-outer-rings')

    await game.press('Shift+Backquote')
    await game.page.locator('#yomi-debug input').fill('goto encampment')
    await game.press('Enter')
    await game.press('Escape')
    await game.click((await game.settled('World')).buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    const camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'trading_post')!)
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    await game.click((await game.settled('TradingPost')).buttons.routesTab)
    const first = await game.settled('TradingPost', (p) => p.tab === 'routes' && p.routes.length === 4)
    await game.click(first.buttons.next)
    await game.settled('TradingPost', (p) => p.tab === 'routes' && p.routes.length === 1)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-routes-page2')
  })

  it('forging at a level 4 workshop and the Market Hall’s Goods', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.contacted = ['millbrook', 'stonehollow']
      saved.game.world.tradingPost = 5
      saved.game.world.workshop = 4
      saved.game.world.stock = { gold: 300, mithril: 20 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    await game.click((await game.settled('World')).buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    let camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'workshop')!)
    camp = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(camp.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    await game.click(bench.buttons.forgeTab)
    let forge = await game.settled('Crafting', (c) => c.tab === 'forge')
    // The Mithril Longsword is on the weapons' first page; the loop pages on only if the list ever grows.
    for (let page = 0; page < 5 && !forge.forgeRows.find((r) => r.id === 'longsword:mithril')?.visible; page++) {
      await game.click(forge.buttons.next)
      forge = await game.settled('Crafting', (c) => c.tab === 'forge')
    }
    await game.click(forge.forgeRows.find((r) => r.id === 'longsword:mithril')!)
    await game.settled('Crafting', (c) => c.chosen === 'longsword:mithril')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'crafting-forge')

    await game.click((await game.settled('Crafting')).buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'trading_post')!)
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    await game.click(post.goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods' && p.rows.length > 0)
    const mithril = goods.rows.find((row) => row.id === 'good:stonehollow:mithril')!
    await game.click(mithril)
    await game.settled('TradingPost', (p) => p.selected === mithril.id)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-goods')
  })

  it('a level 1 trading post: the Goods list and the rune exchange', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      // A new game's post is level 1. Four stone is short of the post's next level (15), so Buy what is short shows; two Mind runes to exchange.
      saved.game.world.stock = { gold: 200, stone: 4 }
      saved.game.runes = { mind2: 2, dawn2: 1 }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    await game.click((await game.settled('World')).buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    const camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'trading_post')!)
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    await game.click((await game.settled('TradingPost')).goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods' && p.rows.length > 0)
    await game.click(goods.rows.find((row) => row.id === 'post:stone')!)
    await game.settled('TradingPost', (p) => p.selected === 'post:stone')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-goods-level-1')

    // The Sell tab: one worn item and one carried item queued, the queue with its total and Sell all showing.
    await game.click((await game.settled('TradingPost')).buttons.sellTab)
    let selling = await game.settled('TradingPost', (p) => p.tab === 'sell')
    await game.click(selling.rows.find((r) => r.visible && r.kind === 'item' && r.worn !== null)!)
    selling = await game.settled('TradingPost', (p) => p.queue.length === 1)
    await game.click(selling.rows.find((r) => r.visible && r.kind === 'item' && r.worn === null)!)
    selling = await game.settled('TradingPost', (p) => p.queue.length === 2)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-sell')
    while (selling.queue.length > 0) {
      const left = selling.queue.length
      await game.click(selling.queue[0])
      selling = await game.settled('TradingPost', (p) => p.queue.length === left - 1)
    }

    // The Runes filter: the two Mind runes' Exchange, the pair and the kind picked, the confirm line showing.
    await game.click(selling.sellFilters.find((b) => b.filter === 'runes')!)
    selling = await game.settled('TradingPost', (p) => p.sellFilter === 'runes')
    await game.click(selling.rows.find((r) => r.id === 'rune:mind2')!)
    await game.click((await game.settled('TradingPost', (p) => p.selected === 'rune:mind2')).buttons.exchange)
    const exchanging = await game.settled('TradingPost', (p) => p.exchange !== null)
    await game.click(exchanging.exchange!.partners.find((p) => p.key === 'mind2')!)
    const paired = await game.settled('TradingPost', (p) => p.exchange!.partners.some((q) => q.marked))
    await game.click(paired.exchange!.kinds.find((k) => k.kind === 'ember')!)
    await game.settled('TradingPost', (p) => p.exchange!.line !== null)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'trading-post-exchange')
  })

  it('a company of two parties: the guild hall’s columns, the exchange and the party bar', async () => {
    const game = await games.open()
    await game.newGame()
    await game.page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      saved.game.world.stock = { gold: 300, iron: 50 }
      saved.game.world.guildHall = 4
      saved.game.parties[0].baggage = ['iron_sword', 'oak_shield']
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    })
    const menu = await game.reload()
    await game.click(menu.buttons.continue)
    await game.waitForScenes(['World'])
    const home = await game.settled('World')
    await game.click(home.buttons.enterEncampment)
    await game.waitForScenes(['Encampment'], ['World'])
    const camp = await game.settled('Encampment')
    await game.click(camp.facilities.find((f) => f.id === 'guild_hall')!)
    await game.click((await game.settled('Encampment', (c) => c.selected === 'guild_hall')).buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])

    // A recruit forms the Second Company, and a veteran waits in the reserves.
    const hall = await game.settled('GuildHall')
    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    await game.click(offer.prerolls[0])
    const hired = await game.settled('GuildHall', (h) => h.view === 'roster' && h.reserves.length === 1)
    await game.click(hired.reserves[0])
    const picked = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(picked.buttons.form)
    const formed = await game.settled('GuildHall', (h) => h.columns.length === 3)
    await game.click(formed.columns[0].faces[2])
    const veteran = await game.settled('GuildHall', (h) => h.selected?.party === 'party_1')
    await game.click(veteran.columns[2].header)
    await game.settled('GuildHall', (h) => h.columns[2].faces.length === 1)
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'guild-hall-parties')
    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    const left = await game.settled('Encampment')
    await game.click(left.buttons.leave)
    await game.waitForScenes(['World'])

    // The two parties stand together at the encampment: the footer offers Exchange.
    const together = await game.settled('World', (w) => w.figures.length === 2)
    await game.click(together.buttons.exchange)
    await game.waitForScenes(['Exchange'], ['World'])
    await game.settled('Exchange')
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'exchange')
    await game.press('Escape')
    await game.waitForScenes(['World'])

    // The Second Company walks out, and the bar lists both.
    const back = await game.settled('World')
    await game.click(back.parties.find((p) => p.id === 'party_2')!)
    await game.settled('World', (w) => w.selectedParty === 'party_2')
    try {
      await game.travelTo(earlyHex(8, 17))
    } catch {
      // Stopped short by a sighting: the view is as good from there.
    }
    await game.hover({ x: 0, y: 0 })
    await shot(game, 'world-parties')
  })
})
