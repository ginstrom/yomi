# Step 03: The hall's recruit view and the fallen record (R1, R2, R4)

[Index](index.md) · [Design](../../designs/play-ui-follow-ups.md) · [Log](log.md)

**Tiers:** engineer sonnet, reviewer sonnet.

**Setup.** Work only in `/Users/ryan/personal/yomi-play-ui` (branch `play-ui-follow-ups`). If `node_modules` is missing (the first engineer), run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first; prefix every npm/npx/node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Browser tests: `e2e/globalSetup.ts` uses port 5273 with `strictPort: false`, so it moves to a free port by itself when another worktree holds 5273; never hard-code a port, run one browser run at a time, and a manual dev server uses `npm run dev -- --port 5473 --strictPort`.

## Objective

Show the pool in the Guild Hall's recruit view (up to 5 faces), add a Random recruit button, and have `BattleScene` record the dead so they are not offered again.

## Context

- Needs step 02's contracts (already in the code when you start): `RECRUIT_POOL`, `RECRUITS_SHOWN = 5`, `availablePrerolls(game)`, `recordFallen(game, dead)`, `randomRecruit(game): Preroll | null`, `GameState.fallen`.
- `src/scenes/GuildHallScene.ts`: `buildRecruit` (~268) lays faces out with `faceAt(index, of, y)` at `FACE_PITCH` 112 in a 720 frame (6 faces fit); buttons `create` and `back` use `buttonAt(0, 2)`, `buttonAt(1, 2)`; the probe lists faces and buttons (~176). `recruit(game, party, draft)` and `recruitRefusal` give the refusal text, unchanged.
- `BattleScene` handles `reward.dead` and `wipe.dead` already: call `recordFallen(game, dead)` there (the scene stays a view of the result). Nothing in the simulator calls it.
- `src/scenes/CLAUDE.md`: scenes decide nothing; layout in `layout()`; a control a test clicks goes in the scene's probe (`src/testHook.ts`); a refusal sounds through `refusalCue`, buttons through `buttonCue`; redraw on the next tick.

## Work

1. `buildRecruit`: show `availablePrerolls(game).slice(0, RECRUITS_SHOWN)`; faces as now. Buttons: "Create new", "Random recruit", "Back" with `buttonAt(0, 3)`, `(1, 3)`, `(2, 3)`. Random recruit calls `randomRecruit(game)` then `recruit`; it is disabled with the same refusal text as the faces (`recruitRefusal`), and when `randomRecruit` is null. Add it to the probe as `randomRecruit` beside `create` and `back` (type in `src/testHook.ts`).
2. `BattleScene`: call `recordFallen` where `reward.dead` and `wipe.dead` are handled.
3. Any text still saying only four pre-rolls (comments, scene copy) is brought up to date.

## Verification

- `src/scenes/GuildHallScene.test.ts` (jsdom smoke): the recruit view lists 5 faces from a fresh game and the Random recruit button; a game whose `fallen` holds a pool name does not list it; a click on Random recruit adds a reserve, or is disabled with the refusal text.
- e2e (`e2e/encampment.test.ts`, `e2e/battle.test.ts` or `e2e/world.test.ts`, read `e2e/CLAUDE.md`): lose a hero in a battle, then the recruit view does not list the name; Random recruit joins the reserves.
- `npm test`, `npm run build`, the whole `npm run test:browser`. Guard unchanged.

## Completion criteria

- [x] 5 faces, 3 buttons at the 720 frame, nothing overlapping at the minimum 840x560 game size.
- [x] Dead heroes not re-offered (e2e); Random recruit works and refuses like the faces.
- [x] Gate green; commit "Play UI follow-ups step 03: hall recruit view"; hash in the index.

## Execution record


- Added `recruitOffer(game)` (`hallColumns.ts`, Phaser-free: `availablePrerolls(game).slice(0, RECRUITS_SHOWN)`) so the slice has a domain-project test (`hallColumns.test.ts`); the jsdom scene test cannot render the hall. `GuildHallScene` uses it for the faces and the probe; a `hire(draft)` method is shared by the faces and Random recruit. Buttons Create new, Random recruit, Back at `buttonAt(0..2, 3)`; `randomRecruit` is enabled when the faces are and `randomRecruit(game)` is non-null; added to `GuildHallProbe.buttons` (`testHook.ts`).
- `BattleScene.endBattle`: `recordFallen(game, reward.dead)` after the victory reward and `recordFallen(game, wipe.dead)` after `wipeParty`, both before the save.
- e2e: `encampment.test.ts` fresh offer is now Garrick, Durgan, Maren, Sable, Kord (five, all shown); new tests for a planted `fallen: ['Garrick']` (not offered, Random recruit hires one of the rest, buttons a width apart) and for Random recruit disabled with no stock; `battle.test.ts` A9 test now names the second party for pool heroes and asserts `saved.game.fallen` equals their names after the wipe.
- Deviation: the probe's buttons carry no width (only `buttonProbe` ones do), so the overlap check is spacing between button centres (>= 124). Faces of a poor company still probe as enabled (`!roster`, unchanged); the refusal is the buttons' and the message line's.
- Docs: `docs/reference/scenes.md` (hall's Recruit, victory/wipe recording). No CLAUDE.md line was wrong. The manual's recruit paragraph and its `guild-hall-recruit` screenshot are step 06's.
- Gate: `npm test` #407 (3091 passed, guard untouched), `npm run build` #408, whole `npm run test:browser` #409 (193 passed, 3 failed: my two new tests' probe-width and face-enabled assumptions, and a `saves.test.ts` load timeout with an uncaught "Cannot set properties of null (setting 'volume')", the machine being loaded); after fixing my tests, `encampment` + `saves` #412 (42 passed). Final `npm test` #415 (3091 passed).

- Review round 1 (sonnet reviewer; gates #416, #418): clean, no findings to fix. Three non-blocking, documented deviations: (1) the added Phaser-free `recruitOffer` helper, so the slice is tested in the domain project; (2) the overlap check compares button centres (>= 124) because the hall probe's buttons carry no width; (3) faces of a company that cannot pay still probe as enabled (`!roster`, unchanged), the refusal being the buttons' and the message line's.
