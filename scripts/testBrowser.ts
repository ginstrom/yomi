// `npm run test:browser`: the in-browser tests, with the machine held awake on macOS
// and an optional wall-clock limit. See "Closed lid / sleep" in docs/reference/e2e.md.
import { spawn, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { caffeinateArgs, overRunLimit, parseRunLimit, vitestArgs } from './browserRun.ts'

const limit = parseRunLimit(process.env.YOMI_BROWSER_RUN_MINUTES)
if ('error' in limit) {
  console.error(`test:browser: ${limit.error}`)
  process.exit(2)
}

const hasCaffeinate = process.platform === 'darwin' && spawnSync('which', ['caffeinate']).status === 0
const keepAwake = caffeinateArgs(process.platform, hasCaffeinate, process.pid)
const awake = keepAwake ? spawn('caffeinate', keepAwake, { stdio: 'ignore' }) : null
awake?.on('error', () => {})

const vitest = spawn(process.execPath, [join(import.meta.dirname, '..', 'node_modules', 'vitest', 'vitest.mjs'), ...vitestArgs(process.argv.slice(2))], { stdio: 'inherit' })

// YOMI_BROWSER_RUN_MINUTES=n fails a run still going after n minutes by the wall clock,
// so a run that slept through its tests is killed on wake instead of left stuck.
const limitMinutes = limit.minutes
const startedAt = Date.now()
let timedOut = false
const watchdog = setInterval(() => {
  if (!overRunLimit(startedAt, Date.now(), limitMinutes)) return
  clearInterval(watchdog)
  timedOut = true
  console.error(`test:browser: still running after ${limitMinutes} minutes of wall clock; stopping it`)
  vitest.kill('SIGTERM')
  setTimeout(() => vitest.kill('SIGKILL'), 15_000).unref()
}, 5_000)

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => vitest.kill(signal))

vitest.on('exit', (code, signal) => {
  clearInterval(watchdog)
  awake?.kill()
  process.exit(timedOut ? 1 : (code ?? (signal ? 1 : 0)))
})
