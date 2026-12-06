# Play fixes (#31, #34, #35, #36, #37)

## State

- Request (2026-12-06): "please continue with remaining outstanding work"; user chose "bugs now, designs in parallel". This record covers the five small bugs: #31 (click on a sprite's visible head moves instead of attacking), #34 (level-up prompt vs the select-then-open portrait), #35 (stale combat hover after a resize), #36 ("a Kobold Scouts", "1 rounds"), #37 (party list reads "Travelling" after loading a mid-walk save).
- Slug `play-fixes` · Size: small (no design; each bug a test-first fix, one commit per issue). Phase: implementation.
- Status thread: C0CMCLX2G8G, ts "1796555093.415049", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796555093415049
- Branch `play-fixes` off main 89ebad47 (after PRs #38–#40 merged), worktree `/Users/ryan/personal/yomi-worktrees/play-fixes`.
- Sibling: `first-run` (#29, #30, #32, #33; design gate), worktree `/Users/ryan/personal/yomi-worktrees/first-run`.
- Gates: review clean; e2e after scene changes; manual updated where a rule or screen it states changes. Ask before pushing / opening a PR.
- Open questions: none. #34: engineer picks direct route (prompt click opens Skills) unless it breaks the select-then-open rule elsewhere; report the choice.
- Tiers (engineer / reviewer): opus / opus (hit-testing and resize are judgement work). Escalations: none.
- Notes: node@26 PATH prefix (`/opt/homebrew/opt/node@26/bin`); run e2e after scene changes.

## Decision log

