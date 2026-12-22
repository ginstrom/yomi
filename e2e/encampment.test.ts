import { describe, expect, it } from 'vitest'
import type { EncampmentProbe, GuildHallProbe } from '../src/testHook.ts'
import { PARTNERS } from '../src/game/worldMap.ts'
import { hexNeighbors, hexToOffset } from '../src/grid/hex.ts'
import { roadTo } from '../src/game/trade.ts'
import { boardIndex } from '../src/game/blight.ts'
import { UNEXPLORED } from '../src/game/vision.ts'
import { HEADER_BOTTOM, PARTY_PANEL_W } from '../src/scenes/partyPanel.ts'
import { buyPrice } from '../src/game/tradingPost.ts'
import { IRON_GREATSWORD } from '../src/inventory/inventory.ts'
import { useGames, type Game } from './driver.ts'

/** A new game with gold and iron (or `stock`) planted in its stock, reloaded and continued at the encampment. */
async function richAtHome(game: Game, stock: Record<string, number> = { gold: 100, iron: 50 }, postLevel?: number, plant: Record<string, unknown> = {}) {
  await game.newGame()
  await game.page.evaluate(([stock, level, plant]) => {
    const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
    saved.game.world.stock = stock
    if (level) saved.game.world.tradingPost = level
    // `plant` sets values in the saved game by dotted path: 'world.workshop', 'parties.0.members.1.equipment.mainHand'.
    for (const [path, value] of Object.entries(plant)) {
      const keys = path.split('.')
      const last = keys.pop()!
      keys.reduce((node, key) => node[key], saved.game)[last] = value
    }
    localStorage.setItem('yomi.save.1', JSON.stringify(saved))
  }, [stock, postLevel, plant] as const)
  const menu = await game.reload()
  await game.click(menu.buttons.continue)
  await game.waitForScenes(['World'])
  return game.settled('World')
}

/** From the map at home into the encampment. */
async function enter(game: Game): Promise<EncampmentProbe> {
  const home = await game.settled('World')
  expect(home.buttons.enterEncampment.visible).toBe(true)
  await game.click(home.buttons.enterEncampment)
  await game.waitForScenes(['Encampment'], ['World'])
  return game.settled('Encampment')
}

const facility = (camp: EncampmentProbe, id: string) => camp.facilities.find((f) => f.id === id)!
const names = (heroes: GuildHallProbe['party']) => heroes.map((hero) => hero.name)

describe('the encampment', () => {
  const games = useGames()

  it('opens Party, reorders, dismisses and adds a reserve, then remembers the order and the introduction', async () => {
    const game = await games.open()
    const home = await richAtHome(game)
    await game.click(home.party[0])
    await game.click((await game.settled('Inventory')).escape)
    await game.click((await enter(game)).buttons.party)
    const hall = await game.settled('GuildHall')
    const heard = () => game.page.evaluate(() => window.__yomi!.audioLog().some(e => e.cue === 'voice_building.guild_hall'))
    expect(await heard()).toBe(true)
    const [a, b, c] = names(hall.party)
    await game.drag(hall.party[0], hall.party[2])
    const moved = await game.settled('GuildHall')
    expect(names(moved.party)).toEqual([b, c, a])
    await game.click(moved.party[2])
    await game.click((await game.settled('GuildHall')).buttons.dismiss)
    const fewer = await game.settled('GuildHall')
    expect(names(fewer.reserves)).toEqual([a])
    await game.click(fewer.buttons.add)
    await game.click((await game.settled('GuildHall', h => h.adding)).reserves[0])
    await game.click((await game.settled('GuildHall', h => h.party.length === 3)).buttons.close)
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.settled('World')
    await game.click((await game.reload()).buttons.continue)
    await game.click((await enter(game)).buttons.party)
    expect(names((await game.settled('GuildHall')).party)).toEqual([b, c, a])
    expect(await heard()).toBe(false)
  })

  it('adds reserves by drag and double-click and refuses a full party', async () => {
    const game = await games.open()
    await richAtHome(game, undefined, undefined, { 'world.guildHall': 2 })
    await game.click((await enter(game)).buttons.party)
    for (let i = 0; i < 2; i++) {
      await game.click((await game.settled('GuildHall')).buttons.recruit)
      await game.click((await game.settled('GuildHall', h => h.view === 'recruit')).prerolls[0])
    }
    const hall = await game.settled('GuildHall')
    await game.drag(hall.reserves[0], hall.party[1])
    const full = await game.settled('GuildHall')
    expect(full.party).toHaveLength(4)
    const reserve = full.reserves[0]
    await game.page.mouse.dblclick(reserve.x, reserve.y)
    const refused = await game.settled('GuildHall', h => h.message.includes('full'))
    expect(names(refused.reserves)).toEqual([reserve.name])
    await game.click(refused.party[0])
    await game.click((await game.settled('GuildHall')).buttons.dismiss)
    await game.settled('GuildHall', h => h.party.length === 3)
    await game.page.mouse.dblclick(reserve.x, reserve.y)
    expect(names((await game.settled('GuildHall', h => h.party.length === 4)).party).at(-1)).toBe(reserve.name)
  })

  it('scrolls one row and sorts prices across the whole stock', async () => {
    const game = await games.open()
    await richAtHome(game, undefined, 4)
    const post = await enterPost(game, await enter(game))
    await game.hover(post.rows[1])
    await game.page.mouse.wheel(0, 100)
    const scrolled = await game.settled('TradingPost', p => !p.rows[0].visible)
    expect(scrolled.rows[1].visible).toBe(true)
    for (const direction of [1, -1]) {
      await game.click(post.buttons.Price)
      const sorted = await game.settled('TradingPost')
      expect(sorted.rows[0].visible).toBe(true)
      const prices = sorted.rows.map(r => r.price)
      expect(prices).toEqual(prices.toSorted((a, b) => direction * (a - b)))
    }
  })

  it('opens over the map at home, shows each facility built or as a plot, and builds the shrine there', async () => {
    const game = await games.open()
    await richAtHome(game)
    const camp = await enter(game)
    expect(camp.name).toBe('Oakvale')
    expect(facility(camp, 'guild_hall')).toMatchObject({ level: 1, frame: 'camp_guild_hall/level_1' })
    expect(facility(camp, 'shrine')).toMatchObject({ level: 0, frame: 'camp_plot/base' })
    expect(camp.buttons.improve.visible).toBe(false)

    // The empty plot tells what would stand there, and builds it for the stock.
    await game.click(facility(camp, 'shrine'))
    const plot = await game.settled('Encampment', (c) => c.selected === 'shrine')
    expect(plot.buttons.improve.enabled).toBe(true)
    expect(plot.buttons.open.visible).toBe(false)
    await game.click(plot.buttons.improve)
    const built = await game.settled('Encampment', (c) => facility(c, 'shrine').level === 1)
    expect(facility(built, 'shrine').frame).toBe('camp_shrine/level_1')
    expect(built.message).toBe('The Shrine is built.')
    // The second level wants silver, which the stock has none of.
    expect(built.buttons.improve.enabled).toBe(false)

    await game.click(built.buttons.leave)
    await game.waitForScenes(['World'])
    expect((await game.settled('World')).world).toMatchObject({ shrine: 1, stock: { gold: 80, iron: 50 } })
  })

  it('keeps a stock of every material, at 840 by 560, to two lines above the picture', async () => {
    const game = await games.open()
    await game.resize(840, 560)
    await richAtHome(game, {
      gold: 120, iron: 60, timber: 40, stone: 30, silver: 20, copper: 20, crystal: 10, salt: 20, peat: 10,
      mithril: 60, adamant: 60, wyrmwood: 60, starmetal: 30, ironwood: 40, elderwood: 40, heartwood: 40,
    })
    const camp = await enter(game)
    const at = JSON.stringify({ stock: camp.stock, rect: camp.stockRect, pictureTop: camp.pictureTop })
    expect(camp.stock.startsWith('Your encampment.  Stock: 120 gold, 60 iron'), at).toBe(true)
    expect(camp.stock.split('\n').length, at).toBeLessThanOrEqual(2)
    expect(camp.stockRect.y + camp.stockRect.height, at).toBeLessThanOrEqual(camp.pictureTop)
    expect(camp.stockRect.x, at).toBeGreaterThanOrEqual(0)
    expect(camp.stockRect.x + camp.stockRect.width, at).toBeLessThanOrEqual(840)
  })

  it('raises the guild hall, goes in to recruit and swap, and gives the map back the new party', async () => {
    const game = await games.open()
    await richAtHome(game)
    const camp = await enter(game)
    await game.click(facility(camp, 'guild_hall'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'guild_hall')
    await game.click(shown.buttons.improve)
    const raised = await game.settled('Encampment', (c) => facility(c, 'guild_hall').level === 2)
    expect(facility(raised, 'guild_hall').frame).toBe('camp_guild_hall/level_2')
    expect(raised.message).toBe('The Guild Hall is raised to level 2.')

    await game.click(raised.buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])
    const hall = await game.settled('GuildHall')
    expect([hall.level, hall.partyLimit, hall.maxParties, hall.buttons.form.enabled]).toEqual([2, 4, 1, false])

    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    expect(offer.prerolls.map((p) => p.name)).toEqual(['Garrick', 'Durgan', 'Maren', 'Sable', 'Kord'])
    expect(offer.buttons.randomRecruit.enabled).toBe(true)
    await game.click(offer.prerolls[0])
    const hired = await game.settled('GuildHall', (h) => h.view === 'roster' && h.reserves.length === 1)
    expect(hired.reserves[0]).toMatchObject({ name: 'Garrick', level: 2 })

    // A reserve clicked, then the party's heading: it joins, while the party is under its limit.
    await game.click(hired.reserves[0])
    const picked = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(picked.columns[0].header)
    const four = await game.settled('GuildHall', (h) => h.party.length === 4)
    expect(names(four.party)).toEqual(['Aldric', 'Brenna', 'Delwyn', 'Garrick'])

    // A member clicked, then the reserves' heading: it goes to the reserves.
    await game.click(four.party[0])
    const held = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(held.columns[1].header)
    const three = await game.settled('GuildHall', (h) => h.reserves.length === 1)
    // A member clicked, then a reserve: the two change places.
    await game.click(three.party[0])
    await game.settled('GuildHall', (h) => h.selected?.party === 'party_1')
    await game.click(three.reserves[0])
    const swapped = await game.settled('GuildHall', (h) => h.reserves[0]?.name === 'Brenna')
    expect(names(swapped.party)).toEqual(['Aldric', 'Delwyn', 'Garrick'])

    // Closing the hall goes back to the encampment, and leaving that to the map.
    await game.click(swapped.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    const again = await game.settled('Encampment')
    expect(again.selected).toBe('guild_hall')
    await game.click(again.buttons.leave)
    await game.waitForScenes(['World'])
    const back = await game.settled('World')
    expect(back.party.map((member) => member.name)).toEqual(['Aldric', 'Delwyn', 'Garrick'])
    expect(back.world.stock).toMatchObject({ gold: 60, iron: 35 })
  })

  it("builds the Builders' Lodge on its plot", async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100, timber: 50 })
    const camp = await enter(game)
    expect(facility(camp, 'builders_lodge')).toMatchObject({ level: 0, frame: 'camp_plot/base', labelText: "Builders' Lodge: empty plot" })
    await game.click(facility(camp, 'builders_lodge'))
    const plot = await game.settled('Encampment', (c) => c.selected === 'builders_lodge')
    expect(plot.buttons.improve.enabled).toBe(true)
    await game.click(plot.buttons.improve)
    const built = await game.settled('Encampment', (c) => facility(c, 'builders_lodge').level === 1)
    expect(facility(built, 'builders_lodge')).toMatchObject({ frame: 'camp_lodge/level_1', labelText: "Builders' Lodge 1/3" })
    expect(built.message).toBe("The Builders' Lodge is built.")
  })

  it('raises the Lodge to level 2 without a word about roads, and to level 3', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 500, iron: 50, stone: 50 }, undefined, { 'world.lodge': 1 })
    const camp = await enter(game)
    await game.click(facility(camp, 'builders_lodge'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'builders_lodge')
    await game.click(shown.buttons.improve)
    const raised = await game.settled('Encampment', (c) => facility(c, 'builders_lodge').level === 2)
    expect(raised.message).toBe("The Builders' Lodge is raised to level 2.")
    expect(raised.buttons.improve.enabled).toBe(true)
    await game.click(raised.buttons.improve)
    const third = await game.settled('Encampment', (c) => facility(c, 'builders_lodge').level === 3)
    expect(third.message).toBe("The Builders' Lodge is raised to level 3.")
    expect(third.buttons.improve.enabled).toBe(false)
    expect(facility(third, 'builders_lodge').frame).toBe('camp_lodge/level_3')
    expect(third.details[0]).toBe("Builders' Lodge, level 3 of 3")
  })

  it('names the trading post by its level, with its market income, and raises it to the Trading House', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 500, silver: 50, crystal: 20 }, 5)
    const camp = await enter(game)
    expect(facility(camp, 'trading_post')).toMatchObject({ frame: 'camp_trading_post/level_5', labelText: 'Market Hall 5/6' })
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    expect(shown.details[0]).toBe('Market Hall, level 5 of 6')
    expect(shown.details.join(' ')).toContain('3 gold every 5 days')
    await game.click(shown.buttons.improve)
    const raised = await game.settled('Encampment', (c) => facility(c, 'trading_post').level === 6)
    expect(facility(raised, 'trading_post')).toMatchObject({ frame: 'camp_trading_post/level_6', labelText: 'Trading House 6/6' })
    expect(raised.message).toBe('The Trading House is raised to level 6.')
  })

  // A long effect and a long "Next:" once set the details smaller, or dropped the flavour line, to clear the message line.
  for (const level of [1, 2, 3, 4, 5]) {
    it(`fits the trading post's details at level ${level} at full size, flavour line and all`, async () => {
      const game = await games.open()
      await richAtHome(game, { gold: 100 }, level)
      const camp = await enter(game)
      await game.click(facility(camp, 'trading_post'))
      const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
      expect(shown.details[1]).toBe('Merchants sell plain gear and runes for gold and buy what the party no longer needs.')
      expect(shown.detailsSize).toBe(12)
    })
  }

  // A refusal that wraps to two lines (the hall at 4, short of silver and stone the post sells) once ran under the buttons
  // and touched the Next line above it (stage 15 step 08, D1).
  it('keeps every facility\'s details, a wrapped refusal and the buttons clear of each other at 840 by 560', async () => {
    const game = await games.open()
    const plant = { 'world.guildHall': 4, 'world.shrine': 2, 'world.workshop': 3, 'world.infirmary': 2, 'world.lodge': 2, 'parties.0.members.0.level': 12 }
    await richAtHome(game, { gold: 100 }, 5, plant)
    await game.resize(840, 560)
    let camp = await enter(game)
    const scale = Math.min(1, (840 - 32) / 720, (560 - 32) / 524)
    for (const id of ['guild_hall', 'shrine', 'trading_post', 'workshop', 'infirmary', 'builders_lodge']) {
      await game.click(facility(camp, id))
      camp = await game.settled('Encampment', (c) => c.selected === id)
      expect(camp.refusal, id).toMatch(/more than the stock holds/)
      expect(camp.messageRect, id).not.toBeNull()
      const message = camp.messageRect!
      expect(camp.detailsBottom!, id).toBeLessThanOrEqual(message.y)
      for (const button of Object.values(camp.buttons).filter((b) => b.visible)) {
        expect(message.y + message.height, id).toBeLessThanOrEqual(button.y - 18 * scale)
      }
      if (id === 'guild_hall') {
        expect(camp.refusal).toBe('It costs 200 gold, 30 silver, 20 stone, more than the stock holds. The trading post sells silver and stone at 3 gold a unit.')
        expect(message.height).toBeGreaterThan(20)
        expect(camp.details.at(-1)).toMatch(/^Next: /)
      }
    }
  })

  for (const [name, plant] of [
    ['bare plots', {}],
    ['every facility at its top', { 'world.guildHall': 5, 'world.shrine': 3, 'world.workshop': 6, 'world.infirmary': 3, 'world.lodge': 3, 'world.tradingPost': 6 }],
  ] as const) {
    it(`draws all six buildings and their labels inside the frame at 840 by 560, overlapping none (${name})`, async () => {
      const game = await games.open()
      await richAtHome(game, { gold: 100 }, undefined, plant)
      await game.resize(840, 560)
      const camp = await enter(game)
      expect(camp.facilities).toHaveLength(6)
      // The frame is 720 by 524, scaled down to fit and centred right of the party's column; the probe's boxes are on screen.
      const scale = Math.min(1, (840 - PARTY_PANEL_W - 32) / 720, (560 - 32) / 524)
      expect(camp.frameRect).toEqual({ x: PARTY_PANEL_W + (840 - PARTY_PANEL_W - 720 * scale) / 2, y: (560 - 524 * scale) / 2, width: 720 * scale, height: 524 * scale })
      const frame = { x: camp.frameRect.x + camp.frameRect.width / 2, y: camp.frameRect.y + camp.frameRect.height / 2, width: camp.frameRect.width, height: camp.frameRect.height }
      const boxes = camp.facilities.flatMap((f) => [
        { what: `${f.id} building`, box: f.building, of: f.id },
        { what: `${f.id} label`, box: f.label, of: f.id },
      ])
      const edges = (b: { x: number; y: number; width: number; height: number }) => ({ l: b.x - b.width / 2, r: b.x + b.width / 2, t: b.y - b.height / 2, b: b.y + b.height / 2 })
      for (const { what, box } of boxes) {
        const e = edges(box)
        expect(box.width, what).toBeGreaterThan(0)
        expect(e.l, what).toBeGreaterThanOrEqual(frame.x - frame.width / 2)
        expect(e.r, what).toBeLessThanOrEqual(frame.x + frame.width / 2)
        expect(e.t, what).toBeGreaterThanOrEqual(frame.y - frame.height / 2)
        expect(e.b, what).toBeLessThanOrEqual(frame.y + frame.height / 2)
      }
      for (const a of boxes) {
        for (const b of boxes) {
          if (a.what >= b.what || a.of === b.of) continue
          const [p, q] = [edges(a.box), edges(b.box)]
          const apart = p.r <= q.l || q.r <= p.l || p.b <= q.t || q.b <= p.t
          expect(apart, `${a.what} overlaps ${b.what}`).toBe(true)
        }
      }
    })
  }

  it('forms, renames, fills and disbands a second party at hall level 4, and the map lists both', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 500, iron: 100, stone: 50, silver: 50 }, undefined, { 'world.guildHall': 4 })
    const camp = await enter(game)
    await game.click(facility(camp, 'guild_hall'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'guild_hall')).buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])
    const hall = await game.settled('GuildHall')
    expect([hall.level, hall.maxParties, hall.columns.map((c) => c.name)]).toEqual([4, 2, ['First Company', 'Reserves']])
    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    await game.click(offer.prerolls[0])
    const hired = await game.settled('GuildHall', (h) => h.view === 'roster' && h.reserves.length === 1)
    expect(hired.reserves[0]).toMatchObject({ name: 'Garrick', level: 4 })

    // The reserve forms a second party, standing in its own column.
    await game.click(hired.reserves[0])
    const picked = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(picked.buttons.form)
    const formed = await game.settled('GuildHall', (h) => h.columns.length === 3)
    expect(formed.columns.map((c) => [c.party, c.name, c.faces.length])).toEqual([['party_1', 'First Company', 3], ['party_2', 'Second Company', 1], [null, 'Reserves', 0]])
    expect(formed.message).toContain('Second Company is formed')

    await game.click(formed.buttons.switchParty)
    const switched = await game.settled('GuildHall', h => h.actingFor === 'party_2')
    expect(names(switched.party)).toEqual(['Garrick'])
    await game.click(switched.columns[0].header)
    await game.settled('GuildHall', h => h.actingFor === 'party_1')

    // Rename it by typing.
    await game.click(formed.columns[1].faces[0])
    const inSecond = await game.settled('GuildHall', (h) => h.selected?.party === 'party_2')
    await game.click(inSecond.buttons.rename)
    await game.settled('GuildHall', (h) => h.renaming !== null)
    // A chord types nothing; the first key typed replaces the old name.
    await game.press('Control+a')
    expect((await game.waitFor('GuildHall')).renaming).toBe('Second Company')
    for (const key of 'Scouts') await game.press(key)
    expect((await game.waitFor('GuildHall')).renaming).toBe('Scouts')
    await game.press('Enter')
    const renamed = await game.settled('GuildHall', (h) => h.columns[1].name === 'Scouts')
    expect(renamed.renaming).toBeNull()

    // A hero of the first party joins it by its heading.
    await game.click(renamed.columns[0].faces[0])
    const held = await game.settled('GuildHall', (h) => h.selected?.party === 'party_1')
    await game.click(held.columns[1].header)
    const moved = await game.settled('GuildHall', (h) => h.columns[1].faces.length === 2)
    expect(moved.columns[0].faces).toHaveLength(2)

    // No third party at level 4; the last party cannot be disbanded.
    await game.click(moved.columns[0].faces[0])
    const again = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(again.buttons.form)
    const refused = await game.settled('GuildHall', (h) => h.message.includes('allows 2 parties'))
    expect(refused.columns).toHaveLength(3)

    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    const map = await game.settled('World')
    expect(map.parties.map((p) => [p.name, p.members])).toEqual([['First Company', 2], ['Scouts', 2]])

    // Back in the hall, Disband sends the second party's heroes to the reserves.
    const camp2 = await enter(game)
    await game.click(facility(camp2, 'guild_hall'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'guild_hall')).buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])
    const hall2 = await game.settled('GuildHall', (h) => h.columns.length === 3)
    await game.click(hall2.columns[1].faces[0])
    const second = await game.settled('GuildHall', (h) => h.selected?.party === 'party_2')
    await game.click(second.buttons.disband)
    const disbanded = await game.settled('GuildHall', (h) => h.columns.length === 2)
    expect(disbanded.reserves).toHaveLength(2)
    expect(disbanded.message).toContain('Scouts is disbanded')
  })

  it('refuses a second party at hall level 3 and the last party disbanded', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100 }, undefined, { 'world.guildHall': 3 })
    const camp = await enter(game)
    await game.click(facility(camp, 'guild_hall'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'guild_hall')).buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])
    const hall = await game.settled('GuildHall')
    await game.click(hall.party[0])
    const picked = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(picked.buttons.form)
    const refused = await game.settled('GuildHall', (h) => h.message.includes('allows 1 party'))
    expect(refused.columns).toHaveLength(2)
    await game.click(refused.party[0])
    const again = await game.settled('GuildHall', (h) => h.selected !== null)
    await game.click(again.buttons.disband)
    await game.settled('GuildHall', (h) => h.message === 'The last party cannot be disbanded.')
  })

  async function openHall(game: Game, stock: Record<string, number>, plant: Record<string, unknown>) {
    await richAtHome(game, stock, undefined, plant)
    const camp = await enter(game)
    await game.click(facility(camp, 'guild_hall'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'guild_hall')).buttons.open)
    await game.waitForScenes(['GuildHall'], ['World'])
    return game.settled('GuildHall')
  }

  it('offers no fallen hero in the recruit view, and Random recruit hires one of the rest', async () => {
    const game = await games.open()
    const hall = await openHall(game, { gold: 500, iron: 100 }, { 'world.guildHall': 2, fallen: ['Garrick'] })
    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    expect(offer.prerolls.map((p) => p.name)).toEqual(['Durgan', 'Maren', 'Sable', 'Kord'])
    // Three buttons side by side, a button's width (124) or more apart.
    const { create, randomRecruit, back } = offer.buttons
    expect(randomRecruit.x - create.x).toBeGreaterThanOrEqual(124)
    expect(back.x - randomRecruit.x).toBeGreaterThanOrEqual(124)
    expect(offer.buttons.randomRecruit.enabled).toBe(true)
    await game.click(offer.buttons.randomRecruit)
    const hired = await game.settled('GuildHall', (h) => h.view === 'roster' && h.reserves.length === 1)
    expect(['Durgan', 'Maren', 'Sable', 'Kord']).toContain(hired.reserves[0].name)
  })

  it('refuses Random recruit as it refuses the faces, when the company cannot pay', async () => {
    const game = await games.open()
    const hall = await openHall(game, {}, { 'world.guildHall': 2 })
    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    expect(offer.buttons.randomRecruit.enabled).toBe(false)
    expect(offer.buttons.create.enabled).toBe(false)
  })

  it('says why a click on a face is refused when the company cannot pay, and the faces probe as refused', async () => {
    const game = await games.open()
    const hall = await openHall(game, { gold: 4 }, { 'world.guildHall': 2 })
    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    expect(offer.prerolls.every((p) => !p.enabled)).toBe(true)
    await game.click(offer.prerolls[0])
    const told = await game.settled('GuildHall', (h) => h.message !== '')
    expect(told.message).toBe('A recruit costs 10 gold, more than the stock holds.')
    expect(told.view).toBe('recruit')
    expect(told.reserves).toHaveLength(0)
  })

  it('leads through the guild hall to character creation for a recruit and back again', async () => {
    const game = await games.open()
    await richAtHome(game)
    const camp = await enter(game)
    await game.click(facility(camp, 'guild_hall'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'guild_hall')).buttons.open)
    const hall = await game.settled('GuildHall')
    await game.click(hall.buttons.recruit)
    const offer = await game.settled('GuildHall', (h) => h.view === 'recruit')
    await game.click(offer.buttons.create)
    await game.waitForScenes(['Creation'], ['World'])
    const creation = await game.settled('Creation')
    expect(creation.editing).toBe(false)
    await game.press('Escape')
    await game.waitForScenes(['GuildHall'], ['World'])
    expect((await game.settled('GuildHall')).reserves).toEqual([])
  })

  it('shows six facilities, the trading post built, and buys and sells there', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100, salt: 4 })
    const camp = await enter(game)
    expect(camp.facilities.map((f) => [f.id, f.frame])).toEqual([
      ['guild_hall', 'camp_guild_hall/level_1'],
      ['shrine', 'camp_plot/base'],
      ['trading_post', 'camp_trading_post/level_1'],
      ['workshop', 'camp_plot/base'],
      ['infirmary', 'camp_plot/base'],
      ['builders_lodge', 'camp_plot/base'],
    ])
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    expect(post.rows.some((row) => row.id.includes('@'))).toBe(false)
    // A level 1 post sells no runes.
    await game.click(post.runesButton)
    expect((await game.settled('TradingPost', (p) => p.filter.slot === 'runes')).rows).toEqual([])
    await game.click(post.slotButtons.find((b) => b.slot === 'mainHand')!)
    await game.settled('TradingPost', (p) => p.filter.slot === 'mainHand')

    const sword = post.rows.find((row) => row.id === 'iron_sword')!
    await game.click(sword)
    const picked = await game.settled('TradingPost', (p) => p.selected === 'iron_sword')
    // It goes to the first hero's pack, against the same sword in their hand.
    const hero = picked.party[0].name
    expect(picked.recipient).toBe(0)
    expect(picked.details).toEqual([`${hero} wears the Iron Longsword:`, 'Costs 12 gold.'])
    await game.click(picked.buttons.confirm)
    const bought = await game.settled('TradingPost', (p) => p.gold === 88)
    expect(bought.message).toBe(`Bought the Iron Longsword for 12 gold. It is in ${hero}'s pack.`)
    expect(bought.offer).toMatch(/^pack:0:\d+$/)

    await game.click(bought.buttons.sellTab)
    const selling = await game.settled('TradingPost', (p) => p.tab === 'sell')
    // Worn gear is listed too, marked with its wearer.
    expect(selling.rows.find((row) => row.id === 'worn:0:mainHand')).toMatchObject({ worn: hero })
    await game.click(selling.rows.find((row) => row.id === bought.offer)!)
    const toSell = await game.settled('TradingPost', (p) => p.queue.length === 1)
    await game.click(toSell.buttons.sellQueue)
    const sold = await game.settled('TradingPost', (p) => p.gold === 94)
    expect(sold.message).toBe('Sold 1 item for 6 gold.')
    // The materials under their filter.
    await game.click(sold.sellFilters.find((b) => b.filter === 'materials')!)
    const last = await game.settled('TradingPost', (p) => p.sellFilter === 'materials')
    await game.click(last.rows.find((row) => row.id === 'material:salt')!)
    const salt = await game.settled('TradingPost', (p) => p.selected === 'material:salt')
    await game.click(salt.buttons.confirmAll)
    const done = await game.settled('TradingPost', (p) => p.gold === 96)

    await game.click(done.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    expect((await game.settled('Encampment')).selected).toBe('trading_post')
  })

  it('filters the trading post’s wares by slot and family, and buys a steel hammer and a steel helm', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 600 }, 4)
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    expect(post.filter).toEqual({ slot: 'mainHand', family: null })
    expect(post.slotButtons.map((b) => b.slot)).toEqual(['mainHand', 'offHand', 'armor', 'head', 'gloves', 'boots'])
    expect(post.familyButtons[0].family).toBeNull()
    expect(post.familyButtons).toHaveLength(16)

    await game.click(post.familyButtons.find((b) => b.family === 'war_hammer')!)
    const hammers = await game.settled('TradingPost', (p) => p.filter.family === 'war_hammer')
    expect(hammers.rows.length).toBeGreaterThan(0)
    expect(hammers.rows.every((row) => row.id.endsWith('war_hammer') || row.id.includes('war_hammer@'))).toBe(true)
    const steel = hammers.rows.find((row) => row.id === 'steel_war_hammer')!
    await game.click(steel)
    const picked = await game.settled('TradingPost', (p) => p.selected === 'steel_war_hammer')
    expect(picked.details.some((line) => line.startsWith('Strength: 6'))).toBe(true)
    await game.click(picked.buttons.confirm)
    const bought = await game.settled('TradingPost', (p) => p.message.startsWith('Bought the Steel War Hammer'))
    const hammer = bought.offer!

    await game.click(bought.slotButtons.find((b) => b.slot === 'head')!)
    const heads = await game.settled('TradingPost', (p) => p.filter.slot === 'head')
    expect(heads.filter.family).toBeNull()
    expect(heads.rows.length).toBeGreaterThan(0)
    await game.click(heads.rows.find((row) => row.id === 'steel_helm')!)
    const helm = await game.settled('TradingPost', (p) => p.selected === 'steel_helm')
    await game.click(helm.buttons.confirm)
    const helmet = (await game.settled('TradingPost', (p) => p.message.startsWith('Bought the Steel Helm'))).offer!

    await game.click(bought.buttons.sellTab)
    const selling = await game.settled('TradingPost', (p) => p.tab === 'sell')
    expect(selling.slotButtons).toEqual([])
    // Both went into the first hero's pack.
    expect([hammer, helmet].every((key) => key.startsWith('pack:0:'))).toBe(true)
    expect(selling.rows.map((row) => row.id)).toEqual(expect.arrayContaining([hammer, helmet]))
  })

  it('buys Lesser runes under the post\'s Runes filter and sells one from the pouch', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100 }, 2)
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    await game.click(post.runesButton)
    const runes = await game.settled('TradingPost', (p) => p.filter.slot === 'runes')
    expect(runes.familyButtons).toEqual([])
    expect(runes.rows.map((row) => [row.id, row.kind, row.price])).toEqual(
      ['ember1', 'rime1', 'storm1', 'stone1', 'wind1', 'life1'].map((key) => [`rune:${key}`, 'rune', 15]),
    )
    await game.click(runes.rows.find((row) => row.id === 'rune:ember1')!)
    const ember = await game.settled('TradingPost', (p) => p.selected === 'rune:ember1')
    expect(ember.details).toEqual([
      'In a weapon: On a hit, +1 fire',
      'In armour: Fire ward 2',
      'In a shield: Fire ward 2',
      'Set in a socketed item: tier-2 and finer or Masterwork gear.',
      'Costs 15 gold.',
    ])
    await game.click(ember.buttons.confirm)
    await game.settled('TradingPost', (p) => p.gold === 85)
    await game.click(ember.buttons.confirm)
    const bought = await game.settled('TradingPost', (p) => p.gold === 70)
    expect(bought.message).toBe('Bought the Lesser Ember Rune for 15 gold. It is in the rune pouch.')

    await game.click(bought.buttons.sellTab)
    let selling = await game.settled('TradingPost', (p) => p.tab === 'sell')
    expect(selling.runesButton.visible).toBe(false)
    // The pouch's runes come last, after the packs and the materials.
    expect(selling.rows.at(-1)!.id).toBe('rune:ember1')
    const shownRows = (p: typeof selling) => p.rows.filter((r) => r.visible).map((r) => r.id).join()
    while (!selling.rows.at(-1)!.visible) {
      const before = shownRows(selling)
      await game.click(selling.buttons.next)
      selling = await game.settled('TradingPost', (p) => shownRows(p) !== before)
    }
    const row = selling.rows.find((r) => r.id === 'rune:ember1')!
    expect([row.kind, row.price]).toEqual(['rune', 5])
    await game.click(row)
    const toSell = await game.settled('TradingPost', (p) => p.selected === 'rune:ember1')
    expect(toSell.details.at(-1)).toBe('Fetches 5 gold each.')
    await game.click(toSell.buttons.confirm)
    const sold = await game.settled('TradingPost', (p) => p.gold === 75)
    expect(sold.message).toBe('Sold the Lesser Ember Rune for 5 gold.')
    // One is left, and the line with it.
    expect(sold.selected).toBe('rune:ember1')
  })

  it('embeds, extracts and fuses runes on the workshop\'s Runes tab, a refusal naming the level it needs', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100 }, undefined, {
      'world.workshop': 2,
      'parties.0.members.0.equipment.mainHand': 'iron_sword@3',
      runes: { ember1: 1, storm1: 3 },
    })
    const camp = await enter(game)
    await game.click(facility(camp, 'workshop'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    expect(bench.tab).toBe('modify')
    await game.click(bench.buttons.runesTab)
    const runes = await game.settled('Crafting', (c) => c.tab === 'runes')
    expect(runes.items.map((item) => [item.id, item.itemId])).toEqual([['worn:0:mainHand', 'iron_sword@3']])
    expect(runes.pouch.map((p) => [p.key, p.count])).toEqual([['ember1', 1], ['storm1', 3]])
    expect(runes.itemsHint).toBe('')
    // Hovering a pouch row tells what the rune does in each place and where it goes.
    await game.hover(runes.pouch[0].row)
    const hovered = await game.settled('Crafting', (c) => c.tooltip.length > 0)
    expect(hovered.tooltip).toEqual([
      'Lesser Ember Rune',
      'In a weapon: On a hit, +1 fire',
      'In armour: Fire ward 2',
      'In a shield: Fire ward 2',
      'Set in a socketed item: tier-2 and finer or Masterwork gear.',
    ])
    // No item is selected yet, so Embed is greyed; Fuse needs none.
    expect(runes.pouch[0].embed.enabled).toBe(false)
    expect(runes.pouch[1].fuse.enabled).toBe(true)

    await game.click(runes.items[0])
    const sword = await game.settled('Crafting', (c) => c.selected === 'worn:0:mainHand')
    expect(sword.sockets).toMatchObject([{ index: 0, rune: null, visible: false }])
    await game.click(sword.pouch.find((p) => p.key === 'ember1')!.embed)
    const embedding = await game.settled('Crafting', (c) => c.chosen === 'embed:ember1')
    expect(embedding.preview).toEqual([
      'Set a Lesser Ember Rune in the Masterwork Iron Longsword.',
      'Makes the Masterwork Iron Longsword [Ember I].',
      'On a hit: +1 fire',
      'Costs 5 gold.',
    ])
    await game.click(embedding.buttons.confirm)
    const embedded = await game.settled('Crafting', (c) => c.items[0].itemId === 'iron_sword@3#ember1')
    expect(embedded.message).toBe('Set the Lesser Ember Rune: the Masterwork Iron Longsword [Ember I].')
    expect(embedded.selected).toBe('worn:0:mainHand')
    expect(embedded.sockets).toMatchObject([{ index: 0, rune: 'ember1', visible: true, enabled: true }])
    expect(embedded.pouch.map((p) => p.key)).toEqual(['storm1'])

    await game.click(embedded.sockets[0])
    const extracting = await game.settled('Crafting', (c) => c.chosen === 'extract:0')
    expect(extracting.preview.at(-1)).toBe('Costs 10 gold.')
    await game.click(extracting.buttons.confirm)
    const extracted = await game.settled('Crafting', (c) => c.items[0].itemId === 'iron_sword@3')
    expect(extracted.message).toBe('Took the Lesser Ember Rune out of the Masterwork Iron Longsword; it is back in the pouch.')
    expect(extracted.pouch.map((p) => [p.key, p.count])).toEqual([['ember1', 1], ['storm1', 3]])

    await game.click(extracted.pouch.find((p) => p.key === 'storm1')!.fuse)
    const fusing = await game.settled('Crafting', (c) => c.chosen === 'fuse:storm1')
    // The last action's message goes once another is previewed.
    expect(fusing.message).toBe('')
    expect(fusing.preview).toEqual(['3 × Lesser Storm Rune → Storm Rune', 'Costs 20 gold.'])
    await game.click(fusing.buttons.confirm)
    const fused = await game.settled('Crafting', (c) => c.pouch.some((p) => p.key === 'storm2'))
    expect(fused.message).toBe('Fused three Lesser Storm Runes into one Storm Rune.')
    // A greyed Fuse still shows why: the next rank needs a workshop stage 10 adds.
    const storm = fused.pouch.find((p) => p.key === 'storm2')!
    expect(storm.fuse.enabled).toBe(false)
    await game.click(storm.fuse)
    const refused = await game.settled('Crafting', (c) => c.chosen === 'fuse:storm2')
    expect(refused.message).toBe('')
    expect(refused.preview.at(-1)).toMatch(/^Fusing to a Greater Storm Rune needs a level 4 workshop\.$/)
    expect(refused.buttons.confirm.enabled).toBe(false)

    await game.click(refused.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    const world = (await game.settled('World')).world
    expect(world.turn).toBe(1)
    expect(world.stock.gold).toBe(100 - 5 - 10 - 20)
  })

  it('embeds a Lesser rune in the field from the map\'s Craft button, a day passing', async () => {
    const game = await games.open()
    const home = await richAtHome(game, { gold: 20 }, undefined, { 'parties.0.members.0.equipment.mainHand': 'iron_sword@3', runes: { ember1: 1 } })
    // A hex off the encampment, out in the field proper.
    const { q, r } = home.partyAt
    await game.travelTo({ q: q + 1, r })
    const away = await game.settled('World', (w) => !w.walking)
    expect(away.world.turn).toBe(2)
    expect(away.buttons.enterEncampment.visible).toBe(false)
    await game.click(away.buttons.craft)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    expect(bench.tier).toBe('field')
    await game.click(bench.buttons.runesTab)
    const runes = await game.settled('Crafting', (c) => c.tab === 'runes')
    await game.click(runes.items.find((item) => item.id === 'worn:0:mainHand')!)
    const sword = await game.settled('Crafting', (c) => c.selected === 'worn:0:mainHand')
    await game.click(sword.pouch[0].embed)
    const chosen = await game.settled('Crafting', (c) => c.chosen === 'embed:ember1')
    expect(chosen.preview.at(-1)).toBe('Costs 5 gold and a day.')
    await game.click(chosen.buttons.confirm)
    await game.waitForScenes(['World'])
    await game.skipStory()
    const after = await game.settled('World', (w) => w.message.includes('[Ember I]'))
    expect(after.message).toMatch(/^A day's work makes the Masterwork Iron Longsword \[Ember I\]\./)
    expect(after.world.turn).toBe(3)
    expect(after.world.stock.gold).toBe(15)
  })

  it('shows a hero\'s strength shortfall when crafting on what they carry, and none for the baggage', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 200, iron: 50, stone: 20, copper: 10 }, undefined, {
      'world.workshop': 2,
      'parties.0.members.1.equipment.mainHand': 'iron_greatsword',
      'parties.0.baggage': ['iron_greatsword'],
    })
    const camp = await enter(game)
    await game.click(facility(camp, 'workshop'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    await game.click(bench.items.find((item) => item.id === 'worn:1:mainHand')!)
    await game.settled('Crafting', (c) => c.selected === 'worn:1:mainHand')
    const options = (await game.settled('Crafting')).options
    await game.click(options.find((o) => o.id === 'balanced1')!)
    const chosen = await game.settled('Crafting', (c) => c.chosen === 'balanced1')
    expect(chosen.preview.some((line) => /^Strength: \d+ \(you have \d+\): to hit −\d+%$/.test(line))).toBe(true)

    // The same greatsword in the baggage has no holder, so no shortfall.
    // The baggage comes last, on a later page of the list.
    let page = chosen
    while (!page.items.find((item) => item.id === 'baggage:0')!.visible) {
      const before = page.items.filter((item) => item.visible).map((item) => item.id).join()
      await game.click(page.buttons.next)
      page = await game.settled('Crafting', (c) => c.items.filter((item) => item.visible).map((item) => item.id).join() !== before)
    }
    await game.click(page.items.find((item) => item.id === 'baggage:0')!)
    await game.settled('Crafting', (c) => c.selected === 'baggage:0')
    await game.click((await game.settled('Crafting')).options.find((o) => o.id === 'balanced1')!)
    const loose = await game.settled('Crafting', (c) => c.selected === 'baggage:0' && c.chosen === 'balanced1')
    expect(loose.preview[0]).toBe('Balanced I: to hit +5%, damage −1.')
    expect(loose.preview[1]).toBe('Makes the Balanced Iron Greatsword (I).')
    expect(loose.preview.some((line) => line.includes('you have'))).toBe(false)
  })

  it('builds the workshop and works the soldier’s sword there, in no time', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 200, iron: 50, stone: 20, copper: 10 })
    const camp = await enter(game)
    await game.click(facility(camp, 'workshop'))
    let shown = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(shown.buttons.improve)
    shown = await game.settled('Encampment', (c) => facility(c, 'workshop').level === 1)
    await game.click(shown.buttons.improve)
    shown = await game.settled('Encampment', (c) => facility(c, 'workshop').level === 2)
    expect(facility(shown, 'workshop').frame).toBe('camp_workshop/level_2')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    expect(bench.tier).toBe(2)
    await game.click(bench.items.find((item) => item.id === 'worn:0:mainHand')!)
    const sword = await game.settled('Crafting', (c) => c.selected === 'worn:0:mainHand')
    expect(sword.options.map((o) => o.id)).toEqual(['balanced1', 'balanced2', 'keen1', 'keen2', 'light1', 'light2'])
    // Each button names its modifier and grade, short enough to read; the preview says what it does.
    expect(sword.options.map((o) => o.label)).toEqual(['Balanced I', 'Balanced II', 'Keen I', 'Keen II', 'Light I', 'Light II'])
    await game.click(sword.options.find((o) => o.id === 'light1')!)
    const light = await game.settled('Crafting', (c) => c.chosen === 'light1')
    expect(light.preview).toContain('Attack: 5 AP, 1 attack a turn → 4 AP, 2 attacks a turn')
    await game.click(light.buttons.work)
    const made = await game.settled('Crafting', (c) => c.message.startsWith('Made'))
    expect(made.items.find((item) => item.id === 'worn:0:mainHand')!.itemId).toBe('iron_sword+light1')

    await game.click(made.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    const back = await game.settled('Encampment')
    await game.click(back.buttons.leave)
    await game.waitForScenes(['World'])
    const world = (await game.settled('World')).world
    expect(world.turn).toBe(1)
    expect(world.stock).toMatchObject({ gold: 200 - 25 - 40 - 5, iron: 50 - 15 - 5 })
  })

  it('forges a Mithril Longsword on the Forge tab, tempers it to Masterwork on Modify, and the Runes tab lists it with two sockets', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 500, mithril: 40 }, undefined, { 'world.workshop': 4 })
    const camp = await enter(game)
    await game.click(facility(camp, 'workshop'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    const bench = await game.settled('Crafting')
    expect(bench.tab).toBe('modify')
    await game.click(bench.buttons.forgeTab)
    const forgeTab = await game.settled('Crafting', (c) => c.tab === 'forge')
    expect(forgeTab.forgeSlot).toBe('mainHand')
    expect(forgeTab.forgeSlots.map((s) => s.slot)).toEqual(['mainHand', 'offHand', 'armor', 'head', 'gloves', 'boots'])
    let listing = forgeTab
    const swordOf = (c: typeof forgeTab) => c.forgeRows.find((r) => r.id === 'longsword:mithril')!
    // Nine rows a page: the sword may be on a later one.
    while (!swordOf(listing).visible) {
      const before = listing.forgeRows.filter((r) => r.visible).map((r) => r.id).join()
      await game.click(listing.buttons.next)
      listing = await game.settled('Crafting', (c) => c.forgeRows.filter((r) => r.visible).map((r) => r.id).join() !== before)
    }
    const sword = swordOf(listing)
    expect([sword.name, sword.cost, sword.refusal]).toEqual(['Mithril Longsword', '30 gold, 8 mithril', null])
    await game.click(sword)
    const chosen = await game.settled('Crafting', (c) => c.chosen === 'longsword:mithril')
    expect(chosen.preview).toContain('Sockets: 1, 2 at Masterwork.')
    expect(chosen.buttons.forge.enabled).toBe(true)
    await game.click(chosen.buttons.forge)
    const forged = await game.settled('Crafting', (c) => c.message.startsWith('The Mithril Longsword is in the baggage'))
    expect(forged.tab).toBe('forge')

    await game.click(forged.buttons.modifyTab)
    let modify = await game.settled('Crafting', (c) => c.tab === 'modify' && c.items.some((i) => i.itemId === 'mithril_longsword'))
    // The new item is last in the baggage: its page may be a later one.
    while (!modify.items.find((i) => i.itemId === 'mithril_longsword')!.visible) {
      const before = modify.items.filter((i) => i.visible).map((i) => i.id).join()
      await game.click(modify.buttons.next)
      modify = await game.settled('Crafting', (c) => c.items.filter((i) => i.visible).map((i) => i.id).join() !== before)
    }
    const item = modify.items.find((i) => i.itemId === 'mithril_longsword')!
    expect(item.enabled).toBe(true)
    await game.click(item)
    const picked = await game.settled('Crafting', (c) => c.selected === item.id)
    expect(picked.options.filter((o) => o.id.startsWith('temper')).map((o) => [o.id, o.label])).toEqual([
      ['temper2', 'Temper to Fine'],
      ['temper3', 'Temper to Masterwork'],
    ])
    // Tempering to Fine first: no option moves, so the next click lands where it was aimed.
    await game.click(picked.options.find((o) => o.id === 'temper2')!)
    const fineChosen = await game.settled('Crafting', (c) => c.chosen === 'temper2')
    await game.click(fineChosen.buttons.work)
    const fine = await game.settled('Crafting', (c) => c.message === 'Made the Fine Mithril Longsword.')
    const place = (o: { x: number; y: number }) => [Math.round(o.x), Math.round(o.y)]
    const stay = picked.options.filter((o) => o.id !== 'temper2')
    expect(stay.length).toBeGreaterThan(1)
    expect(fine.options.map((o) => o.id)).toEqual(expect.arrayContaining(stay.map((o) => o.id)))
    for (const was of stay) expect(place(fine.options.find((o) => o.id === was.id)!), was.id).toEqual(place(was))
    await game.click(fine.options.find((o) => o.id === 'temper3')!)
    const previewed = await game.settled('Crafting', (c) => c.chosen === 'temper3')
    expect(previewed.preview).toContain('Gains a socket: 2 in all.')
    await game.click(previewed.buttons.work)
    const tempered = await game.settled('Crafting', (c) => c.message === 'Made the Masterwork Mithril Longsword.')
    expect(tempered.items.some((i) => i.itemId === 'mithril_longsword@3')).toBe(true)
    expect(tempered.selected).toBe(item.id)
    // The modifier options kept their places across both tempers, though no temper button is left.
    const modifiers = stay.filter((o) => !o.id.startsWith('temper'))
    expect(modifiers.length).toBeGreaterThan(0)
    for (const was of modifiers) expect(place(tempered.options.find((o) => o.id === was.id)!), was.id).toEqual(place(was))

    await game.click(tempered.buttons.runesTab)
    const runes = await game.settled('Crafting', (c) => c.tab === 'runes' && c.items.some((i) => i.itemId === 'mithril_longsword@3'))
    await game.click(runes.items.find((i) => i.itemId === 'mithril_longsword@3')!)
    const sockets = await game.settled('Crafting', (c) => c.sockets.length === 2)
    expect(sockets.sockets.map((s) => s.rune)).toEqual([null, null])

    await game.click(sockets.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    const world = (await game.settled('World')).world
    // 30 gold and 8 mithril to forge, 60 and 8 to temper to Fine, then the full 90 and 12 for Masterwork.
    expect(world.stock.gold).toBe(500 - 30 - 60 - 90)
    expect(world.stock.mithril).toBe(40 - 8 - 8 - 12)
  })

  it('lists no Forge rows below workshop level 4 and says why', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 500, mithril: 3 }, undefined, { 'world.workshop': 3 })
    const camp = await enter(game)
    await game.click(facility(camp, 'workshop'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    await game.click((await game.settled('Crafting')).buttons.forgeTab)
    const low = await game.settled('Crafting', (c) => c.tab === 'forge')
    expect(low.forgeRows).toEqual([])
    expect(low.forgeHint).toBe('A level 4 workshop forges mithril, elderwood, wyvern-hide and mithrilweave.')
  })

  it('greys Forge it for a row the stock cannot pay, and the preview names the refusal and what the stock holds', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 500, mithril: 3 }, undefined, { 'world.workshop': 4 })
    const camp = await enter(game)
    await game.click(facility(camp, 'workshop'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'workshop')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['Crafting'], ['World'])
    await game.click((await game.settled('Crafting')).buttons.forgeTab)
    const listed = await game.settled('Crafting', (c) => c.tab === 'forge')
    const row = listed.forgeRows.find((r) => r.visible)!
    expect(row.refusal).toContain('more than the stock holds')
    await game.click(row)
    const chosen = await game.settled('Crafting', (c) => c.chosen === row.id)
    expect(chosen.preview).toContain('The stock holds 3 mithril.')
    expect(chosen.preview.at(-1)).toBe(row.refusal)
    expect(chosen.buttons.forge.enabled).toBe(false)
  })

  it('buys partners’ goods under the Market Hall’s Goods filter', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100 }, 5, { 'world.contacted': ['stonehollow'] })
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    expect(post.goodsButton.visible).toBe(true)
    await game.click(post.goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods')
    expect(goods.familyButtons).toEqual([])
    const row = goods.rows.find((r) => r.id === 'good:stonehollow:mithril')!
    expect(row.label).toBe('Mithril, from Stonehollow: 3 gold a unit')
    await game.click(row)
    const picked = await game.settled('TradingPost', (p) => p.selected === row.id)
    await game.click(picked.buttons.confirmAll)
    const bought = await game.settled('TradingPost', (p) => p.gold === 85)
    expect(bought.message).toBe('Bought 5 mithril for 15 gold.')
    // The map's header, dimmed behind the post, follows the stock at once.
    await game.settled('World', (w) => w.status.includes('gold 85'))
    await game.click(bought.buttons.confirm)
    await game.settled('TradingPost', (p) => p.gold === 82)
    await game.click(bought.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    expect((await game.settled('World')).world.stock.mithril).toBe(6)
  })

  it('keeps a refused good’s message clear of both buy buttons, once', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 4 }, 5, { 'world.contacted': ['stonehollow'] })
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    await game.click(post.goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods')
    expect(goods.details).toEqual([])
    const row = goods.rows.find((r) => r.id === 'good:stonehollow:mithril')!
    await game.click(row)
    const picked = await game.settled('TradingPost', (p) => p.selected === row.id)
    expect(picked.refusalBox).not.toBeNull()
    // The buttons are 32 high and 40 apart, stacked: the small buy above the large one.
    expect(picked.buttons.confirm.y).toBeLessThan(picked.buttons.confirmAll.y)
    const top = picked.buttons.confirm.y - (picked.buttons.confirmAll.y - picked.buttons.confirm.y) * 0.4
    expect(picked.refusalBox!.bottom).toBeLessThanOrEqual(top)
    await game.click(picked.buttons.confirmAll)
    const refused = await game.settled('TradingPost', (p) => p.message.includes('more than the stock holds'))
    expect(refused.refusalBox).toBeNull()
  })

  it('shows the Goods filter below the Market Hall with the post’s materials and the rumour, and no partner’s goods', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 100 }, 4, { 'world.contacted': ['stonehollow'] })
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    expect(post.goodsButton.visible).toBe(true)
    await game.click(post.goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods')
    expect(goods.rows.map((r) => r.id)).toEqual([...['iron', 'timber', 'peat', 'silver', 'stone', 'salt', 'copper', 'crystal'].map((m) => `post:${m}`), 'rumour'])
    expect(goods.rows.every((r) => r.visible)).toBe(true)
  })

  it('buys 15 stone at a level 1 post and raises the post to 2 with it', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 85 })
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    // The refusal names what the post sells (stage 13).
    expect(shown.refusal).toBe('It costs 40 gold, 15 stone, more than the stock holds. The trading post sells stone at 3 gold a unit.')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    await game.click(post.goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods')
    const row = goods.rows.find((r) => r.id === 'post:stone')!
    expect(row.label).toBe('Stone: 3 gold a unit')
    await game.click(row)
    const stone = await game.settled('TradingPost', (p) => p.selected === row.id)
    expect(stone.details[0]).toBe('The stock holds 0 stone.')
    for (const gold of [70, 55, 40]) {
      await game.click(stone.buttons.confirmAll)
      await game.settled('TradingPost', (p) => p.gold === gold)
    }
    const bought = await game.settled('TradingPost', (p) => p.details[0] === 'The stock holds 15 stone.')
    expect(bought.message).toBe('Bought 5 stone for 15 gold.')
    await game.click(bought.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    const back = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    expect(back.refusal).toBeNull()
    await game.click(back.buttons.improve)
    const raised = await game.settled('Encampment', (c) => facility(c, 'trading_post').level === 2)
    await game.click(raised.buttons.leave)
    await game.waitForScenes(['World'])
    const { stock } = (await game.settled('World')).world
    expect([stock.gold ?? 0, stock.stone ?? 0]).toEqual([0, 0])
  })

  it('sells a rumour at the post, and the map knows the nest it names', async () => {
    const game = await games.open()
    const home = await richAtHome(game, { gold: 100 })
    const before = home.world.sighted
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
    await game.click(shown.buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    const post = await game.settled('TradingPost')
    await game.click(post.goodsButton)
    const goods = await game.settled('TradingPost', (p) => p.filter.slot === 'goods')
    await game.click(goods.rows.find((r) => r.id === 'rumour')!)
    const rumour = await game.settled('TradingPost', (p) => p.selected === 'rumour')
    expect(rumour.buttons.confirmAll.visible).toBe(false)
    await game.click(rumour.buttons.confirm)
    const heard = await game.settled('TradingPost', (p) => p.gold === 90)
    expect(heard.message).toMatch(/^Travellers tell of .+ \(threat \d\), \d+ hexes [a-z-]+ of Oakvale\.$/)
    await game.click(heard.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    const { world } = await game.settled('World')
    const fresh = world.sighted.filter((id) => !before.includes(id))
    expect(fresh).toHaveLength(1)
    const nest = world.locations.find((l) => l.id === fresh[0])!
    expect(nest.kind).toBe('monsters')
    expect(heard.message).toContain(nest.name)
    // The map remembers the nest's hex as sight would: its blight, no longer unexplored.
    const index = boardIndex(world.board, nest.position)
    expect(world.seen[index]).toBe(world.blight[index])
    expect(world.seen[index]).not.toBe(UNEXPLORED)
  })

  it('crafts in the field from the map’s Craft button, a day passing', async () => {
    const game = await games.open()
    const home = await richAtHome(game, { gold: 20, iron: 20 })
    expect(home.buttons.craft.visible).toBe(true)
    await game.click(home.buttons.craft)
    await game.waitForScenes(['Crafting'], ['World'])
    const opened = await game.settled('Crafting')
    expect(opened.tier).toBe('field')
    // A new party has nothing with a socket: the Runes tab says which gear has them.
    await game.click(opened.buttons.runesTab)
    const runes = await game.settled('Crafting', (c) => c.tab === 'runes')
    expect(runes.items).toEqual([])
    expect(runes.itemsHint).toMatch(/^Nothing the party has takes a rune\. Sockets come on steel, ironwood, wolfhide and silk gear and anything finer, on Masterwork gear/)
    await game.click(runes.buttons.modifyTab)
    const bench = await game.settled('Crafting', (c) => c.tab === 'modify')
    await game.click(bench.items.find((item) => item.id === 'worn:0:mainHand')!)
    const sword = await game.settled('Crafting', (c) => c.selected === 'worn:0:mainHand')
    expect(sword.options.map((o) => o.id)).toEqual(['balanced1'])
    await game.click(sword.options[0])
    const chosen = await game.settled('Crafting', (c) => c.chosen === 'balanced1')
    await game.click(chosen.buttons.work)
    await game.waitForScenes(['World'])
    await game.skipStory()
    const after = await game.settled('World', (w) => w.message.includes('Balanced'))
    expect(after.world.turn).toBe(2)
    expect(after.world.stock).toMatchObject({ gold: 15, iron: 15 })
  })

  it('opens a route from the trading post’s Routes tab, and shows it raided when a nest is placed beside the road', async () => {
    const game = await games.open()
    await game.newGame()
    const typed = async (line: string) => {
      await game.page.locator('#yomi-debug input').fill(line)
      await game.press('Enter')
    }
    await game.press('Shift+Backquote')
    // Millbrook and Saltmere only: two rows, one page (the far partners would page the tab).
    await typed('contact millbrook')
    await typed('contact saltmere')
    await typed('facility trading_post 4')
    await typed('stock gold 100 timber 20')
    await game.waitFor('World', (w) => w.world.contacted.length === 2 && w.world.tradingPost === 4 && w.world.stock.gold === 100)
    await game.press('Escape')

    const goToTradingPost = async () => {
      const camp = await enter(game)
      await game.click(facility(camp, 'trading_post'))
      const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
      await game.click(shown.buttons.open)
      await game.waitForScenes(['TradingPost'], ['World'])
      return game.settled('TradingPost')
    }
    const post = await goToTradingPost()
    await game.click(post.buttons.routesTab)
    const tab = await game.settled('TradingPost', (p) => p.tab === 'routes')
    expect(tab.routes.map((r) => [r.partner, r.status])).toEqual([['millbrook', 'closed'], ['saltmere', 'closed']])
    expect(tab.routes[0].line).toMatch(/^Open a route to Millbrook: \d+ hexes, about \d+ gold every 5 days and 1 timber every 10, costs \d+ gold, 10 timber$/)
    expect(tab.routes[0].open).toMatchObject({ visible: true, enabled: true })
    // Two partners fit a page: no pager is drawn.
    expect(tab.buttons.prev.visible).toBe(false)
    expect(tab.buttons.next.visible).toBe(false)
    // The offer names the partner's good; the notes under the minimap give its condition (and why security is short, if it is).
    expect(tab.routes[0].line).toContain('and 1 timber every 10')
    expect(tab.routeNotes.at(-1)).toMatch(/^1 timber every 10 days while security is 50% or more/)
    // Every control lies inside the window: the frame is scaled to fit.
    for (const at of [tab.routes[0].open!, tab.buttons.buyTab, tab.buttons.sellTab, tab.buttons.routesTab, tab.buttons.close]) {
      expect(at.x).toBeGreaterThan(0)
      expect(at.x).toBeLessThan(1280)
      expect(at.y).toBeGreaterThan(0)
      expect(at.y).toBeLessThan(800)
    }
    const cost = Number(/costs (\d+) gold/.exec(tab.routes[0].line)![1])

    await game.click(tab.routes[0].open!)
    const opened = await game.settled('TradingPost', (p) => p.routes[0]?.status === 'open')
    expect(opened.message).toBe('A road is opened to Millbrook.')
    expect(opened.gold).toBe(100 - cost)
    expect(opened.routes[0].open).toBeNull()
    expect(opened.routes[0].line).toMatch(/^Millbrook road: security \d+%, about \d+ gold every 5 days$/)

    // The Market keeps one route: Saltmere's Open is faint but clickable, and says why, spending nothing.
    expect(opened.routes[1].open).toMatchObject({ visible: true, enabled: false })
    await game.click({ x: opened.routes[1].open!.x - 200, y: opened.routes[1].open!.y })
    const chosen = await game.settled('TradingPost', (p) => p.routes[1]?.selected === true)
    // Chosen but not yet clicked: the refusal shows under the minimap.
    expect(chosen.routeRefusal).toBe('The Market keeps 1 route open at most.')
    await game.click(opened.routes[1].open!)
    const refused = await game.settled('TradingPost', (p) => p.message === 'The Market keeps 1 route open at most.')
    // The refusal is told once: in the message, not again under the minimap.
    expect(refused.routeRefusal).toBeNull()
    expect(refused.gold).toBe(100 - cost)
    expect(refused.routes.map((r) => r.status)).toEqual(['open', 'closed'])

    await game.click(refused.buttons.close)
    await game.waitForScenes(['Encampment'], ['World'])
    await game.click((await game.settled('Encampment')).buttons.leave)
    await game.waitForScenes(['World'])
    const map = await game.settled('World')
    expect(map.world.routes).toHaveLength(1)
    // A nest two hexes from the road's far end: the partner's own neighbours' neighbours.
    const millbrook = PARTNERS.find((p) => p.id === 'millbrook')!.position
    const beside = hexNeighbors(hexNeighbors(millbrook)[0]).find((h) => !map.world.locations.some((l) => l.position.q === h.q && l.position.r === h.r))!
    const { col, row } = hexToOffset(beside)
    await game.press('Shift+Backquote')
    await typed(`spawn goblin_raid ${col} ${row}`)
    await game.waitFor('World', (w) => w.world.locations.some((l) => l.id.startsWith('spawn_') && l.position.q === beside.q && l.position.r === beside.r))
    await game.press('Escape')

    const again = await goToTradingPost()
    await game.click(again.buttons.routesTab)
    const raided = await game.settled('TradingPost', (p) => p.routes[0]?.status === 'raided')
    expect(raided.routes[0].line).toMatch(/pays nothing while raided\. Abandoned in \d+ days?\.$/)
  })

  it('pages the Routes tab once more than four partners are contacted, selecting the first row of the page turned to (stage 9 step 03)', async () => {
    const game = await games.open()
    await game.newGame()
    // Five partners before the far ones exist (step 05): three more, planted beside the world's own and contacted.
    const base = PARTNERS.find((p) => p.id === 'millbrook')!.position
    const extra = ['planted_1', 'planted_2', 'planted_3'].map((id, i) => ({
      id,
      kind: 'partner',
      name: id,
      position: { q: base.q - 1 - i, r: base.r + 3 },
      good: 'stone',
    }))
    await game.page.evaluate((planted) => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      const { world } = saved.game
      world.locations.push(...planted)
      world.contacted = ['millbrook', 'saltmere', ...planted.map((p) => p.id)]
      world.tradingPost = 4
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    }, extra)
    await game.resize(840, 560)
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    await game.click((await game.settled('TradingPost')).buttons.routesTab)
    const first = await game.settled('TradingPost', (p) => p.tab === 'routes' && p.routes.length > 0)
    expect(first.routes.map((r) => r.partner)).toEqual(['millbrook', 'saltmere', 'planted_1', 'planted_2'])
    expect(first.routes[0].selected).toBe(true)
    expect(first.buttons.prev.enabled).toBe(false)
    expect(first.buttons.next.enabled).toBe(true)
    // The pager sits under the four rows, clear of the message line and Close.
    expect(first.buttons.next.y).toBeGreaterThan(first.routes[3].open!.y)
    expect(first.buttons.next.y).toBeLessThan(first.routeStack?.messageTop ?? first.buttons.close.y)
    expect(first.buttons.next.y).toBeLessThan(first.buttons.close.y)

    await game.click(first.buttons.next)
    const second = await game.settled('TradingPost', (p) => p.routes[0]?.partner === 'planted_3')
    expect(second.routes.map((r) => [r.partner, r.selected])).toEqual([['planted_3', true]])
    expect(second.buttons.prev.enabled).toBe(true)
    expect(second.buttons.next.enabled).toBe(false)

    await game.click(second.buttons.prev)
    const back = await game.settled('TradingPost', (p) => p.routes.length === 4)
    expect(back.routes.map((r) => [r.partner, r.selected])).toEqual([['millbrook', true], ['saltmere', false], ['planted_1', false], ['planted_2', false]])
  })

  it('keeps the Routes tab\'s notes and refusal above the message line at 840 × 560, in the worst case (verification round 3)', async () => {
    const game = await games.open()
    const start = await game.newGame()
    const road = roadTo(start.world, 'saltmere')!
    const cols = start.world.board.cols
    const index = (i: number) => {
      const { col, row } = hexToOffset(road[i])
      return row * cols + col
    }
    // Saltmere's road: corrupted (explored) far out, blighted and tainted beyond it, so the offer is raided at once,
    // its security below 50% (the good's note "(not now)"), and with the stock spent on Millbrook's route, refused.
    const marks = [
      { index: index(15), level: 3 },
      ...[16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map((i) => ({ index: index(i), level: 2 })),
      ...[8, 9, 10, 11, 12, 13, 14, 26, 27].map((i) => ({ index: index(i), level: 1 })),
    ]
    await game.page.evaluate((planted) => {
      const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
      const { world } = saved.game
      world.contacted = ['millbrook', 'saltmere']
      world.tradingPost = 5
      world.stock = { gold: 27, timber: 10 }
      for (const { index, level } of planted) {
        world.blight[index] = level
        world.seen[index] = level
      }
      localStorage.setItem('yomi.save.1', JSON.stringify(saved))
    }, marks)
    await game.resize(840, 560)
    await game.click((await game.reload()).buttons.continue)
    await game.waitForScenes(['World'])
    const camp = await enter(game)
    await game.click(facility(camp, 'trading_post'))
    await game.click((await game.settled('Encampment', (c) => c.selected === 'trading_post')).buttons.open)
    await game.waitForScenes(['TradingPost'], ['World'])
    await game.click((await game.settled('TradingPost')).buttons.routesTab)
    const tab = await game.settled('TradingPost', (p) => p.tab === 'routes' && p.routes.length === 2)
    await game.click(tab.routes[0].open!)
    const opened = await game.settled('TradingPost', (p) => p.routes[0]?.status === 'open' || p.routes[0]?.status === 'raided')
    expect(opened.message).toBe('A road is opened to Millbrook.')
    await game.click({ x: opened.routes[1].open!.x - 150, y: opened.routes[1].open!.y })
    const worst = await game.settled('TradingPost', (p) => p.routes[1]?.selected === true)
    expect(worst.routes[1].line).toMatch(/Raided at once\.$/)
    expect(worst.routeRefusal).toMatch(/more than the stock holds/)
    expect(worst.routeNotes[0]).toMatch(/^Raided at once: the blight has overrun it \d+ hexes out\.$/)
    expect(worst.routeStack).not.toBeNull()
    expect(worst.routeStack!.bottom).toBeLessThan(worst.routeStack!.messageTop)
  })
})

/** From the encampment into the trading post, through its details. */
async function enterPost(game: Game, camp: EncampmentProbe) {
  await game.click(facility(camp, 'trading_post'))
  const shown = await game.settled('Encampment', (c) => c.selected === 'trading_post')
  await game.click(shown.buttons.open)
  await game.waitForScenes(['TradingPost'], ['World'])
  return game.settled('TradingPost')
}

describe('the party’s column in town', () => {
  const games = useGames()

  it('opens a hero’s panel over the encampment from a portrait and by C, and comes back to the facility shown with the change', async () => {
    const game = await games.open()
    const world = await richAtHome(game, undefined, undefined, { 'parties.0.members.0.skillPoints': 1 })
    let camp = await enter(game)
    expect(camp.party.map((portrait) => portrait.name)).toEqual(world.party.map((portrait) => portrait.name))
    expect(camp.party.map((portrait) => portrait.canAdvance)).toEqual([true, false, false])
    await game.click(facility(camp, 'shrine'))
    camp = await game.settled('Encampment', (c) => c.selected === 'shrine')

    // One click opens the panel at once, on the skills of a hero with a point to spend.
    await game.click(camp.party[0])
    await game.waitForScenes(['Inventory'], ['World', 'Encampment'])
    const skills = await game.settled('Inventory', (p) => p.tab === 'skills')
    expect(skills.party.map((member) => member.active)).toEqual([true, false, false])
    await game.click(Object.values(skills.skills).find((skill) => skill.canRaise)!)
    await game.settled('Inventory', (p) => p.skillPoints === 0)
    // Gear changes freely, the baggage the ground: the weapon in hand stowed.
    await game.press('i')
    const pack = await game.settled('Inventory', (p) => p.tab === 'inventory')
    expect(pack.exchangeButton.visible).toBe(false)
    const weapon = pack.equipment.mainHand.item!
    await game.click(pack.equipment.mainHand)
    await game.settled('Inventory', (p) => p.equipment.mainHand.item === null)

    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    const back = await game.settled('Encampment', (c) => !c.party[0].canAdvance)
    expect(back.selected).toBe('shrine')

    // C opens the panel again on the hero last shown, who is as the panel left them.
    await game.click(back.party[2])
    await game.waitForScenes(['Inventory'], ['World', 'Encampment'])
    await game.settled('Inventory', (p) => p.party[2].active)
    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    await game.settled('Encampment')
    await game.press('c')
    await game.waitForScenes(['Inventory'], ['World', 'Encampment'])
    expect((await game.settled('Inventory')).party.map((member) => member.active)).toEqual([false, false, true])
    await game.click((await game.settled('Inventory')).party[0])
    await game.press('i')
    const again = await game.settled('Inventory', (p) => p.party[0].active && p.tab === 'inventory')
    expect(again.equipment.mainHand.item).toBeNull()
    expect(again.backpack.map((slot) => slot.item)).toContain(weapon)
    await game.press('Escape')
    await game.waitForScenes(['Encampment'], ['World'])
    expect((await game.settled('Encampment')).selected).toBe('shrine')
  })

  it('opens a hero’s panel over the trading post, and comes back to the same tab, page and line, the change listed', async () => {
    const game = await games.open()
    const stock = { gold: 100, iron: 4, timber: 4, silver: 4, stone: 4, salt: 4, copper: 4, crystal: 4, peat: 4 }
    await richAtHome(game, stock)
    const post = await enterPost(game, await enter(game))
    expect(post.party).toHaveLength(3)
    await game.click(post.buttons.sellTab)
    const selling = await game.settled('TradingPost', (p) => p.tab === 'sell')
    expect(selling.rows.some((row) => row.id.startsWith('baggage:'))).toBe(false)
    // The materials come last, a page or more on.
    let turned = selling
    expect(turned.buttons.next.visible).toBe(true)
    while (!turned.rows.find((row) => row.id === 'material:salt')!.visible) {
      const first = turned.rows.find((row) => row.visible)!.id
      await game.click(turned.buttons.next)
      turned = await game.settled('TradingPost', (p) => p.rows.find((row) => row.visible)!.id !== first)
    }
    await game.click(turned.rows.find((row) => row.id === 'material:salt')!)
    const picked = await game.settled('TradingPost', (p) => p.selected === 'material:salt')

    // A portrait opens the panel; a pack item put in the baggage there is listed on the Sell tab after.
    await game.click(picked.party[1])
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('i')
    const pack = await game.settled('Inventory', (p) => p.tab === 'inventory' && p.party[1].active)
    expect(pack.ground).toEqual([])
    await game.drag(pack.backpack[0], pack.grids.ground)
    await game.settled('Inventory', (p) => p.ground.length === 1)
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    const back = await game.settled('TradingPost')
    expect(back).toMatchObject({ tab: 'sell', selected: 'material:salt' })
    expect(back.rows.some((row) => row.id === 'baggage:0')).toBe(true)
    expect(back.rows.find((row) => row.id === 'material:salt')!.visible).toBe(true)

    // C opens it on the hero last shown; closing keeps the post as it was.
    await game.press('c')
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    expect((await game.settled('Inventory')).party.map((member) => member.active)).toEqual([false, true, false])
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    const again = await game.settled('TradingPost')
    expect(again).toMatchObject({ tab: 'sell', selected: 'material:salt' })
    expect(again.rows.filter((row) => row.visible).map((row) => row.id)).toEqual(back.rows.filter((row) => row.visible).map((row) => row.id))

    // The Buy tab's filter is kept too.
    await game.click(again.buttons.buyTab)
    const buying = await game.settled('TradingPost', (p) => p.tab === 'buy')
    await game.click(buying.slotButtons.find((b) => b.slot === 'armor')!)
    await game.settled('TradingPost', (p) => p.filter.slot === 'armor')
    await game.press('c')
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    expect((await game.settled('TradingPost')).filter).toEqual({ slot: 'armor', family: null })
  })

  it('lays the encampment and the trading post out right of the column at 840 by 560 and at 1920 by 1080', async () => {
    const game = await games.open()
    await richAtHome(game)
    for (const [width, height] of [[840, 560], [1920, 1080]] as const) {
      await game.resize(width, height)
      const camp = await enter(game)
      expect(camp.party).toHaveLength(3)
      expect(camp.frameRect.x).toBeGreaterThanOrEqual(PARTY_PANEL_W)
      for (const portrait of camp.party) expect(portrait.x).toBeLessThan(camp.frameRect.x)
      expect(camp.frameRect.x + camp.frameRect.width).toBeLessThanOrEqual(width)
      // The whole header band is covered at every size, so no header line shows beside the frame.
      expect(camp.headerCover).toEqual({ x: 0, y: 0, width, height: HEADER_BOTTOM })
      const post = await enterPost(game, camp)
      expect(post.frameRect.x).toBeGreaterThanOrEqual(PARTY_PANEL_W)
      for (const portrait of post.party) expect(portrait.x).toBeLessThan(post.frameRect.x)
      expect(post.frameRect.x + post.frameRect.width).toBeLessThanOrEqual(width)
      expect(post.headerCover).toEqual({ x: 0, y: 0, width, height: HEADER_BOTTOM })
      await game.click(post.buttons.close)
      await game.waitForScenes(['Encampment'], ['World'])
      const camp2 = await game.settled('Encampment')
      await game.click(camp2.buttons.leave)
      await game.waitForScenes(['World'])
    }
  })
})

/** A new game whose party is made six by copies of its three heroes under new names (and `stock` planted, if given), reloaded and continued at the encampment. */
async function sixAtHome(game: Game, stock?: Record<string, number>) {
  await game.newGame()
  await game.page.evaluate((stock) => {
    const saved = JSON.parse(localStorage.getItem('yomi.save.1')!)
    const members = saved.game.parties[0].members
    for (const [i, name] of ['Edric', 'Fenna', 'Garran'].entries()) members.push({ ...structuredClone(members[i]), name })
    if (stock) saved.game.world.stock = stock
    localStorage.setItem('yomi.save.1', JSON.stringify(saved))
  }, stock)
  const menu = await game.reload()
  await game.click(menu.buttons.continue)
  await game.waitForScenes(['World'])
  return game.settled('World')
}

describe('the trading post’s sale queue', () => {
  const games = useGames()

  /** The trading post's Sell tab. */
  async function sellTab(game: Game) {
    const post = await enterPost(game, await enter(game))
    await game.click(post.buttons.sellTab)
    return game.settled('TradingPost', (p) => p.tab === 'sell')
  }

  it('queues worn and carried gear, sells it all at once, and asks once before selling what is worn', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 10 }, undefined, { 'parties.0.baggage': ['iron_sword'] })
    let post = await sellTab(game)
    const hero = post.party[0].name
    const worn = post.rows.find((row) => row.id === 'worn:0:mainHand')!
    expect(worn).toMatchObject({ kind: 'item', worn: hero, owner: `worn by ${hero}` })
    const baggage = post.rows.find((row) => row.id === 'baggage:0')!
    expect(baggage).toMatchObject({ worn: null, owner: 'baggage' })

    await game.click(worn)
    post = await game.settled('TradingPost', (p) => p.queue.length === 1)
    await game.click(post.rows.find((row) => row.id === 'baggage:0')!)
    post = await game.settled('TradingPost', (p) => p.queue.length === 2)
    expect(post.queue.map((q) => [q.key, q.wearer])).toEqual([['worn:0:mainHand', hero], ['baggage:0', null]])
    expect(post.queueTotal).toBe(worn.price + baggage.price)
    expect(post.rows.some((row) => row.id === 'baggage:0' || row.id === 'worn:0:mainHand')).toBe(false)
    // A click on a queued line puts it back in the list.
    await game.click(post.queue[1])
    post = await game.settled('TradingPost', (p) => p.queue.length === 1)
    expect(post.rows.find((row) => row.id === 'baggage:0')!.visible).toBe(true)
    await game.click(post.rows.find((row) => row.id === 'baggage:0')!)
    post = await game.settled('TradingPost', (p) => p.queue.length === 2)

    await game.click(post.buttons.sellQueue)
    post = await game.settled('TradingPost', (p) => p.saleWarning !== null)
    expect(post.saleWarning).toEqual([`${hero} loses the ${worn.label}.`])
    expect(post.buttons.sellQueue.visible).toBe(false)
    await game.click(post.buttons.saleBack)
    post = await game.settled('TradingPost', (p) => p.saleWarning === null)
    expect(post.queue.map((q) => q.key)).toEqual(['worn:0:mainHand', 'baggage:0'])
    expect(post.gold).toBe(10)
    // Esc goes back too.
    await game.click(post.buttons.sellQueue)
    await game.settled('TradingPost', (p) => p.saleWarning !== null)
    await game.press('Escape')
    post = await game.settled('TradingPost', (p) => p.saleWarning === null)
    expect(post.queue).toHaveLength(2)

    await game.click(post.buttons.sellQueue)
    post = await game.settled('TradingPost', (p) => p.saleWarning !== null)
    await game.click(post.buttons.saleConfirm)
    post = await game.settled('TradingPost', (p) => p.queue.length === 0)
    const total = worn.price + baggage.price
    expect(post.gold).toBe(10 + total)
    expect(post.message).toBe(`Sold 2 items for ${total} gold.`)
    expect(await game.page.evaluate(() => window.__yomi!.audioLog().map((entry) => entry.cue))).toContain('world.coins')

    // The hero's hand is empty in the character panel.
    await game.click(post.party[0])
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('i')
    const pack = await game.settled('Inventory', (p) => p.tab === 'inventory')
    expect(pack.equipment.mainHand.item).toBeNull()
  })

  it('sells a queue of carried gear only at once, with no warning', async () => {
    const game = await games.open()
    await richAtHome(game, { gold: 10 })
    let post = await sellTab(game)
    await game.click(post.sellFilters.find((b) => typeof b.filter === 'object' && b.filter.member === 1)!)
    post = await game.settled('TradingPost', (p) => typeof p.sellFilter === 'object')
    const packed = post.rows.filter((row) => row.id.startsWith('pack:1:')).slice(0, 2)
    for (const [i, row] of packed.entries()) {
      await game.click(post.rows.find((r) => r.id === row.id)!)
      post = await game.settled('TradingPost', (p) => p.queue.length === i + 1)
    }
    await game.click(post.buttons.sellQueue)
    post = await game.settled('TradingPost', (p) => p.queue.length === 0)
    expect(post.saleWarning).toBeNull()
    expect(post.gold).toBe(10 + packed[0].price + packed[1].price)
    expect(post.message).toBe(`Sold 2 items for ${packed[0].price + packed[1].price} gold.`)
  })

  it('keeps the tab, filter and queue across the character panel, less a queued item moved there', async () => {
    const game = await games.open()
    await richAtHome(game)
    let post = await sellTab(game)
    await game.click(post.sellFilters.find((b) => typeof b.filter === 'object' && b.filter.member === 1)!)
    post = await game.settled('TradingPost', (p) => typeof p.sellFilter === 'object')
    await game.click(post.rows.find((row) => row.id === 'pack:1:0')!)
    post = await game.settled('TradingPost', (p) => p.queue.length === 1)
    await game.click(post.rows.find((row) => row.id === 'pack:1:1')!)
    post = await game.settled('TradingPost', (p) => p.queue.length === 2)

    // The first queued item goes to the baggage in the panel.
    await game.click(post.party[1])
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('i')
    const pack = await game.settled('Inventory', (p) => p.tab === 'inventory' && p.party[1].active)
    await game.drag(pack.backpack[0], pack.grids.ground)
    await game.settled('Inventory', (p) => p.ground.length === 1)
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    post = await game.settled('TradingPost')
    expect(post).toMatchObject({ tab: 'sell', sellFilter: { member: 1 }, message: 'The sale lost 1 item that moved.' })
    expect(post.queue.map((q) => q.key)).toEqual(['pack:1:1'])
  })

  it('shows a gear line’s details in a pane while it is hovered, and draws no more for it', async () => {
    const game = await games.open()
    await richAtHome(game)
    let post = await sellTab(game)
    const line = post.rows.find((row) => row.id === 'worn:0:mainHand')!
    await game.hover(line)
    post = await game.settled('TradingPost', (p) => p.hoverDetails !== null)
    expect(post.hoverDetails![0]).toBe(line.label)
    expect(post.hoverDetails![1]).toBe(`worn by ${post.party[0].name}`)
    expect(post.hoverDetails!.at(-1)).toBe(`Fetches ${line.price} gold.`)
    // No render loop: the frames go on, and what the probe shows stays put.
    const shown = JSON.stringify(post)
    await game.hover({ x: line.x + 1, y: line.y })
    expect(JSON.stringify(await game.settled('TradingPost'))).toBe(shown)
    // Off the line, the pane goes.
    await game.hover({ x: post.frameRect.x + post.frameRect.width / 2, y: post.frameRect.y + 10 })
    expect((await game.settled('TradingPost')).hoverDetails).toBeNull()
    // A queued line has the pane too.
    await game.click(line)
    post = await game.settled('TradingPost', (p) => p.queue.length === 1)
    await game.hover(post.queue[0])
    expect((await game.settled('TradingPost', (p) => p.hoverDetails !== null)).hoverDetails!.at(-1)).toBe(`Fetches ${line.price} gold.`)
  })

  it('fits ten filters, a paged queue and a long warning above Sell all and the message at 840 by 560', async () => {
    const game = await games.open()
    await sixAtHome(game)
    await game.resize(840, 560)
    let post = await sellTab(game)
    const frame = post.frameRect
    expect(post.sellFilters).toHaveLength(10)
    for (const button of post.sellFilters) {
      expect(button.x - button.width! / 2).toBeGreaterThanOrEqual(frame.x)
      expect(button.x + button.width! / 2).toBeLessThanOrEqual(frame.x + frame.width)
    }
    for (const [a, b] of post.sellFilters.slice(0, -1).map((button, i) => [button, post.sellFilters[i + 1]])) {
      expect(a.x + a.width! / 2).toBeLessThan(b.x - b.width! / 2)
    }

    // Seven worn items: six queue lines on a page, the pager and the total above Sell all.
    for (let n = 0; n < 7; n++) {
      const worn = post.rows.find((row) => row.visible && row.worn !== null)
      if (!worn) {
        const first = post.rows.find((row) => row.visible)!.id
        await game.click(post.buttons.next)
        post = await game.settled('TradingPost', (p) => p.rows.find((row) => row.visible)!.id !== first)
        n--
        continue
      }
      await game.click(worn)
      post = await game.settled('TradingPost', (p) => p.queue.length === n + 1)
    }
    expect(post.queue.filter((q) => q.visible)).toHaveLength(6)
    expect(post.buttons.queueNext).toMatchObject({ visible: true, enabled: true })
    const sellTop = post.buttons.sellQueue.y - 16
    const lastLine = post.queue.filter((q) => q.visible).at(-1)!
    expect(lastLine.y + 15).toBeLessThan(post.buttons.queueNext.y - 10)
    expect(post.buttons.queueNext.y + 10).toBeLessThan(post.queueTotalBox!.top)
    expect(post.queueTotalBox!.bottom).toBeLessThan(sellTop)
    expect(post.buttons.sellQueue.y + 16).toBeLessThan(post.messageTop)
    await game.click(post.buttons.queueNext)
    post = await game.settled('TradingPost', (p) => p.queue.at(-1)!.visible)
    expect(post.queue.filter((q) => q.visible)).toHaveLength(1)

    // The warning names six and "…and 1 more.", above Back and Sell.
    await game.click(post.buttons.sellQueue)
    post = await game.settled('TradingPost', (p) => p.saleWarning !== null)
    expect(post.saleWarning).toHaveLength(7)
    expect(post.saleWarning!.at(-1)).toBe('…and 1 more.')
    expect(post.queueTotalBox!.bottom).toBeLessThan(post.buttons.saleConfirm.y - 16)
    expect(post.buttons.saleConfirm.y + 16).toBeLessThan(post.messageTop)
  })

  for (const [width, height] of [[840, 560], [1920, 1080]] as const) {
    it(`shows every Sell filter's label whole with six heroes at ${width} by ${height}`, async () => {
      const game = await games.open()
      await sixAtHome(game)
      await game.resize(width, height)
      const post = await sellTab(game)
      expect(post.sellFilters.map((b) => b.label)).toEqual(['All', 'Baggage', ...post.party.map((p) => p.name), 'Materials', 'Runes'])
      const frame = post.frameRect
      for (const button of post.sellFilters) {
        expect(button.label.endsWith('…')).toBe(false)
        expect(button.x - button.width! / 2).toBeGreaterThanOrEqual(frame.x)
        expect(button.x + button.width! / 2).toBeLessThanOrEqual(frame.x + frame.width)
      }
    })
  }
})

describe('buying at the trading post for a member', () => {
  const games = useGames()

  /** The trading post's Buy tab, the Iron Longsword's line selected. */
  async function swordPicked(game: Game) {
    const post = await enterPost(game, await enter(game))
    await game.click(post.rows.find((row) => row.id === 'iron_sword')!)
    return game.settled('TradingPost', (p) => p.selected === 'iron_sword')
  }

  const cues = (game: Game) => game.page.evaluate(() => window.__yomi!.audioLog().map((entry) => entry.cue))

  it('buys a sword into the second hero’s pack, puts it on with Equip it, and goes on buying', async () => {
    const game = await games.open()
    await richAtHome(game)
    let post = await swordPicked(game)
    expect(post.recipients.map((b) => b.id)).toEqual([0, 1, 2, 'baggage'])
    const hero = post.party[1].name
    await game.click(post.recipients.find((b) => b.id === 1)!)
    post = await game.settled('TradingPost', (p) => p.recipient === 1)
    expect(post.wornStrip?.member).toBe(1)
    expect(post.wornStrip?.cells.map((c) => c.slot)).toEqual(['head', 'neck', 'armor', 'cloak', 'mainHand', 'offHand', 'gloves', 'belt', 'boots', 'ring1', 'ring2'])
    expect(post.wornStrip?.cells.filter((c) => c.marked).map((c) => c.slot)).toEqual(['mainHand'])
    expect(post.details[0]).toMatch(new RegExp(`^${hero} wears (the .+|nothing there):$`))

    await game.click(post.buttons.confirm)
    post = await game.settled('TradingPost', (p) => p.gold === 88)
    expect(post.message).toBe(`Bought the Iron Longsword for 12 gold. It is in ${hero}'s pack.`)
    expect(post.offer).toMatch(/^pack:1:\d+$/)
    expect(post.buttons.equip).toMatchObject({ visible: true, enabled: true })

    await game.click(post.buttons.equip)
    post = await game.settled('TradingPost', (p) => p.offer === null)
    expect(await cues(game)).toContain('ui.gear')
    expect(post.message).toMatch(new RegExp(`^${hero} wears the Iron Longsword now`))
    expect(post.wornStrip?.cells.find((c) => c.slot === 'mainHand')?.itemId).toBe('iron_sword')
    expect(post.details).toContain(`${hero} wears the Iron Longsword:`)
    expect(post.buttons.equip.visible).toBe(false)
    expect(post.selected).toBe('iron_sword')

    await game.click(post.buttons.confirm)
    post = await game.settled('TradingPost', (p) => p.gold === 76)
    expect(post.message).toBe(`Bought the Iron Longsword for 12 gold. It is in ${hero}'s pack.`)
    expect(post.buttons.equip.visible).toBe(true)

    // The pick is kept across a filter and a round trip through the Sell tab.
    await game.click(post.slotButtons.find((b) => b.slot === 'armor')!)
    post = await game.settled('TradingPost', (p) => p.filter.slot === 'armor')
    expect(post.recipient).toBe(1)
    await game.click(post.buttons.sellTab)
    post = await game.settled('TradingPost', (p) => p.tab === 'sell')
    await game.click(post.buttons.buyTab)
    post = await game.settled('TradingPost', (p) => p.tab === 'buy')
    expect(post.recipient).toBe(1)
    expect(post.wornStrip?.member).toBe(1)
  })

  it('greys Buy for a full pack, and a click says why', async () => {
    const game = await games.open()
    await richAtHome(game, undefined, undefined, { 'parties.0.members.0.backpack': Array(12).fill('iron_dagger') })
    const post = await swordPicked(game)
    expect(post.buttons.confirm).toMatchObject({ visible: true, enabled: false })
    await game.click(post.buttons.confirm)
    const refused = await game.settled('TradingPost', (p) => p.message !== '')
    expect(refused.message).toBe(`${post.party[0].name}'s pack is full.`)
    expect(refused.gold).toBe(100)
    expect((await cues(game)).at(-1)).toBe('ui.error')
  })

  it('keeps the recipient across the character panel, and ends the offer of an item moved there', async () => {
    const game = await games.open()
    await richAtHome(game)
    let post = await swordPicked(game)
    await game.click(post.recipients.find((b) => b.id === 1)!)
    post = await game.settled('TradingPost', (p) => p.recipient === 1)
    await game.click(post.buttons.confirm)
    post = await game.settled('TradingPost', (p) => p.offer !== null)
    const index = Number(post.offer!.split(':')[2])

    await game.click(post.party[1])
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('i')
    const pack = await game.settled('Inventory', (p) => p.tab === 'inventory' && p.party[1].active)
    await game.drag(pack.backpack[index], pack.grids.ground)
    await game.settled('Inventory', (p) => p.ground.length === 1)
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    post = await game.settled('TradingPost')
    // The offer ended with its item moved, and the message no longer says it is in the pack.
    expect(post).toMatchObject({ recipient: 1, offer: null, selected: 'iron_sword', message: '' })
    expect(post.buttons.equip.visible).toBe(false)
  })

  it('buys for the hero whose portrait was last opened in the shop, the picker still choosing', async () => {
    const game = await games.open()
    await richAtHome(game)
    let post = await swordPicked(game)
    expect(post.recipient).toBe(0)
    const third = post.party[2].name

    await game.click(post.party[2])
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    post = await game.settled('TradingPost', (p) => p.recipient === 2)
    expect(post.wornStrip?.member).toBe(2)
    expect(post.details[0]).toMatch(new RegExp(`^${third} wears`))

    // The picker still chooses; C opens the panel on the hero last shown, and the recipient follows it back.
    await game.click(post.recipients.find((b) => b.id === 'baggage')!)
    post = await game.settled('TradingPost', (p) => p.recipient === 'baggage')
    await game.press('c')
    await game.waitForScenes(['Inventory'], ['World', 'TradingPost'])
    await game.press('Escape')
    await game.waitForScenes(['TradingPost'], ['World'])
    post = await game.settled('TradingPost', (p) => p.recipient === 2)
    await game.click(post.buttons.confirm)
    post = await game.settled('TradingPost', (p) => p.gold === 88)
    expect(post.message).toBe(`Bought the Iron Longsword for 12 gold. It is in ${third}'s pack.`)
  })

  for (const [width, height] of [[840, 560], [1920, 1080]] as const) {
    it(`fits six heroes and Baggage, a long comparison, a two-line refusal and Equip it in the Buy details at ${width} by ${height}`, async () => {
      const game = await games.open()
      const price = buyPrice(IRON_GREATSWORD)!
      await sixAtHome(game, { gold: price + Math.floor(price / 2) })
      await game.resize(width, height)
      let post = await enterPost(game, await enter(game))
      const scale = post.frameRect.width / 720
      const frame = post.frameRect
      const strip = (p: typeof post) => {
        // Between the pager (or the list) and the message line.
        const pagerBottom = p.buttons.prev.visible ? p.buttons.prev.y + 13 * scale : Math.max(...p.rows.filter((r) => r.visible).map((r) => r.y + 12 * scale))
        for (const cell of p.wornStrip!.cells) {
          expect(cell.y - 10 * scale).toBeGreaterThanOrEqual(pagerBottom)
          expect(cell.y + 10 * scale).toBeLessThanOrEqual(p.messageTop)
          expect(cell.x - 10 * scale).toBeGreaterThanOrEqual(frame.x)
        }
      }
      strip(post)
      await game.click(post.familyButtons.find((b) => b.family === 'greatsword')!)
      post = await game.settled('TradingPost', (p) => p.filter.family === 'greatsword')
      await game.click(post.rows.find((row) => row.id === 'iron_greatsword')!)
      post = await game.settled('TradingPost', (p) => p.selected === 'iron_greatsword')
      expect(post.recipients).toHaveLength(7)
      // Brenna falls short of the greatsword's strength: that line survives every cut, beside the header and the price.
      await game.click(post.recipients.find((b) => b.id === 1)!)
      post = await game.settled('TradingPost', (p) => p.recipient === 1)
      const shortfall = post.details.find((line) => line.startsWith('Strength:'))!
      expect(shortfall).toContain('you have')
      expect(post.previewBox!.lines.some((line) => line.startsWith(shortfall))).toBe(true)
      await game.click(post.buttons.confirm)
      post = await game.settled('TradingPost', (p) => p.offer !== null && p.refusalBox !== null)
      expect(post.buttons.equip.visible).toBe(true)
      // The preview runs from under the picker to above the refusal, which wraps to two lines above Equip it.
      expect(post.refusalBox!.bottom - post.refusalBox!.top).toBeGreaterThan(20 * scale)
      expect(post.previewBox!.bottom).toBeLessThanOrEqual(post.refusalBox!.top)
      expect(post.refusalBox!.bottom).toBeLessThanOrEqual(post.buttons.equip.y - 16 * scale)
      expect(post.buttons.equip.y + 16 * scale).toBeLessThanOrEqual(post.buttons.confirm.y - 16 * scale)
      const pickerBottom = Math.max(...post.recipients.map((b) => b.y + 10 * scale))
      expect(post.previewBox!.top).toBeGreaterThanOrEqual(pickerBottom)
      for (const button of post.recipients) {
        expect(button.x - 37 * scale).toBeGreaterThanOrEqual(frame.x)
        expect(button.x + 37 * scale).toBeLessThanOrEqual(frame.x + frame.width)
        expect(button.y - 10 * scale).toBeGreaterThanOrEqual(frame.y)
      }
      expect(post.details.at(-1)).toBe(`Costs ${price} gold.`)
      expect(post.previewBox!.lines[0]).toBe(post.details[0])
      expect(post.previewBox!.lines.some((line) => line.startsWith(shortfall))).toBe(true)
      expect(post.previewBox!.lines.at(-1)).toBe(`Costs ${price} gold.`)
      strip(post)
    })
  }
})
