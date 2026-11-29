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
- [x] The race is described in the record (what interleaving, what went wrong)
- [x] Fix plus a test that fails on the old code; `npm test` passes; index updated

## Execution record

**The race found.** Confirmed by reading Phaser 4.2.1 (`WebAudioSound`, `HTML5AudioSound`, `BaseTween`) and by test. `stopVoice(fadeMs > 0)` clears `voice` and starts a volume tween on the sound, but the `complete` listener that `playVoice` put on the clip stayed armed and did not know about the fade. When the line runs out on its own during the fade (a player cutting a beat in its last ~80 ms, `CUT_FADE_MS`), `complete` destroys the clip while the tween still targets it. Phaser's `destroy` is idempotent (`pendingRemove`), so `finish`'s later second destroy is harmless; the real fault is the tween's next update: a destroyed `WebAudioSound` has `currentConfig` and `volumeNode` null, so the `volume` setter throws a `TypeError` inside the scene's tween update (an `HTML5AudioSound` throws the same way on `currentConfig`). The fade's `shutdown` hook also stayed on the fading scene until the tween ended. This happens whichever scene the fade runs on (the `on` scene for `StoryScene.stopLine(CUT_FADE_MS, resumeScene)`), and whether or not a next line has started under the fading one.

Correcting the plan's other suspicions: a second `stopVoice` during a fade is a no-op (`voice` is already null); `playVoice` mid-fade only plays the new line over the fading one (its `stopVoice(0)` finds nothing); a scene shutting down does not destroy sounds (Phaser's sound manager is the game's, not the scene's), so a line played on scene A and faded on B is not destroyed by A's shutdown.

**Fix** (`src/scenes/soundPlayer.ts`): a line carries `end` (destroy by default); `complete` calls `line.end()`. A fade replaces `end` with its `finish`, which runs once and stops the tween (a no-op when called from the tween's own `onComplete`, as the tween is already pending removal), takes the `shutdown` hook off and destroys the sound. So whichever comes first, fade end, scene shutdown or the line running out, ends the other two. `StoryScene` unchanged.

**Tests** (`soundPlayer.test.ts`, "a line that runs out mid-fade"): the line running out mid-fade stops the tween, drops the hook and destroys once; a next line started under the fade keeps playing; a fade on another scene is ended on that scene. All three failed on the old code (runlog #356: `ramps[0].stopped` false), pass after (#357).

**Runs.** #355 baseline `vitest soundPlayer.test.ts` 24 passed; #356 red, 3 failed; #357 green, 27 passed; #358 `npm test` (tsc + vitest) 3079 passed; #359 `npm run build` exit 0. No browser run (StoryScene not changed). No simulator run. Only `src/scenes/soundPlayer.ts` and its test edited: no `src/combat|engine|game` file, `scripts/simulate.test.ts` untouched, so no outcome can move.

**Review round 1** (opus reviewer, gates #360–#363): clean. One non-blocking finding: the Completion criteria boxes here and in step 01 were unticked though met; ticked both. No code change.
