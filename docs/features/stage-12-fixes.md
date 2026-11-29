# Feature: stage 12 fixes (track A of the stage 12 follow-ups)

## State

- Request (user's words): "Please use the orchestrator skill to process the follow-ups" (the follow-ups listed in `docs/features/long-campaign-stage-12.md`). This track holds the small fixes and the Horror HP check.
- Scope: `battleEngine.test.ts:641` flake (unseeded engine); `stopVoice` fade race; battle e2e A9 order-dependent; a closed lid hangs browser runs; armour pierce shown in no hover; the manual lacks the Steading and Cult counts; near-home Blight Horror 370 HP in battle vs the far Source's 171 (investigate first, then the user decides).
- Slug `stage-12-fixes` · Phase: planning (small path, no architecture or design) · Next: planner returns; Horror investigation returns.
- Branch: `stage-12-fixes` off main cda4ec5 (to create at implementation).
- Links: plan `docs/implementation-plans/stage-12-fixes/index.md`; history `.../log.md`; status thread (shared by tracks A–C) C0CMCLX2G8G, ts "1795940131.846629", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795940131846629
- Open questions: Horror HP outcome (after the investigation; blocks only its fix).
- Tiers: planner sonnet; Horror investigation opus. Steps: set when the plan returns.
- Carried: run npm with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; sprite tool `/Users/ryan/.local/bin/sprite`; 50-check ce0eb94e…4133b6; SAVE_VERSION 36.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-29 | Do all the follow-ups: fixes (A), UI ideas 4,5,6,9 (B), economy 1,2,3 and healing/exploring 7,8 (C) | user | fixes only | — |
| 2026-11-29 | Horror HP: investigate first, bring the cause back | user | fix if a bug; leave it | — |
| 2026-11-29 | Three tracks, three records, one status thread | orchestrator | one record | A needs no design; B is UI; C moves balance and is a stage |
| 2026-11-29 | Small path for A: planner straight from the follow-up list | orchestrator | short design | Each item is a cohesive fix with no new contract |
