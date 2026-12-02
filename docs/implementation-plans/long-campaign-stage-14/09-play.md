# Step 09: The play script

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §7 ("Play script") · [Log](log.md) · Shape: [stage 13 step 09](../long-campaign-stage-13/09-play.md)

**Difficulty: opus / opus.** The engineer drives the dev build in headless Chromium and plays a stretch of the game as a careful player would. That takes judgement about what a player would buy, and honest notes that separate what was observed from what was inferred. The reviewer checks the notes against the evidence (screenshots, probe dumps) and that no defect was fixed here.

## Objective

Walk design §7's four play-script sections in the dev build and note what was seen in `log.md`. Defects are reported, not fixed.

## Requirements and context

- **Design §7, the play script** (the dev build, `?seed=42`, the debug console opened with `~`):
  1. **Rumours.** On a new game, run `stock gold 500` and buy rumours until refused. See the eight words in use: at least one "north" or "south", and nests either side of the east line told apart. Expect the Wildland Bandits as "north-east".
  2. **Runes without a workshop.** On a new game, run `give mind2 2`. At the trading post's Runes filter, see R8's line: `Runes are set at the workshop, which is not built. A Lesser rune can be set in the field, in a day.` Run `facility workshop 1` and see the line gone.
  3. **The shrine and the header.** On a new game, see the shrine read `Not built. Once built: Oakvale pushes back the blight with 3 more strength.` Buy 15 iron, build the workshop, and see no "iron 0" in the map header or in `stock`.
  4. **A stretch of play** (no debug commands), as stage 13's section 5. Play to ring 5, buying as a careful player would: everyone into steel as soon as the post sells it, and the workshop before the Market. Note the day the post reaches 3 (or 2 if step 06 kept T), the day every main hand is steel, the workshop's level on day 300, and ring 5's first battle (stage 13: day 237). Lair finds will carry some hands; note them as stage 13 did.
- **What the code does now:** step 02 made the small fixes (R7 to R10). `TIER_TWO_LEVEL` is 3, or 2 if step 06 kept T (see `log.md` "Step 06"). The simulator's policy is not in the game, so section 4 is the player's own buying.

## Dependencies and prerequisites

- Steps 02 and 06 done (and 07, if it ran). This step may run beside step 08 if the orchestrator accepts the noise in 08's wall times. It runs a browser, not a simulation.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Read `e2e/CLAUDE.md` and `docs/reference/e2e.md` for driving the dev build, the probes (`window.__yomi`) and the debug console. Read `src/scenes/CLAUDE.md` ("Probes"). Stage 13 step 09's execution record shows how its agent drove the build with Playwright.

## Scope and implementation guidance

- Start the dev server (`npm run dev`, http://localhost:5173), and stop it at the end.
- Drive it with Playwright in headless Chromium, as `e2e/` does. Use the probes to find controls, and screenshots for evidence. Keep scripts and screenshots outside the repository, in the scratchpad, or under git-ignored `logs/s14-09/`.
- Use `?seed=42` for sections 1 to 3. Section 4 may use `?seed=42` too; say which.
- Mark each note **observed** (seen on screen or in a probe) or **inferred**.
- Report each defect with steps to reproduce, the expected and actual result, and a screenshot path. **Do not fix it.**

**Exclusions:** no code, test, doc or manual change. No simulation.

## Verification

- Each of the four sections has notes in `log.md` "Step 09", with the expected words checked verbatim (sections 1 to 3) and section 4's four figures.
- The dev server is stopped, and no stray processes are left running.

## Completion criteria

- [ ] All four sections walked, with notes marked observed or inferred, in `log.md` "Step 09".
- [ ] Defects listed (or "none") for the orchestrator. Section 4's figures are listed for step 10's implementation notes.
- [ ] Commit `Stage 14 step 09: the play script` (`log.md` only). The index's row 09 shows `done` with the commit.

## Execution record

2026-12-03, engineer (model unset).

**What was done.** Design §7's four sections walked on the dev build at `3558439` (`?seed=42` throughout, 10× life speed). The build was driven by Playwright in headless Chromium from throwaway scripts in the session scratchpad (stage 13's driver, retargeted to this worktree: Vite's dev server on 5184, CDP on 9184). Sections 1 to 3 each began from a new game; section 4 from a new game to the Spider Nest (threat 5) on day 327, with no debug command. Notes are in `log.md`, "Step 09: the play script". Evidence (git-ignored) is in `logs/s14-09/`.

**Outcome.** Every expected outcome of sections 1 to 3 was confirmed verbatim. **Defects: none.** Section 4's figures:
- the post reaches 3 on day 275;
- every main hand steel: never, as three hands were lair finds; the last shop hand (Garrick's) became steel on day 275;
- the workshop on day 300: level 1;
- ring 5's first battle: day 327 (stage 13: 237).

**Deviations.**
- Section 3: `stock gold 70` before buying the iron, since a new game's stock holds no gold.
- Section 4: attempt A, which skipped the rumours for an early post, was dropped from the figures on day 373. The search for ring 4 without rumours took about 100 days. Attempt B was loaded from attempt A's own day-51 save, before the choices differed. Both are in the notes.
- "Every main hand steel" is read as the day the last shop-bought hand became steel.

**Checks.**
- `git status --short` before the commit: only `log.md`, this file and `index.md`.
- `play.log` has 0 `CONSOLE` lines after `=== S4 START`.
- Server and Chromium stopped; ports 5184 and 9184 free; no process of this step's left.
- No simulation run; the 50-campaign check not run (no code changed).
- `npm test`: exit 0, 112 files, 3193 tests (runlog #703, label `s14-09 engineer`).

**For step 10.** The four figures are above, for the Implementation notes. The play shows `north`, `south`, `north-east` and `south-east` in rumours, and the manual's rumour lines may still name six directions. R8's line, the shrine's `Oakvale` and the header without zeros were all seen as specified.
