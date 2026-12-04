import { describe, expect, it } from 'vitest'
import { damageHoverLines } from './damageHover.ts'

const RULE = 'From level 9, weapon blows do 1 more damage, and 1 more every second level.'

describe('damageHoverLines', () => {
  it('gives only the rule while the level adds nothing', () => {
    expect(damageHoverLines(1)).toEqual([RULE])
    expect(damageHoverLines(8)).toEqual([RULE])
  })

  it('names the level’s share first, then the rule', () => {
    for (const [level, bonus] of [[9, 1], [11, 2], [13, 3], [20, 6]]) {
      expect(damageHoverLines(level)).toEqual([`+${bonus} from level`, RULE])
    }
  })
})
