# Feature: long campaign, stage 12 (the retune)

## State

- Request (user's words):
  > please do stage 12 (the retune):
  > - the early figures (288 and 289 of 500), below their bands
  > - the gear lag
  > - the long run's Source at 0–1 of 100
  > - three fights too easy to win, above the top of 300–475: the Young Dragon lair at threat 15 (491), the Elder Wyrm lair at 18 (482), the Blight Cult at 18 (500)
- Slug `long-campaign-stage-12` · Phase merged: PR #14 merged 2026-11-29 as 646fb79 (pr-reviewer ready at 5a83d0a; record .git/pr-review/long-campaign-stage-12.md; two CRISP comment fixes, one dismissed). Overall review (opus) clean at 746be0a: npm test #344, build #345, test:browser #346 (load timeouts pass alone #347/#348), assets pass, 50-check ce0eb94e…4133b6. QA (sonnet) no defects; evidence .git/pr-review/long-campaign-stage-12/evidence/. Every step clean (gates per step in `log.md`).
- Branch `long-campaign-stage-12` off main 3ee8acd. Stage design was ready for planning; no architecture or design phase.
- Links: plan `docs/implementation-plans/long-campaign-stage-12/index.md`; history `.../log.md`; status thread C0CMCLX2G8G, ts "1795853842.697339", https://recursiveai.slack.com/archives/C0CMCLX2G8G/p1795853842697339
- Open questions: none (Q1–Q9 answered 2026-11-28: plan defaults).
- Tiers (engineer / reviewer), the planner's: 01 sonnet / sonnet; 02–07 opus / opus; 08 sonnet / opus; 09 opus / sonnet→ raise reviewer to opus (reviewers at least match); 10 sonnet / opus. Planner opus. No escalations.
- Carried from stage 11: run npm with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; sprite tool `/Users/ryan/.local/bin/sprite`; 50-check 1e85d023… (schema 27; stage 12 step 06 re-recorded it to ce0eb94e…4133b6, 23 of 50); SAVE_VERSION 36. Follow-ups outside the stage: near-home Blight Horror 370 HP in battle vs the far Source's 171 (QA; by stage 11's design?); armour pierce shown in no hover; manual lacks Steading/Cult counts; 9 new-design candidates (step 09 notes); `battleEngine.test.ts:641` flake (unseeded engine, step 05 review); `stopVoice` fade race; battle e2e A9 order-dependent; a closed lid hangs browser runs.
- Risk carried: `company` on its floor (220).

## Decision log

| Date | Decision | By | Alternatives | Reason |
|---|---|---|---|---|
| 2026-11-28 | Start stage 12 with the four listed retune targets | user | — | Stage 11 merged |
| 2026-11-28 | Skip architecture and design; the stage design is the approved design | orchestrator | new design | Marked ready for planning; precedent stages 2–11 |
| 2026-11-28 | Own branch `long-campaign-stage-12` off main | orchestrator | — | One branch per stage (role notes) |
| 2026-11-28 | Plan Q1: early figures are above their bands; lower them into band (harder early campaign) | user | raise the bands; leave accepted | Request said "below"; bands.md shows above |
| 2026-11-28 | Plan Q2: tuning trials at 100 long campaigns; the headline once at 500 on seeds 1 and 2; a run past 60 min comes back | user | all at 100; all at 500 | Speed with a precise final figure |
| 2026-11-28 | Plan Q3: re-record the guard and 50-check once, in step 06; levers Horror HP, SPAWN_DIVISOR, early counts; stop for the user if one, company and rl10 can't all be in band in three trials | user | let rl10 fall | rl10 at 371 against 370 |
| 2026-11-28 | Plan Q6: the play script is an agent driving the game with Playwright, to at least ring 12 | user | user plays; both | Stage 11 precedent |
| 2026-11-28 | Plan Q4, Q5, Q7, Q8, Q9: planner defaults stand | orchestrator | — | Asked the user the four that change scope; these follow the plan's contracts |
| 2026-11-28 | Step 09 reviewer opus, not sonnet | orchestrator | sonnet | A reviewer at least matches its engineer |
| 2026-11-28 | Step 03: oc9, sn7k, sp7k, sn9k, sp9k (500) fold into step 06, starting from step 03's trial-2 fixes | user | accept at 500 | Their fixes move rl10, which only step 06 may move |
| 2026-11-28 | Step 03: hg12 (in play, 495, carried from stage 11) gets up to three trials in step 03; still out → user | user | leave for step 07; accept | Same rule as the other in-play cells |
| 2026-11-28 | hg12 trials wait for step 03's review to finish | orchestrator | run alongside | One working tree; simulator runs must not overlap |
| 2026-11-29 | Step 06 takes both gear levers (Old Quarry yield 2→6, buy the higher tier first) and offsets with its foe-side levers; if tier 2 at level 10 is still out of reach, explain the gap in the docs | user | quarry only; neither | Step 05: no gated lever reaches mark 10 |
| 2026-11-29 | Step 06: accept rl10 360 with trial 3 (Horror maxHp 66, SPAWN_DIVISOR 250; one 220, company 220, days 295) | user | soften the early-fight fixes; a new rl10 lever | The five early-fight fixes alone pull rl10 371→339; the listed levers can't lift it |
| 2026-11-29 | Step 06: accept SG10 0 (band "above 2") | user | keep it above 2 | The harder near-home Horror |
| 2026-11-29 | Step 07: allow a simulator-policy change so replacement parties don't take nests far above their level; up to three trials, early game unmoved; if 2 in 3 still out of reach, explain the gap in the docs and go to step 08 | user | explain and move on now; allow ring 7–9 tuning; the remaining levers | Trials 1–3: ring 9 is the wall; level-4–5 replacement parties sent to threat 9 |
| 2026-11-29 | Walking target read as the parties reference §7.2's "walking days home" (153.6 vs 167.4, met); total walking (651.4 vs 582.8) kept as a note | user | total, missed and explained; investigate | The company's purpose is to save the vanguard trips home |
| 2026-11-29 | Verification: overall review and QA only; no separate simulated user | orchestrator | add a simulated user | Step 09 was a hands-on play through the real game; the stage adds no new screens |
| 2026-11-29 | Push and open the PR, ready (not draft) | user | draft | Review verdict ready |
| 2026-11-29 | Merge PR #14 (merge commit) and delete the branch | user | — | Ready: clean, mergeable, no reviews pending (repo has no CI or CRISP) |
