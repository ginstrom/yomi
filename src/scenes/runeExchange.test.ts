import { describe, expect, it } from 'vitest'
import { RANKS, RUNE_IDS, runeKey } from '../inventory/runes.ts'
import { PICK_CHAR_W, PICK_COLUMNS, exchangeLine, exchangePartners, exchangedLine, pickLabel } from './runeExchange.ts'

describe('the rune exchange in words', () => {
  it('offers the held runes of the given one’s rank, itself only when two are held', () => {
    expect(exchangePartners({ mind2: 1, ember2: 1, wind1: 3, dawn2: 2 }, 'mind2')).toEqual(['ember2', 'dawn2'])
    expect(exchangePartners({ mind2: 2, ember2: 1 }, 'mind2')).toEqual(['ember2', 'mind2'])
    expect(exchangePartners({ mind2: 1 }, 'mind2')).toEqual([])
  })

  it('words the confirm line with the runes, the kind taken and the fee', () => {
    expect(exchangeLine('mind2', 'mind2', 'ember')).toBe('Exchange Mind Rune and Mind Rune for Ember Rune: 10 gold')
    expect(exchangeLine('venom1', 'acid1', 'life')).toBe('Exchange Lesser Venom Rune and Lesser Acid Rune for Lesser Life Rune: 5 gold')
    expect(exchangedLine('mind2', 'mind2', 'ember')).toBe('Exchanged Mind Rune and Mind Rune for Ember Rune for 10 gold.')
  })

  it('labels the pickers without the word Rune, and fits the longest label at every rank at the normal size', () => {
    expect(pickLabel('storm2')).toBe('Storm')
    expect(pickLabel('ember3')).toBe('Greater Ember')
    // The post's details column is 230 wide (720 less 466 and 24); a button is a column's width less 6, and keeps 12 of padding.
    const buttonW = 230 / PICK_COLUMNS - 6
    for (const id of RUNE_IDS) for (const rank of RANKS) {
      const label = pickLabel(runeKey(id, rank))
      expect(label.length * PICK_CHAR_W + 12, label).toBeLessThanOrEqual(buttonW)
    }
  })
})
