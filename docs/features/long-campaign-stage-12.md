# Feature: long campaign, stage 12 (the retune)

## State

- Request (user's words):
  > please do stage 12 (the retune):
  > - the early figures (288 and 289 of 500), below their bands
  > - the gear lag
  > - the long run's Source at 0–1 of 100
  > - three fights too easy to win, above the top of 300–475: the Young Dragon lair at threat 15 (491), the Elder Wyrm lair at 18 (482), the Blight Cult at 18 (500)
- Slug `long-campaign-stage-12` · Phase planning · Next action: planner (opus) writes the plan from the stage design.
- Path: stage design `docs/designs/long-campaign/stage-12-long-campaign-retune.md` marked ready for planning once stage 11 is done; skip architecture and design (role notes).
- Branch `long-campaign-stage-12` off main 3ee8acd, with stage 11's last two record commits cherry-picked.
- Links: plan `docs/implementation-plans/long-campaign-stage-12/index.md`; history `.../log.md`; status thread C0CMCLX2G8G, ts "1795853842.697339", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795853842697339
- Open questions: none yet.
- Tiers: planner opus.
- Carried from stage 11: run npm with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; sprite tool `/Users/ryan/.local/bin/sprite`; 50-check 1e85d023… (schema 27); SAVE_VERSION 36. Stage 11 also left: market income, spend order, the recorded band misses (bands.md "Now" and stage 11's `log.md`). Follow-ups outside the stage: `stopVoice` fade race; battle e2e A9 order-dependent; a closed lid hangs browser runs.
- Checkpoints to the user: any band or in-play threat (7, 9, 12, 15, 18 in 300–475) still out after three trials; the guard or 50-check moving.

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-28 | Start stage 12 with the four listed retune targets | user | — | Stage 11 merged |
| 2026-11-28 | Skip architecture and design; the stage design is the approved design | orchestrator | new design | Marked ready for planning; precedent stages 2–11 |
| 2026-11-28 | Own branch `long-campaign-stage-12` off main | orchestrator | — | One branch per stage (role notes) |
