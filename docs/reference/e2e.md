# In-browser tests: reference

The detail behind `e2e/CLAUDE.md`.

## Sound hooks

`window.__yomi.audioLog()` lists the last 50 sounds the player (`src/scenes/soundPlayer.ts`) played, oldest first, each `{ cue, marker, bus, at }`: assert on the cues a click or a battle event logs, not on what is heard. `__yomi.playCue(cue)` plays a cue through the player on the topmost running scene, and `__yomi.limiter()` gives the output limiter's settings and its gain reduction now (null without Web Audio). Headless Chromium starts Web Audio only after a first gesture, so click something before asserting on the limiter. `__yomi.musicVolume()` gives the playing theme's volume now (null with none), which a duck moves 10 dB. The Story probe's `voice` is `{ line, playing }`: the line the showing beat speaks (null when unvoiced) and whether one is sounding. To make a voice file fail, route it before the cutscene loads (`page.route('**/assets/voice/**', (r) => r.fulfill({ status: 404 }))`) and then drop the 404s from `game.problems`, as `story.test.ts` does.

## Long journeys

The browser suite runs up to two files at once. The default test timeout is 60 s. The Auto test that waits for three forecasts allows 120 s. The two defeat journeys and the three-battle perk test allow 240 s each. The driver still waits at most 20 s for a turn.

## Closed lid / sleep

Symptom: a browser run started before the lid closed is still "running" after the machine wakes, with no timeout firing. Chromium, the Vite server and the vitest worker are frozen while the machine sleeps, and Playwright's connection can be left stuck on wake. Vitest's `testTimeout`/`hookTimeout` (60 s) and Playwright's own action and navigation timeouts (30 s) do not rescue it reliably: Node's timers run on a clock that does not count sleep, and a connection that is gone never answers.

What the repo does:

- `npm run test:browser` runs `scripts/testBrowser.ts`, which on macOS (with `caffeinate` present) holds `caffeinate -i -w <its pid>` for the run, and otherwise runs vitest plain. Arguments after `--` (files, `-t "name"`) go straight to vitest. With npm the file and `-t` arguments must come after `--`, e.g. `npm run test:browser -- e2e/menu.test.ts -t "name"`.
- `YOMI_BROWSER_RUN_MINUTES=n npm run test:browser` kills a run still going after `n` minutes by the wall clock (off by default). The wall clock does count the time asleep, so a run that slept is stopped on wake and fails instead of hanging. Pick `n` well above a normal run. A value that is not a number of minutes, 0 or more, is refused before the run starts (exit 2).

What it cannot do: `caffeinate -i` stops idle sleep only. Closing the lid of a laptop on battery sleeps it regardless; `-s` (stay awake on AC power) is the machine's setting and works only on AC, and clamshell mode needs a display and power. This was reasoned from the tools' documented behaviour, not tested by closing the lid. For long runs keep the lid open or the power on. A Vite server or Chromium you start by hand: wrap it, `caffeinate -i <command>`. The `Makefile` container run does not help on macOS, as the podman VM sleeps with the host.

A run that hung: find this run's own processes with `pgrep -fl 'testBrowser.ts|vitest.mjs run --config vitest.browser'` (and the `chrome-headless-shell` processes whose parent is a vitest fork of it), and kill those by pid. Do not `pkill -f vite` or `-f vitest`: that also kills the dev server and other worktrees' runs. Then rerun. A run the wall-clock limit stopped may leave its vitest forks and Chromium running briefly after the wrapper exits; they follow the SIGTERM, within seconds on an idle machine and up to a minute or so under load.
