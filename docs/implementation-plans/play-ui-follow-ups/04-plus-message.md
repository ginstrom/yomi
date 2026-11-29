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

