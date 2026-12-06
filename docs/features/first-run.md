# First run (#29, #30, #32, #33)

## State

- Request (2026-12-06): "please continue with remaining outstanding work"; user chose "bugs now, designs in parallel" and "designer drafts, you edit" for story copy. Covers the playtest's first-run issues: #29 placeholder story and tutorial copy; #30 Scout learns nothing; #32 spell reach and AP when planning a move; #33 first Goblin Raiders fight's payoff for manual play.
- Slug `first-run` · Size: medium (one design for all four, no architecture). Phase: implementation done (steps 01-10), verification next (browser suite, the human first-fight playtest of design §7 with seeds 1-5, audio audition by ear). Design approved 2026-12-06 (copy as drafted).
- Design: `docs/designs/first-run.md`. Plan: `docs/implementation-plans/first-run/index.md` (10 steps: 01 scouting domain, 02 Wait rests (measured), 03 world Scout/Wait, 04 move reach helper, 05 battle reach, 06 tips and `battle_acted`, 07 cutscenes voiced, 08 pacing line, 09 first-run e2e, 10 manual and final). First-fight baseline (F1, 500): runlog #1379 (seed 1), #1380 (seed 2).
- Status thread: C0CMCLX2G8G, ts "1796555093.415049", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796555093415049
- Branch `first-run` off main 89ebad47, worktree `/Users/ryan/personal/yomi-worktrees/first-run`.
- Gates: user approves the design (including the drafted story copy) before planning; only the user changes a balance band or accepts an out-of-band figure (#33 may move the early figures).
- Evidence: playtest record `docs/features/browser-playtest.md` and its issues.
- Sibling: `play-fixes` (#31, #34–#37).
- Open questions: none. Answered 2026-12-06 (all recommendations): Q1 Wait rests like a camp day (measure before/after; bands to the user); Q2 #33 option A, B only if a playtest of A misses; Q3 voice new/changed narrator lines; Q4 keep scouted roster on hover (SAVE_VERSION 38).
- Tiers: designer opus; planner opus.

## Decision log

- 2026-12-06: one design for #29, #30, #32, #33; the designer drafts the copy, the user edits (user).
- 2026-12-06: design approved, copy as drafted; Q1 Wait rests like a camp day; Q2 option A only; Q3 voice; Q4 keep the scouted roster, SAVE_VERSION 38 (user).
- 2026-12-06: Wait's message omits the hp part when nothing healed (orchestrator; user may reword).
- 2026-12-06: plan b906bb6d, 10 steps; tiers as the plan index suggests (orchestrator).
- 2026-12-06: merged origin/play-fixes (PR #41, unmerged) into first-run at e82bda63 so step 05 builds on its battle pick and resize hover (orchestrator). npm test #1440 and rerun #1443: only 5 s timeouts at load ~40. If #41 changes before merge, merge it again.
