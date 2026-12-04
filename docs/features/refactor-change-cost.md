# Feature: refactor for cheaper common changes (six maintainability findings)

## State

- Request (user's words): "Please address these refactoring findings" (six findings, highest recurring cost first; restated with their fixes in the design).
- Slug `refactor-change-cost` · Phase: planning. Next: planner writes `docs/implementation-plans/refactor-change-cost/`.
- Branch `refactor-change-cost` off main 01c4699, worktree `/Users/ryan/personal/yomi-refactor`. Simulator runs one at a time.
- Links: design `docs/designs/refactor-change-cost.md`; plan `docs/implementation-plans/refactor-change-cost/index.md`, history `log.md`; status message C0CMCLX2G8G, ts "1796360748.538609", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796360748538609
- Open questions: none.
- Tiers: planner opus. Steps: set after planning.
- Wall-time factor: 2x (load ~4).

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-04 | Address the six findings | user | — | The request |
| 2026-12-04 | Findings serve as the approved design; no architecture or design phase | orchestrator | designer pass | Each finding already names the fix and its verification; behaviour-preserving |
| 2026-12-04 | Own branch and worktree off main | orchestrator | commit on main | Matches one branch per piece of work and the PR flow of earlier stages |
| 2026-12-04 | Include SAVE_VERSION in R2 | orchestrator | LOG_SCHEMA_VERSION only | The finding names it; same contract in root CLAUDE.md, small extra cost |
| 2026-12-04 | R6 as a convention plus rewrites in touched code, no sweep; R1 moves stay byte-identical | orchestrator | sweep | The finding says a sweep isn't worth it |
