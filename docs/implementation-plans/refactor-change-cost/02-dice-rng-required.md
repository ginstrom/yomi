# Step 02: the dice functions require an RNG (R5)

[Index](index.md) · Design: [R5](../../designs/refactor-change-cost.md#r5-dice-functions-require-an-rng) · Tier: sonnet · Wall time: about 10 min

## Objective

`rollDie`, `rollDamage`, `resolveAttack`, `rollToHit` and `rollHitDamage` in `src/combat/combat.ts` (about lines 245 to 340) take `rng` as a required parameter, so a new engine rule that forgets the RNG fails `tsc` instead of drawing from `Math.random` outside the battle's seeded stream. Behaviour does not change.

## Requirements and context

- Design R5: "make `rng` required; let `tsc` list the callers that relied on the default and pass an RNG explicitly (tests: a seeded `mulberry32` or the RNG they meant)". Verify with `npm test`, which includes the simulator hash.
- Root contract: every battle is seeded and replayable; nothing draws outside its stream.
- Planning probe (see [log.md](log.md)): with the five defaults removed, `tsc` reported no errors. Every caller (`src/combat/combat.ts` internally, `src/engine/battleEngine.ts` with `this.rng`, and 18 test calls) already passes an RNG. Expect no caller edits.
- Caveat: the tsconfig has no `strict`, so `strictNullChecks` is off. A caller that forwards an optional `rng?: RNG` (possibly `undefined`) would still compile and fail at run time. None exists today: the only `rng?: RNG` in `src/` and `scripts/` is `BattleOptions.rng` in `src/engine/battleEngine.ts`, which the engine resolves into `this.rng` before any roll.

## Dependencies and prerequisites

- None (independent of steps 01, 03 and 04; run in index order, after 01).
- Shared constraints (from the index): worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`; if `ls node_modules` fails, `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules`. Commands use `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; long commands through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 02 engineer" --timeout <s> -- <cmd>`). Never edit `GUARD_EVENTS_SHA256` or the guard's fixture records. No simulator runs. New or rewritten comments state the rule, never the plan step. `tsc` is the lint.

## Scope and implementation guidance

Inspected: `src/combat/combat.ts`.

1. Remove `= Math.random` from the `rng: RNG` parameter of the five functions. The parameter stays where it is: `rollDie(sides, rng)`, `rollDamage(roll, rng)`, `resolveAttack(…, rng, situationalBonus = 0)`, `rollToHit(…, rng, situationalBonus = …)`, `rollHitDamage(dice, critical, rng, critMultiplier = 2)`. A required parameter before an optional one is legal.
2. Run `npm run typecheck`. If it lists a caller, pass the RNG the caller meant: in engine code the battle's stream (`this.rng`); in tests a seeded `mulberry32` from `src/combat/rng.ts` or the scripted RNG the test already uses. Never pass `Math.random`.
3. Confirm the caveat still holds: `grep -rnE "rng\?: RNG|rng: RNG \| undefined" src scripts --include='*.ts'` shows only `BattleOptions.rng`. If another forwarder appears, make its `rng` required too, or report it.
4. Update any doc comment in `combat.ts` that mentions the `Math.random` default (`grep -n "Math.random" src/combat/combat.ts` should then return nothing). No CLAUDE.md, skill or reference doc names the default (checked in planning).

Exclusions: no other change to the functions' order of draws or signatures; no other files unless `tsc` lists a caller.

## Verification

- `npm run typecheck` passes.
- `runlog run --label "step 02 engineer guard" --timeout 600 -- npx vitest run scripts/simulate.test.ts`: passes, the guard's hash and records unchanged.
- `runlog run --label "step 02 engineer npm test" --timeout 600 -- npm test`: green.

## Completion criteria

- [ ] No `= Math.random` default left on the five functions; `grep -n "Math.random" src/combat/combat.ts` is empty.
- [ ] Any caller `tsc` listed passes an explicit RNG (expected: none).
- [ ] Guard test and `npm test` green, runlog IDs recorded below.
- [ ] One commit, `Refactor change cost step 02: the dice functions require an RNG`, files staged by path, no attribution lines; not pushed.
- [ ] Index row 02 set to `done` with the commit hash.

## Execution record

- Removed `= Math.random` from the `rng` parameter of the five dice functions in `src/combat/combat.ts`. `npm run typecheck` clean: no caller edits needed. `grep Math.random src/combat/combat.ts` empty. `rng?: RNG` grep shows only `BattleOptions.rng` (`src/engine/battleEngine.ts:641`), as expected.
- Guard `npx vitest run scripts/simulate.test.ts` on the change: runlog #846, 276 passed, hash and records untouched (#845 is the same run on the unchanged baseline; the first edit attempt had failed).
- `npm test`: runlog #847, 113 files, 3208 tests passed.
- Deviations: none.
