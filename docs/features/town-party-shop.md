# Feature: town party controls and shop (issues #22, #23, #24)

## State

- Request (2026-12-05): "Please work through the open github issues". This record covers #22 (party controls during a town visit), #23 (queue and sell gear from party inventories, equipped included) and #24 (buy into a chosen member's inventory and equip from the shop).
- Slug `town-party-shop` · Size: medium (one design for all three, no architecture). Phase: design written (`docs/designs/town-party-shop.md`), awaiting the user's approval.
- Branch `town-party-shop` off main b4a6307c, worktree `/Users/ryan/personal/yomi-worktrees/town-party-shop`. PR when done; ask before pushing.
- Gates: user approves the design before planning.
- Status thread (shared by the batch): C0CMCLX2G8G, ts "1796477936.079229", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796477936079229
- Open questions: none blocking; assumptions A1–A7 in the design §8 (default recipient first member, full pack refused, portrait column in encampment and post, worn gear under All, one confirmation for worn sales, no column in the workshop, no "sell the replaced item").
- Tiers: designer opus; planner/engineer/reviewer chosen at planning.
- Notes: node@26 PATH prefix; run e2e after scene changes; manual updates and screenshots (`yomi-manual`) for changed screens.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Worktree and PR per issue group, off main | user | one branch; commit on main | Another session may be using main |
| 2026-12-05 | One design for #22–#24, approved by the user before planning | user | waive gate | Linked shop and party UI |
| 2026-12-05 | Approve the design (29b8e8b0) as written, its §8 assumptions included | user | changes first | — |
| 2026-12-05 | Buy goes to the first member by default | user | baggage; last viewed | Recommended |
| 2026-12-05 | A full pack refuses the purchase | user | fall back to baggage | Recommended |
