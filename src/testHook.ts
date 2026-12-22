import type Phaser from 'phaser'
import type { AttributeId } from './character/attributes.ts'
import type { CharacterDraft } from './character/creation.ts'
import type { PortraitId } from './character/portraits.ts'
import type { SkillId } from './character/skills.ts'
import type { SpellId } from './combat/spells.ts'
import type { BattleEvent, BattleState, UnitId } from './engine/battleEngine.ts'
import type { Forecast } from './game/forecast.ts'
import type { FacilityId } from './game/encampment.ts'
import type { WorldState } from './game/worldMap.ts'
import type { Hex } from './grid/hex.ts'
import type { FamilyId } from './inventory/catalog.ts'
import type { EquipmentSlot } from './inventory/inventory.ts'
import type { RuneId, RuneKey } from './inventory/runes.ts'
import type { Point } from './scenes/boardGeometry.ts'
import type { Rect } from './scenes/mapScroll.ts'
import { audioLog, limiter, musicVolume, playCue, type AudioLogEntry } from './scenes/soundPlayer.ts'
import { CUES, type CueId } from './scenes/sounds.ts'
import type { Skill, SkillMenuRow } from './scenes/skillMenu.ts'
import type { SellFilter } from './scenes/sellQueue.ts'

/**
 * What the in-browser tests (e2e/) see of the running game. The page is one
 * canvas, with nothing in it for a test to select, so each scene has a
 * `probe()` that tells where its controls are on screen and what state it
 * shows, and `installTestHook` puts those within a test's reach as
 * `window.__yomi`, in dev builds only. Probes must be plain data: they are
 * sent to the test as JSON.
 */

/** A button: its centre on screen, whether it is shown and whether a click on it does anything. */
export interface ButtonProbe extends Point {
  visible: boolean
  enabled: boolean
  /** The button's width, when it is made by buttonProbe from a container, so a test can bound its edges (x is its centre). */
  width?: number
}

/** A party member's portrait in the column at the left, by its centre on screen; see partyPanel.ts for what a click does. */
export interface PortraitProbe extends Point {
  name: string
  level: number
  /** Whether the member has skill points or a perk to spend, which its portrait marks. */
  canAdvance: boolean
  /** Whether it is the member marked: the one a panel opens for, and in battle the unit selected. */
  active: boolean
}

export interface MenuProbe {
  showingOptions: boolean
  /** Whether the save slots are shown, which the Load button does. */
  showingLoad: boolean
  /** Whether the player's manual is laid over the menu, which the Manual button does. */
  showingManual: boolean
  /** Whether the paused game's tutorial is on; null with no game under the menu. */
  tutorial: boolean | null
  /** `continue` is enabled over a paused game, or when a slot can be loaded. */
  buttons: {
    new: ButtonProbe
    continue: ButtonProbe
    load: ButtonProbe
    options: ButtonProbe
    manual: ButtonProbe
    back: ButtonProbe
    /** The options' switch for the paused game's tutorial, shown only over a game. */
    tutorial: ButtonProbe
  }
  /** The three save slots' rows, each with the line it reads; enabled when it holds a game that can be loaded. */
  slots: Array<ButtonProbe & { line: string }>
  /** The options' volume sliders, top first: a click at x between `left` (0) and `right` (1) on row `y` sets the level. */
  sliders: Array<{ channel: string; label: string; level: number; visible: boolean; y: number; left: number; right: number }>
}

export interface PartyProbe {
  /** The choice between the two ways to start, the roster, the prerolls to fill a place with, or the prompt for a slot to overwrite. */
  view: 'choice' | 'roster' | 'prerolls' | 'overwrite'
  /** The encampment's name as typed on the roster, which the new game's encampment takes. */
  encampmentName: string
  /** Whether the roster's tutorial box is ticked, which the new game's tutorial takes. */
  tutorial: boolean
  /** A row for each place up to the party limit: a member with Edit and Remove, or an empty place with Create and Preroll. */
  rows: Array<{ name: string | null; edit: ButtonProbe; remove: ButtonProbe; create: ButtonProbe; preroll: ButtonProbe }>
  /** `readyMade` and `createOwn` are the choice's; `begin` is the roster's, enabled with a member or more. */
  buttons: { readyMade: ButtonProbe; createOwn: ButtonProbe; begin: ButtonProbe; back: ButtonProbe; tutorial: ButtonProbe }
  /** The ready-made party's portraits under its button, on the choice: nothing to click, but a hover tells of the member. */
  readyMade: Array<ButtonProbe & { name: string; role: string }>
  /** The prerolls' portraits, on their view: a click adds one to the party; one already in it is disabled. */
  prerolls: Array<ButtonProbe & { name: string; role: string }>
  /** The lines the hover shows of the ready-made member or preroll under the pointer, its name first; empty with none. */
  info: string[]
  /** The overwrite prompt's rows, one for each save slot, each with the line it reads. */
  slots: Array<ButtonProbe & { line: string }>
}

/** The steps of character creation, in the order Next walks them. */
export type CreationStep = 'attributes' | 'skills' | 'perks' | 'name'

export interface CreationProbe {
  step: CreationStep
  /** Whether a member of the party is being edited, not a new one created. */
  editing: boolean
  /** What has been chosen so far. */
  draft: CharacterDraft
  /** What is left to place of each kind. */
  attributePoints: number
  skillPoints: number
  perkPoints: number
  /** Which tree the perks step shows, and its tabs, Warrior to Cleric (keys 1 to 4 switch them too). */
  tree: 'warrior' | 'scout' | 'mage' | 'cleric'
  trees: Record<'warrior' | 'scout' | 'mage' | 'cleric', ButtonProbe>
  /** The tabs that open each step directly. */
  steps: Record<CreationStep, ButtonProbe>
  /** Each attribute's value and its two buttons; on screen on the attributes step. */
  attributes: Record<AttributeId, { value: number; minus: ButtonProbe; plus: ButtonProbe }>
  /** Each skill's level as the draft's character has it, its points placed and its buttons; on screen on the skills step. */
  skills: Record<SkillId, { level: number; placed: number; tagged: boolean; tag: ButtonProbe; minus: ButtonProbe; plus: ButtonProbe }>
  /** Every node of the tree shown, by its centre on screen, with the ranks chosen and whether a click would take or give back one; on screen on the perks step. */
  perks: Array<Point & { perk: string; ranks: number; canClick: boolean; cost: number }>
  /** The preset faces, by their centres on screen; on screen on the name step. */
  portraits: Array<Point & { portrait: PortraitId; picked: boolean }>
  /** `create` reads Save when editing; it is on the name step, enabled when the draft has no problems. */
  buttons: { next: ButtonProbe; back: ButtonProbe; create: ButtonProbe; cancel: ButtonProbe }
  /** The problem shown beside Create: the first the draft has, or nothing. */
  problem: string
  /** What the last change dropped or refused, as the screen says it. */
  notes: string[]
}

/** An entry of the world map's party list (`PartyListView`), at its tile's centre. */
export interface PartyListProbe extends Point {
  id: string
  /** How many members the party has. */
  members: number
  /** Whether it is the selected party, which the column and Home follow. */
  selected: boolean
  /** Whether the party stands before monsters, which the entry marks with a red "!". */
  confronting: boolean
  /** The party's order in words, in full as `orderLabel` gives it ("Travelling to Troll Lair", "Camping", "Idle"), not as the strip wraps it. */
  order: string
  /** Whether the pointer is over the entry, as the entry itself heard it (nothing over it, such as the outcome screen, took the hover). */
  hovered: boolean
  /** What the entry calls the party: "Your party" while the company has one, else the party's name. */
  name: string
  /** The name drawn on the entry's portrait, shortened to fit ("Second Co."), or '' while the company has one party. */
  label: string
  /** The banner drawn on the entry's portrait, by number (1 crimson, 2 azure, 3 green), from the party's id. */
  banner: number
}

export interface WorldProbe {
  world: WorldState
  /** The hex the selected party stands on. */
  partyAt: Hex
  /** The monster location the selected party walked into and has not answered, or null. */
  confronting: string | null
  /** The selected party's standing route as drawn now (what is left of its travel order, its destination last): empty while a hover route is drawn instead, a walk plays, or it has none. */
  standingRoute: Hex[]
  walking: boolean
  /** Where the map's top-left corner is on screen; with WORLD_LAYOUT, that places every hex. */
  origin: Point
  /** The part of the screen where the map takes clicks. */
  view: Rect
  message: string
  /** The message line's box on screen, null while it is empty. */
  messageRect: Rect | null
  /** The header's hint under the turn: what the selected party may do, or "Meet <name>: …" while the pointer is over another party's hex. */
  hint: string
  /** Scout's hover text for the lair the selected party stands before (empty with none): the first text, or the "Already scouted" one. */
  scoutHint: string
  /** Wait's hover text. */
  waitHint: string
  /** Whether the lair the selected party stands before is scouted; false with none. */
  scouted: boolean
  /** The estimate's tooltip above the Auto-resolve button while it is hovered, else null. */
  forecastTip: Rect | null
  /** The tooltip's text while it shows, else an empty string. */
  forecastTipText: string
  /** The header's status text (blight and stock) on screen. */
  statusRect: Rect
  /** The header's hint (under the turn) on screen. */
  hintRect: Rect
  /** The finished auto-resolve estimate for the battle Attack would start; null while it is worked out, and whenever no Auto-resolve button shows. */
  forecast: Forecast | null
  /** How many estimates the map has started since it opened: a redraw that changes no battle leaves it, a new battle (a day, another party) adds one. */
  forecastRuns: number
  /** The Auto-resolve button's label: "Auto-resolve (…)" until the estimate is ready, then its win chance ("Auto-resolve (win 90%)"). */
  autoLabel: string
  /** The words of the victory or defeat screen over the map, or '' while the game goes on. The blight, held sites and status are in `world`. */
  outcome: string
  /** The hexes in sight, by `boardIndex`, in order; what the player remembers of the rest is `world.seen`. */
  visible: number[]
  /** True while the fog is drawn from a walk's partial reveal (only during a walk). */
  dismissRaid: ButtonProbe
  locateRaid: ButtonProbe
  nextSpot: ButtonProbe
  nextRoad: ButtonProbe
  leadButtons: ButtonProbe[]
  walkFog: boolean
  /** How many listeners the scene holds for its resume event: one, however often the map has restarted. */
  resumeListeners: number
  /** The info panel's words on the hovered hex, or '' while no hex is hovered. */
  info: string
  /** The Improve button's text while it shows, else null. */
  improveLabel: string | null
  /** The stock panel's text: the blight line, the stock, and the last yield line when there is one. */
  status: string
  /** How many forts' palisades (`map_fort`) the map draws. */
  palisades: number
  /** Each open route's id and the shades of its segments as drawn now, from the encampment out. */
  roads: { route: string; shades: ('secure' | 'tainted' | 'raided')[] }[]
  /** The blight layer's render textures: how many, the longest side of any (at most `BLIGHT_TILE_PX`), how long the last redraw took in ms, and how many growth sprites it holds. */
  blightTiles: { count: number; size: number; refreshMs: number; growths: number }
  /** Each trade partner: its map sprite, whether it is contacted, silent, its sprite on the map now (not hidden by the fog), and `grey`: its drawn sprite is tinted grey and its drawn label grey (a silent partner the player may know of: contacted, or in sight). */
  partners: { id: string; sprite: string; contacted: boolean; silent: boolean; drawn: boolean; grey: boolean }[]
  /**
   * Scout, Wait, Attack and Auto-resolve show among monsters, the camp buttons and the time buttons elsewhere (so, with the game still going); `campUntilHealed` is enabled while someone is wounded.
   * `end` and `endless` show on the victory screen, `menu` on the defeat screen.
   */
  buttons: {
    scout: ButtonProbe
    wait: ButtonProbe
    attack: ButtonProbe
    /** Fights the battle at once. Shows with `attack`. */
    autoResolve: ButtonProbe
    /** Passes one day, every party carrying on its order. Shows while the selected party is not before monsters and the game is active. */
    nextDay: ButtonProbe
    /** Passes days until something happens, or `UNTIL_LIMIT` of them quietly. Shows with `nextDay`. */
    untilSomething: ButtonProbe
    /** In the time row: walks the selected party back to the encampment. Shows with `nextDay` while it is away from home. */
    home: ButtonProbe
    /** In the time row: the selected party holds the held resource it stands on. Shows with `nextDay` there, unless it garrisons it already. */
    garrison: ButtonProbe
    /** In the time row: opens the Exchange overlay. Shows with `nextDay` while another party stands on the selected party's hex. */
    exchange: ButtonProbe
    camp: ButtonProbe
    campUntilHealed: ButtonProbe
    /** Shows where the party may camp on land a watchtower could stand on; a click without the stock says why in the message. */
    buildTower: ButtonProbe
    /** Shows on a held resource below a fort; a click without the Lodge or the stock says why in the message. `improveLabel` is its text. */
    improve: ButtonProbe
    /** Shows while the party stands at the encampment: goes in, to its facilities. */
    fieldRumours: ButtonProbe
    enterEncampment: ButtonProbe
    /** Shows wherever the party may camp: opens field crafting. */
    craft: ButtonProbe
    end: ButtonProbe
    endless: ButtonProbe
    menu: ButtonProbe
  }
  party: PortraitProbe[]
  /** The party list down the right, one entry a party in company order. */
  parties: PartyListProbe[]
  /** The id of the selected party. */
  selectedParty: string
  /** The info panel's bounds while it shows (a hex or a party entry hovered), else null. */
  infoRect: Rect | null
  /** The sprites of the selected party's figure on the map, bottom first in drawing order (`UnitFigure.lookNames`). */
  partyLook: string[]
  /** Every party's figure on the map, in company order: the party's id, the hex it stands on, and where its figure's feet are on screen (spread across a shared hex). During a walk the walking party's `screen` moves and the others' wait for its end. */
  figures: Array<{ id: string; at: Hex; screen: Point }>
}

/** A hero's face in the guild hall, by its centre on screen. */
export interface HallFaceProbe extends ButtonProbe {
  name: string
}

/** A box on screen: its centre and size. */
export interface BoxProbe {
  x: number
  y: number
  width: number
  height: number
}

export interface EncampmentProbe {
  /** What the player named the encampment. */
  name: string
  /** The id of the party the encampment acts for (the selected one if at home, else the first at home). */
  actingFor: string
  /** The facility whose details show, or null. */
  selected: FacilityId | null
  /** What the last action did, or why it was refused. */
  message: string
  /** The lines of the details shown (name and level, what it is, what it does, what is next), or none while no facility is. */
  details: string[]
  /** The font size the details' lines below the title were set at: 12, or 11 when they had to shrink to fit; 0 while none is shown. */
  detailsSize: number
  /** Why the next level of the facility shown cannot be bought now, or null (also null while none is shown). */
  refusal: string | null
  /**
   * Every facility, built or an empty plot, at its building's centre: a click shows its details. `frame` is the atlas frame drawn;
   * `building` and `label` are the boxes (centre, size) of the picture and of the line under it, on screen.
   */
  facilities: Array<ButtonProbe & { id: FacilityId; level: number; frame: string; labelText: string; building: BoxProbe; label: BoxProbe }>
  /** `improve` builds or raises the facility shown, `open` goes into it (the guild hall, trading post or workshop), `leave` goes back to the map. */
  buttons: { party: ButtonProbe; improve: ButtonProbe; open: ButtonProbe; leave: ButtonProbe }
  /** The line or two under the title: whom it acts for and the stock, shortened with "+N more" past two lines. */
  stock: string
  /** That text's box on screen (top-left corner and size). */
  stockRect: { x: number; y: number; width: number; height: number }
  /** The top of the encampment's picture on screen. */
  pictureTop: number
  /** The bottom, on screen, of the facility's details (its title and lines), or null while none is shown. */
  detailsBottom: number | null
  /** The box on screen (top-left corner and size) of the message under the details, or null while it is empty. */
  messageRect: { x: number; y: number; width: number; height: number } | null
  /** The acting party's portraits down the left: a click on one (or C, on the member last shown) opens the character panel over the encampment. */
  party: PortraitProbe[]
  /** The frame's bounds on screen (top-left corner and size), laid out right of the party's column. */
  frameRect: Rect
  /** What lies opaque over the map's header on screen: always the whole band. */
  headerCover: Rect
}

export interface TradingPostProbe {
  /** The id of the party the post acts for. */
  actingFor: string
  /** The acting party's portraits down the left: a click on one (or C, on the member last shown) opens the character panel over the post. */
  party: PortraitProbe[]
  /** The frame's bounds on screen (top-left corner and size), laid out right of the party's column. */
  frameRect: Rect
  /** What lies opaque over the map's header on screen: always the whole band. */
  headerCover: Rect
  tab: 'buy' | 'sell' | 'routes'
  /** The gold in the stock. */
  gold: number
  /** What the last action did, or why it was refused. */
  message: string
  /** The line clicked, by its id, and the details shown of it. */
  selected: string | null
  details: string[]
  /**
   * Every line of the tab, those of other pages not visible: an item's id when buying, else where it lies
   * (`baggage:<index>`, `pack:<member>:<index>`, `worn:<member>:<slot>`) or `material:<material>`. On Buy a click shows its details;
   * on Sell a gear line's click moves it into the queue (queued lines are left out), a material's or rune's shows its details.
   * `owner` is a Sell gear line's "baggage", "Aldric's pack" or "worn by Aldric" ('' for any other line); `worn` its wearer, else null.
   */
  rows: Array<ButtonProbe & { id: string; kind: 'item' | 'material' | 'rune' | 'good' | 'rumour'; price: number; label: string; owner: string; worn: string | null }>
  /** The Buy tab's filter: the slot shown (or 'runes', the runes it sells, `rune:<key>`) and the family, null for all of the slot. */
  filter: { slot: EquipmentSlot | 'runes' | 'goods'; family: FamilyId | null }
  /**
   * The Sell tab's filter, 'all' each time the tab is shown: under All the baggage, each member's pack then worn gear, the stock's
   * materials, then the pouch's runes; a member's filter their pack and worn gear; Materials and Runes those lines alone.
   */
  sellFilter: SellFilter
  /** The Sell tab's filter buttons: All, Baggage, one for each member in party order, Materials, Runes, each with the label as shown (a name cut short ends in "…"); empty off the Sell tab. */
  sellFilters: Array<ButtonProbe & { filter: SellFilter; label: string }>
  /**
   * The Sell tab's sale queue in the order clicked, those of other queue pages not visible: each line's place key, item name, what it
   * fetches and its wearer (null unless worn). A click puts it back in the list.
   */
  queue: Array<ButtonProbe & { key: string; label: string; price: number; wearer: string | null }>
  /** What the queue fetches in all. */
  queueTotal: number
  /** The confirmation's lines while a sale with worn gear asks ("Aldric loses the Iron Longsword.", `wornWarning`), else null. */
  saleWarning: string[] | null
  /** The hover pane over the queue column while the pointer is on a gear line (list or queue): name, owner, stats, "Fetches N gold."; else null. */
  hoverDetails: string[] | null
  /** The top of the message line on screen (two lines of 13 px centred under the frame's lists). */
  messageTop: number
  /** The total's line on screen, top and bottom: the queue's "Total: N gold", or the confirmation's "The sale fetches N gold."; null with neither drawn. */
  queueTotalBox: { top: number; bottom: number } | null
  /** Who a gear purchase on the Buy tab goes to: a member's index (their pack), or 'baggage'. The first member each time the post opens; kept across lines, filters, tabs and the character panel. */
  recipient: number | 'baggage'
  /** The recipient picker, while a gear line is selected on the Buy tab (else empty): each member in party order (id: index), then Baggage. */
  recipients: Array<ButtonProbe & { id: number | 'baggage' }>
  /** The Equip offer's place key (`pack:<member>:<index>`) after a purchase into a pack, until another purchase, a new recipient, Equip it or the item moving; else null. */
  offer: string | null
  /**
   * Under the Buy list, while a member is the recipient and the filter is a gear slot: what that member wears, slot by slot in
   * EQUIPMENT_SLOT_ORDER, each cell's centre on screen, the item's id (null for an empty slot) and whether it is the selected item's slot; else null.
   */
  wornStrip: { member: number; cells: Array<{ x: number; y: number; slot: EquipmentSlot; itemId: string | null; marked: boolean }> } | null
  /**
   * The Buy tab's gear preview as drawn, top and bottom on screen, and its lines (before wrapping): cut to fit above the refusal, the
   * other comparison lines go first, then Attack, AP and last Strength; the header and the price always stay. Null with none drawn.
   */
  previewBox: { top: number; bottom: number; lines: string[] } | null
  /** One for each slot the post sells for, in the order mainHand, offHand, armor, head, gloves, boots; empty on the Sell tab. */
  slotButtons: Array<ButtonProbe & { slot: EquipmentSlot }>
  /** The Buy tab's Runes filter, after the slot buttons; not visible on the Sell tab. */
  runesButton: ButtonProbe
  /**
   * The Buy tab's Goods filter, after Runes, from level 1; not visible on the Sell tab. Its rows (kind `good`) are the post's materials
   * (`post:<material>`), then the partners' goods from the Market Hall (`good:<partner>:<material>`), each with Buy 1 on `confirm`, Buy 5
   * on `confirmAll` and, for a post's material some facility's next level is short of, `buyShort`; then the rumour (`rumour`, kind
   * `rumour`), bought on `confirm`.
   */
  goodsButton: ButtonProbe
  /** "All" (family null), then each family of the slot shown, in FAMILIES order; empty on the Sell tab. */
  familyButtons: Array<ButtonProbe & { family: FamilyId | null }>
  /**
   * `confirm` buys the line shown, or sells a material two at a time or a rune; `confirmAll` sells all of a material. `buyShort` buys what is short
   * (Goods). On the Sell tab a rune's `exchange` opens its exchange, whose `exchangeConfirm` and `exchangeBack` sit where `confirm` was.
   * `sellQueue` ("Sell all for N gold", greyed while the queue is empty) sells the queue at once, or, with worn gear queued, gives the
   * column to the confirmation, whose `saleConfirm` sells and `saleBack` (or Esc) goes back. `queuePrev` and `queueNext` page the queue past six lines.
   * `equip` ("Equip it", above `confirm`) puts the item of the Equip offer on its member while that item's line is selected.
   */
  buttons: {
    Price: ButtonProbe
    Name: ButtonProbe
    Type: ButtonProbe
    Damage: ButtonProbe
    buyTab: ButtonProbe
    sellTab: ButtonProbe
    routesTab: ButtonProbe
    confirm: ButtonProbe
    confirmAll: ButtonProbe
    buyShort: ButtonProbe
    exchange: ButtonProbe
    exchangeConfirm: ButtonProbe
    exchangeBack: ButtonProbe
    prev: ButtonProbe
    next: ButtonProbe
    close: ButtonProbe
    sellQueue: ButtonProbe
    saleConfirm: ButtonProbe
    saleBack: ButtonProbe
    queuePrev: ButtonProbe
    queueNext: ButtonProbe
    equip: ButtonProbe
  }
  /**
   * The Routes tab's lines, one for each contacted partner in contact order (empty on the other tabs): the
   * route's status, the line shown, and its Open button (null for an open or raided route). `selected` is
   * the partner id whose road the minimap draws, or null.
   */
  routes: Array<{ partner: string; status: 'open' | 'raided' | 'closed'; line: string; open: ButtonProbe | null; selected: boolean }>
  /** The note on where runes are set while the workshop is not built, shown under the Runes filter and in the exchange; null otherwise. */
  runeNote: string | null
  /**
   * The Sell tab's exchange of the rune selected, or null: the held runes of its rank it may go with (`partners`), the kinds the post
   * trades for (`kinds`, `SHOP_RUNES` order), each `marked` once picked; the confirm line once both are picked, and `exchangeRuneRefusal`'s
   * words for the pair (null when it can be done).
   */
  exchange: {
    give: RuneKey
    partners: Array<ButtonProbe & { key: RuneKey; marked: boolean }>
    kinds: Array<ButtonProbe & { kind: RuneId; marked: boolean }>
    line: string | null
    refusal: string | null
  } | null
  /** The Buy tab's inline refusal, top and bottom on screen; null with none (a refused click's message says it instead). */
  refusalBox: { top: number; bottom: number } | null
  /** The refusal shown under the Routes tab's minimap for the chosen closed row, or null; never the same words as `message`. */
  routeRefusal: string | null
  /** The chosen row's notes under the minimap (`routeNotes`: why security is short of 100%, the good's condition). */
  routeNotes: string[]
  /** The bottom of the stack under the minimap and the top of the message line, on screen; null with no stack. The stack stays above the message. */
  routeStack: { bottom: number; messageTop: number } | null
}

export interface CraftingProbe {
  /** The id of the party the screen acts for. */
  actingFor: string
  /** 'field', or the workshop's level. */
  tier: 'field' | number
  /** Modify (modifiers and Temper, the screen it opens on), Forge (the items the workshop forges) or Runes (sockets and the pouch). */
  tab: 'modify' | 'forge' | 'runes'
  /** What the last action did, or why it was refused. */
  message: string
  /** Runes: what the item list says when the party has nothing with a socket (which gear has them); '' otherwise. */
  itemsHint: string
  /** Runes: the lines of the panel a hovered pouch row shows (the rune, what it does in each place, where it goes); empty when none is hovered. */
  tooltip: string[]
  /**
   * Modify: every item that could be worked, by where it lies (`worn:<member>:<slot>`, `pack:<member>:<index>`, `baggage:<index>`), greyed when nothing here fits it.
   * Runes: every item with a socket, the same way.
   */
  items: Array<ButtonProbe & { id: string; itemId: string }>
  /** The item clicked, by where it lies. */
  selected: string | null
  /** The modifiers and grades on offer for it (`<modifier><grade>`), then for a tier-3+ item its temper options (`temper2`, `temper3`), each greyed when it cannot be done now, with its button's words; empty on the other tabs. */
  options: Array<ButtonProbe & { id: string; label: string }>
  /** Forge: the slot filter's buttons, and the slot showing. */
  forgeSlots: Array<ButtonProbe & { slot: string }>
  forgeSlot: string
  /** Forge: every row of the slot showing, those of other pages not visible (family, material, tier, the cost in words, the domain's refusal or null; every visible row is enabled, a refused one shows its cost in the refused colour and opens to read why), what the list says when it has none, and the member compared against (an index into the party). */
  forgeRows: Array<ButtonProbe & { id: string; family: string; material: string; tier: number; name: string; cost: string; refusal: string | null }>
  forgeHint: string
  members: Array<ButtonProbe & { index: number; name: string }>
  member: number
  /** The option clicked (`<modifier><grade>`, `temper<grade>`), on the Forge tab the row (`<family>:<material>`), or on the Runes tab the action (`embed:<key>`, `extract:<index>`, `fuse:<key>`); and the lines of its preview, its refusal last if any. */
  chosen: string | null
  preview: string[]
  /** Runes: the selected item's sockets, each its Extract button (greyed when refused, and for an empty socket not visible), with the rune in it. */
  sockets: Array<ButtonProbe & { index: number; rune: RuneKey | null }>
  /** Runes: the pouch, each key with its row (to hover for what it does) and its Embed and Fuse buttons, greyed when refused but still clickable to read why; those of other pages not visible. */
  pouch: Array<{ key: RuneKey; count: number; row: ButtonProbe; embed: ButtonProbe; fuse: ButtonProbe }>
  /** `work` confirms the option chosen, `confirm` the rune action; `prev` and `next` page the item list, `pouchPrev` and `pouchNext` the pouch. */
  buttons: {
    work: ButtonProbe
    confirm: ButtonProbe
    modifyTab: ButtonProbe
    forgeTab: ButtonProbe
    runesTab: ButtonProbe
    /** Forge: forges the row chosen. */
    forge: ButtonProbe
    prev: ButtonProbe
    next: ButtonProbe
    pouchPrev: ButtonProbe
    pouchNext: ButtonProbe
    close: ButtonProbe
  }
}

export interface GuildHallProbe {
  actingFor: string
  adding: boolean
  /** The party and reserves, or the recruits on offer. */
  view: 'roster' | 'recruit'
  level: number
  partyLimit: number
  /** How many parties the hall's level allows. */
  maxParties: number
  /** What the last action did, or why it was refused. */
  message: string
  /** The hero clicked (`party` null for a reserve), whom a click on a hero of another column swaps with, or a click on its heading moves. */
  selected: { party: string | null; index: number } | null
  /** The name typed so far while a party is being renamed; null otherwise. */
  renaming: string | null
  /** A column for each party at home, then the reserves (`party` null): its heading, which takes the picked hero in, and its heroes. */
  columns: Array<{ party: string | null; name: string; header: ButtonProbe; faces: Array<HallFaceProbe & { level: number }> }>
  /** The acting party's column and the reserves', as `columns` has them. */
  party: Array<HallFaceProbe & { level: number }>
  reserves: Array<HallFaceProbe & { level: number }>
  /** The pre-rolls on offer (up to five, none fallen), on the recruit view: a click hires one. */
  prerolls: HallFaceProbe[]
  /** `form`, `rename`, `disband` (each acting on the picked hero's party), `recruit` and `close` (back to the encampment) are the roster's; `create`, `randomRecruit` and `back` the recruit view's. */
  buttons: {
    add: ButtonProbe
    dismiss: ButtonProbe
    switchParty: ButtonProbe
    form: ButtonProbe
    rename: ButtonProbe
    disband: ButtonProbe
    recruit: ButtonProbe
    create: ButtonProbe
    randomRecruit: ButtonProbe
    back: ButtonProbe
    close: ButtonProbe
  }
}

export interface ExchangeProbe {
  /** The two parties trading, by id: the one the exchange opened for, then its partner. */
  parties: [string, string]
  /** Each row's heading, which takes the picked hero in from the other row. */
  headers: [Point, Point]
  /** Each party's heroes. */
  rows: Array<Array<HallFaceProbe & { level: number }>>
  /** The baggage lines showing in each list (a page of five), and how many items each baggage holds. */
  baggage: Array<Array<Point & { id: string }>>
  baggageCounts: [number, number]
  /** The hero clicked, whom a click on a hero of the other row swaps with. */
  selected: { row: 0 | 1; index: number } | null
  /** What the last move did, or why it was refused. */
  message: string
  /** `other` cycles the second row through the parties on the hex when there are two others; `prev` and `next` page each baggage list (row 0's, then row 1's). */
  buttons: { close: ButtonProbe; other: ButtonProbe; prev: ButtonProbe[]; next: ButtonProbe[] }
}

export interface BattleProbe {
  state: BattleState
  log: readonly BattleEvent[]
  playerControl: boolean
  /** The header's hint line, with the warning for a foe the pointer is over that no click can strike. */
  hint: string
  /** The hint's bounds on screen. */
  hintBounds: Rect
  selected: UnitId | null
  /** The board hex the pointer is taken to be on, which its hover preview (highlight, foe info, hint, cursor) and a click there act on; null off the board. */
  hovered: Hex | null
  /** The "From here:" line (`reachLine`) shown under the hint while a move destination is hovered; null otherwise. */
  reachHint: string | null
  /** The hexes outlined while a foe spell's Skills row is hovered: the destinations it could be cast from; else empty. */
  spellOutlines: Hex[]
  /** Where each standing unit's chest is drawn on screen, a point on its figure that may lie over the hex behind it. */
  chests: Record<UnitId, Point>
  /** Where the board's top-left corner is on screen and how far it is scaled; with BATTLE_LAYOUT, that places every hex. */
  origin: Point
  scale: number
  /** `cast` is the Skills button, shown only for a unit with a spell or an ability; `auto` resolves the rest of the battle (enabled with End Turn); `result` is the one button of the victory or defeat screen. */
  buttons: { attack: ButtonProbe; cast: ButtonProbe; endTurn: ButtonProbe; auto: ButtonProbe; result: ButtonProbe }
  /** The finished auto-resolve estimate for the battle as it stands; null while it is worked out, and whenever the player has no control. */
  forecast: Forecast | null
  /** The Auto button's label: "Auto (…)" until the estimate is ready, then its win chance ("Auto (90%)"). */
  autoLabel: string
  /** The skill (a spell or an ability) the next board click picks a target for, after the Skills button. */
  aiming: Skill | null
  /** The Skills button's list, a row a spell or ability (`skillMenuRows`) with its centre, while it is open; null when shut. Each unit's statuses are in `state`. */
  skillMenu: Array<Point & SkillMenuRow> | null
  /** The status letters each unit's nameplate shows now, in order: "T", "RT", or "" for none. */
  marks: Record<UnitId, string>
  /** Each unit's figure opacity: 1 standing, dimmed once it has fallen, 1 again once revived. */
  figureAlpha: Record<UnitId, number>
  /** The log box's text as drawn (the lines in view). */
  logText: string
  logCenter: Point
  /** The lines of the victory or defeat screen; empty until the battle is over. */
  result: string[]
  /** The lines of the foe info panel shown beside the hovered foe now (`foeInfoLines`: its name, HP, available odds, armour class and resistance, then its abilities and wards); empty when none shows. */
  foeInfo: string[]
  party: PortraitProbe[]
  /** Each hero's figure's sprites, bottom first in drawing order (`UnitFigure.lookNames`); foes have no entry. */
  looks: Record<UnitId, string[]>
}

export interface InventoryProbe {
  escape: Point
  /** `trees` is the tree view as the Skills tab's Skill Trees button opens it; it has no tab button of its own. */
  tab: 'character' | 'skills' | 'abilities' | 'inventory' | 'trees'
  /** The portraits beside the panel: a click on one turns the panel to that member, who is then the active one. */
  party: PortraitProbe[]
  /** What the character has waiting to spend. */
  skillPoints: number
  perkPoints: number
  /** Each skill's level, with the centre on screen of the button that raises it and whether a click there would. */
  skills: Record<SkillId, Point & { level: number; canRaise: boolean }>
  /** The character's attributes as the Character tab shows them: what it was born with and what its perks add. */
  attributes: Record<AttributeId, number>
  /** The armour class its gear and perks now give it. */
  armorClass: number
  /** The mana shown: what is left in battle, what the character carries on the world map; null for a character without magic. */
  mana: number | null
  /** The spell skill the Abilities tab shows, gear included; null for a character that knows no spell. */
  spellSkill: number | null
  /** The Character tab's warning that the weapon held costs more AP than a turn gives; null when it fits. */
  attackWarning: string | null
  /** The Character tab's stat lines ("Wards:" and "On a hit:" among them, each with its indented rows); the Inventory tab lists the same but the on-hit rows. */
  statLines: string[]
  /** The lines of the item tooltip shown now, from the hovered item's name down to its sockets; empty when hidden. */
  tooltip: string[]
  /** The Character tab's `Damage:` line on screen, which shows what the level adds when pointed at; null off that tab. */
  damageLine: Rect | null
  /** The perks the Skills tab lists: those the character has a rank of. */
  takenPerks: Array<{ perk: string; ranks: number }>
  /** The Skills tab's line over the skills: "3 skill points to spend" while a raise can be made here, else "Skill points: N". */
  skillPointsLine: string
  /** Why the greyed "+" pointed at refuses a raise (`skillRaiseRefusal`), shown under the skills; empty when none is pointed at. */
  raiseHint: string
  /** The Skills tab's passives as drawn, each its name and description lines' bounds on screen together. */
  passiveBounds: Rect[]
  /** The tree view's strip as it reads now (the rule and the saving line with the pointer on no node); empty before the view is first built. */
  treeStrip: string[]
  /** The Skills tab's Skill Trees button, and the tree view's button back, by their centres on screen. */
  treesButton: Point
  back: Point
  /** The tree the tree view shows, and its four tabs by their centres on screen (keys 1 to 4 switch them too). */
  tree: 'warrior' | 'scout' | 'mage' | 'cleric'
  trees: Record<'warrior' | 'scout' | 'mage' | 'cleric', Point>
  /** A node's width and height on screen, the same for every node. */
  nodeSize: { width: number; height: number }
  /**
   * Every node of the tree shown, by its centre on screen, with the ranks taken and whether a
   * click would take one. The nodes are on screen only while `tab` is `trees`.
   */
  perks: Array<Point & { perk: string; ranks: number; canTake: boolean; cost: number }>
  /** The Abilities tab's rows, every page's, spells then techniques: name, kind, AP, mana (null for an at-will) and recharge (null for none). */
  abilities: Array<{ name: string; kind: string; ap: number; mana: number | null; recharge: number | null; description: string }>
  /** The Abilities tab's mana line: "Mana 18 / 18", with ": knows no ability" for a hero that knows none. */
  abilityManaLine: string
  /** The Abilities tab's page shown (from 0), its pages, and its pager's buttons while there are two pages or more. */
  abilityPage: number
  abilityPages: number
  abilityPager: { prev: Point; next: Point } | null
  /** The rows the Abilities tab draws now, each its texts' bounds on screen together. */
  abilityRowBounds: Rect[]
  /** The Character tab's title under the hero's name (`heroTitle`). */
  title: string
  /** The spells the Abilities tab lists, each with the centre of its row's Cast button and whether a click there would cast it here. */
  spells: Array<Point & { spell: SpellId; castable: boolean }>
  /** A heal of one member waiting for a portrait to be clicked, on the world map. */
  worldCast: SpellId | null
  /** Every equipment slot's centre on screen, with the id of the item in it. */
  equipment: Record<EquipmentSlot, Point & { item: string | null }>
  /** The backpack's items, each with its slot's centre on screen. */
  backpack: Array<Point & { item: string }>
  /** The Inventory tab's Exchange button, shown on the world map while another party shares the party's hex. */
  exchangeButton: ButtonProbe
  /** The items the ground grid shows now (on the world map, the baggage), each with its slot's centre on screen. */
  ground: Array<Point & { item: string }>
  /** The centres on screen of the backpack's and the ground's grids, either of which takes a dragged item anywhere on it. */
  grids: { backpack: Point; ground: Point }
  /** The open member's doll's sprites, bottom first in drawing order (`UnitFigure.lookNames`); [] until the doll is built. */
  doll: string[]
  /** On screen: the panel, the Character tab's stat column ("In battle") and its row of badges, so a test can tell the column fits. */
  characterSheet: { panel: Rect; stats: Rect; badges: Rect }
}

export interface StoryProbe {
  /** What shows: a cutscene or a tutorial tip, or null once the story is done. */
  kind: 'cutscene' | 'tip' | null
  /** The cutscene's id in `CUTSCENES` or the tip's in `TUTORIAL`. */
  id: string | null
  /** The cutscene's beat showing, from 0, and how many it has; 0 for a tip. */
  beat: number
  beats: number
  speaker: string | null
  /** The words showing, with the game's names put in. */
  text: string
  /** The line the beat speaks (null when unvoiced or not rendered) and whether a line is sounding. */
  voice: { line: string | null; playing: boolean }
  /** Where the tip's ring is, round the control it is about; null with none. */
  anchor: Point | null
  /** Whether the game's tutorial is on. */
  tutorial: boolean
  /** `next` goes on (Next, Continue or Got it); `skip` skips the rest of a cutscene; `tutorialOff` is a tip's. */
  buttons: { next: ButtonProbe; skip: ButtonProbe; tutorialOff: ButtonProbe }
}

export interface Probes {
  Menu: MenuProbe
  Party: PartyProbe
  Creation: CreationProbe
  World: WorldProbe
  Battle: BattleProbe
  Inventory: InventoryProbe
  Encampment: EncampmentProbe
  GuildHall: GuildHallProbe
  Exchange: ExchangeProbe
  TradingPost: TradingPostProbe
  Crafting: CraftingProbe
  Story: StoryProbe
}

export interface TestHook {
  /** The scenes now running, by key, bottom first. A paused scene is not running. */
  running(): string[]
  /** The scenes paused under an overlay. */
  paused(): string[]
  /** A running or paused scene's probe, or null while the scene is neither. */
  probe<K extends keyof Probes>(key: K): Probes[K] | null
  /** Frames stepped so far. A click takes effect on the frame after it. */
  frame(): number
  /** How many times faster than life every scene's timers and tweens run. */
  speed: number
  /** The last 50 sounds played through the player (soundPlayer.ts), oldest first. */
  audioLog(): AudioLogEntry[]
  /** Plays a cue through the player on the topmost running scene, as the game would; an unknown cue plays nothing. */
  playCue(cue: string): void
  /** The playing theme's volume now (a duck's ramp included), or null with no theme. */
  musicVolume(): number | null
  /** The output limiter's settings (dB, ratio, seconds) and its gain reduction now (dB, 0 or below), or null without Web Audio. */
  limiter(): { threshold: number; knee: number; ratio: number; attack: number; release: number; reduction: number } | null
}

declare global {
  interface Window {
    __yomi?: TestHook
  }
}

/** A button built as a container centred on its place on screen. */
export function buttonProbe(button: Phaser.GameObjects.Container, enabled = true): ButtonProbe {
  return { x: button.x, y: button.y, visible: button.visible, enabled, width: button.width }
}

export function installTestHook(game: Phaser.Game): void {
  const hook: TestHook = {
    running: () => game.scene.getScenes(true).map((scene) => scene.sys.settings.key),
    paused: () =>
      game.scene
        .getScenes(false)
        .filter((scene) => scene.sys.isPaused())
        .map((scene) => scene.sys.settings.key),
    probe: <K extends keyof Probes>(key: K) => {
      const scene = game.scene.getScene(key) as (Phaser.Scene & { probe(): Probes[K] }) | null
      return scene && (scene.sys.isActive() || scene.sys.isPaused()) ? scene.probe() : null
    },
    frame: () => game.loop.frame,
    speed: 1,
    audioLog: () => [...audioLog()],
    musicVolume: () => musicVolume(),
    playCue: (cue) => {
      const scene = game.scene.getScenes(true).at(-1)
      if (scene && cue in CUES) playCue(scene, cue as CueId)
    },
    limiter: () => {
      const node = limiter()
      if (!node) return null
      const { threshold, knee, ratio, attack, release, reduction } = node
      return { threshold: threshold.value, knee: knee.value, ratio: ratio.value, attack: attack.value, release: release.value, reduction }
    },
  }
  // Every frame, as a scene's clock and tweens start over when the scene does.
  game.events.on('prestep', () => {
    for (const scene of game.scene.getScenes(false)) {
      scene.time.timeScale = hook.speed
      scene.tweens.timeScale = hook.speed
    }
  })
  window.__yomi = hook
}
