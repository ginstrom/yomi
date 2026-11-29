# Plan: stage 12 fixes (track A)

Six small, independent fixes carried from stage 12 ("Follow-ups outside the stage" in [the stage 12 record](../../features/long-campaign-stage-12.md)). There is no design document: the requirement list below is the source. Feature record: [stage-12-fixes](../../features/stage-12-fixes.md). History and run records: [log.md](log.md). Not in scope: the nine new-design candidates. The Blight Horror HP gap was accepted as intended (user, 2026-11-29); step 06 explains it in `docs/reference/game.md`.

## Shared constraints (every task file repeats these)

- Run npm as `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ...`. Verbose commands go through `runlog`. No simulator runs in these steps; never run two heavy runs at once.
- **Nothing here may move a battle or campaign outcome.** No step touches `src/combat/`, `src/engine/` or `src/game/` code (step 01 edits only a test file). The proof is `npm test` passing with `scripts/simulate.test.ts` (refactor guard) and `src/engine/policies.test.ts` untouched, and no fixture re-recorded. The 50-campaign check (hash `ce0eb94e…4133b6`) is not re-run unless a step ends up editing a file under `src/combat/`, `src/engine/` or `src/game/` outside tests; if one does, stop and tell the orchestrator, who schedules the check (one at a time).
- Scene changes (steps 03, 05) need `npm run test:browser` for the files they touch; run browser tests under `caffeinate -i` and with a closed-lid hang counted as an environment failure to retry, not a result.
- Commit messages: `Stage-12-fixes step NN: title`, no attribution lines, files staged by path. Another agent may be writing in the tree: stage only your own files.
- Update this table's status and commit hash; record evidence in the task file's Execution record and anything cross-step in `log.md`.

## Steps

| Step | Task | Outcome | Depends on | Engineer / reviewer | Status |
|---|---|---|---|---|---|
| 01 | [engine test flake](01-engine-test-flake.md) | `battleEngine.test.ts` ~line 641 deterministic | none | sonnet / sonnet | done (146ef79) |
| 02 | [stopVoice race](02-stopvoice-race.md) | the fade race found, described, fixed, tested | none | opus / opus | done (1872678) |
| 03 | [battle e2e A9 order](03-e2e-a9-order.md) | A9 passes in the full file, in any order | none | opus / opus | done (64f3246) |
| 04 | [closed-lid hangs](04-closed-lid-hangs.md) | browser runs fail instead of hanging, or the workaround is documented | 03 (same e2e files) | sonnet / sonnet | done (2aa1593) |
| 05 | [armour pierce in hovers](05-armour-pierce-hover.md) | an attack's pierce shown wherever its other numbers are | none | sonnet / opus | done (b36013b) |
| 06 | [manual counts and stale comment](06-manual-counts.md) | Steading and Cult counts in the manual; `encounters.test.ts` comment 353 -> 370 | 05 (both edit the manual) | sonnet / sonnet | done (2c57267) |

## Execution order

01, 02, 03, 04, 05, 06, one at a time (03 and 04 share e2e files; 05 and 06 share the manual; 02 and 05 both edit `src/scenes/`). 01 and 02 could run in parallel if wanted: they share no file. Integration checkpoint after 06: `npm test`, `npm run build`, and `npm run test:browser` by file for the files touched (`battle`, `story`, `audio`, plus whichever step 05 touches).

## Requirement mapping

R1 flake -> 01. R2 stopVoice -> 02. R3 A9 -> 03. R4 lid -> 04. R5 armour pierce -> 05 (and the manual in 05 if a screenshot or rule changes). R6 manual counts -> 06. R7 (added): stale "353" comment at `src/game/encounters.test.ts:172-173` -> 06 (comment only). R8 (added): the Horror gap explained in `docs/reference/game.md` -> 06.

## Completion criteria

All steps done; `npm test` (includes the refactor guard, untouched) and `npm run build` pass; the e2e files touched pass; the 50-campaign hash needs no re-check (no outcome code touched) or, if a step forced a src/game edit, it matches `ce0eb94e…4133b6`; feature record `stage-12-fixes.md` State updated.

## Open questions

None blocking. Assumptions the engineers confirm in their step: the flake is the free attack from the move at line ~641 (step 01); the race is a `complete` event during a fade (step 02); A9 is the second test titled (A9) in `e2e/battle.test.ts`, "labels Auto with its estimate..." (step 03, per the stage 11 log).
