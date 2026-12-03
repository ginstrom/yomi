# Feature: long campaign, stage 15 (stage 14's follow-ups: gear and workshop gap, the long Source's hero side, G2's threat 9 lead)

## State

- Request (user's words): "Next up is stage 15, from the follow-ups recorded in the stage 14 design: closing the gap to the gear and workshop targets; the hero side of reaching the long campaign's Source; G2's lead: raising the hall past the party limit lifted the threat 9 win rate to 0.71." Source: `docs/designs/long-campaign/stage-14-gear-tier-and-workshop.md` (Implementation notes, "Follow-ups for a stage 15 design"; Q6).
- Slug `long-campaign-stage-15` · Phase: design. Next: designer (opus) returns the design and its questions; take them to the user (design approval gate).
- Starting figures (stage 14 final, `long` 100 seed 1 unless marked): `Kit at 10` main-hand mean 1.53 (target ≥ 2.0); workshop 1.5 at end and at level 10 (target ≥ 2); threat 9 win rate 0.57 (G2 trial 0.71); Source 1 of 100, 6 and 2 of 500 (seeds 1, 2); `rl10` 358 (band 370–420, floor 357 accepted). Reference hash `5fc4a8f3…db7533`.
- Branch `long-campaign-stage-15` off main e5d935d, worktree `/Users/ryan/personal/yomi-stage-15` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-15-*.md` (to be written); status message C0CMCLX2G8G, ts "1796270113.260299", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796270113260299
- Open questions: none yet.
- Tiers: designer opus.
- Watch: `long-campaign-stage-15-design-designer-1`, launchd `gui/501/local.orchestrator.d94843ca95b1469f07fdcf03`, deadline 2026-12-03 16:55 JST.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-03 | Stage 15 takes stage 14's three follow-ups | user | — | The request |
| 2026-12-03 | Design phase, no architecture | orchestrator | architecture first | Tuning, simulator policy and recruit rules in existing modules; no new components expected |
