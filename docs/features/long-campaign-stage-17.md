# Feature: long campaign, stage 17 (the kit target and the economy)

## State

- Request (2026-12-05, condensed): 1. Kit at 10 main-hand mean 1.65 against 2.0: close it with economy levers, not battle strength, keeping stage 16's figures (Source 43/100; first vanguard 0.99/0.96/0.85 at 7/9/Source; every band). 2. Fix the world map's button row re-centring when the estimate arrives. 3. Report only after the kit moves: FH18 246, BC12 231, ten ring cells > 475, SG10 1, 1,083 days, 6.5 dead, Source ~2 in 5. 4. Cheap UX: foe hover armour class; "win 75%, a hero dies 95%"; estimate hover over the "points to spend" hint.
- Slug `long-campaign-stage-17` · Phase: merged 2026-12-05 (e4b4519), https://github.com/ginstrom/yomi/pull/26 ( pre-PR check ready at d963ffc0; no CI workflow). Design `docs/designs/long-campaign/stage-17-kit-and-economy.md` (approved; diagnosis: the simulated player never took loot). Plan `docs/implementation-plans/long-campaign-stage-17/index.md` (aa5a792); per-step history in its `log.md`. Done: 01 K1 kept (kit 1.97, Source 50; review #1108); 02 skipped (kit ≥ 1.90); 03 skipped (Q3 a); 04 M1 (#1118–#1120); 05 U1, current figures (#1131–#1135). 06 U2 done (f4605c5, e45b5a6; 12px hint fallback; clean after 3 rounds #1145–#1146). 07 U3 done (4e65d3e, f6d6309; clean after 2 rounds #1156–#1157). 08 final measures done (no stop; Source of 500 264/256). 09 play script done (8641953; D1 hover under the right party list found, fixed in 8d75cb2, 269b269, reviewed #1168–#1171). 10 docs done (a2fb1dc, 2d2ff47; #1179). Verification: overall review clean (#1180, #1182, #1183+#1192; nits 48fb16a #1193); QA pass, no defects; simulated user 3/3 goals, U2 one-sided split (user) a771a19 (#1195–#1197). Next: none; PR #26 merged. Follow-ups: issues #27 (Source ~1 in 2, goal 2 in 3; workshop at 10 0.8 accepted) and #28 (`selectParty` keeps the other party's points prompt).
- Branch `long-campaign-stage-17` off main 919e99f, worktree and local branch removed after merge (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: previous stage `docs/features/long-campaign-stage-16.md`; status message C0CMCLX2G8G, ts "1796440770.542149", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796440770542149 (marked Done)
- Open questions: none (Q1–Q5 answered).
- Tiers (engineer / reviewer): designer opus; planner opus; 01, 02, 03, 09 opus / opus; 04–08, 10 sonnet / opus. Escalations: 06 engineer sonnet → opus after round 2 (−5 line spacing illegible).
- Notes: 3x wall-time factor in briefs; node@26 PATH prefix (`/opt/homebrew/opt/node@26/bin`) for npm; lid-closed sleep pauses runs; full `npm test` may time out under outside load (rerun failing files alone); runlog `--timeout` bounds runs.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Stage 17 scope: kit target via the economy, map button-row fix, small UX if cheap; item 3 report only | user | — | The request |
| 2026-12-05 | Design phase, no architecture | orchestrator | architecture first | Tuning and rules in existing modules, as stages 15–16 |
| 2026-12-05 | Branch and worktree per stage, off main | orchestrator | — | `.claude/roles/orchestrator.md` |
| 2026-12-05 | Approve the stage 17 design | user | changes first | — |
| 2026-12-05 | Q1 (d): K1 (long campaign takes and sells loot), then E1 as a trial only if the kit at 10 stays below 1.90 | user | (a) player only; (b) everywhere; (c) economy only | The gap is the simulated player's missing income |
| 2026-12-05 | Q2: `one` at 156 with loot is a follow-up; the early measure keeps its player | user (default) | trace now | A design of its own |
| 2026-12-05 | Q3 (a): accept the workshop at 10 falling to ~0.8 and report it; K2 only on request | user | trial K2 now | — |
| 2026-12-05 | Q4 (a): the hover splits the death figure; the label stays | user | change label; leave | Label too wide at 840 px |
| 2026-12-05 | Q5: keep 2.0 at level 10 as the target | user (default) | — | — |
| 2026-12-05 | Accept the plan's departures (U2's lost share is heroLost − wonLost; Source 40–42 stops; E1 always stops for the user; manual sentences in the rule's step) | orchestrator | — | Each follows the design's rules or its keep clauses |
| 2026-12-05 | Steps run in order in the one worktree | orchestrator | scene steps in parallel worktrees | As stage 16: shared tree, measured steps |
| 2026-12-05 | U1's hover shows the foe's current armour class and resistance (`statsIn`: statuses and auras), not the base figures | orchestrator | base figures as the contract's `unit.ac` | The design's reason (§5.5): the figure compared with the chance to hit; view only, no rule changes |
| 2026-12-05 | U2: the hover's bracket also shows one-sided splits ("all in battles won" / "all in battles lost"); label unchanged | user | keep the both-sides-only rule | The simulated user still read "win >95%, a hero dies 80%" as contradictory |
| 2026-12-05 | Push the branch and open a PR after the pre-PR check | user | hold | — |
| 2026-12-05 | PR #26 opened ready, not draft | orchestrator | draft | Pre-PR verdict ready; CRISP skips drafts |
