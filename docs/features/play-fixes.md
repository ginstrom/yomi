# Play fixes (#31, #34, #35, #36, #37)

## State

- Request (2026-12-06): "please continue with remaining outstanding work"; user chose "bugs now, designs in parallel". This record covers the five small bugs: #31 (click on a sprite's visible head moves instead of attacking), #34 (level-up prompt vs the select-then-open portrait), #35 (stale combat hover after a resize), #36 ("a Kobold Scouts", "1 rounds"), #37 (party list reads "Travelling" after loading a mid-walk save).
- Slug `play-fixes` · Size: small (no design; each bug a test-first fix, one commit per issue). Phase: PR open.
- Status thread: C0CMCLX2G8G, ts "1796555093.415049", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796555093415049
- Branch `play-fixes` off main 89ebad47 (after PRs #38–#40 merged), worktree `/Users/ryan/personal/yomi-worktrees/play-fixes`.
- Sibling: `first-run` (#29, #30, #32, #33; design gate), worktree `/Users/ryan/personal/yomi-worktrees/first-run`.
- Gates: review clean; e2e after scene changes; manual updated where a rule or screen it states changes. Ask before pushing / opening a PR.
- Open questions: none. #34: engineer picks direct route (prompt click opens Skills) unless it breaks the select-then-open rule elsewhere; report the choice.
- Tiers (engineer / reviewer): opus / opus (hit-testing and resize are judgement work). Escalations: none.
- Commits: #36 155e09b6 (sighting uses theName: "You sight the Kobold Scouts"; battleOverHeader "1 round"); #37 be5fd7c4 (create() resets walkingOrder; the save already held the resting order); #34 bd3de934 (a "+" portrait opens Skills at the first click; others keep select-then-open); #35 c27f3623 (on resize the battle re-takes the hover from the pointer); #31 6dc86f55 (pickAt: front-most figure drawn under the pointer, else the floor hex).
- Review: clean round 1 (#1404, #1406, #1408). Its non-blocking note fixed in 68489679 (a "+" portrait clicked mid-walk moves the gold mark, no panel): red #1410, world e2e #1411 (72 passed).
- Pre-PR (2026-12-06, head 58969347): ready. npm test #1414 (3322 passed), build #1415, e2e battle/character/saves/world #1416 (133/135; 2 load timeouts passed alone #1417, #1418). No CRISP critical; 2 observations dismissed in the PR; no maintainability findings. PR: https://github.com/ginstrom/yomi/pull/41 (open, not merged).
- Notes: node@26 PATH prefix (`/opt/homebrew/opt/node@26/bin`); run e2e after scene changes.

## Decision log

- 2026-12-06 #34: a click on a world-map portrait marked "+" opens Skills at once (selected or not), rather than rewording the prompt: the prompt already says "click", and the encampment's portraits open on one click; portraits without "+" keep select-then-open, and battle is unchanged.
