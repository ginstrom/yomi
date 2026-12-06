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

- [x] "first run" passes; the whole browser suite and `npm test` pass.
- [x] Commit `First run step 09: first-run journey in the browser`; index status `done` with the hash.

## Execution record

Commit `f2429c6d`: one test in `e2e/story.test.ts`, "first run", `?seed=1`, tutorial ticked, no driver helper added. It walks: the five-beat intro (leader Aldric speaks the last), tips `world_travel`, `world_party`; the march toward the Goblin Raiders, where seed 1's route sights something on the way (`world_stopped`, asserted, then skipped) and ends on `world_monsters`; Scout (message names Kobold and "armour class 20", `scouted` false then true); Attack; `battle_start` (and `battle_spells` if shown); a hero spent in round 1 raises `battle_end_turn` before End Turn (round still 1); the battle fought to victory (later-round tips skipped); `world_victory` on the map; Next day home; `encampment` tip over the encampment. Route that triggered the sighting: the Goblin Raiders route (no detour toward the Kobold Scouts needed).

Verification: `npm test` runlog 1483, 3377 passed. First-run alone 1480 (failed: waited for World where the `world_victory` tip was up), 1482 pass. Whole browser suite on `f2429c6d`, runlog 1484: 229 passed, 10 failed, all "Test timed out in 60000ms" (machine load average 15 to 25): battle taunts, character x3, debug fight, exchange, saves delete slot, sounds tab, world far-east drag, and the new first run. Rerun of those files together (1485, still loaded): 7 failures, six of them 60 s timeouts again plus world "ignores Home while the party walks" (an assertion, a load race on a walk). Each file then alone: story 1486 (11 pass, first run included), saves 1487, debug 1488, exchange 1489, character 1490, world 1491 (73 pass, the Home test included), battle 1492, sounds 1493: all pass. No straggler needed fixing (nothing assumed the old placeholder text, voice ids or footer line). None of the failures touches the branch's changes.

Note for later: the journey takes about 26 s alone and about 60 s under heavy load, near the 60 s test limit.

Review round 1: all five findings fixed in `First run step 09: review fixes` (per-test timeout 120 s; `fightBattle({ skipTips: true })`; `battle_spells` asserted; board size read from the log's `battle_start`, waits on state; checkboxes ticked). To be plain: the whole-suite pass rests on each failing file passing alone; the one full run on the head had 10 load timeouts and no non-timeout failure, and a grouped rerun still had 7 (six timeouts and one load race in world.test.ts).

Correction: round 1's board-size fix landed in the older end-turn test, not in "first run"; review round 2 (`First run step 09: review fixes 2`) reads cols/rows from `battle_start` in "first run" too, breaks the outer click loop once hero_1's AP drops, and has `fightBattle({ skipTips })` re-check for a tip after `awaitTurn`.
