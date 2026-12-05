# Feature: world map fixes (issues #28, #25)

## State

- Request (2026-12-05): "Please work through the open github issues". This record covers #28 (selecting a party keeps the other party's "points to spend" message) and #25 (reveal fog of war after each step of travel).
- Slug `world-map-fixes` · Size: small (no architecture; #28 a one-step fix, #25 a short design then steps). Phase: PR open, https://github.com/ginstrom/yomi/pull/38 (ready; closes #28, #25; no CI workflow). Pre-PR check ready (record `.git/pr-review/world-map-fixes.md`): CRISP fixes 3d702430 (hex info named a lair before its hex was revealed) and 8b838ef1 (info panel follows each step); merge of main 4615b730 in 5b37c4a2 (manual paragraph kept both edits). Next: none until the user merges or review comments arrive.
- Branch `world-map-fixes` off main b4a6307c, worktree `/Users/ryan/personal/yomi-worktrees/world-map-fixes`. PR per group; ask before pushing.
- Sibling records: `town-party-shop` (#22–#24), `long-campaign-stage-18` (#27), each in its own worktree. Status thread shared by the batch (see below).
- Status thread (shared by the batch): C0CMCLX2G8G, ts "1796477936.079229", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796477936079229
- Implementation (engineer, 2026-12-05): #28 `followedPrompt` (`worldEvents.ts`) called from `WorldScene.selectParty`; #25 view-only: the game already finishes the whole journey (and `updateSight`) before the walk plays, so `walkSight.ts` shows `world.seen` a step at a time from a snapshot taken at the last redraw; no domain change, final explored set unchanged. Manual lines 157 and 534 updated, no screenshot changes. Review fixes: `create()` resets `walkView` (stale fog after Esc → load mid-walk; e2e in `saves.test.ts`); `followedPrompt` follows the map-open rule (empty on a won game, the threat line among monsters, else the points prompt) and owns a `standingLine`; `hexInfo` reads `seenNow()`; WorldScene removes its PAUSE/RESUME listeners on SHUTDOWN (e2e restart test); S17-A8 tooltip test covers both the empty-line and message-line branches.
- Known limitation (#25): during a walk the other parties' sight is drawn from their end positions, not where they stood; cosmetic, left.
- Open questions: none.
- Tiers: engineer sonnet / reviewer opus. Escalation: engineer sonnet → opus after 2 review rounds (round 2 weakened a test).
- Gates: review clean round 3 (#1283 npm test 3251 passed; #1286 world+saves e2e 80 passed, at 9c95916f). QA in browser pass at 28296dd6 (fog lifts per step, hover mid-walk Unexplored, message line per party, Esc→load fog correct); screenshots in `.git/pr-review/world-map-fixes/evidence/`.
- Follow-up filed: #37 (party list reads "Travelling" after loading a mid-walk save).
- Notes: node@26 PATH prefix (`/opt/homebrew/opt/node@26/bin`); run e2e after scene changes.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Worktree and PR per issue group, off main | user | one branch; commit on main | Another session may be using main |
| 2026-12-05 | #28 and #25 without a design gate | orchestrator | design first | Small, behaviour stated in the issues |
| 2026-12-06 | Pre-PR check, then push and open a PR closing #28 and #25 | user | hold | — |
| 2026-12-06 | File the "Travelling" label after a mid-walk load as an issue (#37), not fixed here | user | fix here; ignore | Probably pre-existing |
