# Step 09: The play script

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §7 ("Play script") · [Log](log.md) · Shape: [stage 16 step 11](../long-campaign-stage-16/11-play.md)

**Difficulty: opus / opus.** The engineer drives the dev build in headless Chromium and plays as a careful player would, with honest notes that separate the observed from the inferred, including a race (a click as the estimate arrives). The reviewer checks the notes against the evidence (screenshots, probe dumps), and that no defect was fixed here.

**Expected time:** 2 to 3 h. No simulation.

## Objective

Walk design §7's five play-script sections in the dev build and note what was seen in `log.md`. Defects are reported, not fixed.

## Requirements and context

- **Design §7** (the dev build, `?seed=42`, the debug console opened with `~`):
  1. **The row.** A new game; walk to the Goblin Raiders. Before the estimate arrives, note Attack's place (the World probe's `buttons.attack`); when the label reads its figure, Attack has not moved. Click Attack at once after arriving: the battle opens (not an auto-resolve).
  2. **The hover's split.** `hp 1 all` beside a threat 3 nest; hover Auto-resolve; the hover reads "(the N% lost, and M% won with a hero dead)" and sits above the message line. Copy the label and hover **verbatim**.
  3. **Points to spend.** `level 3 all` (heroes with points), stand among monsters, hover Auto-resolve: the "points to spend" prompt stays readable (the probe's `forecastTip` above `messageRect`).
  4. **Armour class.** `fight source_guardians 20`; hover the Horror: "Armour class 70, resistance 3" (its block's figures) under its name; hover a goblin (or any foe without abilities): a panel with its armour class.
  5. **The kit, inferred only.** K1 changes the simulated player, not the game. In a stretch of play without debug commands that change the game, take each beaten nest's loot as the game does, and note at each of the first home visits how much the home rings' loot sells for at the post, against the 85 gold the post's level 2 needs (40 gold and 15 stone at 3 a unit; 40 gold alone if step 02 kept E1). Stop at a stated day.
- **What the code does now** (the contracts, as kept; `log.md` "Trials" says which of K1, E1, K2):
  - **M1:** the monster row is laid out for the widest Auto-resolve label; Scout, Wait and Attack never move as the estimate arrives.
  - **U1:** `foeInfoLines` gives `[name, 'Armour class N[, resistance R]', …]`.
  - **U2:** the hint adds ` (the X lost, and Y won with a hero dead)` after "a hero dies in …" when both parts are above 0; the label is unchanged.
  - **U3:** the hover's bottom sits at least 8 px above the message line's top while the message has text; the World probe has `messageRect`.
  - **E1** (if kept): tier 2 at 2 times the tier 1 price; the post's level 2 at 40 gold.
- **Debug commands** (`src/scenes/debugCommands.ts`): `level <n> [member|all] [auto]`, `hp`, `give`, `stock`, `facility`, `goto`, `fight <encounter> <threat>`, `party`, `units`.

## Dependencies and prerequisites

- Steps 04 to 07 done (and 01 to 03 done or skipped). May run beside step 08 if the orchestrator accepts the noise in 08's wall times; it runs a browser, not a simulation.
- Read `e2e/CLAUDE.md`, `docs/reference/e2e.md` (driving the dev build, the probes `window.__yomi`, the debug console) and `src/scenes/CLAUDE.md` ("Probes").
- Stage 16 step 11 wrote Playwright scripts under `/Users/ryan/personal/yomi-stage-16/logs/s16-11/` if that worktree still exists; copy and retarget them, never run them there. Otherwise write them on `e2e/driver.ts`'s pattern.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-09-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- No code, test, doc or manual change: only `log.md`, this file and the index.
- Commit as `Stage 17 step 09: the play script`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.

## Scope and implementation guidance

- Start the dev server (`npm run dev`, on a port of your own) and stop it at the end.
- Drive it with Playwright in headless Chromium, as `e2e/` does; use the probes (the World probe's `buttons`, `autoLabel`, `forecastTip`, `forecastTipText`, `message`, `messageRect`; the Battle probe's `foeInfo`) and screenshots for evidence.
- Keep scripts and screenshots outside the repository, in the scratchpad or under git-ignored `logs/s17-09/`.
- Use `?seed=42` throughout, and say so.
- Mark each note **observed** (seen on screen or in a probe) or **inferred**.
- Report each defect with steps to reproduce, the expected and actual result, and a screenshot path. **Do not fix it.**
- For section 1, sample Attack's x several times between arriving and the label's figure (the race is the point); for section 5, list the gold at each home visit.

**Exclusions:** no code, test, doc or manual change. No simulation.

## Verification

- Each of the five sections has notes in `log.md` "Step 09"; section 2's label and hover are verbatim; section 5's figures are listed.
- The dev server and Chromium are stopped; no stray processes.

## Completion criteria

- [x] All five sections walked, notes marked observed or inferred, in `log.md` "Step 09".
- [x] Defects listed (or "none") for the orchestrator; section 5's figures listed for step 10's implementation notes.
- [x] Commit `Stage 17 step 09: the play script` (`log.md`, this file and the index only); the index's row 09 shows `done` with the commit.

## Execution record

Walked 2026-12-05 on `44801af8` (engineer opus). All five sections walked in the dev build at `?seed=42`; the notes, observed and inferred, are in [`log.md`](log.md) "Step 09", with section 2's label and hover verbatim and section 5's figures.

- Tools: stage 16 step 11's Playwright scripts copied to `logs/s17-09/scripts/` and retargeted (Vite on 5197, CDP on 9197); new `s1.mjs` (a per-frame page-side sampler, and three ways to click Attack: before, as and after the estimate arrives), `s23.mjs`, `s4.mjs`; `play5.mjs` and `page.ts` gained the loot and home-visit accounting. Runs: `play5.mjs` #1161 (to day 308), #1162 (to day 485), #1163 (the third visit); the rest are short scripts, not in runlog.
- Defects for the orchestrator: **D1**, at 840 × 560 the estimate's hover runs under the right-hand party list (`logs/s17-09/s2-840x560-t2-hover.png`); not fixed here, fixed since in `8d75cb24`. None other.
- For step 10: section 5's figures (loot carried home sold for 20, 35, 45 at visits 1 to 3 on days 151, 308, 485, against 85; the post held at level 1 by the stone, not the gold).
- Deviations: section 2 at threat 3 with `hp 1 all` shows the split only at the Goblin Marauders (the Bandit Camp has 0 wins); the Goblin Reavers (threat 2) were added as the clearest case. Section 4's "goblin" was fought in a second new game (`fight goblin_raid 1`), the Source guardians having none.
- Gate: `npm test` #1164, 3245 of 3245 passed, before the commit `95866804`.
- D1 was fixed after this step by another agent in `8d75cb24` (`logs/s17-d1/hover-840x560.png`).
- Review round 1 (opus): clean, with record-accuracy fixes made in `log.md` (the five `s1` runs, the first `early` run's late click, the race's frames, the runes, the split's rule, the full-HP Bandit Camp run) and this gate line.
- No code, test, doc or manual change. The dev server and Chromium stopped.
