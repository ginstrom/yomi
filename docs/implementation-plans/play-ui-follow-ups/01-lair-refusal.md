# Step 01: Lair refusal (R5)

[Index](index.md) · [Design](../../designs/play-ui-follow-ups.md) · [Log](log.md)

**Tiers:** engineer opus, reviewer opus.

**Setup.** Work only in `/Users/ryan/personal/yomi-play-ui` (branch `play-ui-follow-ups`). If `node_modules` is missing (the first engineer), run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first; prefix every npm/npx/node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Browser tests: `e2e/globalSetup.ts` uses port 5273 with `strictPort: false`, so it moves to a free port by itself when another worktree holds 5273; never hard-code a port, run one browser run at a time, and a manual dev server uses `npm run dev -- --port 5473 --strictPort`.

## Objective

A click on the map that is refused must say why. Today a party standing before a lair (monsters) can be clicked away with no sign at all. First **reproduce** the silence (the design could not run the game and has not confirmed which path the play hit), then fix the path found. The message line shows: "Scout or wait first: <party> stands before <lair>." (the party's own wording, as `partyNoun` and `theName` give it elsewhere in `company.ts`).

## Context (inspected, not yet changed)

- `WorldScene.onMapClick` (`src/scenes/WorldScene.ts`, ~line 1432) calls `this.refused()` first (`advanceRefusal` in `src/game/company.ts`; it words "X stands before Y: scout, wait or attack" while `confronting` is set and the order does not answer). Past that it calls `walkTo` (`src/game/worldMap.ts`, ~493), which calls `startTravel` then `setOrder`'s 'travel' case (`company.ts` ~151). `setOrder` refuses with "<party> must first answer the monsters it faces." when `party.confronting !== null`.
- `onMapClick` plays `ui.error` only when `walk.reports.length === 0 && expedition.confronting === null`, and never shows any text. A refusal with `confronting !== null` (the order already answers, for example scout or wait given and no day passed yet) shows nothing at all.
- `refreshHint` (~1357) says "Scout, wait, attack or auto-resolve, or click a hex to move away." when `monstersHere` is true and `confronting === null`, promising a click that may not work.
- Existing text to stay consistent with: `advanceRefusal`/`dayRefusal` (~105-125) and the "must first answer" strings.

## Work

1. **Reproduce first.** Write failing tests before changing code, covering each way a party can be at a lair and click away: (a) `confronting` set, order idle; (b) `confronting` set, order scout or wait (answers the monsters) before a day passes; (c) `confronting === null` with `monstersHere` true (find how that state arises, for example after a scouting day or a fled/ended fight, and cover it); (d) after the order's day has passed. Domain tests in `src/game/company.test.ts` / `src/game/worldMap.test.ts` call `setOrder`/`walkTo` and record which paths return a refusal or silently do nothing. Then an e2e in `e2e/world.test.ts` that clicks a hex away from a lair and reads the message line from the world probe (`e2e/CLAUDE.md`; hexes via `worldHexOnScreen`, never pixel coordinates). Record in the Execution record and `log.md` which path(s) were silent.
2. **Fix.** Add the pure `travelRefusal(game: GameState, party: Expedition, to: Hex): string | null` in `company.ts`: for a party that faces monsters (`confronting !== null`, or whatever step 1 shows is the silent state) it returns "<partyNoun> stands before <lair>: scout or wait first." with the first words in the party's own wording ("Scout or wait first: <party> stands before <lair>." is the message line text; keep one sentence builder so the hint, the message and Next day share the words); otherwise `setOrder`'s own reason or null. `onMapClick` shows any refusal on `messageText` with the error cue and does not move the party. Adjust the signature if the reproduction shows a different silent state, and record the final one here and in the index.
3. Change the hint at a lair with `confronting === null` so it promises a click away only when one works.
4. Nothing may change an outcome: refusals leave the game untouched (check-before-change contract in `src/game/CLAUDE.md`).

## Verification

- The reproduction tests fail on the unmodified code (show that in the Execution record, then pass after the fix).
- `npm test` (the refactor guard `scripts/simulate.test.ts` unchanged), `npm run build`, and `npm run test:browser -- -t "<your world test name>"` then the whole `npm run test:browser`.

## Completion criteria

- [ ] Silent path(s) named in the Execution record, with the failing test shown.
- [ ] A refused click shows the reason on the message line, with the error cue; the party and day do not change.
- [ ] Hint no longer promises a click that does nothing.
- [ ] Gate green; commit "Play UI follow-ups step 01: lair refusal"; hash and final `travelRefusal` signature in the index.

## Execution record

