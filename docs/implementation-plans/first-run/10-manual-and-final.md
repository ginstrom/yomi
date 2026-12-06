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

- [ ] Manual sections rewritten; two shots retaken, one added, all inspected.
- [ ] Docs sweep done; 50-check identical; `npm test` passes.
- [ ] Commit `First run step 10: manual and final pass`; index status `done` with the hash.

## Execution record
