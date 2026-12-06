# Step 04: Move reach helper

[Index](index.md) · [Design](../../designs/first-run.md) §4.4, §5.3, §7

Suggested tier: engineer **sonnet** (pure functions to a fixed contract), reviewer **sonnet**. Touches scenes: **no** Phaser code (helper only).

## Objective

A Phaser-free `src/scenes/moveReach.ts` that says, for a move destination, how many AP remain and what the weapon and each foe-targeted spell would reach from there, plus the legend and the destinations a spell could be cast from. The engine is unchanged.

## Requirements and context

- **R10:** the legend says the blue shading is about weapon attacks.
- **R11:** hovering a destination tells AP left, whether the weapon can strike, and which foe-targeted spells reach which foes.
- **R12:** a spell's Skills row marks the destinations from which it could be cast this turn.
- A spell is listed only if the unit knows it and it targets a foe; the unit has the mana (`manaCost`); and its Skills row is enabled or greyed only for "No foe in range" or "Needs N AP" (recharging, "Once a battle" and the like exclude it).
- Same arithmetic as `attackPlan.ts`: weapon `attackApCost`, `attackRange` from `to`; spells `spellApCost`, `spellRange` (`src/combat/spells.ts`) from `to`. Distances by `hexDistance` (`src/grid/hex.ts`).
- Existing code (inspected): `skillMenuRows(unit, legal, units)` and `SkillMenuRow` (`why?: string`) in `src/scenes/skillMenu.ts`; `UnitSnapshot extends CombatantStats` (`side`, `hp`, `position`, `ap`, `mana`, `weapon?`, `magic`) in `src/engine/battleEngine.ts`. Today's legend in `BattleScene.refreshHighlights`: "Blue: move (faint: too few AP to attack), orange edge: free attack. Click a foe to attack."

## Contract this step produces (copy unchanged)

**C4. `src/scenes/moveReach.ts`, Phaser-free.**

```ts
export interface StrikeReach { name: string; cost: number; castable: boolean; foes: string[] }
export interface Reach { apLeft: number; weapon: StrikeReach; spells: Array<StrikeReach & { spell: SpellId }> }
/** What `self` could strike from `to` with `apAfter` AP left. Weapon: self.weapon ?? 'Weapon', attackApCost, attackRange. Spells: each foe-targeted spell self knows (self.magic) with the mana (manaCost), whose row in `rows` is enabled or greyed only for "No foe in range" or "Needs N AP"; cost spellApCost, reach spellRange. Foes: standing foes' names within reach of `to`, roster order. castable: apAfter >= cost and foes non-empty. Spells castable first, then roster order. */
export function reachFrom(units: readonly UnitSnapshot[], self: UnitSnapshot, to: Hex, apAfter: number, rows: readonly SkillMenuRow[]): Reach
/** "From here: 4 AP left. Magic Arrow (4 AP) reaches Goblin, Kobold. Wand (5 AP): too few AP." At most three spells, then the weapon; per strike "reaches A, B, C +N more" / ": too few AP" / ": no foe in reach". */
export function reachLine(reach: Reach): string
/** The legal destinations (`moves`, each with its previewed apCost) from which `spell` is castable. */
export function castableFrom(units: readonly UnitSnapshot[], self: UnitSnapshot, moves: readonly { to: Hex; apCost: number }[], rows: readonly SkillMenuRow[], spell: SpellId): Hex[]
/** Whether the unit knows a foe-targeted spell (SPELLS[id].target === 'foe'). */
export function knowsFoeSpell(self: Pick<CombatantStats, 'magic'>): boolean
/** "Blue: move (faint: too few AP for a weapon attack), orange edge: free attack. Click a foe to attack." + " Hover a hex for spell reach." when `spells`. */
export function moveLegend(spells: boolean): string
export const OUTLINED_REASON = 'No foe in range: outlined hexes reach one'
```

`apAfter` is `self.ap - preview.apCost`. In `reachLine`, foe names past three become "+N more"; a strike with AP but no foe in reach says ": no foe in reach".

## Dependencies

None. Step 05 consumes C4.

## Scope and guidance

- New `src/scenes/moveReach.ts`, `src/scenes/moveReach.test.ts` (domain project). Type-only imports with `import type`; no Phaser.
- Build test units from the ready-made party's Delwyn and the Goblin Raiders (as `battleSetup.test.ts` or `attackPlan.test.ts` set up an engine), or hand-made `UnitSnapshot`s.
- Docs: `docs/reference/scenes.md` "Helper modules in detail" (one entry for `moveReach.ts`).
- Excluded: any `BattleScene` change (step 05).

## Verification

- `moveReach.test.ts` (first), Delwyn's case (design §7): a destination four hexes toward the Goblin leaves 4 AP, Magic Arrow (4 AP) reaches both foes and the wand (5 AP) has too few AP; `reachLine` gives exactly the C4 example. Also: recharging and once-a-battle spells excluded; a spell without the mana excluded; foes past three cut to "+N more"; `castableFrom` lists only destinations with enough AP and a foe in reach; `moveLegend(false)` and `(true)`; `knowsFoeSpell` for a fighter and a mage.
- `npm test` via runlog (`--timeout 900`); guard green unrecorded.

## Completion criteria

- [ ] C4 exported exactly; tests pass.
- [ ] Commit `First run step 04: move reach helper`; index status `done` with the hash.

## Execution record

- Code and docs: `c32ee2a9` (`moveReach.ts`, `moveReach.test.ts` with 11 tests, `docs/reference/scenes.md` entry). The record and index status are in the following commit (the hash could not be in its own commit).
- `npx tsc` clean; `npx vitest run src/scenes/moveReach.test.ts` 11 passed. `npm test` on the committed head `c32ee2a9`: runlog #1436, exit 0, 121 files, 3351 tests passed (guard unrecorded, green).
- Deviation: the implementation and tests were written together, so the red run was not observed separately; one test-data mistake (a hex wrongly assumed out of reach) was fixed in the test, not the code. Test units are an engine built from a hand-made Delwyn (Wand, Magic Arrow, 5 AP weapon) and the Goblin and Kobold stat blocks, not the ready-made party.
- For step 05: `reachFrom` needs `rows` from `skillMenuRows(self, legal, units)` computed from the unit's current position and AP (the rows' "No foe in range" / "Needs N AP" are what admit a spell). `castableFrom` takes `self.ap - apCost` per move. Reach lines end each strike with a full stop; `reachLine` is exactly the C4 example.
