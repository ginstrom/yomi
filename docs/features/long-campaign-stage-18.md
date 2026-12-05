# Feature: long campaign, stage 18 (reaching the Source, issue #27)

## State

- Request (2026-12-05): "Please work through the open github issues". Issue #27: long campaigns reach the Source 264/500 (seed 1) and 256/500 (seed 2) after stage 17; goal about two in three (~333). Workshop at 10 fell to 0.8 (accepted in stage 17, Q3 a); runes at 10 ~0.
- Slug `long-campaign-stage-18` · Size: medium (design, no architecture, as stages 15–17). Phase: design (awaiting the user).
- Branch `long-campaign-stage-18` off main b4a6307c, worktree `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`. Simulator runs only here, one at a time.
- Gates: user approves the design; only the user changes a band or accepts an out-of-band figure.
- Previous stage: `docs/features/long-campaign-stage-17.md`.
- Status thread (shared by the batch): C0CMCLX2G8G, ts "1796477936.079229", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1796477936079229
- Design: `docs/designs/long-campaign/stage-18-the-first-vanguard.md` (draft, awaiting approval). Open questions: Q1 player margin vs rules (blocks the plan), Q2 the two players, Q3 ready level 19, Q4 two in three on both seeds, Q5 reserve withdrawn.
- Tiers: designer opus.
- Notes: 3x wall-time factor in briefs; node@26 PATH prefix; runlog `--timeout` bounds runs.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-12-05 | Take #27 on now, design first | user | defer | — |
| 2026-12-05 | Branch and worktree per stage, off main | orchestrator | — | `.claude/roles/orchestrator.md` |
| 2026-12-06 | Design written: `docs/designs/long-campaign/stage-18-the-first-vanguard.md` (V1 careful margin recommended; V2 reserve prototyped and withdrawn); Q1–Q5 to the user | designer | — | Trace #1209: 96 of 200 failures all before the Source but 6; 52 a lone company's one wipe |
