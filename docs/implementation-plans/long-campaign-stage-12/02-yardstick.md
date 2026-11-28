# Step 02: The yardstick from expected kit, and the Source-level record

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "The yardstick from expected kit", "The headline" secondaries; S12-R1, S12-R3) · [Campaign reference](../../designs/long-campaign/reference/campaign-to-level-20.md) §5.2 (the yardstick), §6.4 · [Gear reference](../../designs/long-campaign/reference/gear-and-runes.md) §5.8 (expected kit) · [Stage 11 step 02](../long-campaign-stage-11/02-expected-kit.md) (where `KITTED_FIGHTER_GROWTH` was first measured) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) re-measures the kitted fighter table, moves every kind onto it and judges which kinds fall outside and why: each exception needs a reason a later tuner can trust, and the step must leave play byte-identical. The reviewer (opus) checks the table against `kittedFighterRow`, that no stat block moved, that every exception has a true reason, that the new record field cannot reach the guard's records, and that the guard and the 50-campaign check are identical.

## 1. Objective

Two changes that move no play:

1. **The yardstick from expected kit (S12-R1, C2).** Re-measure `KITTED_FIGHTER_GROWTH` from `expectedKit` with a level-1 row, and hold **every** monster kind (today's early kinds and stage 11's alike) to `foeYardstick(native, 'expected')`. Each kind and field outside it is a named exception with a reason. No stat block changes here.
2. **The Source-level record (C3).** Add `CampaignRecord.sourceLowestLevel` and its printed line, so step 07 and step 08 can read the secondary target "most campaigns reach level 18 or more before the Source".

## 2. Requirements and context

- **Design §2, "The yardstick from expected kit":** `foeYardstick` is re-measured from `expectedKit` (gear §5.8), so the foe blocks are judged against the gear a party has at that level. Blocks outside their bands are retuned or named as exceptions with a reason.
- **S12-R1:** the yardstick is measured from expected kit, and every kind is within it or a named exception.
- **Design §2, "The headline", secondary:** most campaigns reach level 18 or more before the Source. Today the simulator prints no figure for this: `nextTarget` (`scripts/simulate.ts` ~1386) sends the vanguard to the Source when every member has `readyLevel` **or nothing else is left**, so a campaign can reach the Source below 18, and `finalLevels` are read after the last fight's XP.
- **Existing code (at `8a5f451`):**
  - `KITTED_FIGHTER_GROWTH` (`src/combat/combat.ts` ~914): rows `[level, hero hit, hit points, mean damage a turn]` at 5, 10, 15, 20: `[5,83,59,15.5] [10,98,89,18.5] [15,105,119,21.5] [20,115,149,28.5]`. Its doc comment says "Stage 12's measurement replaces it". The bare `FIGHTER_GROWTH` just above starts at `[1,60,32,10.5]`. `fighterGrowth` holds the first row below its level, so today every kind of native level 1 to 4 would be judged against the level-5 kitted row (tier 2): the reason C2 adds a level-1 row (`expectedKit(1)` is tier 1, grade 1–2, no sockets).
  - `foeYardstick(level, kit: 'bare' | 'expected' = 'bare')` (`combat.ts` ~951): `ac` [hit−55, hit−35], `toHit` [80, 100], `maxHp` [3×dmg, 6×dmg], `meanDamage` [hp/10, hp/6]. Tested in `src/combat/combat.test.ts` `describe('foeYardstick')` (~311), including `foeYardstick(10, 'expected')` exact values (~351), which change with the table.
  - `expectedKit(level)` (`scripts/simulate.ts` ~593), `expectedGear(character, level, leadResistance)` (~862), `kittedFighterRow(level)` (~892). The test recomputing the kitted rows: `scripts/simulate.test.ts` ~1466.
  - `src/game/encounters.test.ts` `describe('the foe yardstick')` (~961): `EXCEPTIONS` (~964, bare kinds: maxHp goblin, kobold, shaman, hobgoblin, troll, armored_troll, giant_spider, salamander; toHit goblin, kobold, shaman, horror, hobgoblin, troll, armored_troll; meanDamage horror, hobgoblin, troll, armored_troll, giant_spider), `STAGE_11_KINDS` (~991, held to `'expected'`), `STAGE_11_EXCEPTIONS` (~993: elder_wyrm toHit and maxHp, source_horror toHit), `holds` (~1014), and a test that the stage 11 kinds are not in `EXCEPTIONS`.
  - `CampaignRecord` (`scripts/simulate.ts` ~530–560), `noteMarks` (~616), `fightAt` (~2026–2056, the `fight` metadata already carries `partyLevels`, `threat`, `encounter`), `finishCampaign` (~2326), the `Levels at the end` line (~3036). `nearSourceWorld` (~2344) puts the Source at threat 5 for `--near-source`.

### Decisions from the index (unchanged)

1. **Rules in force from stage 11** (its decision log): at most **three tuning trials** a target, then to the user; the in-play threats **7, 9, 12, 15, 18** are judged against **300–475 of 500** (`--player-kit expected`, a party of the threat's level) first, band ends second; a band-end miss is recorded, an in-play miss after three trials goes to the user; **only the user changes a band or accepts an out-of-band figure**. For T3 (a gap of 0 to about 333) a "trial" is one change set measured on `long` (100); after every three the step reports the trajectory and the orchestrator decides whether to go on (C8).
3. **The yardstick from expected kit** (S12-R1, step 02): `KITTED_FIGHTER_GROWTH` is re-measured with a level-1 row (tier 1 of `expectedKit`) and every row recomputed by `kittedFighterRow`; **every kind** is held to `foeYardstick(native, 'expected')`. *(For the user, Q4)*: **no block of a kind fought at threats 1 to 5 changes for the yardstick**; such a kind outside it is a named exception, "tuned to the user's early bands". Far kinds outside it are retuned in step 03 or 07 only where an in-play cell asks, else named exceptions. Step 02 changes no play.
10. **The secondary targets' readings** (C6) *(for the user, Q5)*: "most campaigns reach 18 before the Source" is read as more than half of the 500 campaigns fight the far Source with the vanguard's lowest level at 18 or more (a new record line, step 02, C3); "no ring won 100%" as no C1 cell at 500 of 500; "the vanguard's walking days drop" as `long`'s `Walking:` figure below `long-one`'s; "the waiting check holds" as `long --waiting` printing "waiting earns less".
15. **Versions:** no event changes shape (`LOG_SCHEMA_VERSION` stays 27). `SAVE_VERSION` (36) is raised only if a step changes fixed locations or a saved shape (ring widths or nest counts in step 07 would); no migration. `CampaignRecord` gains a field in step 02 (C3), which is not saved.

### Contracts produced (copied unchanged from the index)

**C2. The yardstick from expected kit (step 02)**

`KITTED_FIGHTER_GROWTH` (`src/combat/combat.ts`) gains a level-1 row and every row is recomputed by `kittedFighterRow(level)` (`scripts/simulate.ts`), the test in `scripts/simulate.test.ts` matching. `foeYardstick(level, kit: 'bare' | 'expected' = 'bare')` keeps its signature. `src/game/encounters.test.ts`, `describe('the foe yardstick')`, holds **every** kind at its native level to `'expected'`; one exceptions table (bare `EXCEPTIONS` and `STAGE_11_EXCEPTIONS` merged) names each kind and field outside it, with a reason. No stat block changes in step 02.

**C3. The Source-level record (step 02)**

`CampaignRecord.sourceLowestLevel?: number`: the vanguard's lowest level when it first fights the Source at threat above 5 (absent otherwise, so the guard's `--near-source` records are unchanged). Printed after `Levels at the end` when any campaign has it:

```
At the Source at 20: <M> of <N> campaigns fought it, <K> with the lowest level at <ready> or more (lowest <x.x> on average)
```

### Contract consumed (copied unchanged from the index)

**C7. Guard regime**

Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's; a move goes to the orchestrator.

### Shared constraints (from the index, unchanged)

- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; or the podman `make` targets): `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` for one file; `npm run build` before a step's commit that touches `src/`; verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never two simulations at once**, in any step or beside any other step. Batch each step's measures into one `yomi-measure` brief.
- **The refactor guard.** `scripts/simulate.test.ts`, `describe('the refactor guard')`, args `--campaign --battles 5 --seed 1 --parties 1 --ready-level 7 --near-source`; `GUARD_RECORDS`, `GUARD_EVENTS_SHA256`. Rules: `.claude/skills/yomi-balance/guards.md`. C7.
- **The 50-campaign check** before committing any domain or simulator step, against the reference in force (C7), recorded "identical" or the diff in `log.md`:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Determinism.** No step adds, drops or reorders a draw of the world RNG or a battle's RNG except as the tuning means to. New record lines draw nothing.
- **Import cycles.** `src/combat/` imports nothing from `src/game/` or `scripts/`; nothing calls across a cycle at module load.
- **Commits.** On `long-campaign-stage-12`, without pushing; files staged by path; messages "Stage 12 step 02: <title>"; no attribution lines.
- **Docs.** Fix the CLAUDE.md, `.claude/` and `docs/reference/` lines this change makes wrong; caps (`scripts/claudeMd.test.ts`): 8,000 bytes each directory's `CLAUDE.md` (`src/game/CLAUDE.md` is at 7,821).

### Skills

- `.claude/skills/yomi-balance/guards.md` (the guard and the 50-campaign check), `running.md` ("Which line carries each figure", which the new line joins).
- `.claude/skills/yomi-add-content/foe.md` only for where a kind's yardstick test lives; no kind is added or changed.

## 3. Dependencies and prerequisites

- **Step 01** done: its baseline in `log.md` (the 50-campaign hash `1e85d023…ed216`, the early figures, `long`). No step 01 output is consumed by the code here.
- No open question blocks this step except **Q4** (no retune of early kinds; written for its default). If the orchestrator answers Q4 otherwise, the early kinds' exceptions become retune candidates for step 06, not this step.

## 4. Scope and implementation guidance

### 4.1 The kitted table (C2)

- Measure the new rows with `kittedFighterRow(level)`; add a row at level 1 and recompute 5, 10, 15 and 20. The engineer may add rows at other levels if a kind's native level sits where linear interpolation across a tier boundary of `expectedKit` (1–4, 5–8, 9–12, 13–16, 17–20) misjudges it badly; record why. Keep the table's shape (`[level, hit, hp, damage]`) and `fighterGrowth`'s interpolation.
- Update the table's doc comment (date, the measurement, "measured from `expectedKit`"; drop "Stage 12's measurement replaces it") and `foeYardstick`'s doc comment (every kind is held to `'expected'`; `'bare'` stays as the reference for the bare fighter table and its tests).
- Update `scripts/simulate.test.ts`'s recomputation test and `src/combat/combat.test.ts`'s exact `'expected'` values to the new rows. `'bare'` tests stay unchanged.

### 4.2 Every kind on the expected yardstick (C2)

- In `src/game/encounters.test.ts`, hold every `MonsterKind` with a stat block at its `FOE_NATIVE_LEVEL` to `foeYardstick(native, 'expected')`; remove the split between `STAGE_11_KINDS` and the rest (or keep the list only if another test needs it), and merge `EXCEPTIONS` and `STAGE_11_EXCEPTIONS` into one table: kind, field, reason.
- Reasons, by kind:
  - a kind fought at threats 1 to 5 (goblin, kobold, shaman, hobgoblin, troll, armored_troll, giant_spider, salamander, horror): "tuned to the user's early bands" (decision 3, Q4), plus the specific cause where one is plain (for example the troll's regeneration, the Horror as the near-home Source's single lever);
  - a stage 11 kind: the reason stage 11 recorded (elder_wyrm toHit and maxHp, source_horror toHit), or, if the new table moves a kind out, the field, by how much, and its in-play cells (C1, `log.md` step 01) — named an exception here, flagged in the execution record as a candidate for step 03 (in-play cells) or 07;
  - a kind that comes inside the new yardstick loses its exception.
- **No stat block, count, slot or band changes** (decision 3). The policy snapshot (`src/engine/policies.test.ts`) must not move.
- List in the execution record: every kind, its native level, each field's value against the new range, and in or out. This is the S12-R1 evidence step 10 summarises.

### 4.3 The Source-level record (C3)

- Add `sourceLowestLevel?: number` to `CampaignRecord` with a doc comment. Set it once, the first time the vanguard fights `source_guardians` at threat above 5, from the members' levels **before** that fight's experience (the `fight` metadata's `partyLevels` are the model). Never set it otherwise: the refactor guard's campaigns (`--near-source`, the Source at threat 5) and the 50-campaign check must produce records `toEqual` the fixture, so the property must be absent, not `undefined`-valued where that would differ, and must not change any existing field.
- Print C3's line after `Levels at the end`, only when at least one campaign has the field; `<ready>` is `args.readyLevel`, `<x.x>` the mean of `sourceLowestLevel` over those campaigns. Add the line to `.claude/skills/yomi-balance/running.md`, "Which line carries each figure", and the field to `docs/reference/simulator.md` "Campaigns" (the record's fields).
- Test it in `scripts/simulate.test.ts`: a record whose vanguard fights the far Source gets the field at its pre-fight lowest level; a `--near-source` record has none; the summary line's text for a small set of records.
- It draws nothing from any RNG and moves no decision.

### 4.4 Exclusions

- No stat block, encounter, count, slot or band change (step 03 and 07 tune).
- No change to `expectedKit`, `expectedGear` or `--player-kit expected` (the cells must read the same).
- No change to `LEVEL_MARKS` or `kitAtLevel` (the guard's records hold them).
- No `SAVE_VERSION` or `LOG_SCHEMA_VERSION` change (decision 15).

## 5. Verification

- `npx vitest run src/combat/combat.test.ts src/game/encounters.test.ts scripts/simulate.test.ts`, then `npm test` and `npm run build`, through `runlog`.
- The refactor guard passes **unedited** (no diff to `GUARD_RECORDS` or `GUARD_EVENTS_SHA256`); the policy snapshot passes unedited.
- The 50-campaign check (command above): SHA-256 equals `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`; record "identical" in `log.md`. If it differs, find the cause (most likely the new field leaking into a record or an output line in the `.jsonl`) and fix it; never re-record (C7).
- One `yomi-measure` brief: `long` (100, seed 1, `--log none`), to show C3's line printed; record its M, K and mean in `log.md` (the Source share and other figures should equal step 01's `long`, since play is unchanged; say so or explain).
- `git diff --stat` shows no change to any stat block in `src/combat/combat.ts` other than `KITTED_FIGHTER_GROWTH` and doc comments.

## 6. Completion criteria

- [ ] `KITTED_FIGHTER_GROWTH` has a level-1 row and recomputed rows; its test matches `kittedFighterRow`.
- [ ] Every kind is held to `'expected'` at its native level; one exceptions table, each entry with a reason; the per-kind list in the execution record.
- [ ] `CampaignRecord.sourceLowestLevel` and C3's line in, tested, documented in `running.md` and `docs/reference/simulator.md`.
- [ ] `npm test` and `npm run build` pass (run IDs recorded); the guard and the policy snapshot unedited and green; the 50-campaign hash identical, recorded in `log.md`.
- [ ] `long` (100) run once, C3's line recorded in `log.md`.
- [ ] Far kinds newly outside the yardstick listed for step 03 or 07 in the execution record.
- [ ] Committed ("Stage 12 step 02: the yardstick from expected kit and the Source-level record"); the index's task table updated with status and commits.

## 7. Execution record

2026-11-28, engineer (model unset). Code commit `9b29cc0`.

**What changed.** `KITTED_FIGHTER_GROWTH` re-measured by `kittedFighterRow` at every level 1 to 20; kept as 12 rows, `[1,65,35,11.5] [4,81,53,11.5] [5,83,59,15.5] [8,89,77,15.5] [9,96,83,18.5] [10,98,89,18.5] [12,102,101,18.5] [13,104,107,21.5] [15,105,119,21.5] [16,105,125,21.5] [17,115,131,28.5] [20,115,149,28.5]`. Rows 5, 10, 15, 20 are unchanged (`expectedKit` has not changed since stage 11).

**Deviation (allowed by §4.1): extra rows at both ends of each tier.** The damage column steps at each tier change (11.5, 15.5, 18.5, 21.5, 28.5) and the hit column jumps at 9 and 17. Interpolating across a tier change misjudged some native levels badly. With rows only at 1/5/10/15/20, level 4 (the Giant Spider) would read 14.5 damage against the true 11.5, and level 17 (the Blight Lich) 24.3 damage and 109 to hit against 28.5 and 115. A new test (`scripts/simulate.test.ts`) checks that interpolation stays within 1.5 to hit, 1 hit point and 0.1 damage of `kittedFighterRow` at every level 1 to 20.

**Every kind on `'expected'`.** `encounters.test.ts` holds all 22 kinds to `foeYardstick(native, 'expected')` and has one `EXCEPTIONS` table. `STAGE_11_KINDS` and `STAGE_11_EXCEPTIONS` are removed; no other test used them.

| Kind (native) | ac | toHit | maxHp | meanDamage |
| --- | --- | --- | --- | --- |
| goblin (1) | 15 [10-30] in | 70 [80-100] out | 12 [34.5-69] out | 4.5 [3.5-5.8] in |
| kobold (1) | 20 in | 65 out | 7 out | 3.5 in |
| shaman (1) | 10 in | 50 out | 10 out | 5 in |
| horror (1) | 15 in | 70 out | 63 in | 18 out |
| hobgoblin (1) | 10 in | 70 out | 16 out | 6.5 out |
| troll (1) | 10 in | 65 out | 16 out | 9 out |
| armored_troll (1) | 5 **out (new)** | 65 out | 18 out | 9 out |
| giant_spider (4) | 25 [26-46] **out (new)** | 80 in | 20 [34.5-69] out | 11 [5.3-8.8] out |
| salamander (5) | 30 [28-48] in | 85 in | 26 [46.5-93] out | 6.5 [5.9-9.8] in |
| wolf (6) | 40 [30-50] in | 85 in | 55 [46.5-93] in | 10 [6.5-10.8] in |
| worg_rider (7) | 44 [32-52] in | 85 in | 80 [46.5-93] in | 11 [7.1-11.8] in |
| ogre (7) | 34 in | 85 in | 90 in | 11 in |
| wyvern (9) | 50 [41-61] in | 100 in | 56 [55.5-111] in | 11.5 [8.3-13.8] in |
| barrow_wight (11) | 54 [45-65] in | 95 in | 66 [55.5-111] in | 12 [9.5-15.8] in |
| basilisk (11) | 46 in | 95 in | 110 in | 14 in |
| hill_giant (12) | 48 [47-67] in | 95 in | 100 [55.5-111] in | 13.5 [10.1-16.8] in |
| stone_golem (14) | 50 [49.5-69.5] in | 95 in | 120 [64.5-129] in | 14.5 [11.3-18.8] in |
| blight_cultist (14) | 52 in | 100 in | 76 in | 17 in |
| young_dragon (15) | 58 [50-70] in | 100 in | 125 [64.5-129] in | 18 [11.9-19.8] in |
| blight_lich (17) | 62 [60-80] in | 100 in | 110 [85.5-171] in | 17 [13.1-21.8] in |
| elder_wyrm (18) | 76 [60-80] in | 115 out | 185 [85.5-171] out | 22 [13.7-22.8] in |
| source_horror (20) | 80 [60-80] in | 125 out | 171 [85.5-171] in | 19 [14.9-24.8] in |

The early kinds' (threats 1 to 5) exceptions are all marked "tuned to the user's early bands" (Q4). Two are new against the bare table: armored_troll `ac` (its armour is resistance 5, not armour class) and giant_spider `ac` (25 against a range starting at 26). The others are the bare table's and keep their specific causes. The stage 11 exceptions are unchanged (elder_wyrm toHit and maxHp, source_horror toHit). **No far kind moved outside the yardstick, and none came inside**, so step 03 and step 07 get no new candidates from this step. No stat block changed: the `combat.ts` diff is the table and doc comments only.

**C3.** `CampaignRecord.sourceLowestLevel?` is set in `fightAt` before the battle, at most once, for the vanguard at `source_guardians` with threat above `NEAR_SOURCE.threat` (5). `sourceLevelLine(records, readyLevel)` builds the line, which prints after `Levels at the end`. Three tests cover it: the field is set at the pre-fight level and only once, it is absent at threat 5 and for a guard, and the line's text (null when no record has the field). Docs updated: `running.md`, `docs/reference/simulator.md`, `docs/reference/battle.md`, `src/combat/CLAUDE.md`, `yomi-add-content/foe.md`, `docs/reference/game.md`.

**Verification.** Every command ran at the code now committed as `9b29cc0`.
- `npm test`, runlog #274: 3061 passed. The refactor guard and the policy snapshot pass, both unedited.
- `npm run build`, runlog #275: passed.
- 50-campaign check: `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`, **identical**; 26 of 50, 325 days, 18.9 battles; no Source line (`--near-source`).
- `yomi-measure`, run on `9b29cc0`:
  - `long` (100, seed 1, `--log none`): byte-identical to `s12-01-long.txt`; no Source line printed, because no campaign reached the far Source (147 s).
  - An extra `long-one` was run so the line would show printing. It is identical to step 01 apart from the new line, `At the Source at 20: 9 of 100 campaigns fought it, 9 with the lowest level at 18 or more (lowest 18.0 on average)` (116 s).

**Review round 1** (opus reviewer, verdict clean; npm test #274, build #277; #276's five load timeouts re-ran green in #278/#279). Three non-blocking fixes, all accepted:
1. The goblin maxHp reason now says "a bare hero at level 1 has 32 hit points (35 in the expected kit)", consistent with the hobgoblin reason.
2. The index's task table lists both commits (`9b29cc0`, `11b4ea4`).
3. The rune-fill test in `scripts/simulate.test.ts` ("fills the low count of runes at the low rank") gets a 30 s timeout, test-only; it timed out at 5 s under load in #276.

Rerun: `npx vitest run src/game/encounters.test.ts scripts/simulate.test.ts`, runlog #280, 493 passed. Disputed: none.
