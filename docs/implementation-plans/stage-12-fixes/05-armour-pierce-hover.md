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
- [ ] Inventory of hover sites and the decision per site in the record
- [ ] Pierce shown in each chosen hover with tests, manual updated (and shots retaken if stale); e2e green; index updated

## Execution record
