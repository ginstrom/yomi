import Phaser from 'phaser'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { newGame, type GameState } from '../game/gameState.ts'
import { exchangeRuneRefusal } from '../game/tradingPost.ts'
import type { Stock } from '../game/territory.ts'
import { STORM_WAND } from '../inventory/inventory.ts'
import type { ButtonProbe, TradingPostProbe } from '../testHook.ts'
import { TradingPostScene } from './TradingPostScene.ts'

describe('TradingPostScene', () => {
  it('registers itself under the "TradingPost" scene key', () => {
    const scene = new TradingPostScene()
    expect(scene.sys.settings.key).toBe('TradingPost')
  })
})

/*
 * The post's screen run in a headless Phaser game over jsdom: the scene is
 * driven through its probe, as the in-browser tests drive it, by pressing the
 * interactive object under a probed point. jsdom loads no image, so an image's
 * `src` fires its load at once (Phaser's texture manager waits for its own).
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

/** Polls until `ready` holds, for up to two seconds; returns whether it did. */
async function until(ready: () => boolean): Promise<boolean> {
  for (let waited = 0; waited < 2000; waited += 5) {
    if (ready()) return true
    await frames(5)
  }
  return ready()
}

/** A new game at home with `stock` and the post at `level`, its trading post open. */
async function openPost(stock: Stock, level = 1, change: (game: GameState) => void = () => {}) {
  running?.destroy(true)
  const game = newGame(undefined, null, 1, 'Hearthold')
  game.world.stock = stock
  game.world.tradingPost = level
  change(game)
  running = new Phaser.Game({ type: Phaser.HEADLESS, width: 840, height: 560, banner: false, autoFocus: false, audio: { noAudio: true }, scene: [] })
  running.scene.add('TradingPost', TradingPostScene, true, { game })
  let scene: TradingPostScene | null = null
  for (let i = 0; i < 100 && !scene?.sys.isActive(); i++) {
    await frames(10)
    scene = running.scene.getScene('TradingPost') as TradingPostScene | null
  }
  await until(() => scene!.probe().goodsButton.visible)
  return { game, scene: scene! }
}

/** Presses the topmost interactive object under the point, and waits for the next-tick redraw to change what the probe shows (every press here does). */
async function press(scene: Phaser.Scene, at: { x: number; y: number; visible?: boolean }): Promise<TradingPostProbe> {
  // The dimmed backdrop takes clicks too: a control not shown would press it.
  expect(at.visible, 'the control is shown').not.toBe(false)
  const hits: Phaser.GameObjects.GameObject[] = []
  const walk = (list: Phaser.GameObjects.GameObject[]) => {
    for (const object of list) {
      if (object instanceof Phaser.GameObjects.Container) walk(object.list)
      else if (object.input?.enabled && (object as Phaser.GameObjects.Rectangle).getBounds().contains(at.x, at.y)) hits.push(object)
    }
  }
  walk(scene.children.list)
  expect(hits.length, `something to press at ${at.x}, ${at.y}`).toBeGreaterThan(0)
  const before = JSON.stringify((scene as TradingPostScene).probe())
  hits.at(-1)!.emit('pointerdown')
  expect(await until(() => JSON.stringify((scene as TradingPostScene).probe()) !== before), 'the press changed the screen').toBe(true)
  return (scene as TradingPostScene).probe()
}

const row = (probe: TradingPostProbe, id: string) => probe.rows.find((r) => r.id === id)!
/** The Sell tab's Runes filter, which lists the pouch alone. */
const runesFilter = (probe: TradingPostProbe) => probe.sellFilters.find((b) => b.filter === 'runes')!
const state = (button: ButtonProbe) => ({ visible: button.visible, enabled: button.enabled })
/** Back from the character panel, as `Inventory` resumes the post, the panel having last shown `member`. */
function resumeFromPanel(scene: TradingPostScene, member: number): TradingPostProbe {
  scene.events.emit(Phaser.Scenes.Events.RESUME, scene.sys, { member })
  return scene.probe()
}

describe('the trading post’s party column', () => {
  it('shows the acting party’s portraits left of the frame, which sits right of the column at 840 by 560', async () => {
    const { scene, game } = await openPost({ gold: 100 })
    const post = scene.probe()
    expect(post.party.map((portrait) => portrait.name)).toEqual(game.parties[0].members.map((member) => member.name))
    expect(post.party.every((portrait) => !portrait.active)).toBe(true)
    // The free width right of the column (760) holds the 720 frame at 1x, centred: x 100.
    expect(post.frameRect).toEqual({ x: 100, y: 20, width: 720, height: 520 })
    // The whole header band is covered.
    expect(post.headerCover).toEqual({ x: 0, y: 0, width: 840, height: 64 })
    for (const portrait of post.party) expect(portrait.x).toBeLessThan(post.frameRect.x)
  })
})

describe('the trading post’s Goods filter', () => {
  it('shows at level 1 and lists Stone at 3 gold a unit, and the rumour last, all on one page', async () => {
    const { scene } = await openPost({ gold: 100 })
    const post = scene.probe()
    expect(post.goodsButton.visible).toBe(true)
    const goods = await press(scene, post.goodsButton)
    expect(goods.filter.slot).toBe('goods')
    expect(goods.familyButtons).toEqual([])
    expect(row(goods, 'post:stone')).toMatchObject({ kind: 'good', label: 'Stone: 3 gold a unit', visible: true })
    expect(goods.rows.at(-1)).toMatchObject({ id: 'rumour', kind: 'rumour', label: 'A rumour of a nest: 10 gold', visible: true })
    expect(goods.buttons.next.visible).toBe(false)
  })

  it('enables Buy 1 and Buy 5 only when buyMaterialRefusal allows each', async () => {
    const { scene, game } = await openPost({ gold: 5 })
    const goods = await press(scene, scene.probe().goodsButton)
    const stone = await press(scene, row(goods, 'post:stone'))
    expect(stone.details[0]).toBe('The stock holds 0 stone.')
    expect(state(stone.buttons.confirm)).toEqual({ visible: true, enabled: true })
    expect(state(stone.buttons.confirmAll)).toEqual({ visible: true, enabled: false })
    const bought = await press(scene, stone.buttons.confirm)
    expect(bought.message).toBe('Bought 1 stone for 3 gold.')
    expect(game.world.stock).toEqual({ gold: 2, stone: 1 })
    expect(state(bought.buttons.confirm)).toEqual({ visible: true, enabled: false })
    // Another line clears the purchase's words.
    expect((await press(scene, row(bought, 'post:iron'))).message).toBe('')
  })

  it('offers "Buy what is short" for the first facility the stock lacks the material for, and buys exactly that', async () => {
    const { scene, game } = await openPost({ gold: 300, stone: 3 })
    const goods = await press(scene, scene.probe().goodsButton)
    const stone = await press(scene, row(goods, 'post:stone'))
    expect(state(stone.buttons.buyShort)).toEqual({ visible: true, enabled: true })
    const short = stone.details.find((line) => line.includes('short'))!
    const amount = Number(/short (\d+) stone/.exec(short)![1])
    const bought = await press(scene, stone.buttons.buyShort)
    expect(game.world.stock.stone).toBe(3 + amount)
    expect(game.world.stock.gold).toBe(300 - 3 * amount)
    expect(bought.message).toBe(`Bought ${amount} stone for ${3 * amount} gold.`)
  })

  it('greys "Buy what is short" without the gold, and leaves it out when nothing is short', async () => {
    const poor = await openPost({ gold: 2 })
    let goods = await press(poor.scene, poor.scene.probe().goodsButton)
    expect(state((await press(poor.scene, row(goods, 'post:stone'))).buttons.buyShort)).toEqual({ visible: true, enabled: false })
    const stocked = await openPost({ gold: 300, stone: 999 })
    goods = await press(stocked.scene, stocked.scene.probe().goodsButton)
    expect((await press(stocked.scene, row(goods, 'post:stone'))).buttons.buyShort.visible).toBe(false)
  })

  it('enables the rumour’s Buy only when rumourRefusal allows it, and tells the rumour', async () => {
    const poor = await openPost({ gold: 9 })
    let goods = await press(poor.scene, poor.scene.probe().goodsButton)
    let rumour = await press(poor.scene, row(goods, 'rumour'))
    expect(state(rumour.buttons.confirm)).toEqual({ visible: true, enabled: false })
    expect(rumour.buttons.confirmAll.visible).toBe(false)

    const { scene, game } = await openPost({ gold: 10 })
    goods = await press(scene, scene.probe().goodsButton)
    rumour = await press(scene, row(goods, 'rumour'))
    expect(state(rumour.buttons.confirm)).toEqual({ visible: true, enabled: true })
    const heard = await press(scene, rumour.buttons.confirm)
    expect(heard.message).toMatch(/^Travellers tell of .+ \(threat \d\), \d+ hexes [a-z-]+ of .+\.$/)
    expect(game.world.stock.gold).toBe(0)
    expect(state(heard.buttons.confirm)).toEqual({ visible: true, enabled: false })
  })
})

describe('the note on where runes are set', () => {
  const NOTE = 'Runes are set at the workshop, which is not built. A Lesser rune can be set in the field, in a day.'

  it('shows under the Runes filter while the workshop is not built, and not once it is', async () => {
    const without = await openPost({ gold: 50 }, 3)
    expect((await press(without.scene, without.scene.probe().runesButton)).runeNote).toBe(NOTE)
    const built = await openPost({ gold: 50 }, 3, (game) => (game.world.workshop = 1))
    expect((await press(built.scene, built.scene.probe().runesButton)).runeNote).toBeNull()
  })

  it('shows in the exchange panel at workshop 0, and not at workshop 1', async () => {
    for (const [workshop, note] of [[0, NOTE], [1, null]] as const) {
      const { scene } = await openPost({ gold: 10 }, 1, (game) => {
        game.runes = { mind1: 2 }
        game.world.workshop = workshop
      })
      let picked = await press(scene, scene.probe().buttons.sellTab)
      picked = await press(scene, runesFilter(picked))
      expect(picked.runeNote).toBeNull()
      picked = await press(scene, row(picked, 'rune:mind1'))
      expect((await press(scene, picked.buttons.exchange)).runeNote).toBe(note)
    }
  })
})

describe('the trading post’s rune exchange', () => {
  /** The Sell tab with `key` selected and its Exchange pressed. */
  async function exchanging(gold: number, runes: GameState['runes'], key: string) {
    const opened = await openPost({ gold }, 1, (game) => (game.runes = runes))
    let picked = await press(opened.scene, opened.scene.probe().buttons.sellTab)
    picked = await press(opened.scene, runesFilter(picked))
    picked = await press(opened.scene, row(picked, `rune:${key}`))
    expect(state(picked.buttons.exchange)).toEqual({ visible: true, enabled: true })
    return { ...opened, probe: await press(opened.scene, picked.buttons.exchange) }
  }

  it('offers only runes of the same rank, and enables the confirm once the refusal is null', async () => {
    const { scene, game, probe } = await exchanging(10, { mind2: 2, ember1: 1 }, 'mind2')
    expect(probe.exchange!.give).toBe('mind2')
    // A rune of another rank is never offered: the pair would be refused.
    expect(probe.exchange!.partners.map((p) => p.key)).toEqual(['mind2'])
    expect(exchangeRuneRefusal(game, game.parties[0], ['mind2', 'ember1'], 'ember')).toBe('Exchange two runes of the same rank.')
    expect(state(probe.buttons.exchangeConfirm)).toEqual({ visible: true, enabled: false })
    expect(probe.exchange!.kinds.map((k) => k.kind)).toEqual(['ember', 'rime', 'storm', 'stone', 'wind', 'life'])
    const partnered = await press(scene, probe.exchange!.partners[0])
    expect(state(partnered.buttons.exchangeConfirm)).toEqual({ visible: true, enabled: false })
    const ready = await press(scene, partnered.exchange!.kinds[0])
    expect(ready.exchange!.line).toBe('Exchange Mind Rune and Mind Rune for Ember Rune: 10 gold')
    expect(ready.exchange!.refusal).toBeNull()
    expect(state(ready.buttons.exchangeConfirm)).toEqual({ visible: true, enabled: true })
    const done = await press(scene, ready.buttons.exchangeConfirm)
    expect(game.runes).toEqual({ ember1: 1, ember2: 1 })
    expect(game.world.stock.gold).toBe(0)
    expect(done.message).toBe('Exchanged Mind Rune and Mind Rune for Ember Rune for 10 gold.')
    expect(done.exchange).toBeNull()
  })

  it('greys the confirm and says why when the stock lacks the gold', async () => {
    const { scene, probe } = await exchanging(4, { mind1: 1, dawn1: 1 }, 'mind1')
    expect(probe.exchange!.partners.map((p) => p.key)).toEqual(['dawn1'])
    const partnered = await press(scene, probe.exchange!.partners[0])
    const refused = await press(scene, partnered.exchange!.kinds[5])
    expect(refused.exchange!.line).toBe('Exchange Lesser Mind Rune and Lesser Dawn Rune for Lesser Life Rune: 5 gold')
    expect(refused.exchange!.refusal).toBe('It costs 5 gold, more than the stock holds.')
    expect(state(refused.buttons.exchangeConfirm)).toEqual({ visible: true, enabled: false })
  })

  it('goes back to the rune’s details', async () => {
    const { scene, probe } = await exchanging(10, { mind1: 2 }, 'mind1')
    const back = await press(scene, probe.buttons.exchangeBack)
    expect(back.exchange).toBeNull()
    expect(back.selected).toBe('rune:mind1')
    expect(back.buttons.confirm.visible).toBe(true)
  })
})

describe('the trading post’s Sell tab queue', () => {
  /** The Sell tab of a post whose baggage holds a Storm Wand. */
  async function selling(change: (game: GameState) => void = () => {}) {
    const opened = await openPost({ gold: 10, salt: 4 }, 1, (game) => {
      game.parties[0].baggage.push(STORM_WAND)
      change(game)
    })
    return { ...opened, probe: await press(opened.scene, opened.scene.probe().buttons.sellTab) }
  }

  it('lists worn gear marked with its wearer, and queues and unqueues a line', async () => {
    const { scene, probe } = await selling()
    expect(probe.sellFilter).toBe('all')
    expect(probe.sellFilters.map((b) => b.filter)).toEqual(['all', 'baggage', { member: 0 }, { member: 1 }, { member: 2 }, 'materials', 'runes'])
    expect(probe.sellFilters.map((b) => b.label)).toEqual(['All', 'Baggage', 'Aldric', 'Brenna', 'Delwyn', 'Materials', 'Runes'])
    expect(row(probe, 'baggage:0')).toMatchObject({ kind: 'item', owner: 'baggage', worn: null, visible: true })
    expect(row(probe, 'worn:0:mainHand')).toMatchObject({ kind: 'item', owner: 'worn by Aldric', worn: 'Aldric' })
    expect(row(probe, 'material:salt')).toMatchObject({ owner: '', worn: null })
    expect(probe.queue).toEqual([])
    expect(state(probe.buttons.sellQueue)).toEqual({ visible: true, enabled: false })

    const queued = await press(scene, row(probe, 'baggage:0'))
    expect(queued.queue.map((q) => [q.key, q.label, q.wearer])).toEqual([['baggage:0', STORM_WAND.name, null]])
    expect(queued.queueTotal).toBe(row(probe, 'baggage:0').price)
    expect(queued.rows.some((r) => r.id === 'baggage:0')).toBe(false)
    expect(state(queued.buttons.sellQueue)).toEqual({ visible: true, enabled: true })

    const back = await press(scene, queued.queue[0])
    expect(back.queue).toEqual([])
    expect(row(back, 'baggage:0').visible).toBe(true)
  })

  it('filters by the baggage, a member, materials and runes', async () => {
    const { scene, probe } = await selling((game) => (game.runes = { mind1: 1 }))
    const filter = (f: TradingPostProbe['sellFilter']) => probe.sellFilters.find((b) => JSON.stringify(b.filter) === JSON.stringify(f))!
    const ids = (p: TradingPostProbe) => p.rows.map((r) => r.id)
    expect(ids(await press(scene, filter('baggage')))).toEqual(['baggage:0'])
    const brenna = await press(scene, filter({ member: 1 }))
    expect(brenna.sellFilter).toEqual({ member: 1 })
    expect(ids(brenna).every((id) => id.startsWith('pack:1:') || id.startsWith('worn:1:'))).toBe(true)
    expect(ids(brenna)).toContain('worn:1:mainHand')
    expect(ids(await press(scene, filter('materials')))).toEqual(['material:salt'])
    expect(ids(await press(scene, filter('runes')))).toEqual(['rune:mind1'])
  })

  it('gives the queue’s column to a selected material, and back on a second click on it', async () => {
    const { scene, probe } = await selling()
    const materials = await press(scene, probe.sellFilters.find((b) => b.filter === 'materials')!)
    const salt = await press(scene, row(materials, 'material:salt'))
    expect(salt.selected).toBe('material:salt')
    expect(salt.buttons.sellQueue.visible).toBe(false)
    const unselected = await press(scene, row(salt, 'material:salt'))
    expect(unselected.selected).toBeNull()
    expect(unselected.buttons.sellQueue.visible).toBe(true)
  })

  it('sells a queue of carried gear at once, and asks once before selling worn gear', async () => {
    const { scene, game, probe } = await selling()
    const wand = row(probe, 'baggage:0').price
    let queued = await press(scene, row(probe, 'baggage:0'))
    const sold = await press(scene, queued.buttons.sellQueue)
    expect(sold.saleWarning).toBeNull()
    expect(sold.message).toBe(`Sold 1 item for ${wand} gold.`)
    expect(sold.gold).toBe(10 + wand)
    expect(game.parties[0].baggage).toEqual([])
    expect(sold.queue).toEqual([])

    const worn = row(sold, 'worn:0:mainHand')
    queued = await press(scene, worn)
    const asked = await press(scene, queued.buttons.sellQueue)
    expect(asked.saleWarning).toEqual(['Aldric loses the Iron Longsword.'])
    expect(state(asked.buttons.saleConfirm)).toEqual({ visible: true, enabled: true })
    const kept = await press(scene, asked.buttons.saleBack)
    expect(kept.saleWarning).toBeNull()
    expect(kept.queue.map((q) => q.key)).toEqual(['worn:0:mainHand'])
    const again = await press(scene, kept.buttons.sellQueue)
    const done = await press(scene, again.buttons.saleConfirm)
    expect(done.message).toBe(`Sold 1 item for ${worn.price} gold.`)
    expect(game.parties[0].members[0].equipment.mainHand).toBeUndefined()
    expect(done.saleWarning).toBeNull()
  })

  it('closes the confirmation once the panel has taken its only worn item off, the queue showing again', async () => {
    const { scene, game, probe } = await selling()
    const queued = await press(scene, row(probe, 'worn:0:mainHand'))
    expect((await press(scene, queued.buttons.sellQueue)).saleWarning).toEqual(['Aldric loses the Iron Longsword.'])
    const aldric = game.parties[0].members[0]
    aldric.backpack[aldric.backpack.indexOf(null)] = aldric.equipment.mainHand!
    delete aldric.equipment.mainHand
    const back = resumeFromPanel(scene, 0)
    expect(back.saleWarning).toBeNull()
    expect(back.queue).toEqual([])
    expect(state(back.buttons.sellQueue)).toEqual({ visible: true, enabled: false })
    expect(back.buttons.saleConfirm.visible).toBe(false)
  })

  it('keeps the confirmation while a worn item stays queued, naming only what is still worn', async () => {
    const { scene, game, probe } = await selling()
    let queued = await press(scene, row(probe, 'worn:0:mainHand'))
    queued = await press(scene, queued.sellFilters.find((b) => JSON.stringify(b.filter) === '{"member":1}')!)
    queued = await press(scene, row(queued, 'worn:1:mainHand'))
    const asked = await press(scene, queued.buttons.sellQueue)
    expect(asked.saleWarning).toHaveLength(2)
    delete game.parties[0].members[0].equipment.mainHand
    const back = resumeFromPanel(scene, 0)
    expect(back.saleWarning).toEqual([`Brenna loses the ${game.parties[0].members[1].equipment.mainHand!.name}.`])
  })
})

describe('the trading post’s Buy tab for a member', () => {
  /** A post with gold, the Iron Longsword's line selected. */
  async function buying(change: (game: GameState) => void = () => {}) {
    const opened = await openPost({ gold: 100 }, 1, change)
    return { ...opened, probe: await press(opened.scene, row(opened.scene.probe(), 'iron_sword')) }
  }

  it('buys into the first member’s pack by default, and Equip it puts the item on them', async () => {
    const { scene, game, probe } = await buying((game) => (game.parties[0].members[0].equipment.mainHand = undefined))
    const aldric = game.parties[0].members[0]
    expect(probe.recipient).toBe(0)
    expect(probe.recipients.map((b) => b.id)).toEqual([0, 1, 2, 'baggage'])
    expect(probe.details[0]).toBe('Aldric wears nothing there:')
    expect(probe.wornStrip?.member).toBe(0)
    expect(probe.wornStrip?.cells.find((c) => c.slot === 'mainHand')).toMatchObject({ itemId: null, marked: true })
    expect(probe.buttons.equip.visible).toBe(false)
    const free = aldric.backpack.indexOf(null)

    const bought = await press(scene, probe.buttons.confirm)
    expect(bought.message).toBe("Bought the Iron Longsword for 12 gold. It is in Aldric's pack.")
    expect(aldric.backpack[free]?.id).toBe('iron_sword')
    expect(bought.offer).toBe(`pack:0:${free}`)
    expect(state(bought.buttons.equip)).toEqual({ visible: true, enabled: true })

    const equipped = await press(scene, bought.buttons.equip)
    expect(aldric.equipment.mainHand?.id).toBe('iron_sword')
    expect(equipped.message).toBe('Aldric wears the Iron Longsword now.')
    expect(equipped.offer).toBeNull()
    expect(equipped.buttons.equip.visible).toBe(false)
    expect(equipped.selected).toBe('iron_sword')
    expect(equipped.details[0]).toBe('Aldric wears the Iron Longsword:')
    expect(equipped.wornStrip?.cells.find((c) => c.slot === 'mainHand')?.itemId).toBe('iron_sword')
  })

  it('buys into the baggage or another member as picked, the pick kept across lines, and ends the offer on a new pick', async () => {
    const { scene, game, probe } = await buying()
    const bought = await press(scene, probe.buttons.confirm)
    expect(bought.offer).not.toBeNull()
    const baggage = await press(scene, bought.recipients.find((b) => b.id === 'baggage')!)
    expect(baggage.recipient).toBe('baggage')
    expect(baggage.offer).toBeNull()
    expect(baggage.wornStrip).toBeNull()
    expect(baggage.buttons.equip.visible).toBe(false)
    const again = await press(scene, baggage.buttons.confirm)
    expect(again.message).toBe('Bought the Iron Longsword for 12 gold. It is in the baggage.')
    expect(game.parties[0].baggage.map((item) => item.id)).toEqual(['iron_sword'])
    expect(again.offer).toBeNull()

    const brenna = await press(scene, again.recipients.find((b) => b.id === 1)!)
    const other = await press(scene, row(brenna, 'iron_dagger'))
    expect(other.recipient).toBe(1)
    expect(other.wornStrip?.member).toBe(1)
  })

  it('switches the recipient to the hero whose panel was last open, ending an offer to another', async () => {
    const { scene, probe } = await buying()
    expect(probe.recipient).toBe(0)
    const bought = await press(scene, probe.buttons.confirm)
    expect(bought.offer).not.toBeNull()
    const back = resumeFromPanel(scene, 2)
    expect(back.recipient).toBe(2)
    expect(back.wornStrip?.member).toBe(2)
    expect(back.details[0]).toMatch(/^Delwyn wears/)
    expect(back.offer).toBeNull()
    expect(back.buttons.equip.visible).toBe(false)
    // The picker still chooses.
    expect((await press(scene, back.recipients.find((b) => b.id === 'baggage')!)).recipient).toBe('baggage')
  })

  it('keeps the offer and its message when the panel last showed the recipient and the item stayed put', async () => {
    const { scene, probe } = await buying()
    const bought = await press(scene, probe.buttons.confirm)
    const back = resumeFromPanel(scene, 0)
    expect(back).toMatchObject({ recipient: 0, offer: bought.offer, message: bought.message })
  })

  it('clears the bought message once the panel has put the offered item on', async () => {
    const { scene, game, probe } = await buying((game) => (game.parties[0].members[0].equipment.mainHand = undefined))
    const bought = await press(scene, probe.buttons.confirm)
    expect(bought.message).toBe("Bought the Iron Longsword for 12 gold. It is in Aldric's pack.")
    const aldric = game.parties[0].members[0]
    const index = Number(bought.offer!.split(':')[2])
    aldric.equipment.mainHand = aldric.backpack[index]!
    aldric.backpack[index] = null
    const back = resumeFromPanel(scene, 0)
    expect(back.offer).toBeNull()
    expect(back.message).toBe('')
  })

  it('is not moved by a resume that is not the panel’s (a story’s, which carries no member)', async () => {
    const { scene, probe } = await buying()
    const brenna = await press(scene, probe.recipients.find((b) => b.id === 1)!)
    scene.events.emit(Phaser.Scenes.Events.RESUME, scene.sys, undefined)
    expect(scene.probe().recipient).toBe(brenna.recipient)
  })

  it('keeps a later message when the offered item moved, clearing only the bought one', async () => {
    const { scene, game, probe } = await buying((game) => (game.parties[0].members[0].equipment.mainHand = undefined))
    const bought = await press(scene, probe.buttons.confirm)
    game.world.stock.gold = 0
    const refused = await press(scene, bought.buttons.confirm)
    expect(refused.offer).toBe(bought.offer)
    const aldric = game.parties[0].members[0]
    const index = Number(bought.offer!.split(':')[2])
    aldric.equipment.mainHand = aldric.backpack[index]!
    aldric.backpack[index] = null
    const back = resumeFromPanel(scene, 0)
    expect(back.offer).toBeNull()
    expect(back.message).toBe(refused.message)
  })

  it('greys Buy for a full pack, and a click says why', async () => {
    const { scene, game, probe } = await buying((game) => game.parties[0].members[0].backpack.fill(STORM_WAND))
    expect(state(probe.buttons.confirm)).toEqual({ visible: true, enabled: false })
    const refused = await press(scene, probe.buttons.confirm)
    expect(refused.message).toBe("Aldric's pack is full.")
    expect(refused.gold).toBe(100)
    expect(game.parties[0].baggage).toEqual([])
  })
})
