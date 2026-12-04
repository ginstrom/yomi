# Implementation plan: refactor for cheaper common changes

Source design: [docs/designs/refactor-change-cost.md](../../designs/refactor-change-cost.md) (approved 2026-12-04, committed at aa62db0). Feature record: [docs/features/refactor-change-cost.md](../../features/refactor-change-cost.md). History and measurements: [log.md](log.md).

Six maintainability fixes (R1 to R6), every one **behaviour-preserving**: no campaign or battle outcome moves, and the refactor guard's hash and records in `scripts/simulate.test.ts` stay exactly as they are (never re-record the fixture in this plan).

## Shared constraints (every step)

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. It has an APFS clone of the main repo's `node_modules` (gitignored). Keep it; a symlink breaks the jsdom scene tests (`vitest-canvas-mock`). If missing: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules`.
- Commands use the Node 26 prefix `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Run long commands through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step> <role>" --timeout <s> -- <cmd>`).
- Verification, in this order, every step: `npx vitest run scripts/simulate.test.ts` (about 1.5 min; `--timeout 600`) passes with the guard's hash and records unchanged, then `npm test` (`tsc && vitest run`, about 2 min; `--timeout 600`) green. Never edit `GUARD_EVENTS_SHA256` or the fixture records.
- No simulator campaign runs are needed (nothing moves play). Never run two simulations at once.
- Each step ends with one commit on this branch: message `Refactor change cost step NN: <title>`, no attribution lines, files staged by path. Do not push.
- R6 convention: a comment states the rule and why, never the plan step (no "stage 13", "step 04", "trial B" in new or rewritten comments). Code moved by R1 (steps 05 to 09) stays byte-identical, stage references included.
- `tsc` is the lint (`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`: `import type` for types; imports carry explicit `.ts` extensions). The tsconfig has no `strict`, so `strictNullChecks` is off.

## Tasks

| Step | File | Outcome | Depends on | Tier, wall time | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | [01-magic-items-test.md](01-magic-items-test.md) | R3: a test fails when an item a reward, the starting kit or a bandit role uses does not resolve by its id | — | sonnet, 20 min | done 5002702 |
| 02 | [02-dice-rng-required.md](02-dice-rng-required.md) | R5: the five dice functions take a required `rng` | — | sonnet, 10 min | done 97e5aaa |
| 03 | [03-schema-shape-tests.md](03-schema-shape-tests.md) | R2: `tsc` fails when an event's or save type's top-level keys change without the listed keys (beside the version) changing | — | sonnet, 40 min | done f293e24 |
| 04 | [04-one-material-price.md](04-one-material-price.md) | R4 (+R6 for its comments): `unitPrice` in `tradingPost.ts`, used by the buy functions, the Goods view and the simulator, which records the stock's real drop in gold | — | sonnet, 35 min | done b240c90 |
| 05 | [05-split-battle-record.md](05-split-battle-record.md) | R1: `scripts/campaign/battle.ts` and `record.ts` | 04 | sonnet, 30 min | done e350a74 |
| 06 | [06-split-buying-hall.md](06-split-buying-hall.md) | R1: `scripts/campaign/buying.ts` and `hall.ts` | 05 | sonnet, 20 min | done 2d29d68 |
| 07 | [07-split-gear-runes.md](07-split-gear-runes.md) | R1: `scripts/campaign/gear.ts` and `runes.ts` | 06 | sonnet, 30 min | done 7df8df1 |
| 08 | [08-split-targets-facilities.md](08-split-targets-facilities.md) | R1: `scripts/campaign/targets.ts` and `facilities.ts` | 07 | sonnet, 25 min | done cc56248 |
| 09 | [09-split-decide-run.md](09-split-decide-run.md) | R1: `scripts/campaign/decide.ts` and `run.ts` | 08 | sonnet, 40 min | done c8c9142 |
| 10 | [10-docs-and-convention.md](10-docs-and-convention.md) | R1's docs and R6's convention line | 09 | sonnet, 25 min | done 350b3ca |

Wall times are base estimates including the two verification runs (about 4 min); apply the feature's wall-time factor. Tiers: every step's shape is decided here, so all are mechanical; escalate to opus only if a step's verification fails for a reason the task file does not explain.

## Execution order

Strictly sequential: 01, 02, 03, 04, 05 … 10. Steps 01 to 03 are independent of each other and of 04, but each runs `npm test` and commits on one branch, so they are not run in parallel. Step 04 must precede the split because it edits `buyAndRaise` and `purchasable` in `scripts/simulate.ts`. Steps 05 to 09 each depend on the previous one's modules. Integration checkpoint: step 09's `npm test`, then step 10's.

## Requirement map

| Design | Steps |
| --- | --- |
| R1 split `simulate.ts` by errand, docs updated | 05, 06, 07, 08, 09 (moves), 10 (docs) |
| R2 event and save shapes force a version bump | 03 |
| R3 unlisted enchanted items fail a test | 01 |
| R4 one price for a material | 04 |
| R5 dice functions require an RNG | 02 |
| R6 comments state the rule | 04 (its comments), 10 (convention line, `scripts/CLAUDE.md`) |

## Cross-step contracts

### C1. `unitPrice` (produced by 04, consumed by 05 to 09 as already-moved code)

```ts
// src/game/tradingPost.ts
/** Gold a unit of `material` costs to buy now: `MATERIAL_PRICE` for a `POST_MATERIALS` one, else `GOOD_PRICE` for a good the Market Hall lists (`goodsForSale`), else null. */
export function unitPrice(world: WorldState, material: Material): number | null
```

After step 04, `scripts/simulate.ts` has no `unitPrice` of its own; `purchasable` and `buyAndRaise` import it from `../src/game/tradingPost.ts`.

### C2. The R1 module map (steps 05 to 09)

New directory `scripts/campaign/`. Every declaration below moves **byte-identical** from `scripts/simulate.ts` (its JSDoc and line comments with it), in its original relative order; only import lines, `export` keywords marked `+export`, and a short header comment at the top of each new file are new. Nothing else in `simulate.ts` changes except its import lines.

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

Rules that keep the graph acyclic and load-safe:

- The import graph is battle → record → {buying, hall, gear → runes, targets} → facilities → decide → run → `simulate.ts`, edges only pointing up; no campaign module ever imports `scripts/simulate.ts`. `kittedFighterRow` stays in `simulate.ts` because it calls `parseArgs`.
- No module-level mutable state exists (no top-level `let`, counters or RNG streams; every stream is made inside a function). Load-time values (`NEAR_SOURCE`'s `earlyHex`, `UNUSED_RUNES` from `RUNE_ORDER`, `NEVER_SOLD`, `AFTER_BATTLE`) only read their own module or `src/`, so they stay with their inputs as mapped. Only `simulate.ts` runs anything at load (`if (import.meta.main) main()`).
- Callers outside the file import from the new module directly; `simulate.ts` re-exports nothing. Callers: `scripts/simulate.test.ts` (its import block at the top, about lines 1 to 140) and `scripts/forecastCost.ts` (`raisedParty` moves to `battle.ts`, `parseArgs` stays).
- The `+export` additions above are the only declaration-line edits; `tsc` (`noUnusedLocals`) tells which `src/` imports each file still needs.

### C3. The moved-code check (steps 05 to 09)

[`moved-code-check.mjs`](moved-code-check.mjs) in this folder compares every top-level declaration of `scripts/simulate.ts` at a base commit with the declaration of the same name now in `scripts/simulate.ts` or `scripts/campaign/*.ts`, text and preceding comments, ignoring a leading `export `. Run from the repository root with the commit before the step: `PATH=/opt/homebrew/opt/node@26/bin:$PATH node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <base>`. Expected: `ok: … declarations unchanged …` and exit 0. Base for steps 05 to 09: step 04's commit (one base for every split step, so the check is cumulative).

### C4. The shape-test pattern (step 03)

Verified against this repo's TypeScript 6.0.3 and tsconfig (an added optional field on `UnitDownEvent` and a removed key from `end_turn` each fail `tsc` naming the event). The full pattern is in step 03's task file; files live under `src/` as `*.test.ts`, so both `tsc` (tsconfig `include: ["src", "scripts", "e2e"]`) and vitest's `domain` project cover them.

## Completion criteria

- All ten steps done and committed; `npm test` green at the last commit; the guard's hash and records unchanged throughout (`git diff aa62db0 -- scripts/simulate.test.ts` shows import lines and the removed version pins only, no fixture change).
- `scripts/simulate.ts` holds only the command line, single battles, `kittedFighterRow`, the summary and `main`; the campaign player is in `scripts/campaign/`.
- `scripts/claudeMd.test.ts` passes (sizes, and every named path and constant exists).

## Open questions

None. Departures from the design, recorded so a reviewer sees them:

- R1: the shared battle pieces (`CliArgs`, `playerPlan`, `fight`, `startingParty`, `raisedParty`, `encounterLeadResistance`) move to `scripts/campaign/battle.ts` rather than staying in `simulate.ts`, because the campaign player calls them and leaving them would make an import cycle. Modules are named `record`, `battle`, `buying`, `hall`, `gear`, `runes`, `targets`, `facilities`, `decide`, `run` (the design's "e.g." list, with `routing` split into `targets` and `decide`, and the record and battle modules added).
- R2: the `SAVE_VERSION` pin in `src/game/save.test.ts` ("is version 37 …") is also replaced by the new save-shape test, as the four `LOG_SCHEMA_VERSION` pins are.
- R4: one price per material means a partner's good that the post also sells (Millbrook's timber, Saltmere's salt) costs `MATERIAL_PRICE` when bought as a good; today `MATERIAL_PRICE` and `GOOD_PRICE` are both 3, so nothing moves.

## For implementers

Update your step's Status and commit hash in the table above (keep the index short). Record evidence (runlog IDs, the guard result, the moved-code check output), deviations and blockers in your task file's Execution record; anything the plan as a whole accumulates goes in [log.md](log.md).
