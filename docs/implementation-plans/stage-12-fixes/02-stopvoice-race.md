# Step 02: the `stopVoice` fade race

Index: [index.md](index.md). Source: requirement R2, carried from stage 11 ("`stopVoice` fade race (`src/scenes/soundPlayer.ts`)").

## Objective
Find the race in `stopVoice`'s fade, describe it in this step's execution record, fix it, and cover it with a test that fails on the old code.

## Context
`src/scenes/soundPlayer.ts`: `playVoice(scene, key)` adds a sound, keeps `voice = { sound, scene }`, and on the sound's `complete` event does `if (voice === line) voice = null; clip.destroy()`. `stopVoice(fadeMs, on?)` sets `voice = null`, and for `fadeMs > 0` tweens the sound's `volume` to 0 on the scene, destroying it in `finish` (tween `onComplete`, or the scene's `shutdown`). Callers: `StoryScene.stopLine` (fade on `scene`, which may be a different scene than the one that played it). Tests: `src/scenes/soundPlayer.test.ts` ("fades a line out before stopping it", "destroys a fading line when its scene shuts down mid-fade", "fades a line on the scene it is given").

Suspected race, to confirm or correct by reading and by test: once `stopVoice` clears `voice`, the fading sound is referenced only by the tween and `finish`. If the clip's `complete` fires during the fade (or `playVoice` starts the next line while the old one fades), the `complete` handler destroys the clip while the tween still writes `volume` on it and `finish` later destroys it again (double destroy, or a tween on a destroyed sound that throws in Phaser's WebAudio setter). Also check: a fade started on scene B for a line played on scene A, with A shutting down mid-fade (the sound is destroyed by A's own shutdown hook while B's tween runs), and a second `stopVoice` call during a fade. Describe what you actually found. Fix with the smallest change (for example guard the `complete` handler and `finish` with a single destroyed flag shared by both, stop the tween on destroy, and make `finish` idempotent and safe on an already-destroyed sound).

## Scope
`src/scenes/soundPlayer.ts` and `src/scenes/soundPlayer.test.ts` (scene smoke tests, jsdom project), plus `StoryScene.ts` only if the race is in its use. Read `src/scenes/CLAUDE.md` and `.claude/skills/yomi-sound/` before editing. No audio assets change. No domain code.

## Verification
- A new test in `soundPlayer.test.ts` reproduces the race (the fake sound/tween in that file lets you fire `complete` mid-fade, and start a second line mid-fade) and fails before the fix, passes after; show the failing run.
- `npx vitest run src/scenes/soundPlayer.test.ts`, then `npm test`. Run `npm run test:browser -- -t` is not needed unless `StoryScene` changed; if it did, run `e2e/story.test.ts` and `e2e/audio.test.ts` under `caffeinate -i`.
- Guard: scenes only, no `src/combat|engine|game` file edited, so the refactor guard (`scripts/simulate.test.ts`, untouched) and the 50-campaign hash cannot move.

## Completion criteria
- [ ] The race is described in the record (what interleaving, what went wrong)
- [ ] Fix plus a test that fails on the old code; `npm test` passes; index updated

## Execution record
