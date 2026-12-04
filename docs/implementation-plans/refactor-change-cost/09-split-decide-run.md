# Step 09: split out `scripts/campaign/decide.ts` and `run.ts`

Index: [index.md](index.md) · Design: [R1](../../designs/refactor-change-cost.md#r1-split-scriptssimulatets-by-errand) · Tier: sonnet · Wall time: about 40 min

## 1. Objective

Move the campaign player's decisions (plans, `decide`, `decideGuard`) into `scripts/campaign/decide.ts` and the campaign's running (fights, wipes, carrying out decisions, the day loop, starting and finishing a campaign) into `scripts/campaign/run.ts`, byte-identical. After this step `scripts/simulate.ts` holds only the command line, single battles, `kittedFighterRow`, the summary and `main`: about 1,000 lines. No behaviour changes.

## 2. Requirements and context

- Design R1: move code without changing it; no new abstraction; `simulate.ts` keeps the command line and the summary. Verify by the refactor guard's hash after each move, then `npm test`.
- R6: code moved by R1 stays byte-identical, stage/step references included. Only the new files' header comments are new prose, and those state what the module holds, never a plan step.
- Contract C2 (copied unchanged from the index): every declaration below moves **byte-identical** from `scripts/simulate.ts` (its JSDoc and line comments with it), in its original relative order; only import lines, `export` keywords marked `+export`, and a short header comment at the top of each new file are new. Nothing else in `simulate.ts` changes except its import lines.

| Module (step) | Declarations | Imports from other modules |
| --- | --- | --- |
| `battle.ts` (05) | `PlayerKit`, `CliArgs`, `playerPlan`, `LoggedEvent`, `startingParty` +export, `fight` +export, `raisedParty`, `encounterLeadResistance` | none (src only) |
| `record.ts` (05) | `CAMPAIGN_SEED_STEP`, `MAX_CAMPAIGN_DAYS`, `SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `CampaignOutcome`, `CampaignRecord`, `Role`, `LEVEL_MARKS`, `LevelMark`, `KitRole`, `KIT_ROLES` +export, `KIT_ROLE`, `kitRole`, `ExpectedKit`, `EXPECTED_KIT`, `expectedKit`, `KitNote`, `kitNote`, `noteMarks`, `runesWorn`, `Campaign`, `lowestLevel` +export, `socketsFilled` +export | battle (`type LoggedEvent`) |
| `buying.ts` (06) | `purchasable`, `buyAndRaise`, `Trade` | none (src only; `unitPrice` from `tradingPost.ts`) |
| `hall.ts` (06) | `HALL_FOR_PARTIES`, `hallCap`, `GUARD_MIN_SIZE`, `heroesForGuard`, `canHire` +export, `guardWanted`, `FILL_BEFORE_THREAT`, `hallErrand`, `hire`, `visitGuildHall`, `formGuard` | buying (`purchasable`, `buyAndRaise`, `type Trade`), battle (`type CliArgs`, `playerPlan`) |
| `gear.ts` (07) | `PREFERRED_MODIFIERS`, `GEAR_SLOTS` +export, `WORN_SLOTS` +export, `FORGE_SLOTS`, `HAMMER_RESISTANCE`, `leadFoeResistance`, `armourScore`, `wantsFamily`, `EXPECTED_RUNES`, `expectedGear`, `forgeChoice`, `forgeErrand`, `wear` +export, `TIER_UP_SLOTS`, `tierUpGear`, `forgeGear`, `temperGear`, `modifierRank`, `eachWantedCraft`, `craftGear`, `fieldCraft` | battle (`encounterLeadResistance`), record (`kitRole`, `expectedKit`), buying (`type Trade`) |
| `runes.ts` (07) | `RUNE_ORDER`, `nextRune`, `UNUSED_RUNES`, `unusedPair`, `exchangeForSockets`, `runecraftGear` | gear (`WORN_SLOTS`) |
| `targets.ts` (08) | `IMPROVE_ERRAND_RADIUS`, `FORT_FIRST_DAYS`, `improveErrand`, `heldThreatened` +export, `CONTACT_DETOUR`, `contactErrand`, `routeRaiders`, `TOWER_ERRAND_RADIUS`, `towerErrand`, `nextTarget` | record (`SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `lowestLevel`) |
| `facilities.ts` (08) | `materialNeeds`, `routeChoices`, `lodgeCap`, `NEVER_SOLD`, `visitFacilities` | hall (`hallCap`), buying (`buyAndRaise`, `type Trade`), gear (`GEAR_SLOTS`, `wear`, `leadFoeResistance`, `tierUpGear`, `forgeGear`, `temperGear`, `craftGear`), runes (`runecraftGear`), targets (`nextTarget`) |
| `decide.ts` (09) | `Phase`, `Plan`, `newPlan`, `Decision`, `CampaignRun`, `RouteTally`, `roleOf`, `setVanguard`, `planOf`, `walk`, `walking`, `decide`, `afterBattle`, `takenTargets`, `takenSites`, `GuardChoice`, `SWAP_LEVELS`, `canReinforce`, `promotedIndex`, `weakestIndex`, `byId`, `guardChoice`, `decideGuard`, `AFTER_BATTLE` | record, battle (types), targets, hall (`FILL_BEFORE_THREAT`, `hallErrand`, `GUARD_MIN_SIZE`, `canHire`), gear (`forgeErrand`, `leadFoeResistance`) |
| `run.ts` (09) | `startCampaign`, `yieldValue`, `tally`, `tallyRoute`, `GENERATION_THREAT`, `countGeneration`, `fightAt`, `wipe`, `meanLevel`, `strongestParty`, `carryOut`, `takeDays`, `besideOthersMonsters`, `needsDecision`, `IDLE_DAYS`, `advanceLimit`, `vanguardTallies`, `finishCampaign`, `nearSourceWorld`, `campaignGame`, `waitingIncome`, `runCampaign`, `playRound` | battle, record, decide, hall, facilities, targets, gear |
| `scripts/simulate.ts` (stays) | the file header, `parsePlans`, `positiveInt`, `policyName`, `weapon`, `encounterId`, `SINGLE_BATTLE_FLAGS`, `parseArgs`, `battleParty`, `kitLabel`, `runBattle`, `kittedFighterRow`, the summary and reporting (`Summary` to `printTechniques`), `main` and `if (import.meta.main) main()` | battle, record, hall, gear, run (and buying for `Trade` if `tradeLine` needs it) |

(`run.ts` row, plainly: `startCampaign` moves with the run, not with `decide.ts`, because it calls `campaignGame`; `meanLevel` goes with its only user `strongestParty`.)

Rules that keep the graph acyclic and load-safe (copied from the index):

- The import graph is battle → record → {buying, hall, gear → runes, targets} → facilities → decide → run → `simulate.ts`, edges only pointing up; no campaign module ever imports `scripts/simulate.ts`. `kittedFighterRow` stays in `simulate.ts` because it calls `parseArgs`.
- No module-level mutable state exists (no top-level `let`, counters or RNG streams; every stream is made inside a function). Load-time values (`NEAR_SOURCE`'s `earlyHex`, `UNUSED_RUNES` from `RUNE_ORDER`, `NEVER_SOLD`, `AFTER_BATTLE`) only read their own module or `src/`, so they stay with their inputs as mapped. Only `simulate.ts` runs anything at load (`if (import.meta.main) main()`).
- Callers outside the file import from the new module directly; `simulate.ts` re-exports nothing. Callers: `scripts/simulate.test.ts` (its import block at the top, about lines 1 to 140) and `scripts/forecastCost.ts` (`raisedParty` moves to `battle.ts`, `parseArgs` stays).
- The `+export` additions above are the only declaration-line edits; `tsc` (`noUnusedLocals`) tells which `src/` imports each file still needs.

Shared constraints, restated:

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored).
- Node 26 prefix on every command: `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Long commands through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 09 engineer" --timeout <s> -- <cmd>`).
- Never edit `GUARD_EVENTS_SHA256` or the fixture records in `scripts/simulate.test.ts`; nothing moves play. No campaign simulations beyond the one-campaign smoke run below; never two simulations at once.
- `tsc` is the lint: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (`import type` for types), explicit `.ts` extensions on imports.
- One commit, `Refactor change cost step 09: split decide.ts and run.ts`, no attribution lines, files staged by path. Do not push.

## 3. Dependencies and prerequisites

- Step 08 done: `scripts/campaign/{battle,record,buying,hall,gear,runes,targets,facilities}.ts` exist with the declarations and `+export`s above; `scripts/simulate.ts` imports from them. (Existing code once 08 is committed; check with `ls scripts/campaign`.)
- Step 04's commit hash (from the index table): the base for the moved-code check.
- No blockers.

## 4. Scope and implementation guidance

Paths: `scripts/simulate.ts` (inspected), new `scripts/campaign/decide.ts` and `scripts/campaign/run.ts`, `scripts/simulate.test.ts` (import block only).

1. Create `scripts/campaign/decide.ts`: a one- or two-line header comment (what it holds: each party's plan and the vanguard's and guards' choice of what to do next), the imports, then the `decide.ts` declarations cut from `simulate.ts` in their source order (from `Phase` to `AFTER_BATTLE`), each with its leading comments.
2. Create `scripts/campaign/run.ts`: a header comment (playing a campaign out: decisions carried out, fights, wipes, the days, the tallies, starting and finishing a campaign), the imports, then the `run.ts` declarations in source order.
   - `startCampaign` sits among the decide declarations in the source (between `setVanguard` and `planOf`) but goes to `run.ts`, because it calls `campaignGame`. Put it in `run.ts` keeping its relative order with the other run declarations (first).
   - `meanLevel` sits beside where `lowestLevel` was (step 05 moved `lowestLevel` to `record.ts` and left `meanLevel` in `simulate.ts`); it goes to `run.ts` with its only user `strongestParty`, unchanged (no `export` needed).
3. Add `export` only where another module needs a declaration and it lacks one; per the C2 map none of the 09 declarations needs `+export` beyond what `tsc` demands (if `tsc` reports a non-exported name used across modules, adding `export` is allowed and is the only permitted declaration-line edit; record it).
4. `scripts/simulate.ts`: delete the moved code; fix its import lines (it imports `runCampaign`, `tally` if still used, etc. from `./campaign/run.ts`; drop `src/` imports `tsc` reports unused). Keep the `if (import.meta.main) main()` line last.
5. `scripts/simulate.test.ts`: repoint the import block so each name comes from its module (`./campaign/decide.ts`, `./campaign/run.ts`, the earlier modules, or `./simulate.ts` for what stays). Change nothing below the import block.
6. Confirm `simulate.ts` holds only the "stays" row: it should be about 1,000 lines (`wc -l scripts/simulate.ts`), and
   `grep -nE '^(export )?(function|const|type|interface|class) (Phase|Plan|newPlan|Decision|CampaignRun|RouteTally|roleOf|setVanguard|startCampaign|planOf|walk|walking|decide|afterBattle|takenTargets|takenSites|GuardChoice|SWAP_LEVELS|canReinforce|promotedIndex|weakestIndex|byId|guardChoice|decideGuard|AFTER_BATTLE|yieldValue|tally|tallyRoute|GENERATION_THREAT|countGeneration|fightAt|wipe|meanLevel|strongestParty|carryOut|takeDays|besideOthersMonsters|needsDecision|IDLE_DAYS|advanceLimit|vanguardTallies|finishCampaign|nearSourceWorld|campaignGame|waitingIncome|runCampaign|playRound|lowestLevel|hallCap|visitFacilities|nextTarget|forgeGear|runecraftGear|buyAndRaise|CampaignRecord|CliArgs|fight)\b' scripts/simulate.ts`
   prints nothing. (A local `const tally = new Tally()` inside `main` is indented, so the anchored pattern skips it.)

Exclusions: no renames, no reordering inside a declaration, no comment edits in moved code (R6 does not apply to moved code), no re-exports from `simulate.ts`, no doc updates (step 10 does them).

## 5. Verification

Contract C3 (copied from the index): [`moved-code-check.mjs`](moved-code-check.mjs) in this folder compares every top-level declaration of `scripts/simulate.ts` at a base commit with the declaration of the same name now in `scripts/simulate.ts` or `scripts/campaign/*.ts`, text and preceding comments, ignoring a leading `export `. Run from the repository root with the commit before the step: `PATH=/opt/homebrew/opt/node@26/bin:$PATH node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <base>`. Expected: `ok: … declarations unchanged …` and exit 0. Base for steps 05 to 09: step 04's commit (one base for every split step, so the check is cumulative).

In order:

1. `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run typecheck`: clean.
2. Moved-code check with step 04's commit as base: `ok`, exit 0, every declaration accounted for (no `lost`, `duplicated`, `changed`, `comment changed` or `new` lines).
3. Guard: `runlog run --label "step 09 guard" --timeout 600 -- npx vitest run scripts/simulate.test.ts`: all pass, hash and records unchanged (about 1.5 min).
4. `runlog run --label "step 09 npm test" --timeout 600 -- npm test`: green (about 2 min).
5. Smoke, `main` end to end (seconds each; run one after the other):
   - `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 1 --seed 1 --parties 1 --ready-level 7 --near-source --log none`
   - `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --battles 5 --seed 1 --log none`
   Both exit 0 and print their summaries.
6. The grep in section 4, item 6, prints nothing; `wc -l scripts/simulate.ts` is about 1,000.

## 6. Completion criteria

- [ ] `scripts/campaign/decide.ts` and `run.ts` hold exactly their C2 declarations, byte-identical; `simulate.ts` holds only the "stays" row.
- [ ] No campaign module imports `scripts/simulate.ts`; edges follow the C2 graph.
- [ ] Typecheck clean; moved-code check `ok`; guard unchanged; `npm test` green; both smoke runs exit 0 (runlog IDs recorded below).
- [ ] One commit `Refactor change cost step 09: split decide.ts and run.ts`; index row 09 set to done with the hash.
- [ ] Handoff for step 10: the final module list and `wc -l` of each file recorded below.

## 7. Execution record

- Moved by script (declaration chunks cut whole, imports regenerated from usage then pruned by `tsc`); no `+export` needed. `simulate.test.ts` import block only repointed.
- Checks: typecheck clean; moved-code check against b240c90: `ok: 172 declarations unchanged across 11 files`; guard runlog #871 (276 pass, hash and records unchanged); `npm test` runlog #872 (3210 pass); smoke `--battles 20 --seed 1` #873 exit 0, tiny campaign (`--battles 2 --ready-level 7 --near-source`) #874 exit 0. The section 4 grep prints nothing.
- Handoff for step 10, `wc -l`: simulate.ts 978; campaign/ battle 131, record 244, buying 72, hall 130, gear 379, runes 130, targets 146, facilities 194, decide 562, run 559.
