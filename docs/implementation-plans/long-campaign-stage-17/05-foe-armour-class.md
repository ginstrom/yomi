# Step 05: Armour class on the foe hover

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.5, §4.9, S17-R6, A6 · [Log](log.md)

**Difficulty: sonnet / opus.** **Player-facing.** The engineer (`model: "sonnet"`) adds one line to a Phaser-free helper and follows its tests, the e2e test that counts the lines, and the manual's sentence. The reviewer (model unset) checks the panel in the running game (a foe with no ability now has a panel; it stays on screen), and the manual's wording against the code.

**Expected time:** 1 to 2 h. No simulation; the browser tests take about 10 to 20 min.

## Objective

Hovering a foe shows its armour class (and resistance, when it has any) on the first line under its name, so every monster and bandit has a panel.

## Requirements and context

- **S17-R6:** the foe hover's first line under the name gives the foe's armour class, and its resistance when it has any: `Armour class 70, resistance 3`. Every foe's hover then has a panel.
- **S17-A6:** `foeInfoLines` for a foe of armour class 70 and resistance 3 gives `['Blight Horror', 'Armour class 70, resistance 3', …]`; for armour class 12 and no resistance, `Armour class 12`.
- **Why first (design §5.5):** it is the figure the player compares with the heroes' chance to hit; stage 16's play script read the far Horror's 70 only through a nameplate's 44%.
- `UnitSnapshot` (`src/engine/battleEngine.ts`) carries `ac` and `resistance` (existing; the snapshot's `ac` is the BASE figure, not the current one. The scene passes `statsIn(units, foe)`'s `ac` and `resistance` as `foeInfoLines`'s second argument, so statuses and auras show: review round 1 departure).

### Contract produced: U1 (copied unchanged from the index)

- `foeInfoLines(unit: UnitSnapshot): string[]` (`src/scenes/foeInfo.ts`) returns `[unit.name, <armour line>, …the existing lines]`, where `<armour line>` is `Armour class ${unit.ac}, resistance ${unit.resistance}` when `unit.resistance > 0`, else `Armour class ${unit.ac}`. It never returns `[]`; the doc comment says so.
- The Battle probe's `foeInfo` lists the lines (existing). `e2e/debug.test.ts` waits for `foeInfo.length === 3` at about line 199; that becomes 4.
- The manual's §5 "Monsters' special attacks", "Hover over a monster" paragraph: the panel opens with the armour class and the resistance, so every monster has one; "so even a monster with no special attack has a panel" goes.

### The guard regime (G; this step's row)

Refactor guard unedited, green; hash identical (no check needed: scene files only); policy snapshot and estimate fixture unedited.

## Dependencies and prerequisites

- None. May run before or beside steps 01 or 03 with the orchestrator's go-ahead, **never beside step 02** (both edit `docs/manual/README.md`; index decision 8).
- Read `e2e/CLAUDE.md` and `src/scenes/CLAUDE.md` ("Probes") before the browser work; `.claude/skills/yomi-manual/SKILL.md` before the manual.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-05-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate; `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- No rule or figure changes. `SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27.
- Commit as `Stage 17 step 05: armour class on the foe hover`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.

## Scope and implementation guidance

**Inspected paths (at `a1372a12`):**
- `src/scenes/foeInfo.ts`: `foeInfoLines` (its doc comment says "[] for a unit with none of these"; the "Blows pierce" line notes "so a foe with no ability still has a panel").
- `src/scenes/foeInfo.test.ts`: its expectations, including any `[]` cases.
- `src/scenes/BattleScene.ts`: the panel (about 1448 to 1455, `foeInfoLines(foe)`; an empty list hid the panel).
- `src/testHook.ts` line 505: the probe's doc comment ("its name, then its abilities and wards") gains the armour line.
- `e2e/debug.test.ts` about line 199 (`foeInfo.length === 3`); search `e2e/` for other `foeInfo` reads.
- `docs/manual/README.md` line 386 ("Hover over a monster …").

**Changes:**
1. Tests first in `src/scenes/foeInfo.test.ts`: S17-A6's two cases; the old `[]` cases now give `[name, 'Armour class N']`.
2. `foeInfoLines` and its doc comment; the probe's doc comment.
3. `e2e/debug.test.ts` (and any other e2e reading `foeInfo`) follows.
4. The manual's paragraph (index decision 5): the panel opens with "Armour class 12" or "Armour class 70, resistance 3"; drop "so even a monster with no special attack has a panel".
5. `docs/reference/scenes.md`, if it lists the panel's lines.

**Screenshots:** `docs/manual/images/battle-attack.png` ("Hovering a foe shows the attack") and any shot showing a foe's panel: step 10 retakes them. Note which.

**Exclusions:** no other line of the panel changes; no nameplate change.

## Verification

- `npx vitest run src/scenes/foeInfo.test.ts` passes.
- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser -- -t <the foe-info test's name>`, then `e2e/debug.test.ts` and `e2e/battle.test.ts` whole, pass.
- In the running game (`fight source_guardians 20` in the debug console), hovering the Horror shows "Armour class 70, resistance 3" under its name; hovering a goblin shows a panel with its armour class.

## Completion criteria

- [ ] U1 as the contract, tests updated (S17-A6), manual paragraph written.
- [ ] Browser tests pass.
- [ ] Commit `Stage 17 step 05: armour class on the foe hover`; the index's row 05 shows `done` with the commit.

## Execution record

Commit d20258cd. `foeInfoLines` now returns `[name, armour line, ...]`, never `[]`; `unit.resistance ?? 0` because the snapshot field is optional. Tests in `src/scenes/foeInfo.test.ts` updated (test helper defaults `ac: 12`); `e2e/debug.test.ts` waits for 4 lines and reads the troll's and wolf's ac. Manual paragraph, `docs/reference/scenes.md` and the probe's doc comment updated.
Runs on d20258cd: `npm test` #1127 (3231 passed), `npm run build` #1128, `e2e/debug.test.ts` #1125 (12 passed), `e2e/battle.test.ts` #1126 (32 passed). Browser spot check of the Horror (`fight source_guardians 20`) not done by hand; the debug e2e covers the troll and wolf panels.
Screenshots to retake in step 10: `battle-attack.png`, `battle-salamander`, `battle-dragon` (all hover a foe; `e2e/manual.shots.ts`).

Review round 1 (found, fixed): the snapshot's `ac` is base, so Shielded, Marked, Cursed, Corroded and auras did not show. `foeInfoLines(unit, now = unit)` now takes the current figures; `BattleScene.refreshFoeInfo` passes `statsIn(units, foe)`. Test: a shielded foe shows the raised figure. Stale BattleScene comments fixed. The contract's one-argument form still works (default).

Review round 2 (clean, polish): manual wording now "its current armour class (statuses and auras counted)"; index U1 amended to the two-argument form; added a Corroded case (armour 20 to 15, resistance 3 to 1) to foeInfo.test.ts.
