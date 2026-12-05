# Step 03: The damage line on the character panel

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.2 ("What the player sees"), S16-R3, S16-A3 · [Log](log.md)

**Difficulty: sonnet / opus.** **Player-facing.** The engineer (`model: "sonnet"`) adds a hover zone over one stat line and a Phaser-free helper for its words, whose shape is fixed below. It then runs the browser tests. The reviewer (model unset) checks:
- the hover in the running game at the panel's least size, against the stat block's tightening line spacing;
- the words against the rule's constants;
- that the probe is plain data;
- that no rule or figure changed.

**Expected time:** 2 to 3 h. There is no simulation; the browser tests take about 10 to 20 min.

## Objective

On the Character tab, pointing at the `Damage:` line shows what the hero's level adds ("+3 from level" at level 13) and the rule. The manual's §4 says so.

## Requirements and context

- **S16-R3:** the character panel's damage reads the derived figure, as today, and its hover names the damage line's share ("+2 from level" at level 11). Step 02 already wrote the manual's §7 rule.
- **S16-A3:** the character panel's damage hover for a level 13 hero names "+3 from level". The manual states the rule with its two numbers (step 02's §7 sentence; check it is there).
- **Index decision 6:** the stat block (`statBlock`, one Phaser text of all the lines) has no hover today. This step adds a hover zone over its `Damage:` line that shows the panel's existing tooltip. Putting the figure inline was the alternative; the design and the user's answer name the hover.
- **This step runs only if step 02 kept B1.** If B1 was not kept, mark row 03 `skipped`.

### Contract consumed: B1 (step 02; copied unchanged from the index)

In `src/character/character.ts`:

```ts
/** The level from which a character's blows grow, and the levels each further point takes (campaign §6.4's damage line). */
export const DAMAGE_LINE_FROM = 7
export const DAMAGE_LINE_STEP = 2
/** Weapon damage a character's level adds: 0 to level 8, 1 at 9 and 10, 2 at 11 and 12, … 5 at 17 and 18, 6 at 19 and 20. */
export function levelDamage(level: number): number {
  return Math.max(0, Math.floor((level - DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))
}
```

- `deriveCombatStats` adds `levelDamage(character.level)` to `damageBonus`, for every main hand (melee, bow, crossbow, wand) and bare hands. A technique that strikes with the weapon's damage carries it, as it carries strength's might.
- Unchanged: spells, techniques' own dice, on-hit damage, `imbueDamage`, and monsters' blocks.
- Bandits gain it through `banditStats`, which derives their stats with `deriveCombatStats`.
- The manual's §7 "Experience and levels" gains one sentence: "From level 9 every hero's weapon blows do 1 more damage, and 1 more every second level after (+6 at levels 19 and 20); bandits grow the same way."

If step 07 changed `DAMAGE_LINE_FROM` or `DAMAGE_LINE_STEP` (see `log.md`), use the kept values; the helper reads the constants.

### Contract produced: B1-P (copied unchanged from the index)

- On the Character tab (`InventoryScene`), pointing at the `Damage:` line of the "In battle" block shows the panel's tooltip. Pointing away hides it.
- Its lines come from a Phaser-free helper, `damageHoverLines(level: number): string[]`, in a `src/scenes/` helper module:
  - when `levelDamage(level) > 0`, first `+<levelDamage(level)> from level`;
  - always `From level 9, weapon blows do 1 more damage, and 1 more every second level.` Its numbers come from `DAMAGE_LINE_FROM` and `DAMAGE_LINE_STEP`; it says "every second level" when the step is 2, and "every <n>th level" otherwise.
- `InventoryProbe` (`src/testHook.ts`) gains `damageLine: { x: number; y: number; width: number; height: number } | null`: the hover zone on screen, or null off the Character tab. The existing `tooltip` probe field lists the lines while it shows.
- The manual's §4 "Character" gains one sentence: hovering the damage shows what the hero's level adds.

## Dependencies and prerequisites

- Step 02 done, with B1 kept.
- Read `e2e/CLAUDE.md` and `src/scenes/CLAUDE.md` ("Probes") before the browser work.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-03-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before the commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- No rule, figure or fixture changes; the 50-campaign hash, the refactor guard and the policy snapshot are untouched. `SAVE_VERSION` 37 and `LOG_SCHEMA_VERSION` 27 are unchanged.
- Commit as `Stage 16 step 03: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.
- `src/scenes/CLAUDE.md` is 5,009 of its 8,000-byte cap.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md`.

**Inspected paths (at `c8c84e3`):**
- `src/scenes/InventoryScene.ts`:
  - the Character tab's "In battle" block (about lines 663 to 673): `statLines()` plus `Critical:` joined into `this.statBlock`. Its line spacing tightens (12 down to 0) until it ends above `STAT_BLOCK_BOTTOM_MAX`, so the `Damage:` line's y must be worked out from the text's line height and spacing as drawn, not assumed. Wards and on-hit lines come before it.
  - the tooltip: `buildTooltip`, `showTooltip(item, x, y)`, `hideTooltip` (about 1368 to 1396) and `tooltipLines`. `showTooltip` takes an `Item`. Add a way to show plain lines (for example a `showTextTooltip(lines, x, y)` that both use) without changing how item tooltips look.
  - the probe (about line 440): `statLines`, `tooltip`.
- `src/testHook.ts`: `InventoryProbe`.
- `src/scenes/InventoryScene.test.ts`: the scene smoke tests (the `scenes` vitest project).
- `e2e/character.test.ts`: reads `panel.statLines`.
- `docs/manual/README.md` §4 "Character" (about line 257).

**Changes:**
1. The helper `damageHoverLines(level)` in a `src/scenes/` helper module (a new small module, or a fitting existing one), with a domain test: levels 8, 9, 11, 13 and 20 give no first line, then `+1`, `+2`, `+3` and `+6 from level`, and the rule line.
2. An invisible interactive zone over the `Damage:` line on the Character tab: it shows the tooltip with `damageHoverLines(this.character.level)` on `pointerover` and hides it on `pointerout`. The tooltip stays inside the panel (as `showTooltip` clamps).
3. The probe's `damageLine` (on-screen rect, scaled as the other probe rects are), null off the Character tab.
4. A scene smoke test in `src/scenes/InventoryScene.test.ts` if the smoke harness can reach the zone. Otherwise say why, and cover it in e2e.
5. An e2e test in `e2e/character.test.ts`: a new game, `level 13 all auto` through the debug console, open the panel (C), hover `damageLine`, and see a `tooltip` line `+3 from level`. Then hover away: the tooltip is empty.
6. The manual's §4 "Character" sentence. Check that step 02's §7 sentence is there.

**Screenshots:** `panel-character` shows a level 1 hero, whose damage figure is unchanged, and no shot hovers the damage. Retake nothing unless you find otherwise, and say what you found.

**Exclusions:** no change to the rule, the stat lines' text, or other tabs.

## Verification

- `npx vitest run <the helper's test> src/scenes/InventoryScene.test.ts` passes.
- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser -- -t <the new test's name>`, then `e2e/character.test.ts` whole, pass through `runlog` (about 10 to 20 min).
- In the running game at the least window size, the hover sits on the `Damage:` line with wards and on-hit lines shown. Check a hero with runes if the debug console can give them.

## Completion criteria

- [ ] B1-P is in, as the index states, with the helper's test, the smoke test (or the reason it is not possible) and the e2e test.
- [ ] The manual's §4 sentence is written, and §7's checked.
- [ ] Browser tests pass.
- [ ] Commit `Stage 16 step 03: the damage line on the character panel`. The index's row 03 shows `done` with the commit.

## Execution record

Engineer (sonnet), a1ced3e base.

- Built: `damageHoverLines` (`src/scenes/damageHover.ts`, test beside it); a zone over the stat block's `Damage:` line (`buildDamageHover`: row from the lines, pitch read off the drawn text's height and spacing); `showTextTooltip` shared with `showTooltip`; the tooltip now lives on the panel, not the Inventory tab's content, so it shows over the Character tab (`showTab` hides it on every change); `InventoryProbe.damageLine`; manual §4 sentence; §7's sentence was there (step 02).
- Smoke test: not possible, the `scenes` project's InventoryScene test only constructs the scene (no Phaser canvas in jsdom); covered by `e2e/character.test.ts` "names what the level adds to the damage when the Damage line is pointed at" (level 13: `+3 from level` and the rule; hover away empties it; null `damageLine` off the tab).
- Checked by screenshot (level 13 hero, 1280x800): tooltip sits on the Damage line and covers the lines above it. Not checked with wards or on-hit lines shown (the sword with runes would not equip through the console); the pitch is computed from the drawn text, not assumed.
- Runs: `npm test` #919 (3219 passed), `npm run build` #920, new e2e #918, full browser #921 (21 failed, all "execution context destroyed / timeout" across every file, while docs were edited under the dev server), then reruns clean: character #922 (18), audio+battle #923 (37), debug, encampment, exchange, menu, overlayScale, party, world #924 (132).
- Screenshots: none retaken (`panel-character` is level 1, unchanged).
- Review: clean, round 1 (opus); browser #925, npm test #926 at afc136c.
