# Step 11: The play script

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §7 ("Play script") · [Log](log.md) · Shape: [stage 15 step 08](../long-campaign-stage-15/08-play.md)

**Difficulty: opus / opus.** The engineer drives the dev build in headless Chromium and plays a stretch of the game as a careful player would. That takes judgement about what a player would do, and honest notes that separate what was observed from what was inferred. The reviewer checks the notes against the evidence (screenshots, probe dumps), and that no defect was fixed here.

**Expected time:** 2 to 3 h. There is no simulation.

## Objective

Walk design §7's five play-script sections in the dev build and note what was seen in `log.md`. Defects are reported, not fixed.

## Requirements and context

- **Design §7, the play script** (the dev build, `?seed=42`, the debug console opened with `~`), adjusted to what was kept (`log.md`'s "Trials"):
  1. **The damage line** (if step 02 kept B1). Start a new game, run `level 8 all auto`, and read Aldric's damage in the character panel (C). Run `level 9 all auto`, read it again (1 more), and hover the damage: it names "+1 from level". At `level 13 all auto` it names "+3 from level". If step 07 changed the line's constants, use the kept values.
  2. **Who is at risk** (step 09). With a level 8 party, `goto` a threat 7 nest (an Ogre Camp or a Salamander Pool). Read the world map's Auto-resolve label and its hover **verbatim**: the death chance, the named heroes and the heroes lost on average. Auto-resolve, and note who fell against who was named.
  3. **The outliers**, each only if kept: `fight worg_riders 9` and `fight wolf_pack 9` show four foes; `fight bandit_camp 7` shows three.
  4. **The Source** (if step 08 kept B3). Run `level 18 all auto`, give tier 4 gear through the console (`give`), then `fight source_guardians 20`. Note the Horror's armour class on hover (70) and the estimate's hover.
  5. **A stretch of play**, as stage 15's section 3, to ring 7, without debug commands that change the game. Before each threat 7 battle, note the estimate's hover (who is named, the heroes lost on average) and who then fell. If ring 7 is not reached in a reasonable session, stop at a stated day and note where the company stood.
- **What the code does now** (the contracts, as kept):
  - **B1:** `levelDamage(level) = max(0, floor((level − 7) / 2))` (0 to 8, +1 at 9, +6 at 20), added to every character's weapon damage bonus, bandits too.
  - **B1-P:** the Character tab's `Damage:` line shows a tooltip with `+<n> from level` and the rule.
  - **B2:** the counts kept, per `log.md`.
  - **B3:** the far Horror's armour class 70, if kept.
  - **F1:** the estimate's hover adds, after the death figure, `: <up to three names with their figures>; <average> heroes lost on average`. The label is unchanged.
- **Debug commands** (`src/scenes/debugCommands.ts`): `level <n> [member|all] [auto] [@party]`, `xp`, `give`, `stock`, `facility`, `goto`, `fight <encounter> <threat>`, `party`, `units`.

## Dependencies and prerequisites

- Steps 08 and 09 done, and step 03 done or `skipped`. This step may run beside step 10 if the orchestrator accepts the noise in 10's wall times; it runs a browser, not a simulation.
- Read `e2e/CLAUDE.md`, `docs/reference/e2e.md` (driving the dev build, the probes `window.__yomi`, the debug console) and `src/scenes/CLAUDE.md` ("Probes").
- Stage 15 step 08's execution record shows how its agent drove the build with Playwright. Its scripts are in `/Users/ryan/personal/yomi-stage-15/logs/s15-08/`; copy and retarget them, never run them in that worktree.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-11-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- No code, test, doc or manual change: only `log.md`, this file and the index.
- Commit as `Stage 16 step 11: the play script`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.

## Scope and implementation guidance

- Start the dev server (`npm run dev`, on a port of your own), and stop it at the end.
- Drive it with Playwright in headless Chromium, as `e2e/` does. Use the probes to find controls (the Inventory probe's `damageLine` and `tooltip`, the World probe's `forecastTipText`, the Battle probe's `hint`), and screenshots for evidence.
- Keep scripts and screenshots outside the repository, in the scratchpad or under git-ignored `logs/s16-11/`.
- Use `?seed=42` throughout, and say so.
- Mark each note **observed** (seen on screen or in a probe) or **inferred**.
- Report each defect with steps to reproduce, the expected and actual result, and a screenshot path. **Do not fix it.**
- A section whose change was not kept checks only that the old behaviour stands, and says so.

**Exclusions:** no code, test, doc or manual change. No simulation.

## Verification

- Each of the five sections has notes in `log.md` "Step 11". Section 2's label and hover are verbatim, and section 5's figures are listed.
- The dev server and Chromium are stopped, and no stray processes are left running.

## Completion criteria

- [ ] All five sections walked, with notes marked observed or inferred, in `log.md` "Step 11".
- [ ] Defects listed (or "none") for the orchestrator. Section 5's figures are listed for step 12's implementation notes.
- [ ] Commit `Stage 16 step 11: the play script` (`log.md`, this file and the index only). The index's row 11 shows `done` with the commit.

## Execution record

2026-12-05, engineer (model unset).

**What was done.** Design §7's five sections were walked on the dev build at `152761c`, with `?seed=42` throughout. The build was driven by Playwright in headless Chromium from scripts written for this step on `e2e/driver.ts`'s pattern (stage 15's scripts were gone with its worktree): Vite on 5186, CDP on 9186. Every section began from a new game. Notes are in `log.md` "Step 11: the play script". Evidence and scripts (git-ignored) are in `logs/s16-11/`.

**Outcome.**
- Section 1: `Damage: 1d8+7` at 8, `1d8+8` at 9 (hover `+1 from level` and the rule), `1d8+10` at 13 (`+3 from level`).
- Section 2: four real threat-7 nests at level 8, with labels and hovers verbatim. At the Wildland Bandits the two heroes named first fell and the third lived.
- Section 3: 4, 4 and 3 foes.
- Section 4: the Horror's armour class is 70 in the state, and 44% to hit from Brenna's 114. The hover shows no armour class.
- Section 5 (for step 12):
  - ring 7 was first fought on day 438 (rings 1 to 5 on days 5, 26, 203, 366, 379; ring 9 on day 601);
  - two threat-7 wins at over 95%, which named no one and lost no one;
  - the first hero lost was Garrick on day 639 (threat 9), named first in the hover at 45%;
  - the section stopped on day 762, out exploring near home (threat 1), with four heroes at 10 and a recruit at 3.
- **Defects:** none in stage 16's changes.

**Deviations.**
- Section 2 took all four threat-7 nests of the map (no Salamander Pool stood at 7), each from a new game.
- Section 3 added a control at threat 8 or 6 for each encounter.
- Section 5 was played by a scripted player with stated rules, not hand-steered. Its gear buying was crude (duplicate buys on days 151 and 326, fixed after day 389), which is disclosed in the notes.

**Checks.**
- The server and Chromium were stopped. Ports 5186 and 9186 were free afterwards, and no process of this step was left.
- No simulation was run, and no code changed.

**Review:** clean, round 1 (opus); #1061.
