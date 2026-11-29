import { describe, expect, it } from 'vitest'
import { caffeinateArgs, overRunLimit, parseRunLimit, vitestArgs } from './browserRun.ts'

describe('test:browser wrapper', () => {
  it('holds off idle sleep for the wrapper process on macOS only', () => {
    expect(caffeinateArgs('darwin', true, 42)).toEqual(['-i', '-w', '42'])
    expect(caffeinateArgs('darwin', false, 42)).toBeNull()
    expect(caffeinateArgs('linux', true, 42)).toBeNull()
    expect(caffeinateArgs('win32', false, 42)).toBeNull()
  })

  it('passes file and name arguments through to vitest', () => {
    expect(vitestArgs([])).toEqual(['run', '--config', 'vitest.browser.config.ts'])
    expect(vitestArgs(['e2e/menu.test.ts', '-t', 'a name'])).toEqual(['run', '--config', 'vitest.browser.config.ts', 'e2e/menu.test.ts', '-t', 'a name'])
  })

  it('has a run limit only when one is set', () => {
    expect(overRunLimit(0, 10 * 60_000, 0)).toBe(false)
    expect(overRunLimit(0, 9 * 60_000, 10)).toBe(false)
    expect(overRunLimit(0, 11 * 60_000, 10)).toBe(true)
  })

  it('reads the run limit from the environment, rejecting what is not a non-negative number', () => {
    expect(parseRunLimit(undefined)).toEqual({ minutes: 0 })
    expect(parseRunLimit('')).toEqual({ minutes: 0 })
    expect(parseRunLimit('0')).toEqual({ minutes: 0 })
    expect(parseRunLimit('12.5')).toEqual({ minutes: 12.5 })
    for (const bad of ['abc', '-3', 'Infinity', 'NaN', '5min']) {
      const parsed = parseRunLimit(bad)
      expect('error' in parsed && parsed.error).toContain('YOMI_BROWSER_RUN_MINUTES')
    }
  })
})
