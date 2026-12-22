import type { Expedition } from '../game/expedition.ts'
import type { GameState } from '../game/gameState.ts'
import { describeCost } from '../game/buildings.ts'
import { YIELD_DAYS, type Material } from '../game/territory.ts'
import type { Stock } from '../game/territory.ts'
import { duration } from './siteWarnings.ts'
import { daysToAbandon, hexSecurity, isSilent, openRouteRefusal, partnerById, raidCause, raiders, roadTo, routeCost, routeIncome, routeOf, routeSecurity } from '../game/trade.ts'
import { MAX_BLIGHT, blightAt, boardIndex } from '../game/blight.ts'
import { UNEXPLORED } from '../game/vision.ts'
import type { PartnerLocation, WorldState } from '../game/worldMap.ts'
import type { BoardSize, Hex } from '../grid/hex.ts'
import { WORLD_LAYOUT, boardHexCenter, boardPixelSize, type Point } from './boardGeometry.ts'
import { raidWords } from './roadsView.ts'

/** How many partners' rows a page of the Routes tab draws; more partners page, as the other tabs do. */
export const ROUTE_ROWS = 4

/** Where a partner's route stands: open and paying, open but raided today, or not yet opened. */
export type RouteStatus = 'open' | 'raided' | 'closed'

/** One contacted partner's line in the trading post's Routes tab. */
export interface RouteRow {
  partner: string
  name: string
  good: Material
  silent: boolean
  status: RouteStatus
  /** The open route's road, or `roadTo`'s preview for a closed one (null when none). */
  road: Hex[] | null
  length: number | null
  /** `routeIncome` with no parties: towers guard, the party at home does not (decision 8). */
  income: number | null
  security: number | null
  /** `routeCost(length)`, for a closed row with a road. */
  cost: Stock | null
  abandonment: number | null
  /** Why a closed route cannot be opened now, or null. */
  refusal: string | null
  /** For a closed row with a road: what would raid it today that the player knows of, in words. Never a nest not yet sighted. */
  raid: string | null
  /** The road's hexes below full security with no parties (towers guarding), by level: why security is under 100%. Null with no road. */
  weak: { tainted: number; blighted: number; corrupted: number } | null
}

/** The road's hexes that `hexSecurity` (towers only) does not count safe, by blight level. */
function weakHexes(world: WorldState, road: readonly Hex[]): NonNullable<RouteRow['weak']> {
  const weak = { tainted: 0, blighted: 0, corrupted: 0 }
  for (const h of road) {
    if (hexSecurity(world, h, []) === 1) continue
    const level = blightAt(world, h)
    if (level >= MAX_BLIGHT) weak.corrupted += 1
    else if (level === 2) weak.blighted += 1
    else weak.tainted += 1
  }
  return weak
}

/**
 * What would raid the previewed road today, told only as far as the player
 * knows: a nest not yet sighted is not named (the road may still be raided
 * the day it opens, and the event then says so).
 */
function previewRaid(world: WorldState, partner: PartnerLocation, road: Hex[]): string | null {
  const cause = raidCause(world, { partner: partner.id, road })
  if (!cause) return null
  if (cause.cause === 'corrupted') {
    // Where, by the corrupted hex nearest home, if the player has explored it.
    const at = road.findIndex((h) => blightAt(world, h) >= MAX_BLIGHT)
    const known = world.seen[boardIndex(world.board, road[at])] !== UNEXPLORED
    return known ? `${raidWords(cause, partner)} ${at + 1} ${at === 0 ? 'hex' : 'hexes'} out` : raidWords(cause, partner)
  }
  if (cause.cause !== 'raiders') return raidWords(cause, partner)
  const known = raiders(world, road).find((nest) => world.sighted.includes(nest.id))
  return known ? raidWords({ cause: 'raiders', raider: known }, partner) : null
}

/** A row for each contacted partner, in the order contacted. */
export function routeRows(game: GameState, party: Expedition): RouteRow[] {
  const { world } = game
  return world.contacted.flatMap((id): RouteRow[] => {
    const partner = partnerById(world, id)
    if (!partner) return []
    const base = { partner: id, name: partner.name, good: partner.good, silent: isSilent(world, id) }
    const route = routeOf(world, id)
    if (route) {
      const raided = raidCause(world, route) !== null
      return [
        {
          ...base,
          status: raided ? 'raided' : 'open',
          road: route.road,
          length: route.road.length,
          income: routeIncome(world, route.road, []),
          security: routeSecurity(world, route.road, []),
          cost: null,
          abandonment: raided ? daysToAbandon(world, route) : null,
          refusal: null,
          raid: null,
          weak: weakHexes(world, route.road),
        },
      ]
    }
    const road = roadTo(world, id)
    return [
      {
        ...base,
        status: 'closed',
        road,
        length: road?.length ?? null,
        income: road ? routeIncome(world, road, []) : null,
        security: road ? routeSecurity(world, road, []) : null,
        cost: road ? routeCost(road.length) : null,
        abandonment: null,
        refusal: openRouteRefusal(game, party, id),
        raid: road ? previewRaid(world, partner, road) : null,
        weak: road ? weakHexes(world, road) : null,
      },
    ]
  })
}

const everyDays = (gold: number) => `about ${gold} gold every ${YIELD_DAYS} days`

/** A route pays its partner's good every second yield day (trade.ts `tradeDay`). */
const GOOD_DAYS = 2 * YIELD_DAYS

/**
 * The chosen row's notes, shown under the minimap: for an offer raided at
 * once, by what (as far as the player knows); why its security is below
 * 100% (its unsafe hexes, towers guarding, parties not), and the condition on
 * the partner's good (left out with `good: false`, when a refusal needs the
 * room). Empty with no road.
 */
export function routeNotes(row: RouteRow, { good = true }: { good?: boolean } = {}): string[] {
  if (row.length === null || row.security === null) return []
  const notes: string[] = row.status === 'closed' && row.raid ? [`Raided at once: ${row.raid}.`] : []
  const security = Math.round(row.security * 100)
  const weak = row.weak ?? { tainted: 0, blighted: 0, corrupted: 0 }
  const parts = (['tainted', 'blighted', 'corrupted'] as const).filter((k) => weak[k] > 0).map((k) => `${weak[k]} ${k}`)
  if (security < 100 && parts.length > 0) {
    const [first, ...rest] = parts
    const [count, word] = first.split(' ')
    notes.push(`Security ${security}%: ${[`${count} of ${row.length} hexes ${word}`, ...rest].join(', ')}.`)
  }
  if (good) notes.push(`1 ${row.good} every ${GOOD_DAYS} days while security is 50% or more${row.security < 0.5 ? ' (not now)' : ''}.`)
  return notes
}

/** A closed row's offer, or, with no road, the refusal that stands in. */
export function routeOffer(row: RouteRow): string {
  if (row.length === null || row.cost === null) return row.refusal ?? `No safe road to ${row.name}.`
  const offer = `Open a route to ${row.name}: ${row.length} hexes, ${everyDays(row.income ?? 0)} and 1 ${row.good} every ${GOOD_DAYS}, costs ${describeCost(row.cost)}`
  // The cause goes in the notes under the minimap (`routeNotes`), so the row fits.
  return row.raid ? `${offer}. Raided at once.` : offer
}

/** An open route's line: its security, what it pays, and when it will be abandoned. */
export function routeState(row: RouteRow): string {
  const security = Math.round((row.security ?? 0) * 100)
  const pays = row.status === 'raided' ? 'pays nothing while raided' : everyDays(row.income ?? 0)
  const deadline = row.abandonment === null ? '' : `. Abandoned in ${duration(row.abandonment)}.`
  return `${row.name} road: security ${security}%, ${pays}${deadline}`
}

export interface MinimapRect {
  x: number
  y: number
  width: number
  height: number
}

/** The board's outline within `rect`: as large as fits with the world map's aspect, and centred. */
export function minimapBoard(board: BoardSize, rect: MinimapRect): MinimapRect & { scale: number } {
  const size = boardPixelSize(board, WORLD_LAYOUT)
  const scale = Math.min(rect.width / size.width, rect.height / size.height)
  const width = size.width * scale
  const height = size.height * scale
  return { x: rect.x + (rect.width - width) / 2, y: rect.y + (rect.height - height) / 2, width, height, scale }
}

/** The encampment's hex and then the road's, as points on the board's outline in `rect` (`minimapBoard`). */
export function minimapPoints(board: BoardSize, road: readonly Hex[], from: Hex, rect: MinimapRect): Point[] {
  const fitted = minimapBoard(board, rect)
  return [from, ...road].map((h) => {
    const c = boardHexCenter(h, WORLD_LAYOUT)
    return { x: fitted.x + c.x * fitted.scale, y: fitted.y + c.y * fitted.scale }
  })
}
