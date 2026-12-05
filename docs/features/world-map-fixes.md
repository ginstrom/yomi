# Feature: world map fixes (issues #28, #25)

## State

- Request (2026-12-05): "Please work through the open github issues". This record covers #28 (selecting a party keeps the other party's "points to spend" message) and #25 (reveal fog of war after each step of travel).
- Slug `world-map-fixes` · Size: small (no architecture; #28 a one-step fix, #25 a short design then steps). Phase: implementation.
- Branch `world-map-fixes` off main b4a6307c, worktree `/Users/ryan/personal/yomi-worktrees/world-map-fixes`. PR per group; ask before pushing.
- Sibling records: `town-party-shop` (#22–#24), `long-campaign-stage-18` (#27), each in its own worktree. Status thread shared by the batch (see below).
- Status thread (shared by the batch): C0CMCLX2G8G, ts "1796477936.079229", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796477936079229
- Implementation (engineer, 2026-12-05): #28 `followedPrompt` (`worldEvents.ts`) called from `WorldScene.selectParty`; #25 view-only: the game already finishes the whole journey (and `updateSight`) before the walk plays, so `walkSight.ts` shows `world.seen` a step at a time from a snapshot taken at the last redraw; no domain change, final explored set unchanged. Manual lines 157 and 534 updated, no screenshot changes. Unverified: the reveal animation by eye (e2e checks the probe's visible set changes mid-walk).
- Known limitation (#25): during a walk the other parties' sight is drawn from their end positions, not where they stood; cosmetic, left.
- Open questions: none.
- Tiers: engineer sonnet / reviewer opus.
- Notes: node@26 PATH prefix (`/opt/homebrew/opt/node@26/bin`); run e2e after scene changes.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Worktree and PR per issue group, off main | user | one branch; commit on main | Another session may be using main |
| 2026-12-05 | #28 and #25 without a design gate | orchestrator | design first | Small, behaviour stated in the issues |
