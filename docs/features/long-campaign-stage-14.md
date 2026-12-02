# Feature: long campaign, stage 14 (gear tier and the long Source; stage 13's follow-ups)

## State

- Request (user's words): "please merge 17 and then do the next tasks". The next tasks are the follow-ups the user recorded at the end of stage 13 (`docs/implementation-plans/long-campaign-stage-13/log.md`, step 08 "Follow-ups for a later stage"; the design's implementation notes): the gear tier (`Kit at 10` main-hand mean 1.20 against at least 2.0), the workshop level (1.6 against at least 2), the long campaign's Source (0 of 100; 1 and 3 of 500), and `rl10` below its band (357 against 370 to 420). Also the small items stage 13 left: step 09's new-design candidates (rumour directions in eight; Mind runes without a workshop) and two pre-existing oddities (lower-case "oakvale" in the shrine's unbuilt line; the map header listing spent materials at 0).
- Slug `long-campaign-stage-14` · Phase: implementation, step 06 of 10; step 05 done (G2 1.50 and G3 1.57 reverted by C11, records 17db075/5bd57d7; review opus clean; note: G2 lifted threat 9 0.566 → 0.709 — a stage 15 lead); step 04 done (W2 e9e267c, f3998b3; review opus clean #688–#690; `long` unchanged, W2 unreachable at seed 1); step 03 done (G1 b2a4756, W1 dc267f5, fixes 0a83d59; review opus clean #682/#683; `long` Kit at 10 1.53, workshop 1.5, post 2.6, threat 9 0.57, Source 1/100; new 50-check reference 5fc4a8f3…db7533; early unchanged); step 02 done (5833664, fixes 9a888f2; review opus clean, #665/#666/#667, #668); step 01 done (6ac2046; review opus clean, npm test #656, 50-check identical 55585c22…598e7e) · Design committed a1d8af0 (designer opus; prototype: `Kit at 10` 1.20 → about 1.55 by simulator spending order alone, Source 0 → 1–2 of 100). Design approved by the user 2026-12-02 with every recommended default. Plan committed 77f7723 (10 steps, no gaps, no blocked steps; planner decisions 1–8 accepted as defaults). Step 01 review fixes 2103e9e (#657). Next: step 06 engineer (opus), trial T (it first records step 05's outcome line and index commits).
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
