# Step 01: engine test flake

Index: [index.md](index.md). Source: requirement R1 (stage 12 step 05's review found `src/engine/battleEngine.test.ts:641` flaky, an unseeded engine).

## Objective
Make the test at about line 641 deterministic.

## Context
The test is `previews the flanking and hit chance of a legal attack` in `src/engine/battleEngine.test.ts`: `new BattleEngine(setup([WARRIOR, GOBLIN, GOBLIN2, flanker('cleric')]))` is built with no `rng` or `seed`, so `BattleEngine` draws `randomSeed()` (`battleEngine.ts` ~1165). The test then does `engine.step(move('warrior', hex(0, 0)))` and `engine.step(move('warrior', hex(1, 1)))`; leaving the goblin's zone of control gives a free attack, which rolls on the unseeded stream and may change the warrior's state (HP, a kill, AP) before the final `previewAttack` expects `null` for "too few AP". Confirm this is the cause by reading the test and the free-attack code; if the cause differs, fix that instead and say so. Other tests in the file already pass `{ rng: sequence([FUMBLE]) }` (see `lets enemies flank the player too`) or a `seed`; copy the local convention.

## Scope
Only `src/engine/battleEngine.test.ts`. Also grep the file (and `src/engine/*.test.ts`) for other `new BattleEngine(` calls that step through actions that roll (free attacks, attacks, enemy turns) with no `rng`/`seed`; fix any real ones the same way, but leave pure-preview constructions alone. Do not touch non-test code.

## Verification
- `npx vitest run src/engine/battleEngine.test.ts` passes; run it 20 times in a loop (or `--repeat` if available) and it never fails; before the fix, state in the record whether you could reproduce the failure (for example by forcing a seed that makes the free attack kill or hit).
- `npm test` passes. Guard: no non-test file is edited, so `scripts/simulate.test.ts` and the 50-campaign hash cannot move.

## Completion criteria
- [ ] Cause confirmed and stated; test seeded or scripted; repeat run clean
- [ ] `npm test` passes; index status and commit hash updated

## Execution record
