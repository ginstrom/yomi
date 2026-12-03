# Step 06: Trial T, tier 2 from the post's level 2

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §5.4b, §6 (the order of measuring, item 6b), §8 Q2 · [Log](log.md)

**Difficulty: opus / opus.** This step makes the stage's one rule-of-play trial. It moves the player's game and may move the early bands, and its keep rule spans four bands and a floor. If T is kept and the hash moves, the guard is re-recorded here. The reviewer checks the keep decision against the figures and the texts that read the constant.

## Objective

If `long`'s `Kit at 10` mean is still below 2.0 after step 05, lower `TIER_TWO_LEVEL` from 3 to 2 and measure it. Keep it only by the user's rule (C11). Otherwise revert it and report the figure. If the mean is already at 2.0 or more, mark this step `skipped` and record why.

## Requirements and context

- **S14-R4b:** trial T. `TIER_TWO_LEVEL` is 2. The post's level texts and the manual read the constant. Kept only by §5.4b's rule and the user's answer to Q2.
- **The user's answer to Q2 (2026-12-02):** run T last, and keep it only if `long`'s `Kit at 10` mean rises by at least 0.2 and the early bands hold: `one`, `company`, the days and the heroes dead. Otherwise revert it. No further approval is needed to keep T when the rule is met.
- **S14-A3b:** with T kept, a level 2 post lists tier 2 at every grade, and a level 1 post lists none (stage 13's S13-A3 moved down a level). The manual and the post's level texts say level 2. The manual's change is step 10's. This step changes the code's texts.
- **Why (design §5.4b):** every policy variant ends with the post at 2.6 to 2.8. The last visit before level 10 often has the post below 3. Post 2 costs 85 gold from level 1 with its stone bought, against 210 for post 3.
- **Early risk:** `one` and `company` end with the post at 1.3. A few early campaigns reach post 2 and would now buy steel through G1 and step 7, so the 50-campaign hash may move.
- **Index decision 7:** if T meets its keep rule but `rl10` falls below 357, revert T and stop. The user decides.
- **Index decision 6:** if T is not kept, the plan goes on to steps 08 to 10 with the target reported short, and nothing else is tuned.

### Contract produced: C7 (copied unchanged from the index)

- `TIER_TWO_LEVEL` (`src/game/tradingPost.ts`) becomes **2**.
- `sells`, `wareLevel`, `encampment.ts`'s `TRADING_POST_GEAR` and the post's `effect`, G1's gate and G3's gate read the constant.
- `TRADING_POST_COSTS`' doc comment says "level 2 adds tier 2".

### Contracts consumed

- **C2 (step 03):** `tierUpGear` runs only when `world.tradingPost >= TIER_TWO_LEVEL`, so T moves G1's gate to post 2. Below the gate the visit is as before.
- **C3 (step 03):** (5) raises the post to `TIER_TWO_LEVEL` with buying first. Under T that raise stops at 2, and post 3 (Masterwork tier 1) comes from the stock in (5) or with buying in (7b), after the workshop.
- **C6 (step 05), if G3 was kept:** `tierUpErrand` reads `TIER_TWO_LEVEL`.

**C11, T's keep rule:**

| Change | Measured on | Kept when |
| --- | --- | --- |
| T | the kept state after G3; run only if the mean is still below 2.0 | the mean rises by **at least 0.2**, and `one` (215 to 250), `company` (220 to 260), the days (243 to 297) and the heroes dead (at most 2.0) are in band. `rl10` below 357 reverts T and stops (decision 7) |

"The mean" is always the mean of the three roles' main-hand tiers on `long`'s `Kit at 10` line.

### The guard regime (C9; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **06** | expected unedited and green. If kept T moves it, it is **re-recorded in this step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`, as stage 13 did | may move. If kept T moves it, it sets a **new reference**, written in `log.md`'s "Guard references" |

The guard may fail on T before you know whether T is kept. Measure with the change uncommitted. Re-record the guard only once T is kept, then commit. A reverted T restores everything. The policy snapshot stays green.

## Dependencies and prerequisites

- Step 05 done. Its kept state's `long` row in `log.md` is T's comparison, and its `Kit at 10` mean decides whether T runs.
- If the orchestrator ran step 07 before this step, its kept offsets are part of the state.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once. Read `e2e/CLAUDE.md` before the browser run.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`).

**Inspected paths (at `ca7cc4a`):**
- `src/game/tradingPost.ts`: `TIER_TWO_LEVEL = 3` (line 45); `TRADING_POST_COSTS`' doc comment (line 28, "level 3 adds tier 2 … 4 before stage 13"); `sells` (about 148) and `wareLevel` (about 154).
- `src/game/encampment.ts`: `TRADING_POST_GEAR` (line 70: `i + 1 === TIER_TWO_LEVEL ? … 'and steel gear'`) and the post's `effect` (line 107: `level >= TIER_TWO_LEVEL ? … 'in iron and steel'`). Check that the level 2 and level 3 texts read well with the constant at 2. For example, level 2 should add "Fine gear, Lesser runes and steel gear", and level 3 "Masterwork gear".
- Tests that pin the level: `src/game/tradingPost.test.ts`, `src/game/encampment.test.ts`, and any scene smoke or e2e test listing wares or level texts (`grep -rn "TIER_TWO_LEVEL\|steel" src/**/*.test.ts e2e/`).

**Changes:**
1. Set `TIER_TWO_LEVEL` to 2 and update `TRADING_POST_COSTS`' doc comment (keep the history: "3 in stage 13, 4 before").
2. Add S14-A3b's test: a level 2 post lists tier 2 at every grade, and a level 1 post lists none. Move the tests that pinned level 3, giving the reason in their titles.
3. Run the 50-campaign check, then the **T** brief, with the change uncommitted.
4. **Kept:** re-record the guard if it moved (as C9 says) and write the new reference. Run `npm run test:browser` (wares or level texts may be shown), then commit with the figures. Record for step 10 that the manual must say level 2: the facilities table, "Tiers", and the trading post's Buy list.
5. **Not kept:** `git checkout` the files and record the figures and the reason.

**Exclusions:** no other constant, price or band change. No manual edit (step 10). No version change.

## Measurement

One `yomi-measure` brief, label `s14-06-t`, in this worktree only, one run at a time, after the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

- **The T brief:** `long` (100, seed 1), then `one`, `company` and `rl10` (500, seed 1). About 20 min, up to 40.
- **Report** in `log.md` "Step 06" (one table) and a "Trials" row:
  - C8's readings from `long`: `Kit at 10` per role and the mean, with runes; the workshop, post and infirmary at the end; the `Workshop:` and `Tier up:` lines; the threat 9 win rate; tier-2 items bought; gold on gear; materials bought; `Kit at 15`; days and walking days; the Source of 100 and `At the Source at 20`;
  - the early bands: `one`, `company` and `rl10`, with days and heroes dead from `one`, and `rl10`'s `Kit at 10`;
  - the `Trade:` line's contacts for `one` and `company`;
  - the hash;
  - wall times;
  - **the keep rule's working,** then kept or reverted.

**Stop and bring the figures to the orchestrator** (index stop rules), leaving the tree clean, when:
- a run fails or exceeds twice its time;
- an early run shows `out of days`;
- T meets its rule but `rl10` is below 357 (revert T first; decision 7);
- the post at the end on `long` falls below 3 with T otherwise kept;
- a version would need raising, or the policy snapshot fails.

T failing its rule because an early band is out is **not** a stop: revert, record, and go on. The step ends by handing its table, and the final `Kit at 10` mean, to the orchestrator.

## Verification

- `npx vitest run src/game/tradingPost.test.ts src/game/encampment.test.ts scripts/simulate.test.ts` passes.
- `npm test` and `npm run build` pass through `runlog` before the commit, and `npm run test:browser` passes with T kept.
- After a revert, `git diff` is empty.

## Completion criteria

- [ ] T is skipped (mean at 2.0 or more, recorded), or measured and kept or reverted by C11, with the working in `log.md`.
- [ ] With T kept: C7 is in, S14-A3b's test passes, the guard and reference are re-recorded if moved, and the manual's lines are noted for step 10.
- [ ] Commit `Stage 14 step 06: trial T kept` (with figures), or `Stage 14 step 06: trial T reverted (figures)` for `log.md` only. The index's row 06 shows `done` or `skipped`, with the commit.
- [ ] The table is handed to the orchestrator.

## Execution record

- Step 05 bookkeeping first: index row 05 cites `5bd57d7`; step 05's outcome line in `log.md` (commit `8a505c3`, which also set this step in progress).
- T measured: `TIER_TWO_LEVEL` 3 → 2 only, uncommitted. Red run (`npx vitest run src/game scripts/simulate.test.ts src/scenes`, runlog #698): 11 failures, 8 of them the level pins this step would move (`tradingPost.test.ts` 3, `encampment.test.ts` 3, `simulate.test.ts` 2) and 3 load timeouts (`bandits`, `blight`, `loot`, 5000 ms, 380 s run).
- 50-campaign check under T: moved, `122e7d56…a0e1` (19 of 50). The T brief (`yomi-measure`, label `s14-06-t`): `long` mean 1.73 (1.7, 1.8, 1.7) against 1.53, +0.20; `one` 228, `company` 227, 262 days, 1.1 dead, all in band; **`rl10` 356, below 357**. Wall times 204 / 633 / 527 / 378 s (loaded; `one` and `company` about 2.5x C10, under the brief's 5x).
- **Stopped by decision 7:** T reverted (`git checkout src/game/tradingPost.ts`; `git diff` empty; the 50-campaign check back to `5fc4a8f3…7533`). Patch kept at `logs/s14-06/t.patch` (git-ignored). Full table and working in `log.md`, "Step 06". The refactor guard was never edited.
- No test, text or doc was changed for T, as it was not kept. If the user keeps T, this step resumes from the patch: the post's texts (`encampment.ts`'s Next line at level 2 should read "Adds Fine gear, Lesser runes and steel gear."), the moved tests, S14-A3b's test, a guard re-record if the 5-campaign guard moves, the browser tests, and the manual's three places noted for step 10.
