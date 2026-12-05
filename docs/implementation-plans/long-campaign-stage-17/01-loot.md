# Step 01: The loot

[Index](index.md) · [Design](../../designs/long-campaign/stage-17-kit-and-economy.md) §5.1, §4.5, §4.7, §6.2, §6.3, S17-R1, R2, A1 to A3 · [Log](log.md)

**Difficulty: opus / opus.** The code is a few lines, but the keep rule reads six figures on one seed, may call for a seed 2 pair, and any miss goes to the user. The reviewer checks:
- that the change is gated on `--near-source` and draws nothing (the hash identical, the guard unedited);
- K1's working, clause by clause, against the `.txt` files;
- the test for S17-A1 and the new line's format;
- the doc lines `simulator.md` and `running.md`.

**Expected time:** 2 to 3 h; the K1 brief takes about 32 min at the tripled times (about 6 min actual), 92 min with the seed 2 pair.

## Objective

The long campaign's company takes the loot of each nest it beats into its baggage and sells it at its next home visit, as a player does; `--near-source` campaigns leave it. The record counts it, the summary prints it, and K1's rule keeps it or stops for the user.

## Requirements and context

- **S17-R1:** in a campaign whose Source is far (not `--near-source`), every party that wins a battle takes the beaten location's loot into its baggage (`takeLoot`, after the trophies, before `clearLocation`), as `BattleScene` does. A `--near-source` campaign takes none. The baggage is sold at the next home visit as today.
- **S17-R2:** the record counts the loot, items and gold at the post's price (`salePrice`), in optional fields absent until an item is taken. The summary prints `Loot taken: N items, G gold at the post a campaign` after `Gold at the end:`, only when a campaign took loot.
- **S17-A1:** a scripted long campaign whose vanguard beats a nest holding a Ring of Protection has it in its baggage after the battle and sells it (20 gold) at its next home visit; the same with `--near-source` leaves it on the location. The record counts 1 item, 20 gold; a `--near-source` record has neither field.
- **S17-A2:** the 50-campaign check is identical to `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` and the refactor guard passes unedited.
- **S17-A3:** `long` (100, seed 1) after K1 reads `Kit at 10` mean at least 1.90 for the acceptance criterion; K1's rule is read and recorded in `log.md`. A mean of 1.80 to 1.89 keeps K1 and sends the plan to step 02 (E1); below 1.80 is a K1 failure.
- **Why (design §4.5 to §4.7):** a player takes a beaten nest's loot (`BattleScene` line about 2476) and sells it; `runCampaign` never does. Before level 10 that is about 485 gold (about 22 items). The prototype (`P_LOOT`, #1096) read `Kit at 10` 1.97, the Source 50, the first vanguard 0.99, 0.97, 0.87, and the cost line at 9 0.13 to 0.16 (so the seed 2 check is expected). In `one` the loot gave 156 (out of band), which is why it is gated (Q1, Q2).
- **The user's answer (Q1 d):** K1 first; E1 only if K1 leaves the kit below 1.90.

### Contract produced: K1 (copied unchanged from the index)

- In `fightAt` (`scripts/campaign/run.ts`), after `takeTrophies(game, encounter.kinds)` and before `clearLocation(game, target.id)`:

  ```ts
  // A player's party takes a beaten nest's loot (BattleScene); the careful company does too in the long campaign,
  // and sells it at its next home visit. The early measures (--near-source) leave it: their bands were tuned without it.
  if (!run.args.nearSource) {
    const found = takeLoot(party, target)
    if (found.length > 0) countLoot(record, found)
  }
  ```

  `takeLoot(party: Expedition, location: MonsterLocation): Item[]` is existing (`src/game/gameState.ts`): it empties `location.loot` into `party.baggage`.
- Every party that wins (vanguard and guards). A wiped party's gear and baggage stay on the location (`wipeParty`, existing); a party that later beats it takes them.
- `visitFacilities` step 3 sells the whole baggage, as today. Nothing else in the policy changes; the loot is never worn.
- `CampaignRecord` (`scripts/campaign/record.ts`) gains two **optional** fields, absent until the first item is taken: `lootTaken?: number` (items) and `lootGold?: number` (the sum of `salePrice(item)`, `src/game/tradingPost.ts`).
- `export function countLoot(record: CampaignRecord, found: readonly Item[]): void` in `scripts/campaign/record.ts` adds `found.length` to `lootTaken` and each item's `salePrice` to `lootGold`, creating them at 0.
- `export function lootLine(records: readonly CampaignRecord[]): string | null` in `scripts/simulate.ts`: null when no record has `lootTaken`; otherwise `Loot taken: <items> items, <gold> gold at the post a campaign`, the means over **all** records (a record without the fields counts 0), items `toFixed(1)`, gold `toFixed(0)`. The summary prints it directly after the `Gold at the end:` line when not null. Sales still count the loot in `Gold by source:`.
- Doc comments that say the simulator leaves the loot change: `runCampaign`'s ("Item loot is left alone"), `visitFacilities`' item 3 ("the careful party fights without loot"). `docs/reference/simulator.md` ("Item loot is not used") and `running.md` (the new line) change in step 01; `levers.md` in step 10.

### Keep rule K1 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| K1 (step 01) | the start (`a1372a12`; R's stage 16 column) | `Kit at 10` mean rises by **at least 0.15** (to 1.80 or more); the Source at least 40 (40 to 42: seed 2, decision 3); the first vanguard at 7, 9 and 20 each no more than 0.02 below 0.99, 0.96, 0.85; the cost line at 7 and 9 rises by no more than 0.02 (above: seed 2, kept if seed 2's rise is at most 0.01); out of days at most 5 of 100; the 50-campaign hash identical and the refactor guard untouched. **Any failure is a stop (decision 1).** The target 2.0 is met at 1.95 or more |

- **Index decision 1:** any failed K1 clause is a stop: save the patch under `logs/s17-01/`, revert, commit the figures, and hand the table to the orchestrator.
- **Index decision 3:** a cost-line rise above 0.02 at 7 or 9 is read on seed 2: `long` 100 from seed 2 on the start tree and with K1; kept if seed 2's rise is 0.01 or less, a failure (stop) otherwise. A Source of 40 to 42 is read on the same pair; the design gives no seed 2 criterion for it, so that case is a stop with both pairs of figures.

### The start figures (R; stage 16 step 10, `long` 100, seed 1)

| Reading | Start |
| --- | --- |
| `Kit at 10` mean (fighter, archer, mage; campaigns) | 1.65 (1.60, 1.71, 1.62; 65) |
| The Source of 100 (out of days); `At the Source at 20` (fought, ready) | 43 (0); 45, 44 |
| First vanguard at 7, 9, 20 | 0.99 (743), 0.96 (605), 0.85 (40) |
| Cost line at 7, 9 | 0.10, 0.15; 0.13, 0.21 |
| `Kit at 15`; workshop at 10, at the end | 2.5, 2.3, 2.3; 1.2, 2.7 |
| Days; heroes dead; recruits | 1,083; 6.5; 20.2 |

The design's trace (#1094) reproduces these on `a1372a12`'s code; no baseline run is needed.

### The guard regime (G; this step's row)

| Steps | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| 01 (K1) | **unedited** (its campaigns are `--near-source`) | **identical** | unedited |

## Dependencies and prerequisites

- None. The tree is `a1372a12` (or later plan-only commits).

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-17`, on `long-campaign-stage-17`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-01-engineer" --timeout <seconds> -- <command>`, the timeout about twice the expected time. `npm test` is the gate before every commit; under outside load rerun failing files alone and cite both runs.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 17 step 01: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-17.md`.
- `running.md` is 6,449 of its 8,000-byte cap.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`).

**Inspected paths (at `a1372a12`):**
- `scripts/campaign/run.ts`: `fightAt` (line 140), `takeTrophies` and `clearLocation` at lines 187 to 188; `countCost` (line 125) as the shape of a record counter; `runCampaign`'s doc comment (about line 537, "Item loot is left alone").
- `scripts/campaign/record.ts`: `CampaignRecord` (line 35; `firstCost?` at 139 as the optional-field precedent).
- `scripts/campaign/facilities.ts`: `visitFacilities` doc comment item 3 (line 79), `sellAll` (107, 113, 182).
- `scripts/simulate.ts`: `materialsLines` (line 858, prints `Gold at the end:`), `CampaignSummary` (about 529), the summary's print order.
- `src/game/gameState.ts`: `takeLoot` (line 68). `src/game/tradingPost.ts`: `salePrice` (line 138).
- `src/scenes/BattleScene.ts` (about 2476): the player's order, `takeLoot` on a win.
- The prototype: `logs/s17-design/proto/scripts/campaign/run.ts` (`P_LOOT`).

**Phase 1, the code (test first):**
1. Tests in `scripts/simulate.test.ts` (or beside the record's tests): `countLoot` (fields absent, then counted); `lootLine` (null with no loot; the means over all records); and S17-A1, a scripted far-Source campaign whose vanguard beats a location holding a Ring of Protection. Building it may need a small exported seam (for example exporting `fightAt`, or a helper around the loot block); keep any seam minimal and named in the execution record. The ring sells for 20 at the next `visitFacilities`; with `--near-source` the ring stays in `location.loot` and the record has no `lootTaken`/`lootGold`.
2. The change in `fightAt`, `countLoot`, `lootLine` and its print, and the doc comments named in the contract.
3. `docs/reference/simulator.md` ("Campaigns": "Item loot is not used" becomes: the long campaign takes each beaten location's loot into the baggage and sells it at the next home visit; `--near-source` campaigns leave it, as their bands were tuned without it; the record's `lootTaken`/`lootGold` and the `Loot taken:` line). `running.md` "Which line carries each figure": the `Loot taken:` line (report only).
4. `npx vitest run scripts/simulate.test.ts` passes with the refactor guard **unedited**.

**Phase 2, the K1 brief** (below). Then write K1's working clause by clause.

**Phase 3a, K1 met:** `npm test`, commit `Stage 17 step 01: the loot kept (Kit at 10 <x>, the Source <y>)` with the code, tests, docs, `log.md`, this file and the index. Say in the index row and the report whether step 02 runs (`Kit at 10` below 1.90) or is `skipped`.

**Phase 3b, any K1 clause failed (or decision 3's Source case):** save the diff as `logs/s17-01/k1.patch`, revert the code, check `git diff a1372a12 -- scripts/` is empty, commit `Stage 17 step 01: the loot measured, stopped (figures)` with `log.md`, this file and the index only, set row 01 `blocked (…)`, and hand the table over.

**Exclusions:** no other policy change, no wearing of the loot, no change to `--near-source` campaigns, no version change.

## Measurement

One `yomi-measure` brief, label `s17-01`, in this worktree only, one run at a time, in this order:

1. the 50-campaign check, on the tree with K1 (2 min; actual about 30 s):
   ```sh
   PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
   shasum -a 256 logs/guard-50.jsonl
   ```
   It must give `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913`; otherwise stop.
2. `long` (100, seed 1), 30 min (actual about 4 to 5 min).
3. **Only if decision 3 applies:** with the change stashed (patch saved), `long` (100, seed 2) on the start tree; then, re-applied, `long` (100, seed 2) with K1; 30 min each.

**Report** in `log.md` "Step 01" (one table) and a "Trials" row:
- every R reading, start against K1, with the `First vanguard:` and `First vanguard's cost:` lines and the `Kit at 10` lines verbatim;
- the `Loot taken:` line, `Gold by source:`, the workshop at 10 and at the end, runes worn at 10, the post at the end, out of days;
- the hash, the guard's result, the wall times against M's;
- **K1's working**, clause by clause, ending "kept" or "stopped", and whether step 02 runs.

**Stop** (index stop rules): any K1 clause failed; decision 3's Source case; the hash not identical; a run failing or past twice its time; a version raise needed.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes, the refactor guard unedited (`git diff a1372a12 -- scripts/simulate.test.ts` shows no change to `GUARD_RECORDS` or `GUARD_EVENTS_SHA256`).
- `npm test` passes through `runlog`.
- The 50-campaign hash is identical.

## Completion criteria

- [ ] K1, `countLoot`, `lootLine` and the tests are in (S17-A1); the guard unedited and the hash identical (S17-A2).
- [ ] The K1 brief run; K1's working and the "Trials" row in `log.md` (S17-A3).
- [ ] Kept and committed, or stopped (patch saved, tree clean, figures committed).
- [ ] The index's row 01 shows `done (kept)` or `blocked (…)` with the commits, and row 02's fate is stated.

## Execution record

- **Code (test first).** Tests in `scripts/simulate.test.ts`, `describe('the stage 17 loot of the long campaign')`: `countLoot`, `lootLine`, and S17-A1 both ways (far Source: the ring in the baggage, record 1 item and 20 gold, sold at the home visit; `--near-source`: the ring left on the location, no fields). Red seen (#1100: `countLoot`/`lootLine` not functions, the ring left on the location). No seam was needed: the tests fight through `carryOut(run, party, { kind: 'fight', target })`. One test fix on the way: `visitFacilities` must be called at the encampment (`sell` refuses elsewhere and its loop never ends), as the campaign always calls it; run #1101 hung on that and was killed. Green: #1104 (the four), #1106 (`scripts/simulate.test.ts`, 283 passed, the refactor guard unedited), `npm run typecheck` #1105, `npm test` #1107 (3,230 passed).
- **Changes.** `fightAt` (`scripts/campaign/run.ts`) takes the loot as the contract's block; `countLoot` in `scripts/campaign/record.ts` (a no-op for nothing found, so the fields stay absent until the first item); `lootLine` in `scripts/simulate.ts`, printed after the `Gold at the end:` line; doc comments of `runCampaign` and `visitFacilities` item 3; `docs/reference/simulator.md` ("Campaigns"); `running.md` (6,449 → 6,601 bytes). No `src/` change, so no build needed; no version change.
- **Measures** (three `yomi-measure` runs, plus the 50-campaign check; one at a time): hash identical; `long` seed 1 with K1; the seed 2 pair (decision 3, the cost line at 9 rose 0.03). Wall times 65 s, 358 s, 320 s, 275 s against M's 2 and 30 min. Figures and K1's working: `log.md`, "Step 01".
- **Outcome: K1 kept** (every clause met, the cost line at 9 on seed 2: 0.15 → 0.14). `Kit at 10` 1.97: step 02 skipped; the target 2.0 is met at 1.95 or more.
- **For later steps:** the workshop at level 10 is 0.8 (seed 2 0.5) and runes worn at 10 near 0; `levers.md` (step 10) still says the simulator leaves the loot. The patch measured is `logs/s17-01/k1.patch` (identical to the commit's code and docs).
- **Review round 1 (opus): clean.** One non-blocking nit, fixed: `log.md`'s verbatim block had `Loot taken:` before `Gold at the end:`; swapped to the output's order. `npm test` #1108 on `4088e92b`.
