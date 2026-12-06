# Step 01: The first-wipe line

[Index](index.md) · [Design](../../designs/long-campaign/stage-18-the-first-vanguard.md) §5.4, §4.3, S18-R4, A1, A4 · [Log](log.md)

**Difficulty: sonnet / opus.** The shape is decided (a record field, a helper, a summary line) and mirrors stage 16's `countCost`/`costLine`. The reviewer checks:
- that the field is never set with `--near-source` (the refactor guard unedited and green, the hash identical);
- that `noteFirstWipe` runs before the wipe counters rise, so "first" means no vanguard wipe before it;
- the line's format and place, and the tests.

**Expected time:** 1 to 1.5 h; one 50-campaign check (about 2 min).

## Objective

A report-only record of the first vanguard's wipe (threat and day), and a summary line counting the campaigns by that threat, so every later measure shows where the first vanguard falls (design §4.3: a campaign is won when its first vanguard lives). No play changes.

## Requirements and context

- **S18-R4:** the record and the printed summary keep their lines; a report-only line counts the first vanguard's wipes by threat (`First vanguard wiped: threat 3 n, 7 n, 9 n, ...; never n`).
- **S18-A1:** the 50-campaign hash is identical (`459aaf71…a913`) and the refactor guard is unedited.
- **S18-A4:** domain tests cover R4's line.
- **S18-R5:** no game rule, save shape or event shape changes.
- **Why first (index decision 1):** the line is report only, so the V1a and V1b measures (steps 02, 03) print it.
- **Why gated (index decision 2):** the refactor guard's fifth campaign (`GUARD_RECORDS`, `outcome: "fallen", days: 29`) is a vanguard wiped; an ungated field would add a key to its record and fail `expect(records).toEqual(GUARD_RECORDS)`.
- **The start, for the line** (the design's trace, 200 campaigns seed 1, #1209): first vanguard never wiped 85; first wipes at threat 3: 20, 2 and 4: 2, 7: 16, 9: 50, 12: 6, 15: 8, 18: 2, 20: 11.

### Contract produced: W (copied unchanged from the index)

- `CampaignRecord` (`scripts/campaign/record.ts`) gains an **optional** field, after `lootGold`:

  ```ts
  /** Stage 18, report only: the threat and day (`world.turn`) of the first vanguard's wipe (none before it); absent if it was never wiped, and always with `--near-source`. */
  firstWipe?: { threat: number; day: number }
  ```
- `export function noteFirstWipe(run: CampaignRun, role: Role, threat: number): void` in `scripts/campaign/run.ts`, beside `countCost`: sets `run.record.firstWipe = { threat, day: run.game.world.turn }` when `!run.args.nearSource`, `role === 'vanguard'`, `run.record.roles.vanguard.wipes === 0` and `firstWipe` is absent; otherwise does nothing. `wipe` calls it with `target.threat` **before** `record.wipes++` and `record.roles[role].wipes++`.
- `export function firstWipeLine(records: readonly CampaignRecord[]): string` in `scripts/simulate.ts`: `First vanguard wiped: threat 3 20, 7 16, 9 50; never 85`: the count of records by `firstWipe.threat`, threats ascending, the first prefixed `threat `, then `; never N` (records without `firstWipe`). With no wipe: `First vanguard wiped: —; never N`. The summary prints it directly after the `First vanguard's cost:` line, **only when `!args.nearSource`**.
- `running.md` ("Which line carries each figure") and `docs/reference/simulator.md` (a "Stage 18 additions" note) name the line in step 01.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot |
| --- | --- | --- | --- |
| 01 | **unedited**, green | **identical** (`459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`) | unedited |

## Dependencies and prerequisites

- None. The tree is `6bb4d464` (or later plan-only commits).

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, on `long-campaign-stage-18`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-01-engineer" --timeout <seconds> -- <command>`, the timeout about twice the expected time. `npm test` is the gate before every commit; under outside load rerun failing files alone and cite both runs.
- You may spawn `yomi-measure` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 18 step 01: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-18.md`.
- `running.md` is 6,601 of its 8,000-byte cap.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/guards.md` and `running.md`.

**Inspected paths (at `6bb4d464`):**
- `scripts/campaign/run.ts`: `firstVanguardAt` (line 104), `countCost` (125) as the shape of a record helper; `fightAt` (140; `day: game.world.turn` at 151); `wipe` (203), whose `record.wipes++` and `record.roles[role].wipes++` are its first lines after `roleOf`.
- `scripts/campaign/record.ts`: `CampaignRecord` (36); `firstCost?` (140), `lootTaken?`/`lootGold?` (142 to 144) as optional-field precedents.
- `scripts/simulate.ts`: `costLine` (about 800 to 824); the summary prints `generationLines` then `costLine` (about 1014 to 1015); `args.nearSource`.
- `scripts/simulate.test.ts`: `describe('the stage 16 cost of the first vanguard\'s won battles')` (about 3918) builds a run with `startCampaign(0, 1, parseArgs(['--campaign', '--parties', '1']))`; the refactor guard (`GUARD_RECORDS` at 2568, compared at 3914).

**Phase 1, test first** (a new `describe('the stage 18 first-wipe line')` beside the stage 16 one):
1. `noteFirstWipe`: on a far-Source run, a vanguard wipe at threat 9 sets `{ threat: 9, day: <world.turn> }`; a second call (after `roles.vanguard.wipes` is raised) leaves it; a guard's wipe sets nothing; on a `--near-source` run (`parseArgs(['--campaign', '--parties', '1', '--near-source'])`) nothing is set and `'firstWipe' in record` is false.
2. `firstWipeLine`: three records (wiped at 9, at 3, never) give `First vanguard wiped: threat 3 1, 9 1; never 1`; records with none give `First vanguard wiped: —; never 2`.
3. See them fail, then write the field, the helper, the call in `wipe`, the line and its print. Update `wipe`'s doc comment only if it names what it records.
4. `docs/reference/simulator.md`: a short "Stage 18 additions" paragraph after stage 17's (or the campaigns' statistics, wherever `firstCost` is described): `firstWipe`, `noteFirstWipe`, the line, absent with `--near-source`. `running.md` "Which line carries each figure": one clause beside the stage 16 cost line (`First vanguard wiped: …`, report only, never with `--near-source`).

**Phase 2, the W brief** (`yomi-measure`, label `s18-01`): the 50-campaign check (below). It must give `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`; otherwise stop (rule a).

**Phase 3:** `npm test`; commit `Stage 18 step 01: the first vanguard's wipe line` with the code, tests, the two docs, `log.md` (a "Step 01" section and the guard row) and the index row.

**Exclusions:** no change to `nextTarget`, no other record field, no `long` run (step 02's brief prints the line first).

## Measurement

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

Check also that `logs/guard-50.txt` has no `First vanguard wiped:` line.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes with the refactor guard unedited (`git diff 6bb4d464 -- scripts/simulate.test.ts` shows no change to `GUARD_RECORDS` or `GUARD_EVENTS_SHA256`).
- `npm test` passes through `runlog`.
- The 50-campaign hash is identical.

## Completion criteria

- [x] W's field, helper, line and tests in (S18-R4, A4's line); the guard unedited and the hash identical (S18-A1).
- [x] `simulator.md` and `running.md` name the line; `running.md` under its cap.
- [x] Committed; `log.md` "Step 01" and the guard row written; the index's row 01 `done` with the commit.

## Execution record

No deviations. Red: 4 new tests failed before the code. `npm test` #1271 (3249 passed). 50-campaign check #1273: hash `459aaf71…a913` identical, no first-wipe line. `running.md` 6,800 of 8,000 bytes. Guard (`GUARD_RECORDS`, `GUARD_EVENTS_SHA256`) unedited.

Review: clean in 1 round (reviewer opus); reruns #1274, #1279, #1281 under load. Commit `c9f112ff`.
