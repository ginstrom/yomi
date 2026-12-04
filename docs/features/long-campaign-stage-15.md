# Feature: long campaign, stage 15 (stage 14's follow-ups: gear and workshop gap, the long Source's hero side, G2's threat 9 lead)

## State

- Request (user's words): "Next up is stage 15, from the follow-ups recorded in the stage 14 design: closing the gap to the gear and workshop targets; the hero side of reaching the long campaign's Source; G2's lead: raising the hall past the party limit lifted the threat 9 win rate to 0.71." Source: `docs/designs/long-campaign/stage-14-gear-tier-and-workshop.md` (Implementation notes, "Follow-ups for a stage 15 design"; Q6).
- Slug `long-campaign-stage-15` · Phase: implementation. Design f317f9c approved 2026-12-03; plan a40bbe1, nine steps; per-step commits and figures in the plan's `log.md`. Done, reviews clean: 01; 02 via 05 (C2, threat 7 gate); 03 (C3 kept by the user, first vanguard at 9 0.86); 04 (C4 reverted on K4); 06 (T kept by the user, workshop at 10 1.1; last commit 88b2020; 50-campaign reference now 122e7d56…a0e1). Figures now: Source 10/100, kit 1.71, first vanguard at 9 0.90, one 228, company 227, rl10 359. Browser full-suite failures are flaky (pass alone). 07, 08, 09 done (head df61a7f); D1 fixed (2f41ff0, ead138c: FRAME_H 524 keeps 2x at 1080p), reviewed. Verified: overall review clean (5 non-blocking; N1, N2, N4 fixed), QA pass (post level 3 Next line fixed; 1032–1079 px heights at 1x accepted as D1's cost), simulated player reached all goals; fixes 07275af (npm test #827 3205 pass). Browser full-suite failures flaky (pass alone, #822). Pre-existing follow-ups: see the design's Implementation notes and the QA and simulated-player reports in .git/orchestrator/reports/. Phase: PR open, https://github.com/ginstrom/yomi/pull/19 (ready; head 8b89eef; pr-reviewer verdict ready, record .git/pr-review/long-campaign-stage-15.md). Next: the user's review and merge; no CI workflow. Notes: lid-closed sleep pauses runs and their limits; full `npm test` may time out under outside load (rerun failing files alone); runlog `--timeout` bounds runs.
- Starting figures (stage 14 final, `long` 100 seed 1 unless marked): `Kit at 10` main-hand mean 1.53 (target ≥ 2.0); workshop 1.5 at end and at level 10 (target ≥ 2); threat 9 win rate 0.57 (G2 trial 0.71); Source 1 of 100, 6 and 2 of 500 (seeds 1, 2); `rl10` 358 (band 370–420, floor 357 accepted). Reference hash `5fc4a8f3…db7533`.
- Branch `long-campaign-stage-15` off main e5d935d, worktree `/Users/ryan/personal/yomi-stage-15` (one branch per stage). Simulator runs only in this worktree, one at a time.
- Links: design `docs/designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md`; plan `docs/implementation-plans/long-campaign-stage-15/index.md`, history `.../log.md`; designer's traced simulator and runs in `logs/s15-design/` (ignored by git); status message C0CMCLX2G8G, ts "1796270113.260299", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796270113260299
- Open questions: none. C5 (trial T) comes back to the user with its figures before it is kept.
- Tiers (engineer / reviewer): designer opus; planner opus; 01, 07, 09 sonnet / opus; 02–06, 08 opus / opus. Escalations: none.
- Wall-time factor: 3x the plan's expected times (machine load ~5), stated in each engineer's brief.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-03 | Stage 15 takes stage 14's three follow-ups | user | — | The request |
| 2026-12-03 | Design phase, no architecture | orchestrator | architecture first | Tuning, simulator policy and recruit rules in existing modules; no new components expected |
| 2026-12-03 | Approve the stage 15 design; Q4 (recruit loop report-only) and Q5 (stage 16 on battle strength) at defaults | user | changes first | — |
| 2026-12-03 | Q1: seasoned recruits (two levels below the best hero, from hall 4), a rule change | user | recruits at the hall's level | — |
| 2026-12-03 | Q2: re-run trial T last; the user decides on its figures; revert if `rl10` < 357 | user | leave T reverted | — |
| 2026-12-03 | Q3: gear and workshop stay targets, reachable only through T; otherwise reported missed | user | report-only; read kit at threat 9 | — |
| 2026-12-03 | Accept the plan's departures (extra kit line, `recruitLevel` hall arg, `guardErrand` parties, 0.03 tolerance, manual edits with the keeping commit, pushed band stops the step) | orchestrator | — | Each serves a keep rule or a CLAUDE.md rule; none changes an approved decision |
| 2026-12-03 | Run step 05's approved offset for C2 (gate on the next target at threat 7+) rather than ask the user to accept `rl10` 355 | orchestrator | ask the user to accept 355 | The offset is in the approved design §6; accepting a figure below the floor is the user's call only if the offset fails |
| 2026-12-03 | Keep C3 with the first vanguard at 9 at 0.86 (0.04 fall, 0.01 past the allowance) | user | offsets; revert | Within noise on 265 battles; matches the prototype |
| 2026-12-04 | Keep trial T with the workshop at level 10 at 1.1 (K5 needs 1.3) | user | leave T reverted | Only route to the gear target; kit +0.21, threat 9 up, end workshop 2.1, every band holds |
