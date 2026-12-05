# Step 03: V1b, a margin of 2 from threat 9

[Index](index.md) · [Design](../../designs/long-campaign/stage-18-the-first-vanguard.md) §5.1, §4.6, §6.2, S18-R1, A1, A3, A4 · [Log](log.md)

**Difficulty: sonnet / opus.** The change is one constant whose shape step 02 laid; the keep rule is mechanical and its outcomes are fixed (kept, reverted to V1a, or stop b). The reviewer checks the working clause by clause against the `.txt` files, the revert path if taken, and the tests and docs that state the margin.

**Expected time:** 1.5 to 2.5 h; the V1b brief about 30 min (80 with the seed 2 pair).

## Objective

From threat 9 on, the careful party keeps a margin of 2 levels (a threat 9 nest only at lowest level 11 or more while a careful nest is left). Measure it against V1a's figures and keep it, or revert to V1a, by rule K.

## Requirements and context

- **S18-R1:** with the Source far, `nextTarget` chooses among the nests of threat 1 or 2, or of threat at most the party's lowest level less `carefulMargin(threat)` (1 for threats 3 to 8, **2 from 9**), and as today when none such is left; with the Source near, as today.
- **S18-A1:** hash identical (`459aaf71…a913`), refactor guard unedited.
- **S18-A3 (as keep floors):** the first vanguard at 7 and 9 no lower than 0.97 and 0.95; `Kit at 10` at least 1.90; out of days at most 5 of 100; encampment lost at most 2 of 100.
- **S18-A4:** tests for threats 3, 9 and 12 against the margins.
- **Why (design §4.6):** the prototype read margin 1 everywhere 127 of 200 and margin 1 then 2 from 9 **136** (68%), at no cost in days (1,407 → 1,388); first wipes at 9 49 → 46, the first vanguard never wiped 109 → 122.
- **The user (Q1 c):** V1 in two measured steps with keep rules.

### Contract consumed and changed: V (copied unchanged from the index)

In `scripts/campaign/targets.ts`:

```ts
/** With the Source far, nests of this threat or lower need no margin: the ready-made party starts at level 1 among them. */
export const CAREFUL_FREE_THREAT = 2
/** With the Source far, the levels the careful party keeps above a nest's threat while such a nest is left (stage 18). */
export const CAREFUL_MARGIN = 1
/** The margin from `CAREFUL_FAR_FROM` on: 1 in step 02 (V1a), 2 in step 03 (V1b) if kept. */
export const CAREFUL_MARGIN_FAR = 1
export const CAREFUL_FAR_FROM = 9
export const carefulMargin = (threat: number): number => (threat >= CAREFUL_FAR_FROM ? CAREFUL_MARGIN_FAR : CAREFUL_MARGIN)
```

In `nextTarget`, directly after `upTo` (the existing `far` moves up to here and is reused below):

```ts
const far = source !== null && source.threat > NEAR_SOURCE.threat
// With the Source far, the careful party keeps a margin over a nest's threat while such a nest is left (stage 18).
const careful = far ? upTo.filter((l) => l.threat <= CAREFUL_FREE_THREAT || l.threat <= lowestLevel(members) - carefulMargin(l.threat)) : upTo
const pick = careful.length > 0 ? careful : upTo
```

- `pick` replaces `upTo` in the threatened-site choice (`pushing`), the raided-route choice (`raiding`) and the nearest choice (`pool = upTo.length > 0 ? pick : …`). The fallback when `upTo` is empty (far: the lowest threat left; near: the nearest of all) and the Source rule are unchanged.
- With `--near-source` (`far` false) the result is identical for every input. Nothing is drawn.
- Every caller sees the same choice (`decide`'s `'choose'`, the `guarded` refill gate and `forgeErrand`'s foe, `visitFacilities`' target): intended. `guardChoice` does not call `nextTarget` and is unchanged.
- **Step 03** changes only `CAREFUL_MARGIN_FAR` to 2 and its doc comment (and the tests and docs that state it).
- `nextTarget`'s doc comment and `scripts/CLAUDE.md`'s `nextTarget` sentence state the margin (step 02; step 03 the 2).

**This step:** `CAREFUL_MARGIN_FAR = 2`, its doc comment ("The margin from `CAREFUL_FAR_FROM` on (stage 18 V1b)"), the tests that state the margin at 9 and 12, `nextTarget`'s doc comment and `scripts/CLAUDE.md`'s sentence (2 from threat 9). If reverted: the constant stays 1, its doc comment says V1b (2) was measured and not kept, with the figures' pointer to `log.md`.

### Contract consumed: W (step 01)

- The summary line `First vanguard wiped: threat 3 n, 7 n, …; never N` (after `First vanguard's cost:`, never with `--near-source`), from `CampaignRecord.firstWipe?`. Read it in the report.

### Keep rule V1b (copied from the index, K)

| Change | Measured against | Kept when |
| --- | --- | --- |
| V1b (step 03) | V1a's kept figures | the Source rises by **4 or more** over V1a's (1 to 3: decision 5); the first vanguard at 7 and 9 each no more than 0.02 below V1a's and no lower than 0.97 and 0.95; `Kit at 10` at least 1.90; out of days at most 5; encampment lost at most 2; hash identical, guard unedited. A Source or win-rate failure **reverts to V1a**; a kit, out-of-days or encampment failure is **stop rule (b)** |

- **Index decision 5:** a rise of 1 to 3 is decided on seed 2: `long` 100 seed 2 with V1a (cite step 02's `logs/s18-02-s2-v1a.txt` if it exists), then with V1b; kept if seed 2 rises by 4 or more, otherwise a failed Source clause (revert to V1a).
- **Stop rule (b):** V1b would be kept but takes `Kit at 10` below 1.90, out of days above 5 or encampment lost above 2: save the patch, revert, commit the figures, stop.
- Reported, not kept on: the first vanguard at 20 (Q3), `At the Source at 20`, the cost line, days, heroes dead, recruits, workshop and runes at 10, the loot line, the first-wipe line.

### The before figures

V1a's kept figures from `log.md` "Step 02" (the Source of 100, first vanguard at 7, 9, 20, kit, days). The stage start (R) for reference: the Source 50 (1; 0); first vanguard 0.99, 0.97, 0.87; `Kit at 10` 1.97; 1,127 days.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot |
| --- | --- | --- | --- |
| 03 | **unedited**, green | **identical** (`459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`) | unedited |

## Dependencies and prerequisites

- Step 02 done and V1a kept (row 02 `done (kept …)`). If step 02 stopped, this step waits for the orchestrator.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, on `long-campaign-stage-18`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-03-engineer" --timeout <seconds> -- <command>`, the timeout about twice the expected time. `npm test` is the gate before every commit; under outside load rerun failing files alone and cite both runs.
- You may spawn `yomi-measure` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 18 step 03: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-18.md`.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`).

**Paths:** `scripts/campaign/targets.ts` (V as step 02 left it); the stage 18 margin tests in `scripts/simulate.test.ts`; `scripts/CLAUDE.md`'s `nextTarget` sentence.

1. **Tests first:** `carefulMargin(3)` 1, `carefulMargin(9)` 2, `carefulMargin(12)` 2; far Source, lowest level 10, a threat 9 nest near and a threat 7 farther: takes the 7 (10 − 2 < 9); at lowest 11 the 9 is careful. Threat 12 at lowest 13 is no longer careful (needs 14) while a lower careful nest is left; with none left, it is taken. Near Source unchanged. See them fail.
2. Set `CAREFUL_MARGIN_FAR = 2`; update the doc comments and `scripts/CLAUDE.md`.
3. `npx vitest run scripts/simulate.test.ts` passes, the refactor guard unedited.
4. The V1b brief; the working.
5. **Kept:** `npm test`; commit `Stage 18 step 03: a margin of 2 from threat 9 kept (the Source <x> of 100)` with code, tests, `scripts/CLAUDE.md`, `log.md`, this file and the index row.
6. **Reverted to V1a** (Source or win-rate clause): save `logs/s18-03/v1b.patch`; set the constant back to 1 with the doc comment saying V1b was measured and not kept (see `log.md`); keep the tests at margin 1; `npm test`; commit `Stage 18 step 03: a margin of 2 from threat 9 measured, not kept (figures)`. The plan goes on to step 04.
7. **Stop (b):** save the patch, revert to the step 02 tree, commit the figures only, set row 03 `blocked (…)`, hand over.

**Exclusions:** no other constant; `CAREFUL_FAR_FROM` stays 9 and `CAREFUL_MARGIN` 1 (no further tuning: index K is the whole rule).

## Measurement

One `yomi-measure` brief, label `s18-03`, one run at a time:

1. The 50-campaign check:
   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```
   Must give `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` (else rule a).
2. `long` 100 seed 1 (5 to 25 min): `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 100 --seed 1 --log none > logs/s18-03-long.txt`.
3. **Only if decision 5 applies:** `long` 100 seed 2 with V1a (cite step 02's run if it exists; else stash, run `logs/s18-03-s2-v1a.txt`, re-apply), then with V1b (`logs/s18-03-s2-v1b.txt`).

**Report** in `log.md` "Step 03" (V1a against V1b) and a "Trials" row: the same readings and verbatim lines as step 02's report, the hash, the guard, wall times, and the working ending "kept", "reverted to V1a" or "stopped (b)".

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, the refactor guard unedited.
- `npm test` passes through `runlog`.
- The 50-campaign hash is identical.

## Completion criteria

- [x] V1b measured; the working and the "Trials" row in `log.md`.
- [x] Kept (constant 2), or reverted to V1a (constant 1, comment says why), or stopped (b) with the tree at step 02's state.
- [x] Tests and doc lines match the kept margin; hash identical, guard unedited.
- [x] The index's row 03 shows the outcome with the commits.

## Execution record

- Tests first (3 red), then `CAREFUL_MARGIN_FAR` 2, its doc comment and `scripts/CLAUDE.md`. `scripts/simulate.test.ts` #1311 (295 passed), 50-campaign #1316 (hash identical), `long` 100 seed 1 #1317: the Source 70 (+6 over V1a), first vanguard 1.00 and 0.97, kit 1.96, out of days 0, encampment 0. Every clause passes: **kept**. `npm test` #1318, 3257 passed. Working in `log.md` "Step 03".
- Departures: measured by the engineer through `runlog`, not `yomi-measure`; seed 2 not run (rise 6, decision 5 not triggered). `docs/reference/simulator.md` has no margin text yet (left for step 06).
