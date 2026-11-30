# Feature: stage 12 fixes (track A of the stage 12 follow-ups)

## State

- Request (user's words): "Please use the orchestrator skill to process the follow-ups" (the follow-ups listed in `docs/features/long-campaign-stage-12.md`). This track holds the small fixes and the Horror HP check.
- Scope: `battleEngine.test.ts:641` flake (unseeded engine); `stopVoice` fade race; battle e2e A9 order-dependent; a closed lid hangs browser runs; armour pierce shown in no hover; the manual lacks the Steading and Cult counts; near-home Blight Horror 370 HP vs the far Source's 171: accepted as intended; step 06 fixes the stale "353" test comment and explains the gap in `docs/reference/game.md`.
- Slug `stage-12-fixes` · Phase: merged — PR #15 merged 2026-11-29 as 516705c (branch deleted); head was 8a1b3ee; pr-reviewer ready (record .git/pr-review/stage-12-fixes.md: CRISP predicted 0 critical, 2 fixed 2febd17/12e0be4, 3 dismissed; checks #512/#514/#516/#517/#525/#526/#529). Done. Overall review (opus) clean at d4d7794: npm test #473, build #474, browser #475 (5 load timeouts; slow, not hung: #496 passes with 170 s), watchdog #489, assets pass; 3 doc findings fixed in eeb6bff (docs only; its npm test runs #497/#504 hit load timeouts that pass alone #509/#511). QA (sonnet) pass, no defects; evidence .git/pr-review/stage-12-fixes/evidence/.
- Branch: `stage-12-fixes` off main.
- Links: plan `docs/implementation-plans/stage-12-fixes/index.md`; history `.../log.md`; status thread (shared by tracks A–C) C0CMCLX2G8G, ts "1795940131.846629", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795940131846629
- Open questions: none.
- Tiers (engineer / reviewer): planner sonnet; Horror investigation opus; 01 sonnet/sonnet, 02 opus/opus, 03 opus/opus (planner said sonnet reviewer; raised to match), 04 sonnet/opus (reviewer raised: the step rewrites the browser test entry point, with signal handling), 05 sonnet/opus, 06 sonnet/sonnet. No escalations.
- Carried: run npm with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; sprite tool `/Users/ryan/.local/bin/sprite`; 50-check ce0eb94e…4133b6; SAVE_VERSION 36.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-29 | Do all the follow-ups: fixes (A), UI ideas 4,5,6,9 (B), economy 1,2,3 and healing/exploring 7,8 (C) | user | fixes only | — |
| 2026-11-29 | Horror HP: investigate first, bring the cause back | user | fix if a bug; leave it | — |
| 2026-11-29 | Three tracks, three records, one status thread | orchestrator | one record | A needs no design; B is UI; C moves balance and is a stage |
| 2026-11-29 | Small path for A: planner straight from the follow-up list | orchestrator | short design | Each item is a cohesive fix with no new contract |
| 2026-11-29 | Horror HP gap (370 near home vs 171 far) accepted as intended; fix the stale comment and explain it in game.md | user | rebalance in stage 13 | Stage 11 Q3 split; changing it moves the accepted early bands |
| 2026-11-29 | Step 03 reviewer opus | orchestrator | sonnet | A reviewer at least matches its engineer |
| 2026-11-29 | Step 05 also shows a foe's blow pierce ("Blows pierce N") where no strike dice show it, and the panel appears for such foes | orchestrator | raise as a follow-up | The follow-up's intent is that a player can see how much a monster pierces; the reviewer found nine kinds that pierce invisibly |
| 2026-11-29 | Run pr-reviewer, then push and open the PR | user | hold until B and C | Merging gives B and C the flake and voice-race fixes |
| 2026-11-29 | Merge PR #15 (merge commit) and delete the branch | user | merge myself; wait | Ready; B and C need its fixes |
