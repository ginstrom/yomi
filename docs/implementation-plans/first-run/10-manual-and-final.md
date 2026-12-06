# Step 10: Manual, screenshots and final pass

[Index](index.md) · [Design](../../designs/first-run.md) §7 (Manual, Balance)

Suggested tier: engineer **sonnet**, reviewer **sonnet**. Touches scenes: no code; runs `e2e/manual.shots.ts` (`.claude/skills/yomi-manual/screenshots.md`).

## Objective

The player's manual states the new rules and shows the new screens, and the branch's final checks confirm option A moved no figure beyond Wait's measured change.

## Requirements and context

- Design §7 Manual: update chapter 1 (the tutorial's tips; the intro's objective), "Monsters" (what Scout and Wait do: Scout reveals the roster and a warning kept on the lair's hover; Wait rests as a camp day; drop "Scout currently gives the same information you had when you arrived."), and "Selecting and moving" (the legend about weapon attacks, the "From here:" line, spell reach outlined from the Skills list). Check "Skills: spells and techniques" for the same.
- Retake `docs/manual/images/world-confront.png` and `battle-move.png`; add a scouted-lair hover shot (e.g. `world-scouted.png`), placed under "Monsters".
- R14: option A changes no rule: the refactor guard green unrecorded since step 02, and the 50-campaign hash identical to step 02's (in `log.md`).
- Sibling `play-fixes`: if #34 (points prompt) or #36 (sighting articles) have merged to main, the manual text quoting them follows main, and step 06's `world_level` tip is rechecked.

## Dependencies

Steps 01–09 done.

## Scope and guidance

- Follow `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md`; look at every changed image.
- Docs sweep: grep `CLAUDE.md` files, `.claude/` and `docs/reference/` for "learns nothing", "placeholder", "faint: too few AP to attack", `SAVE_VERSION` 37, `intro.opening`, `source.sighted`; fix what is stale (`scripts/claudeMd.test.ts` caps sizes).
- Update `docs/features/first-run.md` State (phase, steps done).

## Verification

- Screenshot script per `screenshots.md`; images inspected.
- 50-campaign check (`.claude/skills/yomi-balance/guards.md`) identical to step 02's hash; record in `log.md`.
- `npm test` (`--timeout 900`); `npm run test:browser` (`--timeout 2400`) if any test-facing text changed in this step.

## Completion criteria

- [x] Manual sections rewritten; two shots retaken, one added, all inspected.
- [x] Docs sweep done; 50-check identical; `npm test` passes.
- [x] Commit `First run step 10: manual and final pass`; index status `done` with the hash.

## Execution record

- Manual: chapter 1 (intro scene's objective; the tutorial's tips by moment), Monsters (Scout, Wait, the roster on the lair's hover, new `world-scouted.png`), Selecting and moving (weapon-attack legend, "From here:" line), Skills: spells and techniques (spell row outlines). Text follows `first-run` as it stands, which includes PR #41 (#34, #36); **#41 is still unmerged to main**. Step 06's `world_level` tip rechecked: matches #34 (click the portrait marked "+").
- Screenshots: `e2e/manual.shots.ts` gained the scout step (`world-scouted`) and `battle-move` now selects Delwyn and hovers a hex four toward the nearest foe so the "From here:" line shows. `npm run manual:screenshots` (runlog #1510, 13 passed) rewrote 31 images; the 5 whose only change was under 300 bytes of noise (crafting, crafting-runes, guild-hall, guild-hall-parties, trading-post-routes-page2) were reverted. All 26 kept images and the new one were viewed: the new legend and hint text on every battle shot, the sighting line "You sight the Kobold Scouts" on world shots, the Scout/Wait footer text on world-confront and world-estimate; one layout break, found in review: the footer message was centred with no word wrap, so the Scout message ran off both edges of the canvas in `world-scouted.png`. Fixed in the review-fix commit (message wrapped to the map view's width, two lines, centred on the view; `e2e/world.test.ts` asserts the bounds), and the world and panel shots showing a footer message retaken (runlog #1518).
- Docs sweep: grep of CLAUDE.md files, `.claude/`, `docs/reference/` for "learns nothing", "placeholder", "faint: too few AP to attack", `SAVE_VERSION` 37, `intro.opening`, `source.sighted`: nothing stale (earlier steps had updated them); the remaining hits are accurate (Wait learns nothing; no placeholders in story).
- Checks: 50-campaign hash identical (runlog #1511); `npm test` 3377 passed (#1512), guard unrecorded. The browser suite was not rerun: no test or scene text changed in this step.

- Review fixes: wrap fix above (runlogs #1514 `npm test` 3377 passed, #1516 world e2e 73 passed, #1517 story e2e 11 passed, #1518 screenshots 13 passed; #1515 was the first world run, failing on the 1211.5 > 1200 right-edge assertion before the message was centred on the view); manual: spell outlines for any foe spell's row, "Wand of Sparks (5 AP)", End-turn tip "once a hero has spent their action points".
- Review fixes 2: the message wraps symmetric about the buttons centre, keeps its bottom fixed with the footer bar reaching up for extra lines; world e2e checks bounds and time-row clearance at 1280 and 840x560. Runs #1520 tsc, #1521 `npm test` 3377 passed, #1522 world e2e (stale-probe test bug), #1523, #1524 world e2e 73 passed, #1525 screenshots 13 passed.
