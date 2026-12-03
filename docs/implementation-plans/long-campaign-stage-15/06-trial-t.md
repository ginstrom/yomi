# Step 06: Trial T, tier 2 from the post's level 2

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §5.5, §4.3, §6 (item 6), §8 Q2, Q3 · [Log](log.md) · Stage 14's trial: [stage 14 step 06](../long-campaign-stage-14/06-trial-t.md)

**Difficulty: opus / opus.** This is the stage's second rule of play and the only change that reaches `one`. Its keep rule spans the kit, the first vanguard, the workshop and five early figures, and it ends at the user's gate. On a yes it re-records the guard and changes texts, tests and the manual. The reviewer checks the keep rule's working, that the tree was left clean for the user's decision, and, on a yes, every text that reads the constant.

## Objective

Lower `TIER_TWO_LEVEL` from 3 to 2 on the kept state after step 04 (and 05) and measure it. Record K5's working, revert it, and bring the figures to the user (index decision 7). On the user's yes, keep it: texts, tests, the guard and the manual.

## Requirements and context

- **S15-R6:** trial C5, `TIER_TWO_LEVEL` 2, as stage 14's S14-R4b. Kept by K5 and the user's answer.
- **S15-A5 (C5's part):** a unit test of the rule. A level 2 post lists tier 2 at every grade, and a level 1 post lists none (as stage 14's S14-A3b). A reverted trial leaves no code. Its `long` figures and its keep or revert are in `log.md`.
- **The user's answer to Q2 (2026-12-03):** re-run T last, under K5, and bring the figures to the user before it is kept. Revert it if `rl10` falls below 357.
- **Q3:** the targets (`Kit at 10` at least 2.0; the workshop at least 2 at the end or at level 10) are reachable only through C5. If C5 is not kept, step 07 reports them missed.
- **Why again (design §5.5):** stage 14's verdict leaned on threat 9's fall (0.57 → 0.53), which §4.3 shows was mostly who fought. C1 now reads the first vanguard apart. Stage 14's T: `Kit at 10` 1.53 → 1.73; `one` 228, `company` 227, `rl10` 356; workshop at 10 1.5 → 1.0; 50-campaign hash `122e7d56…a0e1`.
- **Stage 14's patch** is at `/Users/ryan/personal/yomi-stage-14/logs/s14-06/t.patch` (git-ignored; against stage 14's code). Its execution record lists what a kept T needs: the post's Next line at level 2 ("Adds Fine gear, Lesser runes and steel gear."), the moved tests, S14-A3b's test, a guard re-record, the browser tests and the manual's three places.

### Contract produced: C5 (copied unchanged from the index)

- `TIER_TWO_LEVEL` (`src/game/tradingPost.ts`) becomes **2**.
- `sells`, `wareLevel`, `encampment.ts`'s `TRADING_POST_GEAR` and the post's `effect`, and the simulator's `tierUpGear` gate read the constant.
- `TRADING_POST_COSTS`' doc comment says "level 2 adds tier 2 (3 in stages 13 and 14, 4 before)".

### Contracts consumed

- **C1 (step 01):** `Kit at 10, main-hand mean: <M> (…)`, read to two decimals; the `First vanguard:` line's rate at 9; the `Workshop:` line's "at level 10" figure (formats in the index's C1).
- **Existing (stage 14):** `visitFacilities` raises the post to `TIER_TWO_LEVEL` with buying first, then `tierUpGear` when `world.tradingPost >= TIER_TWO_LEVEL`. Under T both move to post 2.
- **C2 to C4**, as kept (see `log.md`'s "Trials"). The kept state's `long` row is K5's comparison.

### Keep rule K5 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| C5 (K5) | the kept state after step 04 (and 05) | the kit rises by **at least 0.20** (C1's two-decimal line); the first vanguard at 9 holds; the workshop at level 10 at least 1.3; `one` (215 to 250), `company`, the days and the heroes dead (at most 2.0) in band; `rl10` at least 357; **and the user says yes** |

"Holds" means a fall of at most 0.03 (decision 5). `rl10` below 357 means T is reported as reverted (Q2); the user still decides.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **06** | may move under T. If T is kept, it is **re-recorded in this step**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS` | may move (stage 14: `122e7d56…a0e1`). Kept T sets a **new reference** in `log.md`'s "Guard references" |

Measure with the change uncommitted. The guard may fail under T before the user decides; re-record it only once T is kept.

## Dependencies and prerequisites

- Step 04 done, and step 05 done or `skipped`. The kept state is in `log.md`'s "Trials".
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once. Read `e2e/CLAUDE.md` before the browser run.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`); `.claude/skills/yomi-manual/SKILL.md` on a yes.

**Inspected paths (at `9de83be`):**
- `src/game/tradingPost.ts`: `TIER_TWO_LEVEL = 3` (line 45); `TRADING_POST_COSTS`' doc comment (line 28); `sells` (about 144 to 148) and `wareLevel` (about 154).
- `src/game/encampment.ts`: `TRADING_POST_GEAR` (line 69: `i + 1 === TIER_TWO_LEVEL ? … 'and steel gear'`), the post's `effect` (line 107) and `next` (line 117).
- `scripts/simulate.ts`: lines 1401 to 1459 (the visit's post raise and `tierUpGear` gate) and 2389 (`tierUpAtVisit`) read the constant.
- Tests that pin the level: `src/game/tradingPost.test.ts`, `src/game/encampment.test.ts`, `scripts/simulate.test.ts`, and any scene smoke or e2e test listing wares or level texts (`grep -rn "TIER_TWO_LEVEL\|steel" src e2e --include='*.test.ts'` and `e2e/`).

**Phase 1, the measurement (always):**
1. Set `TIER_TWO_LEVEL` to 2, uncommitted.
2. Run the 50-campaign check, then the **T** brief.
3. Write K5's working, clause by clause. Save the diff as `logs/s15-06/t.patch`, `git checkout` the file, and check `git diff` is empty. Run the 50-campaign check again: it must give the last reference.
4. Record the figures in `log.md` "Step 06" and a "Trials" row, commit `Stage 15 step 06: trial T measured (figures)` (`log.md` and this file only), set the index's row 06 to `blocked (the user's decision on T)`, and **stop**: hand the table to the orchestrator for the user.

**Phase 2, on the user's yes** (the orchestrator resumes this step):
1. Apply `logs/s15-06/t.patch` and update `TRADING_POST_COSTS`' doc comment.
2. Check the post's texts with the constant at 2: level 2 adds "Fine gear, Lesser runes and steel gear"; level 3 "Masterwork gear".
3. Add S15-A5's test (a level 2 post lists tier 2 at every grade; level 1 none). Move the tests that pinned level 3, giving the reason in their titles.
4. Re-record the refactor guard if it moved (G), and write the new 50-campaign reference in "Guard references".
5. The manual (`yomi-manual`): tier 2 from a level 2 post, in the facilities table's trading post row, "Tiers" ("Only a trading post of level 3 or more sells them") and the trading post's Buy list ("Masterwork at level 3 along with the second tier"); `grep -n "level 3" docs/manual/README.md` to find them. Retake the post's shots (`e2e/manual.shots.ts`, the post at levels 2 and 3) only if they show the wares; say what you found.
6. `game.md`'s trading post section and `levers.md`'s `TIER_TWO_LEVEL`, if they name level 3 (`levers.md` is at its cap: trim as much as you add).
7. `npm test`, `npm run build` and `npm run test:browser`, then commit `Stage 15 step 06: trial T kept (figures)`.

**On the user's no**, nothing more is done: the row shows `done (T reverted by the user)`.

**Exclusions:** no other constant, price or band change. No version change.

## Measurement

One `yomi-measure` brief, label `s15-06-t`, in this worktree only, one run at a time, after the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

- **The T brief:** `long` (100, seed 1), then `one`, `company` and `rl10` (500, seed 1). About 20 min, up to 40.
- **Report** in `log.md` "Step 06" (one table) and a "Trials" row:
  - R's readings from `long`, with C1's three lines verbatim, against the kept state;
  - the targets: the kit mean against 2.0 and the workshop (end and at 10) against 2, each met or missed;
  - `one` (with its days and heroes dead), `company` and `rl10` (with its `Kit at 10`);
  - the hash under T, and after the revert; the wall times;
  - **K5's working**, clause by clause, ending "for the user".

**Stop and bring the figures to the orchestrator** at the end of phase 1, always. Stop early (reverting first) when a run fails or exceeds twice its time, an early run shows `out of days`, a version would need raising, or the policy snapshot fails. A band out under T is recorded in K5's working; it is the user's to decide.

## Verification

- Phase 1: after the revert, `git diff` shows only `log.md`, this file and the index; the 50-campaign check gives the last reference.
- Phase 2: `npx vitest run src/game/tradingPost.test.ts src/game/encampment.test.ts scripts/simulate.test.ts` passes; `npm test`, `npm run build` and `npm run test:browser` pass through `runlog`.

## Completion criteria

- [ ] T measured, with K5's working in `log.md`, and the tree clean, at the user's gate.
- [ ] The user's decision recorded in `log.md` and the index.
- [ ] On a yes: C5 in, S15-A5's test passing, the guard and reference re-recorded if moved, the manual and the post's texts saying level 2, the browser tests passing, committed.
- [ ] The index's row 06 shows `done` with the commits.

## Execution record

### Phase 1 (engineer, opus; 2026-12-04)

- T applied uncommitted on `8b44d71` (code as `e4ac316`): `TIER_TWO_LEVEL` 2, `TRADING_POST_COSTS`' comment ("level 2 adds tier 2 … 3 in stages 13 and 14, 4 before"), S15-A5's test replacing S13-A3's listing test. `npx vitest run src/game/tradingPost.test.ts`: S15-A5 passed; 2 of 44 failed, the two tests pinning level 3 that phase 2 moves.
- One `yomi-measure` brief (label `s15-06-t`): the 50-campaign check under T `122e7d56…a0e1` (moved, 19 of 50; stage 14's T hash), then `long`, `one`, `company`, `rl10`. Wall about 19 min (budget 20 to 40, factor 3x). Figures and K5's working: `log.md` Step 06.
- K5: every measured clause met except **the workshop at level 10, 1.1 against 1.3**. Kit 1.50 → 1.71 (+0.21); first vanguard at 9 0.86 → 0.90; `one` 228 (262 days, 1.1 dead); `company` 227; `rl10` 359. Targets: kit 2.0 missed; workshop 2 met at the end (2.1).
- Patch saved to `logs/s15-06/t.patch`, files checked out, `git diff` empty; the 50-campaign check after the revert gives `5fc4a8f3…db7533` (runlog #758).
- Stopped at the user's gate. Phase 2 (on a yes) still needs: the two moved tests, the post's texts checked at level 2, the guard re-record and the new reference, the manual, `game.md`/`levers.md`, `npm test`, build and browser tests.

### Phase 2 (engineer, opus; 2026-12-04): the user's yes

- The user kept T (2026-12-04), accepting the workshop at level 10 at 1.1. `logs/s15-06/t.patch` applied on `29d9499`.
- The post's Next line: level 2 "Adds Fine gear, Lesser runes and steel gear.", level 3 "Adds Masterwork gear." (`TRADING_POST_GEAR` now holds the grades only; `next` adds "steel gear" at `TIER_TWO_LEVEL`). The effect at level 2 says "in iron and steel" (it lists the grades the post sells of iron; steel there is sold at every grade, Masterwork included, which the line does not say, as at level 3 before).
- Tests moved (reasons in titles or comments): `tradingPost.test.ts` two, `encampment.test.ts` three, `simulate.test.ts` two ("buys steel at grade 1 over iron at grade 2 from a level 2 post"; "changes nothing below `TIER_TWO_LEVEL`" on a level 1 post with 39 gold, checked identical at the old constant 3 with a scratch probe). S15-A5's test in.
- **The refactor guard did not move** under T (the five campaigns end with the post at 1), so `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` are unchanged; the doc comment above `GUARD_RECORDS` records that and the 50-campaign move. New reference `122e7d562daf7a53f71ce88515f1540ae8ab5c498fb528cfad46c64a5a1fa0e1` (19 of 50, 257 days; runlog #761).
- Docs: the manual's three places; `game.md`'s trading post; `simulator.md`'s two mentions. `levers.md` names no level for the constant: unchanged. No screenshot shows a changed screen (the post's shots are at level 4 and at a level 1 post's Goods; `encampment` shows the guild hall): none retaken.
- Runs: the three files, 338 passed (runlog #760); `npm test` 3 failed of 3,205, all timeouts under load (`autoPlay`, `policies` snapshot, `loot`; #762), and those three files alone 144 passed (#763); `npm run build` passed (#764); browser `encampment` and `world` 106 passed (#765).

### Review round 1 (reviewer: clean, 4 non-blocking findings; fixes in `c1a6f99`)

- **F1 fixed:** below level 3 the effect names steel apart: level 2 reads "Sells plain and Fine gear, steel gear at every grade, and Lesser runes. From level 4: 2 to 5 gold every 5 days." (`encampment.test.ts` lines 79 and 172). The manual does not repeat the line.
- **F2 fixed:** the `sells` test's title names `TIER_TWO_LEVEL` (level 2 since stage 15).
- **F3 fixed:** the trial B comment says stone (40 gold and 15 stone, 85).
- **F4 disputed in part:** stripping a member's armour cannot make the visit buy one. The gear loop skips an empty slot (`scripts/simulate.ts`, `if (!worn || !base) continue`), and a scratch probe (level 1 post, 39 to 100 gold, the archer's armour removed) left the slot empty every time. A level 1 post sells nothing better than the starting kit, so no purchase below the level can happen. The reviewer's other fix was taken: the comment says the test now pins only no tier-up and no raise below the level.
- Runs on the committed tree `c1a6f99`: `npm test` 3,204 of 3,205 passed (#768). The one failure is `scripts/records.test.ts`: `docs/features/long-campaign-stage-15.md`'s State section is 3,078 bytes against its 3,000 cap. That file was not touched by this step (left to the orchestrator). `npm run build` passed (#769); browser `e2e/encampment.test.ts` 38 passed (#770).

