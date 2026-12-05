import type { Material, Stock } from '../game/territory.ts'

/**
 * The world map header's status lines (blight, stock, last yield), wrapped to
 * the room the header has: a line breaks only after a list's separator (", "
 * or "; "), so "iron 6" is never split, and a line that has no break in it is
 * left whole.
 */
export function wrapLine(line: string, width: number): string[] {
  const parts = line.split(/(?<=[,;]) /)
  const lines: string[] = []
  let current = ''
  for (const part of parts) {
    if (current === '') current = part
    else if (current.length + 1 + part.length <= width) current += ` ${part}`
    else {
      lines.push(current)
      current = part
    }
  }
  return [...lines, current]
}

/**
 * The status lines wrapped to `width` characters, in at most `maxLines` lines
 * where they can be: when they would take more, the list in line `cut` (the
 * stock, which the encampment's screens show in full) keeps as many of its
 * entries as fit and ends "+N more". The other lines are never shortened.
 */
export function headerLines(lines: readonly string[], width: number, maxLines = Infinity, cut = 1): string[] {
  const wrapped = lines.map((line) => wrapLine(line, width))
  const total = wrapped.reduce((sum, w) => sum + w.length, 0)
  if (total <= maxLines || cut >= lines.length) return wrapped.flat()
  const room = Math.max(1, maxLines - (total - wrapped[cut].length))
  const entries = lines[cut].split(/(?<=,) /)
  // A line of one entry has nothing to drop: leave the lines over the limit rather than lose it.
  if (entries.length < 2) return wrapped.flat()
  const kept = (count: number) => wrapLine(`${entries.slice(0, count).join(' ').replace(/,$/, '')}, +${entries.length - count} more`, width)
  let count = entries.length - 1
  while (count > 1 && kept(count).length > room) count--
  return wrapped.map((w, i) => (i === cut ? kept(count) : w)).flat()
}

/** A header text's font size and line spacing. */
export interface HintStyle {
  readonly fontSize: string
  readonly lineSpacing: number
}

/**
 * The battle's hint styles, tried in order: 13px with its normal spacing, then
 * 12px for the longest estimate (a split death figure and a stall clause, four
 * lines in the least window), closed up by one pixel more only if 12px still
 * runs past. Never tighter, so the lines never overlap.
 */
export const HINT_STYLES: readonly HintStyle[] = [
  { fontSize: '13px', lineSpacing: -2 },
  { fontSize: '12px', lineSpacing: -2 },
  { fontSize: '12px', lineSpacing: -3 },
]

/**
 * The first of `HINT_STYLES` whose lift past the header's foot (`lift`, which
 * measures the hint in that style) is at most `room`, or the last when none
 * is; styles after the one chosen are not measured.
 */
export function fitHint(lift: (style: HintStyle) => number, room: number): HintStyle {
  return HINT_STYLES.find((style) => lift(style) <= room) ?? HINT_STYLES[HINT_STYLES.length - 1]
}

/** The width assumed for a character when text measures as 0 wide (jsdom, which has no fonts). */
export const FALLBACK_CHAR_WIDTH = 8

/**
 * A character's width in `text`'s current font, measured as the difference
 * between 20 and 10 characters (so padding cancels). Leaves `text` showing 10
 * zeros: set its text again afterwards. Falls back to `FALLBACK_CHAR_WIDTH`.
 */
export function measureCharWidth(text: { setText(value: string): unknown; readonly width: number }): number {
  text.setText('0'.repeat(20))
  const twenty = text.width
  text.setText('0'.repeat(10))
  return (twenty - text.width) / 10 || FALLBACK_CHAR_WIDTH
}

/** The stock as "gold 5, iron 3", each material named by `name`; a material held at 0 is left out, so a stock of nothing is ''. */
export function heldStock(stock: Stock, name: (material: Material) => string): string {
  return (Object.entries(stock) as Array<[Material, number]>)
    .filter(([, amount]) => amount > 0)
    .map(([material, amount]) => `${name(material)} ${amount}`)
    .join(', ')
}
