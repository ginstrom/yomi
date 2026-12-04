# Step 08: move the targets and facilities errands out of `simulate.ts`

Index: [index.md](index.md) · Design: [docs/designs/refactor-change-cost.md](../../designs/refactor-change-cost.md), R1 · Tier: sonnet · Wall time: about 25 min

## 1. Objective

Create `scripts/campaign/targets.ts` (where the parties go: `nextTarget` and the improve, contact and tower errands) and `scripts/campaign/facilities.ts` (the home visit's buildings and trade, `visitFacilities`) by moving their declarations out of `scripts/simulate.ts` byte-identical. No behaviour changes: the refactor guard's hash and records stay exactly as they are.

## 2. Requirements and context

- R1: `scripts/simulate.ts` (3,464 lines at aa62db0) is split by errand into `scripts/campaign/`; code moves without changing, no new abstraction. This step is the fourth of five moves (steps 05 to 09); step 10 updates the docs.
- Every declaration moves **byte-identical** (its JSDoc and line comments with it), in its original relative order. Only import lines, the `export` keywords marked `+export`, and a short header comment at the top of each new file are new. Nothing else in `simulate.ts` changes except its import lines. Stage and step references inside moved comments stay (R6: moved code is not rewritten).
- Rows of the R1 module map (index C2) for this step, copied unchanged:

| Module (step) | Declarations | Imports from other modules |
| --- | --- | --- |
| `targets.ts` (08) | `IMPROVE_ERRAND_RADIUS`, `FORT_FIRST_DAYS`, `improveErrand`, `heldThreatened` +export, `CONTACT_DETOUR`, `contactErrand`, `routeRaiders`, `TOWER_ERRAND_RADIUS`, `towerErrand`, `nextTarget` | record (`SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `lowestLevel`) |
| `facilities.ts` (08) | `materialNeeds`, `routeChoices`, `lodgeCap`, `NEVER_SOLD`, `visitFacilities` | hall (`hallCap`), buying (`buyAndRaise`, `type Trade`), gear (`GEAR_SLOTS`, `wear`, `leadFoeResistance`, `tierUpGear`, `forgeGear`, `temperGear`, `craftGear`), runes (`runecraftGear`), targets (`nextTarget`) |

- Rows of modules that already exist (steps 05 to 07) and that these import, copied unchanged:

| Module (step) | Declarations | Imports from other modules |
| --- | --- | --- |
| `record.ts` (05) | `CAMPAIGN_SEED_STEP`, `MAX_CAMPAIGN_DAYS`, `SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `CampaignOutcome`, `CampaignRecord`, `Role`, `LEVEL_MARKS`, `LevelMark`, `KitRole`, `KIT_ROLES` +export, `KIT_ROLE`, `kitRole`, `ExpectedKit`, `EXPECTED_KIT`, `expectedKit`, `KitNote`, `kitNote`, `noteMarks`, `runesWorn`, `Campaign`, `lowestLevel` +export, `socketsFilled` +export | battle (`type LoggedEvent`) |
| `buying.ts` (06) | `purchasable`, `buyAndRaise`, `Trade` | none (src only; `unitPrice` from `tradingPost.ts`) |
| `hall.ts` (06) | `HALL_FOR_PARTIES`, `hallCap`, `GUARD_MIN_SIZE`, `heroesForGuard`, `canHire` +export, `guardWanted`, `FILL_BEFORE_THREAT`, `hallErrand`, `hire`, `visitGuildHall`, `formGuard` | buying (`purchasable`, `buyAndRaise`, `type Trade`), battle (`type CliArgs`, `playerPlan`) |
| `gear.ts` (07) | `PREFERRED_MODIFIERS`, `GEAR_SLOTS` +export, `WORN_SLOTS` +export, `FORGE_SLOTS`, `HAMMER_RESISTANCE`, `leadFoeResistance`, `armourScore`, `wantsFamily`, `EXPECTED_RUNES`, `expectedGear`, `forgeChoice`, `forgeErrand`, `wear` +export, `TIER_UP_SLOTS`, `tierUpGear`, `forgeGear`, `temperGear`, `modifierRank`, `eachWantedCraft`, `craftGear`, `fieldCraft` | battle (`encounterLeadResistance`), record (`kitRole`, `expectedKit`), buying (`type Trade`) |
| `runes.ts` (07) | `RUNE_ORDER`, `nextRune`, `UNUSED_RUNES`, `unusedPair`, `exchangeForSockets`, `runecraftGear` | gear (`WORN_SLOTS`) |

- Rules that keep the graph acyclic and load-safe (index C2, unchanged):
  - The import graph is battle → record → {buying, hall, gear → runes, targets} → facilities → decide → run → `simulate.ts`, edges only pointing up; no campaign module ever imports `scripts/simulate.ts`. `kittedFighterRow` stays in `simulate.ts` because it calls `parseArgs`.
  - No module-level mutable state exists (no top-level `let`, counters or RNG streams; every stream is made inside a function). Load-time values (`NEAR_SOURCE`'s `earlyHex`, `UNUSED_RUNES` from `RUNE_ORDER`, `NEVER_SOLD`, `AFTER_BATTLE`) only read their own module or `src/`, so they stay with their inputs as mapped. Only `simulate.ts` runs anything at load (`if (import.meta.main) main()`).
  - Callers outside the file import from the new module directly; `simulate.ts` re-exports nothing. Callers: `scripts/simulate.test.ts` (its import block at the top, about lines 1 to 140) and `scripts/forecastCost.ts` (`raisedParty` moves to `battle.ts`, `parseArgs` stays).
  - The `+export` additions above are the only declaration-line edits; `tsc` (`noUnusedLocals`) tells which `src/` imports each file still needs.

Specific to this step:

- `visitFacilities`' default parameter is `target: () => MonsterLocation | null = () => nextTarget(game.world, party)`, so `facilities.ts` imports `nextTarget` from `targets.ts`; that is why both move in the same step, and `targets.ts` must not import `facilities.ts`.
- In the source the facilities block comes first: `routeChoices`, `lodgeCap`, `NEVER_SOLD`, `visitFacilities` at about lines 1388 to 1530 at aa62db0, and the targets block (`IMPROVE_ERRAND_RADIUS` to the end of `nextTarget`) at about lines 1532 to 1680; step 04 shifts these by a few lines. `materialNeeds` sits earlier, at about line 1240, between `fieldCraft` (moved in step 07) and `RUNE_ORDER` (moved in step 07), so after step 07 it is a lone declaration left near the top of the campaign code; find it by name.
- `heldThreatened` gains `export` because `decide` (moved in step 09) calls it; until step 09, `simulate.ts` imports it from `targets.ts`.

## 3. Dependencies and prerequisites

- Step 07 done and committed: `scripts/campaign/battle.ts`, `record.ts`, `buying.ts`, `hall.ts`, `gear.ts`, `runes.ts` exist with the declarations and exports in the rows above.
- Step 04's commit hash (from the index table): the base for the moved-code check, the same base every split step uses.
- `node_modules` in the worktree: if `ls node_modules` fails, `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored; the lockfiles match).
- No blockers.

## 4. Scope and implementation guidance

Paths: `scripts/simulate.ts` (inspected), new `scripts/campaign/targets.ts` and `scripts/campaign/facilities.ts`, `scripts/simulate.test.ts` (import block only).

1. Create `scripts/campaign/targets.ts`: a one- or two-line header comment (what the module is: where a party goes next, and the errands that send it out), then imports, then the targets declarations cut from `simulate.ts` in their original order, `heldThreatened` with `export` added.
2. Create `scripts/campaign/facilities.ts`: a header comment (the home visit's buildings, trade and gear upkeep), imports, then `materialNeeds`, `routeChoices`, `lodgeCap`, `NEVER_SOLD`, `visitFacilities` in their original relative order.
3. Imports: `targets.ts` from `./record.ts` and `src/`; `facilities.ts` from `./hall.ts`, `./buying.ts`, `./gear.ts`, `./runes.ts`, `./targets.ts` and `src/`. Paths into `src/` become `../../src/...`; keep explicit `.ts` extensions and `import type` for types (`verbatimModuleSyntax`).
4. `scripts/simulate.ts`: delete the moved declarations; import what the remaining code (`decide`, `carryOut` and the rest until step 09) still calls from the two new modules; drop `src/` imports nothing uses any more (`tsc` reports them).
5. `scripts/simulate.test.ts`: move the names it imports from `./simulate.ts` that now live in these modules (for example `lodgeCap`, `routeChoices`, `CONTACT_DETOUR`, `TOWER_ERRAND_RADIUS`, `contactErrand`, `routeRaiders`, `towerErrand`, and any of `visitFacilities`, `nextTarget`, `materialNeeds`, `improveErrand`, `NEVER_SOLD` it uses) to imports from `./campaign/targets.ts` and `./campaign/facilities.ts`. Change import lines only.
6. `scripts/forecastCost.ts` needs no change in this step.

Exclusions: no edits to any declaration's body or comment, no renames, no re-exports from `simulate.ts`, no docs (step 10), no fixture or `GUARD_EVENTS_SHA256` change.

## 5. Verification

All with the prefix `PATH=/opt/homebrew/opt/node@26/bin:$PATH`, long ones through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 08 engineer" --timeout <s> -- <cmd>`):

1. `npm run typecheck`: clean.
2. Moved-code check (index C3): `node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <step 04 commit>`. It compares every top-level declaration of `scripts/simulate.ts` at the base with the same-named declaration now in `scripts/simulate.ts` or `scripts/campaign/*.ts`, text and preceding comments, ignoring a leading `export `. Expected: `ok: … declarations unchanged …`, exit 0.
3. `npx vitest run scripts/simulate.test.ts` (about 1.5 min; `--timeout 600`): passes, the refactor guard's hash and records unchanged.
4. `npm test` (about 2 min; `--timeout 600`): green.
5. Check the graph by hand: `grep -n "from '" scripts/campaign/targets.ts scripts/campaign/facilities.ts` shows no `simulate.ts` import and no `targets.ts` → `facilities.ts` import.

No simulator campaign runs; never run two simulations at once.

## 6. Completion criteria

- [ ] `scripts/campaign/targets.ts` and `facilities.ts` hold exactly the declarations of their rows; `simulate.ts` no longer has them.
- [ ] Typecheck clean; moved-code check `ok`; guard test passes unchanged; `npm test` green (runlog IDs recorded).
- [ ] One commit on `refactor-change-cost`: `Refactor change cost step 08: targets and facilities modules`, files staged by path, no attribution lines, not pushed.
- [ ] Index table: step 08 status `done` and its commit hash.
- [ ] Execution record below filled in.

## 7. Execution record

- `npm run typecheck` clean. Moved-code check against b240c90: `ok: 172 declarations unchanged across 9 files`.
- `npx vitest run scripts/simulate.test.ts`: 276 passed, runlog #869 (guard hash and records untouched). `npm test`: 115 files, 3210 tests passed, runlog #870.
- Graph: `targets.ts` imports only `record.ts` and `src/`; `facilities.ts` imports `hall`, `buying`, `gear`, `runes`, `targets`; neither imports `simulate.ts`.
- `heldThreatened` was a non-exported function; `export` added. `materialNeeds` to `visitFacilities` and the targets block were each contiguous in `simulate.ts`, so they moved as two blocks. Deviations: none.
