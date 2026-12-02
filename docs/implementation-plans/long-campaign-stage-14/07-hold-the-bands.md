# Step 07: Hold the bands (only if pushed)

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §6 ("Levers that would hold them if a band is pushed") · [Log](log.md)

**Difficulty: opus / opus.** This step is conditional. It runs only if a kept change pushed an early band out and the orchestrator directs it. It tunes with design §6's offsets, one change at a time, under the user's rules, and stops for the user at the limits. The reviewer checks each offset against the table, its measurement, and the stop rules.

## Objective

Bring `one`, `company`, the days, the heroes dead and `rl10` back into their bands (`rl10` to at least 357), using only the design's offsets, in their order. Otherwise stop for the user. If no band was pushed, mark this step `skipped` in the index, with the reason.

## Requirements and context

- **S14-R11 / A10:** `one`, `company`, the days and the heroes dead are inside their bands, and `rl10` is at least 357; or the user decides otherwise.
- **Only the user changes a band or accepts an out-of-band figure.** This step never accepts a figure. It holds a band with an approved offset or stops.
- **The bands** (`.claude/skills/yomi-balance/bands.md`): `one` 215 to 250; `company` 220 to 260; days (`one`) 243 to 297; heroes dead (`one`) at most 2.0; `rl10` 370 to 420, with 357 accepted by the user as its floor (Q4).
- **Design §6's offsets, in order** (each one change, measured and recorded):

| Pushed | Offset, in order |
| --- | --- |
| `one` or `company` above 250 or 260 | revert T if kept; then gate G1 on the vanguard's lowest level reaching 5 (the expected kit's tier-2 row); then the Blight Horror's hit points (about 7 wins of 500 a point; 64 now, past 69 is the user's) |
| `one` or `company` below 215 or 220 | revert W1 in step 5 only (keep it in 7b); then G2 (revert it if kept) |
| Days outside 243 to 297 | drop G3 |
| `rl10` below 357 | revert the change that moved it, and ask the user (stop) |

- **Rules carried from stages 11 to 13:** at most **three trials a pushed band**, then stop with the figures. The Horror's hit points move the `sg7` and `sg10` cells, so re-measure those two whenever the Horror moves. The Horror above 69 hit points is the user's decision (stop).

## Dependencies and prerequisites

- Steps 03 to 06 done, or the orchestrator's direction to run this step at an earlier point, naming the pushed band and the change that pushed it. `log.md` holds the figures that showed the band out.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `levers.md`, `guards.md`, `running.md`).

**Inspected paths (at `ca7cc4a`):**
- `scripts/simulate.ts`: `visitFacilities` (step 5's from-the-stock raises and 7b), `tierUpGear` (step 03), the G2 and G3 code (step 05, if kept).
- The Blight Horror's hit points: `grep -rn "Blight Horror" src/combat src/game` (64 at `ca7cc4a`; stage 13 step 07 moved it 66 → 64).
- `src/game/tradingPost.ts`: `TIER_TWO_LEVEL` (step 06).

**For each offset:**
1. Make the one change. Gating G1 on the lowest level reaching 5 is an added condition in `tierUpGear`'s gate, with a test. The other offsets are reverts or one constant.
2. Run the 50-campaign check, then the **early** brief: `one`, `company`, `rl10`. Add `long` (100) when the offset reaches the long run (T, G1's gate, W1, G2, G3; not the Horror). Add `sg7` and `sg10` with the Horror.
3. Record it in `log.md` "Step 07": the offset, every figure against its band, the hash, the wall times, and kept or reverted.
4. If it is kept, commit it with its figures. Re-record the guard and the 50-campaign reference if it moved, with the old and new figures and the reason in the doc comment above `GUARD_RECORDS`.

**Exclusions:**
- No offset outside the table.
- No `SPAWN_DIVISOR`, `FOE_HP_PER_LEVEL`, ring count, price or band change.
- No version change.
- The policy snapshot must stay green; the Horror's hit points do not change a choice. If it fails, stop.

## Measurement

`yomi-measure`, in this worktree only, one run at a time; labels `s14-07-<n>`. Expected:
- **early** brief: about 17 min (up to 35);
- with `long`: about 20 min (up to 40);
- `sg7` and `sg10`: about 30 s together.

The 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Stop and bring the figures to the orchestrator** when:
- three trials on one band leave it out;
- the Horror is needed above 69 hit points;
- `rl10` is below 357 (after reverting the change that moved it);
- a run fails or exceeds twice its time;
- `out of days` shows in an early run;
- any figure could only be held by changing a band.

## Verification

- `npm test` passes through `runlog` before each commit, with the guard green.
- `log.md` has every trial's figures.

## Completion criteria

- [ ] Either every band is held, with the kept offsets committed and recorded, or the step stopped with the figures for the user, or the step is `skipped` with the reason.
- [ ] The guard and reference are re-recorded if a kept offset moved them.
- [ ] Commits `Stage 14 step 07: <offset>`. The index's row 07 shows `done`, `skipped` or `stopped`.

## Execution record
