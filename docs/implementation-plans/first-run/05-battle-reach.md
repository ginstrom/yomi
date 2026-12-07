# Step 05: Battle scene: legend, reach line, spell outlines

[Index](index.md) · [Design](../../designs/first-run.md) §5.3 (Board), §7

Suggested tier: engineer **opus** (hover state in a large scene, overlap with `play-fixes`), reviewer **opus**. Touches scenes: **yes**; e2e: `e2e/battle.test.ts`.

## Objective

Use step 04's helper on the battle board: the legend names weapon attacks, hovering a move destination adds a "From here:" line, and hovering a foe-targeted spell's Skills row outlines the destinations it could be cast from.

## Requirements and context

- **R10:** legend `moveLegend(knowsFoeSpell(self))` replaces today's "Blue: move (faint: too few AP to attack), …" in `refreshHighlights` (weapon-only shading stays as is).
- **R11:** hovering a move destination appends `reachLine(reachFrom(...))` to the header hint, through `fitHint` like every hint. At most three spells, castable first.
- **R12:** hovering a foe-targeted spell's row in the Skills list outlines, in the spell highlight colour (`SPELL_HIGHLIGHT`), every legal move destination `castableFrom` returns. That row's greyed reason becomes `OUTLINED_REASON` when any exist. Leaving the row clears the outlines.
- No engine, save or log change. Scenes decide nothing: all arithmetic is in `moveReach.ts`.
- Existing code (inspected), `src/scenes/BattleScene.ts`: `refreshHighlights` (~line 1192) sets `baseHint` and shades moves (`preview.apCost + self.attackApCost <= self.ap`); `refreshHover` (~1335) handles intents `none | select | move | attack | skill`, with `markDestination` for `move`, and sets `hoverHint`; `showHint`/`setHint`/`fitHint` (~1421–1453); the Skills rows' `pointerover`/`pointerout` (~2339) call `skillRowHint(row)`; `skillMenuRows(self, legal, units)`; `engine.previewMove(unit, to)` gives `apCost`.

## Contract consumed (copy unchanged)

**C4. `src/scenes/moveReach.ts`** (step 04):

```ts
export interface StrikeReach { name: string; cost: number; castable: boolean; foes: string[] }
export interface Reach { apLeft: number; weapon: StrikeReach; spells: Array<StrikeReach & { spell: SpellId }> }
export function reachFrom(units: readonly UnitSnapshot[], self: UnitSnapshot, to: Hex, apAfter: number, rows: readonly SkillMenuRow[]): Reach
export function reachLine(reach: Reach): string
export function castableFrom(units: readonly UnitSnapshot[], self: UnitSnapshot, moves: readonly { to: Hex; apCost: number }[], rows: readonly SkillMenuRow[], spell: SpellId): Hex[]
export function knowsFoeSpell(self: Pick<CombatantStats, 'magic'>): boolean
export function moveLegend(spells: boolean): string
export const OUTLINED_REASON = 'No foe in range: outlined hexes reach one'
```

`apAfter` is `self.ap - preview.apCost`.

## Contract this step produces (copy unchanged)

**C6 (battle).** `BattleProbe` in `src/testHook.ts`: `reachHint: string | null` (the "From here:" line while a move destination is hovered), `spellOutlines: Hex[]` (hexes outlined by a hovered spell row, else empty). The legend is read from the existing hint field.

## Scope and guidance

- `refreshHighlights`: legend from `moveLegend`.
- `refreshHover`'s `move` case: compute the reach for `intent.action.to` and keep it as the reach line shown with the hint; cleared on every other intent and whenever `refreshHover` reruns (including after a resize).
- Skills rows: on `pointerover` of a foe-targeted spell row, `castableFrom` over the selected unit's legal `move` actions (with `previewMove`'s `apCost`); draw outlines on the hover layer; set the row hint with `OUTLINED_REASON` in place of "No foe in range" when outlines exist; on `pointerout` clear them.
- Probe fields of C6; `BattleScene.test.ts` (smoke) first.
- **Overlap with `play-fixes`:** #31 changes click hit-testing (pointer handlers) and #35 resize hover in this file. Keep edits to `refreshHighlights`, the `move` case of `refreshHover` and the Skills row handlers; do not restructure `onPointerMove`. Note in the execution record the hunks most likely to conflict.
- Docs: `docs/reference/scenes.md` Battle section (legend, reach line, spell outlines).
- Excluded: tips (step 06), manual and screenshots (step 10).

## Verification

- `BattleScene.test.ts`: with Delwyn selected, hovering a destination sets `reachHint` to the expected line; hovering the Magic Arrow row fills `spellOutlines`; leaving clears it; the hint shows the new legend.
- `e2e/battle.test.ts`: in the first Goblin Raiders battle, select Delwyn, hover a blue hex (reachHint present), open Skills, hover Magic Arrow (outlines non-empty), move out (empty); after a resize the reach line is gone until the next hover.
- `npm test` (`--timeout 900`), `npm run test:browser -- e2e/battle.test.ts` (`--timeout 900`), via runlog. Guard green unrecorded.

## Completion criteria

- [x] R10–R12 on screen; C6 battle probe fields.
- [x] Tests pass; commit `First run step 05: spell reach on the battle board`; index status `done` with the hash.

## Execution record

Engineer (opus), 2026-12-06, built on the `play-fixes` merge (e82bda63).

- **What now works.** R10: `refreshHighlights` takes the legend from `moveLegend(knowsFoeSpell(self))`. R11: `refreshHover`'s `move` case sets `reachHint` (`reachLine(reachFrom(…))`, `apAfter = self.ap - previewMove.apCost`, rows from `skillMenuRows(self, legal, units)` where the unit stands); `showHint` puts it under the base hint (grey, through `fitHint`). It is cleared at the top of every `refreshHover`, so it follows `boardPick`'s picked hex, and in `onPointerMove`'s over-a-button branch beside `hoverHint`; a resize recomputes it through #35's path. R12: a spell row's `pointerover` outlines `castableFrom` over the legal moves on a new `spellOutlineMarks` graphics in the floor layer; the greyed "No foe in range" reason becomes `OUTLINED_REASON` when any exist (hover and a number-key press on the greyed row); `pointerout`, `closeSkillMenu`, and a resize that leaves the pointer off every row clear them. C6 probe fields `reachHint`, `spellOutlines`.
- **Tests.** `src/scenes/BattleScene.test.ts`: a headless Phaser battle over jsdom (as `TradingPostScene.test.ts`), seed 1, Delwyn selected by a board press: legend, the exact line at offset (5, 5) ("From here: 5 AP left. Magic Arrow (4 AP) reaches Goblin, Kobold. Wand of Sparks (5 AP) reaches Goblin."), cleared off the board, Magic Arrow's row outlines (5, 5) with `OUTLINED_REASON`, cleared on pointerout. Red first on the old legend. `e2e/battle.test.ts` "spell reach while planning a move": the same through the browser, plus the resize (line gone with its hex or following the new one, back on the next hover) and the hint inside the header at 840×560.
- **Runs.** #1444 new e2e alone, 1 passed. #1445 `e2e/battle.test.ts` + `e2e/debug.test.ts`, 47 passed (a small refactor of `castableHexes` landed mid-run; rerun on the head below). Head runs: see the report lines appended below.
- **Deviations.** Outlines are drawn on their own graphics, not `hoverMarks`: `onPointerMove` clears `hoverMarks` on every move over the Skills list. `onResize` gained three lines (the hit test shared, the outline clear); `onPointerMove`'s button branch one condition; neither restructured. The reference's "usual hint kept to one line at 840" now reads "inside the header", since a caster's legend wraps to two lines.
- **Likely conflict hunks** (for later merges of `play-fixes` or main): `onResize`, the button branch of `onPointerMove`, `refreshHover`'s head and `move` case, `showHint`.
- **For later steps.** Step 06 edits `BattleScene.ts` next to these; `showHint` now composes `baseHint` and `reachHint`. Step 10's `battle-move.png` will show the new legend.
- **Head runs (fbe09a28).** #1446 `npm test`: tsc clean, 3334 passed, 26 failed, every failure "Test timed out" under the machine's load (progression, autoPlay, policies, bandits, blight, loot, TradingPostScene). #1448 those files, `BattleScene.test.ts` and the refactor guard alone: 561 passed, guard green unrecorded. #1447 the new e2e test: 1 passed.
