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

/** The run limit in minutes from `YOMI_BROWSER_RUN_MINUTES` (0 when unset or blank), or why the value is refused. */
export function parseRunLimit(raw: string | undefined): { minutes: number } | { error: string } {
  if (raw === undefined || raw.trim() === '') return { minutes: 0 }
  const minutes = Number(raw)
  if (!Number.isFinite(minutes) || minutes < 0) return { error: `YOMI_BROWSER_RUN_MINUTES must be a number of minutes, 0 or more; got "${raw}"` }
  return { minutes }
}
