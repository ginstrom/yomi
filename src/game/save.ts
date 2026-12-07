import type { Character } from '../character/character.ts'
import { PERK_IDS } from '../character/perks.ts'
import { SKILL_IDS } from '../character/skills.ts'
import type { BattleSnapshot } from '../engine/battleEngine.ts'
import { GRADES } from '../inventory/grades.ts'
import { EQUIPMENT_SLOT_LABELS, itemById, type Equipment, type Item } from '../inventory/inventory.ts'
import { MODIFIER_IDS } from '../inventory/modifiers.ts'
import { isRuneKey } from '../inventory/runes.ts'
import { MAX_LODGE_LEVEL } from './buildings.ts'
import { MAX_PARTIES, ORDER_KINDS, type Expedition } from './expedition.ts'
import { MAX_GUILD_HALL_LEVEL } from './guildHall.ts'
import type { GameState } from './gameState.ts'
import type { GroundPile } from './ground.ts'
import { WORKS_NAMES } from './territory.ts'
import type { WorldLocation } from './worldMap.ts'
import { CUTSCENE_IDS } from '../story/cutscenes.ts'

/**
 * The save format: a game, and the battle it is in if any, as a string and
 * back. Storage-free; saveSlots.ts keeps the strings.
 *
 * Raise `SAVE_VERSION` whenever the shape of `GameState`, `Character`,
 * `WorldState` or `BattleSnapshot` changes. A migration is written only when
 * a design asks for one; otherwise a save of another version reads as
 * unreadable. Version 28 (long campaign stage 8) adds the trade partners as
 * locations and the world's `contacted`, `silent`, `routes` and
 * `routesOpened`, with no migration (the user's decision): every older save,
 * and with it the chain that read versions 18 to 26 as 27, reads as
 * unreadable. Version 29 (stage 8's verification) adds a route's `raided`
 * flag, so a raid is told the day it starts; no migration. Version 30
 * (long campaign stage 9) is the 140 × 72 board with every location moved
 * (`EARLY_SHIFT`) and the Source far out at threat 20: a new map, so an older
 * world cannot go on; no migration. Version 31 (stage 10) adds the trophies
 * (wolfhide, wyvern hide, basilisk scale, drake scale) to the stock's
 * materials; no migration. Version 32 (stage 11, ring 7) renames three of
 * ring 7's fixed nests and gives them the wolves', worg riders' and ogres'
 * encounters; no migration. Version 33 (stage 11, ring 9) does the same for
 * ring 9: two Wyvern Roosts and an Ogre Camp; no migration.
 * Version 34 (stage 11, ring 12) does the same for ring 12: a barrow of
 * wights, a Basilisk Lair and a Hill Giant Steading; no migration.
 * Version 35 (stage 11, ring 15) does the same for ring 15: a Golem Ruin, a
 * Blight Cult and a Dragon Lair; no migration.
 * Version 36 (stage 11, ring 18) does the same for ring 18: the Ashen Court
 * of a Blight Lich, the Last Wyrm and the Blightmarch Drake; no migration.
 * Version 37 adds `GameState.fallen`. Version 38 (first run) adds the world's
 * `scouted` lairs; no migration.
 * Rules and item numbers may change
 * freely, as a character stores no derived number and an item is saved by
 * its id.
 */
export const SAVE_VERSION = 38

/** One slot's contents. */
export interface SaveFile {
  game: GameState
  /** The battle being fought, if any. */
  battle: SavedBattle | null
  /** When it was written, in milliseconds since the epoch: what Continue goes by. */
  savedAt: number
}

/**
 * A battle as it stood when the player's turn began. The `game` saved with it
 * is the game as it stands mid-battle: gear changed since the attack is in
 * its characters, whose hit points are still those they entered with, the
 * engine's units having the present ones.
 */
export interface SavedBattle {
  /** The monster location's id in `game.world`. */
  location: string
  /** The id of the expedition fighting, one of `game.parties`. */
  party: string
  engine: BattleSnapshot
  /** Where the enemy policy's RNG stands. */
  enemyRng: number
  ground: GroundPile[]
}

/** Thrown inside `parseSave` for anything that makes a save unreadable. */
class Unreadable extends Error {}

function check(condition: unknown): asserts condition {
  if (!condition) throw new Unreadable()
}

const itemId = (item: Item | null): string | null => item?.id ?? null

function itemOf(id: unknown): Item {
  const item = typeof id === 'string' ? itemById(id) : undefined
  check(item)
  return item
}

const itemsOf = (ids: unknown): Item[] => {
  check(Array.isArray(ids))
  return ids.map(itemOf)
}

/** A copy of `value` with every key of `changes` replaced. */
const withKeys = <T extends object>(value: T, changes: Record<string, unknown>): T => ({ ...value, ...changes })

/** The file as JSON, with every item written as its id. */
export function serializeSave(file: SaveFile): string {
  const { game, battle } = file
  return JSON.stringify({
    version: SAVE_VERSION,
    savedAt: file.savedAt,
    game: withKeys(game, {
      parties: game.parties.map((party) => withKeys(party, { members: party.members.map(characterIds), baggage: party.baggage.map(itemId) })),
      reserves: game.reserves.map(characterIds),
      world: withKeys(game.world, {
        locations: game.world.locations.map((location) =>
          location.kind === 'monsters' ? withKeys(location, { loot: location.loot.map(itemId) }) : location,
        ),
      }),
    }),
    battle: battle && withKeys(battle, { ground: battle.ground.map(({ hex, items }) => ({ hex, items: items.map(itemId) })) }),
  })
}

/** A character with every item written as its id. */
const characterIds = (member: Character) =>
  withKeys(member, {
    equipment: Object.fromEntries(Object.entries(member.equipment).map(([slot, item]) => [slot, item.id])),
    backpack: member.backpack.map(itemId),
  })

function characterOf(saved: Character): Character {
  check(saved && typeof saved === 'object' && typeof saved.name === 'string')
  check(Object.entries(saved.perks).every(([id, ranks]) => (PERK_IDS as string[]).includes(id) && ranks === 1))
  check(Array.isArray(saved.tagged) && saved.tagged.every((id) => SKILL_IDS.includes(id)))
  check(SKILL_IDS.every((id) => typeof saved.trained[id] === 'number'))
  check(Array.isArray(saved.backpack))
  check(Number.isInteger(saved.perkPoints) && saved.perkPoints >= 0)
  check(!('perkPicks' in saved))
  return {
    ...saved,
    equipment: Object.fromEntries(Object.entries(saved.equipment).map(([slot, id]) => [slot, itemOf(id)])) as Equipment,
    backpack: saved.backpack.map((id) => (id === null ? null : itemOf(id))),
  }
}

function locationOf(saved: WorldLocation): WorldLocation {
  check(saved && typeof saved === 'object' && typeof saved.id === 'string')
  return saved.kind === 'monsters' ? { ...saved, loot: itemsOf(saved.loot) } : saved
}

/** Whether `ids` is a list of distinct ids of the `partners`. */
const isPartnerIds = (ids: unknown, partners: ReadonlySet<string>): boolean =>
  Array.isArray(ids) && ids.every((id) => partners.has(id)) && new Set(ids).size === ids.length

/** Whether `route` is a `TradeRoute` to one of the `contacted` partners, with the id it is opened under (`route_<partner>`). */
function isRoute(route: unknown, contacted: ReadonlySet<string>): boolean {
  if (typeof route !== 'object' || route === null) return false
  const r = route as Record<string, unknown>
  return (
    typeof r.partner === 'string' && contacted.has(r.partner) && r.id === `route_${r.partner}` &&
    Array.isArray(r.road) && r.road.every(isHex) && Number.isInteger(r.opened) && isIndex(r.raidedDays) && typeof r.raided === 'boolean'
  )
}

/** Whether `routes` are trade routes to contacted partners, one at most to each. */
const isRoutes = (routes: unknown, contacted: ReadonlySet<string>): boolean =>
  Array.isArray(routes) && routes.every((route) => isRoute(route, contacted)) &&
  new Set(routes.map((route: { partner: string }) => route.partner)).size === routes.length

const isHex = (hex: unknown): boolean =>
  typeof hex === 'object' && hex !== null && typeof (hex as { q: unknown }).q === 'number' && typeof (hex as { r: unknown }).r === 'number'

const isIndex = (n: unknown): boolean => Number.isInteger(n) && (n as number) >= 0

/** Whether `place` is an `ItemPlace` as a day action names one (stale or not is the action's to judge). */
function isPlace(place: unknown): boolean {
  if (typeof place !== 'object' || place === null) return false
  const p = place as Record<string, unknown>
  if (typeof p.party !== 'string' || typeof p.itemId !== 'string') return false
  switch (p.from) {
    case 'baggage':
      return isIndex(p.index)
    case 'backpack':
      return isIndex(p.member) && isIndex(p.index)
    case 'worn':
      return isIndex(p.member) && typeof p.slot === 'string' && Object.hasOwn(EQUIPMENT_SLOT_LABELS, p.slot)
    default:
      return false
  }
}

/** Whether `action` is a `DayAction`: a known kind, with a craft's or an embed's fields. */
function isDayAction(action: unknown): boolean {
  if (typeof action !== 'object' || action === null) return false
  const a = action as Record<string, unknown>
  switch (a.kind) {
    case 'scout':
    case 'wait':
    case 'camp':
    case 'tower':
    case 'improve':
      return true
    case 'craft':
      return isPlace(a.place) && (MODIFIER_IDS as unknown[]).includes(a.modifier) && (GRADES as unknown[]).includes(a.grade)
    case 'embed':
      return isPlace(a.place) && typeof a.rune === 'string' && isRuneKey(a.rune)
    default:
      return false
  }
}

/** Whether `order` is an `Order`: a known kind, a travel or home order with its destination and the hexes still to walk, a meet order naming one of `partyIds` other than its own party `self`, a day order with its action. */
function isOrder(order: unknown, self: string, partyIds: readonly string[]): boolean {
  if (typeof order !== 'object' || order === null) return false
  const o = order as Record<string, unknown>
  if (!ORDER_KINDS.includes(o.kind as never)) return false
  if (o.kind === 'travel' || o.kind === 'home') return isHex(o.to) && Array.isArray(o.route) && o.route.every(isHex)
  if (o.kind === 'meet') return typeof o.party === 'string' && o.party !== self && partyIds.includes(o.party)
  if (o.kind === 'day') return isDayAction(o.action)
  return true
}

/** Null for anything that is not a save of this version, or names an item, perk or skill the game does not have. */
export function parseSave(raw: string | null): SaveFile | null {
  if (raw === null) return null
  try {
    // What `serializeSave` wrote has the file's shape but for its items, which are ids until put back below.
    const saved = JSON.parse(raw) as SaveFile & { version: unknown }
    check(saved && typeof saved === 'object' && saved.version === SAVE_VERSION)
    check(typeof saved.savedAt === 'number')
    const { game, battle } = saved
    check(game && typeof game === 'object')
    check(Array.isArray(game.parties) && game.parties.length > 0 && game.parties.length <= MAX_PARTIES)
    check(game.parties.every((party) => party && typeof party.id === 'string' && typeof party.name === 'string'))
    check(new Set(game.parties.map((party) => party.id)).size === game.parties.length)
    check(game.parties.every((party) => Array.isArray(party.members) && party.members.length > 0 && Array.isArray(party.baggage)))
    check(game.parties.every((party) => isOrder(party.order, party.id, game.parties.map((p) => p.id))))
    check(game.parties.every((party) => isHex(party.position) && (party.confronting === null || typeof party.confronting === 'string')))
    check(game.world && typeof game.world === 'object' && Array.isArray(game.world.locations))
    const { world } = game
    check(world.board && Array.isArray(world.blight) && Array.isArray(world.shift) && world.blight.length === world.board.cols * world.board.rows)
    check(Array.isArray(world.seen) && world.seen.length === world.blight.length && Array.isArray(world.sighted))
    check(Array.isArray(world.scouted) && world.scouted.every((id) => typeof id === 'string'))
    check(Array.isArray(world.towers) && typeof world.towersBuilt === 'number')
    check(typeof world.shrine === 'number' && Number.isInteger(world.lodge) && world.lodge >= 0 && world.lodge <= MAX_LODGE_LEVEL)
    check(world.improvements && typeof world.improvements === 'object' && !Array.isArray(world.improvements))
    check(
      Object.entries(world.improvements).every(
        ([id, level]) => [1, 2, 3].includes(level) && world.locations.some((l) => l && l.id === id && l.kind === 'resource'),
      ),
    )
    const partnerIds = new Set(world.locations.filter((l) => l && l.kind === 'partner').map((l) => l.id))
    // A partner's good is a material: `WORKS_NAMES` is a full record of them.
    check(world.locations.every((l) => !l || l.kind !== 'partner' || (typeof l.good === 'string' && Object.hasOwn(WORKS_NAMES, l.good))))
    check(isPartnerIds(world.contacted, partnerIds) && isPartnerIds(world.silent, partnerIds))
    // `contacted` holds partners only (checked above), so a route to a contacted partner is to a partner.
    check(isRoutes(world.routes, new Set(world.contacted)))
    check(isIndex(world.routesOpened))
    check(typeof world.tradingPost === 'number' && typeof world.workshop === 'number' && typeof world.infirmary === 'number')
    check(Array.isArray(world.held) && Array.isArray(world.threatened) && world.stock && typeof world.stock === 'object')
    check(typeof world.rng === 'number' && typeof world.spawnPressure === 'number' && typeof world.status === 'string')
    check(game.runes && typeof game.runes === 'object' && !Array.isArray(game.runes))
    check(Object.entries(game.runes).every(([key, n]) => isRuneKey(key) && Number.isInteger(n) && (n as number) >= 1))
    check(Array.isArray(game.reserves) && Number.isInteger(world.guildHall) && world.guildHall >= 1 && world.guildHall <= MAX_GUILD_HALL_LEVEL)
    check(Array.isArray(game.fallen) && game.fallen.every((name) => typeof name === 'string'))
    check(game.slot === null || typeof game.slot === 'number')
    const { story } = game
    check(story && typeof story === 'object' && typeof story.tutorial === 'boolean')
    check(Array.isArray(story.played) && story.played.every((id) => CUTSCENE_IDS.includes(id)))
    check(Array.isArray(story.tipsShown) && story.tipsShown.every((id) => typeof id === 'string'))
    check(battle === null || (typeof battle === 'object' && typeof battle.location === 'string'))
    check(battle === null || (typeof battle.party === 'string' && game.parties.some((party) => party.id === battle.party)))
    check(battle === null || (typeof battle.enemyRng === 'number' && Array.isArray(battle.ground)))
    check(battle === null || (battle.engine && Array.isArray(battle.engine.units) && Array.isArray(battle.engine.events)))
    return {
      game: {
        ...game,
        parties: game.parties.map((party): Expedition => ({ ...party, members: party.members.map(characterOf), baggage: itemsOf(party.baggage) })),
        reserves: game.reserves.map(characterOf),
        world: { ...game.world, locations: game.world.locations.map(locationOf) },
      },
      battle: battle && { ...battle, ground: battle.ground.map(({ hex, items }) => ({ hex, items: itemsOf(items) })) },
      savedAt: saved.savedAt,
    }
  } catch {
    // Not JSON, not a save, or a save from a game with other items: unreadable all the same.
    return null
  }
}

/** What the Load list shows of a slot. */
export interface SaveSummary {
  names: string[]
  /** The party's highest. */
  level: number
  turn: number
  /** The name of the monsters being fought, or null on the world map. */
  battle: string | null
  savedAt: number
}

export function saveSummary({ game, battle, savedAt }: SaveFile): SaveSummary {
  const fought = battle && game.world.locations.find((location) => location.id === battle.location)
  const members = game.parties.flatMap((party) => party.members)
  return {
    names: members.map((member) => member.name),
    level: Math.max(...members.map((member) => member.level)),
    turn: game.world.turn,
    battle: battle ? (fought?.name ?? 'a battle') : null,
    savedAt,
  }
}

/** A slot's line in the Load list: "Aldric, Brenna    Level 2    Turn 14    12 Oct 21:40", or the battle for the date. */
export function describeSave(summary: SaveSummary): string {
  const when = new Date(summary.savedAt)
  const pad = (n: number) => String(n).padStart(2, '0')
  const month = when.toLocaleString('en', { month: 'short' })
  const stamp = `${when.getDate()} ${month} ${pad(when.getHours())}:${pad(when.getMinutes())}`
  return [
    summary.names.join(', '),
    `Level ${summary.level}`,
    `Turn ${summary.turn}`,
    summary.battle ? `In battle: ${summary.battle}` : stamp,
  ].join('    ')
}
