# Implementation plan: first run (story, Scout and Wait, spell reach, the first fight)

Issues #29, #30, #32 and #33. Real story and tutorial copy with a tip at each moment the player can try something, and the End-turn tip in round 1 (#29). Scout reveals the lair's roster and one threat to prepare for, kept on the lair's hover; Wait rests like a camp day (#30). The battle legend says the shading is about weapon attacks, a destination's hover tells the AP left and what reaches whom, and a spell's Skills row outlines where it can be cast from (#32). Option A for the first fight (teaching only) and a report-only pacing line in the simulator (#33).

**Source design:** [docs/designs/first-run.md](../../designs/first-run.md), approved by the user on 2026-12-06 at `701eb92c`, copy as drafted. Answers: Q1 (b) Wait rests as a camp day, measured before and after, any out-of-band figure to the user; Q2 option A only (option B is **not planned**: only if a later playtest of A misses); Q3 voice the new and changed narrator lines (`yomi-sound`); Q4 keep the scouted roster on the lair hover, `SAVE_VERSION` 38. Feature record: [docs/features/first-run.md](../../features/first-run.md). Planned against `701eb92c`, branch `first-run`, worktree `/Users/ryan/personal/yomi-worktrees/first-run`.

## Scope and shared constraints

- **In scope:** R1–R14 and design §7. **Out of scope:** R15 / option B, options C and D, the design's non-goals (odds from a hypothetical destination, new art or backdrops, the sibling issues #31, #34–#37, any band change).
- **Node 26.** Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- **runlog.** Run suites through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "first-run step NN <role>" --timeout <s> -- <command>`: `npm test` `--timeout 900`; `npm run test:browser` (whole) `--timeout 2400`, one file `--timeout 900`.
- **Test first.** Rules and Phaser-free helpers get `domain` tests; `src/scenes/*Scene.test.ts` are jsdom smoke tests through the probe; what only the running game shows goes in `e2e/` (`npm run test:browser -- e2e/<file>.test.ts`). Helper modules in `src/scenes/` import no Phaser at runtime.
- **Code style.** Explicit `.ts` imports, `import type` for types, no enums, namespaces or parameter properties; `tsc` is the lint.
- **Refusals and derived numbers.** Actions return a refusal or null and check before changing. Nothing outside the engine draws from a battle's stream; scouting draws from no stream at all.
- **The refactor guard and the 50-campaign check** (`.claude/skills/yomi-balance/guards.md`). Step 02 is the **only** step that may re-record `GUARD_RECORDS` in `scripts/simulate.test.ts` (old and new figures in its doc comment), and only if Wait's rest moves play. Every other step keeps `npx vitest run scripts/simulate.test.ts` green unrecorded; a mismatch means the step changed play. Steps touching `src/game/` or `scripts/` (01, 02, 08) run the 50-campaign check: step 01 identical to the baseline `459aaf71…a913`; step 02 records the new hash in `log.md`; step 08 identical to step 02's hash. The policy snapshot never moves.
- **Simulations.** Never two at once; measurement goes through the `yomi-measure` agent (step 02). Only the user accepts a figure outside its band.
- **Saves and logs.** `SAVE_VERSION` 37 → 38 in step 01 only, no migration. `LOG_SCHEMA_VERSION` stays 27 (no battle event changes).
- **Checks per step.** `npm test` passes at the end of every step. Scene steps (03, 05, 06, 09, 10) also run the e2e files they name; 09 runs the whole browser suite.
- **Docs in the commit that makes them wrong.** Each step updates the `docs/reference/`, `CLAUDE.md` and `.claude/` lines it falsifies; step 10 does the manual and its screenshots.
- **Commits.** One commit per step on `first-run`, message `First run step NN: <title>`, no attribution lines, files staged by path. Never push.
- **Sibling branch `play-fixes`** (worktree `/Users/ryan/personal/yomi-worktrees/play-fixes`) changes BattleScene click hit-testing (#31), the post-battle points prompt (#34), resize hover (#35) and encounter-name articles (#36). See "Overlaps" below.

## Shared contracts

Copy these unchanged into the task files that produce or consume them.

**C1. `src/game/scouting.ts`, Phaser-free (step 01 → 02, 03).**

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

**C2. `WorldState.scouted: string[]` (step 01 → 02, 03).** Lair ids scouted. `newWorld` starts it `[]`; `runAction`'s `scout` case adds the id (once); `clearLocation` removes it; `save.ts` checks it is a string array; `SAVE_VERSION` 38. Rules and the simulator never read it.

**C3. Wait (step 02 → 03).** `runAction`'s `wait` case also runs `done.day.rested = rest(world, party)`, as `camp` does (still `party.confronting = null`). In `scouting.ts`:

```ts
/** "You wait a day before the Goblin Raiders, resting: 12 hp healed, mana restored." */
export function describeWait(locationName: string, healed: number): string
export const WAIT_HINT = 'Wait: spend a day in sight of the lair, resting as in camp (some hp, all mana), and you may then walk away. You learn nothing.'
```

**C4. `src/scenes/moveReach.ts`, Phaser-free (step 04 → 05).**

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

**C5. Story moments (step 06).** In `src/story/story.ts`: `battle_turn` gains `party: string` (the fighting expedition's id, so `battle_spells` can read its heroes); new `{ kind: 'battle_acted'; round: number; heroes: number; canAct: number }`. `BattleScene.continueBattle` raises `battle_acted` when control returns to the player with `round === this.savedRound` (`heroes`: standing player units; `canAct`: `actableUnits().length`), shown with `showStory`, not saved at once. Tip ids, order, conditions and copy: design §5.1 table and §6.3, copied into step 06.

**C6. Probes in `src/testHook.ts`.** Step 03, `WorldProbe`: `scoutHint: string`, `waitHint: string`, `scouted: boolean` (the lair the selected party stands before; false with none). Step 05, `BattleProbe`: `reachHint: string | null` (the "From here:" line while a move destination is hovered), `spellOutlines: Hex[]` (hexes outlined by a hovered spell row, else empty). The legend is read from the existing hint field.

**C7. Pacing line (step 08).** After a single battle's summary table (never with `--campaign`): `Pacing: rounds 2.55; rounds with no damage dealt 12.0%; first foe down in round 1.96; first landed hit by hero: Aldric 1.40, Brenna 1.62, Delwyn 2.10 (never in 132 of 500)`. Each hero's figure is the mean round of its first landed hit over the battles where it landed one; the parenthesis follows a hero only when it never landed in some battles.

## Tasks

| Step | Task | Outcome | Depends on | Scenes / e2e | Tier (eng / rev) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [Scouting domain and the saved scouted lairs](01-scouting-domain.md) | C1, C2; R6, R7 (domain); SAVE 38 | none | no | opus / opus | done (c0496e86) |
| 02 | [Wait rests, measured](02-wait-rests.md) | C3; R9; before/after measure; guard re-record if moved | 01 | no | opus / opus | done (c78e2b42) |
| 03 | [World scene: Scout and Wait](03-world-scout-wait.md) | R7, R8 on screen; C6 world | 01, 02 | `world.test.ts`, `debug.test.ts` | sonnet / opus | done (425b29c6) |
| 04 | [Move reach helper](04-move-reach-helper.md) | C4 with domain tests; R10–R12 logic | none | no | sonnet / sonnet | done (c32ee2a9) |
| 05 | [Battle scene: legend, reach line, spell outlines](05-battle-reach.md) | R10, R11, R12 on screen; C6 battle | 04 | `battle.test.ts` | opus / opus | done (fbe09a28) |
| 06 | [Tutorial tips and the battle_acted moment](06-tutorial-tips.md) | C5; R3, R4, R5 (tips) | 05 (same scene file) | `story.test.ts`, `battle.test.ts` | sonnet / opus | done (4c67855a) |
| 07 | [Cutscene copy and narration](07-cutscenes-voiced.md) | R1, R2, R5 (cutscenes); lines voiced (Q3) | none | `story.test.ts`, `audio.test.ts` | sonnet / sonnet | done (37fde07b) |
| 08 | [Simulator pacing line](08-pacing-line.md) | C7; R13 | 02 (hash reference) | no | sonnet / sonnet | done (`a81e9671`) |
| 09 | [First-run journey in the browser](09-first-run-e2e.md) | design §7 e2e "first run"; full browser suite | 03, 05, 06, 07 | `story.test.ts`, whole suite | sonnet / opus | done (`f2429c6d`) |
| 10 | [Manual, screenshots and final pass](10-manual-and-final.md) | Manual ch. 1, Monsters, Selecting and moving; `world-confront.png`, `battle-move.png` retaken, a scouted-lair shot added; R14 checks; docs sweep | 01–09 | `manual.shots.ts` | sonnet / sonnet | done (`c5e4ffa0`) |

## Execution order

01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10. Safe parallel groups, each only in its own worktree merged back before the step that needs it: 04 and 07 share no file with 01–03; 08 touches only `scripts/simulate.ts` and simulator docs but must not run a simulation while step 02's measurement runs. 05 and 06 both edit `BattleScene.ts`, so they run in order; 06 and 07 both edit `src/story/story.test.ts` (the `[Placeholder]` check), a mechanical merge. Checkpoints: the guard after every step; the 50-campaign check after 01, 02 and 08; the full browser suite in 09; the screenshot script in 10.

## Requirement map

| Req | Requirement | Step |
| --- | --- | --- |
| R1 | Intro gives a reason and the first objective | 07 |
| R2 | Source cutscene copy | 07 |
| R3 | Each tip at its moment | 06 (domain), 09 (journey) |
| R4 | End-turn tip in round 1 before the first End Turn | 06, 09 |
| R5 | No `[Placeholder]` in `CUTSCENES` or `TUTORIAL` | 06 (tips), 07 (cutscenes; test covers both) |
| R6 | Scout reveals roster and a warning | 01 (domain), 03 (message) |
| R7 | Scouted roster on the lair's hover until cleared | 01 (`scouted`, save), 03 (`hexInfo`) |
| R8 | Scout and Wait hovers; footer line distinguishes them | 01 (`scoutHint`), 02 (`WAIT_HINT`), 03 |
| R9 | Wait rests as a camp day (Q1 b) | 02 |
| R10 | Legend names weapon attacks | 04 (`moveLegend`), 05 |
| R11 | Destination hover: AP left, weapon, spells reaching foes | 04 (`reachFrom`, `reachLine`), 05 |
| R12 | Spell row outlines castable destinations | 04 (`castableFrom`), 05 |
| R13 | Report-only pacing line | 08 |
| R14 | Option A: teach positioning, caster acts round 1, no rule change | 06 (`battle_spells`, `battle_flank`), 01 (rule-6 warning), 05, 10 (guard and hash check); human playtest after the plan |
| R15 | Option B | not planned (Q2) |
| §7 Manual | Ch. 1 tips, Monsters, Selecting and moving; screenshots | 10 |
| §7 Assets | Narration rendered, `yomi-asset-check` | 07 |
| §7 Measure | Wait before/after (`one`, `company`, `rl10`, 50-check) | 02 |

## Overlaps with `play-fixes`

- **#31 (click hit-testing) and #35 (resize hover)** edit BattleScene's pointer and hover code (`onPointerMove`, `refreshHover`), where step 05 adds the reach line and step 06 nothing. Step 05 keeps its logic in `moveReach.ts` and its scene edit to `refreshHighlights`, the `move` case of `refreshHover` and the Skills row handlers. Whichever branch merges second rebases; the reach line must clear on resize as #35's fix requires of hover state.
- **#34 (post-battle points prompt)** changes how a hero's skills open after a level. Step 06's `world_level` tip text ("Open their panel and press P for the skill trees, or S to raise skills") must match main at the time; step 10 rechecks it if `play-fixes` has merged.
- **#36 (articles)** changed `worldEvents.ts`'s sighting line to `theName`. Steps 01–03 use `theName` from `worldMap.ts` (unchanged by `play-fixes`) for the Scout and Wait messages; no conflict. Step 10's manual text quoting a sighting should follow whichever is on main.
- `play-fixes` has uncommitted edits to `WorldScene.ts` (#37) and `e2e/saves.test.ts`; step 03 edits other parts of `WorldScene.ts` and step 01 raises `SAVE_VERSION`, which a saves test there may pin: rebase conflict expected, mechanical.

## Overall completion criteria

- Steps 01–10 done; on the last commit `npm test`, the refactor guard and `npm run test:browser` pass, and the 50-campaign hash equals step 02's.
- Every check of design §7 is covered by a test named in a step's execution record.
- `SAVE_VERSION` 38, `LOG_SCHEMA_VERSION` 27; no band changed; any out-of-band figure from step 02 accepted by the user in writing (recorded in `log.md`).
- After the plan (orchestrator, not a step): the human first-fight playtest of design §7 (`yomi-playtest`, seeds 1–5, before and after). Option B is planned only if it misses its targets.

## Open questions and planner decisions

No blocking question. Step 02 stops for the user if a figure leaves its band. Planner decisions:

1. `battle_turn` gains `party` (C5): `battle_spells` needs the fighting party, which the moment did not carry.
2. `describeWait` and `WAIT_HINT` live in `scouting.ts` beside Scout's words, so the scene builds none (design §5.2).
3. `describeScout` takes `again`; the scene reads `world.scouted` before acting. The "again" message wording is fixed in C1.
4. `scoutLines` writes a group as "Goblin ×2"; `describeScout`'s roster uses `withArticle` (`territory.ts`) for one, "2 Goblins" for more, joined "a, b and c".
5. The pacing line's per-hero figure is a mean round (C7); the design left its form open.
6. Old voice lines `intro.opening` and `source.sighted` are removed with their files; tests naming them (`storyAudio.test.ts`, `soundPlayer.test.ts`, `e2e/story.test.ts`) move to `intro.1`.

## For implementers

When you start a step, set its status here to `in progress`; when you finish, `done` with the commit hash. Record evidence, deviations and blockers in your task file's execution record, and anything the plan as a whole accumulates (measurements, hashes, review rounds) in [log.md](log.md). Keep this index short.
