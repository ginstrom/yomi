# Feature: long campaign, stage 13 (economy, healing, exploration; track C of the stage 12 follow-ups)

## State

- Request (user's words): "Please use the orchestrator skill to process the follow-ups". This track holds stage 12 step 09's new-design candidates 1, 2, 3, 7 and 8 (`docs/implementation-plans/long-campaign-stage-12/log.md`, "New-design candidates"): a way past the stone wall in the home rings; gold sinks before the Market; rune drops matched to the party; healing without a healer; exploration aids.
- Slug `long-campaign-stage-13` · Phase: implementation (moves balance; bands are the user's) · Steps 01–04 done (step 04 head bb7396f: (a), (b), B kept, C reverted; kept hash 63b7967b…df26d3; review clean after 1 doc fix; long's 2 out-of-days campaigns are slow play, not a loop). Reported to the user: `long` Source 2→1 of 100, days 710→918; early bands in. Next: step 05 (runes), engineer opus. Log labels must differ by more than case (macOS: s13-04B overwrote s13-04b).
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
