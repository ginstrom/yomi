# Step 08: The final measures

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) (§6 "Balance and measurement", the order of measuring item 5; §7 "Done when") · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`bands.md`, `running.md`, `guards.md`) · [Stage 12's final step](../long-campaign-stage-12/08-headline.md) · [Plan log](log.md)

**Difficulty:** sonnet / opus. The engineer (`model: "sonnet"`) runs a fixed list of measures through `yomi-measure`, reads each figure from the line `running.md` names, and records it against the bands and C6. Nothing is tuned and no code changes. The reviewer (model unset) checks:

- every figure against its `.txt`;
- the readings against C6 and the bands;
- the guard regime (C7);
- the `bands.md` edit under its 8,000-byte cap;
- that every miss went to the orchestrator rather than being explained away.

## 1. Objective

Measure the stage's final code, as step 07 left it, and record it:

- **the bands:** the `standard` run (`one`, `company`, `rl10` and the standard cells);
- **the stage's readings (C6):** on `long` (100, seed 1), comparable with step 01's baseline;
- **the long Source:** `long` 500 from seeds 1 and 2, reported and not a target;
- **the waiting check:** `long --waiting` (100).

Then update `bands.md` "Now" and write the figures to `log.md`. There is no tuning and no code change.

## 2. Requirements and context

- **S13-R9 / S13-A9.** `one`, `company`, `rl10`, the days and the heroes dead must be inside their bands, or `rl10` at stage 12's accepted 360, or as the user decided in step 07. The cells are unchanged by construction (design §6, "What moves": nothing in this stage touches a battle). The `standard` run's cells are re-run once here to show it.
- **S13-A8.** The record shows `goldOnMaterials` above 0 and `runesExchanged` at 0 or more.
- **Design §6, the order of measuring, item 5:** the final `standard` run, `long` 500 from seeds 1 and 2, and the waiting check.
- **The waiting check:** campaign income a day above the waiting twin's ("waiting earns less"). Stage 12 measured 1.8 against 0.9.

### The bands (the user's; `bands.md`)

| Measure | Band | Stage 12 "Now" |
| --- | --- | --- |
| `one` | 215–250 | 220 (295 days, 1.2 dead) |
| `company` | 220–260 | 220 (floor) |
| `rl10` | 370–420 | 360 (accepted by the user) |
| Days a campaign (`one`) | 243–297 | 295 |
| Heroes dead (`one`) | at most 2.0 | 1.2 |
| GR3 | at least 470 | 500 |
| BC3 / BC4 / BC5 | 400–470 / 430–490 / 420–490 | 455 / 454 / 494 |
| SN5, SP5 | 410–480 | 451, 475 |
| SG7 | 0 within 40 | 0 |
| SG10 | above 2 | 0 (accepted by the user) |

Step 07 may have left figures the user accepted out of band. Read them against the user's answer recorded in `log.md` "Step 07", not against the band alone.

### Contracts consumed (copied unchanged from the index)

**C1. Record fields and summary lines** (step 01). Printed directly after the `Tier-2 items bought:` line, N and G with `toFixed(0)`, M and K with `toFixed(1)`:

```
Materials bought: <N> gold a campaign; runes exchanged: <M> a campaign
Gold at the end: <G> a campaign; Mind runes found with no caster: <K> a campaign
```

**C6. The stage's readings.** Read from `long` (100, seed 1) unless marked; report only, against design §6:

- trading post level at the end, target at least 3;
- workshop level at the end, at least 2;
- `Kit at 10` main-hand tier for each role and its mean, at least 2.0 and within a tier of the expected kit;
- tier-2 items bought, up;
- `goldAtEnd`, down from step 01;
- runes worn at 10 (`Kit at 10`), up;
- camp days (`Hit points healed between battles` line), down;
- `mindRunesUncast`, 0 from step 05;
- `goldOnMaterials`, more than 0 from step 04;
- `runesExchanged`, 0 or more;
- the Source on `long` (100), and on `long` 500 seeds 1 and 2 in step 08: a report, not a target.

`rl10` also reports its `Kit at 10`.

**C7. The guard regime** (this step's rows). Steps 08, 09 and 10 leave the refactor guard unedited and green. The 50-campaign hash must be **identical** to step 07's reference, which step 07 wrote into the index's C7 and `log.md`'s "Guard references". None of these steps changes `src/` or `scripts/` code; one that does runs the check. The policy snapshot (`src/engine/policies.test.ts`) stays green.

**C9. Expected wall times.** Stage 12 step 08's times on an unloaded machine: `one` 156 s, `company` 159 s, `rl10` 350 s, `long` (100) 69 s, `long --waiting` 97 s, `long` 500 about 6.5 min each seed, cells 3 to 28 s each, the 50-campaign check 16 s. Campaigns that build more, or reach further, may take longer. A loaded machine has stretched `rl10` to 49 min. The final brief: `standard`; `long` (100); `long` 500 seeds 1 and 2; `long --waiting` (100), **30 to 50 min** in all. A run that takes over twice its expected time, or a 500 run past 60 minutes, is recorded and brought to the orchestrator.

### Stop rules (from the index)

Stop, keep the tree clean and bring the figures to the orchestrator when:

- a run fails, or exceeds twice its expected time (C9);
- an early run (`one`, `company`, `rl10`) shows `out of days` campaigns;
- the 50-campaign hash differs from step 07's reference;
- the policy snapshot fails.

This step also stops when:

- a band figure is outside its band and not covered by step 07's recorded answer from the user;
- a figure moves more than about 5 points from step 07's last measure of the same code. That points to a hidden change or a different head.

Only the user changes a band or accepts an out-of-band figure. Report a miss; never explain it away or tune it.

### Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-13`, never in `/Users/ryan/personal/yomi` or `/Users/ryan/personal/yomi-play-ui`.
- Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- Measurements go through the `yomi-measure` agent, by `bands.md`'s measure names. **Never two simulations at once**, in this step or beside any other step. Step 09 runs a browser, not a simulation; by default it runs after this step, and beside it only if the orchestrator accepts the noise in the wall times.
- Commit on `long-campaign-stage-13` without pushing. Stage files by path. The message is "Stage 13 step 08: the final measures", with no attribution lines.
- Docs caps (`scripts/claudeMd.test.ts`): 8,000 bytes a skill file. **`bands.md` is at 7,996 bytes**, so every "Now" edit must trim at least as much as it adds. Move older history detail out of `bands.md` into `docs/reference/game.md` "Scaling", History, or point to this plan's `log.md`.

## 3. Dependencies and prerequisites

- **Step 07** is done, every stop-and-report answered. Its kept offsets, the user's answers on any band, the new 50-campaign reference and its last `one`, `company`, `rl10` and `long` figures are in `log.md` "Step 07", and the reference is in the index's C7.
- **Step 01's baseline** is in `log.md` "Step 01". That is C6's comparison for `goldAtEnd`, camp days, tier 2 bought, `Kit at 10` and the post and workshop levels.
- C1's lines are printed by the simulator (step 01), and `bands.md` names every measure used here.
- No other simulation, build or browser run is in progress (`pgrep -f scripts/simulate.ts`).

## 4. Scope and implementation guidance

Existing, inspected: `bands.md`'s measure names (`standard` is `one`, `company`, `rl10`, then `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10`), and `running.md`'s "Which line carries each figure". Nothing in `src/` or `scripts/` changes.

### 4.1 The check before measuring

Record `git rev-parse HEAD` and a clean `git status --short`. Then run the 50-campaign check directly (about 16 s):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

The hash must equal step 07's reference (C7). If it does not, stop and report.

### 4.2 Measure (label `s13-08`, logs `logs/s13-08-*`)

Run `yomi-measure` one run at a time, in this order, in **two briefs**, so that the slow long runs cannot hold up the bands:

1. **Brief A, the bands and the readings** (about 15 to 25 min): `standard` (seed 1, 500); `long` (100, seed 1); `long` with `--waiting` (100, seed 1). Ask for each run's wall time. `rl10` may pass 9 minutes.
2. **Brief B, the long Source** (about 13 to 30 min): `long` with count **500**, seed **1**; then `long` with count **500**, seed **2**. Say in the brief that the measure's flags carry `--log none`, and that the figure is report only (not a band). Ask for each run's wall time. A run past 60 minutes may finish if it is still progressing, but record its time and bring it to the orchestrator.

### 4.3 Read (no tuning)

From each `.txt`, by the lines `running.md` names:

- **The bands.** `one`, `company` and `rl10` (`Beat the Source: N of 500`), with days and heroes dead from `one`, and each standard cell's `playerWins`. Give each against its band, step 07's last figure, and stage 12's "Now". A cell that differs from stage 12's "Now" is a finding: by construction no cell moves, unless step 07 moved the Horror (`sg7`, `sg10`) with the user's agreement.
- **C6 on `long` (100, seed 1).** Give each reading against its target and step 01's figure:
  - the `Trading post, workshop, infirmary:` line's post and workshop levels and gold on gear;
  - `Tier-2 items bought:`;
  - C1's two lines (`goldOnMaterials`, `runesExchanged`, `goldAtEnd`, `mindRunesUncast`);
  - `Kit at 10`, each role's main-hand tier, their mean and the runes worn, against the expected kit's tier;
  - camp days from `Hit points healed between battles`;
  - `Beat the Source`.
- **`rl10`'s `Kit at 10`** line.
- **S13-A8.** `goldOnMaterials` above 0 and `runesExchanged` at 0 or more, on both `one` and `long`.
- **The long Source.** `Beat the Source: N of 500` for seeds 1 and 2, with days, battles, heroes dead, and fell / lost / out of days. Also C6's readings from seed 1's 500, for comparison with the 100. Stage 12 measured 6 and 5 of 500.
- **The waiting check.** The `Waiting check:` line, against "waiting earns less" and stage 12's 1.8 against 0.9.

Bring to the orchestrator any band figure outside its band not covered by the user's step 07 answer, any cell moved, or a missed C6 target, with the figures. C6's targets are report only: a miss is recorded and reported, and does not stop the step.

### 4.4 Record

- **`log.md`, "Step 08":**
  - the head SHA, the machine's load and other processes during the runs, and the wall times;
  - the 50-campaign hash, marked "identical";
  - a bands table: measure, figure, band, in band, step 07, stage 12 "Now";
  - the C6 table: reading, target, step 01, step 08, met or missed;
  - the long Source for both seeds;
  - the waiting check.
- **`bands.md` "Now"**, held within 8,000 bytes:
  - `one`, `company`, `rl10`, heroes dead, days and the standard cells, marked "stage 13 step 08";
  - the long line rewritten for this stage's 500-run figures from both seeds and the waiting check;
  - the "accepted" notes kept or changed as the user's step 07 answers say;
  - the 50-campaign reference named as step 07's (shortened, as `ce0eb94e…4133b6` is now).

  Trim older detail (stage 12's ring cell list, for example) into a pointer to `docs/reference/game.md` "Scaling" or stage 12's `log.md` to stay under the cap. If the cap cannot be held without dropping a band row, stop and report.
- **This task's Execution record**, and the index's task table (status `done`, the commit).

### Exclusions

There is no tuning, and no edit to `src/`, `scripts/`, the guard fixture or the policy snapshot. The other docs (`levers.md`, `game.md`, `simulator.md`, the manual) are step 10's.

## 5. Verification

- The 50-campaign hash equals step 07's reference.
- Every figure in `log.md` matches its `.txt` in `logs/s13-08-*`. The reviewer re-reads each line; it does not re-run the simulations unless a figure is in doubt, and then one run at a time.
- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm test` passes (through `runlog`). This includes `scripts/claudeMd.test.ts`'s cap on `bands.md`, the refactor guard (restored in step 07) and the policy snapshot.
- `git diff --stat` shows only `bands.md`, `log.md`, this task file and the index.

## 6. Completion criteria

- [ ] The 50-campaign hash is identical to step 07's reference, recorded in `log.md`.
- [ ] Brief A (`standard`, `long` 100, `long --waiting`) and brief B (`long` 500 seeds 1 and 2) are run one at a time through `yomi-measure`, with wall times recorded.
- [ ] Every band figure is in band, or covered by the user's recorded answer. Anything else is brought to the orchestrator.
- [ ] The standard cells are unchanged from stage 12's "Now", or any difference is explained by step 07's Horror offset and reported.
- [ ] The C6 table is filled in against step 01, S13-A8 is confirmed, and the waiting check holds or is reported.
- [ ] `bands.md` "Now" is updated, under 8,000 bytes.
- [ ] `npm test` passes, and the commit "Stage 13 step 08: the final measures" is made, with files staged by path.
- [ ] The index's task table is updated (status, commit), and this Execution record is filled in.

## 7. Execution record

- Head `224dc07`; 50-campaign check #615 identical to `55585c22…598e7e`. Two `yomi-measure` briefs (A: `standard`, `long`, `long --waiting`; B: `long` 500 seeds 1 and 2), one run at a time; all rc 0, within 2x. Figures and tables in `log.md` "Step 08".
- Bands: `one` 224, `company` 227, `rl10` 357 (accepted, step 07), days 263, dead 1.1, cells equal stage 12's; BC5 494 out of band, accepted by the user in step 08; SG10 0 accepted.
- C6: post, runes, tier 2, `goldAtEnd`, camp days, `mindRunesUncast`, `goldOnMaterials`, `runesExchanged` met; workshop 1.6, `Kit at 10` mean 1.20 and the long Source missed, recorded for a follow-up stage by the user's decision. Waiting earns less (1.9 against 0.9). Long 500: 1 and 3.
- `bands.md` "Now" updated, 7,855 bytes. No `src/` or `scripts/` change.
