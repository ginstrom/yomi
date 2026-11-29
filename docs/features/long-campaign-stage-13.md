# Feature: long campaign, stage 13 (economy, healing, exploration; track C of the stage 12 follow-ups)

## State

- Request (user's words): "Please use the orchestrator skill to process the follow-ups". This track holds stage 12 step 09's new-design candidates 1, 2, 3, 7 and 8 (`docs/implementation-plans/long-campaign-stage-12/log.md`, "New-design candidates"): a way past the stone wall in the home rings; gold sinks before the Market; rune drops matched to the party; healing without a healer; exploration aids.
- Slug `long-campaign-stage-13` · Phase: planning (moves balance; bands are the user's) · Next: planner returns.
- Branch: `long-campaign-stage-13` off main ef35971, in worktree `/Users/ryan/personal/yomi-stage-13` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-13-economy-healing-exploration.md`; status thread (shared) C0CMCLX2G8G, ts "1795940131.846629", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795940131846629
- Open questions: none.
- Tiers: designer opus; planner opus.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-29 | Design and build candidates 1, 2, 3, 7, 8 as stage 13 | user | leave for later | — |
| 2026-11-29 | Design phase (not a ready stage design), no architecture | orchestrator | architecture first | Touches economy and day rules in existing modules; no new components expected |
| 2026-11-29 | One stage of seven steps (not 13 + 14) | user | split | Each rule measured on its own |
| 2026-11-29 | Design approved with its defaults Q2–Q8: materials bought at the post (3 gold); tier 2 from post 3; matched Mind drops and a rune exchange; rest a tenth of max HP (infirmary 3 a fifth); rumours only (10 gold); the buy-tier-2 errand kept only if measured to help; hold the bands with foe-side offsets, stop and ask if the Horror needs more than 69 HP | user | new stone sites; field rations | — |
