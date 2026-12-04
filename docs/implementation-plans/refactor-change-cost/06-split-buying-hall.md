# Step 06: split out `scripts/campaign/buying.ts` and `hall.ts` (R1)

Index: [index.md](index.md) · Design: [R1 in refactor-change-cost.md](../../designs/refactor-change-cost.md#r1-split-scriptssimulatets-by-errand) · Log: [log.md](log.md)

## 1. Objective

Move the campaign player's buying (`purchasable`, `buyAndRaise`, `Trade`) and guild-hall errand (hall level, recruits, guards) out of `scripts/simulate.ts` into two new modules, `scripts/campaign/buying.ts` and `scripts/campaign/hall.ts`, without changing any moved code. After this step an agent changing what the campaign buys or how it hires reads about 190 lines instead of `simulate.ts`.

## 2. Requirements and context

- R1 (design): split `simulate.ts` by errand; **move code without changing it**; no new abstraction. Each move is verified by the refactor guard's hash on its own.
- Behaviour-preserving: no campaign or battle outcome moves. The guard in `scripts/simulate.test.ts` (`GUARD_EVENTS_SHA256` and the fixture records) must pass unchanged; never edit or re-record it.
- R6: code moved by R1 stays byte-identical, stage/step references in its comments included. Only the new file header comments you write follow the convention (state the rule, never the plan step).

Shared constraints (restated from the index):

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored; lockfiles match).
- Commands use the prefix `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Run long commands through `runlog`: `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 06 engineer" --timeout <s> -- <cmd>`.
- No simulator campaign runs (nothing moves play); never two simulations at once.
- `tsc` is the lint: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (`import type` for types), explicit `.ts` extensions on imports. No `strict` in tsconfig.
- One commit at the end: `Refactor change cost step 06: split buying and hall out of the simulator`, no attribution lines, files staged by path. Do not push.

## 3. Dependencies and prerequisites

- **Step 04 (done before this):** C1. `src/game/tradingPost.ts` exports
  ```ts
  /** Gold a unit of `material` costs to buy now: `MATERIAL_PRICE` for a `POST_MATERIALS` one, else `GOOD_PRICE` for a good the Market Hall lists (`goodsForSale`), else null. */
  export function unitPrice(world: WorldState, material: Material): number | null
  ```
  `scripts/simulate.ts` has no `unitPrice` of its own; `purchasable` and `buyAndRaise` already call the imported one. `buying.ts` therefore imports `unitPrice` from `../../src/game/tradingPost.ts`.
- **Step 05 (done before this):** these modules already exist in `scripts/campaign/` (C2 rows, unchanged):

  | Module (step) | Declarations | Imports from other modules |
  | --- | --- | --- |
  | `battle.ts` (05) | `PlayerKit`, `CliArgs`, `playerPlan`, `LoggedEvent`, `startingParty` +export, `fight` +export, `raisedParty`, `encounterLeadResistance` | none (src only) |
  | `record.ts` (05) | `CAMPAIGN_SEED_STEP`, `MAX_CAMPAIGN_DAYS`, `SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `CampaignOutcome`, `CampaignRecord`, `Role`, `LEVEL_MARKS`, `LevelMark`, `KitRole`, `KIT_ROLES` +export, `KIT_ROLE`, `kitRole`, `ExpectedKit`, `EXPECTED_KIT`, `expectedKit`, `KitNote`, `kitNote`, `noteMarks`, `runesWorn`, `Campaign`, `lowestLevel` +export, `socketsFilled` +export | battle (`type LoggedEvent`) |

- **Base commit for the moved-code check:** step 04's commit (read it from the index's task table). It is the same base for every split step, so the check is cumulative over steps 05 and 06.
- No blockers.

## 4. Scope and implementation guidance

### What moves (C2 rows, unchanged)

| Module (step) | Declarations | Imports from other modules |
| --- | --- | --- |
| `buying.ts` (06) | `purchasable`, `buyAndRaise`, `Trade` | none (src only; `unitPrice` from `tradingPost.ts`) |
| `hall.ts` (06) | `HALL_FOR_PARTIES`, `hallCap`, `GUARD_MIN_SIZE`, `heroesForGuard`, `canHire` +export, `guardWanted`, `FILL_BEFORE_THREAT`, `hallErrand`, `hire`, `visitGuildHall`, `formGuard` | buying (`purchasable`, `buyAndRaise`, `type Trade`), battle (`type CliArgs`, `playerPlan`) |

In `scripts/simulate.ts` (inspected at aa62db0) these sit together after `Campaign`: `HALL_FOR_PARTIES` through `formGuard` (about lines 671 to 787), then the buying block (`purchasable`, `buyAndRaise`, `Trade`, about lines 796 to 866 after step 04 removed `unitPrice`). `lowestLevel` and `meanLevel` sit among the hall declarations at aa62db0; `lowestLevel` already left with step 05 (to `record.ts`) and `meanLevel` stays in `simulate.ts` until step 09 (`run.ts`), so leave `meanLevel` where it is.

### Procedure

1. Create `scripts/campaign/buying.ts` and `scripts/campaign/hall.ts`. Each starts with a short header comment (a line or two: what errand the module holds, e.g. "Buying what the stock lacks at the trading post, for the campaign player's buildings"), then import lines, then the declarations.
2. Move each listed declaration **byte-identical**, with its JSDoc and any line comments directly above it, in its original relative order. The only declaration-line edit allowed is the `export` keyword marked `+export` (`canHire`). Do not reformat, rename, reorder parameters or rewrite comments (stage references stay).
3. Imports: `buying.ts` imports only from `src/` (e.g. `shortfall`, `POST_MATERIALS`, `atEncampment` from `buildings.ts`; `buyMaterial`, `buyGood`, `unitPrice` from `tradingPost.ts`; the types it names); `hall.ts` imports `purchasable`, `buyAndRaise` and `type Trade` from `./buying.ts`, `type CliArgs` and `playerPlan` from `./battle.ts`, plus `src/` imports. Let `tsc` tell you exactly which `src/` names each file needs.
4. `scripts/simulate.ts`: delete the moved declarations; add imports of what it still uses from the new modules (the summary's `hallCap` at least, and whatever else `tsc` reports); remove `src/` imports it no longer uses (`noUnusedLocals` lists them). No other edit.
5. Callers: repoint `scripts/simulate.test.ts`'s import block (top of file, about lines 1 to 140) so names now in `buying.ts` / `hall.ts` (`visitGuildHall`, `formGuard`, `GUARD_MIN_SIZE`, `purchasable`, `buyAndRaise`, `hallCap`, `hallErrand`, `FILL_BEFORE_THREAT`, `type Trade`, … whatever it imports) come from `./campaign/buying.ts` and `./campaign/hall.ts`. Import lines only. `scripts/forecastCost.ts` needs nothing for this step.

### Invariants (copied from the index)

- The import graph is battle → record → {buying, hall, gear → runes, targets} → facilities → decide → run → `simulate.ts`, edges only pointing up; no campaign module ever imports `scripts/simulate.ts`. `kittedFighterRow` stays in `simulate.ts` because it calls `parseArgs`.
- No module-level mutable state exists (no top-level `let`, counters or RNG streams; every stream is made inside a function). Load-time values (`NEAR_SOURCE`'s `earlyHex`, `UNUSED_RUNES` from `RUNE_ORDER`, `NEVER_SOLD`, `AFTER_BATTLE`) only read their own module or `src/`, so they stay with their inputs as mapped. Only `simulate.ts` runs anything at load (`if (import.meta.main) main()`).
- Callers outside the file import from the new module directly; `simulate.ts` re-exports nothing. Callers: `scripts/simulate.test.ts` (its import block at the top, about lines 1 to 140) and `scripts/forecastCost.ts` (`raisedParty` moves to `battle.ts`, `parseArgs` stays).
- The `+export` additions above are the only declaration-line edits; `tsc` (`noUnusedLocals`) tells which `src/` imports each file still needs.

### Exclusions

- Do not move anything not in the two rows above (gear, runes, targets, facilities, decide, run come in steps 07 to 09).
- Do not touch docs, CLAUDE.md files or `.claude/` (step 10).
- Do not change test bodies, the guard hash or fixture records.

## 5. Verification

Run in order from `/Users/ryan/personal/yomi-refactor`:

1. `PATH=/opt/homebrew/opt/node@26/bin:$PATH npx tsc` (or `npm run typecheck`): no errors.
2. C3, the moved-code check: [`moved-code-check.mjs`](moved-code-check.mjs) compares every top-level declaration of `scripts/simulate.ts` at a base commit with the declaration of the same name now in `scripts/simulate.ts` or `scripts/campaign/*.ts`, text and preceding comments, ignoring a leading `export `.
   `PATH=/opt/homebrew/opt/node@26/bin:$PATH node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <step 04 commit>`
   Expected: `ok: … declarations unchanged …` and exit 0. Any `changed`, `comment changed`, `lost`, `duplicated` or `new` line is a failure to fix (restore the original text), not to explain.
3. The refactor guard: `runlog run --label "step 06 engineer guard" --timeout 600 -- npx vitest run scripts/simulate.test.ts` passes (about 1.5 min), hash and records unchanged.
4. `runlog run --label "step 06 engineer npm test" --timeout 600 -- npm test` green (about 2 min).
5. `git diff --stat` shows only `scripts/simulate.ts`, `scripts/simulate.test.ts` (import lines only), the two new files, and the index/task file.

## 6. Completion criteria

- [ ] `scripts/campaign/buying.ts` and `scripts/campaign/hall.ts` hold exactly the declarations in their C2 rows; `simulate.ts` no longer defines them.
- [ ] Moved-code check `ok` against step 04's commit (output recorded below).
- [ ] Guard and `npm test` pass (runlog IDs recorded below).
- [ ] No campaign module imports `scripts/simulate.ts`; `simulate.test.ts` changed in its import block only.
- [ ] Committed as `Refactor change cost step 06: split buying and hall out of the simulator`; the index's row 06 set to `done` with the commit hash.

## 7. Execution record


- Created `scripts/campaign/buying.ts` (`purchasable`, `buyAndRaise`, `Trade`) and `hall.ts` (hall declarations, `canHire` +export), moved byte-identical; `meanLevel` left in `simulate.ts`. `simulate.ts` imports `hallCap` and the names it still calls; unused `src/` imports removed. `simulate.test.ts`: import lines only.
- `tsc`: clean. Moved-code check against b240c90: `ok: 172 declarations unchanged across 5 files`.
- Guard (`vitest run scripts/simulate.test.ts`): runlog #865, 276 passed. `npm test`: runlog #866, 3210 passed.
- No deviations.
