# Step 03: Trial: the visit's order (only if the orchestrator directs)

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.3, §4.7, §6.2, §8 Q3, S17-R4 · [Log](log.md)

**Difficulty: opus / opus.** One call moves in the home visit, but it is not gated, so it may move the early campaign, and the keep rule weighs the workshop against the kit and stage 16's figures. The reviewer checks K2's working against the `.txt` files, that a revert leaves `facilities.ts` unchanged, and on a keep the guard and the order's doc lines.

**Expected time:** 0 if skipped; otherwise 1.5 h (about 32 min of runs at the tripled times), or 3.5 h if the hash moves and the early bands run.

## Run only if

- the orchestrator directs it, on the user's request (the user's Q3 answer was (a): accept the workshop's fall and report; K2 only if asked).
- Otherwise row 03 is `skipped (Q3 (a))`. The orchestrator sets it when it reaches step 04 without such a request.

## Objective

Sell the gear replaced at a home visit before the buildings' second pass (7b), so the workshop, not the shrine, takes its gold; keep it by K2 or revert it.

## Requirements and context

- **S17-R4:** trial K2: at a home visit the replaced gear is sold before step 7b, so the buildings' second pass, not the shrine, has its gold. Kept by §6.2's rule.
- **Why (design §4.7):** under K1 the shrine's gold by level 10 rose from 15 to 47 while the workshop at level 10 fell from 1.2 to 0.8 (accepted 1.1): the replaced gear's sale (step 8) comes after 7b.
- **Early reach (design §5.3):** a replaced item in `one`'s visits moves it too, so the 50-campaign check decides whether `one`, `company` and `rl10` are measured.

### Contract produced: K2 (copied unchanged from the index)

- In `visitFacilities` (`scripts/campaign/facilities.ts`), the `sellAll()` that follows step 7b moves to just before it, so the gold of the gear replaced in 5 and 7 reaches the workshop, post, infirmary and Lodge (7b) before the tempering, runes, crafts and shrine (8).
- The doc comment's list and `scripts/CLAUDE.md`'s order line follow ("… tiers 1–2 bought, what was replaced sold, the buildings again …").

### Keep rule K2 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| K2 (step 03) | the kept state before it | the workshop at level 10 rises to **1.1 or more**; `Kit at 10` mean falls by no more than 0.03; stage 16's figures hold as in K1; if the hash moved, `one`, `company`, `rl10`, the days and the heroes dead in band |

"Stage 16's figures hold as in K1": the Source at least 40; the first vanguard at 7, 9 and 20 each no more than 0.02 below 0.99, 0.96, 0.85; the cost line at 7 and 9 no more than 0.02 above 0.10 and 0.13; out of days at most 5 of 100. "The kept state before it" is `log.md`'s last kept "Trials" row. A failed clause is a stop for the user (index stop rules): save the patch, revert, commit the figures.

### The bands

`one` 215 to 250, `company` 220 to 260, `rl10` 370 to 420, days (`one`) 243 to 297, heroes dead (`one`) at most 2.0.

### The guard regime (G; this step's row)

| Steps | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| 03 (K2) | may move (the visit order is not gated); re-recorded only if kept | as the guard | unedited |

## Dependencies and prerequisites

- Step 01 done with K1 kept; step 02 done or skipped. The orchestrator's direction recorded in this file's execution record.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-03-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before every commit.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once.
- `SAVE_VERSION` 37, `LOG_SCHEMA_VERSION` 27 unchanged.
- Commit as `Stage 17 step 03: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.
- `scripts/CLAUDE.md` is 2,255 of 8,000 bytes.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`).

**Inspected paths (at `a1372a12`):** `scripts/campaign/facilities.ts`: the doc comment's list (lines 72 to 98, items 7, 7b, 8), `sellAll` (107), the 7b block (176 to 180) and the `sellAll()` after it (182). `scripts/CLAUDE.md` line 8 (the home visit's order). `docs/reference/simulator.md` ("Campaigns": "then raises the post, workshop, infirmary and Lodge again …").

**Phase 1:** move the call, update the comment list; a test (in `scripts/simulate.test.ts` or the facilities tests) that a replaced item's gold is in the stock when 7b runs (for example: a visit whose replaced gear's sale pays for the workshop's next level, which it did not before). Run the K2 brief and write K2's working.

**Phase 2a, kept:** if the guard moved, re-record it (old and new figures, the reason, in the comment above `GUARD_RECORDS`) and set the new hash reference in `log.md`; `scripts/CLAUDE.md`'s order line and `simulator.md`; `npm test`; commit `Stage 17 step 03: the visit's order kept (figures)`.

**Phase 2b, a clause failed:** save `logs/s17-03/k2.patch`, revert, check `git diff -- scripts/campaign/facilities.ts` empty; if the hash had moved, run the check again (it must give the last reference); commit the figures with `log.md`, this file and the index; row 03 `blocked (…)`; hand over.

**Exclusions:** no other change in the visit's order.

## Measurement

One `yomi-measure` brief, label `s17-03`, one run at a time, in this order:
1. the 50-campaign check (2 min) (`npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt`, then `shasum -a 256 logs/guard-50.jsonl`);
2. `long` (100, seed 1), 30 min;
3. only if the hash moved: `one`, `company` (24 min each), `rl10` (48 min), 500 from seed 1.

**Report** in `log.md` "Step 03" and a "Trials" row: the workshop at 10 and at the end, `Kit at 10`, the shrine's level, R's keep figures (lines verbatim), the early bands if run, the hash, the wall times, K2's working.

**Stop:** at the end (its table); a failed clause; a band out; a run failing or past twice its time.

## Verification

- `npm test` passes through `runlog`; on a revert `git diff a1372a12 -- scripts/campaign/facilities.ts` is empty (or matches K1's kept tree).

## Completion criteria

- [ ] Skipped, or measured with K2's working in `log.md`.
- [ ] Kept (test, docs, guard as needed) or reverted (patch saved, tree clean), committed.
- [ ] The index's row 03 shows `skipped (…)`, `done (kept)`, `done (reverted)` or `blocked (…)`.

## Execution record
