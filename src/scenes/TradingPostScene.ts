import { formatDamage } from '../combat/combat.ts'
import { SORT_KEYS, sortedStock, type ShopSort } from './shopSort.ts'
import Phaser from 'phaser'
import { deriveCombatStats } from '../character/character.ts'
import type { Expedition } from '../game/expedition.ts'
import { selectedParty, type GameState } from '../game/gameState.ts'
import { homeParty } from '../game/guildHall.ts'
import { actingFor } from './encampmentView.ts'
import { facilities } from '../game/encampment.ts'
import { hearRumour, rumourRefusal } from '../game/rumours.ts'
import { equipFromPack, itemAt, placeKey, type ItemPlace } from '../game/itemPlace.ts'
import { filterLines, filterWidths, listTag, lostMessage, pruneQueue, queueTotal, queuedLines, saleLines, saleMessage, toggleQueued, wornWarning, type SaleLine, type SellFilter } from './sellQueue.ts'
import { memberNumbers } from './forgeView.ts'
import { boughtMessage, buyPreview, equippedMessage, recipients, wornStrip, type Recipient } from './buyView.ts'
import type { Character } from '../character/character.ts'
import { materialName, type Material } from '../game/territory.ts'
import {
  MATERIALS_PER_GOLD,
  RUNE_RANK_LEVELS,
  SHOP_RUNES,
  buy,
  buyGood,
  buyGoodRefusal,
  buyMaterial,
  buyMaterialRefusal,
  buyPrice,
  buyRefusal,
  buyRune,
  buyRuneRefusal,
  exchangeRuneRefusal,
  exchangeRunes,
  runePrice,
  runeSalePrice,
  runeWares,
  sellItems,
  sellMaterial,
  sellRune,
  tradingPostName,
  wares,
} from '../game/tradingPost.ts'
import { FAMILIES, type FamilyId } from '../inventory/catalog.ts'
import type { EquipmentSlot, Item } from '../inventory/inventory.ts'
import { parseRuneKey, pouchCount, pouchKeys, runeKey, runeName, type RuneId, type RuneKey } from '../inventory/runes.ts'
import type { ButtonProbe, TradingPostProbe } from '../testHook.ts'
import { playCue } from './soundPlayer.ts'
import { buttonCue, refusalCue, type CueId } from './sounds.ts'
import type { Point } from './boardGeometry.ts'
import { TYPICAL_AP, statLines, statSummary } from './gearCompare.ts'
import { ITEM_ICON_KEYS, RUNE_ICON_KEYS, SOCKET_PIP_KEYS, iconTint } from './itemIcons.ts'
import type { Rect } from './mapScroll.ts'
import { addPanelButton, fitText } from './panelButton.ts'
import { runeEffectLines, runeSocketLine } from './runecraftView.ts'
import { GOOD_AMOUNTS, buyLabel, goodRows, shortFor, type GoodRow, type Shortfall } from './goodsView.ts'
import { PICK_COLUMNS, exchangeLine, exchangePartners, exchangedLine, pickLabel } from './runeExchange.ts'
import { createPips } from './socketPips.ts'
import { overlayScale } from './overlayScale.ts'
import { ROUTE_ROWS, minimapBoard, minimapPoints, routeNotes, routeOffer, routeRows, routeState, type RouteRow } from './routesTab.ts'
import { describeWorldEvent } from './worldEvents.ts'
import { ROAD_COLORS } from './roadsView.ts'
import { encampment, encampmentName } from '../game/worldMap.ts'
import { runeSettingNote } from '../game/runecraft.ts'
import { openRoute, openRouteRefusal, routeLimit } from '../game/trade.ts'
import { notifyStock } from './stockNotice.ts'
import { PartyColumn, TownPanel } from './PartyColumn.ts'
import { COLUMN_COLOR, PARTY_PANEL_W, townHeaderCover } from './partyPanel.ts'

interface TradingPostData {
  game: GameState
  /** The id of the party at the post; the first if left out or unknown. */
  party?: string
}

type Tab = 'buy' | 'sell' | 'routes'

/** The slots the post sells for, with the short word on their buttons. */
const SLOT_BUTTONS: ReadonlyArray<readonly [EquipmentSlot, string]> = [
  ['mainHand', 'Weapons'],
  ['offHand', 'Shields'],
  ['armor', 'Armor'],
  ['head', 'Head'],
  ['gloves', 'Hands'],
  ['boots', 'Feet'],
]

interface Filter {
  /** A slot's gear, 'runes', the runes the post sells, or 'goods': the post's materials, the partners' goods of the Market Hall and the rumour. */
  slot: EquipmentSlot | 'runes' | 'goods'
  family: FamilyId | null
}
const OPENING_FILTER: Filter = { slot: 'mainHand', family: null }

/** A line of the list: an item or a rune for sale or to sell, a material to sell, a good (the post's material or a partner's) to buy, or the rumour. */
interface Row {
  id: string
  kind: 'item' | 'material' | 'rune' | 'good' | 'rumour'
  label: string
  /** Excludes the quantity shown before a material or rune on Sell. */
  sortName?: string
  /** Under the name: the item's stats, and whose it is when selling. */
  detail: string
  /** What it costs, or fetches; a material's is a pair's. */
  price: number
  item?: Item
  place?: ItemPlace
  material?: Material
  amount?: number
  rune?: RuneKey
  /** A Goods line's row: whether the post or a partner sells it. */
  good?: GoodRow
  /** A Sell gear line's place, owner and wearer (`sellQueue.ts`). */
  line?: SaleLine
  /** The AP of the hero who holds it, which tells its attacks a turn. */
  ap: number
}

/** Drawn in a frame of this size, centred right of the party's column and fitted to the window: scaled down to fit, up in whole steps from 2x (`overlayScale`). */
const FRAME_W = 720
const FRAME_H = 520
const CENTRE_X = FRAME_W / 2
const TITLE_Y = 34
const TAB_Y = 96
const LIST_X = 24
const LIST_W = 420
/** The Buy tab's list starts under its filter and families, and so holds fewer lines. */
const BUY_LIST_TOP = 194
const BUY_ROWS_PER_PAGE = 8
/** The Goods filter has no families under the slots, nor the Sell tab under its one filter row, so their lists start higher and hold ten lines a page. */
const GOODS_LIST_TOP = 160
const GOODS_ROWS_PER_PAGE = 10
const ROW_H = 24
const DETAILS_X = 466
const DETAILS_W = FRAME_W - DETAILS_X - 24
/** The details' confirming buttons, whatever the tab, and the refusal above them. */
const CONFIRM_Y = 432
const CONFIRM_ALL_Y = CONFIRM_Y - 40
const REFUSAL_Y = 380
/** The Goods filter's buttons are stacked (Buy what is short, when shown, above Buy 1 and Buy 5); its refusal sits above them all, its bottom edge 20 above the top one's centre. */
const SHORT_Y = CONFIRM_ALL_Y - 40
const GOODS_REFUSAL_GAP = 20
/** The exchange's pickers: `PICK_COLUMNS` buttons a row. */
const PICK_H = 22
const PICK_ROW_H = 26
const MESSAGE_Y = 462
/** The minimap stack's lowest point: above a message line of up to two lines centred on `MESSAGE_Y`. */
const STACK_BOTTOM = MESSAGE_Y - 20
const STACK_GAP = 6
const BUTTON_Y = 495
/** The Buy tab's filter: the slot buttons (and Runes) across the frame, the families of the slot under them, eight to a row. */
const SLOT_Y = 130
const FAMILY_Y = 156
const FAMILY_ROW_H = 22
const FAMILIES_PER_ROW = 8
const FILTER_W = FRAME_W - 2 * LIST_X
/** The filter buttons' label size, and the gap between the Sell tab's filter buttons. */
const FILTER_FONT = 10
const SELL_FILTER_GAP = 6
/** The Sell tab's queue column, right of the list: a heading, six two-line entries a page, its pager, the total and Sell all at `CONFIRM_Y`. */
const QUEUE_LINE_TOP = GOODS_LIST_TOP + 22
const QUEUE_LINE_H = 30
const QUEUE_LINES = 6
const QUEUE_PAGER_Y = 376
const QUEUE_TOTAL_Y = 404
/** The hover pane lies over the queue column, from the list's top to above Sell all. */
const HOVER_BOTTOM = 416
/** The confirmation's warning lines run from under its heading to above Back and Sell. */
const WARNING_TOP = GOODS_LIST_TOP + 26
const WARNING_BOTTOM = CONFIRM_Y - 16 - 8
/** A Buy gear line's details: "Into:" under the name, then the recipient picker, three 74×20 buttons a row (seven end by y 292), centred from `RECIPIENT_Y`. */
const INTO_Y = BUY_LIST_TOP + 21
const RECIPIENT_Y = 238
const RECIPIENT_W = 74
const RECIPIENT_H = 20
const RECIPIENT_ROW_H = 22
const RECIPIENTS_PER_ROW = 3
/** Equip it, above Buy, while the Equip offer stands. */
const EQUIP_Y = CONFIRM_ALL_Y
/** The worn strip under the Buy list, between its pager (bottom 417) and the message line (top near 446): the member's name, then a 20 px icon a slot on a 24 px pitch, the cells spanning x 100 to 360. */
const STRIP_Y = 431
const STRIP_X = 110
const STRIP_PITCH = 24

/** The buttons that confirm a purchase, a sale or an exchange: each sounds its own outcome. */
const CONFIRMS: ReadonlyArray<keyof TradingPostProbe['buttons']> = ['confirm', 'confirmAll', 'buyShort', 'exchangeConfirm', 'sellQueue', 'saleConfirm', 'equip']

/** A details button across the column, centred at `y`. */
const detailsButton = (y: number): Rect => ({ x: DETAILS_X + DETAILS_W / 2, y, width: DETAILS_W, height: 32 })

const FONT = 'monospace'
const GOLD = '#e8c766'
const DIM = '#8a7a5a'
const TEXT = '#d8c9a3'
const REFUSED = '#ffb74d'
const RAIDED = '#ef5350'

/** The Routes tab: a line to each partner, an Open button at its right, and the selected road on a minimap. */
const ROUTE_TOP = 150
const ROUTE_ROW_H = 72
/** A route row's height once the tab pages, leaving room for the pager under four rows. */
const ROUTE_PAGED_ROW_H = 69
/** Where paged rows start: a few px above `ROUTE_TOP`, under the one-line heading, so a four-line offer fits its row. */
const ROUTE_PAGED_TOP = 142
const ROUTE_TEXT_W = LIST_W - 112
const OPEN_W = 88
const MINIMAP = { x: DETAILS_X, y: ROUTE_TOP, width: DETAILS_W, height: 150 }

/**
 * The trading post, entered from the encampment (EncampmentScene) over the
 * paused world map: Buy lists every plain item at the grades the post's
 * level allows, and under its Runes filter the runes it sells; a click on a
 * line shows its stats and price, and a button confirms. Gear is bought for a
 * recipient picked in its details (a member's pack, the first member's at
 * first and then that of the member whose character panel was last open,
 * or the baggage), compared with what that member wears in its slot,
 * whose worn gear a strip under the list shows; bought into a pack, Equip it
 * puts it on them (buyView.ts words it). Sell lists, by a
 * filter, what the baggage holds and each member carries and wears (marked
 * with the wearer), the stock's materials and the rune pouch: a click moves a
 * gear line into the sale queue beside the list and back, and Sell all sells
 * the queue at once, asking once first when worn gear is in it; a material or
 * rune is sold from its details as before. Every action calls a function of
 * tradingPost.ts; sellQueue.ts words and orders the Sell tab.
 * Closing it goes back to the encampment. The party's portraits stand down the
 * left: a click on one (or C) opens its character panel over the post, which
 * comes back to the same tab, filter, page, selection and queue, less any
 * queued item, or Equip offer, whose item moved there; gear is then bought for
 * the member the panel last showed.
 */
export class TradingPostScene extends Phaser.Scene {
  private gameState!: GameState
  private expedition!: Expedition
  private tab: Tab = 'buy'
  private sort: ShopSort | null = null
  private offset = 0
  private page = 0
  private filter: Filter = { ...OPENING_FILTER }
  private selected: string | null = null
  private message = ''
  private bg!: Phaser.GameObjects.Rectangle
  private frame!: Phaser.GameObjects.Container
  private column!: PartyColumn
  /** Opaque over the map's whole header band (`townHeaderCover`). */
  private headerCover!: Phaser.GameObjects.Rectangle
  /** The character panel over this screen (a portrait or C). */
  private panel!: TownPanel
  private controls: Partial<Record<keyof TradingPostProbe['buttons'], { at: Rect; enabled: boolean }>> = {}
  private rowAt = new Map<string, Point>()
  private slotAt = new Map<EquipmentSlot, Point>()
  private runesAt: Point | null = null
  private goodsAt: Point | null = null
  private familyAt = new Map<FamilyId | null, Point>()
  /** The Routes tab's chosen partner; the first row when none is (or it is gone). */
  private routeChosen: string | null = null
  /** The Routes tab's rows, asked once a render. */
  private routeAll: RouteRow[] = []
  private routeLines: Array<{ row: RouteRow; line: string; open: Point | null; openEnabled: boolean; selected: boolean }> = []
  /** The refusal drawn under the minimap, or null. */
  private routeRefusal: string | null = null
  /** The notes drawn under the minimap (`routeNotes`). */
  private routeNotes: string[] = []
  private messageHeight = 0
  /** The inline refusal's top and bottom in the frame, for the probe; null with none drawn. */
  private refusalBox: { top: number; bottom: number } | null = null
  /** The bottom of the stack under the minimap, in the frame's units, or null with none drawn. */
  private routeStackBottom: number | null = null
  /** The Sell tab's exchange of the rune selected: the second rune and the kind picked so far; null while its details show. */
  private exchange: { give: RuneKey; other: RuneKey | null; take: RuneId | null } | null = null
  /** The note on where runes are set, while drawn: the Runes filter's or the exchange's. */
  private runeNoteShown: string | null = null
  /** The exchange as drawn, for the probe. */
  private exchangeShown: { partners: Array<{ key: RuneKey; at: Point }>; kinds: Array<{ kind: RuneId; at: Point }>; line: string | null; refusal: string | null } | null = null
  /** The Sell tab's filter, All each time the tab is shown. */
  private sellFilter: SellFilter = 'all'
  private sellFilterAt: Array<{ filter: SellFilter; at: Rect; label: string }> = []
  /** The places queued to sell, in the order clicked; pruned of any that moved before each render. */
  private queue: ItemPlace[] = []
  private queuePage = 0
  /** The queue's lines as drawn, for the probe. */
  private queueShown: Array<{ line: SaleLine; at: Point | null }> = []
  /** Whether the column shows the confirmation of a sale with worn gear in it. */
  private confirmingSale = false
  private saleWarningShown: string[] | null = null
  /** The total's line in the frame, for the probe; null with none drawn. */
  private totalBox: { top: number; bottom: number } | null = null
  /** The hover pane over the queue column, built on a gear line's pointerover and never by `render()`, with its lines. */
  private hover: { pane: Phaser.GameObjects.Container; lines: string[] } | null = null
  /** The Sell list's price column width, once measured (`priceColumnW`). */
  private priceColumn: number | null = null
  /** Set by a refused action until the render it leads to, so that a pruned queue's message does not replace the refusal. */
  private refusedNow = false
  /** Who a gear purchase goes to: a member's pack by index, or the baggage. The first member each time the post opens. */
  private recipient: Recipient = 0
  /** The pack place of the last item bought into a pack, which Equip it puts on; ended by another purchase, a new recipient, Equip it, or the item moving (pruned before each render). */
  private offer: ItemPlace | null = null
  /** What the buy that made the offer said, which goes with it when its item moves (a later message stays). */
  private offerMessage = ''
  /** The recipient picker as drawn, for the probe. */
  private recipientsAt: Array<{ id: Recipient; at: Rect }> = []
  /** The worn strip as drawn, for the probe; null with none. */
  private wornStripShown: { member: number; cells: Array<{ at: Point; slot: EquipmentSlot; itemId: string | null; marked: boolean }> } | null = null
  /** The gear preview's top and bottom in the frame, for the probe; null with none drawn. */
  private previewBox: { top: number; bottom: number; lines: string[] } | null = null

  constructor() {
    super('TradingPost')
  }

  preload(): void {
    PartyColumn.preload(this)
    for (const key of [...Object.values(ITEM_ICON_KEYS), ...Object.values(RUNE_ICON_KEYS), ...Object.values(SOCKET_PIP_KEYS)]) {
      this.load.image(key, `assets/sprites/${key}.png`)
    }
  }

  create(data: TradingPostData): void {
    this.sort = null
    this.gameState = data.game
    this.expedition = homeParty(data.game, data.party) ?? selectedParty(data.game, data.party)
    this.tab = 'buy'
    this.offset = 0
    this.page = 0
    this.filter = { ...OPENING_FILTER }
    this.selected = null
    this.exchange = null
    this.routeChosen = null
    this.message = ''
    this.sellFilter = 'all'
    this.queue = []
    this.queuePage = 0
    this.confirmingSale = false
    this.hover = null
    this.refusedNow = false
    this.recipient = this.expedition.members.length ? 0 : 'baggage'
    this.offer = null
    this.bg = this.add.rectangle(0, 0, 1, 1, 0x000000, 0.7).setOrigin(0).setInteractive()
    this.headerCover = this.add.rectangle(0, 0, 1, 1, COLUMN_COLOR).setOrigin(0)
    this.panel = new TownPanel(this, this.expedition, 'TradingPost', (member) => this.onPanelClosed(member))
    this.column = new PartyColumn(this, this.expedition.members, (index) => this.panel.open(index))
    this.frame = this.add.container(0, 0)
    this.render()
    this.layout()
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this)
      this.unhover()
    })
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, _objects: unknown, _dx: number, dy: number) => {
      if (!dy || this.tab === 'routes') return
      const x = (pointer.x - this.frame.x) / this.frame.scale
      const y = (pointer.y - this.frame.y) / this.frame.scale
      if (x < LIST_X || x > LIST_X + LIST_W || y < this.listTop || y > this.pageY + 13) return
      this.scroll(Math.sign(dy))
    })
    this.input.keyboard?.on('keydown-ESC', () => {
      playCue(this, 'ui.back')
      if (this.confirmingSale && !this.selected) this.backFromSale()
      else if (this.selected) this.select(null)
      else this.close()
    })
  }

  /** What the in-browser tests see of the trading post; see testHook.ts. */
  probe(): TradingPostProbe {
    const { x, y, scale } = this.frame
    const onScreen = (at: Point) => ({ x: x + at.x * scale, y: y + at.y * scale })
    const control = (key: keyof TradingPostProbe['buttons']): ButtonProbe => {
      const shown = this.controls[key]
      return { ...onScreen(shown?.at ?? { x: 0, y: 0 }), visible: !!shown, enabled: !!shown?.enabled }
    }
    const rows = this.rows()
    const row = rows.find((r) => r.id === this.selected)
    return {
      actingFor: this.expedition.id,
      party: this.column.probe(),
      frameRect: { x, y, width: FRAME_W * scale, height: FRAME_H * scale },
      headerCover: (({ x, y, width, height }) => ({ x, y, width, height }))(this.headerCover),
      tab: this.tab,
      gold: this.gameState.world.stock.gold ?? 0,
      message: this.message,
      selected: this.selected,
      details: row ? this.details(row) : [],
      filter: { ...this.filter },
      slotButtons: SLOT_BUTTONS.filter(([slot]) => this.slotAt.has(slot)).map(([slot]) => ({ ...onScreen(this.slotAt.get(slot)!), visible: true, enabled: true, slot })),
      goodsButton: this.goodsAt ? { ...onScreen(this.goodsAt), visible: true, enabled: true } : { x: 0, y: 0, visible: false, enabled: false },
      runesButton: this.runesAt ? { ...onScreen(this.runesAt), visible: true, enabled: true } : { x: 0, y: 0, visible: false, enabled: false },
      familyButtons: [...this.familyAt].map(([family, at]) => ({ ...onScreen(at), visible: true, enabled: true, family })),
      rows: rows.map((r) => {
        const at = this.rowAt.get(r.id)
        return { ...onScreen(at ?? { x: 0, y: 0 }), visible: !!at, enabled: !!at, id: r.id, kind: r.kind, price: r.price, label: r.label, owner: r.line?.owner ?? '', worn: r.line?.wearer ?? null }
      }),
      sellFilter: this.sellFilter,
      sellFilters: this.sellFilterAt.map(({ filter, at, label }) => ({ ...onScreen(at), visible: true, enabled: true, width: at.width * scale, filter, label })),
      queue: this.queueShown.map(({ line, at }) => ({ ...onScreen(at ?? { x: 0, y: 0 }), visible: !!at, enabled: !!at, key: line.key, label: line.item.name, price: line.price, wearer: line.wearer })),
      queueTotal: queueTotal(this.queueShown.map(({ line }) => line)),
      saleWarning: this.saleWarningShown,
      hoverDetails: this.hover ? [...this.hover.lines] : null,
      messageTop: y + (MESSAGE_Y - Math.max(this.messageHeight, 16) / 2) * scale,
      queueTotalBox: this.totalBox ? { top: y + this.totalBox.top * scale, bottom: y + this.totalBox.bottom * scale } : null,
      recipient: this.recipient,
      recipients: this.recipientsAt.map(({ id, at }) => ({ ...onScreen(at), visible: true, enabled: true, id })),
      offer: this.offer ? placeKey(this.offer) : null,
      wornStrip: this.wornStripShown
        ? { member: this.wornStripShown.member, cells: this.wornStripShown.cells.map(({ at, slot, itemId, marked }) => ({ ...onScreen(at), slot, itemId, marked })) }
        : null,
      previewBox: this.previewBox ? { top: y + this.previewBox.top * scale, bottom: y + this.previewBox.bottom * scale, lines: [...this.previewBox.lines] } : null,
      buttons: {
        Price: control('Price'),
        Name: control('Name'),
        Type: control('Type'),
        Damage: control('Damage'),
        buyTab: control('buyTab'),
        sellTab: control('sellTab'),
        routesTab: control('routesTab'),
        confirm: control('confirm'),
        confirmAll: control('confirmAll'),
        buyShort: control('buyShort'),
        exchange: control('exchange'),
        exchangeConfirm: control('exchangeConfirm'),
        exchangeBack: control('exchangeBack'),
        prev: control('prev'),
        next: control('next'),
        close: control('close'),
        sellQueue: control('sellQueue'),
        saleConfirm: control('saleConfirm'),
        saleBack: control('saleBack'),
        queuePrev: control('queuePrev'),
        queueNext: control('queueNext'),
        equip: control('equip'),
      },
      routes: this.routeLines.map(({ row, line, open, openEnabled, selected }) => ({
        partner: row.partner,
        status: row.status,
        line,
        open: open ? { ...onScreen(open), visible: true, enabled: openEnabled, width: OPEN_W * this.frame.scale } : null,
        selected,
      })),
      exchange:
        this.exchange && this.exchangeShown
          ? {
              give: this.exchange.give,
              partners: this.exchangeShown.partners.map(({ key, at }) => ({ ...onScreen(at), visible: true, enabled: true, key, marked: key === this.exchange!.other })),
              kinds: this.exchangeShown.kinds.map(({ kind, at }) => ({ ...onScreen(at), visible: true, enabled: true, kind, marked: kind === this.exchange!.take })),
              line: this.exchangeShown.line,
              refusal: this.exchangeShown.refusal,
            }
          : null,
      runeNote: this.runeNoteShown,
      refusalBox: this.refusalBox ? { top: y + this.refusalBox.top * scale, bottom: y + this.refusalBox.bottom * scale } : null,
      routeRefusal: this.routeRefusal,
      routeNotes: [...this.routeNotes],
      routeStack:
        this.routeStackBottom === null
          ? null
          : { bottom: y + this.routeStackBottom * scale, messageTop: y + (MESSAGE_Y - Math.max(this.messageHeight, 16) / 2) * scale },
    }
  }

  private get listTop(): number {
    return this.tab === 'buy' && this.filter.slot !== 'goods' ? BUY_LIST_TOP : GOODS_LIST_TOP
  }

  private get rowsPerPage(): number {
    if (this.tab === 'routes') return ROUTE_ROWS
    return this.tab === 'buy' && this.filter.slot !== 'goods' ? BUY_ROWS_PER_PAGE : GOODS_ROWS_PER_PAGE
  }

  private get pageY(): number {
    if (this.tab === 'routes') return ROUTE_PAGED_TOP + ROUTE_ROWS * ROUTE_PAGED_ROW_H + 13
    return this.listTop + this.rowsPerPage * ROW_H + 18
  }

  // ---- what is shown -----------------------------------------------------------

  /** The lines of the tab showing, every page's. */
  private rows(): Row[] {
    const rows = this.stockRows()
    return this.sort ? sortedStock(rows, this.sort) : rows
  }

  private stockRows(): Row[] {
    const game = this.gameState
    const { slot, family } = this.filter
    if (this.tab === 'routes') return []
    if (this.tab === 'buy') {
      if (slot === 'goods') {
        return goodRows(game.world).map((good) => ({ id: good.id, kind: good.kind === 'rumour' ? 'rumour' : 'good', label: good.label, detail: '', price: good.price, material: good.material, good, ap: TYPICAL_AP }))
      }
      if (slot === 'runes') {
        return runeWares(game.world).map((key) => ({ id: `rune:${key}`, kind: 'rune', label: runeName(key), detail: '', price: runePrice(key), rune: key, ap: TYPICAL_AP }))
      }
      return wares(game.world, { slot, family: family ?? undefined }).map((item) => ({ id: item.id, kind: 'item', label: item.name, detail: statSummary(item), price: buyPrice(item)!, item, ap: TYPICAL_AP }))
    }
    const queued = new Set(this.queue.map(placeKey))
    const filter = this.sellFilter
    const items: Row[] = filterLines(saleLines(game, this.expedition), filter)
      .filter((line) => !queued.has(line.key))
      .map((line) => ({ id: line.key, kind: 'item', label: line.item.name, detail: `${line.owner}; ${statSummary(line.item)}`, price: line.price, item: line.item, place: line.place, line, ap: this.apOf(line) }))
    const materials: Row[] = Object.entries(game.world.stock)
      .filter(([material, amount]) => material !== 'gold' && (amount ?? 0) >= MATERIALS_PER_GOLD)
      .map(([material, amount]) => ({
        id: `material:${material}`,
        kind: 'material',
        sortName: materialName(material as Material),
        label: `${amount} ${materialName(material as Material)}`,
        detail: `${MATERIALS_PER_GOLD} for 1 gold`,
        price: 1,
        material: material as Material,
        amount: amount!,
        ap: TYPICAL_AP,
      }))
    const runes: Row[] = pouchKeys(game.runes).map((key) => ({
      id: `rune:${key}`,
      kind: 'rune',
      sortName: runeName(key),
      label: `${pouchCount(game.runes, key)} × ${runeName(key)}`,
      detail: 'the pouch',
      price: runeSalePrice(key),
      rune: key,
      ap: TYPICAL_AP,
    }))
    // The baggage first (`saleLines`' order): loot, and the gear of the fallen, is what is sold most.
    return [...items, ...(filter === 'all' || filter === 'materials' ? materials : []), ...(filter === 'all' || filter === 'runes' ? runes : [])]
  }

  /** The AP of the hero who has a Sell line's item, which tells its attacks a turn; a typical hero's for the baggage. */
  private apOf(line: SaleLine): number {
    return line.place.from === 'baggage' ? TYPICAL_AP : deriveCombatStats(this.expedition.members[line.place.member]).actionPoints
  }

  /** The details of the line clicked: the item's stats and what it costs or fetches. */
  private details(row: Row): string[] {
    if (row.kind === 'rumour') return ['Travellers tell where the nearest nest you have not found lies.', 'It is marked on the map at once.']
    if (row.kind === 'good') {
      const held = `The stock holds ${this.gameState.world.stock[row.material!] ?? 0} ${materialName(row.material!)}.`
      if (row.good!.kind === 'good') return [held, 'Bought into the stock, to forge with.']
      const short = this.shortOf(row)
      const raise = short && (short.facility.level === 0 ? `Building the ${short.facility.name}` : `Raising the ${short.facility.name} to level ${short.facility.level + 1}`)
      return [held, 'Bought into the stock, to build and forge with.', ...(short ? [`${raise} is short ${short.amount} ${materialName(row.material!)}.`] : [])]
    }
    if (row.kind === 'material') {
      const lots = Math.floor(row.amount! / MATERIALS_PER_GOLD)
      return [`The stock holds ${row.label}.`, `The post pays 1 gold for every ${MATERIALS_PER_GOLD}: ${lots} gold for all of it.`]
    }
    if (this.tab === 'buy' && row.kind === 'item') return buyPreview(row.item!, this.recipientMember())
    const price = this.tab === 'buy' ? `Costs ${row.price} gold.` : `Fetches ${row.price} gold${row.kind === 'rune' ? ' each' : ''}.`
    if (row.kind === 'rune') return [...runeEffectLines(row.rune!), runeSocketLine(), price]
    return [...statLines(row.item!, row.ap), price]
  }

  /** The member the Buy tab's gear goes to, or null for the baggage. */
  private recipientMember(): Character | null {
    return this.recipient === 'baggage' ? null : (this.expedition.members[this.recipient] ?? null)
  }

  /** What "Buy what is short" would buy for a post's material: the first facility's shortfall of it; null for a partner's good, or when none is short. */
  private shortOf(row: Row): Shortfall | null {
    if (row.good?.kind !== 'material') return null
    return shortFor(facilities(this.gameState, this.expedition), this.gameState.world.stock, row.material!)
  }

  // ---- build -----------------------------------------------------------------

  private render(): void {
    this.unhover()
    // A queued item moved (in the character panel) has left the queue; the message says so, unless it tells this click's refusal.
    const { kept, dropped } = pruneQueue(this.gameState, this.queue)
    this.queue = kept
    if (dropped > 0 && !this.refusedNow) this.message = lostMessage(dropped)
    this.refusedNow = false
    // The confirmation asks only of worn gear: once nothing queued is worn (taken off or moved in the panel), the queue shows again.
    if (this.confirmingSale && !queuedLines(saleLines(this.gameState, this.expedition), this.queue).some((line) => line.wearer)) this.confirmingSale = false
    // The Equip offer ends once its item has moved (in the character panel); the recipient falls back to the first member should theirs be gone.
    if (this.offer && !itemAt(this.gameState, this.offer)) this.offer = null
    if (this.recipient !== 'baggage' && !this.expedition.members[this.recipient]) this.recipient = this.expedition.members.length ? 0 : 'baggage'
    this.frame.removeAll(true)
    // Refresh the header even after stock changes through the debug console.
    notifyStock(this)
    this.controls = {}
    this.routeLines = []
    this.routeRefusal = null
    this.routeNotes = []
    this.refusalBox = null
    this.routeStackBottom = null
    this.exchangeShown = null
    this.runeNoteShown = null
    this.sellFilterAt = []
    this.queueShown = []
    this.saleWarningShown = null
    this.totalBox = null
    this.recipientsAt = []
    this.wornStripShown = null
    this.previewBox = null
    // An exchange whose rune has gone from the pouch is over.
    if (this.exchange && pouchCount(this.gameState.runes, this.exchange.give) === 0) this.exchange = null
    this.rowAt = new Map()
    this.slotAt = new Map()
    this.runesAt = null
    this.goodsAt = null
    this.familyAt = new Map()
    const { world } = this.gameState
    const rows = this.rows()
    this.routeAll = this.tab === 'routes' ? routeRows(this.gameState, this.expedition) : []
    const count = this.tab === 'routes' ? this.routeAll.length : rows.length
    const pages = Math.max(1, Math.ceil(count / this.rowsPerPage))
    this.page = Math.min(this.page, pages - 1)
    this.offset = Math.min(this.offset, Math.max(0, rows.length - this.rowsPerPage))
    this.frame.add([
      this.add.rectangle(CENTRE_X, FRAME_H / 2, FRAME_W, FRAME_H, 0x241d15, 0.98).setStrokeStyle(3, 0xc9a227),
      this.add.text(CENTRE_X, TITLE_Y, tradingPostName(world.tradingPost), { fontFamily: FONT, fontSize: '28px', color: GOLD, fontStyle: 'bold' }).setOrigin(0.5),
      this.add
        .text(CENTRE_X, TITLE_Y + 28, `${actingFor(this.gameState, this.expedition)}${tradingPostName(world.tradingPost)}, level ${world.tradingPost}.  Gold in the stock: ${world.stock.gold ?? 0}`, { fontFamily: FONT, fontSize: '13px', color: DIM })
        .setOrigin(0.5),
      this.messageLine(),
    ])
    this.button('buyTab', { x: 140, y: TAB_Y, width: 120, height: 30 }, 'Buy', () => this.show('buy'), true, this.tab === 'buy')
    this.button('sellTab', { x: 280, y: TAB_Y, width: 120, height: 30 }, 'Sell', () => this.show('sell'), true, this.tab === 'sell')
    this.button('routesTab', { x: 420, y: TAB_Y, width: 120, height: 30 }, 'Routes', () => this.show('routes'), true, this.tab === 'routes')
    if (this.tab === 'buy') this.drawFilter()
    if (this.tab === 'sell') this.drawSellFilter()
    rows.slice(this.offset, this.offset + this.rowsPerPage).forEach((row, i) => this.drawRow(row, this.listTop + i * ROW_H))
    if (rows.length === 0 && this.tab !== 'routes') {
      const none =
        this.tab === 'sell'
          ? 'Nothing to sell.'
          : this.filter.slot === 'runes'
            ? `A level ${RUNE_RANK_LEVELS[1]} trading post sells runes.`
            : 'The post sells nothing of this kind yet.'
      this.frame.add(this.add.text(LIST_X + 8, this.listTop, none, { fontFamily: FONT, fontSize: '13px', color: DIM }))
    }
    if (this.tab !== 'routes') this.drawSort(rows.length)
    else if (pages > 1) {
      const pageY = this.pageY
      this.button('prev', { x: LIST_X + 60, y: pageY, width: 100, height: 26 }, 'Prev', () => this.turnPage(-1), this.page > 0)
      this.frame.add(this.add.text(LIST_X + LIST_W / 2, pageY, `Page ${this.page + 1} of ${pages}`, { fontFamily: FONT, fontSize: '12px', color: DIM }).setOrigin(0.5))
      this.button('next', { x: LIST_X + LIST_W - 60, y: pageY, width: 100, height: 26 }, 'Next', () => this.turnPage(1), this.page < pages - 1)
    }
    const selected = rows.find((row) => row.id === this.selected) ?? null
    if (this.tab === 'buy' && this.filter.slot !== 'runes' && this.filter.slot !== 'goods') this.drawWornStrip(selected?.item ?? null)
    if (this.tab === 'routes') this.drawRoutes()
    else if (this.tab === 'sell' && !selected) this.drawSale()
    else this.drawDetails(selected)
    this.button('close', { x: FRAME_W - 104, y: BUTTON_Y, width: 160, height: 36 }, 'Close', () => this.close())
  }

  /** The Buy tab's filter: a button for each slot, Runes and Goods, and under the slots "All" and the slot's families. */
  private drawFilter(): void {
    const slotW = FILTER_W / (SLOT_BUTTONS.length + 2)
    SLOT_BUTTONS.forEach(([slot, label], i) => {
      const at = { x: LIST_X + slotW * (i + 0.5), y: SLOT_Y, width: slotW - 6, height: 24 }
      this.slotAt.set(slot, at)
      this.filterButton(at, label, () => this.setFilter({ slot, family: null }), this.filter.slot === slot)
    })
    const runesAt = { x: LIST_X + slotW * (SLOT_BUTTONS.length + 0.5), y: SLOT_Y, width: slotW - 6, height: 24 }
    this.runesAt = runesAt
    this.filterButton(runesAt, 'Runes', () => this.setFilter({ slot: 'runes', family: null }), this.filter.slot === 'runes', 'ui.tab')
    const goodsAt = { x: LIST_X + slotW * (SLOT_BUTTONS.length + 1.5), y: SLOT_Y, width: slotW - 6, height: 24 }
    this.goodsAt = goodsAt
    this.filterButton(goodsAt, 'Goods', () => this.setFilter({ slot: 'goods', family: null }), this.filter.slot === 'goods', 'ui.tab')
    if (this.filter.slot === 'runes') this.drawRuneNote(LIST_X + 4, FAMILY_Y - 6, FILTER_W)
    if (this.filter.slot === 'runes' || this.filter.slot === 'goods') return
    const familyW = FILTER_W / FAMILIES_PER_ROW
    const families: Array<[FamilyId | null, string]> = [[null, 'All'], ...FAMILIES.filter((f) => f.slot === this.filter.slot).map((f): [FamilyId, string] => [f.id, f.name])]
    families.forEach(([family, label], i) => {
      const at = { x: LIST_X + familyW * ((i % FAMILIES_PER_ROW) + 0.5), y: FAMILY_Y + Math.floor(i / FAMILIES_PER_ROW) * FAMILY_ROW_H, width: familyW - 4, height: 20 }
      this.familyAt.set(family, at)
      this.filterButton(at, label, () => this.setFilter({ slot: this.filter.slot, family }), this.filter.family === family)
    })
  }

  /**
   * The Sell tab's filter: All, Baggage, each member by name, Materials and Runes, across the frame. A word too wide
   * for an equal share (Materials, with six heroes) takes the width it needs and the heroes' buttons narrow, a long
   * name cut short with an ellipsis.
   */
  private drawSellFilter(): void {
    const filters: Array<[SellFilter, string, boolean]> = [
      ['all', 'All', false],
      ['baggage', 'Baggage', false],
      ...this.expedition.members.map((member, i): [SellFilter, string, boolean] => [{ member: i }, member.name, true]),
      ['materials', 'Materials', false],
      ['runes', 'Runes', false],
    ]
    const needs = filters.map(([, label, name]) => {
      if (name) return null
      const probe = this.add.text(0, 0, label, { fontFamily: FONT, fontSize: `${FILTER_FONT}px` })
      const need = Math.ceil(probe.width) + 12 + SELL_FILTER_GAP
      probe.destroy()
      return need
    })
    let left = LIST_X
    filterWidths(FILTER_W, needs).forEach((w, i) => {
      const [filter, label] = filters[i]
      const at = { x: left + w / 2, y: SLOT_Y, width: w - SELL_FILTER_GAP, height: 24 }
      left += w
      const shown = this.filterButton(at, label, () => this.setSellFilter(filter), JSON.stringify(filter) === JSON.stringify(this.sellFilter), 'ui.click', true)
      this.sellFilterAt.push({ filter, at, label: shown.text })
    })
  }

  /** Says where runes are set while the workshop is not built, under the Runes filter, or beside Close during an exchange. */
  private drawRuneNote(x: number, y: number, width: number, fontSize = '11px', centered = false): void {
    const note = runeSettingNote(this.gameState.world)
    if (!note) return
    this.runeNoteShown = note
    this.frame.add(this.add.text(x, y, note, { fontFamily: FONT, fontSize, color: DIM, wordWrap: { width } }).setOrigin(0, centered ? 0.5 : 0))
  }

  /** `cut`: a label too long is cut short with an ellipsis (a hero's name), not shrunk. */
  private filterButton(at: Rect, label: string, onClick: () => void, marked: boolean, cue: CueId = 'ui.click', cut = false): Phaser.GameObjects.Text {
    // Next tick, as every button here: the redraw destroys the button whose handler this runs in.
    return addPanelButton(this, this.frame, at, label, () => this.time.delayedCall(0, onClick), { enabled: true, marked, fontSize: FILTER_FONT, cue, cut })
  }

  /** A line of the list: the item's icon, name and stats, and its price; a click shows its details. */
  private drawRow(row: Row, y: number): void {
    const marked = row.id === this.selected
    const centre = { x: LIST_X + LIST_W / 2, y: y + ROW_H / 2 }
    this.rowAt.set(row.id, centre)
    const back = this.add
      .rectangle(centre.x, centre.y, LIST_W, ROW_H - 2, marked ? 0x3a2f1c : 0x1b1712, 0.95)
      .setStrokeStyle(1, marked ? 0xc9a227 : 0x3a3024)
      .setInteractive({ useHandCursor: true })
    const line = row.line
    back.on('pointerover', () => {
      if (!marked) back.setFillStyle(0x2c2418, 0.95)
      if (line) this.showHover(line)
    })
    back.on('pointerout', () => {
      if (!marked) back.setFillStyle(0x1b1712, 0.95)
      if (line) this.unhover()
    })
    back.on('pointerdown', () => {
      playCue(this, 'ui.click')
      // A Sell gear line goes into the queue; any other line shows its details, and on Sell a second click lets it go, giving the column back to the queue.
      this.time.delayedCall(0, () => (line ? this.toggleQueue(line.place) : this.select(this.tab === 'sell' && row.id === this.selected ? null : row.id)))
    })
    this.frame.add(back)
    if (row.item) this.drawIcon(row.item, LIST_X + 12, centre.y, line?.wearer != null)
    if (row.rune) this.frame.add(this.add.image(LIST_X + 12, centre.y, RUNE_ICON_KEYS[parseRuneKey(row.rune)!.id]))
    // A good's label, and the rumour's, already says its price.
    const price = row.kind === 'good' || row.kind === 'rumour' ? '' : this.tab === 'buy' ? `${row.price}g` : row.kind === 'material' ? `${row.price}g/${MATERIALS_PER_GOLD}` : row.kind === 'rune' ? `+${row.price}g each` : `+${row.price}g`
    const priceText = this.add.text(LIST_X + LIST_W - 8, centre.y, price, { fontFamily: FONT, fontSize: '12px', color: GOLD }).setOrigin(1, 0.5)
    // Whose a Sell gear line is, worn in gold: every line's right-aligned at one x, before a price column as wide as "+9999g" (or this price, if wider).
    const priceW = Math.max(priceText.width, line ? this.priceColumnW() : 0)
    const tag = line ? this.add.text(priceText.x - priceW - 10, centre.y, listTag(line), { fontFamily: FONT, fontSize: '11px', color: line.wearer ? GOLD : DIM }).setOrigin(1, 0.5) : null
    const dice = row.item?.stats?.damage
    const name = this.sort?.key === 'Damage' && dice ? `${formatDamage(dice)}  ${row.label}` : row.label
    const label = this.add.text(LIST_X + 26, centre.y, name, { fontFamily: FONT, fontSize: '12px', color: marked ? GOLD : TEXT }).setOrigin(0, 0.5)
    if (tag) fitText(tag, (LIST_W - 26 - priceW - 18) / 2)
    fitText(label, LIST_W - 26 - priceW - 16 - (tag ? tag.width + 10 : 0))
    this.frame.add([label, priceText, ...(tag ? [tag] : [])])
  }

  /** The width of the Sell list's price column: "+9999g" at the price's font, measured once. */
  private priceColumnW(): number {
    if (this.priceColumn === null) {
      const probe = this.add.text(0, 0, '+9999g', { fontFamily: FONT, fontSize: '12px' })
      this.priceColumn = probe.width
      probe.destroy()
    }
    return this.priceColumn
  }

  /** An item's icon, tinted, with its socket pips; a worn item's framed in gold. */
  private drawIcon(item: Item, x: number, y: number, worn: boolean): void {
    const icon = this.add.image(x, y, ITEM_ICON_KEYS[item.icon])
    const tint = iconTint(item)
    if (tint !== undefined) icon.setTint(tint)
    if (worn) this.frame.add(this.add.rectangle(x, y, 22, 22).setStrokeStyle(1, 0xc9a227))
    this.frame.add([icon, ...createPips(this, item, x, y, 1)])
  }

  /** The line clicked: what it is, its stats, its price and the button that confirms; a hint while none is (Buy). */
  private drawDetails(row: Row | null): void {
    const style = { fontFamily: FONT, fontSize: '12px', color: TEXT, wordWrap: { width: DETAILS_W } }
    if (!row) {
      const hint = this.filter.slot === 'goods' ? 'Click a material to see what the stock holds, or the rumour.' : 'Click an item to see its stats and price.'
      this.frame.add(this.add.text(DETAILS_X, this.listTop, hint, { ...style, color: DIM }))
      return
    }
    if (this.tab === 'sell' && row.rune && this.exchange?.give === row.rune) return this.drawExchange(this.exchange)
    if (this.tab === 'buy' && row.kind === 'item') return this.drawGearDetails(row)
    // The summary may wrap to two lines, and the stats go under whatever height it has.
    const summary = this.add.text(DETAILS_X, this.listTop + 24, row.kind === 'item' ? row.detail.split(';')[0] : '', { ...style, color: DIM })
    this.frame.add([
      this.add.text(DETAILS_X, this.listTop, row.label, { ...style, fontSize: '14px', color: GOLD }),
      summary,
      this.add.text(DETAILS_X, summary.y + Math.max(summary.height, 14) + 8, this.details(row).join('\n'), { ...style, lineSpacing: 4 }),
    ])
    const at = detailsButton
    const refusalAbove = (refusals: Array<string | null>, topY: number) => this.refusalAbove(refusals, topY)
    if (row.kind === 'rumour') {
      const refusal = rumourRefusal(this.gameState, this.expedition)
      refusalAbove([refusal], CONFIRM_Y)
      this.button('confirm', at(CONFIRM_Y), `Buy for ${row.price} gold`, () => this.onHearRumour(), refusal === null)
    } else if (row.kind === 'good') {
      const [one, many] = GOOD_AMOUNTS
      const post = row.good!.kind === 'material'
      const refusalFor = (amount: number) =>
        post ? buyMaterialRefusal(this.gameState, this.expedition, row.material!, amount) : buyGoodRefusal(this.gameState, this.expedition, row.material!, amount)
      const refusals = GOOD_AMOUNTS.map(refusalFor)
      const short = this.shortOf(row)
      const shortRefusal = short ? refusalFor(short.amount) : null
      refusalAbove(short ? [shortRefusal, ...refusals] : refusals, short ? SHORT_Y : CONFIRM_ALL_Y)
      // Deliberately the reverse of the names' order: Buy 1 (`confirm`) sits on the upper row, at CONFIRM_ALL_Y, and Buy 5 (`confirmAll`) below it, at CONFIRM_Y; "Buy what is short" above both.
      this.button('confirmAll', at(CONFIRM_Y), buyLabel(many, row.price), () => this.onBuyGood(row, many), refusals[1] === null)
      this.button('confirm', at(CONFIRM_ALL_Y), buyLabel(one, row.price), () => this.onBuyGood(row, one), refusals[0] === null)
      if (short) this.button('buyShort', at(SHORT_Y), `Buy ${short.amount} short for ${short.amount * row.price} gold`, () => this.onBuyGood(row, short.amount), shortRefusal === null)
    } else if (this.tab === 'buy') {
      const refusal = buyRuneRefusal(this.gameState, this.expedition, row.rune!)
      if (refusal && refusal !== this.message) {
        const text = this.add.text(DETAILS_X, REFUSAL_Y, refusal, { ...style, color: REFUSED })
        this.frame.add(text)
        this.refusalBox = { top: text.y, bottom: text.y + text.height }
      }
      this.button('confirm', at(CONFIRM_Y), `Buy for ${row.price} gold`, () => this.onBuyRune(row), refusal === null)
    } else if (row.kind === 'rune') {
      this.button('exchange', at(CONFIRM_ALL_Y), 'Exchange two for one', () => this.startExchange(row.rune!))
      this.button('confirm', at(CONFIRM_Y), `Sell one for ${row.price} gold`, () => this.onSellRune(row))
    } else {
      const all = row.amount! - (row.amount! % MATERIALS_PER_GOLD)
      this.button('confirm', at(CONFIRM_ALL_Y), `Sell ${MATERIALS_PER_GOLD} for 1 gold`, () => this.onSellMaterial(row, MATERIALS_PER_GOLD))
      this.button('confirmAll', at(CONFIRM_Y), `Sell ${all} for ${all / MATERIALS_PER_GOLD} gold`, () => this.onSellMaterial(row, all))
    }
  }

  /** The refusal above the details' top button, its bottom edge `GOODS_REFUSAL_GAP` above that button's centre; once, as the message line says it after a refused click. */
  private refusalAbove(refusals: Array<string | null>, topY: number): void {
    const shown = refusals.find((r) => r !== null)
    if (!shown || refusals.includes(this.message)) return
    const text = this.add.text(DETAILS_X, topY - GOODS_REFUSAL_GAP, shown, { fontFamily: FONT, fontSize: '12px', color: REFUSED, wordWrap: { width: DETAILS_W } }).setOrigin(0, 1)
    this.frame.add(text)
    this.refusalBox = { top: text.y - text.height, bottom: text.y }
  }

  /**
   * A Buy gear line's details: its name, who it goes to (the picker), how it compares with what the recipient wears in its slot (or its
   * stats for the baggage) and its price, cut to fit above the refusal, and Buy, with Equip it above while the offer is this item.
   */
  private drawGearDetails(row: Row): void {
    const name = this.add.text(DETAILS_X, this.listTop, row.label, { fontFamily: FONT, fontSize: '14px', color: GOLD })
    fitText(name, DETAILS_W)
    this.frame.add([name, this.add.text(DETAILS_X, INTO_Y, 'Into:', { fontFamily: FONT, fontSize: '11px', color: DIM })])
    const pickerBottom = this.drawRecipients()
    const refusal = buyRefusal(this.gameState, this.expedition, row.id, this.recipient === 'baggage' ? undefined : this.recipient)
    const offered = this.offer?.itemId === row.id
    const topY = offered ? EQUIP_Y : CONFIRM_Y
    this.refusalAbove([refusal], topY)
    this.drawPreview(this.details(row), pickerBottom + 4, (this.refusalBox?.top ?? topY - GOODS_REFUSAL_GAP) - 2)
    if (offered) this.button('equip', detailsButton(EQUIP_Y), 'Equip it', () => this.onEquip())
    this.button('confirm', detailsButton(CONFIRM_Y), `Buy for ${row.price} gold`, () => this.onBuy(row), refusal === null)
  }

  /** The recipient picker: a button for each member by name, then Baggage, three to a row; returns the last row's bottom. */
  private drawRecipients(): number {
    const pitch = (DETAILS_W - RECIPIENT_W) / (RECIPIENTS_PER_ROW - 1)
    const list = recipients(this.expedition)
    list.forEach(({ id, label }, i) => {
      const at = { x: DETAILS_X + RECIPIENT_W / 2 + pitch * (i % RECIPIENTS_PER_ROW), y: RECIPIENT_Y + Math.floor(i / RECIPIENTS_PER_ROW) * RECIPIENT_ROW_H, width: RECIPIENT_W, height: RECIPIENT_H }
      this.recipientsAt.push({ id, at })
      this.filterButton(at, label, () => this.pickRecipient(id), id === this.recipient, 'ui.click', true)
    })
    return RECIPIENT_Y + (Math.ceil(list.length / RECIPIENTS_PER_ROW) - 1) * RECIPIENT_ROW_H + RECIPIENT_H / 2
  }

  /**
   * The preview from `top`, kept above `bottom`: while it would pass, comparison lines are cut, the others first and then Attack, AP and
   * Strength last (what the hero pays to wield it), "…" ending the last line kept before the price; the header and the price
   * always stay. At 11 px, or at 10 px where 11 would cut a line of what the hero pays.
   */
  private drawPreview(lines: string[], top: number, bottom: number): void {
    const [header, ...rest] = lines.slice(0, -1)
    const price = lines.at(-1)!
    const paid = (line: string) => /^(Strength|Attack|AP):/.test(line)
    // The orders of cutting: every comparison line kept, then fewer, other lines going before those of what the hero pays.
    const cuts: string[][] = [rest]
    const others = rest.map((line, i) => (paid(line) ? -1 : i)).filter((i) => i >= 0)
    const keep = new Set(rest.map((_, i) => i))
    // What the hero pays goes last: Attack, then AP, then Strength.
    const payOrder = ['Attack:', 'AP:', 'Strength:']
    const payCuts = rest.map((_, i) => i).filter((i) => !others.includes(i)).sort((a, b) => payOrder.findIndex((p) => rest[a].startsWith(p)) - payOrder.findIndex((p) => rest[b].startsWith(p)))
    for (const i of [...others.reverse(), ...payCuts]) {
      keep.delete(i)
      cuts.push(rest.filter((_, j) => keep.has(j)))
    }
    const draw = (kept: string[], size: number) => {
      const cut = kept.length < rest.length
      const shown = [header, ...kept.map((line, i) => (cut && i === kept.length - 1 ? `${line}…` : line)), price]
      if (cut && kept.length === 0) shown[0] = `${header}…`
      const text = this.add.text(DETAILS_X, top, shown.join('\n'), { fontFamily: FONT, fontSize: `${size}px`, color: TEXT, wordWrap: { width: DETAILS_W }, lineSpacing: size > 10 ? 2 : 1 })
      return { text, shown, fits: top + text.height <= bottom, all: rest.filter(paid).every((line) => kept.includes(line)) }
    }
    let chosen: ReturnType<typeof draw> | null = null
    for (const size of [11, 10]) {
      for (const kept of cuts) {
        const tried = draw(kept, size)
        if (tried.fits || kept === cuts.at(-1)) {
          chosen?.text.destroy()
          chosen = tried
          break
        }
        tried.text.destroy()
      }
      if (chosen!.fits && chosen!.all) break
    }
    this.frame.add(chosen!.text)
    this.previewBox = { top, bottom: top + chosen!.text.height, lines: chosen!.shown }
  }

  /** What the recipient wears, under the Buy list: their name, then a cell a slot (the item's icon, or a faint square), the selected item's slot outlined in gold. */
  private drawWornStrip(selected: Item | null): void {
    const member = this.recipientMember()
    if (!member || this.recipient === 'baggage') return
    const name = this.add.text(LIST_X + 4, STRIP_Y, member.name, { fontFamily: FONT, fontSize: '11px', color: DIM }).setOrigin(0, 0.5)
    fitText(name, STRIP_X - 10 - 2 - (LIST_X + 4))
    this.frame.add(name)
    const cells = wornStrip(member, selected?.slot ?? null).map((cell, i) => {
      const at = { x: STRIP_X + i * STRIP_PITCH, y: STRIP_Y }
      const worn = member.equipment[cell.slot]
      if (worn) this.drawIcon(worn, at.x, at.y, false)
      else this.frame.add(this.add.rectangle(at.x, at.y, 18, 18, 0x1b1712, 0.6).setStrokeStyle(1, 0x3a3024))
      if (cell.marked) this.frame.add(this.add.rectangle(at.x, at.y, 22, 22).setStrokeStyle(1, 0xc9a227))
      return { ...cell, at }
    })
    this.wornStripShown = { member: this.recipient, cells }
  }

  /** The Sell tab's column while no material or rune is selected: the confirmation of a sale with worn gear, else the queue. */
  private drawSale(): void {
    const lines = queuedLines(saleLines(this.gameState, this.expedition), this.queue)
    if (this.confirmingSale) this.drawSaleWarning(lines)
    else this.drawQueue(lines)
  }

  /** The queue: its heading, six two-line entries a page (a click puts one back) with a pager past six, the total, and Sell all. */
  private drawQueue(lines: SaleLine[]): void {
    const total = queueTotal(lines)
    const heading = lines.length ? `To sell: ${lines.length === 1 ? '1 item' : `${lines.length} items`}` : 'Click an item to add it to the sale.'
    this.frame.add(this.add.text(DETAILS_X, GOODS_LIST_TOP, heading, { fontFamily: FONT, fontSize: '12px', color: lines.length ? GOLD : DIM, wordWrap: { width: DETAILS_W } }))
    const pages = Math.max(1, Math.ceil(lines.length / QUEUE_LINES))
    this.queuePage = Math.min(this.queuePage, pages - 1)
    const page = lines.slice(this.queuePage * QUEUE_LINES, (this.queuePage + 1) * QUEUE_LINES)
    this.queueShown = lines.map((line) => ({ line, at: null }))
    page.forEach((line, i) => {
      const at = this.drawQueueLine(line, QUEUE_LINE_TOP + i * QUEUE_LINE_H)
      this.queueShown[this.queuePage * QUEUE_LINES + i].at = at
    })
    if (pages > 1) {
      const pager = (x: number): Rect => ({ x, y: QUEUE_PAGER_Y, width: 30, height: 20 })
      this.button('queuePrev', pager(DETAILS_X + 15), '‹', () => this.turnQueuePage(-1), this.queuePage > 0)
      this.frame.add(this.add.text(DETAILS_X + DETAILS_W / 2, QUEUE_PAGER_Y, `${this.queuePage + 1} of ${pages}`, { fontFamily: FONT, fontSize: '11px', color: DIM }).setOrigin(0.5))
      this.button('queueNext', pager(DETAILS_X + DETAILS_W - 15), '›', () => this.turnQueuePage(1), this.queuePage < pages - 1)
    }
    if (lines.length) {
      const text = this.add.text(DETAILS_X, QUEUE_TOTAL_Y, `Total: ${total} gold`, { fontFamily: FONT, fontSize: '12px', color: TEXT }).setOrigin(0, 0.5)
      this.frame.add(text)
      this.totalBox = { top: text.y - text.height / 2, bottom: text.y + text.height / 2 }
    }
    const at = { x: DETAILS_X + DETAILS_W / 2, y: CONFIRM_Y, width: DETAILS_W, height: 32 }
    this.button('sellQueue', at, `Sell all for ${total} gold`, () => this.onSellQueue(), lines.length > 0)
  }

  /** A queued entry, two lines tall: the icon, the name and what it fetches, and whose it is under them (worn in gold). */
  private drawQueueLine(line: SaleLine, top: number): Point {
    const centre = { x: DETAILS_X + DETAILS_W / 2, y: top + QUEUE_LINE_H / 2 }
    const back = this.add.rectangle(centre.x, centre.y, DETAILS_W, QUEUE_LINE_H - 2, 0x1b1712, 0.95).setStrokeStyle(1, line.wearer ? 0x8a6d1f : 0x3a3024).setInteractive({ useHandCursor: true })
    back.on('pointerover', () => {
      back.setFillStyle(0x2c2418, 0.95)
      this.showHover(line)
    })
    back.on('pointerout', () => {
      back.setFillStyle(0x1b1712, 0.95)
      this.unhover()
    })
    back.on('pointerdown', () => {
      playCue(this, 'ui.click')
      this.time.delayedCall(0, () => this.toggleQueue(line.place))
    })
    this.frame.add(back)
    this.drawIcon(line.item, DETAILS_X + 12, centre.y, line.wearer !== null)
    const price = this.add.text(DETAILS_X + DETAILS_W - 6, top + 9, `+${line.price}g`, { fontFamily: FONT, fontSize: '12px', color: GOLD }).setOrigin(1, 0.5)
    const name = this.add.text(DETAILS_X + 26, top + 9, line.item.name, { fontFamily: FONT, fontSize: '12px', color: TEXT }).setOrigin(0, 0.5)
    fitText(name, DETAILS_W - 26 - price.width - 12)
    const owner = this.add.text(DETAILS_X + 26, top + 22, line.owner, { fontFamily: FONT, fontSize: '10px', color: line.wearer ? GOLD : DIM }).setOrigin(0, 0.5)
    fitText(owner, DETAILS_W - 32)
    this.frame.add([name, price, owner])
    return centre
  }

  /**
   * The confirmation of a sale with worn gear, in the queue's place: who loses what, what the sale fetches, and Back and Sell.
   * The lines are set smaller while they would run into the buttons (seven lines, each wrapped to two).
   */
  private drawSaleWarning(lines: SaleLine[]): void {
    const warning = wornWarning(lines)
    this.saleWarningShown = warning
    this.frame.add(this.add.text(DETAILS_X, GOODS_LIST_TOP, 'Sell gear that is worn?', { fontFamily: FONT, fontSize: '14px', color: GOLD }))
    let body: Phaser.GameObjects.Text | null = null
    let fetches: Phaser.GameObjects.Text | null = null
    for (const size of [12, 11, 10]) {
      body?.destroy()
      fetches?.destroy()
      const style = { fontFamily: FONT, fontSize: `${size}px`, color: TEXT, wordWrap: { width: DETAILS_W }, lineSpacing: 2 }
      body = this.add.text(DETAILS_X, WARNING_TOP, warning.join('\n'), style)
      fetches = this.add.text(DETAILS_X, body.y + body.height + 8, `The sale fetches ${queueTotal(lines)} gold.`, { ...style, color: GOLD })
      if (fetches.y + fetches.height <= WARNING_BOTTOM) break
    }
    this.frame.add([body!, fetches!])
    this.totalBox = { top: fetches!.y, bottom: fetches!.y + fetches!.height }
    const half = (x: number): Rect => ({ x, y: CONFIRM_Y, width: DETAILS_W / 2 - 4, height: 32 })
    this.button('saleBack', half(DETAILS_X + DETAILS_W / 4 - 2), 'Back', () => this.backFromSale())
    this.button('saleConfirm', half(DETAILS_X + (DETAILS_W * 3) / 4 + 2), 'Sell', () => this.onSellQueue(true))
  }

  /** The hover pane over the queue column: the item, whose it is, its stats (read by its hero's AP and strength) and what it fetches. */
  private showHover(line: SaleLine): void {
    this.unhover()
    const member = line.place.from === 'baggage' ? null : this.expedition.members[line.place.member]
    const stats = member ? statLines(line.item, memberNumbers(member).ap, memberNumbers(member).strength) : statLines(line.item)
    const lines = [line.item.name, line.owner, ...stats, `Fetches ${line.price} gold.`]
    const { x, y, scale } = this.frame
    const pane = this.add.container(x, y).setScale(scale)
    const top = GOODS_LIST_TOP - 4
    pane.add([
      this.add.rectangle(DETAILS_X - 6, top, DETAILS_W + 12, HOVER_BOTTOM - top, 0x241d15, 1).setOrigin(0).setStrokeStyle(1, 0x6b5a3a),
      this.add.text(DETAILS_X, GOODS_LIST_TOP, line.item.name, { fontFamily: FONT, fontSize: '14px', color: GOLD, wordWrap: { width: DETAILS_W } }),
      this.add.text(DETAILS_X, GOODS_LIST_TOP + 22, line.owner, { fontFamily: FONT, fontSize: '12px', color: line.wearer ? GOLD : DIM }),
      this.add.text(DETAILS_X, GOODS_LIST_TOP + 44, [...stats, `Fetches ${line.price} gold.`].join('\n'), { fontFamily: FONT, fontSize: '12px', color: TEXT, wordWrap: { width: DETAILS_W }, lineSpacing: 4 }),
    ])
    this.hover = { pane, lines }
  }

  private unhover(): void {
    this.hover?.pane.destroy()
    this.hover = null
  }

  /**
   * The Sell tab's exchange of a held rune, in the details' place: the held runes of its rank to give with it,
   * the kinds the post trades for, the confirm line, its refusal, and Back and Exchange under them.
   */
  private drawExchange(exchange: NonNullable<TradingPostScene['exchange']>): void {
    const { give, other, take } = exchange
    const { rank } = parseRuneKey(give)!
    const style = { fontFamily: FONT, fontSize: '12px', color: DIM, wordWrap: { width: DETAILS_W } }
    const pickW = DETAILS_W / PICK_COLUMNS
    /** Lays out a picker's buttons `PICK_COLUMNS` a row from `top`; returns where the next line may start. */
    const picker = <T>(top: number, choices: readonly T[], label: (choice: T) => string, marked: (choice: T) => boolean, pick: (choice: T) => void, shown: (choice: T, at: Point) => void): number => {
      choices.forEach((choice, i) => {
        const at = { x: DETAILS_X + pickW * ((i % PICK_COLUMNS) + 0.5), y: top + PICK_H / 2 + Math.floor(i / PICK_COLUMNS) * PICK_ROW_H, width: pickW - 6, height: PICK_H }
        shown(choice, at)
        addPanelButton(this, this.frame, at, label(choice), () => this.time.delayedCall(0, () => pick(choice)), { marked: marked(choice), fontSize: 11 })
      })
      return top + Math.ceil(choices.length / PICK_COLUMNS) * PICK_ROW_H
    }
    const partners = exchangePartners(this.gameState.runes, give)
    const drawn: NonNullable<TradingPostScene['exchangeShown']> = { partners: [], kinds: [], line: null, refusal: null }
    this.frame.add(this.add.text(DETAILS_X, this.listTop, `Exchange ${runeName(give)}`, { ...style, fontSize: '14px', color: GOLD }))
    this.frame.add(this.add.text(DETAILS_X, this.listTop + 24, partners.length ? 'Give it with:' : `The pouch holds no other rune of its rank.`, style))
    let y = picker(this.listTop + 42, partners, pickLabel, (key) => key === other, (key) => this.pickExchange({ other: key }), (key, at) => drawn.partners.push({ key, at }))
    this.frame.add(this.add.text(DETAILS_X, y + 6, 'Take one of:', style))
    y = picker(y + 24, SHOP_RUNES, (kind) => pickLabel(runeKey(kind, rank)), (kind) => kind === take, (kind) => this.pickExchange({ take: kind }), (kind, at) => drawn.kinds.push({ kind, at }))
    const ready = other !== null && take !== null
    const refusal = ready ? exchangeRuneRefusal(this.gameState, this.expedition, [give, other], take) : null
    drawn.line = ready ? exchangeLine(give, other, take) : null
    const line = this.add.text(DETAILS_X, y + 8, drawn.line ?? 'Pick a rune to give with it, and one to take.', { ...style, color: ready ? TEXT : DIM })
    this.frame.add(line)
    drawn.refusal = refusal
    // Told once: after a refused click the message line says it.
    if (refusal && refusal !== this.message) {
      const text = this.add.text(DETAILS_X, line.y + line.height + 4, refusal, { ...style, color: REFUSED })
      this.frame.add(text)
      this.refusalBox = { top: text.y, bottom: text.y + text.height }
    }
    this.exchangeShown = drawn
    this.drawRuneNote(LIST_X + 4, BUTTON_Y, LIST_W, '11px', true)
    const half = (x: number): Rect => ({ x, y: CONFIRM_Y, width: DETAILS_W / 2 - 4, height: 32 })
    this.button('exchangeBack', half(DETAILS_X + DETAILS_W / 4 - 2), 'Back', () => this.endExchange())
    this.button('exchangeConfirm', half(DETAILS_X + (DETAILS_W * 3) / 4 + 2), 'Exchange', () => this.onExchange(), ready && refusal === null, false, ready)
  }

  // ---- the Routes tab ----------------------------------------------------------

  private drawRoutes(): void {
    const { world } = this.gameState
    const all = this.routeAll
    const paged = all.length > ROUTE_ROWS
    const rowH = paged ? ROUTE_PAGED_ROW_H : ROUTE_ROW_H
    const rows = all.slice(this.page * ROUTE_ROWS, (this.page + 1) * ROUTE_ROWS)
    // The row clicked, else the page's first.
    const chosen = rows.find((r) => r.partner === this.routeChosen) ?? rows[0] ?? null
    const limit = routeLimit(world)
    const heading =
      limit === 0
        ? `Routes need the ${tradingPostName(4)} (trading post level 4).`
        : rows.length === 0
          ? `No partner trades with ${encampmentName(world)} yet: walk to one on the map.`
          : `Routes: ${world.routes.length} of ${limit} open.`
    this.frame.add(this.add.text(LIST_X + 4, 126, heading, { fontFamily: FONT, fontSize: '13px', color: limit === 0 ? REFUSED : GOLD, wordWrap: { width: LIST_W } }))
    rows.forEach((row, i) => this.drawRouteRow(row, (paged ? ROUTE_PAGED_TOP : ROUTE_TOP) + i * rowH, rowH, row === chosen))
    this.drawMinimap(chosen)
  }

  private drawRouteRow(row: RouteRow, y: number, height: number, marked: boolean): void {
    const centre = { x: LIST_X + LIST_W / 2, y: y + height / 2 }
    const line = row.status === 'closed' ? routeOffer(row) : routeState(row)
    const back = this.add
      .rectangle(centre.x, centre.y, LIST_W, height - 4, marked ? 0x3a2f1c : 0x1b1712, 0.95)
      .setStrokeStyle(1, marked ? 0xc9a227 : 0x3a3024)
      .setInteractive({ useHandCursor: true })
    back.on('pointerdown', () => {
      playCue(this, 'ui.click')
      this.time.delayedCall(0, () => this.chooseRoute(row.partner))
    })
    const color = row.status === 'raided' ? RAIDED : row.silent ? DIM : marked ? GOLD : TEXT
    const text = this.add.text(LIST_X + 8, centre.y, line, { fontFamily: FONT, fontSize: '12px', color, wordWrap: { width: ROUTE_TEXT_W }, lineSpacing: 2 }).setOrigin(0, 0.5)
    this.frame.add([back, text])
    let open: Point | null = null
    if (row.status === 'closed') {
      open = { x: LIST_X + LIST_W - OPEN_W / 2 - 8, y: centre.y }
      // A refused Open is faint but clickable: its click tells the refusal.
      addPanelButton(this, this.frame, { ...open, width: OPEN_W, height: 28 }, 'Open', () => this.time.delayedCall(0, () => this.onOpenRoute(row)), {
        enabled: true,
        dimmed: row.refusal !== null,
        fontSize: 13,
        cue: null,
      })
    }
    this.routeLines.push({ row, line, open, openEnabled: row.status === 'closed' && row.refusal === null, selected: marked })
  }

  /** The board's outline, the known nests and partners, the home, and the chosen row's road. */
  private drawMinimap(row: RouteRow | null): void {
    const { world } = this.gameState
    const board = minimapBoard(world.board, MINIMAP)
    const home = encampment(world).position
    const g = this.add.graphics()
    g.fillStyle(0x1b1712, 1).fillRect(board.x, board.y, board.width, board.height)
    g.lineStyle(1, 0x6b5a3a, 1).strokeRect(board.x, board.y, board.width, board.height)
    const at = (hex: typeof home): Point => minimapPoints(world.board, [], hex, MINIMAP)[0]
    for (const nest of world.locations.filter((l) => l.kind === 'monsters' && world.sighted.includes(l.id))) {
      const p = at(nest.position)
      g.fillStyle(0xb23a3a, 1).fillRect(p.x - 2, p.y - 2, 4, 4)
    }
    for (const partner of world.contacted.map((id) => world.locations.find((l) => l.id === id)).filter((l) => l !== undefined)) {
      const p = at(partner.position)
      g.fillStyle(0xe8c766, 1).fillCircle(p.x, p.y, 3)
    }
    if (row?.road) {
      const points = minimapPoints(world.board, row.road, home, MINIMAP)
      g.lineStyle(2, row.status === 'raided' || row.raid ? ROAD_COLORS.raided : ROAD_COLORS.secure, 1).beginPath().moveTo(points[0].x, points[0].y)
      for (const p of points.slice(1)) g.lineTo(p.x, p.y)
      g.strokePath()
    }
    const h = at(home)
    g.fillStyle(0xffffff, 1).fillCircle(h.x, h.y, 4)
    this.frame.add(g)
    // The road's length is in its row; a caption only when there is no road to draw.
    const caption = row ? (row.road ? null : `No road to ${row.name}`) : 'Nothing to show yet.'
    // Under the minimap, stacked: the caption, the notes (the raid, why security is short, the good's condition), the refusal.
    // Told once: once Open was clicked, the message line says the refusal.
    const refusal = row?.status === 'closed' && row.refusal && row.refusal !== this.message ? row.refusal : null
    // With a refusal to tell, the good's condition gives way to it.
    const notes = row ? routeNotes(row, { good: refusal === null }) : []
    const items: { text: string; color: string; kind: 'caption' | 'note' | 'refusal' }[] = [
      ...(caption ? [{ text: caption, color: DIM, kind: 'caption' as const }] : []),
      ...notes.map((text) => ({ text, color: TEXT, kind: 'note' as const })),
      ...(refusal ? [{ text: refusal, color: REFUSED, kind: 'refusal' as const }] : []),
    ]
    const top = MINIMAP.y + MINIMAP.height + 8
    const texts = items.map((item) => this.add.text(DETAILS_X, 0, item.text, { fontFamily: FONT, fontSize: '12px', color: item.color, wordWrap: { width: DETAILS_W }, lineSpacing: 2 }))
    const height = () => texts.reduce((sum, t) => sum + (t.active ? t.height + STACK_GAP : 0), 0)
    // Kept above the message line: the notes give way from the last (the good's, then security's), never the refusal.
    for (let i = items.length - 1; i >= 0 && top + height() > STACK_BOTTOM; i--) {
      if (items[i].kind === 'note') texts[i].destroy()
    }
    let y = top
    this.routeNotes = []
    items.forEach((item, i) => {
      if (!texts[i].active) return
      texts[i].setY(y)
      this.frame.add(texts[i])
      y += texts[i].height + STACK_GAP
      if (item.kind === 'note') this.routeNotes.push(item.text)
      if (item.kind === 'refusal') this.routeRefusal = item.text
    })
    this.routeStackBottom = y - STACK_GAP
  }

  /** The message line, centred on `MESSAGE_Y`; its height is kept for the probe. */
  private messageLine(): Phaser.GameObjects.Text {
    const text = this.add
      .text(CENTRE_X, MESSAGE_Y, this.message, { fontFamily: FONT, fontSize: '13px', color: TEXT, align: 'center', wordWrap: { width: FRAME_W - 40 } })
      .setOrigin(0.5)
    this.messageHeight = this.message ? text.height : 0
    return text
  }

  private chooseRoute(partner: string): void {
    this.routeChosen = partner
    this.render()
  }

  /** Opens the route, or says why not; the road is drawn on the minimap after. */
  private onOpenRoute(row: RouteRow): void {
    const refusal = openRouteRefusal(this.gameState, this.expedition, row.partner)
    playCue(this, refusalCue(refusal, 'world.build'))
    this.message = refusal ?? describeWorldEvent(openRoute(this.gameState, this.expedition, row.partner))
    this.routeChosen = row.partner
    this.render()
  }

  /** `refusable` (the confirms') keeps a refused button faint but clickable, its click telling the refusal; others are greyed and take no click. */
  private button(key: keyof TradingPostProbe['buttons'], at: Rect, label: string, onClick: () => void, enabled = true, marked = false, refusable = CONFIRMS.includes(key)): void {
    this.controls[key] = { at, enabled }
    // The tabs sound a tab; a confirm sounds its own outcome (a refused one is faint but still clickable, and sounds the refusal); the rest a click or a back.
    const cue = refusable ? null : key === 'buyTab' || key === 'sellTab' || key === 'routesTab' ? 'ui.tab' : buttonCue(label)
    // Next tick: the redraw a click leads to destroys the button whose handler this runs in.
    addPanelButton(this, this.frame, at, label, () => this.time.delayedCall(0, onClick), { enabled: enabled || refusable, dimmed: refusable && !enabled, marked, fontSize: 13, cue })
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
    // The hover pane is laid over the frame where it was; the next pointerover builds it again where the frame now is.
    this.unhover()
  }

  // ---- actions ---------------------------------------------------------------

  private show(tab: Tab): void {
    this.tab = tab
    this.offset = 0
    this.page = 0
    this.filter = { ...OPENING_FILTER }
    this.sellFilter = 'all'
    this.confirmingSale = false
    this.selected = null
    this.exchange = null
    this.routeChosen = null
    this.message = ''
    this.render()
  }

  /** A new Sell filter: back to the first page, nothing selected. */
  private setSellFilter(filter: SellFilter): void {
    this.sellFilter = filter
    this.offset = 0
    this.page = 0
    this.selected = null
    this.exchange = null
    this.render()
  }

  /** Moves a gear line into the queue, or a queued one back to the list; any material or rune selected is let go. */
  private toggleQueue(place: ItemPlace): void {
    this.queue = toggleQueued(this.queue, place)
    this.selected = null
    this.exchange = null
    this.confirmingSale = false
    this.render()
  }

  private turnQueuePage(by: number): void {
    this.queuePage += by
    this.render()
  }

  /** Sells the queue, all or nothing; with worn gear in it, first asks (unless `confirmed`, the confirmation's Sell). */
  private onSellQueue(confirmed = false): void {
    const lines = queuedLines(saleLines(this.gameState, this.expedition), this.queue)
    if (!confirmed && lines.length > 0 && lines.some((line) => line.wearer)) {
      playCue(this, 'ui.click')
      this.confirmingSale = true
      this.message = ''
      this.render()
      return
    }
    const refusal = sellItems(this.gameState, this.expedition, this.queue)
    if (!refusal) {
      this.queue = []
      this.queuePage = 0
      this.confirmingSale = false
    }
    this.act(refusal, saleMessage(lines.length, queueTotal(lines)), true)
  }

  /** From the confirmation back to the queue, as it was. */
  private backFromSale(): void {
    this.confirmingSale = false
    this.render()
  }

  /** A new filter: back to the first page, nothing selected. */
  private setFilter(filter: Filter): void {
    this.filter = filter
    this.offset = 0
    this.page = 0
    this.selected = null
    this.render()
  }

  private select(id: string | null): void {
    // Another Goods line: the last purchase's words were about the line before.
    if (this.tab === 'buy' && this.filter.slot === 'goods' && id !== this.selected) this.message = ''
    // A material or rune's details take the column from a sale's confirmation, which then ends.
    if (id) this.confirmingSale = false
    this.selected = id
    this.exchange = null
    this.render()
  }

  /** The selected rune's exchange, nothing picked yet. */
  private startExchange(give: RuneKey): void {
    this.exchange = { give, other: null, take: null }
    this.message = ''
    this.render()
  }

  private pickExchange(pick: { other: RuneKey } | { take: RuneId }): void {
    if (!this.exchange) return
    this.exchange = { ...this.exchange, ...pick }
    this.render()
  }

  /** Back to the rune's details. */
  private endExchange(): void {
    this.exchange = null
    this.render()
  }

  /** Exchanges the two runes picked for the kind picked; the rune given stays selected while the pouch holds more of it. */
  private onExchange(): void {
    if (!this.exchange) return
    const { give, other, take } = this.exchange
    if (!other || !take) return
    const refusal = exchangeRunes(this.gameState, this.expedition, [give, other], take)
    if (!refusal) {
      this.exchange = null
      if (pouchCount(this.gameState.runes, give) === 0) this.selected = null
    }
    this.act(refusal, exchangedLine(give, other, take), true)
  }

  /** Hears a rumour: the message line tells where the nest lies, and the map shows it. */
  private onHearRumour(): void {
    const heard = hearRumour(this.gameState, this.expedition)
    if (typeof heard === 'string') this.act(heard, '', true)
    else this.act(null, heard.words, true)
  }

  private scroll(by: number): void {
    const last = Math.max(0, this.rows().length - this.rowsPerPage)
    const offset = Phaser.Math.Clamp(this.offset + by, 0, last)
    if (offset === this.offset) return
    this.offset = offset
    this.render()
  }

  private drawSort(count: number): void {
    const y = this.pageY
    SORT_KEYS.forEach((key, i) => {
      const marked = this.sort?.key === key
      const label = marked ? key + (this.sort?.descending ? ' ↓' : ' ↑') : key
      this.button(key, { x: LIST_X + 39 + i * 81, y, width: 77, height: 25 }, label, () => {
        this.sort = { key, descending: marked ? !this.sort?.descending : key === 'Damage' }
        this.offset = 0
        this.render()
      }, true, marked)
    })
    if (count <= this.rowsPerPage) return
    const step = this.rowsPerPage
    this.button('prev', { x: LIST_X + 339, y, width: 28, height: 25 }, '▲', () => this.scroll(-step), this.offset > 0)
    this.button('next', { x: LIST_X + 405, y, width: 28, height: 25 }, '▼', () => this.scroll(step), this.offset + step < count)
    this.frame.add(this.add.text(LIST_X + 372, y, `${this.offset + 1}/${count}`, { fontFamily: FONT, fontSize: '10px', color: TEXT }).setOrigin(0.5))
  }

  private turnPage(by: number): void {
    this.page += by
    // A turned Routes page selects its first row.
    if (this.tab === 'routes') this.routeChosen = this.routeAll[this.page * ROUTE_ROWS]?.partner ?? null
    this.render()
  }

  /** Says why an action was refused, or `done`, and draws the post as it now stands. */
  private act(refusal: string | null, done: string, keepSelection = false): void {
    playCue(this, refusalCue(refusal, 'world.coins'))
    this.message = refusal ?? done
    this.refusedNow = refusal !== null
    if (!refusal && !keepSelection) this.selected = null
    this.render()
  }

  /** Buys the line's item into the recipient's pack (its first empty space, which becomes the Equip offer) or the baggage. */
  private onBuy(row: Row): void {
    const into = this.recipient === 'baggage' ? undefined : this.recipient
    const member = into === undefined ? null : this.expedition.members[into]
    const index = member ? member.backpack.indexOf(null) : -1
    const refusal = buy(this.gameState, this.expedition, row.id, into)
    if (!refusal) this.offer = member ? { from: 'backpack', party: this.expedition.id, member: into!, index, itemId: row.id } : null
    const done = boughtMessage(row.item!, row.price, member)
    if (!refusal) this.offerMessage = done
    this.act(refusal, done, true)
  }

  /** A new recipient for gear, which ends the Equip offer. */
  private pickRecipient(id: Recipient): void {
    if (id !== this.recipient) this.offer = null
    this.recipient = id
    this.render()
  }

  /** Puts the offer's item on its member, the item replaced going into the pack (or the baggage, should it be full); the line stays selected. */
  private onEquip(): void {
    const offer = this.offer
    if (offer?.from !== 'backpack') return
    const member = this.expedition.members[offer.member]
    const before = { ...member.equipment }
    const loose = this.expedition.baggage.length
    const refusal = equipFromPack(this.gameState, offer)
    playCue(this, refusalCue(refusal, 'ui.gear'))
    this.offer = null
    this.message = refusal ?? equippedMessage(member, before, member.equipment, this.expedition.baggage.slice(loose).map((item) => item.id))
    this.refusedNow = refusal !== null
    this.column.refresh(null)
    this.render()
  }

  /** Buys `amount` of the good into the stock, from the post or its partner; the line stays selected. */
  private onBuyGood(row: Row, amount: number): void {
    const bought = row.good!.kind === 'material' ? buyMaterial(this.gameState, this.expedition, row.material!, amount) : buyGood(this.gameState, this.expedition, row.material!, amount)
    this.act(bought, `Bought ${amount} ${materialName(row.material!)} for ${amount * row.price} gold.`, true)
  }

  private onBuyRune(row: Row): void {
    this.act(buyRune(this.gameState, this.expedition, row.rune!), `Bought the ${row.label} for ${row.price} gold. It is in the rune pouch.`, true)
  }

  /** Sells one rune of the line; the line stays selected while the pouch holds more of it. */
  private onSellRune(row: Row): void {
    const left = pouchCount(this.gameState.runes, row.rune!) - 1
    this.act(sellRune(this.gameState, this.expedition, row.rune!), `Sold the ${runeName(row.rune!)} for ${row.price} gold.`, left > 0)
  }

  private onSellMaterial(row: Row, amount: number): void {
    const left = row.amount! - amount
    this.act(sellMaterial(this.gameState, this.expedition, row.material!, amount), `Sold ${amount} ${materialName(row.material!)} for ${amount / MATERIALS_PER_GOLD} gold.`, left >= MATERIALS_PER_GOLD)
  }

  /**
   * Back from the character panel, which tells the member it last showed: the tab, filter, page, selection and queue
   * are kept, and drawn from the game as the panel left it. Gear is now bought for that member (the picker still
   * chooses), which ends an offer to another; an offer whose item moved ends too, and with it the message that it is
   * in the pack, should that still be showing.
   */
  private onPanelClosed(member: number): void {
    if (this.offer && !itemAt(this.gameState, this.offer)) {
      this.offer = null
      if (this.message === this.offerMessage) this.message = ''
    }
    if (this.expedition.members[member]) {
      if (member !== this.recipient) this.offer = null
      this.recipient = member
    }
    this.column.refresh(null)
    this.render()
  }

  /** Back to the encampment, the trading post's details showing. */
  private close(): void {
    this.scene.start('Encampment', { game: this.gameState, party: this.expedition.id, select: 'trading_post' })
    this.scene.bringToTop('Encampment')
  }
}
