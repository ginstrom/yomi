# Step 06: Play script and document

[Index](index.md) · [Design](../../designs/long-campaign/stage-18-the-first-vanguard.md) §5.6, §7 ("Play script"), §8 (Q2, Q5) · [Stages index](../../designs/long-campaign/index.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Log](log.md) · Shape: [stage 17 step 10](../long-campaign-stage-17/10-document.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) walks a short inferred play script and writes documentation whose content is decided (the changes as kept, the figures in `log.md`, the homes the design names). The reviewer (model unset) checks every figure against `log.md` and `bands.md`, every rule against the code, that each fact sits in its home (the root `CLAUDE.md`'s "where a fact goes" table), and the size caps (`levers.md`, `bands.md` above all).

**Expected time:** 2 to 3 h. No simulation.

## Objective

Walk design §7's play script and note it (inferred) in the design's Implementation notes; bring every document up to stage 18's changes and figures: `docs/reference/simulator.md` and `game.md`, the `yomi-balance` skill, `scripts/CLAUDE.md`, the design's Status and Implementation notes, the stages index row 18. The manual is checked; no player-facing rule or screen changes unless step 05 kept a rule lever.

## Requirements and context

- **Design §5.6:** `bands.md` (`long`'s "Now"), `levers.md` (a stage 18 line, the reserve's negative result included), `simulator.md` "Campaigns" (the margin, the new line), `game.md` "Scaling" (stage 18's history). The manual unchanged; sprites, sounds none; `SAVE_VERSION` 37 and `LOG_SCHEMA_VERSION` 27 unchanged.
- **Q2 (the user):** the long campaign's player is more careful than the early bands' (it takes the loot and keeps the margin; the early player does neither). `simulator.md` says so where it describes the two players (stage 17 wrote the loot half).
- **Q5 (the user):** `levers.md` records the withdrawn reserve: three recruits in reserve once the party is full, with margin 1, read 116 of 200 against margin alone's 127, out of days 3 → 19, the first vanguard's first wipes at 9 49 → 62 (the gold went before the kit); not to be tried again without a reason.
- **What to state** (as kept; `log.md` "Trials" says which):
  - **V (steps 02, 03):** with the Source far, `nextTarget` takes a nest of threat 3 or more only at the party's lowest level less `carefulMargin(threat)` (`CAREFUL_MARGIN` 1, `CAREFUL_MARGIN_FAR` 2 from `CAREFUL_FAR_FROM` 9 if V1b was kept, else 1), threats 1 and 2 free (`CAREFUL_FREE_THREAT`), while such a nest is left; else today's choice. Never with `--near-source`. Its figures by step.
  - **W (step 01):** `CampaignRecord.firstWipe`, `noteFirstWipe`, the `First vanguard wiped:` line (step 01 wrote a first version in `simulator.md` and `running.md`; check).
  - **Step 04's verdict** (met outright, within noise, or short) and the Source of 500 on both seeds; step 05's trials and the user's answers if run.
  - **Follow-ups:** the early player's loot and margin (stage 17 Q2, now wider); anything step 05 left; any defect from the play script.
- **The play script (design §7; index decision 7), inferred:** the dev build at `?seed=42`. Start a new game and walk to the first Bandit Camp at threat 3 with the party at level 3; hover Auto-resolve and note the estimate (about 0.9 to win, the BC3 cell); `level 4 all` (standing in for a level on a goblin nest) and hover again. The difference is what V1 has the careful player wait for. Note both labels and hovers verbatim in the Implementation notes, marked inferred (the change is the simulated player's; no rule moved). Defects are reported, not fixed.

| Document | What changes | Notes |
| --- | --- | --- |
| `docs/reference/simulator.md` | "Campaigns": the margin (V, as kept), the first-wipe line (check step 01's), the two players (Q2); "What a tuner needs to know": the margin as the long campaign's lever | — |
| `docs/reference/game.md` | "Scaling": a stage 18 block and History line (V1a and V1b figures, the final Source of 500, the first-wipe headline, step 05 if run); receive whatever step 04 moved from `bands.md` | — |
| `.claude/skills/yomi-balance/levers.md` | one stage 18 line: the margin is the simulated player's lever for the first vanguard (figures), and the reserve withdrawn (Q5, figures above) | **7,975 of 8,000**: trim as much as you add, moving older stage lines' detail to `game.md` "Scaling" |
| `.claude/skills/yomi-balance/bands.md` | step 04 set "Now"; check it, and its History pointer names stage 18 | 7,991 of 8,000 |
| `.claude/skills/yomi-balance/running.md` | the `First vanguard wiped:` line (step 01; check) | about 6,700 |
| `scripts/CLAUDE.md` | the `nextTarget` sentence (steps 02, 03; check it states the kept margin) | about 2,600 |
| `src/game/CLAUDE.md`, `src/scenes/CLAUDE.md` | only if step 05 kept a rule that makes a line wrong | `src/game/CLAUDE.md` 7,965 |
| `docs/manual/README.md` | checked: no change (no rule or screen moved), unless step 05 kept a count or recruit rule the manual states; then that sentence, per `yomi-manual` | — |
| the design: Status and a new "Implementation notes" section | what was built; the trials table (V1a, V1b, step 05's) with their keep working; the guard references; the final figures against stage 17's; the play notes (inferred); follow-ups | — |
| `docs/designs/long-campaign/index.md` | a new row 18: done, with the headline figures (the Source of 500 on both seeds against two in three); the "late game" dependency line names 18 | — |
| `docs/features/long-campaign-stage-18.md` | not this step's; the orchestrator keeps it | — |

## Dependencies and prerequisites

- Step 04 done, and step 05 done or skipped (the orchestrator says which). Every figure comes from `log.md`; every rule from the code as committed.
- For the play script: `npm run dev` (port 5173, or another free port with `-- --port`), a headless or visible browser; read `src/scenes/CLAUDE.md` for the debug console (`~`) and `?seed=`.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, on `long-campaign-stage-18`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-06-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit; `scripts/claudeMd.test.ts` holds every cap.
- You may spawn `yomi-measure` and no other agent; this step needs none. Run no simulation. Stop the dev server you start.
- For Codex, `.codex/agents/*.toml` mirror `.claude/agents/`; change both only if an agent file changes (none expected).
- Commit as `Stage 18 step 06: play script and document`, files staged by path, no attribution lines, without pushing.

## Scope and implementation guidance

- **Skills to load:** `.claude/skills/yomi-balance/` (all four files); `.claude/skills/yomi-manual/SKILL.md` only if step 05 kept a rule the manual states.
- Search for stale words across the docs and `.claude/`: `grep -rn "nextTarget" docs/reference .claude scripts/CLAUDE.md` (each statement of its rule names the margin), `grep -rn "264\|256 of 500\|53%" .claude docs/reference` (stage 17's figures stated as current); every name added: `CAREFUL_MARGIN`, `CAREFUL_MARGIN_FAR`, `CAREFUL_FAR_FROM`, `CAREFUL_FREE_THREAT`, `carefulMargin`, `firstWipe`, `noteFirstWipe`, `firstWipeLine`.
- Earlier stages' notes and plans keep their words; change only what states the current game.
- **Exclusions:** no code, constant, band, test fixture or feature-record change, and no simulation.

## Verification

- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding every cap.
- The reviewer's checks (Difficulty) are met.

## Completion criteria

- [ ] The play script walked; its notes (verbatim labels and hovers, marked inferred) in the design's Implementation notes and `log.md`.
- [ ] Every row of the table done, or checked and found current, noted in the execution record.
- [ ] Q2 in `simulator.md` and Q5 in `levers.md`.
- [ ] The design's Status and Implementation notes and the stages index row 18 written.
- [ ] The caps hold, and `npm test` passes.
- [ ] Commit `Stage 18 step 06: play script and document`; the index's row 06 `done` with the commit.

## Execution record

Step 06: the play script walked headless (notes in `log.md` and the design's Implementation notes; no defect). Documents: `simulator.md` (the margin and Q2's two players in "Campaigns"), `game.md` (the stage 18 block and History), `levers.md` (a stage 18 line with Q5; 7,938 of 8,000 after trimming two older lines), `bands.md` (checked: "Now" current, History pointer to stage 18's; 7,928), `running.md` (step 01's line checked, current), `scripts/CLAUDE.md` (checked: states the margin), the design (Status, Implementation notes), the stages index (row 18 and the late-game line). Checked, no change: `src/game/CLAUDE.md`, `src/scenes/CLAUDE.md`, the manual (no rule or screen moved). Gate: `npm test` (runlog #1362, 3257 passed).
