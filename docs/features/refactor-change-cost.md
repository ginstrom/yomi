# Feature: refactor for cheaper common changes (six maintainability findings)

## State

- Request (user's words): "Please address these refactoring findings" (six findings, highest recurring cost first; restated with their fixes in the design).
- Slug `refactor-change-cost` · Phase: implementation. Plan ec19f73, ten steps (01 R3, 02 R5, 03 R2, 04 R4, 05–09 R1 moves, 10 docs and R6). Done: 01-05 (head after 05: e350a74). Next: step 06 engineer.
- Branch `refactor-change-cost` off main 01c4699, worktree `/Users/ryan/personal/yomi-refactor`. Simulator runs one at a time.
- Links: design `docs/designs/refactor-change-cost.md`; plan `docs/implementation-plans/refactor-change-cost/index.md`, history `log.md`; status message C0CMCLX2G8G, ts "1796360748.538609", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796360748538609
- Open questions: none.
- Tiers (engineer / reviewer): planner opus; steps 01–10 sonnet / sonnet; overall review opus. Escalations: none.
- Wall-time factor: 2x (load ~4).

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-04 | Address the six findings | user | — | The request |
| 2026-12-04 | Findings serve as the approved design; no architecture or design phase | orchestrator | designer pass | Each finding already names the fix and its verification; behaviour-preserving |
| 2026-12-04 | Own branch and worktree off main | orchestrator | commit on main | Matches one branch per piece of work and the PR flow of earlier stages |
| 2026-12-04 | Include SAVE_VERSION in R2 | orchestrator | LOG_SCHEMA_VERSION only | The finding names it; same contract in root CLAUDE.md, small extra cost |
| 2026-12-04 | R6 as a convention plus rewrites in touched code, no sweep; R1 moves stay byte-identical | orchestrator | sweep | The finding says a sweep isn't worth it |
| 2026-12-04 | Accept the plan's departures (shared battle code in `campaign/battle.ts`, ten modules, `save.test.ts` pin replaced, one price per material so partner timber and salt use `MATERIAL_PRICE`, equal to `GOOD_PRICE` today) | orchestrator | — | Each avoids a cycle or follows R2/R4; none moves play |
| 2026-12-04 | Move steps 05-09 are checked by the orchestrator (moved-code check, guard runlog, test-file diff), not a spawned reviewer; the opus overall review covers the split | orchestrator | sonnet reviewer per move | The checks are mechanical and complete for a byte-identical move |
