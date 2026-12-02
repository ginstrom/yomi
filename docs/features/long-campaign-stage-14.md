# Feature: long campaign, stage 14 (gear tier and the long Source; stage 13's follow-ups)

## State

- Request (user's words): "please merge 17 and then do the next tasks". The next tasks are the follow-ups the user recorded at the end of stage 13 (`docs/implementation-plans/long-campaign-stage-13/log.md`, step 08 "Follow-ups for a later stage"; the design's implementation notes): the gear tier (`Kit at 10` main-hand mean 1.20 against at least 2.0), the workshop level (1.6 against at least 2), the long campaign's Source (0 of 100; 1 and 3 of 500), and `rl10` below its band (357 against 370 to 420). Also the small items stage 13 left: step 09's new-design candidates (rumour directions in eight; Mind runes without a workshop) and two pre-existing oddities (lower-case "oakvale" in the shrine's unbuilt line; the map header listing spent materials at 0).
- Slug `long-campaign-stage-14` · Phase: design (moves balance; bands are the user's) · Next: designer returns; settle its questions; design approval.
- Branch `long-campaign-stage-14` off main d844e0c, worktree `/Users/ryan/personal/yomi-stage-14` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-14-*.md` (to be written); status message C0CMCLX2G8G, ts "1796198948.555839", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796198948555839
- Open questions: none yet.
- Tiers: designer opus.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-02 | Merge PR #17 | user | — | "please merge 17" |
| 2026-12-02 | Stage 14 takes stage 13's follow-ups, small items included | orchestrator | a separate small-fixes track | The small items are few; one branch keeps the merge and the measurements simple |
| 2026-12-02 | Design phase, no architecture | orchestrator | architecture first | Tuning and rules in existing modules (gear, encampment, simulator); no new components expected |
