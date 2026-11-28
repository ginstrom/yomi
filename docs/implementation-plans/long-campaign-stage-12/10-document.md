# Step 10: Document

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "Documentation", "The manual's screenshots"; §4 "Done when") · [Stages index](../../designs/long-campaign/index.md) ("Docs", the stage table) · [Manual skill](../../../.claude/skills/yomi-manual/SKILL.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Plan log](log.md) · Model: [stage 11 step 15](../long-campaign-stage-11/15-document-and-play.md)

**Difficulty:** sonnet / opus. The engineer (`model: "sonnet"`) writes documentation whose content is decided: the figures come from steps 01 to 09's records, the homes from decision 13. The reviewer (opus) checks every stated figure against `log.md` and `bands.md`, that each rule the manual states is still true of the code, that no fact landed in the wrong home, and that the size caps hold.

## 1. Objective

Bring every document up to the tuned long campaign: the rules of scaling rewritten for rings, bands, native levels, the yardstick and expected kit with the new headline and its history; the module lines; the simulator's flags, record and one policy; the manual and its screenshots; the two old designs marked answered; the stage design's Implementation notes (with step 09's play notes); and the stages index's closing status for stage 12. No rule, constant or test changes in this step.

## 2. Requirements and context

- **S12-R5:** the documentation listed in design §2 is updated. **§2:** the manual's screenshots are retaken (`npm run manual:screenshots`). **"Done when":** the headline is met or explained, the documentation is current, and the play notes are written.
- **S12-R3:** where a headline or secondary target (C6) was missed, its gap is explained in the rules of scaling (decision 13's home), with the figures and the reason step 07 or 08 recorded.
- **The design's documentation list (§2), and where each item goes** (decision 13, *for the user, Q7*; the design predates the project's "where a fact goes" table in the root `CLAUDE.md`):

| Design item | Home | Size / cap |
| --- | --- | --- |
| Rules of scaling rewritten: rings, bands, native levels, the yardstick, expected kit | `docs/reference/game.md` "## Scaling" (line 57); the tuner's short form in `.claude/skills/yomi-balance/levers.md`; `src/combat/CLAUDE.md` line 12 ("Foe scaling and the yardstick") kept to one line pointing there | skill file cap 8,000; `src/combat/CLAUDE.md` 2,841 of 8,000 |
| The new headline and its history | headline and secondary figures in `.claude/skills/yomi-balance/bands.md` (bands table "Now", the long campaign's line, C1 cells); history as a short dated list in `docs/reference/game.md` "Scaling" (stage 9's first long figure, stage 10, stage 11, stage 12's trials and result), with `bands.md` "## History" pointing to it and the plans' `log.md` | `bands.md` cap 8,000 (stage 11 had to trim it: check `wc -c`) |
| Each lever change with its effect | `levers.md` (one line each, the effect measured) and `docs/reference/simulator.md` "What a tuner needs to know, in full" | — |
| Architecture: `catalog.ts`, `runes.ts`, `runecraft.ts`, `loot.ts`, `trade.ts`, `company.ts`, `abilities.ts`, `bandits.ts` | one current line each in its directory's `CLAUDE.md` (table below); the root `CLAUDE.md` architecture table keeps directories, not files | root 6,919 of 16,000; `src/game/CLAUDE.md` **7,821 of 8,000** |
| Simulator flags and record | `docs/reference/simulator.md` "Flags and single battles" and "Campaigns" (C3's `sourceLowestLevel` and its "At the Source at 20" line, any flag added); `.claude/skills/yomi-balance/running.md` "Which line carries each figure" | — |
| The one policy's order (C4) | `scripts/CLAUDE.md` one line (step 04 wrote it; check it is current), `docs/reference/simulator.md` "Campaigns" | `scripts/CLAUDE.md` 895 of 8,000 |
| The early-game guard (S12-R4) | `src/game/CLAUDE.md` line 48's scaling note (`one`, `company`, `rl10` now; the guard re-recorded in step 06); `bands.md` "Now"; the stages index "The early-game guard" convention line (latest figure) | `src/game/CLAUDE.md` near its cap: shorten line 48 rather than grow it; move detail to `docs/reference/game.md` |
| The manual: rings and foes, gear and runes, the economy, the company | `docs/manual/README.md` (sections below) | — |
| `blight.md` §5.4, `guild-hall-and-watchtowers.md` §8 | those files (decision 14) | — |
| `index.md` closing status | `docs/designs/long-campaign/index.md` row 12 | — |

- **The eight modules today** (code-mapping at `8a5f451`): `catalog.ts` and `runes.ts` in `src/inventory/CLAUDE.md` only; `runecraft.ts`, `loot.ts`, `trade.ts`, `company.ts`, `bandits.ts` in `src/game/CLAUDE.md`; `abilities.ts` in `src/combat/CLAUDE.md`. The root `CLAUDE.md` names none. All are named in a directory guide already; this step checks each line is current after the stage (for example `loot.ts`'s favoured runes, `trade.ts`'s levers if step 05 or 07 moved them, `company.ts`'s roles) and adds nothing to the root but a directory-level mention if a row is wrong.
- **The manual** is one file, `docs/manual/README.md` (images in `docs/manual/images/`). Sections by topic (lines at `8a5f451`):

| Topic | Headings (line) |
| --- | --- |
| Rings and foes | `## 3. The world map` (103), `### Monsters` (189), `### Monsters' special attacks` (376), `### Elements and wards` (474), `## 8. The blight` (555) |
| Gear and runes | `### Gear families` (623), `### Gear grades` (652), `### Crafting` (691), `### Runes` (721), `### Magic items` (937) |
| The economy | `### Places` (159), `### Trade roads` (183), `## 9. Building` (575), `### The trading post` (656) |
| The company | `### Parties` (130), `### Meeting and exchange` (144), `### The guild hall` (604) |

  Update each number or rule the stage changed (foe counts, blocks a player can read in a hover, yields, forge or temper costs, blight strengths, ring widths, the Source's guardians); a section the stage did not touch is reread, not rewritten.
- **Screenshots:** `npm run manual:screenshots` (`vitest run --config vitest.manual.config.ts`, which runs only `e2e/manual.shots.ts` in headless Chromium through the e2e driver and writes `docs/manual/images/<name>.png`; 300 s a test). One image: `npm run manual:screenshots -- -t "<name>"`. It is outside `npm run test:browser`. **The `yomi-manual` skill's steps:** find what the change touches (a rule's text, a screen that now looks different); update the text and reread it; retake the screenshots a changed screen needs; look at every changed PNG; commit images with the text. The design asks for the screenshots to be retaken: run the whole set once, and keep only the images that changed visibly or whose figures changed (say which in the record).
- **The two old designs** (decision 14): `docs/designs/blight.md` §5.4 "Multiple parties (separate design)" (line 232) already reads "Answered by stage 6": check it names the company (up to three parties, garrisons, meetings) and leave it if it does. `docs/designs/guild-hall-and-watchtowers.md` §8 "Verification" (line 236) is a scenario table: mark the rows written for a single party as answered by [stage 6](../../designs/long-campaign/stage-06-multiple-parties.md) (a short note under the heading); §9 item 3 is already marked.
- **The stages index** (`docs/designs/long-campaign/index.md`): row 12 (line 43) gets the closing status in the form finished rows use: "(done; see its [implementation notes](stage-12-long-campaign-retune.md#implementation-notes): <headline seed 1 and 2>, <early figures>, <the play script walked to threat N>)". Its "Docs" convention (line 55) and "The early-game guard" (line 53, latest figure 287 / 288) are updated to stage 12's figures.
- **The stage design's Implementation notes:** add `## Implementation notes` to `docs/designs/long-campaign/stage-12-long-campaign-retune.md` and set its Status to done (as stage 11's design, line 13 and line 85): the headline from seeds 1 and 2, each C6 secondary met or its gap, the early guard, the in-play cells, the yardstick exceptions named in step 02, the levers changed with their effects (step 05 to 07 trials, from `log.md`), and **the play notes from step 09** (pacing, the company's feel and auto-resolve, the economy, the blight, gear and runes), kept as the input to what comes next; anything the tuning showed missing is listed as a candidate for a new design, not built.
- **The feature record** (`docs/features/long-campaign-stage-12.md`) belongs to the orchestrator: do not edit it.

### Shared constraints (from the index, unchanged)

- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; or the podman `make` targets): `npm test` (`tsc && vitest run`) is the gate before every commit; `npm run test:browser` after any scene change (none planned); `npm run manual:screenshots` (this step); verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Never two simulations at once.** This step runs none; if a figure is missing, take it from `log.md` or ask the orchestrator, do not measure.
- **Commits.** One commit or more once `npm test` passes, on `long-campaign-stage-12`, without pushing; files staged by path; messages "Stage 12 step 10: <title>"; no attribution lines.
- **Docs.** Caps (`scripts/claudeMd.test.ts`): 16,000 bytes root, 8,000 each directory's `CLAUDE.md`, 8,000 each skill file (and the skill, agent and always-loaded totals it checks); when it fails, move detail into `docs/reference/`.
- **Skills to load:** `.claude/skills/yomi-manual/` (`SKILL.md`, `screenshots.md`); `.claude/skills/yomi-balance/` (`bands.md`, `levers.md`, `running.md`) for the figures' wording.

## 3. Dependencies and prerequisites

- **Step 08** done: the headline (500, seeds 1 and 2), every C6 secondary and the early guard measured, `bands.md` "Now" updated (`log.md`, "Step 08").
- **Step 09** done: the play notes written in its execution record and `log.md`.
- Steps 02 to 07's records: the yardstick exceptions (C2), C3's record line, the policy order (C4), the levers changed and their effects, the guard re-record and new 50-campaign reference (C7, step 06).
- Every stop-and-report from earlier steps answered (the feature record's decision log holds the user's answers, which the notes quote).

## 4. Scope and implementation guidance

1. **Read the records first:** `log.md` (steps 01 to 09), the index's task table, `bands.md`, and each step's execution record. List the figures and lever changes the docs will state, with their source line.
2. **Rules of scaling:** rewrite `docs/reference/game.md` "## Scaling" for the tuned long campaign (rings and their threats as `THREAT_RINGS` now stands, bands and counts, native levels and `foeAtLevel`, the yardstick from expected kit with C2's table and the exceptions' rule, expected kit, the headline and secondary figures, the history). Then `levers.md`'s short form, and the lines in `src/combat/CLAUDE.md` and `src/game/CLAUDE.md` that point there.
3. **Simulator:** `docs/reference/simulator.md` (flags, C3, the policy order C4, the tuner's levers in full); `running.md`'s figure lines; `scripts/CLAUDE.md`'s policy line.
4. **Modules:** check each of the eight modules' lines in its directory guide against the code; fix what is stale.
5. **Manual:** update the sections above for every player-facing number or rule the stage changed; run `npm run manual:screenshots`; look at every changed PNG; keep or drop each as §2 says.
6. **Old designs, stage design, stages index:** decision 14; Implementation notes and Status; row 12 and the conventions.
7. **Search for renamed or removed names:** for every constant, field, encounter slot, measure name or flag the stage renamed or removed (from steps 02 to 07's records), `grep -rn` the `CLAUDE.md` files, `.claude/` (skills, agents, roles), `.codex/agents/*.toml`, `docs/reference/` and `docs/manual/`, and fix each hit. Stale figures to look for: `287`, `288`, `289`, `371`, `331 days`, `739`, "accepted until stage 12", "stage 12's retune", "Stage 12's measurement replaces it" (the comment above `KITTED_FIGHTER_GROWTH` is code: only report it if step 02 left it stale).

**Exclusions:** no code, constant, test, band or fixture change; no simulation; no edit to the feature record; no new design (list candidates in the notes).

## 5. Verification

- `npm test` passes (it includes `scripts/claudeMd.test.ts`'s caps); `wc -c` of `src/game/CLAUDE.md`, `bands.md`, `levers.md` and the root `CLAUDE.md` recorded under their caps.
- `npm run manual:screenshots` passes; every changed PNG looked at, listed in the record.
- Every figure the docs state matches `log.md` or `bands.md` (the record lists each with its source); the reviewer checks a sample against the logs.
- The step 4.7 searches return no stale hit (commands and results in the record).
- Relative links in the edited files resolve.

## 6. Completion criteria

- [ ] Rules of scaling rewritten in `docs/reference/game.md` with headline, secondaries (met or explained) and history; `levers.md`, `bands.md` and the directory lines current.
- [ ] The eight modules' lines current; the simulator reference, `running.md` and `scripts/CLAUDE.md` current (C3, C4).
- [ ] The manual's four topics current; screenshots retaken and checked.
- [ ] `blight.md` §5.4 checked; `guild-hall-and-watchtowers.md` §8 marked answered.
- [ ] Stage design: Implementation notes (with step 09's play notes) and Status done; stages index row 12 closed and its conventions updated.
- [ ] No stale name or figure left (searches recorded); caps hold; `npm test` passes; committed.
- [ ] Index: step 10's status and commits updated; `log.md` gets the step's summary.

## 7. Execution record
