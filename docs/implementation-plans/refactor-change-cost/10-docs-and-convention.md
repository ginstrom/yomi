# Step 10: R1's docs and R6's convention line

[Index](index.md) · [Design](../../designs/refactor-change-cost.md) (R1, R6) · Tier: sonnet · Wall time: about 25 min

## 1. Objective

After the split (steps 05 to 09), the guides and reference say where the campaign player now lives, and the convention that comments state the rule rather than the plan step is written where every agent sees it. Docs only: no `.ts` file changes.

## 2. Requirements and context

- R1 (design): "Update `scripts/CLAUDE.md` (its home-visit order sentence can then point at modules) and any other CLAUDE.md, skill, agent or doc that names moved functions or line ranges."
- R6 (design): "add the convention where agents will see it (the root CLAUDE.md or the relevant directory guides), and rewrite such comments … in `scripts/CLAUDE.md` where R1 rewrites it." No sweep of other files.
- The C2 module map (from the index, unchanged), now in place under `scripts/campaign/`:

| Module | Holds |
| --- | --- |
| `battle.ts` | `PlayerKit`, `CliArgs`, `playerPlan`, `LoggedEvent`, `startingParty`, `fight`, `raisedParty`, `encounterLeadResistance` |
| `record.ts` | `CAMPAIGN_SEED_STEP`, `MAX_CAMPAIGN_DAYS`, `SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `CampaignOutcome`, `CampaignRecord`, `Role`, `LEVEL_MARKS`, `LevelMark`, `KitRole`, `KIT_ROLES`, `KIT_ROLE`, `kitRole`, `ExpectedKit`, `EXPECTED_KIT`, `expectedKit`, `KitNote`, `kitNote`, `noteMarks`, `runesWorn`, `Campaign`, `lowestLevel`, `socketsFilled` |
| `buying.ts` | `purchasable`, `buyAndRaise`, `Trade` |
| `hall.ts` | `HALL_FOR_PARTIES`, `hallCap`, `GUARD_MIN_SIZE`, `heroesForGuard`, `canHire`, `guardWanted`, `FILL_BEFORE_THREAT`, `hallErrand`, `hire`, `visitGuildHall`, `formGuard` |
| `gear.ts` | `PREFERRED_MODIFIERS`, `GEAR_SLOTS`, `WORN_SLOTS`, `FORGE_SLOTS`, `HAMMER_RESISTANCE`, `leadFoeResistance`, `armourScore`, `wantsFamily`, `EXPECTED_RUNES`, `expectedGear`, `forgeChoice`, `forgeErrand`, `wear`, `TIER_UP_SLOTS`, `tierUpGear`, `forgeGear`, `temperGear`, `modifierRank`, `eachWantedCraft`, `craftGear`, `fieldCraft` |
| `runes.ts` | `RUNE_ORDER`, `nextRune`, `UNUSED_RUNES`, `unusedPair`, `exchangeForSockets`, `runecraftGear` |
| `targets.ts` | `IMPROVE_ERRAND_RADIUS`, `FORT_FIRST_DAYS`, `improveErrand`, `heldThreatened`, `CONTACT_DETOUR`, `contactErrand`, `routeRaiders`, `TOWER_ERRAND_RADIUS`, `towerErrand`, `nextTarget` |
| `facilities.ts` | `materialNeeds`, `routeChoices`, `lodgeCap`, `NEVER_SOLD`, `visitFacilities` |
| `decide.ts` | `Phase`, `Plan`, `newPlan`, `Decision`, `CampaignRun`, `RouteTally`, `roleOf`, `setVanguard`, `planOf`, `walk`, `walking`, `decide`, `afterBattle`, `takenTargets`, `takenSites`, `GuardChoice`, `SWAP_LEVELS`, `canReinforce`, `promotedIndex`, `weakestIndex`, `byId`, `guardChoice`, `decideGuard`, `AFTER_BATTLE` |
| `run.ts` | `startCampaign`, `yieldValue`, `tally`, `tallyRoute`, `GENERATION_THREAT`, `countGeneration`, `fightAt`, `wipe`, `meanLevel`, `strongestParty`, `carryOut`, `takeDays`, `besideOthersMonsters`, `needsDecision`, `IDLE_DAYS`, `advanceLimit`, `vanguardTallies`, `finishCampaign`, `nearSourceWorld`, `campaignGame`, `waitingIncome`, `runCampaign`, `playRound` |
| `scripts/simulate.ts` (stays) | the command line (`parseArgs` and its helpers), single battles (`battleParty`, `kitLabel`, `runBattle`), `kittedFighterRow`, the summary and reporting, `main` |

Check the map against the files as they are (`ls scripts/campaign/`, `grep -n "^export" scripts/campaign/*.ts`) before writing; if step 09's execution record notes a deviation, the files win.

## 3. Dependencies and prerequisites

- Step 09 done: every module above exists and `scripts/simulate.ts` holds only what the last row says.
- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored).
- Skills: none needed beyond this file; the CLAUDE.md placement rules are in the root `CLAUDE.md`, "Keeping these files current".

## 4. Scope and implementation guidance

Inspected at aa62db0; edit only these files.

1. **`scripts/CLAUDE.md`** (about 1.9 KB; cap 8 KB).
   - Intro sentence: say that `simulate.ts` is the command line, single battles and the summary, and that the campaign player is in `scripts/campaign/`, one module per errand (`hall`, `buying`, `gear`, `runes`, `facilities`, `targets`, `decide`, `run`, with `battle` and `record` beneath them). Keep the pointer to `docs/reference/simulator.md`.
   - The bullet "The campaign policy is one ordered list (stage 12, C4): …": keep every rule in it (the home-visit order; the vanguard's trips home for the hall or forge errand, filling an empty place unless a guard can reinforce it, or any guard while its next nest is below threat 7, `FILL_BEFORE_THREAT`; walking to meet a guard that walks to meet it; with no nest at its level and the Source far, `nextTarget` takes the lowest threat left, never with `--near-source`). Point at modules instead of plan steps: the order is `visitFacilities`' doc comment in `scripts/campaign/facilities.ts` (the hall is `hall.ts`, `buyAndRaise` `buying.ts`, `tierUpGear` `gear.ts`), the trips home and meeting are `decide`'s in `scripts/campaign/decide.ts` (`FILL_BEFORE_THREAT` in `hall.ts`), targets `nextTarget` in `scripts/campaign/targets.ts`. Remove every "stage N", "step NN", "C4", "trial B", "W1" (R6). Shorter is fine; the full detail is in `docs/reference/simulator.md`.
   - Leave the bands, one-at-a-time, refactor guard and levers bullets as they are.
2. **`docs/reference/simulator.md`** line 3: "The whole of what `scripts/simulate.ts` does" becomes the simulator as a whole: `scripts/simulate.ts` (flags, single battles, the summary) and `scripts/campaign/` (the campaign player, errand by errand). Rest of the paragraph unchanged. Elsewhere in the file functions are named without files; leave them.
3. **Root `CLAUDE.md`** (about 6.9 KB; cap 16 KB):
   - R6 convention: one line in "Keeping these files current" (or just above its table), for example: "Comments state the rule and why, never the plan step that made it (no "stage 13", "step 04", "trial B"); history belongs in the plan's `log.md`."
   - Optional: the Architecture table's `scripts/` row "the simulator and balance bands" may read "the simulator (`scripts/campaign/`: the campaign player by errand) and balance bands".
4. **Search for anything else now wrong.** `grep -rnE "simulate\.ts" CLAUDE.md */CLAUDE.md src/*/CLAUDE.md .claude/skills .claude/agents .claude/roles .codex/agents docs/reference` and `grep -rnE "simulate\.ts:[0-9]"` over the same. The planner's survey found only items 1 and 2 needing change: `pgrep -f scripts/simulate.ts` in `.claude/agents/yomi-measure.md` and `.codex/agents/yomi-measure.toml` stays valid (still the entry point); `scripts/simulate.test.ts` mentions stay valid; `.claude/skills/yomi-balance/levers.md` and `running.md` name functions (`decide`, `nextTarget`, `tierUpGear`) without a file, which stay right. If a new hit names a moved function together with `simulate.ts`, repoint it to its module; change both `.claude/agents/*.md` and `.codex/agents/*.toml` if an agent changes.
5. Exclusions: `docs/designs/`, `docs/implementation-plans/` (other plans), `docs/features/` are history; leave them. No `.ts` edits; no comment sweep in code.

Constraints: `scripts/claudeMd.test.ts` caps sizes (root 16,000 bytes, directory guides 8,000, skill files 8,000, agents 6,000, roles 4,000, always-loaded 8,500) and checks that every backticked path (`scripts/campaign/facilities.ts`) and constant (`FILL_BEFORE_THREAT`) named in CLAUDE.md files and `.claude/` exists, so write full repository paths in backticks only for files that exist, and module placeholders like `scripts/campaign/<errand>.ts` are fine.

## 5. Verification

All with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`, long ones through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 10 engineer" --timeout <s> -- <cmd>`):

1. `npx vitest run scripts/claudeMd.test.ts`: passes (sizes and named paths/constants).
2. `npx vitest run scripts/simulate.test.ts` (`--timeout 600`, about 1.5 min): passes, guard hash and records unchanged (nothing here should touch them).
3. `npm test` (`--timeout 600`, about 2 min): green.
4. `git diff --stat` lists only the docs files above.

## 6. Completion criteria

- [ ] `scripts/CLAUDE.md` names `scripts/campaign/` and points the policy bullet at modules, with no stage/step references and no rule lost.
- [ ] `docs/reference/simulator.md` opener covers `simulate.ts` and `scripts/campaign/`.
- [ ] Root `CLAUDE.md` carries the R6 convention line.
- [ ] No live guide, skill, agent or reference points a moved name at `simulate.ts`.
- [ ] Checks 1 to 3 pass; runlog IDs in the Execution record.
- [ ] Committed as `Refactor change cost step 10: docs and the comment convention` (no attribution lines, files staged by path; do not push); index row 10 set to done with the hash.

## 7. Execution record

Docs only. Edited `scripts/CLAUDE.md` (modules, no plan-step citations), `docs/reference/simulator.md` opener, root `CLAUDE.md` (R6 line, `scripts/` row), and `docs/reference/game.md` (`expectedKit` now in `scripts/campaign/record.ts`). Left: the `src/combat/combat.ts:911` comment still says `scripts/simulate.ts` for `expectedGear`/`expectedKit` (code; out of scope). First run exceeded the 8,500-byte always-loaded cap (#875, #876); shortened the root additions. Final: claudeMd test #877 passed, `npm test` #878 passed (3210).
