# Step 03: World scene: Scout and Wait

[Index](index.md) · [Design](../../designs/first-run.md) §5.2 (Scene), §6.4, §7

Suggested tier: engineer **sonnet** (shape decided), reviewer **opus**. Touches scenes: **yes**; e2e: `e2e/world.test.ts`, `e2e/debug.test.ts` (it lays out the lair's buttons).

## Objective

Show on the world map what steps 01–02 made true: Scout's message reports the roster and warning, Wait's tells what rest healed, each button's hover says its cost and effect, the confronting footer line tells them apart, and a scouted lair's hover lists its foes until it is cleared.

## Requirements and context

- **R6 (message), R7 (hover), R8 (hovers and footer).**
- Footer line while confronting: "Monsters! Scout (a day: learn who they are), wait (a day: rest), attack or auto-resolve." (today: "Monsters! Scout them, wait, attack or auto-resolve." in `WorldScene.refreshHint`).
- Hovering Scout or Wait sets the footer hint the way hovering Auto-resolve does (`refreshHint`).
- `hexInfo` (`src/scenes/hexInfo.ts`) adds `scoutLines` under "Monsters, threat N: …" for a scouted lair, and "Not scouted." otherwise.
- The scene builds no words: messages and hovers come from `scouting.ts`.
- Existing code (inspected): `WorldScene.onLinger(how)` (~line 1753) sets "You scout …, but learn nothing new." / "You wait a turn. … do not stir." via `ownDays`; buttons made at ~line 409 (`createButton('Scout', …)`, `'Wait'`); probe destructures `[scout, wait, attack, autoResolve]` (~line 654); `actDay` returns the day report, whose `parties[].rested` is the hp healed.

## Contracts consumed (copy unchanged)

**C1. `src/game/scouting.ts`** (step 01):

```ts
export interface ScoutFoe { name: string; count: number; hp: number; ac: number; resistance: number; style: 'melee' | 'ranged' | 'caster'; range: number }
export interface ScoutReport { foes: ScoutFoe[]; warning: string }
export function scoutReport(world: WorldState, party: Expedition, location: MonsterLocation): ScoutReport
export function describeScout(report: ScoutReport, locationName: string, again: boolean): string
export function scoutLines(report: ScoutReport): string[]
export function scoutHint(world: WorldState, location: MonsterLocation): string
```

**C2.** `WorldState.scouted: string[]`: lair ids scouted, removed when cleared.

**C3** (step 02): `describeWait(locationName: string, healed: number): string` and `WAIT_HINT` in `scouting.ts`; Wait's day report carries `rested`.

## Contract this step produces (copy unchanged)

**C6 (world).** `WorldProbe` in `src/testHook.ts`: `scoutHint: string`, `waitHint: string`, `scouted: boolean` (the lair the selected party stands before; false with none).

## Scope and guidance

- `onLinger('scout')`: read `again = world.scouted.includes(here.id)` **before** acting, then `describeScout(scoutReport(...), here.name, again)`. `onLinger('wait')`: `describeWait(here.name, healed)` from the report.
- Pointer over/out on the Scout and Wait buttons sets and clears the footer hint as Auto-resolve's does.
- `hexInfo`: for a sighted monster lair, `scouted` → the `scoutLines` (built with the viewing party), else "Not scouted.". `hexInfo.test.ts` first.
- Probe fields of C6. `WorldScene.test.ts` (scene smoke) asserts the hints and the flag.
- Docs: `docs/reference/scenes.md` World section (Scout/Wait hovers and messages, hexInfo's scouted lines).
- Overlap: `play-fixes` has uncommitted `WorldScene.ts` edits (#37, the party list after a load); keep to `onLinger`, `refreshHint` and the button hovers.
- Excluded: tutorial tips (step 06), manual (step 10).

## Verification

- `hexInfo.test.ts`: scouted lair shows roster lines; unscouted shows "Not scouted."; cleared lair shows neither.
- `WorldScene.test.ts`: probe `scoutHint`, `waitHint`, `scouted`; hovering Scout/Wait sets the hint.
- `e2e/world.test.ts`: walk to the Goblin Raiders, hover Scout (hint), click Scout (message names Kobold, armour class 20), hover the lair (roster lines), `scouted` true.
- `npm test` (`--timeout 900`), `npm run test:browser -- e2e/world.test.ts` and `-- e2e/debug.test.ts` (`--timeout 900` each), via runlog. Guard green unrecorded.

## Completion criteria

- [ ] R6–R8 visible; C6 world probe fields.
- [ ] Tests above pass; commit `First run step 03: Scout and Wait on the world map`.
- [ ] Index status `done` with the hash.

## Execution record

Engineer (sonnet-tier brief). Runlog (label first-run-03-eng): world e2e whole #1424 (70/72; the two failures were old tests expecting the old words, updated), reruns of those two plus the new test 3/3, `debug.test.ts` #1426 12/12, `npm test` #1427 3340/3340 (includes the guard, unrecorded).

- Domain: `describeWait` leaves the hp part out when nothing healed ("resting: mana restored."), test first (step 02 carry-over).
- `hexInfo`: scouted lair lists `scoutLines` (viewing party), else "Not scouted."; cleared lair shows neither (no longer a location). Tests in `hexInfo.test.ts`.
- `WorldScene`: `onLinger` builds nothing itself; `again` read before the day; Scout/Wait hover sets the footer hint (`lingerHovered`, as `refreshHint`); confronting footer line changed; probe `scoutHint`, `waitHint`, `scouted`.
- Deviations: the orchestrator directed the unhurt Wait form ("resting: mana restored."), superseding step 02's single form; design §6.4 gives both. `WorldScene.test.ts` is only a registration smoke test (no scene runs under jsdom), so the hint and flag assertions live in the new `e2e/world.test.ts` test instead. Two existing e2e tests changed: the pointer stays on Scout after the click so the hint is "Already scouted" until the pointer leaves (the test now hovers a hex); and the wait message regex follows the new words.
