# Step 02: V1a, the margin of 1

[Index](index.md) · [Design](../../designs/long-campaign/stage-18-the-first-vanguard.md) §5.1, §4.4 to §4.7, §6.2, S18-R1, A1, A3, A4 · [Log](log.md)

**Difficulty: opus / opus.** The code is a few lines, but it is a change to the simulated player that the long campaign's figures hang on, it must provably not reach `--near-source`, and the keep rule reads six figures with a possible seed 2 pair, any miss going to the user. The reviewer checks:
- that the margin is gated on the far Source (the hash identical, the guard unedited, a near-source test);
- `pick` used in all three choices and the fallbacks unchanged;
- the tests for threats 3, 9 and 12, a careful nest left and none left;
- the keep rule's working, clause by clause, against the `.txt` files.

**Expected time:** 2 to 3 h; the V1a brief about 30 min (80 with the seed 2 pair).

## Objective

With the Source far, `nextTarget` takes a nest of threat 3 or more only when the party's lowest level is at least one above its threat, while such a nest is left; otherwise it chooses as today. Measure it on `long` 100 seed 1 and keep it by rule K, or stop for the user.

## Requirements and context

- **S18-R1:** with the Source far (above `NEAR_SOURCE`'s threat 5), `nextTarget` takes its choice (threatened site, raided route, nearest) among the nests it would take today that are of threat 1 or 2, or of threat at most the party's lowest level less `carefulMargin(threat)`; when none such is left, it chooses exactly as today (the nests at threat ≤ lowest level, then the lowest threat left). With the Source near, the choice is today's exactly. In this step the margin is 1 at every threat (V1a); step 03 makes it 2 from threat 9 (V1b).
- **S18-A1:** the 50-campaign hash identical (`459aaf71…a913`), the refactor guard unedited.
- **S18-A3 (as keep floors):** the first vanguard at 7 and 9 not more than 0.02 below 0.99 and 0.97; `Kit at 10` mean at least 1.90; out of days at most 5 of 100; encampment lost at most 2 of 100.
- **S18-A4:** domain tests cover R1, near and far; threats 3, 9 and 12 against the margin; a careful nest left and none left.
- **Why (design §4.4 to §4.7):** `nextTarget` takes any nest with threat ≤ the party's lowest level, so the first fight of each ring is at level equal to threat; 55 of the 96 failures' first wipes were there, and before hall 4 one loss ends the campaign. Prototype (200, seed 1): margin 1 everywhere 104 → 127; threat 3's day-28 falls 20 → 5, ring 7's 16 → 9; days 1,164 → 1,407.
- **The user (Q1 c):** V1 in two measured steps with keep rules; rule levers only after step 04, on the user's answer.

### Contract produced: V (copied unchanged from the index)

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

### Contract consumed: W (step 01; copied from the index)

- `CampaignRecord.firstWipe?: { threat: number; day: number }` (report only, never with `--near-source`); `noteFirstWipe` in `wipe`; the summary line `First vanguard wiped: threat 3 n, 7 n, …; never N` directly after `First vanguard's cost:`, only without `--near-source`. Read it in this step's report.

### Keep rule V1a (copied from the index, K)

| Change | Measured against | Kept when |
| --- | --- | --- |
| V1a (step 02) | the start (R) | the Source rises by **4 or more** (54+; a rise of 1 to 3: decision 5); the first vanguard at 7 and 9 each no more than 0.02 below the start (0.97, 0.95 floors); `Kit at 10` mean at least 1.90; out of days at most 5; encampment lost at most 2; the 50-campaign hash identical and the refactor guard unedited. **Any failure is a stop** (decision 4) |

- **Index decision 4:** a failed V1a clause is a stop: save the patch as `logs/s18-02/v1a.patch`, revert, commit the figures, hand the table to the orchestrator.
- **Index decision 5:** a Source rise of 1 to 3 is decided on seed 2: `long` 100 seed 2 on the start tree (patch stashed), then with V1a; kept if seed 2 rises by 4 or more, otherwise a failed Source clause (a stop).
- Reported, not kept on: the first vanguard at 20 (Q3: may fall as weaker vanguards arrive), `At the Source at 20`, the cost line, days, heroes dead, recruits, workshop and runes at 10, the loot line, the first-wipe line.

### The start figures (R; stage 17 step 08, `long` 100 seed 1; cited, index decision 6)

| Reading | Start |
| --- | --- |
| The Source of 100 (out of days; encampment lost) | 50 (1; 0) |
| First vanguard at 7, 9, 20 | 0.99 (800), 0.97 (637), 0.87 (47) |
| `Kit at 10` mean (F, A, M; campaigns) | 1.97 (1.99, 1.95, 1.97; 72) |
| `At the Source at 20` (fought, ready) | 53, 52 |
| Cost line at 7, 9 | 0.07, 0.16 (0.09, 0.27) |
| Days; heroes dead; recruits | 1,127; 6.7; 21.8 |
| Seed 2 (stage 17 step 01, K1; re-measure if decision 5 applies) | 43 (1) |
| First-wipe start (design trace, 200 seed 1) | never 85; 3: 20, 7: 16, 9: 50, 20: 11 |

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot |
| --- | --- | --- | --- |
| 02 | **unedited**, green | **identical** (`459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`) | unedited |

## Dependencies and prerequisites

- Step 01 committed (W in the tree, so the brief prints the first-wipe line).

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, on `long-campaign-stage-18`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-02-engineer" --timeout <seconds> -- <command>`, the timeout about twice the expected time. `npm test` is the gate before every commit; under outside load rerun failing files alone and cite both runs.
- You may spawn `yomi-measure` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 18 step 02: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-18.md`.
- `scripts/CLAUDE.md` is 2,465 of 8,000 bytes.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`).

**Inspected paths (at `6bb4d464`):**
- `scripts/campaign/targets.ts`: `nextTarget` (about line 120 to 151): `upTo`, the threatened loop (`pushing`), `raiding`, the far/lowest fallback (`far`, `lowest`, `pool`); its doc comment above. Imports `NEAR_SOURCE`, `lowestLevel` from `./record.ts` already.
- Callers: `scripts/campaign/decide.ts` lines 210, 214, 240; `scripts/campaign/run.ts` 270; `scripts/campaign/facilities.ts` 101.
- `scripts/simulate.test.ts`: `describe('nextTarget')` (about 894): `newGame(readyMadeParty(), null, 1)` is a far-Source world; `campaignGame(1, parseArgs(['--campaign', '--near-source']))` a near one; the stage 12 step 07 tests build nests with an `at(threat, q)` helper. Existing tests use threats 1 and 2 at level 1 (exempt), so they should hold.
- `scripts/CLAUDE.md`'s last sentence ("With no nest at its level and the Source far, `nextTarget` … takes the lowest threat left …").
- The prototype: `logs/s18-design/proto-targets.ts` (`P_MARGIN`).

**Phase 1, test first** (in `describe('nextTarget')` or a new `describe('the stage 18 careful margin')`):
1. Far Source, party lowest level 9, a threat 9 nest nearer and a threat 7 nest farther: takes the threat 7 (margin 1 needs level 10 for a threat 9). With no threat 7 left: takes the threat 9 (none careful left: today's choice).
2. Far, lowest level 3, a threat 3 nest near and a threat 2 nest far: takes the threat 2 (exempt); remove it: takes the threat 3.
3. Far, lowest level 13, a threat 12 nest: careful (13 − 1 = 12) and taken over a farther lower one only by distance, as today.
4. `carefulMargin(3)`, `(9)`, `(12)` are 1 (V1a).
5. A threatened held site whose only pushing nest is at the party's level while a careful nest elsewhere exists: the careful nest is taken (pick in the threatened choice), and with no careful nest left the pushing nest is.
6. Near Source (`--near-source`), the same nests as test 1: the nearest at the party's level, today's choice.
7. See them fail, then make the change and update `nextTarget`'s doc comment (the margin; draws nothing) and `scripts/CLAUDE.md`'s sentence (the margin with the Source far, never with `--near-source`).
8. `npx vitest run scripts/simulate.test.ts` passes, the refactor guard unedited.

**Phase 2, the V1a brief** (below). Then write the keep rule's working clause by clause.

**Phase 3a, kept:** `npm test`; commit `Stage 18 step 02: the careful margin of 1 kept (the Source <x> of 100)` with code, tests, `scripts/CLAUDE.md`, `log.md` ("Step 02" and a "Trials" row), this file and the index row.

**Phase 3b, any clause failed:** save the diff as `logs/s18-02/v1a.patch`, revert the code, check `git diff HEAD -- scripts/` is empty, commit `Stage 18 step 02: the careful margin of 1 measured, stopped (figures)` with `log.md`, this file and the index (row 02 `blocked (…)`), and hand the table over.

**Exclusions:** no change to `guardChoice`, the hall, the refill gate's threshold, `--near-source` campaigns, or any rule; no `docs/reference/` text yet beyond what a test name needs (step 03 or 06 writes `simulator.md`'s margin once its final value is known).

## Measurement

One `yomi-measure` brief, label `s18-02`, in this worktree only, one run at a time, in order:

1. The 50-campaign check (about 2 min):
   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```
   It must give `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`; otherwise stop (rule a).
2. `long` 100 seed 1 (5 to 25 min): `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 100 --seed 1 --log none > logs/s18-02-long.txt`.
3. **Only if decision 5 applies:** with the change stashed (patch saved), `long` 100 seed 2 on the start tree (`logs/s18-02-s2-start.txt`); then re-applied, `long` 100 seed 2 with V1a (`logs/s18-02-s2-v1a.txt`).

**Report** in `log.md` "Step 02" (one table, start against V1a) and a "Trials" row: every R reading; the `Beat the Source:`, `First vanguard:`, `First vanguard's cost:`, `First vanguard wiped:` and `Kit at 10, main-hand mean:` lines verbatim; out of days and encampment lost; the hash, the guard's result, wall times; **the working**, clause by clause, ending "kept" or "stopped".

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, the refactor guard unedited.
- `npm test` passes through `runlog`.
- The 50-campaign hash is identical.

## Completion criteria

- [x] V in the tree with `CAREFUL_MARGIN_FAR` 1, tests for S18-A4's R1 cases; guard unedited, hash identical (S18-A1).
- [x] The V1a brief run; the working and the "Trials" row in `log.md`.
- [x] Kept and committed, or stopped (patch saved, tree clean, figures committed).
- [x] The index's row 02 `done (kept; the Source x)` or `blocked (…)` with the commits.

## Execution record

- Built V as the contract states (`CAREFUL_FREE_THREAT`, `CAREFUL_MARGIN`, `CAREFUL_MARGIN_FAR` 1, `CAREFUL_FAR_FROM`, `carefulMargin`; `far` moved up, `pick` in the threatened, raided and nearest choices). `nextTarget`'s doc comment and `scripts/CLAUDE.md`'s sentence state the margin. Tests: `describe('the stage 18 careful margin')` (6 tests; 4 seen red before the change). The raided-route choice is covered by reading, not a test (building raided routes in a test is heavy; the line is the same `pick` swap).
- `npm test` #1284: 3254 passed, 1 timeout in `src/game/loot.test.ts` (alone #1287: 31 passed). 50-campaign #1288: hash `459aaf71…a913`, identical. `long` 100 seed 1 #1289 (21m32s): the Source 64 (out of days 1, encampment 0); first vanguard 0.99, 0.97, 0.83; kit 1.96. Every V1a clause passes: **kept** (working in `log.md`, "Step 02").
- Departure: measured with `runlog` by the engineer instead of `yomi-measure`, to give run IDs; same commands. Seed 2 not run (rise 14, decision 5 not triggered).
- For step 03: V1a's kept figures are the Source 64, first vanguard 0.99 and 0.97 (floors for V1b: 0.97 and 0.95).
- Review round 1 (clean): added the raided-route test (`answers a raided route only with a careful nest while one is left`; fails with `upTo` in the raided choice), and `CAREFUL_MARGIN_FAR`'s doc comment states the rule without step names.
