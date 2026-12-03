# Step 01: The baseline and the record

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §5.1, §4.2, §4.4, §6 (the order of measuring, items 1 and 2) · [Log](log.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) adds two optional record fields and three summary lines whose shape is fixed below, and hands one `long` run to `yomi-measure`. The reviewer (model unset) checks four things: that "first" is read before `wipe` raises the count; that the fields are absent, not empty, where nothing happened; that play did not move (the hash and every old line); and that the figures match their `.txt`.

## Objective

The simulator's summary splits each outer threat's win rate between the first vanguard, later vanguards and guards. It counts the first vanguard's short-handed battles, and prints `Kit at 10`'s main-hand mean to two decimals (S15-R1; index decision 2). Play does not move. This step also takes the stage's baseline in one `long` run (design §6, items 1 and 2).

## Requirements and context

- **S15-R1:** for each threat of 7 or more, the record counts the battles fought and won by the first vanguard (no vanguard wiped yet), by later vanguards and by guards. It also counts the first vanguard's battles at threat 7 or more fought below the party limit, and how many it won. The summary prints both. No play changes.
- **S15-A1:** a scripted campaign whose vanguard wins at 9 and is then wiped at 9 counts one first-vanguard battle won and one lost at 9. The next vanguard's battles count under later vanguards. A battle at threat 5 counts in neither. A four-member first vanguard at threat 7, with a party limit of 5, counts one short-handed battle. The fields are absent in a record with no battle at 7 or more, so `--near-source` records and the refactor guard's fixture keep their shape.
- **Why (design §4.3):** threat 9's single figure moved under G2 and T because of who fought, not how well. Every keep rule in this stage reads the first vanguard's rate.
- **Index decision 1:** the early figures are cited from stage 14 step 08 (`one` 224, `company` 227, `rl10` 358; 263 days, 1.1 dead) if the 50-campaign hash is identical. Nothing in play has changed since stage 14's final runs.
- **Index decision 2:** the `Kit at 10, main-hand mean` line exists because K5 reads the kit "to two decimals from the record".
- **The design's trace** (`logs/s15-design/base.txt`, and stage 14's `/Users/ryan/personal/yomi-stage-14/logs/s14-08-long.txt`) is the expected output. Every line but the new ones must be identical. The design's trace gave the split as: first vanguard 0.95 (616) at 7, 0.85 (256) at 9, 0.90 (78) at 12; replacements 13 of 19 at 7, 6 of 138 at 9, 1 of 24 at 12; short-handed 71 battles, 36 won. The new lines should agree. A difference means the definitions differ. Find out why (the trace's code is `logs/s15-design/sim.ts`, analysed by `an.py`) and record it before going on.

### Contract produced: C1 (copied unchanged from the index)

- `CampaignRecord` (`scripts/simulate.ts`) gains two **optional** fields, each absent (not empty) until a battle at threat 7 or more is fought:
  - `byGeneration?: Record<number, { first: [number, number]; later: [number, number]; guard: [number, number] }>`, keyed by threat, each pair `[fought, won]`. It is counted in `fightAt` for every battle at threat 7 or more. A battle is **first** when the party's role is `vanguard` and `record.roles.vanguard.wipes === 0`, read before the battle's outcome is applied (`wipe` raises it). It is **later** when the role is `vanguard` and that count is above 0, and **guard** when the role is `guard`. A threat key is created with all three pairs at `[0, 0]`.
  - `shortHanded?: [number, number]`: first-vanguard battles at threat 7 or more with `party.members.length < partyLimit(world)` when the battle starts, and how many were won.
- The summary prints three lines, in every campaign run:
  - directly after the `Workshop:` line (stage 14):

    ```
    Kit at 10, main-hand mean: <M> (fighter <F>, archer <A>, mage <G>; <n> campaigns)
    ```

    Each role's figure is the mean main-hand tier at mark 10 that the `Kit at 10` line prints with `toFixed(1)`, here with `toFixed(2)`. M is the mean of the three, `toFixed(2)`. With no campaign at mark 10 it reads `Kit at 10, main-hand mean: — (0 campaigns)`.
  - directly after the `byThreat` table:

    ```
    First vanguard: threat 7 <r> (<n>), 9 <r> (<n>), …; later vanguards: threat 9 <r> (<n>), …; guards: threat <t> <r> (<n>), …
    First vanguard short-handed at threat 7+: <n> battles, <w> won
    ```

    Each part lists, in rising threat, every threat at which that group fought at least one battle. `r` is won over fought, `toFixed(2)`, and `n` is the battles fought, summed over every record. The first threat of each part carries the word `threat`. A part with no battles prints `—`. The second line sums `shortHanded` over the records; with none it reads `0 battles, 0 won`.
- `running.md`'s "Which line carries each figure" names the three lines. `docs/reference/simulator.md` names the two fields and the lines.

Steps 02 to 07 read these lines; every keep rule (K2 to K5) reads the first vanguard at 9 and the kit from them.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| start | green | `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` (stage 14 step 03; 20 of 50, 257 days) |
| **01** | `GUARD_RECORDS` gains C1's fields only if one of the five campaigns fights at threat 7 or more (records only); `GUARD_EVENTS_SHA256` unchanged | **identical** |

If `GUARD_RECORDS` changes, add one sentence to the doc comment above it saying the stage 15 fields were added as records only, with the events hash unchanged. A change to `GUARD_EVENTS_SHA256`, or a 50-campaign hash that is not identical, means play moved. Find the cause and fix it; do not re-record.

## Dependencies and prerequisites

- None. The worktree has `node_modules`; if it is missing, run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci`. Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`).

**Inspected paths (at `9de83be`):**
- `scripts/simulate.ts`:
  - `CampaignRecord` (line 462), with stage 14's optional fields (`tierUpAtVisit?`, `workshopDay?`, `workshopAtLevel?`) as the precedent for absent fields;
  - `record.roles` (line 562; `{ vanguard, guard }` each with `wipes`), set up about line 1795;
  - `fightAt` (line 2274): `role` from `roleOf(run, party)`; the loss path calls `wipe` (line 2329), which raises `record.roles[role].wipes`;
  - `partyLimit(world)` (imported from the game modules);
  - the summary: `CampaignSummary` (about line 2997), the stage 14 `tierUpLines` and the `Workshop:` line, and `console.table(summary.byThreat…)` (about line 3380).
- `scripts/simulate.test.ts`: `GUARD_RECORDS` and `describe('the refactor guard')`.

**Changes:**
1. Add C1's two fields, with doc comments ("Stage 15, report only"). Do not initialise them in `startCampaign`.
2. In `fightAt`, before the battle is resolved: if `target.threat >= 7`, read the group (from `role` and `record.roles.vanguard.wipes`) and whether the first vanguard is short-handed. After the outcome is known (won, or the `wipe` path), add to `byGeneration` and `shortHanded`. Count each battle once, whichever path it takes.
3. Add the summary's figures (field names are yours) and print the three lines in C1's places and formats.
4. If the guard's records change, update `GUARD_RECORDS` (records only) and add the doc comment's sentence.
5. Update `running.md`'s "Which line carries each figure" with one bullet for the three lines, keeping it under 8,000 bytes (it is 5,706).
6. Update `docs/reference/simulator.md` ("Campaigns", where the stage 14 fields and lines are listed) with the two fields and three lines.

**Tests** (`scripts/simulate.test.ts`, domain), S15-A1:
- A vanguard that wins at threat 9 and is then wiped at 9 counts `first` `[2, 1]` at 9. The vanguard formed after it counts under `later`. A battle at threat 5 adds no key.
- A four-member first vanguard at threat 7 with `partyLimit` 5 counts `shortHanded` `[1, …]`.
- A record with no battle at 7 or more has neither field (`'byGeneration' in record` is false).
- The summary lines: hand-built records give the expected rates, counts and `—` forms, and the kit mean with two decimals.
- Use the smallest seam that reaches `fightAt`'s counting, scripted as the existing campaign tests are. If the counting is better tested through a small exported helper, export one.

**Exclusions:** no policy change, no constant change, and no new flag. `SAVE_VERSION` and `LOG_SCHEMA_VERSION` are unchanged.

## Measurement

1. Run the 50-campaign check before and after the change. Both must give `5fc4a8f3…db7533`. Record "identical" in `log.md`'s "Guard references".

   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```

2. One `yomi-measure` brief, label `s15-01`, in this worktree only: the **long** brief, `long` (100, seed 1), 2 to 4 min. Its output goes to `logs/s15-01-long.txt`.
3. Record in `log.md` under "Step 01", in one table:
   - R's readings (the index's table): the Source of 100 and out of days; `At the Source at 20`; the kit mean and per role; the workshop at the end and at 10; the threat 9 win rate; recruits, heroes dead, wipes and promotions; days and walking home; the post at the end; `Kit at 15`;
   - **the three new lines, verbatim**;
   - the wall time;
   - a comparison with stage 14 step 08 (`s14-08-long.txt`). Every figure but the new lines must be the same; if any differs, stop and report. Compare the split with the design's trace figures above.
4. Cite the early figures from stage 14 step 08 in the table. If the 50-campaign hash moved, stop: do not run the early measures, but report the diff.
5. Add the baseline row to `log.md`'s "Trials" table.

**Stop and report** (index stop rules) if a run fails or takes more than twice its time, if the hash or the events hash moves, or if `long`'s old lines differ from stage 14's.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, with the guard green.
- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding `running.md`'s cap.
- `logs/s15-01-long.txt` shows the kit mean line after `Workshop:`, and the two split lines after the threat table.

## Completion criteria

- [x] C1 is in, as the index states, with the tests above.
- [x] The guard is green, with records-only changes if any. The 50-campaign hash is identical to `5fc4a8f3…db7533`.
- [x] `long` reproduces stage 14 step 08's figures and prints the three lines. Its table is in `log.md`.
- [x] `running.md` and `simulator.md` name the new fields and lines.
- [x] Commit `Stage 15 step 01: the record's split`. The index's row 01 shows `done` with the commit.

## Execution record

Engineer (sonnet), 2026-12-03. Commit `3f2a3ad` (code, tests, `running.md`, `simulator.md`), then the record commit.

- Code: `countGeneration` (exported; called in `fightAt` just before the outcome is applied, so `wipe` has not yet raised the count), `kitMeanLine`, `generationLines`; the two optional `CampaignRecord` fields. `short` is read at the start of `fightAt` from `partyLimit(game.world)`.
- Tests: five in `describe('the stage 15 split of the record ...')` in `scripts/simulate.test.ts` through `countGeneration`, `generationLines` and `kitMeanLine` (the seam: `fightAt` is not exported). The refactor guard is green with `GUARD_RECORDS` unchanged.
- `npx vitest run scripts/simulate.test.ts`: 272 passed (runlog #730). `npm test`: 3198 passed (runlog #731). `npm run build` not run (no `src/` change).
- 50-campaign check after the change: `5fc4a8f3…db7533`, identical (the 'before' is stage 14's recorded hash). Early figures are cited from stage 14 step 08.
- `long`: see `log.md` "Step 01". Old lines identical to stage 14 step 08. Short-handed 64 (34 won) differs from the design trace's 71 (36): the trace counted fewer than 5 members, C1 counts below `partyLimit`; recorded in `log.md`.
- Later steps: read the first vanguard at 9 as 0.85 (256) and the kit mean as 1.52.

