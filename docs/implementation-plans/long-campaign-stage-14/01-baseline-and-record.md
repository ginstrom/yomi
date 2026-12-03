# Step 01: The baseline and the record lines

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §5.6, §6 (the order of measuring, items 1 and 2) · [Log](log.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) adds three optional record fields and two summary lines whose shape is fixed below, updates the guard's records, and hands one `long` run to `yomi-measure`. The reviewer (model unset) checks three things: that the fields are absent rather than 0 where nothing happened, that the guard moved in records only, and that the figures match their `.txt`.

## Objective

The simulator's summary prints two report-only lines (S14-R6): the main hands' tier at the first visit after the post sells tier 2, and the days the workshop reached 2 and 4, with its level when the lowest hero reaches 10. Play does not move. Step 01 also takes the stage's baseline (design §6, items 1 and 2) in one `long` run.

## Requirements and context

- **S14-R6:** the summary prints two report-only lines, `Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: X of Y members (Z campaigns)` and `Workshop: level 2 by day D2 (n2 campaigns), level 4 by day D4 (n4 campaigns)`, each from new `CampaignRecord` fields. Design §5.6 adds the workshop's level at level 10 on the `Workshop:` line (Q7: the workshop target is read there as well as at the end).
- **S14-A5:** the two lines print in `long`. Their fields are absent, not 0, in a record where nothing happened.
- **Index decision 2:** `workshopAtLevel` is set at every mark `noteMarks` notes, so the guard's five early records gain it (records only). `tierUpAtVisit` and `workshopDay` stay absent in `--near-source` records where nothing happened.
- **Index decision 1:** design §6's items 1 and 2 are this step. `scripts/simulate.ts` is unchanged since stage 13 step 08 (`a2b7631`); `src/` changed in UI and refusal wording only. If the 50-campaign hash is identical to the start, the early figures are cited from stage 13 step 08 (`one` 224, `company` 227, `rl10` 357; 263 days, 1.1 dead). Otherwise this step runs the **early** brief too and stops with the diff (play moved where it should not have).
- The design's prototype at `3f75dd2` reproduced stage 13's `long` exactly: 0 of 100, 807 days, `Kit at 10` 1.1, 1.4, 1.1. Its output is `logs/s14-design/proto/base.txt` (git-ignored). This step's `long` must give the same figures, and adds the two lines.

### Contract produced: C1 (copied unchanged from the index)

- `CampaignRecord` (`scripts/simulate.ts`) gains three **optional** fields. Each is absent, not 0, until it is set:
  - `tierUpAtVisit?: { tierTwo: number; members: number }`. It is set once, in `carryOut`'s `'hall'` case, after `visitFacilities`, at the first home visit where `world.tradingPost >= TIER_TWO_LEVEL` was already true before `visitGuildHall` ran. `members` is the visiting party's member count, and `tierTwo` is how many of them have `kitNote(member).tier >= 2`.
  - `workshopDay?: { 2?: number; 4?: number }`. In `carryOut`'s `'hall'` case, after `visitFacilities`, each key is set to `world.turn` the first time `world.workshop` is at that level or more. If the simulator raises the workshop anywhere else, the step notes it there too.
  - `workshopAtLevel?: Partial<Record<LevelMark, number>>`. `noteMarks` sets `workshopAtLevel[mark]` to the `workshop` it is passed, for each mark it notes.
- The summary prints two lines directly after the last `Kit at …` / `Kit at …, forge-ready campaigns` pair, in every campaign run:

  ```
  Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: <X> of <Y> members (<Z> campaigns)
  Workshop: level 2 by day <D2> (<n2> campaigns), level 4 by day <D4> (<n4> campaigns); at level 10: <W> (<n10> campaigns)
  ```

  - X and Y are sums over the records that have `tierUpAtVisit`, and Z is the number of those records.
  - D2 and D4 are the mean `workshopDay` turns (`toFixed(0)`) over the records that have them. W is the mean `workshopAtLevel[10]` (`toFixed(1)`).
  - A part with 0 campaigns prints `—` for its figure, as `Battles to level 20: — (0 campaigns)` does. With no record holding `tierUpAtVisit`, the first line reads `…: — (0 campaigns)`.
- `running.md`'s "Which line carries each figure" names both lines.

Steps 03 to 08 read these lines. Step 03 onward also reads `workshopAtLevel[10]` for the Q7 target.

### The guard regime (C9; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| start | green | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` (stage 13 step 07: 20 of 50, 257 days) |
| **01** | `GUARD_RECORDS` gains C1's fields where the five campaigns set them (records only); `GUARD_EVENTS_SHA256` unchanged | **identical** to the start |

Add one sentence to the doc comment above `GUARD_RECORDS` saying the stage 14 fields were added as records only, with the events hash unchanged. A change to `GUARD_EVENTS_SHA256`, or a 50-campaign hash that is not identical, means play moved. Find the cause and fix it; do not re-record.

## Dependencies and prerequisites

- None. The worktree has `node_modules`; if it is missing, run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci`. Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Work only in `/Users/ryan/personal/yomi-stage-14`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`).

**Inspected paths (at `ca7cc4a`):**
- `scripts/simulate.ts`:
  - `CampaignRecord` (about line 462), with the optional `forgeReadyAt?` as the precedent for an absent field;
  - `noteMarks` (about 636; called from `fightAt` about 2258 with `game.world.workshop`);
  - `carryOut`'s `'hall'` case (about 2330);
  - `CampaignSummary` (about 2854);
  - `kitSummary` and the lines it prints (about 3113 to 3140);
  - `startCampaign` (about 1730) and `finishCampaign` (about 2509).
- `scripts/simulate.test.ts`: `GUARD_RECORDS` (about 2317) and `describe('the refactor guard')` (about 3577).

**Changes:**
1. Add C1's three fields, with doc comments ("Stage 14, report only"). Do not initialise them in `startCampaign`.
2. In `carryOut`'s `'hall'` case, read `world.tradingPost >= TIER_TWO_LEVEL` before `visitGuildHall`. After `visitFacilities`, set `tierUpAtVisit` (only if absent and that read was true) and `workshopDay` as C1 says. Check whether the simulator raises the workshop anywhere outside a home visit (`grep upgradeWorkshop`). If it does, note `workshopDay` there too, and say so in the execution record.
3. In `noteMarks`, set `(record.workshopAtLevel ??= {})[mark] = workshop` for each mark noted.
4. Add the summary's figures (field names are yours) and print the two lines in C1's place and format.
5. Update `GUARD_RECORDS` with the values the five campaigns give (run the guard, read the diff, and paste the records). Add the doc comment's sentence.
6. Update `running.md`'s "Which line carries each figure" with a bullet for the two lines.
7. Update `docs/reference/simulator.md`: the record's three new fields and the two lines, where the record's fields and the summary lines are listed.

**Tests** (`scripts/simulate.test.ts`, domain):
- `noteMarks` sets `workshopAtLevel` at the marks it notes, and leaves it absent before any mark.
- A record with none of the fields set summarises to the `—` forms of both lines. A record that has `tierUpAtVisit` and `workshopDay`, built by hand, gives the expected X, Y, Z, D2 and n2.
- A constructed home visit (`carryOut` with a `'hall'` decision, or the smallest seam that reaches it) with the post below `TIER_TWO_LEVEL` leaves `tierUpAtVisit` absent. With the post at `TIER_TWO_LEVEL` on arrival, it sets it once, and a second visit does not change it.

**Exclusions:** no policy change, no constant change, and no new flag. `SAVE_VERSION` and `LOG_SCHEMA_VERSION` are unchanged.

## Measurement

1. Run the 50-campaign check (C9's command) before and after the change. Both must give `55585c22…598e7e`. Record "identical" in `log.md` "Guard references".
2. One `yomi-measure` brief, label `s14-01`, in this worktree only: the **long** brief, `long` (100, seed 1), about 2 to 4 min. Its output goes to `logs/s14-01-long.txt`.
3. Record in `log.md` under "Step 01", in one table:
   - C8's readings: `Kit at 10` per role and its mean; workshop, post and infirmary at the end; runes worn at 10; the threat 9 win rate; tier-2 items bought; gold on gear; materials bought; `Kit at 15` and the forge-ready share; days and walking days; the Source of 100 and `At the Source at 20`;
   - **the two new lines, verbatim**;
   - the wall time;
   - a comparison with stage 13 step 08 (`base.txt`). Every figure but the new lines must be the same. If any differs, stop and report.
4. Cite the early figures from stage 13 step 08 in the table. If the 50-campaign hash moved, stop: do not run the early brief, but report the diff.
5. Add the baseline row to `log.md`'s "Trials" table.

**Stop and report** (index stop rules) if a run fails or takes more than twice its time, if the hash or the events hash moves, or if `long`'s figures differ from stage 13's.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, with the guard green.
- `npm test` passes through `runlog`. `scripts/claudeMd.test.ts` passes (`running.md` stays under 8,000 bytes).
- `logs/s14-01-long.txt` shows both lines after the `Kit at` lines.

## Completion criteria

- [ ] C1 is in, as the index states, with the tests above.
- [ ] The guard is green with records-only changes. The 50-campaign hash is identical to `55585c22…598e7e`.
- [ ] `long` reproduces stage 13 step 08's figures and prints both lines. Its table is in `log.md`.
- [ ] `running.md` and `simulator.md` name the new fields and lines.
- [ ] Commit `Stage 14 step 01: the record lines`. The index's row 01 shows `done` with the commit.

## Execution record

- `npm test`: runlog #654, exit 0 (112 files, 3173 tests). `npm run build`: runlog #655, exit 0.
- 50-campaign hash before (change stashed) and after: `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e`, identical. Guard events hash unchanged; `GUARD_RECORDS` gained only `workshopAtLevel: { 5: n }` in the four records that reached level 5 (0, 0, 0, 1). The other two fields stay absent in them.
- `long` (100): see `log.md` "Step 01"; same as stage 13 apart from the two new lines. Early figures cited (hash identical).
- The simulator raises the workshop only inside `visitFacilities` (home visits), so `workshopDay` is noted only in the `'hall'` case.
- Deviation: code was written before its tests (not strictly red first); the tests were then added and pass. `tierUpLines(records)` is a separate exported function printed after `kitLines`, not part of `kitLines`.
- Docs: `running.md` and `docs/reference/simulator.md` name the fields and lines.

