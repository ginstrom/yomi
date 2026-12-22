import type { Point } from './boardGeometry.ts'

type Box = Point & { width: number; height: number }

/** Prefer the lower edge. Try the edges of each figure too, so a gap between ranks is usable. */
export function tipPlacement(width: number, height: number, w: number, h: number, anchor: Point | undefined, figures: Box[]) {
  const ring = anchor && { x: anchor.x - 48, y: anchor.y - 48, width: 96, height: 96 }
  const xs = [(width - w) / 2, width - w - 12, 12]
  const ys = [height - h - 12, 12]
  for (const box of ring ? [ring, ...figures] : figures) {
    xs.push(box.x - w - 4, box.x + box.width + 4)
    ys.push(box.y - h - 4, box.y + box.height + 4)
  }
  let best = { left: xs[0], top: ys[0] }
  let fewest = Infinity
  for (const top of ys) for (const left of xs) {
    if (left < 8 || top < 8 || left + w > width - 8 || top + h > height - 8) continue
    const overlaps = (b: Box) => left < b.x + b.width && left + w > b.x && top < b.y + b.height && top + h > b.y
    if (ring && overlaps(ring)) continue
    const covered = figures.filter(overlaps).length
    if (covered === 0) return { left, top }
    if (covered < fewest) {
      best = { left, top }
      fewest = covered
    }
  }
  return best
}
