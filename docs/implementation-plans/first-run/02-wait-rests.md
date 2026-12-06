# Step 02: Wait rests, measured

[Index](index.md) · [Design](../../designs/first-run.md) §4.3, §5.2, §6.4, §7 (Balance and measurement)

Suggested tier: engineer **opus** (moves campaign play; guard re-record), reviewer **opus**. Touches scenes: **no**.

## Objective

Wait gets an effect of its own (Q1 b): a day of Wait rests the party exactly as a camp day does. Because the simulated player waits, this moves campaign play, so it is measured before and after with `yomi-measure`, and the refactor guard is re-recorded if it moves.

## Requirements and context

- **R9:** Wait has an effect of its own. User's answer Q1 (b): Wait rests like a camp day, measured before and after; any figure out of band goes to the user.
- **R8 (domain half):** Wait's hover text `WAIT_HINT` and the message.
- Existing code (inspected): `runAction` in `src/game/company.ts`: `case 'wait'` sets `party.confronting = null`; `case 'camp'` does `done.day.rested = rest(world, party)` (`rest` in `src/game/camp.ts`: each member heals `restHealing` up to max, mana filled). Camping at a lair is refused (`canCamp`); Wait is not a camp and stays allowed there. `scripts/campaign/decide.ts` (~line 501): a party confronting a lair it should not fight waits one day, then walks off; so the simulator now rests on those days.
- After step 01, `scout` and `wait` are separate cases and `src/game/scouting.ts` exists (C1).

## Contracts this step produces (copy unchanged)

**C3. Wait.** `runAction`'s `wait` case also runs `done.day.rested = rest(world, party)`, as `camp` does (still `party.confronting = null`). In `scouting.ts`:

```ts
/** "You wait a day before the Goblin Raiders, resting: 12 hp healed, mana restored." */
export function describeWait(locationName: string, healed: number): string
export const WAIT_HINT = 'Wait: spend a day in sight of the lair, resting as in camp (some hp, all mana), and you may then walk away. You learn nothing.'
```

The lair name goes through `theName` (`worldMap.ts`).

## Dependencies

Step 01 (separate `scout`/`wait` cases; `scouting.ts`). Step 03 consumes C3.

## Scope and guidance

1. **Baseline first** (before editing code, on step 01's commit). The orchestrator runs the `yomi-measure` agent, one run at a time: `one`, `company`, `rl10` (each `--seed 1`, 500 campaigns) and the 50-campaign check. Recorded on main: `one` 234 (262 days, 1.0 dead), `company` 234, `rl10` 382, 50-check `459aaf71…a913`. Record the measured baseline in `log.md`.
2. Test first in `company.test.ts`: a wounded party confronting a lair that waits heals as `rest` would (the same total, mana full) and the day report's `rested` is that total; Wait does not add to `scouted`; Wait is still allowed where camping is refused.
3. Change `runAction`; add `describeWait`, `WAIT_HINT` with tests in `scouting.test.ts`. Fix the doc comments of `linger` (`worldMap.ts`) and `linger`'s callers that say waiting does nothing.
4. Run the guard. If it moves, re-record `GUARD_RECORDS` in `scripts/simulate.test.ts` with the old and new figures in the doc comment above it (`.claude/skills/yomi-balance/guards.md`). This is the **only** step allowed to re-record it.
5. **After**: `yomi-measure` again, same runs. Report a table: figure, before, after, band.
   - `one` 215–250; `company` 220–260; `rl10` 370–420; heroes dead ≤ 2.0; days 243–297.
   - If any figure leaves its band: **stop**, do not commit the rule; report to the orchestrator for the user (only the user accepts an out-of-band figure or changes a band).
6. In band: update the recorded figures (not the bands) where they are stated: `.claude/skills/yomi-balance/bands.md` recorded values and the 50-check hash line, `src/game/CLAUDE.md` ("`--near-source`: `one` 234, `company` 234, `rl10` 382"), `docs/reference/game.md` "Scaling" if it quotes them. Record the new 50-check hash in `log.md` (later steps compare to it).
- Docs: `docs/reference/game.md` (Wait rests as a camp day), `docs/reference/simulator.md` where the campaign's wait day is described.
- Skill files: `.claude/skills/yomi-balance/` (`SKILL.md`, `guards.md`, `running.md`, `bands.md`).
- Excluded: scene text (step 03). Never run two simulations at once.

## Verification

- `company.test.ts`, `scouting.test.ts` as above.
- `npm test` via runlog (`--timeout 900`), with the guard green (re-recorded only if moved).
- `yomi-measure` before and after, in `log.md`; 50-check hash recorded.

## Completion criteria

- [ ] C3 implemented and tested.
- [ ] Before/after table in `log.md`, all in band (or the user's written acceptance recorded).
- [ ] Guard green; re-record (if any) documented with old and new figures.
- [ ] Recorded figures and docs updated; commit `First run step 02: Wait rests as a camp day`.
- [ ] Index status `done` with the hash.

## Execution record

- Baseline (`yomi-measure`, 8b17b923): `one` 234 (262 days, 1.0 dead), `company` 234, `rl10` 382, 50-check `459aaf71…a913`; identical to the recorded figures.
- Tests first: `company.test.ts` "rests by waiting, as a camp day would, where camping is refused" (red: `rested` 0, then green), "rests nothing by scouting"; `scouting.test.ts` "Wait’s words" (red: no `describeWait`). The existing wait tests pass unchanged (full-hp party: `rested` 0).
- Rule: `runAction`'s `wait` runs `rest` (C3 as written); `describeWait`, `WAIT_HINT` in `scouting.ts`. Comments: `linger` (`worldMap.ts`), `decideGuard`. Docs: `game.md` (confronting), `simulator.md` (the guard's wait day), `src/game/CLAUDE.md` (`scouting.ts` line, shortened to stay under the 8 KB cap).
- `npm test` runlog #1420: tsc clean, 3336 of 3337 passed; the one failure was `claudeMd.test.ts` (`src/game/CLAUDE.md` at 8017 bytes), fixed and rerun alone, 17 passed. Guard runlog #1419, 295 passed, not re-recorded (play did not move).
- After (`yomi-measure`, c78e2b42): every figure identical, the three `.jsonl` byte-identical, 50-check identical (`log.md`). Recorded figures unchanged, so `bands.md` notes the 50-check identical at this step and `src/game/CLAUDE.md` and `game.md` "Scaling" need no change.
- Budgets: two measure rounds (three 500-campaign runs and the 50-check each); no other simulation.
- For step 03: `describeWait(locationName, healed)` writes "0 hp healed" for a full party (C3's one form); the scene may choose to show it so.
