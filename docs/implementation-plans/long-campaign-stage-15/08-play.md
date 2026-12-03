# Step 08: The play script

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §7 ("Play script") · [Log](log.md) · Shape: [stage 14 step 09](../long-campaign-stage-14/09-play.md)

**Difficulty: opus / opus.** The engineer drives the dev build in headless Chromium and plays a stretch of the game as a careful player would. That takes judgement about what a player would do, and honest notes that separate what was observed from what was inferred. The reviewer checks the notes against the evidence (screenshots, probe dumps) and that no defect was fixed here.

## Objective

Walk design §7's three play-script sections in the dev build and note what was seen in `log.md`. Defects are reported, not fixed.

## Requirements and context

- **Design §7, the play script** (the dev build, `?seed=42`, the debug console opened with `~`):
  1. **Seasoned recruits** (if step 03 kept C3). On a new game, run `facility guild_hall 3` and see "recruits join at level 3" in the hall's line. Raise a hero to 12 (`level 12 <member>`), run `facility guild_hall 4`, and see "recruits join at level 10". Recruit one (`stock gold 100` first if the stock is short) and see it join at 10 with its points to spend. Also check the Next line at hall 3 names the rule. If step 05 changed `SEASONED_GAP` or `SEASONED_HALL`, use the kept values.
  2. **The refill** is the simulator's policy, not a game rule. Note it as a careful player's choice: after a hero dies far out with a green second party at home, the player walks home to recruit. Note the walk in days. (This may be set up with debug commands: a second party of recruits at home, the vanguard far out, a member removed or killed.)
  3. **A stretch of play** as in stage 14's section 4, to ring 7, without debug commands. Note the hall's level when the first hero dies, and the level the replacement joins at. If ring 7 is not reached within a reasonable session, stop at a stated day and note where the company stood.
- **What the code does now:** the kept changes are in `log.md`'s "Trials". C3 (if kept) is `recruitLevel(game, hall)`: the hall's level below `SEASONED_HALL` (4); from it, `max(hall, highest − SEASONED_GAP)` over the company (parties and reserves). `TIER_TWO_LEVEL` is 3, or 2 if step 06 kept T. C2 and C4 are the simulator's, so section 2 is the player's own choice.
- **Debug commands** (`src/scenes/debugCommands.ts`): `level <n> [member|all] [auto] [@party]`, `facility [id level]`, `stock [material amount]...`, `give`, `goto`, `party`.

## Dependencies and prerequisites

- Step 06 done (and 05, if it ran). This step may run beside step 07 if the orchestrator accepts the noise in 07's wall times. It runs a browser, not a simulation.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Read `e2e/CLAUDE.md` and `docs/reference/e2e.md` for driving the dev build, the probes (`window.__yomi`) and the debug console. Read `src/scenes/CLAUDE.md` ("Probes"). Stage 14 step 09's execution record shows how its agent drove the build with Playwright.

## Scope and implementation guidance

- Start the dev server (`npm run dev`, http://localhost:5173, or another port), and stop it at the end.
- Drive it with Playwright in headless Chromium, as `e2e/` does. Use the probes to find controls, and screenshots for evidence. Keep scripts and screenshots outside the repository, in the scratchpad, or under git-ignored `logs/s15-08/`.
- Use `?seed=42` throughout; say so.
- Mark each note **observed** (seen on screen or in a probe) or **inferred**.
- Report each defect with steps to reproduce, the expected and actual result, and a screenshot path. **Do not fix it.**
- If C3 was reverted, section 1 checks only that recruits still join at the hall's level, and says so.

**Exclusions:** no code, test, doc or manual change. No simulation.

## Verification

- Each of the three sections has notes in `log.md` "Step 08", with the expected words checked verbatim (section 1) and section 3's figures.
- The dev server is stopped, and no stray processes are left running.

## Completion criteria

- [ ] All three sections walked, with notes marked observed or inferred, in `log.md` "Step 08".
- [ ] Defects listed (or "none") for the orchestrator. Section 3's figures are listed for step 09's implementation notes.
- [ ] Commit `Stage 15 step 08: the play script` (`log.md`, this file and the index only). The index's row 08 shows `done` with the commit.

## Execution record
