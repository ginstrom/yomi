# Feature: town party controls and shop (issues #22, #23, #24)

## State

- Request (2026-12-05): "Please work through the open github issues". This record covers #22 (party controls during a town visit), #23 (queue and sell gear from party inventories, equipped included) and #24 (buy into a chosen member's inventory and equip from the shop).
- Slug `town-party-shop` · Size: medium (one design for all three, no architecture). Phase: PR #40 open (https://github.com/ginstrom/yomi/pull/40), not merged. Design `docs/designs/town-party-shop.md` (approved). Plan `docs/implementation-plans/town-party-shop/index.md` (182cfc5d), 6 steps run in order in this worktree; history in its `log.md`.
- Branch `town-party-shop` off main b4a6307c, worktree `/Users/ryan/personal/yomi-worktrees/town-party-shop`. origin/main 4615b730 merged in at 3df45c23. Pre-PR review ready at 430f8861 (npm test #1377, e2e encampment+exchange #1378; at the merge: npm test #1374, build #1375, e2e encampment+exchange+character+party #1376); CRISP prediction fixes in 430f8861, four findings dismissed in the PR's known issues.
- Gates: user approves the design before planning.
- Status thread (shared by the batch): C0CMCLX2G8G, ts "1796477936.079229", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796477936079229
- Open questions: none blocking; assumptions A1–A7 in the design §8 (default recipient first member, then the last portrait opened in the shop (user, 2026-12-06), full pack refused, portrait column in encampment and post, worn gear under All, one confirmation for worn sales, no column in the workshop, no "sell the replaced item").
- Tiers (engineer / reviewer): 01, 02, 06 sonnet / sonnet; 03, 04, 05 opus / opus; overall review opus. Escalations: none.
- Notes: node@26 PATH prefix; run e2e after scene changes; manual updates and screenshots (`yomi-manual`) for changed screens.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Worktree and PR per issue group, off main | user | one branch; commit on main | Another session may be using main |
| 2026-12-05 | One design for #22–#24, approved by the user before planning | user | waive gate | Linked shop and party UI |
| 2026-12-05 | Approve the design (29b8e8b0) as written, its §8 assumptions included | user | changes first | — |
| 2026-12-05 | Buy goes to the first member by default | user | baggage; last viewed | Recommended |
| 2026-12-05 | A full pack refuses the purchase | user | fall back to baggage | Recommended |
| 2026-12-05 | Accept the plan's departures (queue holds item places; small helpers; price line kept; probe fields; docs per step; 50-campaign check in step 01) | orchestrator | — | Each serves the design or a project rule |
| 2026-12-06 | Buy recipient follows the last portrait opened in the shop | user | keep first member | simulated player compared against the wrong hero |
