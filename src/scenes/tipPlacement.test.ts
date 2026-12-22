import { expect, it } from 'vitest'
import { tipPlacement } from './tipPlacement.ts'

it('keeps the tip clear of the control and the ranks at compact and full sizes', () => {
  for (const [w, h] of [[840, 560], [1440, 900]]) {
    const figures = [150, 320, 580].map(x => ({ x, y: h - 190, width: 90, height: 100 }))
    const { left, top } = tipPlacement(w, h, 440, 230, { x: 110, y: 120 }, figures)
    expect(left >= 158 || top >= 168).toBe(true)
    for (const box of figures) {
      expect(left >= box.x + box.width || left + 440 <= box.x || top + 230 <= box.y || top >= box.y + box.height).toBe(true)
    }
    expect(top + 230).toBeLessThan(h)
    expect(left + 440).toBeLessThan(w)
  }
})
