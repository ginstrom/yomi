import { describe, expect, it } from 'vitest'
import { PORTRAIT_IDS } from '../character/portraits.ts'
import { MAX_PARTY_SIZE } from '../game/party.ts'
import {
  HEADER_BOTTOM,
  hpBarColor,
  PARTY_PANEL_W,
  partyColumnBottom,
  portraitBarRect,
  cycleHero,
  portraitClick,
  portraitKey,
  portraitRect,
  townHeaderCover,
} from './partyPanel.ts'

describe('the party column’s layout', () => {
  it('stacks the portraits down the column, each clear of the bar under the one above', () => {
    for (let i = 0; i < MAX_PARTY_SIZE; i++) {
      const portrait = portraitRect(i)
      const bar = portraitBarRect(i)
      expect(portrait.x).toBeGreaterThanOrEqual(0)
      expect(portrait.x + portrait.width).toBeLessThanOrEqual(PARTY_PANEL_W)
      expect(bar.y).toBeGreaterThanOrEqual(portrait.y + portrait.height)
      if (i > 0) {
        const above = portraitBarRect(i - 1)
        expect(portrait.y).toBeGreaterThan(above.y + above.height)
      }
    }
    expect(portraitRect(0).y).toBeGreaterThan(HEADER_BOTTOM)
  })

  it('fits a full party in the least window the game gets', () => {
    // MIN_GAME_SIZE in main.ts, which a domain test cannot import: it starts the game.
    expect(partyColumnBottom(MAX_PARTY_SIZE)).toBeLessThanOrEqual(560)
    expect(partyColumnBottom(0)).toBe(HEADER_BOTTOM)
  })
})

describe('portraitKey', () => {
  it('gives every portrait a texture key of its own', () => {
    expect(new Set(PORTRAIT_IDS.map(portraitKey)).size).toBe(PORTRAIT_IDS.length)
    expect(portraitKey('knight')).toBe('portrait_knight')
  })
})

describe('portraitClick', () => {
  it('makes a member active on the first click and opens its panel on the next', () => {
    expect(portraitClick(1, 0)).toBe('activate')
    expect(portraitClick(1, 1)).toBe('open')
    expect(portraitClick(0, null)).toBe('activate')
  })

  it('opens the panel at once of a member that cannot be made active', () => {
    expect(portraitClick(1, 0, false)).toBe('open')
  })

  it('opens the panel at once of a member marked "+", selected or not, as the prompt to spend points says (#34)', () => {
    expect(portraitClick(1, 0, true, true)).toBe('open')
    expect(portraitClick(1, 1, true, true)).toBe('open')
    expect(portraitClick(1, 0, true, false)).toBe('activate')
  })
})

describe('hpBarColor', () => {
  it('is green above half, orange above a fifth and red at or below it', () => {
    expect(hpBarColor(0.6)).toBe(0x43a047)
    expect(hpBarColor(0.5)).toBe(0xfb8c00)
    expect(hpBarColor(0.3)).toBe(0xfb8c00)
    expect(hpBarColor(0.2)).toBe(0xe53935)
    expect(hpBarColor(0)).toBe(0xe53935)
  })
})

describe('the town screens’ cover over the map’s header', () => {
  it('covers the whole header band at every window size', () => {
    for (const width of [840, 1280, 1920]) expect(townHeaderCover(width)).toEqual({ x: 0, y: 0, width, height: HEADER_BOTTOM })
  })
})

it('cycles in portrait order, skips spent members and leaves a lone hero selected', () => {
  expect(cycleHero(0, [true, false, true, true], false)).toBe(2)
  expect(cycleHero(0, [true, false, true, true], true)).toBe(3)
  expect(cycleHero(2, [true, false, true], false)).toBe(0)
  expect(cycleHero(1, [false, true, false], true)).toBeNull()
})
