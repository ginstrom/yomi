# Implementation plan: play UI follow-ups

Four small play-UI fixes from a played campaign: a bigger recruit pool that never re-offers a dead hero (plus a Random recruit button), a quieter "points to spend" message, a reason shown when a click away from a lair is refused, and the death chance on the Auto-resolve button. No rule of battle or of the campaign changes.

**Source design:** [`docs/designs/play-ui-follow-ups.md`](../../designs/play-ui-follow-ups.md) (approved with Q1 pool 8 / show 5, Q2 message-only "+" change, Q3 a fallen name may return once the pool is spent). Feature record: [`docs/features/play-ui-follow-ups.md`](../../features/play-ui-follow-ups.md) (the orchestrator owns its State). History: [`log.md`](log.md). Written against `3b3525c` on branch `play-ui-follow-ups`, in worktree `/Users/ryan/personal/yomi-play-ui`.

## Tasks

| Step | Task | Outcome | Needs | Status | Commits |
| --- | --- | --- | --- | --- | --- |
| 01 | [Lair refusal](01-lair-refusal.md) | Reproduce the silent click away from a lair, then fix it; the refusal reads "Scout or wait first: <party> stands before <lair>." (R5) | none | pending | |
| 02 | [Recruit pool (domain)](02-recruit-pool.md) | `HALL_RECRUITS`, `RECRUIT_POOL`, `GameState.fallen`, `recordFallen`, `randomRecruit`, SAVE_VERSION 37 (R1, R2, R4, R7) | none | pending | |
| 03 | [Hall scene](03-hall-scene.md) | The recruit view shows up to 5 faces and a Random recruit button; `BattleScene` calls `recordFallen` (R1, R2, R4) | 02 | pending | |
| 04 | [The "+" message](04-plus-message.md) | The prompt is said once per gain of points (R3) | 01 (same file, `WorldScene.ts`) | pending | |
| 05 | [Death chance on the button](05-forecast-label.md) | `forecastLabel` carries "a hero dies N%" (R6) | 04 (same file) | pending | |
| 06 | [Docs and manual](06-docs-manual.md) | Reference, CLAUDE.md lines, manual text and retaken screenshots | 01 to 05 | pending | |

## Tiers (recommended; the reviewer at least matches the engineer)

| Step | Engineer | Reviewer | Why |
| --- | --- | --- | --- |
| 01 | opus | opus | An unknown cause to find by reproduction, across `company.ts`, `worldMap.ts` and `WorldScene`. |
| 02 | sonnet | opus | The shape is decided; the reviewer checks the save, determinism (R7) and the four new drafts' balance of roles. |
| 03 | sonnet | sonnet | Layout and wiring of a decided design; e2e proves it. |
| 04 | sonnet | sonnet | One pure helper and scene bookkeeping. |
| 05 | sonnet | sonnet | One function and a width check. |
| 06 | sonnet | sonnet | Mechanical docs; screenshots by the `yomi-manual` skill. |

## Execution order

Strictly 01, 02, 03, 04, 05, 06. No parallel group: 01, 04 and 05 all edit `WorldScene.ts`, 03 and 05 both edit `BattleScene.ts`, and 02 and 03 share the hall's code. 02 may run before 01 if the lair investigation stalls (they touch no common file); 03 needs 02. Integration checkpoint after 05: `npm test`, `npm run build` and `npm run test:browser` all green and the refactor guard unchanged, then step 06.

## Shared constraints (every step repeats the ones it needs)

- **Setup (first engineer only).** The worktree has no `node_modules`. Run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` once in `/Users/ryan/personal/yomi-play-ui` before anything else (Playwright's Chromium: `npx playwright install chromium` if the browser tests report it missing). Prefix every `npm`/`npx`/`node` command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- **Work only in `/Users/ryan/personal/yomi-play-ui`** (branch `play-ui-follow-ups`). Never touch `/Users/ryan/personal/yomi` or `/Users/ryan/personal/yomi-stage-13`.
- **Gate.** `npm test` (`tsc && vitest run`) before each commit; `npm run build` for steps touching `src/`; `npm run test:browser` after any scene change (`e2e/CLAUDE.md` first). Verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Browser tests and ports.** `e2e/globalSetup.ts` serves the game on port 5273 with `strictPort: false`, so when another worktree's run (or a dev server) holds 5273 Vite takes the next free port and `project.provide('baseUrl', ...)` hands the tests the real URL. Nothing to configure for `npm run test:browser` or `npm run manual:screenshots`. Do not hard-code a port in a test. Run only one browser run at a time in this worktree, and do not use `make test-browser` (its container publishes fixed ports). For a manual dev server (not 5173, which the other worktrees may hold): `npm run dev -- --port 5473 --strictPort`, and stop it afterwards.
- **No outcome changes (R7).** `PREROLLS`, `READY_MADE`, the simulator's `hire` and every RNG stream stay as they are; `scripts/simulate.test.ts` (the refactor guard) must pass without being re-baselined. A needed re-baseline means a mistake: stop and report.
- **Saves.** Only step 02 raises `SAVE_VERSION` (36 to 37), with no migration. `LOG_SCHEMA_VERSION` is unchanged.
- **Contracts that cross steps** (names fixed here; task files copy them):
  - `src/game/party.ts`: `export const HALL_RECRUITS: readonly Preroll[]` (4 drafts; step 02).
  - `src/game/guildHall.ts`: `export const RECRUIT_POOL: readonly Preroll[]` (`[...PREROLLS, ...HALL_RECRUITS]`), `export const RECRUITS_SHOWN = 5`, `availablePrerolls(game): Preroll[]` (pool, minus company names, minus `game.fallen`; if empty, pool minus company names), `recordFallen(game: GameState, dead: readonly Character[]): void`, `randomRecruit(game: GameState): Preroll | null` (step 02; consumed by 03).
  - `src/game/gameState.ts`: `GameState.fallen: string[]` (oldest first, capped at `RECRUIT_POOL.length`, no duplicates); `newGame` gives `[]`.
  - `src/game/company.ts`: `export function travelRefusal(game: GameState, party: Expedition, to: Hex): string | null` (step 01; the exact shape may be adjusted by step 01's finding, which records the final signature in its execution record and here; consumed by `WorldScene.onMapClick`).
  - `src/game/forecast.ts`: `forecastLabel(forecast, short)` keeps its signature (step 05).
  - `src/scenes/worldEvents.ts`: a pure helper for the re-prompt rule (step 04), name and signature fixed by step 04 and recorded in its execution record.
  - Probe additions (step 03, `src/testHook.ts`): the hall's probe lists the Random recruit button as `randomRecruit` beside `create` and `back`, and the recruit view's faces as it lists them now.
- **Commits.** One commit per step once the gate passes, on `play-ui-follow-ups`, no push; files staged by path; message "Play UI follow-ups step NN: title"; no attribution lines. Record the hash in the table above.
- **Docs per step.** Each step fixes the CLAUDE.md / `docs/reference/` lines its own change makes wrong (caps: `scripts/claudeMd.test.ts`; `src/game/CLAUDE.md` is near its 8,000 byte cap, so keep edits to a few words or move detail to `docs/reference/game.md`). Step 06 does the manual and the rest.

## Requirement to task

| Requirement | Step |
| --- | --- |
| R1 up to 5 pre-rolled heroes from a pool of 8 | 02 (pool), 03 (view) |
| R2 no dead hero offered again | 02 (`fallen`, `recordFallen`), 03 (`BattleScene` calls it) |
| R3 quieter "+" prompt | 04 |
| R4 Random recruit | 02 (`randomRecruit`), 03 (button) |
| R5 reason for a refused click away from a lair | 01 |
| R6 death chance on the Auto-resolve button | 05 |
| R7 no outcome changes | every step; checked in 02 and 05 by the guard |
| Manual and reference updates | 06 |

## Completion criteria

- Every requirement's behavior is covered by a test named in its step; `npm test`, `npm run build`, `npm run test:browser` pass; the refactor guard is unchanged.
- The lair silence was reproduced by a failing test first (step 01), and its cause is recorded in the log.
- The manual and its two or more retaken screenshots match the game (step 06).

## Open questions and blockers

None blocking. Assumptions: (a) the lair silence path is unconfirmed (design, "Current system"), so step 01 starts by reproducing it and may change `travelRefusal`'s shape; (b) the four new recruits' names, roles and builds are the step 02 engineer's choice within the design's rules (distinct roles, passes `draftProblems`, the unused portraits dwarf, priestess, barbarian, rogue).

## For implementers

Update your step's status and commit hash in the table above; record evidence, deviations and blockers in your task file's Execution record; anything the plan as a whole accumulates (measurements, review summaries) goes in [`log.md`](log.md). Keep the index short.
