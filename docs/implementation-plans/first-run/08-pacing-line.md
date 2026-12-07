# Step 08: Simulator pacing line

[Index](index.md) · [Design](../../designs/first-run.md) §5.4 (Pacing line), §3 (First fight, measured), §7

Suggested tier: engineer **sonnet** (report-only output from logged events), reviewer **sonnet**. Touches scenes: **no**.

## Objective

`npm run simulate` prints a report-only pacing line after a single battle's summary, so the first fight's pace (#33) has a simulator proxy. It moves no play and changes no event.

## Requirements and context

- **R13:** the simulator prints a report-only pacing line for single battles.
- Computed from the events already logged; no event shape changes (`LOG_SCHEMA_VERSION` stays 27); the JSONL output is byte-identical.
- Baseline from design §3 (500 battles, `--encounter goblin_raid --threat 1 --party-level 1`, seed 1, runlog #1379): 2.55 rounds, 12.0% rounds with no damage dealt (153 of 1,277), first foe down in round 1.96, Delwyn never landing a hit in 132 of 500.
- Existing (inspected): `scripts/simulate.ts` parses flags (`--encounter`, `--threat`, `--party-level`, `--campaign`, …) and prints a single-battle summary; `scripts/campaign/battle.ts` has `fight` and `LoggedEvent`.

## Contract this step produces (copy unchanged)

**C7. Pacing line.** After a single battle's summary table (never with `--campaign`): `Pacing: rounds 2.55; rounds with no damage dealt 12.0%; first foe down in round 1.96; first landed hit by hero: Aldric 1.40, Brenna 1.62, Delwyn 2.10 (never in 132 of 500)`. Each hero's figure is the mean round of its first landed hit over the battles where it landed one; the parenthesis follows a hero only when it never landed in some battles.

## Dependencies

Step 02 (its 50-campaign hash is the reference). Parallel-safe in its own worktree, but run no simulation while step 02's measurement runs.

## Scope and guidance

- A pure function (e.g. in `scripts/campaign/record.ts` or a new `scripts/pacing.ts`) from a battle's events to its pacing facts, and one that sums battles into the line; `simulate.ts` calls it. Test first in `scripts/` (domain project).
- "Rounds with no damage dealt": rounds in which the player side took no hit points off any foe. "First foe down": the round of the first foe's death. A "landed hit": a weapon attack or spell that hit and dealt damage (the engineer names the event fields used).
- Docs: `docs/reference/simulator.md` (the line), `.claude/skills/yomi-balance/running.md` "Which line carries each figure".
- Excluded: any change to `fight`, the event log, or campaign output.

## Verification

- Test on a fixed small run (e.g. 5 battles, seed 1) or hand-built events: the facts and the formatted line.
- Run `npm run simulate -- --battles 500 --encounter goblin_raid --threat 1 --party-level 1 --seed 1` (runlog `--timeout 900`) and record the line in `log.md`; it should be near the §3 baseline.
- `npm test` (`--timeout 900`); guard green unrecorded; 50-campaign check identical to step 02's hash.

## Completion criteria

- [x] C7 printed for single battles only; test passes; JSONL unchanged.
- [x] Docs updated; commit `First run step 08: simulator pacing line`; index status `done` with the hash.

## Execution record

- Code: `a81e9671` (`scripts/pacing.ts`: `battlePacing`, `pacingLine`; `scripts/pacing.test.ts`, 4 tests; `simulate.ts` calls both in the single-battle branch only). Docs: `docs/reference/simulator.md`, `.claude/skills/yomi-balance/running.md`.
- Fields used: `battle_start.units` (id, side, name); `attack` (attacker, defender, hit, damage, bonus[].damage); `cast.outcomes` and `ability.outcomes` (unit, hit, damage); `status_tick` (unit, damage); `unit_down`; `battle_end.round`. A landed hit needs `hit` and damage above 0 on a foe.
- Run: 500 battles goblin_raid threat 1 level 1 seed 1: figures in `log.md` (rounds, quiet rounds and first foe down equal the design baseline; Delwyn never-landed 133, not 132). 50-campaign check `459aaf71...a913`, identical to step 02 (runlog #1473); no `Pacing` in the campaign output.
- Deviation: C7's example numbers (1.40, 1.62, 2.10, 132) were illustrative; the real figures differ as logged. Test written alongside the module rather than seeing a red run first.
