# Step 01: an item that does not resolve by its id fails a test (R3)

[Index](index.md) · [Design, R3](../../designs/refactor-change-cost.md#r3-enchanted-items-left-out-of-magic_items-must-fail-a-test)

## Objective

A new test fails when an item handed out as a world reward, worn by the starting party, or named in a bandit role's gear cannot be found again by its id. Today an enchanted item left out of `MAGIC_ITEMS` compiles and passes every test, but a save holding it cannot load. Behaviour does not change.

## Requirements and context

- Each enchanted item is an exported constant in `src/inventory/inventory.ts` (`STORM_WAND`, `EMBERBLADE`, `HAWK_BOW`, `RING_PROTECTION`, `RING_FORTUNE`, `AMULET_FOCUS`, `SAGE_CIRCLET`, `SHADOW_CLOAK`, about lines 254 to 330) listed again in `MAGIC_ITEMS` (about line 332). `itemById(id)` looks first in the `BASE_ITEMS` + `MAGIC_ITEMS` map, then builds graded, modified or runed ids.
- Rewards use the constants directly: `newWorld` in `src/game/worldMap.ts` gives monster locations a `loot: Item[]` (e.g. `monsters('bandit_camp', …, [SHADOW_CLOAK])`, about lines 290 to 330). `src/character/character.ts` gives the starting mage `SPARK_WAND` (a base item).
- Bandits' gear is a module-private `GEAR: Record<BanditRole, { mainHand: GearIds; offHand?: GearIds; armor?: GearIds }>` in `src/game/bandits.ts` (about line 105), five id strings per slot (one a tier), resolved with `itemById(ids[tier - 1])!`.
- Acceptance (design): removing `SHADOW_CLOAK` from `MAGIC_ITEMS` makes the new test fail; restored, `npm test` passes.
- Skill file that applies: `.claude/skills/yomi-add-content/item.md`.

## Dependencies and prerequisites

None (first step). Base: branch `refactor-change-cost` at the plan's commit.

## Scope and implementation guidance

1. `src/game/bandits.ts`: add `export` to `const GEAR` and nothing else.
2. New `src/game/itemIds.test.ts` (vitest `domain` project; `tsc` covers it). Imports: `newWorld` (`./worldMap.ts`), `readyMadeParty` (`./party.ts`), `GEAR` (`./bandits.ts`), `itemById` (`../inventory/inventory.ts`); `import type` for types.
   - Every location of `newWorld(1)` that has a `loot` array (monster locations, the Source included): each item satisfies `itemById(item.id) === item` (same object, not just equal).
   - Every item in each `readyMadeParty()` member's `equipment` values and `backpack`: `itemById(item.id) === item`.
   - Every id string in every role's `mainHand`, `offHand` and `armor` tiers of `GEAR`: `itemById(id)?.id === id`.
   - Name the failing item in the assertion message or by testing per id (e.g. collect the ids that fail and `expect(missing).toEqual([])`), so a failure says which item.
3. `.claude/skills/yomi-add-content/item.md`, "Tests that catch a miss": replace the line saying that a new item listed in `BASE_ITEMS`/`MAGIC_ITEMS` "is not enforced; check by hand" with one naming `src/game/itemIds.test.ts` (a world reward, starting item or bandit gear id that does not resolve by its id fails it). Keep the `save.test.ts` round-trip mention only if still accurate. Keep under the skill file size cap (`scripts/claudeMd.test.ts`).

Exclusions: no change to `inventory.ts`, `worldMap.ts` or any rule; no new item.

## Shared constraints (from the index)

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails: `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored).
- Commands with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; long commands through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 01 <role>" --timeout <s> -- <cmd>`).
- Behaviour-preserving: the refactor guard's hash and records in `scripts/simulate.test.ts` never change; never edit `GUARD_EVENTS_SHA256` or the fixture. No simulator runs.
- R6: new comments state the rule, never a plan step.
- `tsc` is the lint (`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, explicit `.ts` import extensions; no `strict`).
- One commit: `Refactor change cost step 01: a test for items that do not resolve by id`, no attribution lines, files staged by path. Do not push.

## Verification

1. `npx vitest run src/game/itemIds.test.ts` passes.
2. Negative check: remove `SHADOW_CLOAK` from `MAGIC_ITEMS` in `src/inventory/inventory.ts`, rerun the test, confirm it fails naming `shadow_cloak` (or its id); restore the file (`git checkout src/inventory/inventory.ts`) and confirm `git diff` no longer shows it.
3. `npx vitest run scripts/simulate.test.ts` (`--timeout 600`, about 1.5 min): passes, guard unchanged.
4. `npm test` (`--timeout 600`, about 2 min): green, including `scripts/claudeMd.test.ts`.

## Completion criteria

- [ ] `GEAR` exported; `src/game/itemIds.test.ts` added and passing.
- [ ] The negative check failed as expected and was reverted.
- [ ] `item.md` names the new test instead of "check by hand".
- [ ] Guard test and `npm test` green (runlog IDs recorded below).
- [ ] Committed; index row 01 set to `done` with the commit hash.

## Execution record

- Added `src/game/itemIds.test.ts` (world loot of `newWorld(1)`, `readyMadeParty()` items, every `GEAR` id); exported `GEAR` in `src/game/bandits.ts`; `item.md` now names the test.
- Red first: before `GEAR` was exported the bandit test failed; then 3 passed.
- Negative check: removing `SHADOW_CLOAK` from `MAGIC_ITEMS` failed the world-reward test listing `shadow_cloak`; reverted with `git checkout`.
- Guard: `npx vitest run scripts/simulate.test.ts` passed (276 tests), runlog #839; hash and fixture untouched.
- `npm test`: runlog #840 failed only because the symlinked `node_modules` makes the jsdom `scenes` project unable to load `vitest-canvas-mock` (also fails on the untouched base). Deviation: replaced the symlink with an APFS clone (`cp -Rc` of the main repo's `node_modules`, gitignored). Rerun green: runlog #841, 3208 tests, 113 files. Later steps should use the clone, not the symlink.
