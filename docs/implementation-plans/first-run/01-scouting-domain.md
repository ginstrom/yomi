# Step 01: Scouting domain and the saved scouted lairs

[Index](index.md) · [Design](../../designs/first-run.md) §4.2, §5.2, §6.4, §7

Suggested tier: engineer **opus** (the warning rules read stat-block fields that need judgement), reviewer **opus**. Touches scenes: **no**.

## Objective

Scout learns something: a Phaser-free `scouting.ts` builds a report of the lair's foes and one warning from the encounter it would fight, and the world remembers which lairs were scouted (saved, `SAVE_VERSION` 38). No rule or balance moves.

## Requirements and context

- **R6:** Scout reveals the lair's roster and one threat worth preparing for, derived from the encounter it would fight.
- **R7 (domain half):** what was scouted stays known until the lair is cleared.
- **R8 (domain half):** Scout's hover text, two forms (design §6.4): "Scout: spend a day watching the lair. You learn who holds it and what to prepare for, and may then walk away." and, once scouted, "Already scouted. Scouting again passes a day and learns nothing new."
- Decision (design §4.2): Scout is knowledge, like vision. The world keeps only which lairs were scouted; rules and the simulator never read it, so Scout moves no balance.
- Existing code (inspected): `runAction` in `src/game/company.ts` treats `scout` and `wait` alike (`party.confronting = null`). `linger` in `src/game/worldMap.ts` documents "scouting learns nothing". `clearLocation` removes the id from `world.sighted`. `ENCOUNTERS` (`src/game/encounters.ts`) builds an `Encounter { setup, kinds, threat }` from `(fighters, threat)`; `partyFighters(party)` is in `src/game/party.ts`. Goblin Raiders slots: Goblin, Kobold, Goblin Shaman (from threat 2), …. `withArticle` is in `src/game/territory.ts`, `theName` in `src/game/worldMap.ts`.

### Warning rules (first that matches; stat-block fields only)

1. A healer (`magic.spells` includes an `isHealing` spell): "The {name} heals its side: strike it first."
2. An area attack (an ability or spell with an area): "The {name}'s {attack} hits everyone near its mark: don't stand bunched up."
3. A ward: "{Element} does little to the {name} (ward {n}): bring other damage."
4. Regeneration: "The {name} regenerates: finish it in one turn, or sear it with fire."
5. A ranged attacker or caster: "The {name} {shoots/casts} from {range} hexes: close in on it."
6. The highest armour class among the foes, if 20 or more: "The {name} is hard to hit (armour class {ac}): each ally beside it gives +10, and a blow from its side or rear adds more."
7. A resistance of 3 or more: "The {name}'s armour stops {n} of every weapon hit: spells and heavy weapons get through."
8. Otherwise, the hardest hitter: "The {name} hits hardest (up to {max} a blow): keep your sturdiest hero in front."

At threat 1 the Goblin Raiders give rule 6 for the Kobold (armour class 20).

## Contracts this step produces (copy unchanged)

**C1. `src/game/scouting.ts`, Phaser-free.**

```ts
export interface ScoutFoe { name: string; count: number; hp: number; ac: number; resistance: number; style: 'melee' | 'ranged' | 'caster'; range: number }
export interface ScoutReport { foes: ScoutFoe[]; warning: string }
/** Builds ENCOUNTERS[location.encounter](partyFighters(party), location.threat) and reads its enemy stat blocks; foes grouped by name in slot order; draws no random number. */
export function scoutReport(world: WorldState, party: Expedition, location: MonsterLocation): ScoutReport
/** The footer message: "You scout the Goblin Raiders: a Goblin and a Kobold. <warning>"; with `again`, "You scout the Goblin Raiders again. Nothing has changed since you last scouted them." */
export function describeScout(report: ScoutReport, locationName: string, again: boolean): string
/** One hover line a foe: "Kobold: 7 hp, armour class 20, melee" (count > 1: "Goblin ×2: …"). */
export function scoutLines(report: ScoutReport): string[]
/** Scout's hover: the first text, or the "Already scouted" one when `world.scouted` holds the lair. */
export function scoutHint(world: WorldState, location: MonsterLocation): string
```

Roster in `describeScout`: `withArticle(name)` for a count of one, "2 Goblins" for more, joined "a, b and c". Lair name through `theName`.

**C2. `WorldState.scouted: string[]`.** Lair ids scouted. `newWorld` starts it `[]`; `runAction`'s `scout` case adds the id (once); `clearLocation` removes it; `save.ts` checks it is a string array; `SAVE_VERSION` 38. Rules and the simulator never read it.

## Dependencies

None. Step 02 adds `describeWait` and `WAIT_HINT` to the same module; step 03 draws all of C1 on screen.

## Scope and guidance

- New `src/game/scouting.ts` and `src/game/scouting.test.ts`.
- `src/game/worldMap.ts`: `scouted` on `WorldState`, `[]` in `newWorld`, removed in `clearLocation`; fix `linger`'s doc comment (scouting now learns; waiting is step 02's, so say only what is true after this step).
- `src/game/company.ts` `runAction`: split `scout` from `wait`; `scout` also pushes the lair id (from `party.confronting` / `monstersHere`) into `world.scouted` if absent. Wait is unchanged here.
- `src/game/save.ts`: `SAVE_VERSION` 38, check `Array.isArray(world.scouted)` of strings. Update any test or doc pinning 37 (`grep -rn "SAVE_VERSION\|version: 37" src e2e docs`).
- `scouting.ts` imports from `encounters.ts`, `party.ts`, `worldMap.ts`, `territory.ts` only inside functions' use (no calls at module load: import cycles, `src/game/CLAUDE.md`).
- Style: melee / ranged (attackRange > 1) / caster (has damaging spells and no better weapon reach; engineer decides from the stat block and documents it). `range` the weapon's or spell's reach.
- Docs: `docs/reference/game.md` (Scout, `scouted`, the save version), `src/game/CLAUDE.md` module list (`scouting.ts`: one line), the save section of `docs/reference/game.md` if it lists versions.
- Skill files: `.claude/skills/yomi-add-content/day-action.md` (for `runAction`'s shape).
- Excluded: any scene change (step 03), Wait's rest (step 02).

## Verification

- `scouting.test.ts` (write first): Goblin Raiders at threat 1 → foes Goblin and Kobold, warning rule 6 naming the Kobold and armour class 20; threat 2 → the Shaman's healer warning (rule 1); the Salamander Pool → its area warning (rule 2); `describeScout` and `scoutLines` text; `scoutHint` both forms; the world's RNG state and every stream unchanged by `scoutReport` (compare `world` RNG state before and after).
- `company.test.ts`: Scout adds the id once (twice scouted, one entry); Wait does not add it; `clearLocation` removes it.
- `save.test.ts`: round trip at 38 with a non-empty `scouted`; a save missing `scouted` is unreadable.
- `npm test` via runlog (`--timeout 900`); `npx vitest run scripts/simulate.test.ts` green **unrecorded**.
- 50-campaign check (`.claude/skills/yomi-balance/guards.md`): baseline on `701eb92c` first, then after; must be identical (`459aaf71…a913`). Record in `log.md`.

## Completion criteria

- [x] C1 and C2 as written, with tests above passing.
- [x] `npm test` passes (records fixed by `9b1d1d99`); guard unrecorded; 50-check identical.
- [x] Docs updated; commit `First run step 01: scouting domain and saved scouted lairs`.
- [x] Index status `done` with the hash.

## Execution record

- **Built.** `src/game/scouting.ts` (C1 as written, plus `markScouted(world, party)`, Scout's time-free apply, so `company.ts`'s `scout` case calls an apply as `.claude/skills/yomi-add-content/day-action.md` asks). `WorldState.scouted` (C2): `[]` in `newWorld`, added once by the `scout` day action, removed by `clearLocation`; `save.ts` checks a string array; `SAVE_VERSION` 38 (`saveSchema.test.ts` lists `scouted`). `linger`'s comment says what is true now.
- **Style rule (engineer's call).** `caster` when a damaging hostile spell (`SPELLS[id].hostile`, with `damage`) reaches (`spellRange`) at least as far as the weapon's `attackRange`; else `ranged` when the weapon is not melee (`isMelee`: a spear's reach is melee); else `melee`. `range` is that spell's or the weapon's reach. Rule 2 counts an ability's area unless it is `auto` (Taunt), and a hostile area spell; rule 3 names the foe's strongest ward; rules 6–8 take the first foe in slot order with the highest armour class / resistance / single blow (weapon dice max, or an ability strike's own dice plus `abilityDamageBonus`, or the weapon's plus the strike's `damageBonus`).
- **scoutLines** adds ", resistance N" when above 0 and "ranged (N hexes)" / "caster (N hexes)" for those styles; the C1 Kobold example is unchanged ("Kobold: 7 hp, armour class 20, melee").
- **Tests.** `scouting.test.ts` (11: threat 1 rule 6 Kobold AC 20; threat 2 Shaman healer and caster 5; Salamander Pool rule 2 Fire Spit; Troll Lair rule 4; every lair reports; game and RNG unchanged; `describeScout` one/many/again; `scoutLines`; `scoutHint` both forms). `company.test.ts`: scouting twice keeps one entry, `clearLocation` removes it, Wait adds nothing; the existing scout/wait day test expects `scouted` for scout. `save.test.ts`: round trip at 38 with a non-empty `scouted`, missing / non-string unreadable; version list now refuses 37. `worldMap.test.ts`: the linger characterization expects `scouted` for scout; the seeded-session digest leaves `scouted` out, as it does other later keys (hash unchanged).
- **Docs.** `docs/reference/game.md` (WorldState, Scouting paragraph, `clearLocation`, confronting line, `SAVE_VERSION` 38); `src/game/CLAUDE.md` (knowledge-only contract, module line; trimmed elsewhere to stay under 8,000 bytes: the scaling figures now point to `yomi-balance`, where they are). `day-action.md` needed no change.
- **Runs.** Baseline 50-campaign check before the change: runlog #1391, `459aaf71…a913`. After: #1400, `459aaf71…a913`, identical. `npm test`: #1396, 19 failed under load: 18 `TradingPostScene.test.ts` timeouts (plus one TypeError in a timed-out test's leftover timer) and `scripts/records.test.ts` ("docs/features/first-run.md: no ## Decision log heading"). Rerun alone, #1398: `TradingPostScene.test.ts` passes; `records.test.ts` still fails: pre-existing, from the feature record committed at `b906bb6d`, not this step's file (left for the orchestrator). Guard `scripts/simulate.test.ts`: #1401, 295 passed, unrecorded (GUARD_RECORDS untouched).
- **For later steps.** `world.scouted` must be read by the scene before acting (`describeScout(..., again)`). `scouting.ts` imports `worldMap.ts` and is imported by `company.ts`: call across only inside functions.
- **Review round 1** (clean; runs #1403, #1405, #1407; four non-blocking findings, all fixed): a ward of 99 (`IMMUNE_WARD`) now reads "Poison cannot hurt the Stone Golem: bring other damage." (test at the Grey Ruin); `plural` pluralises the head noun ("Grey Wolves", "Bandit Crossbowmen", "Liches", "Goblin Shamans"), used by `describeScout` (tests); the `Foe` comment fixed; "near home" restored in `src/game/CLAUDE.md` (7,997 bytes). `records.test.ts` now passes (the record's Decision log, `9b1d1d99`), so the `npm test` criterion holds. Runs: #1409 (scouting, records, claudeMd tests: 41 passed).
