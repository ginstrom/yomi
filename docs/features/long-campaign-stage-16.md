# Feature: long campaign, stage 16 (battle strength; where the kit target goes)

## State

- Request (user's words, 2026-12-04): "Please do the next task, starting with design: 1. Stage 16, battle strength (main item) … wipes: the first vanguard is wiped out often in rings 7 and 9 (0.96 and 0.90 a battle); forecasts: at threat 7 they show the chance of winning but not the cost; the Source: only 10 of 100 long campaigns reach it, against the vision of two in three. The levers named are the damage line (campaign §6.4), grades 4 and 5, higher-tier spells and tuning the Source itself. 2. The kit target (1.71 against 2.0) … needs its own design. 3. The workshop at level 10 is 1.1 (accepted). 4. rl10 is 359 (floor 357 accepted). … That design would also need to say whether the kit target goes into stage 16 or gets a design of its own." Source: stage 15 design's Implementation notes, "Follow-ups".
- Slug `long-campaign-stage-16` · Phase: implementation. Design approved 2026-12-04; plan aa39f81, twelve steps (07 only if the orchestrator directs it); per-step commits and figures in the plan's `log.md`. Size: medium (no architecture, as stage 15). Design 703b759 (designer opus; runs #886–#894, prototypes in `logs/s16-design/`). Done, reviews clean: 01 (24f6031; npm test #901; hash unchanged #898; cost line at 7: 0.17/0.28, at 9: 0.20/0.37). 02 (d0fead3; K1 met: Source 19/100, first vanguard 7/9 0.97/0.91, cost 0.14/0.15, `one` 234, `company` 234, `rl10` 373; npm test #915; new 50-campaign reference `459aaf71…a913`, 21/50). 03 (20f8f0e; browser #925, npm test #926). 04 stopped on WR9 497 > 475 (0d5718f); the user kept it. Next: step 04 engineer re-applies `logs/s16-04/wr9.patch` and closes the step; then review.
- Starting figures (stage 15 final, `long` 100 seed 1): Source 10/100 (0 out of days); first vanguard at 9 0.90 (355); `Kit at 10` 1.71 (target ≥ 2.0); workshop 2.1 end / 1.1 at 10 (accepted); `one` 228, `company` 227, `rl10` 359 (floor 357 accepted). 50-campaign reference `122e7d56…a0e1`. Items 3 and 4 are accepted figures: constraints, not work.
- Branch `long-campaign-stage-16` off main deb0064, worktree `/Users/ryan/personal/yomi-stage-16` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-16-battle-strength.md`; plan `docs/implementation-plans/long-campaign-stage-16/index.md`, history `.../log.md`; previous stage `docs/features/long-campaign-stage-15.md`; status message C0CMCLX2G8G, ts "1796370006.045629", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796370006045629
- Open questions: none (Q1–Q5 answered; Q6 report only).
- Tiers (engineer / reviewer): designer opus; planner opus; 01, 03, 08, 09, 10, 12 sonnet / opus; 02, 04–07, 11 opus / opus. Escalations: none.
- Wall-time factor: 3x the plan's expected times (machine load), stated in each engineer's brief.
- Notes: lid-closed sleep pauses runs and their limits; full `npm test` may time out under outside load (rerun failing files alone); runlog `--timeout` bounds runs.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-04 | Stage 16 takes stage 15's follow-ups; the design decides whether the kit target is in scope | user | — | The request |
| 2026-12-04 | Design phase, no architecture | orchestrator | architecture first | Tuning and rules in existing modules, as stage 15 |
| 2026-12-04 | Branch and worktree per stage, off main | orchestrator | — | `.claude/roles/orchestrator.md` |
| 2026-12-04 | Approve the stage 16 design; Q1 damage line as a rule of play (from level 9, step 2, bandits too) | user | approve without the line; changes first | — |
| 2026-12-04 | Q2, Q3: both foe trials (ring 7/9 counts, then the far Horror AC 80→70 last); a cell above 475 comes back to the user | user | counts only; Horror only; neither | — |
| 2026-12-04 | Q5: the forecast's hover names heroes at risk and heroes lost on average | user | no change | — |
| 2026-12-04 | Q4: the kit target goes to a design of its own | user | in stage 16 | B1/B2 move the kit; measuring both would confound keep rules |
| 2026-12-04 | Q6 (headline unreachable this stage) at the design's default: the vision stays the measure, reported | orchestrator | — | Blocks nothing; report only |
| 2026-12-04 | Accept the plan's departures (panel damage hover built new; sweep ring cells in final measures; a failed K1 clause stops for the user; 0.01–0.03 noise band stops for the orchestrator; "under 0.1" wording; fixture re-records in 02 and 08) | orchestrator | — | Each fills a design gap or serves a keep rule; none changes an approved decision |
| 2026-12-04 | Steps run in order (03, 09 not run beside a measuring step) | orchestrator | run 03/09 in parallel | Shared worktree; wall-time noise in measured steps |
| 2026-12-04 | Accept step 02's policy-snapshot re-record of every line at threat 9+ (decision 10 amended) | orchestrator | stop for the user | Forced by the test levelling the party to each threat; lines below 9 verified unchanged (#916) |
| 2026-12-04 | Keep 4 Worg Riders at threat 9 with WR9 at 497 (above 475) | user | leave reverted | Every other K2 clause met: Source 19→26, first vanguard at 9 0.91→0.95, cost 0.15→0.13, rl10 381 |
| 2026-12-04 | Steps 05, 06: a ring cell above 475 is accepted without stopping when every other K2 clause is met, and reported | user | stop each time | — |
