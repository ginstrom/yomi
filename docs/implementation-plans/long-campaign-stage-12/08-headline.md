# Step 08: The headline and the secondary measures

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "The headline", "The early-game figure"; §4 Verification, Simulator; "Done when") · [Campaign reference](../../designs/long-campaign/reference/campaign-to-level-20.md) §6.3 (run times), §7.2.3 · [Gear reference](../../designs/long-campaign/reference/gear-and-runes.md) §7.2.3 · [Parties reference](../../designs/long-campaign/reference/multiple-parties.md) §7.2.3 · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`bands.md`, `running.md`, `guards.md`) · [Stage 11's measuring step](../long-campaign-stage-11/14-measure.md) · [Plan log](log.md)

**Difficulty:** sonnet / opus. The engineer (`model: "sonnet"`) runs a fixed list of measures through `yomi-measure`, reads each figure from the line `running.md` names, and records it against C6; nothing is tuned and no code changes. The reviewer (model unset) checks every figure against its `.txt`, the readings against C1, C5 and C6, the guard regime (C7), and that every miss went to the orchestrator rather than being explained away.

## 1. Objective

Measure the stage's final code, as step 07 left it, against every target of C6, from seed 1 and (for the headline) seed 2, and record it:

- the headline: `long` 500 from seed 1 and from seed 2, ready level 18;
- the secondaries: level before the Source (C3), no ring won 100% (C1), walking (`long` against `long-one`), the waiting check (`long --waiting`), gear within a tier (C5);
- the early guard: `one`, `company`, `rl10` (500, `--near-source`) in band and recorded as the regression guard for later work (S12-R4);
- the standard cells, the C1 sweep, and the band-end cells.

Then update `bands.md` "Now" and write the figures to `log.md`. No tuning, no code change.

## 2. Requirements and context

- **S12-R3:** the headline and secondary targets are met, or their gaps are explained (the explanation is written in step 10; this step records the gap and brings it to the orchestrator).
- **S12-R4:** the early-game guard is re-measured and recorded.
- **Design §4:** the headline run and the secondary measures from seed 1; a second seed (seed 2) confirms the headline is within a few points.

### Contracts consumed (copied unchanged from the index)

**C1. The in-play sweep.** Every encounter at each map threat its band admits, `--encounter E --threat T --party-level T --player-kit expected`, 500 battles from seed 1, read against 300–475 (decision 1); none may be 500.

| Threat | Cells (measure names, lower case) |
| --- | --- |
| 7 | `wp7`, `wr7`, `oc7`, `bc7k`, `sn7k`, `sp7k` |
| 9 | `wp9`, `wr9`, `oc9`, `wy9`, `sn9k`, `sp9k`, `bco9k` |
| 12 | `wy12`, `bw12`, `bl12`, `hg12`, `bco12k` |
| 15 | `hg15`, `go15`, `cu15`, `yd15`, `fh15k` |
| 18 | `cu18`, `yd18`, `lc18`, `ew18`, `fh18k` |
| 20 | `sgk20` (the Source at 20) |

Codes with a `k` are the bandit and early-kind encounters (`bandit_camp`, `spider_nest`, `salamander_pool`, `bandit_company`, `freebooter_host`) in the expected kit. *(For the user, Q9)*: the `k` cells are held only to "not 500" (C6's "no ring won 100%"; stage 11 read the bandit ones as yardstick cells: `bco9k` 499, `bco12k` 254, `fh18k` 500) and reported against 300–475; step 03 gives `fh18k` (and any other `k` cell at 500) up to three trials on its counts. Step 01 adds to `bands.md` the cell codes and measure names not there yet (`wp7`, `oc9`, `bw12`, `bl12`, `go15`, `cu15`, `lc18`, `bc7k`, `sn7k`, `sn9k`, `sp7k`, `sp9k`; report only, reading 300 to 475). Band-end cells (stage 11's C9 list) are measured in steps 01 and 08 and read second.

**C3. The Source-level record.** `CampaignRecord.sourceLowestLevel?: number`: the vanguard's lowest level when it first fights the Source at threat above 5 (absent otherwise, so the guard's `--near-source` records are unchanged). Printed after `Levels at the end` when any campaign has it:

```
At the Source at 20: <M> of <N> campaigns fought it, <K> with the lowest level at <ready> or more (lowest <x.x> on average)
```

**C5. "Gear tracks the expected kit within a tier".** From `long`'s `Kit at <mark>` lines: at each mark (5, 10, 15, 20) reached by at least 10 of the campaigns, each role's main-hand tier is at least `expectedKit(mark).tier − 1` (2 → 1, 3 → 2, 4 → 3, 5 → 4); runes worn read against the sockets range and reported, not gated. The forge-ready line is report only.

**C6. The headline and the secondary targets.**

| Target | Measure | Reading |
| --- | --- | --- |
| Headline | `long` 500, seeds 1 and 2 | about 2 in 3 (about 333 of 500; seed 2 within a few points of seed 1) |
| Level before the Source | C3's line, seed 1 | more than 250 of 500 at 18 or more |
| No ring won 100% | C1 | no cell at 500 |
| Walking | `long` vs `long-one` (100 each) | the company's vanguard walks fewer days |
| Waiting | `long --waiting` (100) | "waiting earns less" |
| Gear | C5 on `long` 500 seed 1 | every mark within a tier |
| Early guard | `one`, `company`, `rl10` (500) | in band (T1), recorded as the guard for later work |

**C7. Guard regime.** Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's, `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (23 of 50, 285 days); a move goes to the orchestrator.

### Decisions from the index (unchanged)

10. **The secondary targets' readings** *(for the user, Q5)*: "most campaigns reach 18 before the Source" is read as more than half of the 500 campaigns fight the far Source with the vanguard's lowest level at 18 or more (C3's line); "no ring won 100%" as no C1 cell at 500 of 500; "the vanguard's walking days drop" as `long`'s `Walking:` figure below `long-one`'s; "the waiting check holds" as `long --waiting` printing "waiting earns less".
11. **The headline runs** *(for the user, Q2)*: trials on `long` (100); the headline once, in step 08, at **500 from seed 1 and 500 from seed 2** (`--campaign --battles 500 --seed N --log none`, ready level 18). Estimated 20 to 40 minutes each once campaigns reach the Source (100 took 76 s at 739 days, 4 min at 1,414 days; design §6.3 projected 15–20 min). If one passes 60 minutes, the step records the time and the orchestrator decides.

### Shared constraints (from the index)

- Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- Measurements go through the `yomi-measure` agent, by `bands.md`'s measure names. **Never two simulations at once**, in this step or beside any other step (step 09 runs a browser, not a simulation, and runs after this step by default). Campaigns are started detached and waited on with `caffeinate -w` (the agent does this).
- The 50-campaign check (below) against step 06's reference.
- Commits: on `long-campaign-stage-12`, without pushing; files staged by path; message "Stage 12 step 08: the headline and the secondary measures"; no attribution lines.
- Update `bands.md` "Now" for what this step measures. Caps: 8,000 bytes a skill file (`scripts/claudeMd.test.ts`); if `bands.md` would pass it, shorten older "Now" detail into `log.md` references.

## 3. Dependencies and prerequisites

- **Step 07** done (and through it 01–06), every stop-and-report answered. Its final `long` (100) figures, and step 06's new 50-campaign reference and early figures, are in `log.md`.
- **C3's line** is printed by the simulator (step 02).
- **C1's measure names** are in `bands.md` (step 01).
- No other simulation, build or browser run in progress (`pgrep -f scripts/simulate.ts`).

## 4. Scope and implementation guidance

### 4.1 Measure (label `s12-08`, logs `logs/s12-08-*`)

Record `git rev-parse HEAD` and a clean `git status --short` first. Then the 50-campaign check, run directly (about 15 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

Expected identical to step 06's reference; if not, stop and report (C7).

Then `yomi-measure`, in this order, one run at a time. Use **three briefs** so a slow headline cannot hold up the rest and each brief's report fits:

1. **Brief A, the headline** (the slow part): `long` with count **500**, seed **1**; then `long` with count **500**, seed **2**. Say in the brief: "`long` with `--battles 500 --seed N`; the measure's flags carry `--log none`; compare to the 500-run reading in C6, not to `bands.md`'s 100-run Now". Ask for the wall time of each. Expected 20–40 min each; **a run passing 60 minutes**: let it finish if it is still progressing, record its time, and bring it to the orchestrator before brief B (decision 11).
2. **Brief B, the other campaigns**: `long` (100, seed 1), `long-one` (100, seed 1), `long` with `--waiting` (100, seed 1), then `one`, `company`, `rl10` (500, seed 1). `rl10` may pass 9 minutes.
3. **Brief C, the cells** (500 each, seed 1, 3–30 s each): the standard cells (`gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10`, report-only `tl5`, `f1`–`f3`); the C1 sweep in its table's order; the band-end cells (`wp6`, `oc10`, `wy9`, `bw11`, `bw14`, `bl11`, `bl14`, `go14`, `go17`, `cu14`, `yd18`, `lc17`, `lc20`, `ew20`, and any other stage 11 C9 code not already in the sweep).

Approximate total: 1–1.5 h for brief A, about 20 min for B, about 15 min for C.

### 4.2 Read (no tuning)

From each `.txt`, by the lines `running.md` names:

- **Headline:** `Beat the Source: N of 500` for seeds 1 and 2; the difference between them ("a few points": up to about 15 of 500 is read as confirming; more is reported). Also days, battles, fell / encampment lost / out of days, heroes dead, recruits, battles to level and campaigns reaching each mark, win rate by threat.
- **Level before the Source:** C3's line from seed 1's `long` 500: K against 250.
- **Gear:** C5 from seed 1's `long` 500 `Kit at` lines, a row per mark and role (tier, expected, within a tier: yes / no; runes against the sockets range); the forge-ready lines as reported.
- **Walking:** the `Walking:` line of `long` (100) against `long-one` (100), both seed 1: the vanguard's walked days and those walking home.
- **Waiting:** `long --waiting`'s `Waiting check:` line.
- **Early guard:** `one`, `company`, `rl10`, days and heroes dead (from `one`), against their bands and step 06's figures (a move of more than about 5 points from step 06 is a finding).
- **Cells:** each C1 cell against 300–475 (a `k` cell only against "not 500"), any at 500 flagged; band-end and standard cells against their bands and step 07's figures.

Any C6 target missed, any figure further out than step 07 left it, or the 50-campaign hash moving: stop and bring it to the orchestrator with the figures. Do not tune; do not explain a miss away (step 10 writes the explanation the orchestrator settles on).

### 4.3 Record

- `log.md`, "Step 08": head SHA, load and other processes during the runs, wall times, the 50-campaign hash, one table per brief (figure, reading, met / missed, step 07's figure), the headline's full detail for both seeds, and the C6 summary table filled in (target, figure, met / missed).
- `bands.md` "Now": `one`, `company`, `rl10`, heroes dead, days (marked "stage 12"); the long campaign line rewritten for the 500-run headline (seeds 1 and 2) with the secondaries in one sentence, and the kit no longer "accepted until stage 12" if C5 is met; the cells measured. Remove "accepted until stage 12" wording where the figure is now in band; where a figure is still out, leave it as the orchestrator's answer says.
- **The early guard for later work:** `bands.md` states that `one`, `company` and `rl10` at these figures (seed 1, 500, `--near-source`) are the regression guard, with step 06's 50-campaign reference.
- This task file's Execution record: a "Final figures" list later steps (09, 10) quote.
- The index: step 08's status and commit.

### 4.4 Exclusions

No code, constant, band or test change. No re-record of the refactor guard or snapshot. No doc beyond `bands.md`, `log.md`, this file and the index (step 10 writes the rest).

## 5. Verification

- Every figure in `log.md` matches its `.txt` line (the reviewer re-reads at least the headline, C3, C5, walking, waiting and the early guard).
- The 50-campaign hash equals step 06's reference.
- `npm test` passes after the `bands.md` edit (`scripts/claudeMd.test.ts` caps it).
- Seeds 1 and 2 both ran at 500 on the same head, with clean trees.

## 6. Completion criteria

- [x] 50-campaign check identical to step 06's reference, recorded.
- [x] `long` 500 from seeds 1 and 2 measured and timed; a run past 60 minutes brought to the orchestrator.
- [x] `long-one` and `long --waiting` (100), `one`, `company`, `rl10` (500) measured.
- [x] The standard cells, the C1 sweep and the band-end cells measured.
- [x] Every C6 target read as met or missed; every miss brought to the orchestrator and answered.
- [x] `bands.md` "Now" updated, with the early guard named for later work; `npm test` passes.
- [x] `log.md` "Step 08" written; the Execution record's "Final figures" list written; the index updated; committed.

## 7. Execution record

Measured over `2667290`; figures, tables and C6 in `log.md` "Step 08". No code change.

Final figures: `long` 500 Source 6 (seed 1), 5 (seed 2), about 6.5 min each; C3 8 of 500 (seed 2: 9); `long` (100) 2, 710 days, Walking home 153.6 against `long-one` 167.4: met (the user's reading, 2026-11-29); total walking 651.4 against 582.8, likely cause untested: more wipes, more replacement vanguards walking out; waiting earns less; `one` 220, 295 days, 1.2 dead; `company` 220; `rl10` 360; every cell equal to Now (bc5 494, sg10 0, lc17 484 out as before); no sweep cell at 500; C5 missed at marks 10 and 15; 50-check `ce0eb94e…4133b6` identical.

Review round 1 (opus, clean, `npm test` #330): four record fixes made: C6 gear row mark 15 "no"; Brief C sentence lists the sweep and `k` cells by figure; `bands.md` pointer to `log.md` "Step 08"; section 6 ticked. Walking was then settled by the user: met on walking home.

Walking: met (walking home, the user's reading, 2026-11-29).
