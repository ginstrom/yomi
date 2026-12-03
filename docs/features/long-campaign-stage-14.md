# Feature: long campaign, stage 14 (gear tier and the long Source; stage 13's follow-ups)

## State

- Request (user's words): "please merge 17 and then do the next tasks". The next tasks are the follow-ups the user recorded at the end of stage 13 (`docs/implementation-plans/long-campaign-stage-13/log.md`, step 08 "Follow-ups for a later stage"; the design's implementation notes): the gear tier (`Kit at 10` main-hand mean 1.20 against at least 2.0), the workshop level (1.6 against at least 2), the long campaign's Source (0 of 100; 1 and 3 of 500), and `rl10` below its band (357 against 370 to 420). Also the small items stage 13 left: step 09's new-design candidates (rumour directions in eight; Mind runes without a workshop) and two pre-existing oddities (lower-case "oakvale" in the shrine's unbuilt line; the map header listing spent materials at 0).
- Slug `long-campaign-stage-14` · Phase: implementation; steps 01 to 08 done (07 skipped; G1, W1, W2 kept; G2, G3 and T reverted, T by the user); step 08 final measures: `Kit at 10` 1.53 and workshop 1.5 (both targets missed), threat 9 0.57, Source 1 of 100 and 6 and 2 of 500, `rl10` 358, hash `5fc4a8f3…db7533`; per-step commits and review runs are in the plan's `log.md`. Design `a1d8af0`, plan `77f7723`. Step 08 review clean (#702); step 09 done (22986a8, review clean, fixes 105ffe2; no defects). step 10 done (499f26e, review clean, nits fixed). verification done: overall review opus clean (#707, build #708, browser #710–#712), QA sonnet no defects; fixes applied. pr-reviewer ready (CRISP: 3 nits fixed b3edc95, 1 dismissed); PR #18 opened 2026-12-03 at the user's request (https://github.com/ginstrom/yomi/pull/18). Merged: PR #18 merged by the orchestrator at the user's request 2026-12-03 as e98bb33 (head fb0e282), `npm test` passing at the head (no CI). Done. Follow-ups (stage 15): the gear and workshop gap, the long Source's hero side, G2's threat 9 lead.
- Wall-time factor: the orchestrator raised C10's stop factor from 2x to 5x for steps 03 onward (loaded machine, load 8–60 from other work), in each engineer's brief.
- Branch `long-campaign-stage-14` off main d844e0c, worktree `/Users/ryan/personal/yomi-stage-14` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-14-gear-tier-and-workshop.md`; designer's trace and prototype copied to `logs/s14-design/{trace,proto}/` in the worktree (ignored by git); plan `docs/implementation-plans/long-campaign-stage-14/index.md`, history `.../log.md`; status message C0CMCLX2G8G, ts "1796198948.555839", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796198948555839
- Open questions: none. Answered (design §8 defaults, all accepted): Q2 keep trial T (tier 2 from post 2, a rule change) only if it lifts the kit mean 0.2 with the early bands holding (blocks keeping T); Q7 judge the workshop at level 10 too; Q1 Mind runes get a line only; Q3 no forge-material buying; Q4 `rl10` reported with 357 as floor; Q5 eight direction words; Q6 the Source report-only, hero side to a stage 15.
- Tiers (engineer / reviewer): designer opus; planner opus; 01, 02, 04, 08, 10 sonnet / opus; 03, 05, 06, 07, 09 opus / opus. Escalations: none.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-02 | Merge PR #17 | user | — | "please merge 17" |
| 2026-12-02 | Stage 14 takes stage 13's follow-ups, small items included | orchestrator | a separate small-fixes track | The small items are few; one branch keeps the merge and the measurements simple |
| 2026-12-02 | Design phase, no architecture | orchestrator | architecture first | Tuning and rules in existing modules (gear, encampment, simulator); no new components expected |
| 2026-12-02 | Approve the stage 14 design; Q1–Q7 at their recommended defaults | user | changes first | — |
| 2026-12-02 | Trial T (tier 2 from post 2) kept only if `Kit at 10` mean rises 0.2+ with the early bands holding | user | don't run T; always keep T | — |
| 2026-12-02 | The long Source report-only; hero side to a stage 15 design | user | widen stage 14 | — |
| 2026-12-02 | Keep G1 with `long`'s post ending below 3 (2.8; about 2.6 expected with W1); the post-at-least-3 floor of C8 and the stop rules becomes report only | user | measure W1 first; revert and re-plan | G1 lifts `Kit at 10` 1.20 → 1.53 and threat 9 0.33 → 0.57 with the early bands unchanged |
| 2026-12-03 | Leave trial T reverted (tier 2 stays at post level 3) | user | keep T and accept `rl10` 356 | The +0.20 is on the rounding edge; workshop at 10, threat 9 and days worsened under T |
| 2026-12-03 | Push and open the PR | user | — | "please push and open" |
| 2026-12-03 | Merge PR #18 (tests passing) | user | — | "If tests pass, please merge" |
| 2026-12-03 | Skip step 07 (hold the bands): no band was pushed by a kept change | orchestrator | — | Early figures equal stage 13's under every kept change |
