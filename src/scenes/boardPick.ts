import type { Hex } from '../grid/hex.ts'

/** A standing unit's figure drawn under the pointer: the hex it stands on, and how far down the board its feet are (lower draws in front). */
export interface FigureUnderPointer {
  at: Hex
  feetY: number
}

/**
 * The hex the pointer picks on the battle board, which the hover preview shows
 * and a click acts on: the hex of the front-most unit whose figure is drawn
 * under the pointer (a head or a weapon reaching over the hex behind it), else
 * the floor's hex under the pointer (null off the board). So the pointer on a
 * visible unit always means that unit, and an empty hex is picked only where
 * no figure covers it.
 */
export function pickedHex(floor: Hex | null, covering: readonly FigureUnderPointer[]): Hex | null {
  let front: FigureUnderPointer | null = null
  for (const figure of covering) if (front === null || figure.feetY > front.feetY) front = figure
  return front ? front.at : floor
}
