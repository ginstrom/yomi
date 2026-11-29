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

2026-11-29, over `2701dda`. Documentation only: no code, constant, test, band or fixture changed, no simulation run. Every figure is from `log.md` (steps 01 to 09) and `bands.md`.

**Documents changed** (and their figures' sources):
- `docs/reference/game.md` "Scaling" rewritten: rings, bands and counts, native levels and `foeAtLevel`, the yardstick and the expected kit (`expectedKit` rows from `scripts/simulate.ts`, the exceptions rule from `encounters.test.ts` `EXCEPTIONS`), what the tuning reached (early figures: step 06 / `bands.md`; in-play cells: steps 03, 06, 08; the headline 6 and 5 of 500, 8 of 500 at 18 or more, walking 153.6 against 167.4, waiting 1.8 against 0.9: step 08; the gear gap: steps 05, 06, 08; the user's decisions quoted from the feature record) and a dated History list (stage 9 15 of 100 / 1,272 days / 46.4 battles, stage 10 1 / 1,414 / 42.3, stage 11 0 / 739 / 26.8, stage 12 by step).
- `.claude/skills/yomi-balance/levers.md`: stale `SPAWN_DIVISOR` 840 corrected to 250, the stage 9 first long figure replaced by a pointer, a stage 12 in-play-levers line with effects (step 03 and 07 trials), the routes line made current (0.24 routes a campaign, step 01). 7,003 of 8,000 bytes.
- `.claude/skills/yomi-balance/bands.md`: the long line (500 from seeds 1 and 2, 2 of 100, secondaries), waiting figures 1.8 / 0.9, the ring cells re-listed with the `k` cells, "History" pointing to `game.md` and the plans' `log.md`; trimmed (path parity, the careful-party sentence) to stay under its cap. 7,930 of 8,000 bytes.
- `docs/reference/simulator.md`: a closing paragraph on the headline and the early-figure and in-play levers with their effects; the stale "Full-campaign route figures wait for stage 12" line made current. `running.md` and `scripts/CLAUDE.md` were already current (C3 line, C4 policy line, `nextTarget` rule): checked, unchanged.
- `src/combat/CLAUDE.md` (the yardstick lines shortened to point at `game.md` "Scaling"; 2,739 bytes), `src/game/CLAUDE.md` line 48 (scaling note points at `game.md`; 7,804 of 8,000 bytes). Root `CLAUDE.md` 6,919 of 16,000, unchanged.
- The eight modules' lines (`catalog.ts`, `runes.ts`, `runecraft.ts`, `loot.ts`, `trade.ts`, `company.ts`, `bandits.ts`, `abilities.ts`) were checked against the code and the stage's changes (`git diff 8a5f451..HEAD -- src` touches none of their contracts): all current, none edited.
- `docs/manual/README.md`: the Freebooter Host's count (four at threat 15, six at 18; was "four or five") and the Spider Nest's "further out, more spiders" (the Salamander Pool line was edited in step 06). The sections for rings and foes, gear and runes, the economy and the company were reread: they state no figure the stage changed (yields, hall and building costs, ring widths and the Source's guardians are as before).
- `docs/designs/guild-hall-and-watchtowers.md` §8 marked answered by stage 6 for its single-party rows; `docs/designs/blight.md` §5.4 checked (it names the company: up to three parties, garrisons, meetings) and left.
- `docs/designs/long-campaign/stage-12-long-campaign-retune.md`: Status done and `## Implementation notes` (headline, secondaries, early guard, in-play cells, yardstick exceptions, gear gap, simulator, the play notes of step 09, the new-design candidates). `docs/designs/long-campaign/index.md`: row 12 closed, the early-game guard convention and the Docs convention updated.

**Screenshots.** `npm run manual:screenshots` ran once: runlog #338, exit 0, 12 tests passed, 88 s. It rewrote 37 PNGs; I compared each to HEAD pixel by pixel (a throwaway decoder in the scratchpad) and looked at the largest diffs. Most differ only by sprite animation phase and veil shading (`battle-*`, `panel-*`, `world-blight`, `world-confront`, `world-parties`, `world-road`, `world-improve`, `world-travelling`, `world-after-victory`, `exchange`, `trading-post-goods`, `crafting-forge`, `encampment`, `guild-hall-parties`, `trading-post-routes-page2`, `world-start`): reverted. **Kept (8), figures or text changed visibly:** `guild-hall`, `guild-hall-recruit` (stock line 100 gold, 50 iron before; 50, 35 now), `trading-post`, `trading-post-runes` (stock 600 gold, 50 iron, 20 timber, 40 stone, 40 copper, 30 silver before; 295, 35, 20, 10, 25, 10 now), `trading-post-routes` (100 gold, 30 timber; 73, 20), `crafting`, `crafting-runes` (same stock line as the post), `world-outer-rings` (a spawned nest's label changed, "Wolf Pack" for a "Nest"). The seven stock-line shots were stale since commit `fc6d980` (the map header follows spending while the encampment, trading post and workshop overlays are open), not a stage 12 effect; `world-outer-rings`' label changed with stage 11's roster. The manual's text states the costs, not these stocks.

**Searches** (step 4.7), over the root and directory `CLAUDE.md` files, `.claude/`, `.codex/`, `docs/reference/` and `docs/manual/`: `287|288|289|371|331 days|739|accepted until stage 12|stage 12's retune|Stage 12's measurement|until stage 12|wait for stage 12` leave only legitimate history lines (the History list, the accepted-out-of-band note, "840 until stage 12", "10 until stage 12 step 03"); `STAGE_11_KINDS` and other removed names: no hit. The `KITTED_FIGHTER_GROWTH` comment in code was not stale.

**Verification.** `npm test`: runlog #339, exit 0, 3,076 passed (the docs size caps included). Sizes: root `CLAUDE.md` 6,919 of 16,000; `src/game/CLAUDE.md` 7,804 of 8,000; `src/combat/CLAUDE.md` 2,739; `bands.md` 7,930 and `levers.md` 7,003 of 8,000. Relative links in the edited files: the two added (`long-campaign/stage-06-multiple-parties.md`, the design's own anchor) resolve.

**For the orchestrator:** the feature record was not edited. Not done: the manual's screenshots of the guild hall and trading post show stocks that follow from the shot script's spending, not from any stage 12 rule.

**Review round 1** (opus, clean; `npm test` #341, screenshots reproduce #342): five fixes made. (1) Engineer choices no longer attributed to the user (`game.md`, `simulator.md`, the stage design's notes, stages index row 12): the user allowed a policy change and directed that the gap be explained; trial 4 was the engineer's choice; `hg12` was in the trials the user allowed. (2) The screenshot record corrected as above. (3) Manual Freebooter Host: four, five at threat 17, six from 18. (4) `bands.md` points to the skill trees' step 30 for the level-14 gaps (7,9xx of 8,000). (5) Manual §8's spawn list made true of `SPAWN_KINDS` and the bands at the ring threats 7, 9, 12, 15, 18.
