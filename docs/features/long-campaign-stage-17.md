# Feature: long campaign, stage 17 (the kit target and the economy)

## State

- Request (user's words, 2026-12-05, condensed): 1. Kit target (main item): `Kit at 10` main-hand tier mean 1.65 against 2.0 (1.71 before stage 16). Levers are the economy's (gold income, shop stock and prices, the workshop, drops), not battle strength. `Kit at 15` 2.5/2.3/2.3; workshop 1.2 at 10, 2.7 at the end. Find why a level-10 company is not carrying tier-2 weapons; close the gap without undoing stage 16's battle figures (Source 43/100, first vanguard 0.99/0.96/0.85 at ring 7/9/Source, every band holding). 2. The world map's button row re-centres when the auto-resolve estimate arrives (a quick Attack click can land on Auto-resolve): fix. 3. Report only, read again after the kit moves: Freebooter Host at 18 (246), Bandit Company at 12 (231) below 300; ten ring cells above 475; SG10 at 1; 1,083 days, 6.5 heroes dead; Source two in three out of reach (~2 in 5). 4. Small UX if cheap: foe hover lacks armour class; "win 75%, a hero dies 95%" reads contradictory; the estimate's hover can cover the "points to spend" hint.
- Slug `long-campaign-stage-17` · Phase: implementation. Design approved 2026-12-05; plan aa5a792 (ten steps; 02 only if K1 leaves the kit below 1.90, 03 only on the user's request); per-step history in the plan's `log.md`. Design `docs/designs/long-campaign/stage-17-kit-and-economy.md` (83fbd7f). Diagnosis: the simulated player never takes loot (`runCampaign` skips `takeLoot`; a player gets ~485 gold before 10); fast campaigns hit 10 with the post at level 1. Proposed K1 (long campaign takes/sells loot; prototype kit 1.97, Source 50), E1 conditional (tier 2 at 2x, post level 2 no stone), K2 optional, M1 fixed button row, U1–U3. Runs #1094–#1098 (`logs/s17-design/`). Plan `docs/implementation-plans/long-campaign-stage-17/index.md`. Done: 01 K1 kept (f0b7226, 4088e92, 068bd2b; kit at 10 1.97, Source 50, first vanguard 0.99/0.97/0.87, cost 9 seed 2 −0.01; review clean #1108). 02 skipped (kit ≥ 1.90). 03 skipped (Q3 a). 04 M1 done (a1e7d2a, 9287f8f, 0cbabaa; review clean #1118–#1120). 05 U1 done (d20258c, 8a30981, 5c0c74e, c054223; current figures; review clean after 2 rounds #1131–#1135). Next: step 06 (U2) engineer.
- Branch `long-campaign-stage-17` off main 919e99f, worktree `/Users/ryan/personal/yomi-stage-17` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: previous stage `docs/features/long-campaign-stage-16.md`, its design `docs/designs/long-campaign/stage-16-battle-strength.md` (Q4, Implementation notes); status message C0CMCLX2G8G, ts "1796440770.542149", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796440770542149
- Open questions: none (Q1–Q5 answered).
- Tiers (engineer / reviewer): designer opus; planner opus; 01, 02, 03, 09 opus / opus; 04–08, 10 sonnet / opus. Escalations: none.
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
