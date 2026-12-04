# Step 07: split out `scripts/campaign/gear.ts` and `runes.ts`

Index: [index.md](index.md) · Design: [R1 in refactor-change-cost.md](../../designs/refactor-change-cost.md) · Tier: sonnet · Wall time: about 30 min

## 1. Objective

Move the campaign player's gear errands (forging, tiering up, tempering, crafting, the expected kit) into `scripts/campaign/gear.ts` and its rune errands into `scripts/campaign/runes.ts`, byte-identical, so `scripts/simulate.ts` loses about 480 lines and nothing in play moves.

## 2. Requirements and context

- R1 (design): split `scripts/simulate.ts` by errand by moving code without changing it; no new abstraction. Each move is verified on its own by the refactor guard's hash.
- Behaviour-preserving: the guard in `scripts/simulate.test.ts` (`describe('the refactor guard')`, `GUARD_EVENTS_SHA256` and the fixture records) must pass unchanged. Never edit the hash or the records.
- R6: code moved by R1 stays byte-identical, stage/step references in its comments included. Only the new files' short header comments are new prose, and they state what the module holds, never a plan step.

### The module rows (C2, copied from the index)

| Module (step) | Declarations | Imports from other modules |
| --- | --- | --- |
| `battle.ts` (05) | `PlayerKit`, `CliArgs`, `playerPlan`, `LoggedEvent`, `startingParty` +export, `fight` +export, `raisedParty`, `encounterLeadResistance` | none (src only) |
| `record.ts` (05) | `CAMPAIGN_SEED_STEP`, `MAX_CAMPAIGN_DAYS`, `SOURCE_READY_LEVEL`, `NEAR_SOURCE`, `CampaignOutcome`, `CampaignRecord`, `Role`, `LEVEL_MARKS`, `LevelMark`, `KitRole`, `KIT_ROLES` +export, `KIT_ROLE`, `kitRole`, `ExpectedKit`, `EXPECTED_KIT`, `expectedKit`, `KitNote`, `kitNote`, `noteMarks`, `runesWorn`, `Campaign`, `lowestLevel` +export, `socketsFilled` +export | battle (`type LoggedEvent`) |
| `buying.ts` (06) | `purchasable`, `buyAndRaise`, `Trade` | none (src only; `unitPrice` from `tradingPost.ts`) |
| `gear.ts` (07) | `PREFERRED_MODIFIERS`, `GEAR_SLOTS` +export, `WORN_SLOTS` +export, `FORGE_SLOTS`, `HAMMER_RESISTANCE`, `leadFoeResistance`, `armourScore`, `wantsFamily`, `EXPECTED_RUNES`, `expectedGear`, `forgeChoice`, `forgeErrand`, `wear` +export, `TIER_UP_SLOTS`, `tierUpGear`, `forgeGear`, `temperGear`, `modifierRank`, `eachWantedCraft`, `craftGear`, `fieldCraft` | battle (`encounterLeadResistance`), record (`kitRole`, `expectedKit`), buying (`type Trade`) |
| `runes.ts` (07) | `RUNE_ORDER`, `nextRune`, `UNUSED_RUNES`, `unusedPair`, `exchangeForSockets`, `runecraftGear` | gear (`WORN_SLOTS`) |

Every declaration moves **byte-identical** from `scripts/simulate.ts` (its JSDoc and line comments with it), in its original relative order; only import lines, `export` keywords marked `+export`, and a short header comment at the top of each new file are new. Nothing else in `simulate.ts` changes except its import lines.

### Rules that keep the graph acyclic and load-safe (copied from the index)

- The import graph is battle → record → {buying, hall, gear → runes, targets} → facilities → decide → run → `simulate.ts`, edges only pointing up; no campaign module ever imports `scripts/simulate.ts`. `kittedFighterRow` stays in `simulate.ts` because it calls `parseArgs`.
- No module-level mutable state exists (no top-level `let`, counters or RNG streams; every stream is made inside a function). Load-time values (`NEAR_SOURCE`'s `earlyHex`, `UNUSED_RUNES` from `RUNE_ORDER`, `NEVER_SOLD`, `AFTER_BATTLE`) only read their own module or `src/`, so they stay with their inputs as mapped. Only `simulate.ts` runs anything at load (`if (import.meta.main) main()`).
- Callers outside the file import from the new module directly; `simulate.ts` re-exports nothing. Callers: `scripts/simulate.test.ts` (its import block at the top, about lines 1 to 140) and `scripts/forecastCost.ts` (`raisedParty` moves to `battle.ts`, `parseArgs` stays).
- The `+export` additions above are the only declaration-line edits; `tsc` (`noUnusedLocals`) tells which `src/` imports each file still needs.

### Shared constraints (restated)

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored).
- Commands use the prefix `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; long ones go through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 07 engineer" --timeout <s> -- <cmd>`).
- `tsc` is the lint: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (`import type` for types), explicit `.ts` extensions on imports.
- No simulator campaign runs; never two simulations at once.
- One commit, message `Refactor change cost step 07: split gear and runes out of simulate.ts`, no attribution lines, files staged by path. Do not push.

## 3. Dependencies and prerequisites

- Step 04 done: `unitPrice` lives in `src/game/tradingPost.ts` (C1); `simulate.ts` has none of its own.
- Step 05 done: `scripts/campaign/battle.ts` and `record.ts` exist with the rows above (`encounterLeadResistance`, `kitRole`, `expectedKit` exported).
- Step 06 done: `scripts/campaign/buying.ts` (`Trade`) and `hall.ts` exist.
- Record step 04's commit hash (from the index table) as `<base>` for the moved-code check.

## 4. Scope and implementation guidance

Inspected at aa62db0 (lines shift after steps 04 to 06; find by name): the gear block runs from `PREFERRED_MODIFIERS` (about line 869) to `fieldCraft` (about 1239); the rune block from `RUNE_ORDER` (about 1263) to `runecraftGear` (ends about 1387). `materialNeeds` (about 1240, between them) is **not** in this step: it moves to `facilities.ts` in step 08, with `lodgeCap`.

1. Create `scripts/campaign/gear.ts`: a one- or two-line header comment (what it holds: the careful party's gear choices, forging, tiering up, tempering and crafts), the imports, then the `gear.ts` declarations cut from `simulate.ts` in their original order. Add `export` to `GEAR_SLOTS`, `WORN_SLOTS` and `wear` only.
2. `kittedFighterRow` sits between `expectedGear` and `forgeChoice` in `simulate.ts` and **stays there** (it calls `parseArgs`, which stays). After the move, `simulate.ts` imports `expectedGear` from `./campaign/gear.ts` for it and for `battleParty`.
3. Create `scripts/campaign/runes.ts`: header comment (the rune errands: exchanging for sockets, buying, fusing and embedding), imports (`WORN_SLOTS` from `./gear.ts`, the rest from `src/`), then the `runes.ts` declarations in order. `UNUSED_RUNES` is computed at module load from `RUNE_ORDER`, so the two move together and `RUNE_ORDER` stays above it.
4. Update `scripts/simulate.ts` imports: import from `./campaign/gear.ts` and `./campaign/runes.ts` whatever the code left in it still uses (until steps 08 and 09, `visitFacilities`, `decide`, `carryOut` and others still in `simulate.ts` call gear and rune functions); drop `src/` imports that `tsc` reports unused.
5. Repoint `scripts/simulate.test.ts`'s import block: every name now in `gear.ts` or `runes.ts` (e.g. `armourScore`, `forgeChoice`, `forgeGear`, `forgeErrand`, `FORGE_SLOTS`, `HAMMER_RESISTANCE`, `leadFoeResistance`, `wantsFamily`, `fieldCraft`, and any rune names) is imported from `./campaign/gear.ts` / `./campaign/runes.ts`. Change import lines only.
6. `scripts/forecastCost.ts` needs nothing in this step (unless `tsc` says otherwise).

Exclusions: no rename, no reformat, no comment edits inside moved code, no re-exports from `simulate.ts`, no other modules' moves.

## 5. Verification

1. `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run typecheck` passes.
2. Moved-code check (C3): `PATH=/opt/homebrew/opt/node@26/bin:$PATH node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <base>` with `<base>` = step 04's commit. It compares every top-level declaration of `scripts/simulate.ts` at the base with the same-named one now in `scripts/simulate.ts` or `scripts/campaign/*.ts` (text and preceding comments, a leading `export ` ignored). Expected: `ok: … declarations unchanged …`, exit 0. Any `changed`, `comment changed`, `lost`, `duplicated` or `new` line is a failure to fix.
3. `npx vitest run scripts/simulate.test.ts` through runlog (`--timeout 600`, about 1.5 min): passes, the guard's hash and records unchanged.
4. `npm test` through runlog (`--timeout 600`, about 2 min): green.

## 6. Completion criteria

- [ ] `scripts/campaign/gear.ts` and `runes.ts` hold exactly their C2 rows; `simulate.ts` no longer defines any of those names; `kittedFighterRow` still in `simulate.ts`.
- [ ] No campaign module imports `scripts/simulate.ts`; `runes.ts` imports only `gear.ts` among campaign modules; `gear.ts` only battle, record, buying.
- [ ] Typecheck, moved-code check, guard and `npm test` pass; runlog IDs recorded below.
- [ ] Committed as `Refactor change cost step 07: split gear and runes out of simulate.ts`; index row 07 set to done with the hash.
- [ ] Handoff for step 08: `GEAR_SLOTS`, `wear`, `leadFoeResistance`, `tierUpGear`, `forgeGear`, `temperGear`, `craftGear` exported from `gear.ts`, `runecraftGear` from `runes.ts` (used by `facilities.ts`); `forgeErrand`, `leadFoeResistance` (for `decide.ts`); `craftGear`, `fieldCraft` (for `run.ts`).

## 7. Execution record

- `npm run typecheck` (tsc): clean.
- Moved-code check against b240c90: `ok: 172 declarations unchanged across 7 files`.
- `npx vitest run scripts/simulate.test.ts`: runlog #867, 276 passed, guard hash and records unchanged.
- `npm test`: runlog #868, 3210 passed.
- `gear.ts` imports battle, record, buying only; `runes.ts` imports `gear.ts` only; `simulate.ts` keeps `kittedFighterRow` and `meanLevel`.
- Deviations: none.
