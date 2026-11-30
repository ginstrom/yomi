import { describe, expect, it } from 'vitest'
import { exchangeLine, exchangePartners, exchangedLine } from './runeExchange.ts'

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
})
