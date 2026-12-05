# Step 04: The monster row keeps its place

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.4, §4.9, S17-R5, A5 · [Log](log.md)

**Difficulty: sonnet / opus.** **Player-facing.** The engineer (`model: "sonnet"`) changes how one row is centred, with the shape fixed below, and adds a smoke test and an e2e test. The reviewer (model unset) checks the row in the running game at 840 × 560 and a wide window, before and after the estimate arrives, and that no other row moved.

**Expected time:** 2 to 3 h. No simulation; the browser tests take about 10 to 20 min.

## Objective

Among monsters, Scout, Wait and Attack stay put while the Auto-resolve button's label grows from "Auto-resolve (…)" to its figure, so a quick click on Attack never lands on Auto-resolve.

## Requirements and context

- **S17-R5:** the world map's Scout, Wait and Attack buttons keep their positions while the Auto-resolve button's label changes: the monster row is laid out as if the Auto-resolve button had its widest label.
- **S17-A5:** in the world map among monsters, the x of Scout, Wait and Attack is the same with the label "Auto-resolve (…)" and with "Auto-resolve (win 75%, a hero dies 95%)"; at 840 × 560 the row stays inside the window right of the party column.
- **Why (design §4.9):** `layout` centres each footer row; `setAutoLabel` resizes the Auto-resolve button to its label (`footerWidth`: 10 px a letter plus 24, at least 96) and lays out again, so every button shifts left by half the growth, up to 125 px.
- **Why reserve, not fix the width (§5.4):** a 434 px button around "Auto-resolve (…)" would look broken; a fixed left edge keeps Attack still and the button the size of its words. The order Scout, Wait, Attack, Auto-resolve stays (the manual's and the tests').

### Contract produced: M1 (copied unchanged from the index)

In `src/scenes/WorldScene.ts`:

```ts
/** The width of the widest Auto-resolve label: the monster row is laid out for it, so the buttons before it never move as the estimate arrives. */
private static readonly AUTO_ROW_W = WorldScene.footerWidth(forecastLabel({ samples: 1, wins: 1, heroLost: 1, stalled: 0, fallen: [1] }, false))
```

- The label is "Auto-resolve (win >95%, a hero dies >95%)" (41 letters, 434 px). Step 06 adds `wonLost: 1` to this literal.
- `layout` centres the monster row (`this.buttons`: Scout, Wait, Attack, Auto-resolve) as if the Auto-resolve button were `AUTO_ROW_W` wide. Scout, Wait and Attack sit where that places them; the Auto-resolve button keeps its own width (`footerWidth(label)`) with its left edge where the reserved slot begins. The other rows are laid out as today.
- `setAutoLabel` still resizes the button and calls `layout`; `layoutForecastTip` still reads the button's own x.
- The World probe's existing `buttons.scout`, `wait`, `attack`, `autoResolve` (`ButtonProbe`) are what the tests read.

`footerWidth` is a `private static`, declared lower in the class (line 1017); a static initialiser that calls it must run after it is defined. If declaration order makes that awkward, compute the width once lazily or in a module-level constant from the same expression; keep the doc comment and the value.

### The guard regime (G; this step's row)

Refactor guard unedited, green; 50-campaign hash identical (no check needed: scene files only); policy snapshot and estimate fixture unedited.

## Dependencies and prerequisites

- None. May run before or beside steps 01 to 03 only with the orchestrator's go-ahead (index decision 8).
- Read `e2e/CLAUDE.md`, `docs/reference/e2e.md` and `src/scenes/CLAUDE.md` ("Probes") before the browser work.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-04-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate; `npm run build` before committing.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- No rule, figure or fixture changes. `SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27.
- Commit as `Stage 17 step 04: the monster row keeps its place`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.
- `src/scenes/CLAUDE.md` is 5,009 of 8,000 bytes.

## Scope and implementation guidance

**Inspected paths (at `a1372a12`):**
- `src/scenes/WorldScene.ts`: `this.buttons` built at about line 398 (the Auto-resolve button is `this.buttons[3]`, created with `forecastLabel(null, false)`); `setAutoLabel` (606); `footerWidth` (1017); `layout` (1045: the rows loop, `FOOTER_GAP`); `layoutForecastTip` (1306); the probe (about 637, `buttonProbe`).
- `src/game/forecast.ts`: `forecastLabel` (174).
- `src/scenes/WorldScene.test.ts`: the `scenes` smoke tests (jsdom).
- `e2e/debug.test.ts` (about line 141): already checks the widest label fits at 840 beside the rest of the row.
- `e2e/world.test.ts`: the world map's flows among monsters.

**Changes:**
1. `AUTO_ROW_W` and `layout`'s monster row, as the contract.
2. A scene smoke test in `src/scenes/WorldScene.test.ts` if the harness can lay out the row and change the label (Scout's, Wait's and Attack's x equal before and after). If it cannot, say why and cover it in e2e.
3. An e2e test (in `e2e/world.test.ts` or `e2e/debug.test.ts`): a new game, walk or `goto` among monsters, read Attack's x while the label is "Auto-resolve (…)" (or as soon as the buttons show), wait for the label's figure, read Attack's x again: equal; likewise Scout and Wait. At 840 × 560 the row's right edge (the Auto-resolve button's) stays inside the window and its left edge right of the party column.
4. `docs/reference/scenes.md`, if it describes the footer rows' centring: one clause.

**Screenshots:** the manual's world-map shots among monsters (`docs/manual/images/world-confront.png` and any other) move with the row; step 10 retakes them. Note which in the execution record.

**Exclusions:** no change to the other rows, the label's text, the battle screen's Auto button (design §5.8).

## Verification

- `npx vitest run src/scenes/WorldScene.test.ts` passes.
- `npm test` and `npm run build` pass through `runlog`.
- `npm run test:browser -- -t <the new test's name>`, then `e2e/world.test.ts` and `e2e/debug.test.ts` whole, pass through `runlog`.
- In the running game at 840 × 560, the row with the widest label fits and Attack does not move as the estimate arrives.

## Completion criteria

- [ ] M1 as the contract, with the smoke test (or the reason) and the e2e test (S17-A5).
- [ ] Browser tests pass.
- [ ] Commit `Stage 17 step 04: the monster row keeps its place`; the index's row 04 shows `done` with the commit.

## Execution record

### Execution record (engineer, sonnet tier)

- M1 as the contract: `WorldScene.AUTO_ROW_W` (a `private static readonly` placed just before `createButton`; `footerWidth` is a static method, so it exists when the initialiser runs), and `layout` centres a row as if `this.buttons[3]` were `AUTO_ROW_W` wide (`slotW`); the button keeps its own width at the slot's left edge. Other rows unchanged.
- Scene smoke test: not added. The `scenes` harness (`WorldScene.test.ts`) only constructs the scene (no running game, no layout); covered in e2e.
- e2e: `e2e/debug.test.ts`, "keeps Scout, Wait and Attack where they are as the estimate grows to its widest label (S17-A5)" (it needs the console's `hp 1 all` to reach the widest label). Red without the `WorldScene.ts` change (Attack x differed: 134 vs 219), green with it. A first attempt that waited for the "(…)" label in `world.test.ts` passed without the change (the labels' widths coincide), so it was dropped.
- `docs/reference/scenes.md`: one clause on the centring.
- Runs: `npm test` #1113 (3230 passed), `npm run build` #1114, `test:browser` world and debug files #1115 (3 timeouts under load at 60 s), reruns alone: debug.test.ts #1116 (12 passed), "drags to the far east" #1117 (passed).
- Screenshots that move: `docs/manual/images/world-confront.png` (among monsters); step 10 retakes it.

### Review round 1 (reviewer opus): clean

On `9287f8f0`: `npm test` #1118, browser `debug` #1119 (12/12), `world` #1120 (68/68); the three timeouts of #1115 did not reproduce. Non-blocking notes: the test compares against the "win X%" label rather than "Auto-resolve (…)"; the row sits left of centre while the label is short, by design §5.4. Nothing fixed or disputed.
