# Feature: long campaign, stage 15 (stage 14's follow-ups: gear and workshop gap, the long Source's hero side, G2's threat 9 lead)

## State

- Request (user's words): "Next up is stage 15, from the follow-ups recorded in the stage 14 design: closing the gap to the gear and workshop targets; the hero side of reaching the long campaign's Source; G2's lead: raising the hall past the party limit lifted the threat 9 win rate to 0.71." Source: `docs/designs/long-campaign/stage-14-gear-tier-and-workshop.md` (Implementation notes, "Follow-ups for a stage 15 design"; Q6).
- Slug `long-campaign-stage-15` · Phase: implementation. Design f317f9c approved 2026-12-03 (Q1–Q5 defaults); plan a40bbe1, nine steps. Step 01 done (3f2a3ad, 5a28485, aa4ce4f; review clean, runlog #732). Steps 01, 02 (via 05) done: C2 kept with the threat 7 gate (858559a, a05eb0f, d7eeb79; review clean in 2 rounds, runlog #741). K2: Source 1→6, first vanguard at 9 0.90, company 227, rl10 357 (on the floor, no margin). Step 03 done: C3 kept by the user (first vanguard at 9 0.86); c66b862, fecca2f, cdfee67; review clean (round 1, 2 non-blocking fixed; runlog #749–754). Browser 7/204 failures are flaky (all pass alone, #751). Outside load: a `yes` process (PID 9234) at ~90% CPU makes full `npm test` time out; told the user; engineers run touched files only. No `timeout` binary: use perl alarm. Step 04: C4 reverted on K4 (Source 10→11, needs +3; hallErrand already raises the hall), records ed5425c, e4ac316; patch logs/s15-04/c4.patch; review in progress. Step 05 used for C2 only. Step 06: T measured (15fefbd): kit 1.71, first vanguard at 9 0.90, workshop at 10 1.1 (K5 needs 1.3), one 228, company 227, rl10 359. The user kept T (2026-12-04); kept in 5e8d94c, 749e938 (guard unchanged: its campaigns end at post level 1; new 50-campaign reference 122e7d56…a0e1). Next: step 06 review, then 07. Note: the Mac's lid-closed sleep pauses runs and their time limits (#756: 63 min on the clock).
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
