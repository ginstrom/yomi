# Step 08: The final measures

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §6.1, §6.3 item 6, §6.4, §7 "Done when", S17-R9, A9 · [Log](log.md) · Shape: [stage 16 step 10](../long-campaign-stage-16/10-final-measures.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) hands a fixed list of measures to `yomi-measure`, reads each figure from the line `running.md` names, and records it against the bands, R and stage 16's figures. No code changes and nothing is tuned. The reviewer (model unset) checks every figure against its `.txt`, the readings against R and the bands, the `bands.md` edit under its cap, and that every miss went to the orchestrator.

**Expected time:** 8 to 10 h, of which the runs take about 7 h at the tripled times (8.5 h with `standard`); stage 16's same runs took about 45 min.

## Objective

Measure the stage's final code: R's readings on `long` 100 (stage 16's keep figures re-read), item 3's report-only figures (the Source of 500 from seeds 1 and 2, the days, the heroes dead, the share reaching the Source), the waiting check, and the early bands (cited from the identical hash, or `standard` if it moved). Update `bands.md` "Now" and write the figures to `log.md`.

## Requirements and context

- **S17-R9 / A9:** every band holds; `one`, `company`, `rl10`, the days and the heroes dead are in band, cited from the identical hash or re-measured if E1 or K2 moved it; stage 16's figures hold by §6.2's rules or the user decided otherwise (`log.md`).
- **Index decision 7:** `standard` runs only if the hash is not `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`. The ring cells, FH18K, BCO12K and SG10 are cited from stage 16 step 10, not re-run: they are fought in fixed kits (`--player-kit expected`, or the ready-made party's), and no battle rule changes (design §6.4).
- **Item 3 (the user: report only):** FH18K 246 and BCO12K 231 below 300; ten ring cells above 475; SG10 1; campaigns of 1,083 days and 6.5 heroes dead; the Source two in three out of reach (189 and 199 of 500). Each is stated against stage 16's figure, re-read where it can move.
- **The waiting check:** income a day campaigning stays above the waiting twin's (stage 16: 2.5 against 0.8). The loot is not a yield, so neither side counts it.
- **Flags, not stops:** out of days above 5 of 100 on `long`; a `long` 500 run past its expected time.

### R. The stage's readings (copied from the index)

| Reading | Stage 16 final (step 10) | Kind |
| --- | --- | --- |
| `Kit at 10` main-hand mean (fighter, archer, mage; campaigns) | 1.65 (1.60, 1.71, 1.62; 65) | **K1's subject**; target 2.0 |
| The Source of 100 (out of days); `At the Source at 20` (fought, ready) | 43 (0); 45, 44 | keep (K1) |
| The first vanguard at 7, 9, 20 | 0.99 (743), 0.96 (605), 0.85 (40) | keep (K1) |
| The cost line at 7, 9 (won with a hero dead; heroes a won battle) | 0.10, 0.15; 0.13, 0.21 | keep (K1, first figure) |
| `Kit at 15` | 2.5, 2.3, 2.3 | report |
| Workshop at level 10; at the end | 1.2; 2.7 | report (Q3; K2's subject if run) |
| Runes worn at 10 | 0.4, 0.7, 0.5 (design trace) | report |
| Post at the end | 3.1 (design trace) | report |
| Days; heroes dead; recruits | 1,083; 6.5; 20.2 | report (item 3) |
| Gold by source (sites, market, routes, sales) | 864, 229, 195, 1,933 (design trace) | report |
| The loot line | — | report (new) |
| The Source of 500, seeds 1 and 2 (out of days; fought at 20) | 189 (12; 221), 199 (6; 242) | report (item 3; step 08 only) |
| FH18K 246, BCO12K 231 (below 300); ten ring cells above 475; SG10 1 | stage 16 step 10 | item 3: **cited** (cannot move; decision 7) |
| Waiting check | 2.5 against 0.8 | holds (step 08) |

Stage 16's ring cells above 475 (step 10): WP9 498, WR9 497, BC7K 482, SGK20 495, SN7K 490, SN9K 495, BCO9K 499, BW12 480, YD15 488, EW18 486.

### The bands (the user's; `bands.md`)

`one` 215 to 250 (234); `company` 220 to 260 (234); `rl10` 370 to 420 (382); days (`one`) 243 to 297 (262); heroes dead (`one`) at most 2.0 (1.0); GR3 at least 470; BC3/BC4/BC5 400–470/430–490/420–490 (BC5 494 accepted); SN5, SP5 410–480; SG7 0 within 40; SG10 above 2 (1 accepted).

### The guard regime (G; this step's row)

Refactor guard unedited, green; the 50-campaign hash identical to the last reference in `log.md`'s "Guard references"; policy snapshot and estimate fixture unedited. This step changes no code.

## Dependencies and prerequisites

- Steps 01 to 07 done or `skipped`; `log.md`'s "Trials" holds the kept state and "Guard references" the last hash.
- Step 09 may run beside this step only with the orchestrator's go-ahead (note it beside the wall times).

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-08-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once.
- Commit as `Stage 17 step 08: the final measures`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.
- `bands.md` is 7,986 of its 8,000-byte cap.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `running.md`, `guards.md`).

**The final brief** (`yomi-measure`, label `s17-08`, in this worktree only, one run at a time, in this order; expected times tripled per the index):
1. the 50-campaign check (2 min):
   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```
2. **only if the hash is not `459aaf71…a913`:** `standard` (`one`, `company`, `rl10` and the cells `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10`; 500, seed 1), about 100 min;
3. `long` (100, seed 1), 30 min;
4. `long` 500, seed 1, `--log none`, started detached, 150 min;
5. `long` 500, seed 2, `--log none`, detached, 150 min;
6. `long --waiting` (100, seed 1), 60 min.

**Record** in `log.md` "Step 08":
- the bands: cited (stage 16 step 10, with the identical hash) or measured, each against its band;
- R's table: stage 16's figure, the last kept trial's (`log.md` "Trials"), the final, and the kind; stage 16's keep figures (the Source of 100, the first vanguard at 7, 9, 20, the cost line at 7 and 9) each read against K1's clauses;
- the `First vanguard:`, `First vanguard's cost:`, `Kit at 10` and `Loot taken:` lines verbatim from `long` 100;
- **item 3**, one table, each against stage 16: the Source of 500 from seeds 1 and 2 (with `At the Source at 20`, fought and ready, as the share reaching the Source, and out of days), the days and heroes dead (100 and 500), FH18K, BCO12K, the ring cells above 475 and SG10 (cited, with the reason they cannot move);
- the waiting check; no `out of days` in any early run; the flags; the wall times against M.

**Update `.claude/skills/yomi-balance/bands.md` "Now"** with the long figures (the kit, the Source of 100 and 500, the loot line), keeping their sources. Trim as much as you add; the history goes to `docs/reference/game.md` "Scaling" in step 10 (leave it a note in `log.md`).

**Stop and report** (index stop rules): a run fails or passes twice its time; a band out the user did not accept; the hash differs from the last reference; a stage 16 keep figure fails K1's clause on the final tree (report, do not tune).

## Verification

- `npm test` passes (`scripts/claudeMd.test.ts` with `bands.md` under its cap) before the commit.
- Every figure in `log.md` matches its `.txt` under `logs/s17-08-*`.

## Completion criteria

- [ ] The final brief has run; its tables (bands, R, item 3, waiting) are in `log.md`.
- [ ] `bands.md` "Now" updated, under its cap.
- [ ] Every band out, flag and failed keep figure handed to the orchestrator.
- [ ] Commit `Stage 17 step 08: the final measures`; the index's row 08 shows `done` with the commit.

## Execution record

Measured on head `4c2b0200`; figures and tables are in `log.md` "Step 08". The 50-campaign hash was identical, so `standard` did not run. `long` 100 (about 500 s), `long` 500 seeds 1 and 2 (1,622 s; about 18 min), `long --waiting` (about 285 s), all under `logs/s17-08-*`. No band out, no keep figure failed, no flag. `bands.md` is 7,890 bytes. The trimmed history is noted in `log.md` for step 10.

Review round 1 (opus; found 6, fixed 6, disputed 0): record-only fixes in f799ca6a (kit wording, stage 16 days and dead from its 500 runs, seed 1 first vanguard, index commit, `bands.md` workshop and BC5 text, wall-times line); `npm test` #1160. Round 2: checked by the orchestrator, clean.
