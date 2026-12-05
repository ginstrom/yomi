# Step 02: Trial: the economy (conditional)

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.2, §4.3, §4.6, §6.2, §8 Q1, S17-R3, A4 · [Log](log.md)

**Difficulty: opus / opus.** Two constants change, but they are game rules players see: every early figure may move, the refactor guard may need re-recording, and the keep rule reads the long campaign and three early bands before the user decides. The reviewer checks:
- E1's working against the `.txt` files;
- that a reverted E1 leaves `git diff` on `tradingPost.ts` empty (S17-A4);
- on a keep: the guard's re-record (old and new figures in its comment), the new hash reference, the manual's prices and the post's cost.

**Expected time:** 0 if skipped; otherwise 3.5 to 4.5 h, of which the E1 brief takes about 2 h 10 min at the tripled times (about 20 min actual).

## Run only if

- step 01 kept K1 **and** its `Kit at 10` mean is below 1.90 (the user's Q1 answer, (d)), **or** the orchestrator directs it.
- Otherwise mark row 02 `skipped (Kit at 10 <x> after K1)` and stop.

## Objective

Make tier 2 cheaper (`TIER_PRICE[2]` 2.5 → 2) and the post's level 2 stone-free, measure it on K1's kept state, and bring the figures to the user, who decides whether it stays (it changes the game).

## Requirements and context

- **S17-R3:** trial E1: `TIER_PRICE[2]` 2 (from 2.5) and the post's level 2 costs `{ gold: 40 }` (stone dropped), kept by §6.2's rule.
- **S17-A4:** with E1 kept, a steel longsword costs 24 and the post's next level from 1 costs 40 gold alone; with it reverted, `git diff` on `tradingPost.ts` is empty.
- **Why (design §4.6):** the post's level 2 (85 gold with the stone bought) and the five main hands (195) stand between a visit's gold and tier 2; E1 brings them to 196 against 280. Inferred ceiling about 1.8 alone; with K1 it acts on campaigns K1 left short. It reaches the early campaigns too (the posts in `one` rise), so the hash and the guard are expected to move.
- **Index decision 2:** E1 keeps only on the user's yes. This step measures, saves the patch, reverts, commits the figures and stops. The orchestrator relays the answer; a yes re-applies the patch and records the guard (Phase 3).

### Contract produced: E1 (copied unchanged from the index)

- `src/game/tradingPost.ts`: `TIER_PRICE` from `{ 1: 1, 2: 2.5 }` to `{ 1: 1, 2: 2 }`; `TRADING_POST_COSTS[1]` from `{ gold: 40, stone: 15 }` to `{ gold: 40 }`.
- A steel longsword or bow costs 24, a steel staff 32, a steel crossbow 36, a steel wand 60 (grade 1).
- The manual (§ the trading post: "A second-tier item costs 2.5 times …", the Masterwork example "12 × 2.5 × 8 = 240"; the facilities table's "40 gold + 15 stone") and `docs/reference/game.md`'s statements of the two constants change in the keeping commit.

### Keep rule E1 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| E1 (step 02) | K1's kept state | `Kit at 10` mean rises by **at least 0.10**; stage 16's figures hold as in K1 (against K1's start figures); `one`, `company`, `rl10`, the days and the heroes dead in band; **and the user agrees** (decision 2) |

"Stage 16's figures hold as in K1": the Source at least 40; the first vanguard at 7, 9 and 20 each no more than 0.02 below 0.99, 0.96, 0.85; the cost line at 7 and 9 no more than 0.02 above 0.10 and 0.13; out of days at most 5 of 100. K1's kept figures are in `log.md` "Trials".

### The bands

`one` 215 to 250 (234), `company` 220 to 260 (234), `rl10` 370 to 420 (382), days (`one`) 243 to 297 (262), heroes dead (`one`) at most 2.0 (1.0).

### The guard regime (G; this step's row)

| Steps | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| 02 (E1) | may move; if kept, **re-recorded in step 02** (`GUARD_RECORDS`, `GUARD_EVENTS_SHA256`, old and new figures and the reason in the doc comment above `GUARD_RECORDS`) | expected to move; a kept E1 sets a **new reference** in `log.md` | unedited (prices reach no battle in them); a failure is a stop |

## Dependencies and prerequisites

- Step 01 done with K1 kept (`log.md` "Trials" holds its figures).
- Never beside steps 05 or 06 (all three edit `docs/manual/README.md`), nor beside any simulation.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-02-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before every commit; `npm run build` before committing a `src/` change.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once.
- `SAVE_VERSION` stays 37 (items save by id; nothing saved holds a price) and `LOG_SCHEMA_VERSION` 27.
- Commit as `Stage 17 step 02: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`); `.claude/skills/yomi-manual/SKILL.md` (on a keep).

**Inspected paths (at `a1372a12`):**
- `src/game/tradingPost.ts`: `TRADING_POST_COSTS` (line 29), `TIER_PRICE` (line 83), the price formula (line 128).
- `src/game/tradingPost.test.ts`: line 481 expects `{ gold: 40, stone: 15 }`; price expectations elsewhere.
- `scripts/campaign/buying.ts` (`purchasable`, `buyAndRaise`) and `materialNeeds` read the costs; no code change expected there.
- `docs/manual/README.md`: line 593 (the facilities table, "40 gold + 15 stone"), line 682 ("2.5 times", "12 × 2.5 × 8 = 240").
- Search for other statements: `grep -rn "2\.5 times\|40 gold + 15 stone\|stone: 15\|TIER_PRICE" docs src e2e .claude --include=*.md --include=*.ts`.

**Phase 1, the measurement:**
1. Change the two constants, uncommitted; update `tradingPost.test.ts` (a steel longsword 24; the post's level 2 costs `{ gold: 40 }`), so `npx vitest run src/game/tradingPost.test.ts` passes. Other tests that pin prices or the post's cost may fail: fix their expectations, and list each.
2. The refactor guard is expected to fail: do not re-record it yet.
3. Run the E1 brief (below) and write E1's working, clause by clause (the measured ones; the user's agreement is the last).

**Phase 2, always:** save the diff as `logs/s17-02/e1.patch`, revert, check `git diff -- src/game/tradingPost.ts` is empty, run the 50-campaign check once more if the trial moved it (it must give the last reference), commit `Stage 17 step 02: the economy measured (figures)` with `log.md`, this file and the index, set row 02 `blocked (the user's decision)`, and hand the table over with a recommendation.

**Phase 3, on the user's yes (relayed by the orchestrator):**
1. Re-apply `logs/s17-02/e1.patch`.
2. Re-record the refactor guard (`GUARD_RECORDS`, `GUARD_EVENTS_SHA256`) with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`; write the new 50-campaign hash in `log.md`'s "Guard references".
3. The manual's two statements and `docs/reference/game.md`'s (E1's contract); if a manual screenshot shows a tier 2 price or the post's cost (`trading-post*.png`, `encampment.png`), leave it for step 10 and note it in `log.md`.
4. `npm test`, `npm run build`, commit `Stage 17 step 02: the economy kept (figures)`; row 02 `done (kept)`.

**On the user's no:** row 02 `done (reverted)`; nothing else.

**Exclusions:** no other price, cost or `TIER_TWO_LEVEL` change; no band change.

## Measurement

One `yomi-measure` brief, label `s17-02`, in this worktree only, one run at a time, in this order (2 h 10 min at the tripled times; about 20 min actual):

1. the 50-campaign check (expected to move);
   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```
2. `long` (100, seed 1), 30 min;
3. `one` (500, seed 1), 24 min;
4. `company` (500, seed 1), 24 min;
5. `rl10` (500, seed 1), 48 min.

**Report** in `log.md` "Step 02" and a "Trials" row: R's readings against K1's kept state (with the `First vanguard:`, cost and `Kit at 10` lines verbatim); `one` (with its days and heroes dead), `company`, `rl10`, each against its band; the hash; the wall times; E1's working.

**Stop:** always at the end (decision 2); earlier if a run fails or passes twice its time, or an early run shows `out of days`.

## Verification

- `npx vitest run src/game/tradingPost.test.ts` passes under the trial.
- After Phase 2: `git diff a1372a12 -- src/game/tradingPost.ts` is empty, `npm test` green with the guard unedited.
- After Phase 3: `npm test` (the guard re-recorded) and `npm run build` pass; S17-A4's prices hold.

## Completion criteria

- [ ] Skipped with the reason, or measured with E1's working and the "Trials" row in `log.md`.
- [ ] Figures committed with the tree reverted; the user's decision relayed.
- [ ] On a yes: patch re-applied, guard re-recorded, new hash reference, docs and manual statements, committed.
- [ ] The index's row 02 shows `skipped (…)`, `done (kept)`, `done (reverted)` or `blocked (…)` with the commits.

## Execution record
