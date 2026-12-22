import Phaser from 'phaser'
import { materialName, type Material } from '../game/territory.ts'
import { facilities, improveFacility, type FacilityId, type FacilityView } from '../game/encampment.ts'
import type { Expedition } from '../game/expedition.ts'
import { selectedParty, type GameState } from '../game/gameState.ts'
import { homeParty } from '../game/guildHall.ts'
import { encampmentName } from '../game/worldMap.ts'
import type { BoxProbe, ButtonProbe, EncampmentProbe } from '../testHook.ts'
import { storyFor } from '../story/story.ts'
import { cutscene } from '../story/cutscenes.ts'
import { linesOf, voiceFiles, voiceKey } from './storyAudio.ts'
import { playCue, playVoice, stopVoice } from './soundPlayer.ts'
import { buttonCue, refusalCue } from './sounds.ts'
import type { Point } from './boardGeometry.ts'
import { actingFor, facilityFrame, facilityLabel, facilityWarning, plotAt, upgradeLine } from './encampmentView.ts'
import type { Rect } from './mapScroll.ts'
import { addPanelButton } from './panelButton.ts'
import { tellStory } from './StoryScene.ts'
import { SPRITE_ATLAS, spriteAnim, spriteFrame } from './unitLook.ts'
import { overlayScale } from './overlayScale.ts'
import { headerLines, measureCharWidth } from './headerLines.ts'
import { notifyStock } from './stockNotice.ts'
import { PartyColumn, TownPanel } from './PartyColumn.ts'
import { COLUMN_COLOR, PARTY_PANEL_W, townHeaderCover } from './partyPanel.ts'

interface EncampmentData {
  game: GameState
  /** The id of the party at the encampment; the first if left out or unknown. */
  party?: string
  /** The facility to show the details of, as the guild hall hands back. */
  select?: FacilityId
}

/**
 * Drawn in a frame of this size, centred right of the party's column and fitted to the window: scaled down to fit, up in whole steps from 2x (`overlayScale`).
 * 524 high leaves room for a two-line refusal under the details, and is the most that still draws at 2x at 1920 by 1080 ((1080 - 32) / 2).
 */
const FRAME_W = 720
const FRAME_H = 524
const CENTRE_X = FRAME_W / 2
const TITLE_Y = 34
/** The picture of the encampment: grass, a clearing, a palisade behind and the facilities on their plots. */
const PICTURE: Rect = { x: CENTRE_X, y: 214, width: FRAME_W - 40, height: 260 }
/** The most lines the stock under the title takes: a third would run behind the picture. */
const STOCK_LINES = 2
const PICTURE_TOP = PICTURE.y - PICTURE.height / 2
const BUILDING_SCALE = 2
const BUILDING_SIZE = 48 * BUILDING_SCALE
const DECOR_SCALE = 2
const LABEL_DY = 6
/** A label wraps to a second line past this width, so a long one ("Builders' Lodge: empty plot") stays between its neighbours' (encampmentView.ts's plots). */
const LABEL_WRAP = 240
/** The details of the facility clicked, under the picture. */
const DETAILS_Y = 372
const BUTTON_Y = FRAME_H - 26
/** The message under the details ends here, just above the buttons, and grows upwards as it wraps; the details must end above its top. */
const MESSAGE_BOTTOM = BUTTON_Y - 18 - 2
const BUTTON_W = 190
const buttonAt = (index: number, of: number): Rect => ({
  x: FRAME_W - 24 - BUTTON_W / 2 - (of - 1 - index) * (BUTTON_W + 16),
  y: BUTTON_Y,
  width: BUTTON_W,
  height: 36,
})

/** The scene each facility with a screen of its own opens. */
const OPENS: Partial<Record<FacilityId, string>> = { guild_hall: 'GuildHall', trading_post: 'TradingPost', workshop: 'Crafting' }

const FONT = 'monospace'
const GOLD = '#e8c766'
const DIM = '#8a7a5a'
const TEXT = '#d8c9a3'
const REFUSED = '#ffb74d'
const GRASS = 0x3b4a22
const CLEARING = 0x6b5132
const STAKE = 0x5c3b20
const STAKE_EDGE = 0x14100c

/**
 * The encampment, an overlay over the paused world map while the party stands
 * there: a picture of the place, every facility on its plot (encampment.ts
 * says which; encampmentView.ts how each is drawn), built or not. A click on
 * one shows what it does and what its next level costs, with a button to buy
 * it, and for the guild hall, trading post and workshop one to go in. Leaving starts the world map again,
 * as the party may have changed under its column. The party's portraits stand down the left, as on the
 * map: a click on one (or C) opens its character panel over the encampment at once, the baggage its ground.
 */
export class EncampmentScene extends Phaser.Scene {
  private gameState!: GameState
  private expedition!: Expedition
  private selected: FacilityId | null = null
  private hovered: FacilityId | null = null
  private message = ''
  private bg!: Phaser.GameObjects.Rectangle
  private frame!: Phaser.GameObjects.Container
  private column!: PartyColumn
  /** Opaque over the map's whole header band (`townHeaderCover`). */
  private headerCover!: Phaser.GameObjects.Rectangle
  /** The character panel over this screen (a portrait or C). */
  private panel!: TownPanel
  /** Whom the encampment acts for and the stock, under the title. */
  private stockText!: Phaser.GameObjects.Text
  /** The text of the details drawn, line by line, and their font size, for the probe. */
  private detailLines: string[] = []
  private detailSize = 0
  /** The bottom of the details drawn, in the frame, or null while none are; and the message under them. For the probe. */
  private detailsBottom: number | null = null
  private messageText: Phaser.GameObjects.Text | null = null
  /** Where each label was drawn, in the frame, for the probe. */
  private labelBoxes: Partial<Record<FacilityId, BoxProbe>> = {}
  private controls: Partial<Record<keyof EncampmentProbe['buttons'], { at: Rect; enabled: boolean }>> = {}

  constructor() {
    super('Encampment')
  }

  preload(): void {
    const data = this.sys.settings.data as EncampmentData
    for (const { id } of facilities(data.game, selectedParty(data.game, data.party))) {
      if (data.game.story.played.includes(id)) continue
      for (const line of linesOf(cutscene(id))) {
        if (!this.cache.audio.exists(voiceKey(line))) this.load.audio(voiceKey(line), voiceFiles(line))
      }
    }
    PartyColumn.preload(this)
  }

  create(data: EncampmentData): void {
    stopVoice(0)
    this.gameState = data.game
    this.expedition = homeParty(data.game, data.party) ?? selectedParty(data.game, data.party)
    this.selected = data.select ?? null
    this.hovered = null
    this.message = ''
    this.bg = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.7).setOrigin(0).setInteractive()
    this.headerCover = this.add.rectangle(0, 0, 1, 1, COLUMN_COLOR).setOrigin(0)
    this.panel = new TownPanel(this, this.expedition, 'Encampment', () => this.onPanelClosed())
    this.column = new PartyColumn(this, this.expedition.members, (index) => this.panel.open(index))
    this.frame = this.add.container(0, 0)
    this.render()
    this.layout()
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this)
    })
    this.input.keyboard?.on('keydown-ESC', () => {
      playCue(this, 'ui.back')
      if (this.selected) this.select(null)
      else this.leave()
    })
    const leave = this.controls.leave?.at
    tellStory(this, this.gameState, { kind: 'encampment_opened' }, leave ? { 'encampment.leave': this.onScreen(leave) } : {}, this.expedition.id)
  }

  /** Where a point of the frame is on screen. */
  private onScreen(at: Point): Point {
    const { x, y, scale } = this.frame
    return { x: x + at.x * scale, y: y + at.y * scale }
  }

  /** What the in-browser tests see of the encampment; see testHook.ts. */
  probe(): EncampmentProbe {
    const onScreen = (at: Point) => this.onScreen(at)
    const control = (key: keyof EncampmentProbe['buttons']): ButtonProbe => {
      const shown = this.controls[key]
      return { ...onScreen(shown?.at ?? { x: 0, y: 0 }), visible: !!shown, enabled: !!shown?.enabled }
    }
    return {
      name: encampmentName(this.gameState.world),
      actingFor: this.expedition.id,
      selected: this.selected,
      message: this.message,
      details: this.detailLines,
      detailsSize: this.detailSize,
      refusal: this.shown()?.refusal ?? null,
      facilities: facilities(this.gameState, this.expedition).map((facility, index) => {
        const box = (at: BoxProbe): BoxProbe => ({ ...onScreen(at), width: at.width * this.frame.scale, height: at.height * this.frame.scale })
        return {
          ...onScreen(this.buildingCentre(index)),
          visible: true,
          enabled: true,
          id: facility.id,
          level: facility.level,
          frame: facilityFrame(facility),
          labelText: facilityLabel(facility),
          building: box({ ...this.buildingCentre(index), width: BUILDING_SIZE, height: BUILDING_SIZE }),
          label: box(this.labelBoxes[facility.id] ?? { x: 0, y: 0, width: 0, height: 0 }),
        }
      }),
      buttons: { party: control('party'), improve: control('improve'), open: control('open'), leave: control('leave') },
      stock: this.stockText.text,
      stockRect: (({ x, y, width, height }) => ({ x, y, width, height }))(this.stockText.getBounds()),
      pictureTop: onScreen({ x: PICTURE.x, y: PICTURE.y - PICTURE.height / 2 }).y,
      detailsBottom: this.detailsBottom === null ? null : onScreen({ x: 0, y: this.detailsBottom }).y,
      messageRect: this.messageText?.text ? (({ x, y, width, height }) => ({ x, y, width, height }))(this.messageText.getBounds()) : null,
      party: this.column.probe(),
      frameRect: { ...onScreen({ x: 0, y: 0 }), width: FRAME_W * this.frame.scale, height: FRAME_H * this.frame.scale },
      headerCover: (({ x, y, width, height }) => ({ x, y, width, height }))(this.headerCover),
    }
  }

  /** The facility whose details show, as `facilities` now has it. */
  private shown(): FacilityView | null {
    return facilities(this.gameState, this.expedition).find((f) => f.id === this.selected) ?? null
  }

  // ---- build -----------------------------------------------------------------

  private render(): void {
    this.frame.removeAll(true)
    // On each render on purpose: render runs only on clicks, the header refresh is cheap, and this catches stock changes from any path (the debug console included).
    notifyStock(this)
    this.controls = {}
    this.labelBoxes = {}
    this.detailLines = []
    this.detailSize = 0
    this.detailsBottom = null
    const { world } = this.gameState
    const stock = Object.entries(world.stock)
      .filter(([, amount]) => amount)
      .map(([material, amount]) => `${amount} ${materialName(material as Material)}`)
      .join(', ')
    this.frame.add([
      this.add.rectangle(CENTRE_X, FRAME_H / 2, FRAME_W, FRAME_H, 0x241d15, 0.98).setStrokeStyle(3, 0xc9a227),
      this.add.text(CENTRE_X, TITLE_Y, encampmentName(world), { fontFamily: FONT, fontSize: '28px', color: GOLD, fontStyle: 'bold' }).setOrigin(0.5),
    ])
    // Every material held may not fit one line: it wraps between entries onto a second, above the picture, and past two
    // lines the stock ends "+N more" (`headerLines`).
    this.stockText = this.add.text(CENTRE_X, TITLE_Y + 18, '', { fontFamily: FONT, fontSize: '12px', color: DIM, align: 'center' }).setOrigin(0.5, 0)
    const charWidth = measureCharWidth(this.stockText)
    const line = `${actingFor(this.gameState, this.expedition) || 'Your encampment.  '}Stock: ${stock || 'nothing'}`
    this.stockText.setText(headerLines([line], Math.floor((FRAME_W - 40) / charWidth), STOCK_LINES, 0).join('\n'))
    this.frame.add(this.stockText)
    this.drawGrounds()
    const all = facilities(this.gameState, this.expedition)
    all.forEach((facility, index) => this.drawFacility(facility, index))
    const selected = all.find((f) => f.id === this.selected) ?? null
    // Measure the result and shortfall before laying out the details above them.
    const need = facilityWarning(world.stock, selected)
    const note = [this.message, need].filter(Boolean).join('  ')
    this.messageText = this.add
      .text(CENTRE_X, MESSAGE_BOTTOM, note, { fontFamily: FONT, fontSize: '13px', color: need ? REFUSED : TEXT, align: 'center', wordWrap: { width: FRAME_W - 40 } })
      .setOrigin(0.5, 1)
    this.frame.add(this.messageText)
    this.drawDetails(selected, MESSAGE_BOTTOM - this.messageText.height)
  }

  /** The grass, the clearing, a palisade along the back, two tents and the campfire: the encampment's look, which nothing changes. */
  private drawGrounds(): void {
    const { x, y, width, height } = PICTURE
    this.frame.add([
      this.add.rectangle(x, y, width, height, GRASS).setStrokeStyle(2, 0x14100c),
      this.add.ellipse(x, y + 62, width - 80, 150, CLEARING, 0.85),
    ])
    const stakes = this.add.graphics()
    for (let sx = x - width / 2 + 8; sx < x + width / 2 - 8; sx += 14) {
      stakes.fillStyle(STAKE_EDGE).fillRect(sx - 1, PICTURE_TOP + 8, 12, 46)
      stakes.fillStyle(STAKE).fillRect(sx, PICTURE_TOP + 12, 10, 41)
      stakes.fillStyle(STAKE_EDGE).fillTriangle(sx - 1, PICTURE_TOP + 9, sx + 11, PICTURE_TOP + 9, sx + 5, PICTURE_TOP + 2)
    }
    stakes.fillStyle(0x8a6038).fillRect(x - width / 2 + 4, PICTURE_TOP + 22, width - 8, 3)
    this.frame.add(stakes)
    const decor = (sprite: string, at: Point) =>
      this.add
        .sprite(at.x, at.y, SPRITE_ATLAS, spriteFrame(sprite, 'base'))
        .setOrigin(0.5, 1)
        .setScale(DECOR_SCALE)
    this.frame.add([decor('camp_tent', { x: 248, y: 176 }), decor('camp_tent', { x: 484, y: 172 })])
    // The fire and a third tent fill the gaps in the lower half, between the columns of buildings.
    this.frame.add(decor('camp_tent', { x: 482, y: 290 }))
    this.frame.add(decor('camp_fire', { x: 245, y: 284 }).play(spriteAnim('camp_fire', 'idle')))
  }

  /** A facility's building on its plot, or the empty plot, with its name under it; a click shows its details. */
  private drawFacility(facility: FacilityView, index: number): void {
    const at = plotAt(index)
    const marked = this.selected === facility.id
    const building = this.add
      .sprite(at.x, at.y, SPRITE_ATLAS, facilityFrame(facility))
      .setOrigin(0.5, 1)
      .setScale(BUILDING_SCALE)
      .setInteractive({ useHandCursor: true, pixelPerfect: false })
    const edge = this.add
      .rectangle(at.x, at.y - BUILDING_SIZE / 2, BUILDING_SIZE, BUILDING_SIZE)
      .setStrokeStyle(2, 0xe8c766)
      .setVisible(marked || this.hovered === facility.id)
    building.on('pointerover', () => {
      this.hovered = facility.id
      edge.setVisible(true)
    })
    building.on('pointerout', () => {
      if (this.hovered === facility.id) this.hovered = null
      edge.setVisible(marked)
    })
    building.on('pointerdown', () => {
      playCue(this, 'ui.click')
      // Next tick: the redraw destroys the sprite whose handler this runs in.
      this.time.delayedCall(0, () => this.select(facility.id))
    })
    const label = this.add
      .text(at.x, at.y + LABEL_DY, facilityLabel(facility), {
        fontFamily: FONT,
        fontSize: '14px',
        color: marked ? GOLD : facility.level > 0 ? TEXT : DIM,
        backgroundColor: '#14100ccc',
        padding: { x: 6, y: 2 },
        align: 'center',
        wordWrap: { width: LABEL_WRAP },
      })
      .setOrigin(0.5, 0)
    this.labelBoxes[facility.id] = { x: at.x, y: at.y + LABEL_DY + label.height / 2, width: label.width, height: label.height }
    this.frame.add([building, edge, label])
  }

  /** What the facility clicked does and costs, and the buttons for it; a hint while none is. The details end above `messageTop`. */
  private drawDetails(facility: FacilityView | null, messageTop: number): void {
    const leaveAt = (of: number) => buttonAt(of - 1, of)
    if (!facility) {
      this.frame.add(
        this.add.text(CENTRE_X, DETAILS_Y + 24, 'Click a building or a plot to see what it does.', { fontFamily: FONT, fontSize: '14px', color: DIM }).setOrigin(0.5),
      )
      this.button('party', buttonAt(0, 2), 'Party', () => this.openFacility('guild_hall'))
      this.button('leave', leaveAt(2), 'Leave', () => this.leave())
      return
    }
    const level = facility.level > 0 ? `level ${facility.level} of ${facility.maxLevel}` : 'not built'
    const next = upgradeLine(facility)
    const left = 32
    const title = `${facility.name}, ${level}`
    this.detailLines = [title]
    this.frame.add(this.add.text(left, DETAILS_Y - 16, title, { fontFamily: FONT, fontSize: '16px', color: GOLD }))
    // Each line sits below the one before at its wrapped height, so a long description cannot print over the next. A trading post's
    // lines are long: if they would run into the message (one line or two), they are set smaller, then without the flavour line, until they fit.
    const lines = [[facility.about, DIM], [facility.level ? `Now: ${facility.effect}` : facility.effect, TEXT], [next, GOLD]] as const
    const attempts = [
      { size: 12, about: true, gap: 3 },
      { size: 12, about: true, gap: 1 },
      { size: 11, about: true, gap: 1 },
      { size: 11, about: false, gap: 1 },
    ]
    for (const [i, { size, about, gap }] of attempts.entries()) {
      const width = FRAME_W - left - (gap === 3 ? left : 12)
      const drawn: Phaser.GameObjects.Text[] = []
      let y = DETAILS_Y + 6
      for (const [text, color] of lines.slice(about ? 0 : 1)) {
        const line = this.add.text(left, y, text, { fontFamily: FONT, fontSize: `${size}px`, color, wordWrap: { width } })
        drawn.push(line)
        y += line.height + gap
      }
      if (y - gap <= messageTop || i === attempts.length - 1) {
        this.frame.add(drawn)
        this.detailLines.push(...lines.slice(about ? 0 : 1).map(([text]) => text))
        this.detailSize = size
        this.detailsBottom = y - gap
        break
      }
      for (const line of drawn) line.destroy()
    }
    const of = 2 + (facility.opens ? 1 : 0)
    let slot = 0
    if (facility.action) {
      this.button('improve', buttonAt(slot++, of), facility.action, () => this.improve(facility), facility.refusal === null)
    } else {
      this.button('improve', buttonAt(slot++, of), 'Fully built', () => {}, false)
    }
    if (facility.opens) this.button('open', buttonAt(slot++, of), `Enter the ${facility.name}`, () => this.openFacility(facility.id))
    this.button('leave', leaveAt(of), 'Leave', () => this.leave())
  }

  private button(key: keyof EncampmentProbe['buttons'], at: Rect, label: string, onClick: () => void, enabled = true): void {
    this.controls[key] = { at, enabled }
    // Next tick: the redraw a click leads to destroys the button whose handler this runs in.
    addPanelButton(this, this.frame, at, label, () => this.time.delayedCall(0, onClick), { enabled, cue: key === 'improve' ? null : buttonCue(label) })
  }

  /** Where a facility's building is centred, in the frame. */
  private buildingCentre(index: number): Point {
    const at = plotAt(index)
    return { x: at.x, y: at.y - BUILDING_SIZE / 2 }
  }

  private layout(): void {
    const { width, height } = this.scale
    this.bg.setSize(width, height)
    this.column.layout(height)
    // Right of the party's column, and fitted there, as the character panel is.
    const free = width - PARTY_PANEL_W
    const scale = overlayScale(free, height, FRAME_W, FRAME_H)
    this.frame.setScale(scale).setPosition(PARTY_PANEL_W + (free - FRAME_W * scale) / 2, (height - FRAME_H * scale) / 2)
    const cover = townHeaderCover(width)
    this.headerCover.setPosition(cover.x, cover.y).setSize(cover.width, cover.height)
  }

  // ---- actions ---------------------------------------------------------------

  private select(id: FacilityId | null): void {
    stopVoice(0)
    this.selected = id
    const facility = this.shown()
    if (facility?.level && !facility.opens) this.introduce(facility.id)
    this.message = ''
    this.render()
  }

  /** Builds or raises the facility, and says what came of it. */
  private improve(facility: FacilityView): void {
    const refusal = improveFacility(this.gameState, this.expedition, facility.id)
    playCue(this, refusalCue(refusal, 'world.upgrade'))
    // The name after the change: the trading post becomes a Market Hall as it is raised.
    const now = facilities(this.gameState, this.expedition).find((f) => f.id === facility.id) ?? facility
    const done = facility.level === 0 ? `The ${now.name} is built.` : `The ${now.name} is raised to level ${now.level}.`
    if (!refusal && !now.opens) this.introduce(now.id)
    this.message = refusal ?? done
    this.render()
  }

  /** Passive buildings have only the detail view. Let the player use it while the narrator speaks. */
  private introduce(id: FacilityId): void {
    const items = storyFor(this.gameState, { kind: 'building_entered', id })
    if (items.some(item => item.kind === 'cutscene' && item.id === id)) {
      const [line] = linesOf(cutscene(id))
      if (line) playVoice(this, voiceKey(line))
    }
  }

  /** A facility's own screen (the guild hall's, the trading post's, the workshop's), which comes back here when it closes. */
  private openFacility(id: FacilityId): void {
    const key = OPENS[id]
    if (!key) return
    this.introduce(id)
    this.scene.start(key, { game: this.gameState, party: this.expedition.id })
    this.scene.bringToTop(key)
  }

  /** Back from the character panel: the portraits and the facilities as the panel left them. */
  private onPanelClosed(): void {
    this.column.refresh(null)
    this.render()
  }

  /** Back to the map, started again: the party under its column may have changed, and the map saves as it opens. */
  private leave(): void {
    stopVoice(0)
    this.scene.start('World', { game: this.gameState, party: this.expedition.id })
  }
}
