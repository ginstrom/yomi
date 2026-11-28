# Step 01: The stage's baseline

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "The headline", "The early-game figure"; §4 Verification) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`bands.md`, `running.md`, `guards.md`) · [Stage 11's baseline](../long-campaign-stage-11/01-baseline.md) and [measuring step](../long-campaign-stage-11/14-measure.md) · [Plan log](log.md)

**Difficulty:** sonnet / sonnet. The engineer (`model: "sonnet"`) adds the missing cell codes and measure names to `bands.md`, then runs a fixed list of measurements through `yomi-measure` and copies the figures into `log.md`. There is no code change, no tuning and no judgement beyond "same as stage 11" or "moved". The reviewer (`model: "sonnet"`) checks that each figure was read from the line `running.md` names, that the runs were one at a time, and that `bands.md` changed only by the added rows.

## 1. Objective

Fix the starting figures every later step compares against, on the code as stage 11 left it (`8a5f451`, no `src`/`scripts` change since main `3ee8acd`):
- the 50-campaign hash, against stage 11's reference;
- the early figures `one`, `company` and `rl10` (500, `--near-source`);
- the long campaign: `long`, `long-one` and `long` with `--waiting` (100 each, ready level 18, `--log none`), with the kit lines, walking days and waiting check;
- the C1 in-play sweep and stage 11's band-end cells (500 each, `--player-kit expected`);
- the standard cells.

Before measuring, add C1's missing cell codes and measure names to `bands.md`, so `yomi-measure` can take them by name.

## 2. Requirements and context

- **Design §2 and §4:** the headline is the long campaign (ready level 18) toward about 2 in 3. Its secondaries are levels before the Source, no ring won 100%, the vanguard walking less than with `--parties 1`, the waiting check, and gear within a tier of the expected kit. The early-game figure (`--ready-level 7`) is re-measured and kept as the regression guard. This step gives the "before" of each one.
- **Stage 11's closing figures** (`bands.md` "Now"; stage 11's `log.md`, "Step 14"), from seed 1:
  - `one` 287 (331 days, 18.8 battles, 1.2 dead);
  - `company` 288;
  - `rl10` 371 (541 days);
  - 50-campaign check `1e85d023…ed216`, 26 of 50;
  - `long` (100): Source 0, fell 100, 739 days, 26.8 battles; kit tier 1.0 and 0 runes at 5, 10 and 15; no campaign forge-ready at a mark;
  - in play: `yd15` 491, `ew18` 482, `cu18` 500 (stage 11 decision log, 2026-11-28);
  - kitted bandit cells: `bco9k` 499, `bco12k` 254, `fh15k` 477, `fh18k` 500.

### The user's targets (index, unchanged)

| # | Target | Now (stage 11) | Reading | Step |
| --- | --- | --- | --- | --- |
| T1 | The early figures | `one` 287, `company` 288 of 500 (`--ready-level 7 --near-source`) | **Above** their bands, not below: `one` 215–250 (37 over), `company` 220–260 (28 over), i.e. the early campaign wins too often. Days 331 against 243–297 (34 over) ride with them. `rl10` 371 sits 1 above its floor (370–420) and must stay in. | 06 |
| T2 | The gear lag | the long run's kit tier 1.0, 0 runes at levels 5, 10 and 15 (expected tiers 2, 3, 4); no campaign forge-ready at a mark | "Gear tracks the expected kit within a tier" (C5) | 04, 05 |
| T3 | The long run | Source 0 of 100 (stage 10: 1), 739 days, every campaign ends at rings 7 to 9 | About 2 in 3 of 500 (C6) | 07, 08 |
| T4 | Three in-play fights too easy | `yd15` 491, `ew18` 482, `cu18` 500 (above 300–475) | Inside 300–475 (C1), no in-play cell at 500 | 03 |

### Decisions from the index (unchanged)

1. **Rules in force from stage 11** (its decision log): at most **three tuning trials** a target, then to the user; the in-play threats **7, 9, 12, 15, 18** are judged against **300–475 of 500** (`--player-kit expected`, a party of the threat's level) first, band ends second; a band-end miss is recorded, an in-play miss after three trials goes to the user; **only the user changes a band or accepts an out-of-band figure**. For T3 (a gap of 0 to about 333) a "trial" is one change set measured on `long` (100); after every three the step reports the trajectory and the orchestrator decides whether to go on (C8).
10. **The secondary targets' readings** (C6) *(for the user, Q5)*: "most campaigns reach 18 before the Source" is read as more than half of the 500 campaigns fight the far Source with the vanguard's lowest level at 18 or more (a new record line, step 02, C3); "no ring won 100%" as no C1 cell at 500 of 500; "the vanguard's walking days drop" as `long`'s `Walking:` figure below `long-one`'s; "the waiting check holds" as `long --waiting` printing "waiting earns less".

### Contracts consumed (copied unchanged from the index)

**C1. The in-play sweep (step 01 names it; every tuning step reads it)**

Every encounter at each map threat its band admits, `--encounter E --threat T --party-level T --player-kit expected`, 500 battles from seed 1, read against 300–475 (decision 1); none may be 500.

| Threat | Cells (measure names, lower case) |
| --- | --- |
| 7 | `wp7`, `wr7`, `oc7`, `bc7k`, `sn7k`, `sp7k` |
| 9 | `wp9`, `wr9`, `oc9`, `wy9`, `sn9k`, `sp9k`, `bco9k` |
| 12 | `wy12`, `bw12`, `bl12`, `hg12`, `bco12k` |
| 15 | `hg15`, `go15`, `cu15`, `yd15`, `fh15k` |
| 18 | `cu18`, `yd18`, `lc18`, `ew18`, `fh18k` |
| 20 | `sgk20` (the Source at 20) |

Codes with a `k` are the bandit and early-kind encounters (`bandit_camp`, `spider_nest`, `salamander_pool`, `bandit_company`, `freebooter_host`) in the expected kit. *(For the user, Q9)*: the `k` cells are held only to "not 500" (C6's "no ring won 100%"; stage 11 read the bandit ones as yardstick cells: `bco9k` 499, `bco12k` 254, `fh18k` 500) and reported against 300–475; step 03 gives `fh18k` (and any other `k` cell at 500) up to three trials on its counts. Step 01 adds to `bands.md` the cell codes and measure names not there yet (`wp7`, `oc9`, `bw12`, `bl12`, `go15`, `cu15`, `lc18`, `bc7k`, `sn7k`, `sn9k`, `sp7k`, `sp9k`; report only, reading 300 to 475). Band-end cells (stage 11's C9 list) are measured in steps 01 and 08 and read second.

**C7. Guard regime**

Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's; a move goes to the orchestrator.

### Shared constraints (from the index, unchanged)

- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; or the podman `make` targets): `npm test` (`tsc && vitest run`) is the gate before every commit; verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, by the measure names of `.claude/skills/yomi-balance/bands.md` (C1 adds the missing ones in step 01). **Never two simulations at once**, in any step or beside any other step. Batch each step's measures into one `yomi-measure` brief, in the order the task file gives. Times at stage 11: cells 3–30 s each, `one` 141 s, `company` 152 s, `rl10` 361 s, `long` (100) 76 s at 739 days (4 min at 1,414); campaigns are started detached and waited on with `caffeinate -w` (the agent does this).
- **The 50-campaign check**, against the reference in force (C7), recorded "identical" or the diff in `log.md`:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Commits.** Once `npm test` passes, on `long-campaign-stage-12`, without pushing; files staged by path; message "Stage 12 step 01: <title>"; no attribution lines.
- **Docs caps** (`scripts/claudeMd.test.ts`): 8,000 bytes for each skill file. `bands.md` must stay under it after the added rows: check its size before committing.

## 3. Dependencies and prerequisites

- None among the plan's steps. Starts from `8a5f451` (or the branch head, if only docs have changed since). Check `git log 3ee8acd..HEAD -- src scripts` is empty and record it.
- No other simulation, build or browser test runs during this step. Record what else is loading the machine.
- Skill files: `.claude/skills/yomi-balance/bands.md`, `running.md` and `guards.md`; the `yomi-measure` agent (`.claude/agents/yomi-measure.md`).

## 4. Scope and implementation guidance

### 4.1 Add the missing measures to `bands.md` (first, before any run)

- In "Cell codes", add rows for the C1 cells not there yet, each "report only (300 to 475)" and with `--player-kit expected`:
  - `WP7` (`wolf_pack` 7, L7) and `OC9` (`ogre_camp` 9, L9);
  - `BW12`, `BL12` (`barrow_wights`, `basilisk_lair` 12, L12);
  - `GO15`, `CU15` (`golem_ruin`, `blight_cult` 15, L15);
  - `LC18` (`blight_lich_court` 18, L18);
  - `BC7K`, `SN7K`, `SN9K`, `SP7K`, `SP9K` (`bandit_camp` 7, `spider_nest` 7 and 9, `salamander_pool` 7 and 9).
- In "Measure names", add the same codes in lower case with their flags, and a `sweep` name meaning every C1 cell in C1's order.
- Fold the new rows into the existing grouped rows where that keeps the file shorter. Change no band and no "Now" figure here.

### 4.2 Measure (one `yomi-measure` brief, seed 1, label `s12-01`, in this order)

The 50-campaign check runs directly (about 15 s); everything else goes through one `yomi-measure` brief:

1. **The 50-campaign check**: hash against `1e85d023…ed216`, plus wins, days and battles.
2. `one` (500), then `company` (500), then `rl10` (500).
3. `long` (100, `--log none`), timed. Record:
   - the outcomes (Source, fell, encampment lost, out of days), days, battles and heroes dead;
   - `Levels at the end` and deaths by level;
   - battles to level and the campaigns reaching each mark;
   - every `Kit at <mark>` line and its forge-ready line;
   - the `Walking:` line, gold by source, gold on gear and forging, and the post, workshop and infirmary levels;
   - the `Trade:` line, the guard battles, promotions and recruits, and the win-rate-by-threat table.
4. `long-one` (100): the same list. Its `Walking:` figure is the comparison for C6's walking target.
5. `long` with `--waiting` (100): the `Waiting check:` line, plus the headline figures to confirm they equal item 3's.
6. **The C1 sweep**: every cell in C1's order (30 cells).
7. **Stage 11's band-end cells**: `wp6`, `wr9`, `oc10`, `bw11`, `bw14`, `bl11`, `bl14`, `go14`, `go17`, `cu14`, `lc17`, `lc20`, `ew20`. Skip a band end already in C1.
8. **The standard cells**: `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10`, plus the report-only `tl5`.

Estimated total: about 15–25 minutes (the long runs at stage 11's length, plus about 50 cells at 3–30 s each).

### 4.3 Judge without tuning

- Expected: everything equals stage 11's figures, since no `src` or `scripts` change has been made. The new cells have no earlier figure.
- Bring these to the orchestrator; record them, do not fix them:
  - a hash that differs from C7's reference;
  - an early figure that moved more than about 5 points, or that sits further out of band than stage 11 accepted;
  - a long figure that differs from stage 11 step 14's;
  - any run that failed.
- Mark each C1 cell inside 300–475, above it, below it, or at 500. That list is step 03's and step 07's starting point.

### 4.4 Record

- `log.md`, under "Step 01: the stage's baseline":
  - the code SHA and what was loading the machine;
  - the hash;
  - an early-figures table (measure, Source wins, days, battles, heroes dead, stage 11, band, wall time, log path);
  - a long-campaign table with `long`, `long-one` and `long --waiting` side by side;
  - the kit lines against `expectedKit`, read as C5 reads them;
  - a C1 table (cell, wins, reading), the band-end and standard cells, and the wall times.
- Execution record: a short "Baseline for stage 12" list (hash, `one`, `company`, `rl10`, `long` Source/days/kit, `long-one` walking, the waiting line, each C1 cell) for later steps to quote.
- `bands.md` "Now": update only rows whose figure differs (expected: none). Add the new cells' figures to the report-only paragraph.
- Plan index: this step's status and commits.

### 4.5 Exclusions

- No code change, no tuning, no band change.
- No re-record of the refactor guard or the policy snapshot.
- No 500-campaign long run: that is step 08's.

## 5. Verification

- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm test` passes after the `bands.md` edit: the `claudeMd` caps cover skill files. Run it through `runlog` and give the run ID.
- Every figure in `log.md` comes from the `.txt` line that `running.md` names, with its log path under `logs/s12-01-*`.
- `pgrep -f scripts/simulate.ts` is empty before each run (`yomi-measure` checks this).
- `git diff --stat` shows only `bands.md`, `log.md`, this task file and `index.md`.

## 6. Completion criteria

- [ ] `bands.md` has C1's twelve new codes and measure names and the `sweep` name, under its size cap.
- [ ] 50-campaign hash recorded, identical to C7's reference or reported.
- [ ] `one`, `company` and `rl10` recorded against stage 11 and their bands.
- [ ] `long`, `long-one` and `long --waiting` (100) recorded, with kit lines, walking and the waiting line.
- [ ] Every C1 cell, band-end cell and standard cell recorded, each C1 cell read against 300–475 and against 500.
- [ ] Anything moved or failed brought to the orchestrator.
- [ ] "Baseline for stage 12" list in the execution record; `log.md` updated.
- [ ] `npm test` passes (runlog ID); committed as "Stage 12 step 01: the stage's baseline"; index status `done` with the commit.

## 7. Execution record

2026-11-28, engineer (sonnet). Figures and tables: `log.md`, "Step 01: the stage's baseline".

**Done:** `bands.md` carries the twelve new cell codes, their measure names and `sweep` (7,958 of 8,000 bytes; ring-cell "Now" figures folded into one line to fit). Everything measured, one run at a time, logs `logs/s12-01-*`. No code change.

**Baseline for stage 12 (seed 1):**
- 50-campaign hash `1e85d023...ed216`, identical (26 of 50).
- `one` 287 (331 days, 18.8 battles, 1.2 dead); `company` 288; `rl10` 371 (541 days): all equal to stage 11.
- `long` (100): Source 0, fell 100, 728 days, 26.5 battles; kit tier 1.0 and 0 runes at 5, 10, 15; none forge-ready; walking 666.9 days. `long-one`: Source 3, 706 days, 28.2 battles, walking 616.5 (so the walking target is unmet), kit at 15 fighter tier 2.3. `long --waiting`: headline equal to `long`; "waiting earns less" (1.7 against 0.9 a day).
- C1: 300-475 inside: wp7 319, wr7 463, oc7 405, wp9 358, wr9 326, wy9 312, wy12 399, bw12 473, bl12 445, hg15 400, go15 366, cu15 381, yd18 396, lc18 439, sgk20 445. At 500: sn7k, sp7k, oc9, sn9k, sp9k, cu18, fh18k. Above: bco9k 499, hg12 495, yd15 491, fh15k 477, ew18 482. Below: bc7k 225, bco12k 254.
- Standard cells equal "Now".

**Deviations and for later steps:**
- Stage 11's step-14 `long` figure (739 days) and some ring cells are older than its verification commits (`3883acf`, `6cda296`); the baseline is the code now (728 days; bw12 473, cu15 381, lc18 439, lc17 484, lc20 309, bw14 341, bw11 425, cu14 389, cu18 500).
- The session was lost mid-run (machine restart); `long-one` and every later run were redone in full. `rl10` took 2963 s under load.
- `npm test` fails one test not from this step: `scripts/records.test.ts` (`docs/features/long-campaign-stage-11.md` is 8,441 bytes, limit 8,000). runlog #272 (3056 passed). Needs an owner decision; not fixed here.

**Review round 1:** verdict clean, no findings. `npm test` green at `fe32ba4` (runlog #273) after the coordinator trimmed the stage-11 record; the one red test noted above is resolved.
