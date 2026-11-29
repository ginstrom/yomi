/** What `npm run test:browser` runs: vitest on the in-browser config, kept awake on macOS. */

/** The `caffeinate` arguments that hold off idle sleep until process `pid` exits, or null where there is nothing to do. */
export function caffeinateArgs(platform: string, caffeinateExists: boolean, pid: number): string[] | null {
  if (platform !== 'darwin' || !caffeinateExists) return null
  return ['-i', '-w', String(pid)]
}

/** The vitest arguments for a run, with whatever the caller passed after `--` appended. */
export function vitestArgs(passed: string[]): string[] {
  return ['run', '--config', 'vitest.browser.config.ts', ...passed]
}

/**
 * Whether a run has gone on past its limit. The wall clock counts the time a sleeping
 * machine was away, which a timer on the process's own clock does not.
 */
export function overRunLimit(startedAt: number, now: number, limitMinutes: number): boolean {
  return limitMinutes > 0 && now - startedAt > limitMinutes * 60_000
}
