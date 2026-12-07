import Phaser from 'phaser'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { newGame } from '../game/gameState.ts'
import { offsetToHex, type Hex } from '../grid/hex.ts'
import type { BattleProbe } from '../testHook.ts'
import { BATTLE_LAYOUT, boardHexOnScreen } from './boardGeometry.ts'
import { BattleScene } from './BattleScene.ts'
import { OUTLINED_REASON, moveLegend } from './moveReach.ts'
import { SEED_KEY } from './seed.ts'

describe('BattleScene', () => {
  it('registers itself under the "Battle" scene key', () => {
    const scene = new BattleScene()
    expect(scene.sys.settings.key).toBe('Battle')
  })
})

/*
 * The first Goblin Raiders battle run in a headless Phaser game over jsdom,
 * driven as the in-browser tests drive it: the pointer's moves and presses
 * are the scene input's events, at points the probe gives. jsdom loads no
 * image, so an image's `src` fires its load at once.
 */
const imageSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!
beforeAll(() => {
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    get(this: HTMLImageElement) {
      return this.getAttribute('src') ?? ''
    },
    set(this: HTMLImageElement, value: string) {
      this.setAttribute('src', value)
      setTimeout(() => this.onload?.(new Event('load')), 0)
    },
  })
})
afterAll(() => Object.defineProperty(HTMLImageElement.prototype, 'src', imageSrc))

let running: Phaser.Game | null = null
afterEach(() => {
  running?.destroy(true)
  running = null
})

const frames = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Polls until `ready` holds, for up to five seconds; returns whether it did. */
async function until(ready: () => boolean): Promise<boolean> {
  for (let waited = 0; waited < 5000; waited += 10) {
    if (ready()) return true
    await frames(10)
  }
  return ready()
}

/** The first Goblin Raiders battle (the ready-made party, seed 1), up to the player's first turn. */
async function openBattle(): Promise<BattleScene> {
  running = new Phaser.Game({ type: Phaser.HEADLESS, width: 1000, height: 700, banner: false, autoFocus: false, audio: { noAudio: true }, scene: [] })
  running.registry.set(SEED_KEY, 1)
  const game = newGame(undefined, null, 1)
  running.scene.add('Battle', BattleScene, true, { game, location: 'goblin_raiders' })
  let scene: BattleScene | null = null
  for (let i = 0; i < 200 && !scene?.sys.isActive(); i++) {
    await frames(10)
    scene = running.scene.getScene('Battle') as BattleScene | null
  }
  expect(await until(() => scene!.probe().playerControl), 'the player’s first turn').toBe(true)
  return scene!
}

const onScreen = (probe: BattleProbe, h: Hex) => boardHexOnScreen(h, probe.origin, probe.scale, BATTLE_LAYOUT)
const pointerAt = (point: { x: number; y: number }) => ({ x: point.x, y: point.y }) as Phaser.Input.Pointer
/** The pointer moved to `h` on the board, over no button. */
const hover = (scene: BattleScene, h: Hex) => scene.input.emit('pointermove', pointerAt(onScreen(scene.probe(), h)), [])
const press = (scene: BattleScene, h: Hex) => scene.input.emit('pointerdown', pointerAt(onScreen(scene.probe(), h)), [])
/** The Skills row for `id`'s background, the pointer's events go to. */
function skillRow(scene: BattleScene, id: string): Phaser.GameObjects.GameObject {
  const row = scene.probe().skillMenu!.find((r) => r.id === id)!
  const hits: Phaser.GameObjects.GameObject[] = []
  const walk = (list: Phaser.GameObjects.GameObject[]) => {
    for (const object of list) {
      if (object instanceof Phaser.GameObjects.Container) walk(object.list)
      else if (object.input?.enabled && (object as Phaser.GameObjects.Rectangle).getBounds().contains(row.x, row.y)) hits.push(object)
    }
  }
  walk(scene.children.list)
  return hits.at(-1)!
}

describe('spell reach on the battle board', () => {
  it('tells a hovered destination’s reach, outlines where Magic Arrow reaches a foe from, and names weapon attacks in the legend', async () => {
    const scene = await openBattle()
    const delwyn = scene.probe().state.units.find((u) => u.name === 'Delwyn')!
    press(scene, delwyn.position)
    expect(await until(() => scene.probe().selected === delwyn.id)).toBe(true)
    expect(scene.probe().hint).toBe(moveLegend(true))
    expect(scene.probe().reachHint).toBeNull()

    // On towards the goblins: Magic Arrow reaches both from there, the wand the nearer.
    hover(scene, offsetToHex(5, 5))
    const hovered = scene.probe()
    expect(hovered.reachHint).toBe('From here: 5 AP left. Magic Arrow (4 AP) reaches Goblin, Kobold. Wand of Sparks (5 AP) reaches Goblin.')
    expect(hovered.hint).toBe(`${moveLegend(true)}\n${hovered.reachHint}`)

    // Off the board: the line goes with the hover.
    scene.input.emit('pointermove', pointerAt({ x: 1, y: 1 }), [])
    expect(scene.probe().reachHint).toBeNull()
    expect(scene.probe().hint).toBe(moveLegend(true))

    scene.input.keyboard!.emit('keydown-M')
    expect(scene.probe().skillMenu?.[0]).toMatchObject({ id: 'magic_arrow', enabled: false })
    const arrow = skillRow(scene, 'magic_arrow')
    arrow.emit('pointerover')
    const outlined = scene.probe()
    expect(outlined.spellOutlines).toContainEqual(offsetToHex(5, 5))
    expect(outlined.hint).toMatch(new RegExp(`^Magic Arrow: ${OUTLINED_REASON}\\. `))
    arrow.emit('pointerout')
    expect(scene.probe().spellOutlines).toEqual([])
  })
})
