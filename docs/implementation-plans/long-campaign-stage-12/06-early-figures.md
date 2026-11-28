# Step 06: The early figures and the guard

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "The early-game figure", S12-R4) · [Stages index](../../designs/long-campaign/index.md) ("The early-game guard") · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`bands.md`, `levers.md`, `guards.md`, `running.md`) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) tunes the early campaign into the user's bands against a squeeze (`rl10` sits 1 above its floor), lands the policy changes steps 04 and 05 could not gate, and makes the stage's only re-record of the refactor guard and the 50-campaign reference. Each of these needs judgement, and the last one can hide a wrong change. The reviewer (opus) checks that every figure is read from the line `running.md` names, that the lever order and the three-trial rule were kept, and that the re-record is justified and complete.

## 1. Objective

Bring the early figures (`--ready-level 7 --near-source`) into the user's bands. This is the user's target T1:
- `one` from 287 into 215–250;
- `company` from 288 into 220–260.

Hold `rl10` in 370–420 and the standard cells in band while doing it. First land any ungated policy change that steps 04 and 05 deferred here. Then re-record the refactor guard and the 50-campaign reference, once, so that later steps guard the new early game.

## 2. Requirements and context

- **The user's T1** (feature record, 2026-11-28): "the early figures (288 and 289 of 500), below their bands". They are now 287 and 288.
- **Design §2:** "The early-game figure (`--ready-level 7`) is re-measured and kept as the regression guard for later work" (S12-R4).
- **Stages index, "The early-game guard":** a move of more than about 5 points is explained in the stage's commit and in the rules of scaling.

### The bands and "Now" (`bands.md`, stage 11 step 14, seed 1, 500)

| Measure | Band | Now | Note |
| --- | --- | --- | --- |
| `one` | 215–250 | 287 (331 days, 18.8 battles, 1.2 dead) | 37 over |
| `company` | 220–260 | 288 | 28 over |
| `rl10` | 370–420 | 371 (541 days, 35.0 battles) | 1 above the floor; must stay in |
| Days a campaign (`one`) | 243–297 | 331 | read and reported, not gated |
| Heroes dead a campaign (`one`) | at most 2.0 | 1.2 | must stay in |
| GR3 | at least 470 | 500 | |
| BC3 | 400–470 | 455 | |
| BC4 | 430–490 | 454 | |
| BC5 | 420–490 | 494 | 4 below the top |
| SN5, SP5 | 410–480 | 451, 475 | |
| SG7 (`source_guardians` 5, L7) | 0 within 40 | 0 | |
| SG10 (`source_guardians` 5, L10) | above 2 | 1, accepted | |

### Decisions from the index (unchanged)

2. **T1's direction** *(for the user, Q1)*: the user wrote "below their bands"; `bands.md` shows both figures above. The plan lowers them into band (a harder early campaign), not raises them.
5. **Gating, so the early game is untouched before step 06**: the simulator's forging, routes, contact and towers, tier-2 buying (no gold in the guard's records), the hall past 3 and guards never reach the `--ready-level 7 --near-source --parties 1` campaign; recruiting order, building order, tempering, rune fusing, crafting, `improveErrand` and `nextTarget` do. Steps 04 and 05 gate each change on what the early campaign never reaches (workshop level 4, trading post 4, hall 4, more than one party, or a threat above 5). A change that cannot be gated and is needed is not made there: the step records it and step 06 makes it (C7).
7. **T1 levers** (step 06) *(for the user, Q3)*: first the near-home Source's Blight Horror (`BLIGHT_HORROR_STATS.maxHp`, the lever for the early figure alone; it leaves the long run untouched), then `SPAWN_DIVISOR` (stage 9: 400 gave `one` 244 and 303 days, 300 gave 248 and 298; it also moves the long run, which is why step 06 precedes step 07), then counts at threats 1 to 5. `rl10` is held in 370–420, `SG7` 0 within 40 and the standard cells in band; days are read against 243–297 and reported. If `one`, `company` and `rl10` cannot all be in band in three trials, stop for the user.
8. **The refactor guard and the 50-campaign check** *(for the user, Q3)*: moving T1 moves play in the early campaign, so both move. **Step 06 is the one step that re-records** `GUARD_RECORDS`, `GUARD_EVENTS_SHA256` and the 50-campaign reference, old and new figures in the doc comment above `GUARD_RECORDS`. Steps 02 to 05 keep both identical (reference `1e85d023…ed216`); steps 07 to 10 keep step 06's. C7.
16. **The policy snapshot** (`src/engine/policies.test.ts`) moves with any foe block, slot, count or band change; steps 03, 06 and 07 re-record it, saying which slices moved in the test's title. Map, economy, blight and simulator-policy levers do not move it.

### Contracts (copied unchanged from the index)

**C6, the early guard row:** `one`, `company`, `rl10` (500) must be in band (T1), and are recorded as the guard for later work.

**C7. Guard regime.** Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's, `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (23 of 50, 285 days); a move goes to the orchestrator.

**C8. A trial.** One change set, its measures run by one `yomi-measure` brief, its figures in `log.md` (change, figures, kept or reverted). Three trials a target, then the step reports to the orchestrator with options (decision 1).

### What reaches the early campaign (read from the code at `8a5f451`)

Moves it (`--ready-level 7 --near-source --parties 1`; `nearSourceWorld` in `scripts/simulate.ts` deletes fixed nests above threat 5):
- Encounters fought at threats 1 to 5:
  - their `ENCOUNTER_COUNTS` (`src/game/encounters.ts`; `TODAY` is `[2,3,3,3,4]`), bands, slots and stat blocks;
  - the encounters are `goblin_raid`, `kobold_scouts`, `hobgoblin_warband`, `troll_lair`, `bandit_camp` (3–7), `spider_nest` (4–9), `salamander_pool` (5–9) and `source_guardians` at 1 to 5.
- `FOE_HP_PER_LEVEL` (1.15) and the other `FOE_*_PER_LEVEL` constants (`src/combat/combat.ts`).
- **The near-home Source's Horror**:
  - its block is `BLIGHT_HORROR_STATS` (`combat.ts`), maxHp 63 at native level 1, about 353 at threat 5 by `foeAtLevel`;
  - its slots are `SOURCE_GUARDIANS` (threats 1 to 5) in `encounters.ts`;
  - it is not used by `SOURCE_AT_20`, so it leaves the long run untouched;
  - it also sets SG7 and SG10.
- The blight, in `src/game/blight.ts`:
  - `SPAWN_DIVISOR` (840), `SPAWN_COST` (30), `MAX_MONSTER_LOCATIONS` (60);
  - `BLIGHT_THREAT_CAP` (5), `BLIGHT_PER_THREAT` (2), the growth constants;
  - `SPAWN_KINDS` at threat 7: ring 7's kinds join there (the stage 11 cause of `rl10` 409 → 371).
- `RESOURCE_YIELDS` and `ENCAMPMENT_YIELD` (`territory.ts`).
- The widths of the first five rings and the threat-7 ring (`THREAT_RINGS`, `worldMap.ts`), and the home nests' placement. Ring widths are out for this step: they are step 07's lever.
- The simulator's ungated policy:
  - the recruiting and hall order (`visitGuildHall`);
  - selling (`sellAll`, `materialNeeds`, `NEVER_SOLD`);
  - the building order (post, workshop, infirmary, Lodge, shrine);
  - `temperGear`, `runecraftGear` fusing, `craftGear`;
  - `improveErrand`, `nextTarget`, `hallErrand`, `afterBattle`, and healing and camping.

Does not reach it:
- `SOURCE_AT_20`, `SOURCE_HORROR_STATS`, `SOURCE_READY_LEVEL`, `MAX_CAMPAIGN_DAYS`;
- routes, the market, `ROAD_STRENGTH`, `CONTACT_DETOUR` and towers (the trading post ends at level 1);
- forging (workshop 4);
- the hall past 3, guards and promotion (one party);
- ring 9 and beyond.

### Shared constraints (from the index, unchanged)

- Commands:
  - prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`;
  - `npm test` (`tsc && vitest run`) is the gate before every commit, and `npm run build` before a commit that touches `src/`;
  - run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- Measurements:
  - go through the `yomi-measure` agent by the measure names in `bands.md`;
  - **never two simulations at once**;
  - batch each trial's measures into one brief.
- The 50-campaign check:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- Determinism: add, drop or reorder no RNG draw beyond what the tuning means to.
- Commits:
  - on `long-campaign-stage-12`, not pushed, files staged by path;
  - messages "Stage 12 step 06: <title>", with no attribution lines;
  - a kept trial is committed with its figures in the message; a trial not kept is reverted and recorded in `log.md`.
- Docs:
  - fix the lines this change makes wrong and update `bands.md` "Now";
  - `src/game/CLAUDE.md` is at 7,821 of 8,000 bytes: move detail to `docs/reference/game.md` before adding a line.
- Skills: `.claude/skills/yomi-balance/` (`levers.md`, `guards.md`, `running.md`, `bands.md`), and `.claude/skills/yomi-add-content/foe.md` and `encounter.md` if a block or count changes.

## 3. Dependencies and prerequisites

- **Step 05 is done**, and through it steps 02 and 04:
  - C3's record line is in;
  - C4's policy order is recorded;
  - the guard and the 50-check are still identical to `1e85d023…`.
- **Step 03 is done**: the far blocks are final for the early-figure reading, and the policy snapshot was last re-recorded there.
- **Deferred changes.** Read the execution records of steps 04 and 05 for any "deferred to step 06" entry: an ungated policy or economy change those steps judged needed but could not make without moving the early game (decision 5). If there is none, say so.
- **The baseline.** Step 01's figures for `one`, `company` and `rl10` are in `log.md` ("Step 01"). Step 05's closing figures are in its execution record.

## 4. Scope and implementation guidance

### 4.1 The deferred changes first

1. Land each deferred change as step 04 or 05 described it, preserving C4's order (a reorder goes to the orchestrator).
2. Run `one`, `company` and `rl10` in one `yomi-measure` brief.
3. Record this as the step's starting point in `log.md`. It is not a trial.

If there are no deferred changes, this starting point is step 05's figures, or step 01's if step 05 did not re-measure them.

**Carried from step 05 (the user's decision, feature record `460d98a`):** try both gear levers, the Old Quarry's stone 2 → 6 (`RESOURCE_YIELDS`, `territory.ts`) and buying the higher tier first at the post (`visitFacilities`' buy loop), with C5 read on `long` (100); explain any C5 gap left. Figures and diagnostics: [`log.md`](log.md) "Step 05". Caution: step 05's doubled outer forge yields are gated only by workshop 4 (`rl10` holds outer forge sites in 59 of 500 campaigns, but gold and crystal keep its workshop at 3 or below); more stone or gold may bring `rl10` to workshop 4, and the doubled yields would then move it too.

**Carried from step 03 (the user's decision, `3e59b8c`):** five C1 cells at threats 7 and 9 are at 500 (`oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k`). Their fixes move `rl10`, whose near-source campaigns fight the ring 7 and 9 spawns, so they belong here. Start from step 03's trial-2 fixes, spelled out in [`log.md`](log.md) "Step 03", "The hand-off to step 06": the Ogre Camp's wolf from 9, an Old Spider from 7, and two salamanders (from 7 and at 9). Land them with the deferred changes, before the T1 trials, so the starting point measured in item 2 includes them. Then re-measure those five cells, holding each inside 300–475; the `k` cells need only be below 500. These count as step 03's trials, not this step's.

### 4.2 Tune T1 (C8 trials, at most three before reporting)

Take the levers in decision 7's order:

1. **The near-home Horror's hit points** (`BLIGHT_HORROR_STATS.maxHp`). Raise it in small steps. A campaign is lost mostly at the Source at threat 5, so this lever moves `one` and `company` alone. It also lowers `rl10`, which has 1 point of room, and SG10.
2. **`SPAWN_DIVISOR`.** Stage 9's evidence over 500 `one` campaigns:
   - 400 gave 244 wins and 303 days;
   - 300 gave 248 wins and 298 days.

   This lever also brings the days toward 243–297. It moves the long run, which step 07 then tunes on top of. `levers.md` asks for the orchestrator's go-ahead: the user named T1, and this plan takes it as given. Say so in the commit.
3. **Counts at threats 1 to 5**, in small steps. Threat 5 must never give less experience than threat 4. A fifth foe at threat 5 is a cliff.

Rules for the trials:
- One lever change or a combination per trial.
- Each trial's brief runs `one`, `company`, `rl10`, `sg7` and `sg10`, and then the standard cells (`gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`) when a block or count changed.
- A trial is kept only if `one` and `company` are in band, `rl10` is in 370–420, heroes dead is at most 2.0, SG7 is 0 within 40, and the standard cells are in band.
- Read the days and report them against 243–297. SG10 is reported (1 is accepted).
- **Stop for the orchestrator:**
  - when `one`, `company` and `rl10` cannot all be in band after three trials. Bring the figures of each trial and options (for example, which figure gives), and never tune a band away;
  - when a lever outside decision 7's list would be needed.

A change to a block, a count or a slot moves the policy snapshot (decision 16). Re-record it, with a title saying the `NEAR` slice moved and why, and prove that no other slice moved.

### 4.3 Re-record the guard (the one re-record of the stage, C7)

Only after the kept trial is final, and following `.claude/skills/yomi-balance/guards.md`:

1. Run the 50-campaign check. Record the old reference `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`, its figures (26 of 50, 325 days, 18.9 battles), and the new hash and figures.
2. Re-record the refactor guard in `scripts/simulate.test.ts`, `describe('the refactor guard')`:
   - regenerate `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` from the 5 campaigns (`--campaign --battles 5 --seed 1 --parties 1 --ready-level 7 --near-source`);
   - in the doc comment above `GUARD_RECORDS`, add a paragraph naming stage 12 step 06, the changes, and the old and new figures (Source wins of 5, days, battles; `one` and `company` of 500 before and after) in the same form as earlier entries.
3. Write the new 50-campaign reference in `log.md` ("Step 06", "The 50-campaign reference from here on is …") and in the index's C7, replacing "step 06's" with the hash. Update every task file that copies C7: steps 07, 08, 09 and 10 quote it.
4. Run `npm test` and confirm the guard is green on the new fixture.

### 4.4 Docs

- `bands.md` "Now":
  - `one`, `company`, `rl10`, days, dead;
  - the line "accepted until stage 12" is replaced by the new figures, stage 12 step 06;
  - the "Accepted out of band" paragraph is updated, never a band.
- The scaling line in `src/game/CLAUDE.md` (line 48): the new figures and the cause, within the 8,000-byte cap.
- `levers.md`: the effect of each lever used, for example the Horror's maxHp from 63 to N moving `one` by M.
- `docs/reference/game.md` "Scaling", if a count changed.

### 4.5 Exclusions

- No band is changed.
- Nothing above threat 5 is tuned (the far kinds and the Source at 20 are steps 03 and 07), apart from the side effects of `SPAWN_DIVISOR`.
- No ring widths and no home-nest placement.
- No policy change beyond the deferred ones.

## 5. Verification

- One `yomi-measure` brief per trial (C8), with its figures in `log.md`.
- Final figures (500, seed 1):
  - `one` in 215–250, `company` in 220–260, `rl10` in 370–420;
  - heroes dead at most 2.0, SG7 0 within 40;
  - GR3, BC3, BC4, BC5, SN5 and SP5 in band;
  - days reported.
- The 50-campaign hash recorded, old and new.
- `npm test` green with the re-recorded guard and, if moved, the snapshot. `npm run build` passes if `src/` changed.
- Run `long` (100) once on the final code and record it, as the starting point for step 07. It is report only.

## 6. Completion criteria

- [ ] The deferred changes landed and measured, or recorded as none.
- [ ] `one` and `company` in band and `rl10` held, or the user's answer recorded after three trials.
- [ ] `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` re-recorded with the old and new figures in the doc comment, and the guard green.
- [ ] The new 50-campaign reference in `log.md`, in the index's C7, and in the C7 copies of task files 07 to 10.
- [ ] The policy snapshot re-recorded with a "why" title, if a block or count changed.
- [ ] `long` (100) on the final code in `log.md`.
- [ ] `bands.md`, `src/game/CLAUDE.md` and `levers.md` current.
- [ ] Commits on the branch.
- [ ] The index's step 06 row is "done" with its commits.

## 7. Execution record

2026-11-29, engineer opus, over `3fe54dc`. **Stopped for the orchestrator after three T1 trials: `rl10` cannot be brought into 370–420 with decision 7's levers.** Figures and readings: `log.md` "Step 06".

- Deferred changes: landed together as the starting point (step 03's threat 7 and 9 fixes; step 04's vanguard-side meeting; step 05's Old Quarry 2 → 6 and tier-first buying), with tests red then green for the meeting and the buying rule (`scripts/simulate.test.ts`), and the encounter tests, `docs/reference/game.md` and the manual's Salamander Pool line updated. Starting point: one 287, company 287, rl10 **344**; the five cells 442, 490, 463, 485, 397 (all below 500; `oc9`, `sp7k`, `sp9k` in 300–475, `sn7k`/`sn9k` `k` cells under 500). The encounter fixes alone give rl10 339 (`s12-06-enc`).
- Trials: 1 Horror maxHp 72 (226, 230, 342); 2 divisor 400 (242, 243, 359; days 304); 3 maxHp 66 + divisor 250 (220, 220, 360; days 295).
- C5 at mark 10 on `long` (start): tier 1.0–1.1 against the 2 required; unmet (25 campaigns reached 10).
- Nothing committed but the record; the code of trial 3 is in `git stash` ("s12-06 trial 3 ..."). The refactor guard, the policy snapshot and the forecast fixture are not re-recorded; the 50-campaign check was not run (no final code). `npm test` on the starting-point code (runlog #315): 4 expected failures (the guard, the snapshot, the forecast fixture's `salamander_pool` 7, the routes test, which the stash adjusts).

**Finished on trial 3** (the user's decision, `daf8e1c`: `rl10` 360 and SG10 0 accepted). The stash popped onto `daf8e1c`; the guard, the policy snapshot, the forecast fixture and the other pinned tests re-recorded once on the final code (`log.md` "Kept: trial 3"); new 50-campaign reference `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (23 of 50, 285 days), written into C7 in the index and steps 06 to 09. `long` (100) on the final code: Source 1, 681 days, kit 1.0 at 10 (the gap explained in `simulator.md`). `bands.md` (Now, the two acceptances, `company` on its floor as a risk), `levers.md`, `src/game/CLAUDE.md`, `docs/reference/game.md`, `docs/reference/simulator.md` and the manual's Salamander Pool line updated. `npm test` runlog #317 (3074 passed), `npm run build` #318.

Completion criteria: deferred changes landed and measured; `one` and `company` in band, `rl10` the user's answer recorded; guard re-recorded with old and new figures and green; the 50-campaign reference in `log.md`, C7 and its copies; snapshot re-recorded with a "why" title; `long` (100) in `log.md`; the docs current; committed.

**Review round 1** (opus, clean; `npm test` #319, build #320; the 50-campaign check at HEAD reproduced `ce0eb94e…4133b6`). Two notes, recorded here, no code change:
- The `--trading-post` routes test is loosened from `count([])` 0 to `count(['--trading-post', '4']) > count([])`: with the Old Quarry's stone at 6 the company's own post opens a route in 1 of those 4 campaigns, so "could not open from a level 1 post" no longer holds; the test still pins that the flag opens more.
- The standard cells (GR3 to SP5) were not re-run: no block, count or slot at threats 1 to 5 changed but the Horror's, which fights only at the Source (SG7, SG10 measured).
Close-out: the gear-gap explanation names post level 2's 15 copper (the Copper Pit) beside silver (`simulator.md`, `log.md`).
