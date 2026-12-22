import { describe, expect, it } from 'vitest'
import { koboldScouts } from '../src/game/encounters.ts'
import { partyFighters, readyMadeParty } from '../src/game/party.ts'
import { blightTiles } from '../src/scenes/blightTiles.ts'
import { HEADER_BOTTOM } from '../src/scenes/partyPanel.ts'
import { WORLD_LAYOUT } from '../src/scenes/boardGeometry.ts'
import { RAIDERS, battleHexOnScreen, useGames, type Game } from './driver.ts'

/** Types a line at the open console and presses Enter. */
async function command(game: Game, line: string): Promise<void> {
  await game.page.locator('#yomi-debug input').fill(line)
  await game.press('Enter')
}

describe('the debug console', () => {
  const games = useGames()

  it('opens with ~ over the world map, runs commands that change the map, and keeps keys from the game', async () => {
    const game = await games.open()
    await game.newGame()
    const console = game.page.locator('#yomi-debug')
    await game.press('Shift+Backquote')
    await expect.poll(() => console.isVisible()).toBe(true)

    await command(game, 'help')
    await expect.poll(() => console.textContent()).toContain('goto <col> <row>')
    await command(game, 'stock gold 30 stone 5 iron 7')
    await game.waitFor('World', (w) => w.world.stock.gold === 30 && w.world.stock.stone === 5 && w.world.stock.iron === 7)
    await command(game, 'blight 2')
    await expect.poll(() => console.textContent()).toContain('blight level 2')

    // C would open the character panel, were the console not taking every key.
    await game.press('KeyC')
    await game.waitForScenes(['World'])

    await game.press('Escape')
    await expect.poll(() => console.isVisible()).toBe(false)
    await game.press('Backquote')
    await expect.poll(() => console.isVisible()).toBe(true)
    await game.press('Shift+Backquote')
    await expect.poll(() => console.isVisible()).toBe(false)
  })

  it('reads a battle, and refuses to change the game there', async () => {
    const game = await games.open()
    await game.enterBattle()
    await game.press('Shift+Backquote')
    const output = game.page.locator('#yomi-debug .debug-output')
    await command(game, 'units')
    await expect.poll(() => output.textContent()).toContain('Round 1')
    await command(game, 'heal')
    await expect.poll(() => output.textContent()).toContain('only on the world map')
  })

  it('reveals the 140 × 72 map in blight tiles, gives the far partners their own sprites and spawns a nest only inside its band', async () => {
    const game = await games.open()
    const start = await game.newGame()
    expect(start.blightTiles.size).toBeLessThanOrEqual(2048)
    expect(start.blightTiles.count).toBe(blightTiles(start.world.board, WORLD_LAYOUT).length)
    await game.press('Shift+Backquote')
    const output = game.page.locator('#yomi-debug .debug-output')
    await command(game, 'reveal')
    await command(game, 'locations all')
    await expect.poll(() => output.textContent()).toContain('stonehollow')
    const revealed = await game.waitFor('World', (w) => w.world.seen.every((level) => level !== -1))
    expect(revealed.blightTiles.size).toBeLessThanOrEqual(2048)
    expect(revealed.blightTiles.growths).toBeGreaterThan(0)
    const sprites = Object.fromEntries(revealed.partners.map((p) => [p.id, p.sprite]))
    expect(sprites).toMatchObject({ stonehollow: 'map_partner_hold', elder_glade: 'map_partner_glade', emberwatch: 'map_partner_pass' })

    await command(game, 'spawn bandit_company 12 36')
    await expect.poll(() => output.textContent()).toContain('bandit_company is fought at threats')
    expect((await game.waitFor('World')).world.locations.some((l) => l.id.startsWith('spawn_'))).toBe(false)
    await command(game, 'spawn bandit_company 80 36')
    const placed = await game.waitFor('World', (w) => w.world.locations.some((l) => l.id.startsWith('spawn_')))
    expect(placed.world.locations.find((l) => l.id.startsWith('spawn_'))).toMatchObject({ encounter: 'bandit_company', threat: 9 })
  })

  it('fights any encounter at any threat from the world map, clearing nothing and taking no loot', async () => {
    const game = await games.open()
    const before = await game.newGame()
    await game.press('Shift+Backquote')
    await command(game, 'fight kobold_scouts 2')
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    const expected = koboldScouts(partyFighters(readyMadeParty()), 2).setup.units.filter((u) => u.side === 'enemy')
    const enemies = battle.state.units.filter((u) => u.side === 'enemy')
    expect(enemies.map((u) => [u.id, u.maxHp])).toEqual(expected.map((u) => [u.id, u.stats.maxHp]))
    // Never saved mid-battle: the slot still holds the world map's save, with no battle in it.
    const saved = await game.page.evaluate(() => localStorage.getItem('yomi.save.1'))
    expect(saved).not.toBeNull()
    expect(JSON.parse(saved!).battle).toBeNull()

    const over = await game.fightBattle()
    expect(over.state.winner).toBe('player')
    expect(over.result.some((line) => /^\+\d+ XP/.test(line))).toBe(true)
    expect(over.result.some((line) => line.startsWith('Found:'))).toBe(false)

    await game.click(over.buttons.result)
    await game.waitForScenes(['World'])
    const after = await game.waitFor('World')
    expect(after.world.locations.map((l) => l.id)).toEqual(before.world.locations.map((l) => l.id))
    expect(after.world.blight).toEqual(before.world.blight)
  })

  it('puts the death chance on the Auto button of a deadly battle, and the button fits at the least window size (R6)', async () => {
    const game = await games.open()
    await game.resize(840, 560)
    await game.newGame()
    await game.press('Shift+Backquote')
    await command(game, 'fight source_guardians 5')
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const ready = await game.waitFor('Battle', (b) => b.playerControl && b.forecast !== null)
    expect(ready.forecast!.heroLost).toBeGreaterThan(0)
    expect(ready.autoLabel).toMatch(/^Auto \(.+, dies (>95%|\d+%)\)$/)
    // The row holds: Auto is wide enough for its label, clear of End Turn, and inside the window.
    const { auto, endTurn } = ready.buttons
    expect(auto.width!).toBeGreaterThanOrEqual(ready.autoLabel.length * 10)
    expect(auto.x - auto.width! / 2).toBeGreaterThanOrEqual(endTurn.x + endTurn.width! / 2)
    expect(auto.x + auto.width! / 2).toBeLessThanOrEqual(840)
  })

  it('keeps Scout, Wait and Attack where they are as the estimate grows to its widest label (S17-A5)', async () => {
    const game = await games.open()
    await game.resize(840, 560)
    await game.newGame()
    await game.travelTo(RAIDERS.position)
    const ready = await game.waitFor('World', (w) => w.forecast !== null)
    expect(ready.autoLabel).not.toContain('dies')
    await game.press('Shift+Backquote')
    await command(game, 'hp 1 all')
    await game.press('Escape')
    const deadly = await game.waitFor('World', (w) => w.forecast !== null && w.autoLabel.includes('dies'))
    expect(deadly.buttons.autoResolve.width!).toBeGreaterThan(ready.buttons.autoResolve.width!)
    for (const name of ['scout', 'wait', 'attack'] as const) expect(deadly.buttons[name].x).toBe(ready.buttons[name].x)
    expect(ready.buttons.scout.x - ready.buttons.scout.width! / 2).toBeGreaterThanOrEqual(80)
    expect(deadly.buttons.autoResolve.x + deadly.buttons.autoResolve.width! / 2).toBeLessThanOrEqual(840)
  })

  it('keeps the world Auto-resolve button clear of its neighbours and inside the window at the least size, even with the longest label (R6)', async () => {
    const game = await games.open()
    await game.resize(840, 560)
    await game.newGame()
    await game.travelTo(RAIDERS.position)
    await game.press('Shift+Backquote')
    await command(game, 'hp 1 all')
    await game.press('Escape')
    const deadly = await game.waitFor('World', (w) => w.forecast !== null && w.autoLabel.includes('dies'))
    expect(deadly.autoLabel).toMatch(/^Auto-resolve \(win .+, a hero dies (>95%|\d+%)\)$/)
    // The row as laid out: in order, 12 px or more apart, and inside the window right of the party column (80 px).
    const { scout, wait, attack, autoResolve } = deadly.buttons
    const row = [scout, wait, attack, autoResolve].filter((b) => b.visible)
    for (const [a, b] of row.slice(1).map((b, i) => [row[i], b] as const)) expect(b.x - b.width! / 2).toBeGreaterThanOrEqual(a.x + a.width! / 2 + 12)
    expect(row[0].x - row[0].width! / 2).toBeGreaterThanOrEqual(80)
    expect(autoResolve.x + autoResolve.width! / 2).toBeLessThanOrEqual(840)
    // The longest label there can be ("Auto-resolve (win >95%, a hero dies >95%)", 10 px a letter and 24 over) still fits beside the rest.
    const widest = 'Auto-resolve (win >95%, a hero dies >95%)'.length * 10 + 24
    const others = [scout, wait, attack].filter((b) => b.visible).reduce((sum, b) => sum + b.width!, 0)
    expect(others + widest + 12 * (row.length - 1)).toBeLessThanOrEqual(840 - 80)
  })

  it('names the heroes at risk and the heroes lost on average in a deadly battle\'s hover, and the hint fits at the least window size', async () => {
    const game = await games.open()
    await game.resize(840, 560)
    await game.newGame()
    await game.press('Shift+Backquote')
    await command(game, 'fight source_guardians 5')
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const ready = await game.waitFor('Battle', (b) => b.playerControl && b.forecast !== null)
    await game.hover(ready.buttons.auto)
    const hovered = await game.settled('Battle', (b) => b.hint.startsWith('Estimate from'))
    const heroes = hovered.state.units.filter((u) => u.side === 'player').map((u) => u.name)
    expect(heroes.some((name) => hovered.hint.includes(`${name} `))).toBe(true)
    expect(hovered.hint).toMatch(/heroes lost on average\./)
    const { x, y, width, height } = hovered.hintBounds
    expect(x).toBeGreaterThanOrEqual(0)
    expect(x + width).toBeLessThanOrEqual(840)
    // The header is 18 px taller in a window this narrow.
    expect(y + height).toBeLessThanOrEqual(HEADER_BOTTOM + 18)
  })

  it('names the heroes at risk and the heroes lost on average in the world tooltip, inside the window at the least size', async () => {
    const game = await games.open()
    await game.resize(840, 560)
    await game.newGame()
    await game.travelTo(RAIDERS.position)
    await game.press('Shift+Backquote')
    await command(game, 'hp 1 all')
    await game.press('Escape')
    const deadly = await game.waitFor('World', (w) => w.forecast !== null && w.autoLabel.includes('dies'))
    await game.hover(deadly.buttons.autoResolve)
    const hovered = await game.waitFor('World', (w) => w.forecastTip !== null)
    expect(readyMadeParty().some((member) => hovered.forecastTipText.includes(`${member.name} `))).toBe(true)
    expect(hovered.forecastTipText).toMatch(/heroes lost on average\./)
    const tip = hovered.forecastTip!
    expect(tip.x).toBeGreaterThanOrEqual(0)
    expect(tip.y).toBeGreaterThanOrEqual(0)
    expect(tip.x + tip.width).toBeLessThanOrEqual(840)
    expect(tip.y + tip.height).toBeLessThanOrEqual(hovered.buttons.autoResolve.y)
  })

  it('shows a foe with abilities its ability list on hover, and nothing over a hero, through the foe\'s turn', async () => {
    const game = await games.open()
    await game.newGame()
    await game.press('Shift+Backquote')
    await command(game, 'fight troll_lair 4')
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    const troll = battle.state.units.find((u) => u.side === 'enemy' && u.abilities?.includes('troll_claws'))!
    const hero = battle.state.units.find((u) => u.side === 'player')!

    await game.hover(battleHexOnScreen(battle, troll.position))
    await game.waitFor('Battle', (b) => b.foeInfo.length === 5)
    expect((await game.waitFor('Battle')).foeInfo).toEqual(['Troll', `HP ${troll.hp} / ${troll.maxHp}`, `Armour class ${troll.ac}${(troll.resistance ?? 0) > 0 ? `, resistance ${troll.resistance}` : ''}`, 'Claws: ready', '  claw 1d4+3, claw 1d4+3'])
    await game.hover(battleHexOnScreen(battle, hero.position))
    await game.waitFor('Battle', (b) => b.foeInfo.length === 0)
    // Moving from a foe onto a control clears the panel too.
    await game.hover(battleHexOnScreen(battle, troll.position))
    await game.waitFor('Battle', (b) => b.foeInfo.length === 5)
    await game.hover(battle.buttons.endTurn)
    await game.waitFor('Battle', (b) => b.foeInfo.length === 0)

    // The foe's turn plays whatever the troll does (a move, or a routine of two claws) without a console error.
    await game.click(battle.buttons.endTurn)
    await game.waitFor('Battle', (b) => b.playerControl && b.state.round >= 2)
  })

  it('shows how much resistance a hovered foe\'s blows pierce, with the dice it shows', async () => {
    const game = await games.open()
    await game.newGame()
    await game.press('Shift+Backquote')
    await command(game, 'fight ogre_camp 7')
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    const ogre = battle.state.units.find((u) => u.side === 'enemy' && u.abilities?.includes('ogre_sweep'))!
    await game.hover(battleHexOnScreen(battle, ogre.position))
    const shown = await game.waitFor('Battle', (b) => b.foeInfo.length > 0)
    expect(shown.foeInfo.some((line) => line.endsWith(`cut by armour, pierces ${ogre.armorPierce}`))).toBe(true)
  })

  it('gives a foe with no ability a panel with its pierce', async () => {
    const game = await games.open()
    await game.newGame()
    await game.press('Shift+Backquote')
    await command(game, 'fight wolf_pack 7')
    await game.waitForScenes(['Battle'])
    await game.press('Escape')
    const battle = await game.waitFor('Battle', (b) => b.playerControl)
    const wolf = battle.state.units.find((u) => u.side === 'enemy' && !u.abilities?.length && (u.armorPierce ?? 0) > 0)!
    await game.hover(battleHexOnScreen(battle, wolf.position))
    const shown = await game.waitFor('Battle', (b) => b.foeInfo.length > 0)
    expect(shown.foeInfo).toEqual([wolf.name, `HP ${wolf.hp} / ${wolf.maxHp}`, `Armour class ${wolf.ac}${(wolf.resistance ?? 0) > 0 ? `, resistance ${wolf.resistance}` : ''}`, `Blows pierce ${wolf.armorPierce}`])
  })
})
