# Step 03: event and save shapes force a version bump (R2)

[Index](index.md) · [Design, R2](../../designs/refactor-change-cost.md) · Tier: sonnet · Wall time: about 40 min

## Objective

`LOG_SCHEMA_VERSION` (`src/engine/battleEngine.ts:49`, now 27) must agree with the `BattleEvent` union, and `SAVE_VERSION` (`src/game/save.ts:49`, now 37) with the shapes of `GameState`, `Character`, `WorldState` and `BattleSnapshot`. Nothing enforces either today. After this step, a type-level test lists each event type's exact top-level keys beside the log version, and each save type's beside the save version; adding or removing a key without updating the list fails `tsc`, and the list sits next to the version number so the change and the bump happen together. The five version pins in older tests go.

## Requirements and context

- Design R2: "a type-level test listing each event type's exact keys next to the version number, using a `satisfies` check on `keyof Extract<BattleEvent, {type: K}>` (exact both ways: an added or removed key fails `tsc`). Replace the four pins with this one test. Apply the same approach to `SAVE_VERSION` for the top-level keys of `GameState`, `Character`, `WorldState` and `BattleSnapshot`. Update `battle-event.md` and any skill that says the check is by hand."
- Plan decision (index, "Departures"): the `SAVE_VERSION` pin in `src/game/save.test.ts` ("is version 37 …") is replaced too.
- Contract C4 (from the index): the pattern was verified against this repo's TypeScript 6.0.3 and tsconfig (an added optional field on `UnitDownEvent` and a removed key from `end_turn` each fail `tsc` naming the event). Files live under `src/` as `*.test.ts`, so both `tsc` (tsconfig `include: ["src", "scripts", "e2e"]`) and vitest's `domain` project cover them. (Not under `e2e/`: vitest does not run it.)
- Behaviour-preserving: no source file other than tests and docs changes; nothing moves play.
- Limitation to state in each test file's header comment: **top-level keys only.** Nested shapes (an event's `meta`, `units`' `UnitRecord`, `Expedition` inside `GameState`, `CombatantStats`) are not covered; their changes still need the bump by hand.

## Dependencies and prerequisites

- None (independent of steps 01, 02, 04). Runs after step 02 on the branch only because steps run one at a time.
- Existing code: `BattleEvent` union at `src/engine/battleEngine.ts:621` (14 members, distinct `type` tags); `BattleSnapshot` at `battleEngine.ts:681`; `GameState` at `src/game/gameState.ts:15`; `Character` at `src/character/character.ts:36`; `WorldState` at `src/game/worldMap.ts:80`; `SAVE_VERSION` and `LOG_SCHEMA_VERSION` are plain `export const` numbers, so their types are the literals `37` and `27`.

## Shared constraints (from the index)

- Worktree `/Users/ryan/personal/yomi-refactor`, branch `refactor-change-cost`. If `ls node_modules` fails, `cp -Rc /Users/ryan/personal/yomi/node_modules node_modules` (gitignored).
- Commands use `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; long ones through `runlog` (`/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "step 03 <role>" --timeout <s> -- <cmd>`).
- Verify in order: `npx vitest run scripts/simulate.test.ts` (about 1.5 min, `--timeout 600`) passes with the guard's hash and records unchanged; then `npm test` (about 2 min, `--timeout 600`) green. Never edit `GUARD_EVENTS_SHA256` or the fixture.
- No simulator runs. One commit: `Refactor change cost step 03: event and save shape tests`, no attribution lines, files staged by path. Do not push.
- R6: comments state the rule, never a plan step (no "stage 11 step 03" in the new files).
- `tsc` is the lint: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (`import type` for types), explicit `.ts` import extensions. No `strict` in the tsconfig.
- Skill file for this kind of change: `.claude/skills/yomi-add-content/battle-event.md`.

## Scope and implementation guidance

### 1. `src/engine/logSchema.test.ts` (new)

The verified pattern, with the version checked at type level (`typeof LOG_SCHEMA_VERSION` is the literal `27`, so a list whose `version` is not the current constant fails `tsc`):

```ts
import { describe, expect, it } from 'vitest'
import { LOG_SCHEMA_VERSION, type BattleEvent } from './battleEngine.ts'

// Each event type's top-level keys, beside the log schema version they belong to. Adding,
// removing or renaming a key on any event fails `tsc` here until its list changes; when you
// change a list, bump LOG_SCHEMA_VERSION and `version` below together. Top-level keys only:
// a change inside a nested shape (`meta`, `units`, `outcomes`) still needs the bump by hand.

/** Every key of every member of `T`, a union's members each counted (plain `keyof` keeps only the shared ones). */
type KeysOf<T> = T extends unknown ? keyof T : never
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type EventKeys = { [K in BattleEvent['type']]: KeysOf<Extract<BattleEvent, { type: K }>> }

const LOGGED = {
  version: 27,
  keys: {
    battle_start: ['type', 'schemaVersion', 'seed', 'meta', 'board', 'units', 'seq', 'round'],
    // … one entry per event type, the lists below …
  },
} as const satisfies { version: typeof LOG_SCHEMA_VERSION; keys: { [K in BattleEvent['type']]: readonly EventKeys[K][] } }

type Listed = { [K in keyof typeof LOGGED.keys]: (typeof LOGGED.keys)[K][number] }
/** The event types whose list differs from their keys; never when every list is exact. */
type Unlisted = { [K in BattleEvent['type']]: Same<Listed[K], EventKeys[K]> extends true ? never : K }[BattleEvent['type']]
const unlisted: [Unlisted] extends [never] ? true : Unlisted = true

describe('the log schema', () => {
  it('lists every event type’s keys for the current LOG_SCHEMA_VERSION', () => {
    expect(unlisted).toBe(true)
    expect(LOGGED.version).toBe(LOG_SCHEMA_VERSION)
  })
})
```

How each miss fails: a listed key the type lacks, or a new event type with no entry, fails the `satisfies`; a key the type has but the list lacks (added field) fails `const unlisted` with `Type 'true' is not assignable to type '"<event type>"'`; a `version` other than the constant fails the `satisfies`.

Starting lists (generated from the checker at aa62db0; key order is free):

| Event type | Keys |
| --- | --- |
| `battle_start` | type, schemaVersion, seed, meta, board, units, seq, round |
| `move` | type, unit, from, to, path, destination, apCost, apAfter, facing, seq, round |
| `attack` | type, attacker, defender, opportunity, weapon, distance, melee, apCost, apAfter, flankers, flankBonus, defenderTurned, defenderFacing, arc, arcBonus, attackerFacing, helpless, attackRoll, toHit, chance, defenderAc, defenderResistance, armorPierce, hit, critical, fumble, image, damageDice, rolled, damage, defenderHpBefore, defenderHpAfter, ability, strike, status, bonus, healed, onHitStatuses, immune, manaCost, manaAfter, tauntPenalty, traitBonus, counter, ambush, deathblow, apRefunded, endured, manaRestored, seq, round |
| `cast` | type, caster, spell, target, at, distance, apCost, apAfter, manaCost, manaAfter, casterFacing, skill, outcomes, drained, seq, round |
| `ability` | type, unit, ability, at, shape, hexes, distance, apCost, apAfter, facing, skill, outcomes, manaCost, manaAfter, seq, round |
| `status_tick` | type, unit, status, damage, warded, hpBefore, hpAfter, endured, seq, round |
| `regenerate` | type, unit, healed, hpBefore, hpAfter, seq, round |
| `restore` | type, unit, hp, mana, cause, source, seq, round |
| `status_end` | type, unit, status, reason, seq, round |
| `status_laid` | type, unit, status, turns, cause, seq, round |
| `equip` | type, unit, apCost, apAfter, position, changes, dropped, pickedUp, statsBefore, stats, seq, round |
| `unit_down` | type, unit, seq, round |
| `end_turn` | type, side, unspentAp, seq, round |
| `battle_end` | type, winner, reason, survivors, seq, round |

### 2. `src/game/saveSchema.test.ts` (new)

The same pattern over the four saved types, against `typeof SAVE_VERSION` (the literal `37`):

```ts
import { describe, expect, it } from 'vitest'
import { SAVE_VERSION } from './save.ts'
import type { GameState } from './gameState.ts'
import type { Character } from '../character/character.ts'
import type { WorldState } from './worldMap.ts'
import type { BattleSnapshot } from '../engine/battleEngine.ts'

type Shapes = { GameState: GameState; Character: Character; WorldState: WorldState; BattleSnapshot: BattleSnapshot }
type KeysOf<T> = T extends unknown ? keyof T : never
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type ShapeKeys = { [K in keyof Shapes]: KeysOf<Shapes[K]> }

const SAVED = {
  version: 37,
  keys: { GameState: [/* … */], Character: [/* … */], WorldState: [/* … */], BattleSnapshot: [/* … */] },
} as const satisfies { version: typeof SAVE_VERSION; keys: { [K in keyof Shapes]: readonly ShapeKeys[K][] } }

type Unlisted = { [K in keyof Shapes]: Same<(typeof SAVED.keys)[K][number], ShapeKeys[K]> extends true ? never : K }[keyof Shapes]
const unlisted: [Unlisted] extends [never] ? true : Unlisted = true
// describe/it as in logSchema.test.ts: expect(unlisted).toBe(true); expect(SAVED.version).toBe(SAVE_VERSION)
```

Header comment as in the log file, naming the rule (bump `SAVE_VERSION` and `version` together; top-level keys only, so `Expedition`, `UnitRecord` and other nested shapes still need the bump by hand). Starting lists:

| Type | Keys |
| --- | --- |
| `GameState` | parties, world, runes, reserves, fallen, slot, story |
| `Character` | name, portrait, level, xp, attributes, tagged, trained, skillPoints, perks, perkPoints, hp, mana, equipment, backpack |
| `WorldState` | board, turn, locations, blight, shift, spawnPressure, spawns, rng, seen, sighted, held, guildHall, towers, towersBuilt, shrine, improvements, lodge, tradingPost, workshop, infirmary, threatened, stock, contacted, silent, routes, routesOpened, status |
| `BattleSnapshot` | board, units, round, phase, winner, seq, events, rng |

If `tsc` disagrees with a list (the code moved since aa62db0), the error names the type: take the type's real keys, and do not bump either version in this step.

### 3. Remove the pins

- `src/engine/immunity.test.ts:158–160`: the `it('is logged under schema version 27 …')` that only pins the version. Drop `LOG_SCHEMA_VERSION` from its import if unused.
- `src/engine/battleEngine.test.ts:1908–1910` (`it('is logged under schema version 27 (stage 11 step 03 …')`) and `:2904–2906` (`it('has raised the log schema past 25 …')`): remove.
- `src/engine/battleEngine.test.ts:2577–2580`: drop the `expect(LOG_SCHEMA_VERSION).toBe(27)` pin but keep the stamping check, written as `expect(new BattleEngine(DUEL).getLog()[0]).toMatchObject({ schemaVersion: LOG_SCHEMA_VERSION })`, and retitle the `it` to what it now checks (for example "stamps the log schema version on battle_start").
- `src/game/save.test.ts:122–124`: the `it('is version 37: …')`. `SAVE_VERSION` stays imported (other tests use it).
- Line numbers are at aa62db0; find each by its title if they shifted.

### 4. Docs

- `.claude/skills/yomi-add-content/battle-event.md`: in the checklist, the bump line now says to update `src/engine/logSchema.test.ts`'s list and its `version` with `LOG_SCHEMA_VERSION`. Under "Tests that catch a miss", replace "a changed shape is caught by nothing automatic, so check each line above" with: `src/engine/logSchema.test.ts` (`tsc`) catches an added, removed or renamed top-level key of any event and a new event type; a change inside a nested shape is not caught. The "A new field on `UnitRecord` or the snapshot" line: a new snapshot top-level key is caught by `src/game/saveSchema.test.ts`; a `UnitRecord` field is not.
- Check `.claude/skills/yomi-add-content/trait.md` (lines 8–9 name both versions) and any other skill saying a version check is by hand; adjust only lines that become wrong.
- One-line pointers where useful, keeping each file under its `scripts/claudeMd.test.ts` cap: `src/engine/CLAUDE.md` (the "Events are … Bump `LOG_SCHEMA_VERSION`" bullet: "`logSchema.test.ts` lists each event's keys beside it"), `src/game/CLAUDE.md` (the Saves bullet: "`saveSchema.test.ts` lists the four types' top-level keys beside it"), `docs/reference/battle.md:91` and the `SAVE_VERSION` paragraph of `docs/reference/game.md` (about line 348). Every path named must exist (the claudeMd test checks backticked paths).

Exclusions: no change to `battleEngine.ts`, `save.ts` or any type; no version bump; no nested-shape checks.

## Verification

1. `npm run typecheck` passes with the two new files.
2. Scratch negative checks, each reverted with `git checkout <file>` and confirmed by `git status`:
   - add `extra?: number` to `UnitDownEvent` (`src/engine/battleEngine.ts`, about line 600): `npm run typecheck` fails in `logSchema.test.ts` naming `"unit_down"`;
   - add `extra?: number` to `GameState` (`src/game/gameState.ts`): it fails in `saveSchema.test.ts` naming `"GameState"`;
   - set `version: 26` in `LOGGED`: it fails.
3. `npx vitest run src/engine/logSchema.test.ts src/game/saveSchema.test.ts src/engine/battleEngine.test.ts src/engine/immunity.test.ts src/game/save.test.ts` green.
4. `npx vitest run scripts/simulate.test.ts`: passes, guard unchanged.
5. `npm test` green (includes `scripts/claudeMd.test.ts`).

## Completion criteria

- [ ] `src/engine/logSchema.test.ts` and `src/game/saveSchema.test.ts` exist with exact lists and type-level version checks.
- [ ] The four `LOG_SCHEMA_VERSION` pins and the `SAVE_VERSION` pin are gone; the battle_start stamping check remains against `LOG_SCHEMA_VERSION`.
- [ ] The three scratch negatives each failed `typecheck` and were reverted (outputs in the Execution record).
- [ ] `battle-event.md` and the pointers updated; no line still claims a top-level event shape change is caught by nothing.
- [ ] Guard run and `npm test` green, runlog IDs recorded; committed; index row 03 set to done with the hash.

## Execution record

### Engineer record

- New `src/engine/logSchema.test.ts` and `src/game/saveSchema.test.ts` (lists as given; `tsc` accepted them unchanged). Five version pins removed; the stamping check kept against `LOG_SCHEMA_VERSION`.
- Negative checks (all reverted, `git status` clean of them): `extra?: number` on `UnitDownEvent` failed typecheck, runlog #848 (`Type 'true' is not assignable to type '"unit_down"'`); on `GameState`, #849 (`'"GameState"'`); `version: 26`, #850 (`'26' is not assignable to type '27'`).
- Guard `scripts/simulate.test.ts`: #851 green (276 tests, hash and fixture untouched). `npm test`: #853 green (3206 tests); the first run (#852) failed only `claudeMd.test.ts` because `src/game/CLAUDE.md` reached 8054 bytes (cap 8000).
- Deviation: no pointer added to `src/game/CLAUDE.md` (size cap); the `Saves` bullet there is unchanged. Pointers went to `src/engine/CLAUDE.md`, `docs/reference/battle.md`, `docs/reference/game.md` and `battle-event.md`. `trait.md` needed no change.
