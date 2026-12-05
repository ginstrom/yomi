# Step 08: Trial: the far Horror

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §5.4, §4.5, §4.6, §6, §8 Q3 · [Log](log.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) changes one number, measures two runs and reads two clauses. It may also re-record one estimate fixture entry. The reviewer (model unset) checks:
- that only the far Horror moved: the near-home Horror, the hash and the guard are unchanged;
- K3's working;
- the fixture's reason.

**Expected time:** 1 to 1.5 h, of which the B3 brief takes about 8 min.

## Objective

Lower the Source at 20's Blight Horror from armour class 80 to 70 on B2's kept state, and keep it by K3 or revert it.

## Requirements and context

- **S16-R5:** trial B3, `SOURCE_HORROR_STATS.ac` 70, kept by K3 and the user's answer to Q3.
- **S16-A5:** with B3 kept, `source_guardians` at threat 20 fields a Horror of armour class 70. At threats 1 to 5 the near-home Horror is unchanged: its block, and the `--near-source` hash.
- **The user's answer to Q3 (2026-12-04):** yes, as the last trial, kept only if it adds 5 of 100 on what B1 and B2 leave. That answer is the user's agreement; K3's measured clauses decide.
- **Why (design §4.5, §4.6):**
  - the Horror's 171 hit points behind armour class 80 keep the party's blows off the cultists;
  - lowering its armour class by 10 took the Source replay from 0.32 to 0.52, more than either cultist's;
  - armour class keeps the fight's danger as it is.
- **Index decision 12:** the expected kit hits 115 at level 20 (`KITTED_FIGHTER_GROWTH`, unchanged by B1, which moves damage only). The armour-class range is therefore 60 to 80, and 70 is inside it, so no `EXCEPTIONS` entry is expected. If the yardstick test says otherwise, add one ("tuned to the campaign's kit, stage 16").
- **The cell SGK20** (expected kit) is 445 now and rises; it is report only.

### Contract produced: B3 (copied unchanged from the index)

- `SOURCE_HORROR_STATS.ac` (`src/combat/combat.ts`) goes from 80 to 70. Its doc comment says so ("tuned to the campaign's kit, stage 16").
- `BLIGHT_HORROR_STATS`, the near-home Source (threats 1 to 5) and `SOURCE_AT_20`'s slots and count are unchanged.

### Contracts consumed

- **B0 (step 01):** the `First vanguard:` line's rate at 20, and B0's line `First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …`, reported.
- **B2's kept state** (step 06's last line in `log.md`, or step 07's): its `long` row is K3's comparison.

### Keep rule K3 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| B3 (K3) | the kept state after B2 | the Source rises by **at least 5** over B2's kept state; the first vanguard at 20 rises |

Index decision 4: a fall in the rate at 20, or a Source rise of 4 or less, fails K3: revert, record, go on. A miss by noise alone, with the other clause met (a Source rise of exactly 4, say), is a stop for the orchestrator. The first vanguard at 20 counts few battles (18 in stage 15), so report its battle count beside the rate.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **08** | unedited, green (the far Source is not in `--near-source` runs) | **identical** | the `source_guardians` 20 fixture entry re-recorded if B3 is kept |

- The estimate fixture (`src/game/forecast.test.ts`) has one `source_guardians` entry at threat 20 (level 18, tier 5). If B3 is kept and the entry fails, re-record its `logs` and tally. Add a "stage 16 step 08" paragraph to the fixture's doc comment, as stage 11 step 13's.
- The `source_guardians` entries at threat 10 fight the Source at 20's block too (the far Source from threat 6). If they fail, re-record them in the same way and say so.
- Any other entry failing means more moved: stop.

## Dependencies and prerequisites

- Step 06 done, and step 07 done or `skipped`: B2's kept state is in `log.md`.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-08-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before every commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing a `src/` change.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 16 step 08: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.
- `levers.md` is at 7,976 of its 8,000-byte cap: leave its far-Source line for step 12.

## Scope and implementation guidance

**Skills to load:**
- `.claude/skills/yomi-balance/`: `guards.md`, `running.md`, `bands.md`, `levers.md` (the far Source is its own encounter, `SOURCE_AT_20`);
- `.claude/skills/yomi-add-content/foe.md`.

**Inspected paths (at `c8c84e3`):**
- `src/combat/combat.ts`: `SOURCE_HORROR_STATS` (line 834; `ac: 80`) and its doc comment (about lines 820 to 833).
- `src/game/encounters.test.ts`:
  - the far Horror's tests (about lines 284 to 288: `foeStats('source_horror', 20)`, the `armorPierce` 21 check);
  - `EXCEPTIONS` (`source_horror` `toHit` only).
- `src/engine/highRoster.test.ts`: uses `SOURCE_HORROR_STATS` by reference (about lines 848 to 973); check nothing pins its armour class.
- `src/game/forecast.test.ts`: the `source_guardians` fixture entries (about lines 467, 473, 481).
- `docs/reference/game.md`: the Source Guardians entry (line 32) and "The two Horrors" (line 65). Update them on a keep.

**Phase 1, the measurement (always):**
1. Set `ac: 70`, uncommitted.
2. Add S16-A5's test in `src/game/encounters.test.ts`: `source_guardians` at 20 fields a Horror with `stats.ac` 70; at threats 1 to 5 the near-home Horror's block equals `foeAtLevel(BLIGHT_HORROR_STATS, threat)` as before.
3. Run the **B3** brief (below).
4. Write K3's working.

**Phase 2a, K3 met:**
1. Update the doc comment.
2. Re-record the fixture entries (above).
3. Update `game.md`'s two places.
4. Run `npm test` and `npm run build`, and commit `Stage 16 step 08: the far Horror at armour class 70 kept (figures)`.

**Phase 2b, K3 failed:**
1. Save the diff as `logs/s16-08/horror.patch`, check out the files, and check `git diff` is empty but for `log.md`, this file and the index.
2. Commit `Stage 16 step 08: the far Horror reverted (figures)`.

**Exclusions:**
- no other field of the block (its chance to hit, hit points or piercing);
- no cultist change, no count change, no band change.

## Measurement

One `yomi-measure` brief, label `s16-08`, in this worktree only, one run at a time, in this order (about 8 min):

1. the 50-campaign check: it must give the last reference (`log.md`'s "Guard references");
2. `long` (100, seed 1);
3. the cell `sgk20` (500, seed 1).

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Report** in `log.md` "Step 08" (one table) and a "Trials" row:
- R's readings from `long` against B2's kept state, with the `First vanguard:` and cost lines verbatim, and `At the Source at 20`;
- SGK20 against 445 (report only);
- the hash; the wall times;
- **K3's working**, ending "kept" or "reverted".

**Stop and bring the figures to the orchestrator:**
- at the end of the step, always (its table);
- when a run fails or exceeds twice its time;
- **when the 50-campaign hash moves** (the far Source cannot reach it: find why);
- when K3 misses by noise only;
- when a fixture entry other than a `source_guardians` one fails;
- when a version would need raising.

## Verification

- `npx vitest run src/game/encounters.test.ts src/game/forecast.test.ts src/engine/highRoster.test.ts scripts/simulate.test.ts` passes on the committed tree.
- `npm test` (and `npm run build` on a keep) pass through `runlog`.
- The 50-campaign hash is identical to the last reference.

## Completion criteria

- [ ] B3 measured, with K3's working and the "Trials" row in `log.md`.
- [ ] Kept (S16-A5's test, the doc comment, the fixture entries and `game.md`) or reverted (patch saved, tree clean), committed.
- [ ] The index's row 08 shows `done (kept)` or `done (reverted)`, with the commits.

## Execution record

Measured by the engineer directly (no `yomi-measure` spawn), uncommitted on `d7f70e9`: 50-campaign hash identical (#956), `long` Source 33 to 43 and first vanguard at 20 0.63 to 0.85 (#957), SGK20 495 (#958). K3 met on both clauses; kept. Figures in `log.md` "Step 08".

Deviations: (1) `src/engine/policies.test.ts` (the policy snapshot) failed on the far Source's lines alone and was re-recorded (both hashes that held them now exclude `far` lines; slice 2,151 to 2,162 lines; total 21,984; boundaries +11; the non-far lines verified identical by dumping both trees). The plan listed only the estimate fixture. (2) The three `source_guardians` fixture entries were re-recorded (10 twice, 20; the 20 entry's tally 0 wins to 1). No `EXCEPTIONS` entry was needed. (3) S16-A5's test is one line added to the existing "raises its foes to the threat itself up to 5, and fields the Source at 20 above" test (`horror(threat).ac` is 70 at 6, 12, 20); the near-home block equality was already tested there.

Verification: `npm test` and `npm run build` (#961) pass; versions unchanged.

Review: opus, round 1, clean; `npm test` #963 at `102e6b6` (3,219 passed). The policy-snapshot re-record (deviation 1) was accepted by the orchestrator as forced; the reviewer confirmed only the far Source's `source_guardians` lines above threat 5 moved. Index decision 10 amended to name it.
