import { describe, expect, it } from 'vitest'
import { HINT_STYLES, fitHint, headerLines, heldStock, wrapLine } from './headerLines.ts'

const STOCK = 'Stock: gold 12, iron 6, timber 4, stone 3, silver 2'

describe('wrapLine', () => {
  it('leaves a line that fits whole', () => {
    expect(wrapLine(STOCK, 80)).toEqual([STOCK])
  })

  it('breaks only after a separator, never inside an entry', () => {
    expect(wrapLine(STOCK, 24)).toEqual(['Stock: gold 12, iron 6,', 'timber 4, stone 3,', 'silver 2'])
    expect(wrapLine('Last yield: sites 3 gold; market 5 gold', 26)).toEqual(['Last yield: sites 3 gold;', 'market 5 gold'])
  })

  it('leaves a part longer than the width whole on a line of its own', () => {
    expect(wrapLine('Blighted 45% of the land known, blight +12%', 10)).toEqual(['Blighted 45% of the land known,', 'blight +12%'])
  })
})

describe('headerLines', () => {
  const lines = ['Blighted 1%', STOCK, 'Last yield: sites 3 gold']

  it('wraps every line to the width when there is no limit', () => {
    expect(headerLines(lines, 24)).toEqual(['Blighted 1%', 'Stock: gold 12, iron 6,', 'timber 4, stone 3,', 'silver 2', 'Last yield: sites 3 gold'])
  })

  it('keeps as much of the stock as the lines allow, telling how many more there are', () => {
    expect(headerLines(lines, 24, 4)).toEqual(['Blighted 1%', 'Stock: gold 12, iron 6,', 'timber 4, +2 more', 'Last yield: sites 3 gold'])
    expect(headerLines(lines, 24, 3)).toEqual(['Blighted 1%', 'Stock: gold 12, +4 more', 'Last yield: sites 3 gold'])
  })

  it('shortens nothing that fits', () => {
    expect(headerLines(lines, 80, 3)).toEqual(lines)
  })

  it('leaves a cut line with a single entry whole, even when the lines run over', () => {
    const few = ['Blighted 3% of the land known', 'Stock: nothing yet', 'Yield: iron 2; timber 2; gold 1; salt 2; stone 2']
    const out = headerLines(few, 20, 3)
    expect(out).toContain('Stock: nothing yet')
    expect(out.join(' ')).not.toContain('more')
  })
})

describe('heldStock', () => {
  it('names what is held and leaves out a material at 0', () => {
    expect(heldStock({ gold: 5, iron: 0, stone: 3 }, (m) => m)).toBe('gold 5, stone 3')
    expect(heldStock({ iron: 0 }, (m) => m)).toBe('')
    expect(heldStock({}, (m) => m)).toBe('')
  })
})

describe('fitHint', () => {
  // A style's lift needed past the header's foot, by font and spacing: what the battle's hint measures.
  const lifts = (byStyle: Record<string, number>) => (style: (typeof HINT_STYLES)[number]) => byStyle[`${style.fontSize}/${style.lineSpacing}`] ?? 0

  it('keeps the hint at 13px with its normal spacing when the lift clears it', () => {
    expect(fitHint(lifts({ '13px/-2': 16 }), 16)).toEqual({ fontSize: '13px', lineSpacing: -2 })
  })

  it('drops to 12px with the normal spacing when 13px runs past the lift', () => {
    expect(fitHint(lifts({ '13px/-2': 21, '12px/-2': 14 }), 16)).toEqual({ fontSize: '12px', lineSpacing: -2 })
  })

  it('closes 12px up by one more pixel only when 12px with the normal spacing still runs past', () => {
    expect(fitHint(lifts({ '13px/-2': 21, '12px/-2': 17.3, '12px/-3': 14.3 }), 16)).toEqual({ fontSize: '12px', lineSpacing: -3 })
  })

  it('never closes the lines up past one pixel: the tightest style stands when nothing fits', () => {
    expect(fitHint(lifts({ '13px/-2': 40, '12px/-2': 40, '12px/-3': 40 }), 16)).toEqual({ fontSize: '12px', lineSpacing: -3 })
    expect(Math.min(...HINT_STYLES.map((s) => s.lineSpacing))).toBe(-3)
  })

  it('tries the styles in order, measuring each only until one fits', () => {
    const tried: string[] = []
    fitHint((style) => {
      tried.push(`${style.fontSize}/${style.lineSpacing}`)
      return tried.length === 2 ? 0 : 30
    }, 16)
    expect(tried).toEqual(['13px/-2', '12px/-2'])
  })
})
