# Step 05: armour pierce in the hovers

Index: [index.md](index.md). Source: requirement R5 ("armour pierce is shown in no hover").

## Objective
Show an attack's armour pierce wherever the attack's other numbers (damage dice, AP cost, range) are shown in a hover or tooltip, in the same wording and style as where it already appears.

## Context
Already shown: the inventory stats panel (`src/scenes/InventoryScene.ts` ~1204, "Pierces: N resistance"), gear comparisons and stat lines (`src/scenes/gearCompare.ts` `statWords` ~line 32: "Pierces N resistance, even at range"; `statSummary` ~71: "pierces N"). Armour pierce is a stat (`armorPierce`, optional, in `CombatantStats`, `src/combat/combat.ts` ~39; foes carry it in their stat blocks, and `rangedPierce` lets a ranged weapon use it; hero derivation in `src/character/character.ts` ~233); the engine subtracts it from the target's resistance (`resistanceLeft`, combat.ts ~280). Candidate places that show an attack's other numbers but not its pierce, to inventory and fix: the foe hover panel (`src/scenes/foeInfo.ts`: `foeInfoLines`, `describeAbility`/`effectLines` strike lines like "bite 1d8+3", and weapon strikes), the hero technique descriptions (`abilityList.ts`, same functions), the battle hit-chance label (`BattleScene.addHitChanceLabel` shows "-N dmg" for the resistance left after pierce: not the pierce itself), any unit or nameplate hover and the world/party screens' hover tips. Your job is to grep every place `formatDamage`, `attackApCost` or `attackRange` is rendered into hover/tooltip text and decide, per place, whether pierce belongs; do not add it where no damage number is shown. Where the data is not in `UnitSnapshot` (the engine's state snapshot, `src/engine/battleEngine.ts`), prefer reading it from what the scene already receives; if exposing it needs a change under `src/engine/` or `src/combat/`, make it a read-only addition (no rule change), tell the orchestrator in the report, and bump `LOG_SCHEMA_VERSION` only if an event's shape changes (it should not).

Read `src/scenes/CLAUDE.md` and the `yomi-manual` skill first.

## Scope and constraints
- Wording: reuse the gear phrase ("pierces N" in one-liners, "Pierces: N resistance" in labelled lines); show it only when N > 0.
- Phaser-free helpers (`foeInfo.ts`, `gearCompare.ts`) get unit tests (`foeInfo.test.ts`, `gearCompare.test.ts`) that fail without the change.
- Update the player's manual (`docs/manual/README.md`) where it describes those hovers (grep "hover", "Pierces", "resistance"; the armour section is around line 368) and retake any screenshot the change makes stale, via the `yomi-manual` skill (screenshots may be unnecessary if none shows the changed hover; say which).
- Add or extend an e2e in the file for the scene touched (battle hover in `e2e/battle.test.ts`), if the hover is reachable through a probe (`src/testHook.ts`); otherwise the helper's unit test stands and you say why.
- Nothing may change a rule or a number: display only.

## Verification
- New unit tests fail before, pass after. `npm test` passes with `scripts/simulate.test.ts` and `src/engine/policies.test.ts` untouched (the guard: display-only, so no outcome moves; the 50-campaign hash `ce0eb94e…4133b6` needs no re-check unless a file under `src/engine|combat|game` changed beyond a read-only accessor, in which case say so and the orchestrator runs it).
- `npm run test:browser` for the e2e files touched, under `caffeinate -i`; `npm run build`.

## Completion criteria
- [x] Inventory of hover sites and the decision per site in the record
- [x] Pierce shown in each chosen hover with tests, manual updated (and shots retaken if stale); e2e green; index updated

## Execution record

### Hover inventory (every place a damage number, AP cost or range is rendered as hover/tooltip text)

| Site | Pierce already? | Decision |
|---|---|---|
| Inventory stats panel (`InventoryScene.ts` ~1204) | yes, "Pierces: N resistance" | unchanged |
| Gear lines, comparisons, one-liners (`gearCompare.ts`), item description (`inventory.ts` 180), rune lines (`runes.ts` 112) | yes | unchanged |
| Foe hover panel, routine strikes ("claw 1d4+2, claw 1d4+2") (`foeInfo.ts` `effectLines`) | no | **added** ", pierces N" after the strikes (foe's `armorPierce`, N > 0) |
| Foe hover panel, areas that go through resistance (Sweep, Rock, Volley: "cut by armour") | no | **added** ", pierces N" (the engine passes them through `effectiveResistance(attacker)`) |
| Foe hover panel, areas that ignore resistance (breath, spit, gaze) | n/a | not added: pierce plays no part |
| Foe hover panel, weapon strikes of techniques ("weapon blow, +6 dmg") and spells | n/a | not added: no weapon dice shown; the weapon's pierce is on the gear/inventory lines; spells ignore resistance |
| Foe with no ability: no panel at all (its basic attack's dice are not shown anywhere) | n/a | not added: no damage number is shown |
| Hero technique descriptions (`abilityList.ts`) | n/a | not added: static text and spell dice only, no weapon dice; spells ignore resistance |
| `perkTree.ts` `costWords`, `skillMenu.ts` targeting hints, `attackPlan.ts` | n/a | AP/range only, no damage number: not added |
| Battle hit-chance nameplate label (`addHitChanceLabel`) | shows resistance left after pierce ("-N dmg") | unchanged, by the task |
| World / party / encampment hovers | n/a | no attack numbers shown |

### Record
- `UnitSnapshot` extends `CombatantStats`, so `armorPierce` was already on the foe the panel receives: no change under `src/engine/`, `src/combat/` or `src/game/`; `LOG_SCHEMA_VERSION` untouched; refactor guard and policies test untouched.
- Code: `src/scenes/foeInfo.ts` (`describeAbility` takes `armorPierce` from the stats it is given; helper `piercing`). Tests: `src/scenes/foeInfo.test.ts` (red before: 1 failed, runlog #421; green #422); e2e `e2e/debug.test.ts` "shows how much resistance ..." (ogre camp, `foeInfo` probe; #424, 6 passed).
- Manual: the "Hover over a monster" paragraph in `docs/manual/README.md` says it. `battle-dragon.png` retaken (the dragon panel now shows "pierces 14"; checked by eye); `battle-salamander.png` not retaken (Fire Spit ignores resistance, the panel is unchanged). The armour section needed no edit. `docs/reference/scenes.md` `foeInfo.ts` line updated.
- Gates: `npm test` #425 failed on one load timeout (blight.test, 5s) and #436 on seven load timeouts in unrelated files (machine loaded by other worktrees); the six failing files rerun alone pass, 250 tests (#438). The first of these runs, #425/#436, also included tsc passing. `npm run build` #431 exit 0.

### Review round 1 (coordinator, after a clean review)
- Found: foes that pierce with their basic blow (Wolf 4, Barrow Wight 8, Basilisk 9, Stone Golem 9, Blight Cultist 10, Blight Lich 14, Blight Horror 2, Hobgoblin Chief 1, Armoured Troll 1) showed it nowhere; the manual's "claw 1d4+2 ... pierces 3" example was no real monster.
- Fixed: `foeInfoLines` adds "Blows pierce N" (N > 0) after the wards unless a strike line already says ", pierces N"; a foe with no abilities now has a panel (name and that line). Tests in `foeInfo.test.ts` (no-ability foe, gaze and spell foes, routine-strike foe not repeated, zero pierce empty; the fire-spit test now expects the line too). E2e: wolf pack hover in `e2e/debug.test.ts`. Manual: real Worg Rider line and the "Blows pierce" line described. No screenshot retaken: the salamander has no pierce, the dragon's panel already says it in its strike line.
- Gates: foeInfo #449 (25 passed), e2e debug #452 (7 passed; #450 failed on my first e2e draft, a wrong unit-name lookup), build #451, `npm test` #455 (3087 passed).

### Review round 2 (re-review of d7cb87c)
- Verdict clean (reviewer gates #457, #459, #462). Non-blocking point, left as is: for the Ogre and Hill Giant the "no repeat" rule hides "Blows pierce N", because their area line already says ", pierces N".
