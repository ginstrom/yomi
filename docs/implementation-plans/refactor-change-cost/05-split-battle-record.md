# Step 05: split out `scripts/campaign/battle.ts` and `record.ts`

[Index](index.md) · [Design](../../designs/refactor-change-cost.md), R1 · Tier sonnet, about 30 min.

## 1. Objective

First move of R1 (split `scripts/simulate.ts` by errand). Create `scripts/campaign/battle.ts` (the run's arguments and how one battle is fought, shared by single battles and campaigns) and `scripts/campaign/record.ts` (the campaign's constants, its record and kit notes). These are the leaves every later campaign module imports. Behaviour does not change: code moves byte-identical.

## 2. Requirements and context

- R1 (design): "move code without changing it. Put the campaign player into modules named after errands … leave `simulate.ts` with the command line and the summary. No new abstraction." Verify after each move with `npx vitest run scripts/simulate.test.ts` (the hash stays the same), then `npm test`.
- R6: code moved by R1 stays byte-identical, stage references in comments included. Do not rewrite moved comments.
- Departure recorded in the index: the shared battle pieces move to `battle.ts` rather than staying in `simulate.ts`, because the campaign player calls them and leaving them would make an import cycle.

### C2 rows for this step (copied from the index)

Every declaration below moves **byte-identical** from `scripts/simulate.ts` (its JSDoc and line comments with it), in its original relative order; only import lines, `export` keywords marked `+export`, and a short header comment at the top of each new file are new. Nothing else in `simulate.ts` changes except its import lines.

| Module (step) | Declarations | Imports from other modules |
| --- | --- | --- |
| `battle.ts` (05) | `PlayerKit`, `CliArgs`, `playerPlan`, `LoggedEvent`, `startingParty` +export, `fight` +export, `raisedParty`, `encounterLeadResistance` | none (src only) |
| `record.ts` (05) | `CAMPAIGN_SEED_STEP`, `MAX_CAMPAIGN_DAYS`, `SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `CampaignOutcome`, `CampaignRecord`, `Role`, `LEVEL_MARKS`, `LevelMark`, `KitRole`, `KIT_ROLES` +export, `KIT_ROLE`, `kitRole`, `ExpectedKit`, `EXPECTED_KIT`, `expectedKit`, `KitNote`, `kitNote`, `noteMarks`, `runesWorn`, `Campaign`, `lowestLevel` +export, `socketsFilled` +export | battle (`type LoggedEvent`) |

Rules that keep the graph acyclic and load-safe (copied from the index):

- The import graph is battle → record → {buying, hall, gear → runes, targets} → facilities → decide → run → `simulate.ts`, edges only pointing up; no campaign module ever imports `scripts/simulate.ts`. `kittedFighterRow` stays in `simulate.ts` because it calls `parseArgs`.
- No module-level mutable state exists (no top-level `let`, counters or RNG streams; every stream is made inside a function). Load-time values (`NEAR_SOURCE`'s `earlyHex`, `UNUSED_RUNES` from `RUNE_ORDER`, `NEVER_SOLD`, `AFTER_BATTLE`) only read their own module or `src/`, so they stay with their inputs as mapped. Only `simulate.ts` runs anything at load (`if (import.meta.main) main()`).
- Callers outside the file import from the new module directly; `simulate.ts` re-exports nothing. Callers: `scripts/simulate.test.ts` (its import block at the top, about lines 1 to 140) and `scripts/forecastCost.ts` (`raisedParty` moves to `battle.ts`, `parseArgs` stays).
- The `+export` additions above are the only declaration-line edits; `tsc` (`noUnusedLocals`) tells which `src/` imports each file still needs.

### C3: the moved-code check (copied from the index)

[`moved-code-check.mjs`](moved-code-check.mjs) in this folder compares every top-level declaration of `scripts/simulate.ts` at a base commit with the declaration of the same name now in `scripts/simulate.ts` or `scripts/campaign/*.ts`, text and preceding comments, ignoring a leading `export `. Run from the repository root with the commit before the step: `PATH=/opt/homebrew/opt/node@26/bin:$PATH node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <base>`. Expected: `ok: … declarations unchanged …` and exit 0. Base for steps 05 to 09: step 04's commit (one base for every split step, so the check is cumulative).

### Shared constraints (restated)

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored).
- Commands use the prefix `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; run long ones through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 05 engineer" --timeout <s> -- <cmd>`).
- Never edit `GUARD_EVENTS_SHA256` or the fixture records in `scripts/simulate.test.ts`; no simulator campaign runs.
- `tsc` is the lint: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (`import type` for types), explicit `.ts` extensions on imports. No `strict`.
- One commit: `Refactor change cost step 05: battle and record modules`, no attribution lines, files staged by path. Do not push.

## 3. Dependencies and prerequisites

- Step 04 done: `scripts/simulate.ts` has no `unitPrice` of its own (it imports `unitPrice` from `../src/game/tradingPost.ts`). Step 04's commit hash is the moved-code check's base (`git log --oneline -1 --grep "step 04"`).
- No module from later steps exists yet; this step creates `scripts/campaign/`.
- Skills: none of `.claude/skills/yomi-add-content/` apply. `scripts/CLAUDE.md` is loaded when working in `scripts/`; its doc update is step 10's, not this step's.

## 4. Scope and implementation guidance

Inspected paths: `scripts/simulate.ts` (at aa62db0: `PlayerKit` at about line 127 to `encounterLeadResistance` at about 416; `CAMPAIGN_SEED_STEP` at about 445 to `Campaign` at about 669; `lowestLevel` at about 679; `socketsFilled` at about 2407; line numbers shift slightly after step 04), `scripts/simulate.test.ts`, `scripts/forecastCost.ts` (line 26 imports `parseArgs` and `raisedParty`).

Procedure:

1. Create `scripts/campaign/battle.ts`. Start it with a 2 to 4 line header comment saying what the module is (the run's arguments, `CliArgs`, and how one battle is fought for single battles and campaigns alike). Then cut each `battle.ts` declaration from `simulate.ts`, together with the comments directly before it, and paste them in their original relative order. Add `export` to `startingParty` and `fight` (the only edits to declaration lines).
2. Create `scripts/campaign/record.ts` the same way: header comment (the campaign's constants, its record, and the kit notes it keeps), then the `record.ts` declarations in original relative order. `lowestLevel` and `socketsFilled` sit apart from the main block in the source; place them in the new file by their original relative order too. Add `export` to `KIT_ROLES`, `lowestLevel` and `socketsFilled`. Leave `meanLevel` (next to `lowestLevel`) in `simulate.ts`; it moves with `strongestParty` in step 09.
3. Add imports to the new files: `src/` imports copied from `simulate.ts`'s import block as each needs (paths become `../../src/...`), and `record.ts` imports `type LoggedEvent` from `./battle.ts`. Neither file imports `scripts/simulate.ts`.
4. In `simulate.ts`, import what it still uses from `./campaign/battle.ts` and `./campaign/record.ts`, and drop `src/` imports it no longer uses (`npm run typecheck` names them).
5. Repoint callers: in `scripts/simulate.test.ts`'s import block, import the moved names from `./campaign/battle.ts` or `./campaign/record.ts` instead of `./simulate.ts`; in `scripts/forecastCost.ts`, import `raisedParty` from `./campaign/battle.ts` (keep `parseArgs as parseSimulateArgs` from `./simulate.ts`). Do not add re-exports to `simulate.ts`.

Exclusions: no rewording of moved code or comments, no reordering inside a declaration, no new helpers, no doc changes (step 10).

## 5. Verification

In this order:

1. `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run typecheck`: clean.
2. Moved-code check with step 04's commit as base: `PATH=/opt/homebrew/opt/node@26/bin:$PATH node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <step-04-commit>`: `ok: … declarations unchanged …`, exit 0.
3. Refactor guard: `runlog run --label "step 05 engineer guard" --timeout 600 -- npx vitest run scripts/simulate.test.ts` (about 1.5 min): passes, hash and records unchanged.
4. `runlog run --label "step 05 engineer npm test" --timeout 600 -- npm test` (about 2 min): green.
5. Commit.

## 6. Completion criteria

- [ ] `scripts/campaign/battle.ts` and `scripts/campaign/record.ts` exist with exactly the declarations above; `simulate.ts` no longer holds them.
- [ ] No campaign module imports `scripts/simulate.ts`; `simulate.ts` re-exports nothing.
- [ ] Typecheck clean, moved-code check `ok`, guard test passing unchanged, `npm test` green (runlog IDs recorded below).
- [ ] Committed as `Refactor change cost step 05: battle and record modules`; index row 05 set to done with the commit hash.

## 7. Execution record

- Created `scripts/campaign/battle.ts` and `record.ts` by moving the C2 declarations byte-identical; `+export` on `startingParty`, `fight`, `KIT_ROLES`, `lowestLevel`, `socketsFilled`. `simulate.ts`, `simulate.test.ts` (import block only) and `forecastCost.ts` repointed; no re-exports.
- Typecheck clean. Moved-code check (base b240c90): `ok: 172 declarations unchanged across 3 files`, exit 0.
- Guard `npx vitest run scripts/simulate.test.ts`: runlog #863, 276 passed, hash and records untouched. `npm test`: runlog #864, 115 files, 3210 tests passed.
- Deviations: none.
