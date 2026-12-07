# In-browser tests

`npm run test:browser` runs these in headless Chromium with Playwright, under vitest (`vitest.browser.config.ts`). `globalSetup.ts` starts a Vite dev server for the run, on a port of its own, so a dev server already up is left alone. If Chromium is missing, `npx playwright install chromium` fetches it. `make test-browser` runs them in the podman container instead, whose image has Chromium built in (`Containerfile`).

## How a test drives the game

The page is one canvas, so there is nothing to select (but for the player's manual and the debug console, plain HTML laid over it, which `menu.test.ts` and `debug.test.ts` reach through `game.page`'s locators). A test reads a scene's probe (`src/testHook.ts`) for where things are on screen, and clicks there. All of that goes through `Game` in `driver.ts`:

- `useGames()` at the top of a `describe` launches the browser and returns `open()`. After each test it fails the test if the page logged a console error, threw, or had a request fail, which is how a missing asset or a broken layout shows up. Do not catch or filter those to make a test pass.
- `waitFor(scene, predicate)` polls a scene's probe until the predicate holds, and `waitForScenes(running, paused)` waits for a hand-over. Wait on state, never on time: there are no sleeps here.
- `click` and `press` wait two frames after the input, so its effect is visible to the next probe. `hover` moves the pointer without pressing, `holdDown` and `letGo` keep the mouse button down between them, and `drag` presses at one place and lets go at another, as a drag and drop does.
- Hexes are placed with `battleHexOnScreen` and `worldHexOnScreen`, from the probe's origin and scale; buttons and the party's portraits (`party` in the world's, the battle's, the panel's, the encampment's and the trading post's probes) carry their own position. Never hard-code a pixel coordinate.
- A scene that has just started, or just redrawn itself, takes clicks on its buttons only from the next frame. `settled(scene, predicate)` is `waitFor` with that frame waited out: use it for the first probe of `Party`, `Creation` or the menu after a hand-over, before clicking what it gives.
- `newGame` (New, the ready-made party, Begin), `travelTo`, `enterBattle`, `fightBattle` and `loseBattle` are the journeys most tests start with (`travelTo` clicks again whenever a sighting stops the party short). `openPartyScreen` stops at the party screen's choice, and `beginReadyMade` goes on from there. `begin` clicks Begin on a roster with the tutorial unticked unless told otherwise, so tips stay out of the way, and `enterWorld` skips the intro cutscene a new game opens with; `skipStory` presses Esc through whatever the `Story` overlay shows. `fightBattle({ skipTips: true })` also closes the tips a tutorial-on game tells over the battle (control stays the player's under a tip, so its clicks would otherwise land on the overlay).
- `reload()` loads the page again, as a closed and reopened tab would. Each game has a browser context of its own, so storage starts empty and survives only that game's reloads; a test may read or plant a slot through `localStorage` (`yomi.save.1` to `3`) with `page.evaluate`.

Games open with `?seed=` (`WINNING_SEED` unless told otherwise), so dice and enemy choices repeat from run to run, and at ten times life speed (`SPEED`), which the hook applies to every scene's timers and tweens. `setSpeed(n)` changes it for a game and `setSpeed()` gives it back; `setSpeed(0)` holds every clock still, so a state that lasts only while an animation plays (control out during a short move) can be probed however fast the frames. If a change to the rules makes `fightBattle` lose with that seed, pick another seed that wins; the test is about the hand-over after a victory, not about balance. The three-battle journey in `character.test.ts` opens with a seed of its own for that reason.

## Sound

`window.__yomi.audioLog()` lists the last 50 sounds played: assert on the cues a click or event logs, not on what is heard. The other audio hooks (`playCue`, `limiter`, `musicVolume`, the Story probe's `voice`) and how to make a voice file fail: `docs/reference/e2e.md`.

## What belongs here

A test here is for what only the running game shows: scenes handing over, overlays pausing and resuming what is under them, input reaching the engine, assets loading, layout after a resize. A rule of play is tested in the domain layer, where it runs in milliseconds.

When a test needs to see or click something no probe gives, add it to that scene's `probe()` and its type in `src/testHook.ts`, as plain JSON data. Do not reach into a scene's private fields from `page.evaluate`.

## The files

One file a scene or feature, named for it (`menu`, `world`, `battle`, `character`, `party`, `encampment`, `exchange`, `story`, `saves`, `debug`, `audio`, `sounds`); each covers its scene and the hand-overs out of it. Less obvious homes: creation is in `party.test.ts`, the guild hall, trading post, workshop, runes and field crafting in `encampment.test.ts`. `manual.shots.ts` is not a test; see `.claude/skills/yomi-manual/`.

Browser runs and a sleeping laptop (closed lid): see "Closed lid / sleep" in `docs/reference/e2e.md`; `npm run test:browser` keeps a Mac awake.
