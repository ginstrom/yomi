# Step 04: The "+" message said once per gain of points (R3)

[Index](index.md) · [Design](../../designs/play-ui-follow-ups.md) · [Log](log.md)

**Tiers:** engineer sonnet, reviewer sonnet.

**Setup.** Work only in `/Users/ryan/personal/yomi-play-ui` (branch `play-ui-follow-ups`). If `node_modules` is missing (the first engineer), run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first; prefix every npm/npx/node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Browser tests: `e2e/globalSetup.ts` uses port 5273 with `strictPort: false`, so it moves to a free port by itself when another worktree holds 5273; never hard-code a port, run one browser run at a time, and a manual dev server uses `npm run dev -- --port 5473 --strictPort`.

## Objective

The world map's "N heroes have points to spend" prompt appears once per gain of points, not after every win or every overlay close; the portrait's "+" (`canAdvance`) stays exactly as it is.

## Context

- Q2 (decided): no stored build plan. Keep `canAdvance` (`src/character/progression.ts`) and the portrait "+". The play's never-clearing "+" came from the driver's `autoAdvance` plan; for a human the "+" is true.
- `advanceMessage(members)` in `src/scenes/worldEvents.ts` (~243) words the prompt from `canAdvance`; its test is in `src/scenes/worldEvents.test.ts` (~228). `WorldScene.advancePrompt` (~243, set ~508, refreshed ~1811 on overlay close) rebuilds it on every scene start and overlay close.
- `describeRewards` already says "reaches level N" after a win.
- Shared file with steps 01 and 05 (`WorldScene.ts`): this step follows 01.

## Work

1. A pure helper in `worldEvents.ts` (Phaser-free, tested in the domain project) implementing the re-prompt rule, e.g. `promptedAdvance(members, seen: Map<string, number>): { message: string; seen: Map<string, number> }` (choose the exact signature; record it in the Execution record and index). Rule: a hero is prompted for when their (skill points + perk points) total rose since the scene last prompted for them (or on the first map entry of a session with points waiting); `advanceMessage`'s wording is kept.
2. `WorldScene`: keep a per-scene `promptedFor` map (hero name to the points total last prompted), not saved; use the helper at scene start and after a victory that gave points; an overlay close no longer rebuilds the prompt unless the total rose (and still clears it when nothing can advance). The portrait "+" is untouched.

## Verification

- Domain tests for the helper: prompts on first sight; silent on repeat with the same total; prompts again when the total rises; silent and cleared when `canAdvance` is false; several heroes worded as `advanceMessage` words them now.
- `src/scenes/WorldScene.test.ts` smoke still passes; a world e2e in `e2e/world.test.ts`: win with points waiting, message once, then close the Inventory overlay and the message is not said again. `npm test`, `npm run build`, `npm run test:browser`. Guard unchanged.

## Completion criteria

- [ ] Message once per gain; "+" unchanged.
- [ ] Gate green; commit "Play UI follow-ups step 04: points message"; hash and helper signature in the index.

## Execution record


Engineer sonnet-tier. Helper: `promptedAdvance(members: readonly Character[], seen: Map<string, number>): string` in `src/scenes/worldEvents.ts`. It returns `advanceMessage` of the members who can advance and whose skill plus perk points are above `seen`'s entry (or unseen), and updates `seen` in place with every member's total (so spending lowers it and a later gain prompts again). It returns the message directly rather than `{message, seen}`.

- `WorldScene`: `promptedFor` map plus `promptedGame` (the map restarts when `gameState` is another object, a new game or a load); at create the prompt is `promptedAdvance(...)`; `promptAdvance()` (overlay close) shows a new gain's prompt, else only follows `advanceMessage` while a prompt is already shown, and says nothing when the line is empty. The portrait "+" is untouched.
- Tests: `worldEvents.test.ts` "promptedAdvance" (3 tests; runlog 427); `e2e/character.test.ts` "says the prompt to spend points once per gain, not after every overlay (R3)" (the plan named `e2e/world.test.ts`; the debug-console `xp` helper lives in `character.test.ts`). It failed on the old `WorldScene` (assertion on the repeated prompt) and passes now (runlog 429).
- Gate: `npm test` 3094 passed (430), `npm run build` (433). Full browser run (434): 5 failed of 197, all 60 s load timeouts under a loaded machine (character drag/tier-2, debug, party, world far-east drag); reruns: the four files passed except debug.test.ts (444), which passed alone (461).
- Docs: `docs/reference/scenes.md` worldEvents line.

### Review round 1 (sonnet): clean
Gates #465 (`npm test`) and #468 (character and world e2e, 85 passed). Non-blocking notes, none fixed: the e2e lives in `e2e/character.test.ts` (not `world.test.ts`); no test covers the reset on a different `GameState`, a win that gives points, or several parties. The index states the string-returning `promptedAdvance` signature.
