# Feature: long campaign, stage 18 (reaching the Source, issue #27)

## State

- Request (2026-12-05): "Please work through the open github issues". Issue #27: long campaigns reach the Source 264/500 (seed 1) and 256/500 (seed 2) after stage 17; goal about two in three (~333). Workshop at 10 fell to 0.8 (accepted in stage 17, Q3 a); runes at 10 ~0.
- Slug `long-campaign-stage-18` · Size: medium (design, no architecture, as stages 15–17). Phase: PR open, https://github.com/ginstrom/yomi/pull/39 (ready; closes #27). Met outright: Source 349 (#1325) and 360 (#1341) of 500; every band in. Overall review clean (#1365, #1367); pre-PR ready (`.git/pr-review/long-campaign-stage-18.md`); main merged in 12ae5643. Plan `docs/implementation-plans/long-campaign-stage-18/index.md` (5aaf0e8e), 6 steps in order here; history in its `log.md`.
- Branch `long-campaign-stage-18` off main b4a6307c, worktree `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`. Simulator runs only here, one at a time.
- Gates: user approves the design; only the user changes a band or accepts an out-of-band figure.
- Previous stage: `docs/features/long-campaign-stage-17.md`.
- Status thread (shared by the batch): C0CMCLX2G8G, ts "1796477936.079229", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796477936079229
- Design: `docs/designs/long-campaign/stage-18-the-first-vanguard.md` (approved, 8c885a64). Open questions: none (Q1–Q5 answered).
- Tiers (engineer / reviewer): designer, planner opus; 01, 03, 04, 06 sonnet / opus; 02, 05 opus / opus. Escalations: none.
- Stop points: the orchestrator judges the ends of 02 and 03 against the plan's keep rules; the end of 04 and every 05 trial go to the user, as do stop rules (a)-(e).
- Notes: 3x wall-time factor in briefs; node@26 PATH prefix; runlog `--timeout` bounds runs.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Take #27 on now, design first | user | defer | — |
| 2026-12-05 | Branch and worktree per stage, off main | orchestrator | — | `.claude/roles/orchestrator.md` |
| 2026-12-06 | Design written: `docs/designs/long-campaign/stage-18-the-first-vanguard.md` (V1 careful margin recommended; V2 reserve prototyped and withdrawn); Q1–Q5 to the user | designer | — | Trace #1209: 96 of 200 failures all before the Source but 6; 52 a lone company's one wipe |
| 2026-12-06 | Approve the stage 18 design | user | changes first | — |
| 2026-12-06 | Q1 (c): V1 player margin (1 below threat 9, 2 from 9), game rules only if V1 < 320 of 500 | user | (a) margin only; (b) rules | Early bands untouched; rules move rl10 and company |
| 2026-12-06 | Q2: the long campaign's player is more careful than the early bands'; recorded | user | — | Recommended |
| 2026-12-06 | Q3: ready level stays 18; 19 only under stop rule (c); Source win rate reported even below 0.87 | user | keep 18 always | Recommended |
| 2026-12-06 | Q4: two in three met at ≥320 of 500 on both seeds, outright at 333 | user | 333 only | Recommended |
| 2026-12-06 | Q5: record withdrawn reserve lever (V2, 116/200) in levers.md | user | — | Recommended |
| 2026-12-06 | Accept the plan's departures (first-wipe line first, gated off `--near-source`; failed V1a stops; seed 2 threshold rise ≥4; play script in docs step; start figures from stage 17) | orchestrator | — | Each follows the design's rules or the refactor guard |
| 2026-12-06 | Accept step 04: met outright (Source 349 and 360 of 500; every band in); step 05 skipped | user | look first | — |
| 2026-12-06 | Accept stop rule (e) on timing only (seed 2's long 500 ran 1h05m under machine load, finished normally) | user | rerun | Load, not a fault |
| 2026-12-06 | Step 06 docs, overall review, pre-PR check, then push and open a PR closing #27 | user | hold | — |
