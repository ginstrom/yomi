# Feature: play UI follow-ups (track B of the stage 12 follow-ups)

## State

- Request (user's words): "Please use the orchestrator skill to process the follow-ups". This track holds stage 12 step 09's new-design candidates 4, 5, 6 and 9 (`docs/implementation-plans/long-campaign-stage-12/log.md`, "New-design candidates"): recruits; the "+" badge; leaving a lair; the forecast's death warning.
- Slug `play-ui-follow-ups` · Phase: verification · All 6 steps done (head 4051ec6; plan `docs/implementation-plans/play-ui-follow-ups/index.md`). Overall review (opus) and QA (sonnet) running; simulated user after them (machine load).
- Branch: `play-ui-follow-ups` off main ef35971, in worktree `/Users/ryan/personal/yomi-play-ui` (track A uses the main checkout).
- Links: design `docs/designs/play-ui-follow-ups.md`; status thread (shared) C0CMCLX2G8G, ts "1795940131.846629", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795940131846629
- Open questions: none.
- Tiers (engineer / reviewer): designer sonnet; planner sonnet; 01 opus/opus; 02 sonnet/opus; 03–06 sonnet/sonnet. No escalations.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-29 | Design and build candidates 4, 5, 6, 9 | user | leave for later | — |
| 2026-11-29 | Medium path: design, plan, implement, verify; no architecture | orchestrator | architecture first | No new components or contracts expected |
| 2026-11-29 | Design approved with its defaults (Q1 pool 8, show 5; Q2 message-only, no stored build plan; Q3 a fallen name may return once the pool is exhausted) | user | stored build plans; no name returns | — |
| 2026-11-29 | Own worktree per track | orchestrator | one checkout | Engineers sharing a tree stage each other's files |
