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

- [ ] 5 faces, 3 buttons at the 720 frame, nothing overlapping at the minimum 840x560 game size.
- [ ] Dead heroes not re-offered (e2e); Random recruit works and refuses like the faces.
- [ ] Gate green; commit "Play UI follow-ups step 03: hall recruit view"; hash in the index.

## Execution record

