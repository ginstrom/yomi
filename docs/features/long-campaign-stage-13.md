# Feature: long campaign, stage 13 (economy, healing, exploration; track C of the stage 12 follow-ups)

## State

- Request (user's words): "Please use the orchestrator skill to process the follow-ups". This track holds stage 12 step 09's new-design candidates 1, 2, 3, 7 and 8 (`docs/implementation-plans/long-campaign-stage-12/log.md`, "New-design candidates"): a way past the stone wall in the home rings; gold sinks before the Market; rune drops matched to the party; healing without a healer; exploration aids.
- Slug `long-campaign-stage-13` · Phase: PR open (#17, https://github.com/ginstrom/yomi/pull/17, head b3568ab) · All 10 steps done and reviewed. Play-run fixes 8c70b77, 968ed86; main (PR #16) merged at e8864cb; overall review clean (53131f9; gates #630–#634); QA pass, its two minor findings fixed in f4dca01 and a0462e0. Accepted out of band: rl10 357, BC5 494, SG10 0; C6 misses (Kit at 10 1.20, workshop 1.6, long Source 0 of 100) recorded as follow-ups. 50-campaign reference 55585c22…598e7e.
- Outstanding (handoff 2026-11-30 13:45):
  1. (done) pr-reviewer (opus) was running at a0462e0, resumed after a usage-limit stop; its record goes to `/Users/ryan/personal/yomi/.git/pr-review/long-campaign-stage-13.md`. If that file is missing or says not ready, rerun pr-reviewer (brief: full CI checks, 50-campaign hash, the trading-post screens via Playwright on port 5186, CRISP prediction, known-issues list; no push).
  2. (done: PR #17) When ready: push `long-campaign-stage-13` and open its PR against main via pr-creator (sonnet). The user authorized this. Known issues: the accepted figures, the C6 misses and follow-ups, the reverted step 07 trials, and the step 09 pre-existing oddities (lower-case "oakvale" in the shrine text; materials at 0 in the map header).
  3. Record the PR here (Phase "PR open"), update the Slack status, and wait for the user to merge. After the merge, record it on main as the earlier tracks did.
  4. Main checkout `/Users/ryan/personal/yomi`: local commit 6b902cc (marks PR #16 merged in play-ui-follow-ups.md) is unpushed. A direct push to main was refused by the permission check; the user pushes it, or folds it into the next merge.
  5. Follow-ups for a later stage: gear tier progression (C6 Kit at 10), workshop level, long-campaign Source rate; rl10 below 370.
  6. The session's hourly heartbeat cron (015aba6a) is session-only and dies with it.
- Branch: `long-campaign-stage-13` off main ef35971, in worktree `/Users/ryan/personal/yomi-stage-13` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-13-economy-healing-exploration.md`; status thread (shared) C0CMCLX2G8G, ts "1795940131.846629", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795940131846629
- Open questions: none (U1–U3 answered 2026-11-29: plan defaults).
- Tiers (engineer / reviewer): designer opus; planner opus; 01 sonnet/opus; 02 sonnet/opus; 03–05 opus/opus; 06 sonnet/opus; 07 opus/opus; 08 sonnet/opus; 09 opus/opus; 10 sonnet/opus. No escalations.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-29 | Design and build candidates 1, 2, 3, 7, 8 as stage 13 | user | leave for later | — |
| 2026-11-29 | Design phase (not a ready stage design), no architecture | orchestrator | architecture first | Touches economy and day rules in existing modules; no new components expected |
| 2026-11-29 | One stage of seven steps (not 13 + 14) | user | split | Each rule measured on its own |
| 2026-11-29 | Design approved with its defaults Q2–Q8: materials bought at the post (3 gold); tier 2 from post 3; matched Mind drops and a rune exchange; rest a tenth of max HP (infirmary 3 a fifth); rumours only (10 gold); the buy-tier-2 errand kept only if measured to help; hold the bands with foe-side offsets, stop and ask if the Horror needs more than 69 HP | user | new stone sites; field rations | — |
| 2026-11-29 | O1: skip the refactor guard in steps 04–06; restore and re-record it once in step 07 | orchestrator | provisional re-record each step | The design re-records once; steps 04–06 only measure |
| 2026-11-29 | O2: new constants in `buildings.ts`; rumours in a new `rumours.ts` | orchestrator | `tradingPost.ts` | No new import edge |
| 2026-11-29 | O3: roll runes after burial in both the scene and the simulator | orchestrator | keep the mismatch | A caster who died must not count; the two paths agree |
| 2026-11-29 | U1–U3: trial C's test is the mean main-hand tier of the three roles at level 10 on `long` 100 seed 1, +0.2 with no role falling; offsets that move sg7/sg10 and ring 7/9 cells are re-measured, `FOE_HP_PER_LEVEL` stops and asks; at most three trials a pushed band | user | fighter only; ask before any; five trials | Plan defaults |
| 2026-11-29 | A measurement's stop is 5x its expected wall time (not 2x) while other worktrees run tests | orchestrator | wait for A and B to finish | Seeded runs: load moves wall time, not figures; step 01's `one` hit 2x at load 22–31 |
| 2026-11-30 | Step 07: REST_SHARE up (12, then 15; up to 3 trials) to lift the early scores below their floors, though days (263) are above 243 | user | accept rl10 339 with trial 1; Horror HP down; pause | Only lever shown to move rl10; trial 1 (hall from stock) pushed rl10 to 339 |
| 2026-11-30 | Step 07: Blight Horror HP 66→64 (one trial), and accept rl10 near 357 (below the stage 12 floor of 360) | user | accept step 06 as is; REST_SHARE 25–30; trial 1 with rl10 339 | REST_SHARE 12 lowered every score (faster healing shortens campaigns; scores follow days); no approved offset lifts rl10 |
| 2026-11-30 | Accept BC5 494 (above 420–490; unchanged since stage 12) | user | tune now; defer | Not moved by stage 13; outside its levers |
| 2026-11-30 | C6 misses (Kit at 10 mean 1.20 vs ≥2.0; workshop 1.6 vs ≥2; long Source 0 of 100) recorded, stage 13 finished as built; gear-tier and long-campaign follow-ups for a later stage | user | stop and redesign | — |
| 2026-11-30 | After pr-reviewer is ready, push the branch and open its PR against main | user | ask first | — |
