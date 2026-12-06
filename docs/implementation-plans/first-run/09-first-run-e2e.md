# Step 09: First-run journey in the browser

[Index](index.md) · [Design](../../designs/first-run.md) §7 (R1–R4 e2e)

Suggested tier: engineer **sonnet** (a journey over existing driver helpers), reviewer **opus**. Touches scenes: test only; e2e: `e2e/story.test.ts`, then the **whole** browser suite.

## Objective

One in-browser run, "first run", walks a fresh game from Begin through the first battle's round 1 to the encampment with the tutorial on, asserting each cutscene and tip appears at its moment.

## Requirements and context

- Design §7: one e2e run with `?seed=1`, the ready-made party and the tutorial on. It reaches the intro, travel, the stop on sighting, the lair, Scout, battle round 1 (the End-turn tip before the first End Turn), and the encampment.
- Tips and their moments (from step 06): `world_travel`, `world_party` (map opens); `world_stopped` (a sighting stops a travel order); `world_monsters` (confronting); `battle_start`, `battle_spells` (round 1); `battle_end_turn` (round 1, after a hero is spent, before End Turn); `encampment`.
- Intro: five beats, `intro.1`–`intro.4` voiced, then the leader (step 07).
- Scout (steps 01, 03): the message names the Kobold and armour class 20; `WorldProbe.scouted` true.
- Driver (`e2e/driver.ts`, `e2e/CLAUDE.md`): `newGame`, `travelTo` (clicks again after a sighting stops the party), `enterBattle`, `skipStory`, `begin` (tutorial unticked unless told otherwise), `enterWorld` skips the intro; Story probe gives `kind`, `id`, beat. Wait on state, never on time; never hard-code pixels.

## Dependencies

Steps 03, 05, 06, 07 done.

## Scope and guidance

- Add the test to `e2e/story.test.ts` (it covers cutscenes and the tutorial). Open with `?seed=1`, begin with the tutorial ticked; do not use `enterWorld` (it skips the intro).
- Read the tips through the Story probe, closing each; to reach the stop on sighting, walk toward the Goblin Raiders and, if seed 1's route sights nothing, onward toward the Kobold Scouts, using the world probe for hexes. Record which route triggered it.
- If a driver helper is added, document it in `e2e/CLAUDE.md` / `docs/reference/e2e.md`.
- Then run the whole browser suite once: other tests that assumed placeholder text, the old voice line ids or the old footer line must already have been fixed by their steps; fix any stragglers here and say which.

## Verification

- `npm run test:browser -- e2e/story.test.ts -t "first run"` (runlog `--timeout 900`), then `npm run test:browser` (`--timeout 2400`); `npm test` (`--timeout 900`).

## Completion criteria

- [ ] "first run" passes; the whole browser suite and `npm test` pass.
- [ ] Commit `First run step 09: first-run journey in the browser`; index status `done` with the hash.

## Execution record
