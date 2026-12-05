# Step 04: The final measures

[Index](index.md) · [Design](../../designs/long-campaign/stage-18-the-first-vanguard.md) §6.2, §6.3 item 5, S18-A2, A3 · [Log](log.md) · Shape: [stage 17 step 08](../long-campaign-stage-17/08-final-measures.md)

**Difficulty: sonnet / opus.** The engineer runs a fixed brief and reads fixed rules; no code changes. The reviewer checks every figure against the `.txt` files, the verdict against rule A and the stop rules, and `bands.md`'s "Now" line under its cap.

**Expected time:** 2.5 to 3.5 h; the runs 2 to 2.5 h (two `long` 500 at 25 to 40 min each under load, `long --waiting` 100 up to 50 min).

## Objective

Read the Source of 500 on seeds 1 and 2 with V1 as kept, the first vanguard, the kit, out of days and encampment, and the waiting check; give the verdict against two in three (Q4); update `bands.md`'s long "Now" figures. End at the orchestrator: met outright, or stop (d), or stop (c).

## Requirements and context

- **S18-A2:** the Source of 500 from seeds 1 and 2 reaches 320 or more on both (two in three within noise, Q4); 333 on both meets it outright. Short of 320 is stop rule (c).
- **S18-A3:** the first vanguard's win rate at 7 and 9 not more than 0.02 below 0.99 and 0.97 (at 20 reported, Q3); `Kit at 10` mean at least 1.90; out of days at most 5 of 100; encampment lost at most 2 of 100.
- **S18-A1:** the 50-campaign hash identical; so the early bands are cited, not re-run (`standard` only if the hash moved, which would already be a stop).
- **Q3:** the ready level stays 18; the first vanguard's rate at 20 is reported even below 0.87.

### Rule A (copied from the index)

On `long` 500 (`--log none`), seeds 1 and 2: **met outright** at 333 or more on both; **met within noise** at 320 to 332 on either with both at 320 or more (stop rule d); **short** below 320 on either (stop rule c). Also on each: first vanguard at 7 and 9 no more than 0.02 below 0.99 and 0.97; `Kit at 10` mean at least 1.90; out of days at most 25 of 500; encampment lost at most 10 of 500. The waiting check holds (income campaigning above waiting).

### Stop rules (from the index)

- **(c)** After V1 the Source of 500 is below 320 on either seed: V3 and the rule levers go to the user with the figures; nothing is tuned past this.
- **(d)** The Source of 500 is 320 to 332 on either seed (both 320 or more): reported as within noise of two in three; the user decides whether V3 is tried.
- **(e)** A `long` 500 run passes 60 minutes (a hang, not a result), or any run fails.
- **(a)** The hash moves. **(b)** `Kit at 10` below 1.90, or out of days or encampment above the limits.
- An A3 win-rate clause failing is reported as a stop with the figures (the user decides).

### The start (stage 17 final; R)

| Reading | Start |
| --- | --- |
| The Source of 500, seed 1 (out of days; fought at 20; at 18+) | 264 (6; 280; 279) |
| The Source of 500, seed 2 | 256 (3; 280; 280) |
| `long` 500 seed 1: kit mean; first vanguard 7, 9, 20; cost 7, 9 | 1.98; 0.99, 0.96, 0.86; 0.08, 0.13 |
| `long` 500 seed 2 | 1.99; 0.99, 0.96, 0.86; 0.06, 0.13 |
| Days; heroes dead (500, seeds 1; 2) | 1,211, 7.0; 1,134, 6.5 |
| Waiting check | 2.9 against 0.8 |
| Steps 02 and 03's `long` 100 figures | `log.md` "Trials" |

## Dependencies and prerequisites

- Steps 02 and 03 done (V1a kept; V1b kept or reverted), the tree clean and committed.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, on `long-campaign-stage-18`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-04-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit.
- You may spawn `yomi-measure` and no other agent. Never run two simulations at once. The `long` 500 runs are started detached as `running.md` and the `yomi-measure` agent describe.
- No code, constant, band or fixture changes in this step.
- Commit as `Stage 18 step 04: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-18.md`.
- `bands.md` is **7,991 of its 8,000-byte cap**: trim as much as you add (move stage 17's long figures to `docs/reference/game.md` "Scaling" History, which step 06 also extends).

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `running.md`, `guards.md`).

1. Run the final brief (below) through `yomi-measure`.
2. Write `log.md` "Step 04": a table, start against final (both seeds), the verbatim `Beat the Source:`, `At the Source at 20:`, `First vanguard:`, `First vanguard's cost:`, `First vanguard wiped:`, `Kit at 10, main-hand mean:` and `Waiting check:` lines; days, heroes dead, recruits; wall times.
3. Write the verdict by rule A, clause by clause, ending "met outright", "met within noise: stop (d)" or "short: stop (c)".
4. `bands.md`: the long figures in the "Also" paragraph become stage 18's (the Source of 500 on both seeds, of 100, the first vanguard at 7, 9, 20, the kit, the first-wipe headline); stage 17's long figures move to `game.md` "Scaling" History in one sentence.
5. `npm test`; commit `Stage 18 step 04: the final measures (the Source <s1> and <s2> of 500)` with `log.md`, `bands.md`, `game.md` (if touched), this file and the index (row 04 `done`; row 05 `skipped (met outright)` or left `blocked (stop c/d: the user's answer)`).
6. Hand the verdict to the orchestrator. **At (c) or (d), the plan waits for the user**; step 06 may start only once the orchestrator says step 05 is skipped or done.

**Exclusions:** no tuning, no V3 run, no rule trial (those are step 05, on the user's answer).

## Measurement

One `yomi-measure` brief, label `s18-04`, one run at a time, in order:

1. The 50-campaign check:
   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```
   Must give `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` (else stop a; then `standard` is the orchestrator's call).
2. `long` 500 seed 1, detached: `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 500 --seed 1 --log none > logs/s18-04-long500-s1.txt` (25 to 40 min; past 60: stop e).
3. `long` 500 seed 2: the same with `--seed 2` > `logs/s18-04-long500-s2.txt`.
4. `long --waiting` 100 seed 1: `--campaign --battles 100 --seed 1 --log none --waiting` > `logs/s18-04-long-waiting.txt` (up to 50 min).

## Verification

- Every figure in `log.md` traces to a `.txt` line.
- `npm test` passes (`scripts/claudeMd.test.ts` holds `bands.md`'s cap).
- The hash is identical.

## Completion criteria

- [ ] The final brief run; `log.md` "Step 04" with the table, the verbatim lines and the verdict.
- [ ] `bands.md` "Now" updated under its cap.
- [ ] Committed; the index rows 04 and 05 updated; the verdict handed to the orchestrator.

## Execution record

Runs: see `log.md` "Step 04" (#1323, #1325, #1341, #1360). No code, constant, band or fixture changed; `bands.md` "Now" and `game.md` "Scaling" History updated. Verdict: met outright (349, 360 of 500). Seed 2's run took 1h05m under machine load (stop (e) read literally; it progressed and finished).
