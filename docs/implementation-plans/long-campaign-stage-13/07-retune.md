# Step 07: The retune and the guards

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) (§6 "Balance and measurement", S13-R9, S13-A8, S13-A9; §8 Q7, Q8, A7) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`bands.md`, `levers.md`, `guards.md`, `running.md`) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) holds the early bands against four change sets stacked, choosing offsets in the design's order. It judges when a trial helped and when to stop for the user. It also makes the stage's **only** re-record of the refactor guard and the 50-campaign reference, which could hide a wrong change. The reviewer (opus) checks four things:
- every figure is read from the line `running.md` names;
- the offset order and the three-trial rule were kept;
- each trial is recorded with its effect;
- the re-record is justified, complete and leaves the `it` restored.

## 1. Objective

Bring the early figures inside their bands, or to the point where only the user can decide, using design §6's offsets in their order, each as one measured change. The early figures are `one`, `company`, `rl10`, the days and heroes dead, all `--near-source`. With them:
- confirm or drop trial C (the buy errand) against the days after the healing change;
- re-record the refactor guard and the 50-campaign reference once, and restore the guard's skipped `it`.

## 2. Requirements and context

- **S13-R9 / S13-A9.** `one`, `company`, `rl10`, the days and the heroes dead are inside their bands, or at stage 12's accepted figure for `rl10` (360). The cells are unchanged (§6), except where decision 9 below allows.
- **S13-A8.** The refactor guard is re-recorded once, in this step, with the reason.
- **Design Q8 (approved):** hold the bands with foe-side offsets. If the only offset left for `one` or `company` is the Horror above 69 hit points, stop and ask.
- **A7:** `rl10` 360 is the floor this stage must not fall below.

### The bands (`bands.md`, the user's; never change them)

| Measure | Band | Stage 12 "Now" | Stage 13 target |
| --- | --- | --- | --- |
| `one` | 215–250 | 220 | in band |
| `company` | 220–260 | 220 (floor) | in band; a rise is welcome |
| `rl10` | 370–420 | 360 (accepted) | at least 360; in band if the gear lifts it |
| Days a campaign (`one`) | 243–297 | 295 | in band |
| Heroes dead (`one`) | at most 2.0 | 1.2 | in band |
| SG7 | 0 within 40 | 0 | unchanged |
| SG10 | above 2 | 0 (accepted) | unchanged |

### The offsets, in the design's order (§6)

Each is one change, measured by one brief and recorded with its effect.

| Pushed | Offset, in order |
| --- | --- |
| `one` or `company` above 250 or 260 | 1. The Blight Horror's hit points (`BLIGHT_HORROR_STATS.maxHp`, `src/game/encounters.ts`, now 66): about 7 wins of 500 a point in `one` and `company`, none in `rl10`. **Not above 69** (the yardstick); needing more is a stop. 2. `MATERIAL_PRICE` up to 4 or 5 (`buildings.ts`, C2). 3. `TIER_TWO_LEVEL` back to 4 (`tradingPost.ts`, C3). 4. `REST_SHARE` up to 12 or 15 (`infirmary.ts`, C5). |
| `rl10` above 420 (unlikely) | 1. Ring 7 and 9 counts (`ENCOUNTER_COUNTS`). 2. `MATERIAL_PRICE`. |
| `company` below its 220 floor | 1. Trial B's order (C3), unless step 04 already kept it. 2. The hall's purchases left out of trial A (`visitGuildHall` and `hallErrand` back to stock alone). |
| Days above 297 | 1. Drop trial C (`buyErrand`), if step 04 kept it. 2. `REST_SHARE` down to 8. 3. `SPAWN_DIVISOR`, only with the orchestrator's go-ahead (a stop). |
| Days below 243 | `REST_SHARE` up. |
| A move from post 4's contact errand | Keep `contactErrand` gated as now. If the walks alone push a band out, it goes to the user, who decided in stage 7 that contacts begin at post 4 (a stop). |

`FOE_HP_PER_LEVEL` (1.15) is `levers.md`'s finer last lever, but it moves every cell. That is against S13-A9, so it is a stop-and-ask lever (decision 9).

### Decisions from the index (unchanged)

6. **Trial C's reading (design Q7).** A buy errand that "lifts `Kit at 10` by at least 0.2" is read on `long` (100, seed 1). The mean of the three roles' main-hand tiers on the `Kit at 10` line must rise by at least 0.2 against the same run without C, and no role may fall. Its "days in band after the healing change" is checked in step 07, where dropping C is the first offset for days above 297. *(For the user, U1.)*
8. **The tuning rules from stages 11 and 12.** Each offset is one change, measured and recorded with its effect. There are at most **three trials a pushed band**, then the step stops and reports to the orchestrator with the figures. **Only the user changes a band or accepts an out-of-band figure.** *(For the user, U3.)*
9. **Levers the design lists that move cells.** The Blight Horror's hit points move `sg7` and `sg10`: both are 0, and more hit points cannot raise them. So step 07 re-measures those two cells whenever it moves the Horror. Ring 7's and 9's counts move the sweep's threat 7 and 9 cells, which step 07 re-measures if it uses them. `FOE_HP_PER_LEVEL` moves every cell, against S13-A9's "cells unchanged", so it is a stop-and-ask lever. *(For the user, U2.)*

## 3. Dependencies and prerequisites

- **Step 06 done.** Steps 04 to 06 have landed, all in the code at step 06's head:
  - trial A and `TIER_TWO_LEVEL` 3 (C3), with trial B and trial C as step 04 kept them;
  - matched drops and the exchange policy (C4);
  - rest scaled to maximum hit points (C5).
- **The starting figures** are step 06's "four" brief in `log.md`. Step 04's and 05's figures are there too, for attributing a move. Do not re-run step 06's brief: it is this step's trial 0.
- **The guard state on entry** (C7): the refactor guard's `it` is under `it.skip`, with the comment `Skipped in stage 13 steps 04 to 06 while the change sets move play; re-recorded and restored in step 07.` The 50-campaign hash has moved; each kept change's hash is in `log.md`, and none is a reference.
- **Contracts consumed (unchanged from the index):**
  - **C2** (`buildings.ts`): `MATERIAL_PRICE = 3`, `POST_MATERIALS`.
  - **C3** (`scripts/simulate.ts`):
    - `purchasable(world, cost): number | null`;
    - `buyAndRaise(game, party, cost, raise, trade): string | null`;
    - trial A (every building step of the home visit through `buyAndRaise`; `hallErrand` reads `purchasable`);
    - trial B ((5) raises the post with buying only up to `TIER_TWO_LEVEL`, the rest in a step 7b after (7));
    - trial C (`buyErrand(game, party): boolean` in `decide`'s `errand()` after `hallErrand`, under `world.threatened.length === 0`);
    - `TIER_TWO_LEVEL` 3.
  - **C5** (`infirmary.ts`): `REST_SHARE = 10`, `DRESSING_SHARE = 5`, `naturalHealing(member)`.
  - **C6:** the stage's readings, reported with each trial's `long`.
  - **C7, C8, C9:** below.
- **Environment.** Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-13`. `node_modules` was installed by step 01.

## 4. Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`bands.md`, `levers.md`, `guards.md`, `running.md`). Load `.claude/skills/yomi-add-content/encounter.md` only if ring 7 or 9 counts change.

### 4.1 Read the starting point

From step 06's brief in `log.md`, list each measure against its band:
- every in-band measure;
- every pushed one, and by how much;
- whether a contact errand is involved (the `Trade:` line's contacts and routes in `one` and `company`, set against step 01's).

If nothing is pushed and `rl10` is at least 360, go straight to 4.3 with no trial. Still confirm trial C (4.2).

### 4.2 Trial C against the days

If step 04 kept trial C, the days must be in band (243–297, from `one`) with the healing change in. If they are above 297, dropping C is the first days offset (one trial). If step 04 did not keep C, record "C not kept in step 04" and go on.

### 4.3 Offsets

- For each pushed band, apply the offsets of §2's table **in their order**, one change a trial (C8).
- Measure each trial with the **offset trial** brief (C9), through the `yomi-measure` agent, one brief at a time:
  - `one`, `company`, `rl10`;
  - `long` (100) only when the lever reaches the long run: `MATERIAL_PRICE`, `TIER_TWO_LEVEL`, `REST_SHARE`, trial B or C, or the hall's buying. The Horror does not;
  - `sg7` and `sg10` when the Horror moves;
  - the threat 7 and 9 sweep cells (`wp7 wr7 oc7 bc7k sn7k sp7k wp9 wr9 oc9 wy9 sn9k sp9k bco9k`) when ring 7 or 9 counts move.
- For the Horror, step in whole hit points. Each point is about 7 wins of 500 in `one` and `company` (`levers.md`). Aim at the band's middle with the fewest trials, never above 69.
- Keep a trial that moves the pushed figure toward its band without pushing another out. Commit it with its figures in the message: "Stage 13 step 07: <offset>, <figures>". A trial not kept is reverted (`git checkout -- <paths>`) and recorded in `log.md`.
- Offsets stack: a second offset is measured on top of the kept first.
- Several bands pushed at once: start where the design's table starts (`one`/`company`), then `company`'s floor, then the days, then `rl10`. Re-read every figure after each trial, since one offset can move another band.
- **The policy snapshot** (`src/engine/policies.test.ts`) may move with a foe-block change (the Horror). Re-record it only then, with the reason in the test's title as earlier re-recordings do (C7). Any other failure of it is a stop.

### 4.4 Stop and bring the figures back

Stop with the tree clean (only kept trials committed), and report to the orchestrator with every trial's figures, when:
- **three trials on one band** have not brought it in (decision 8);
- the Horror would need **more than 69** hit points;
- **`SPAWN_DIVISOR`** is the next offset (the orchestrator's go-ahead first);
- **`FOE_HP_PER_LEVEL`** is needed (the user, decision 9);
- the **contact errand's walks alone** push a band out (the user);
- **`rl10` is below 360** (A7) or **heroes dead are above 2.0**, which have no offset in the design;
- a figure can only be held by **changing a band** (only the user changes a band or accepts an out-of-band figure);
- any of the index's general stop rules fires:
  - a run fails or takes over twice its C9 time;
  - an early run shows `out of days` campaigns;
  - a change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised.

When stopped, report the options, each with its expected effect from the trials so far, and a recommendation. Re-record nothing (4.5) until the orchestrator replies with the user's decision. Then finish this step from where it stopped.

### 4.5 Re-record the guards: once, here only

Do this when the bands hold or the user has decided, and the last kept trial is committed:

1. **The refactor guard** (`scripts/simulate.test.ts`, `describe('the refactor guard')`):
   - Restore the `it` from `it.skip` and remove the step 04 comment.
   - Re-record `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` from the five campaigns (args `--campaign --battles 5 --seed 1 --parties 1 --ready-level 7 --near-source`).
   - Add a paragraph to the doc comment above `GUARD_RECORDS`: "Re-recorded in stage 13 step 07". Give the reason (the post sells home materials and the simulator buys them; tier 2 from post 3; matched rune drops and the exchange; rest a tenth of maximum hit points; and this step's offsets, named). Give the old and new days, battles and outcomes of the five campaigns, and the old and new 50-campaign figures, as earlier paragraphs do.
   - It must pass in `npm test`.
2. **The 50-campaign reference:** run the check (index, "The refactor guard and the 50-campaign check") and `shasum -a 256 logs/guard-50.jsonl`. Write the new hash, the wins of 50 and the days:
   - in the index's C7 table, row 07 and the note that steps 08 to 10 must match it;
   - in `log.md`'s "Guard references" table.
   This is the reference steps 08, 09 and 10 must leave **identical**.
3. Commit as "Stage 13 step 07: re-record the refactor guard and the 50-campaign reference". Stage by path: `scripts/simulate.test.ts`, the plan's `index.md` and `log.md`, and the policy test if it moved.

No other step re-records either guard. If a later fix in this step changes play after the re-record, re-record again here before the step is done, and say so.

### 4.6 Docs this step makes wrong

- `.claude/skills/yomi-balance/levers.md`: a line for each offset used, with its effect, as stage 12's entries read. This includes the Horror's new figure if moved, and `MATERIAL_PRICE` / `REST_SHARE` / `TIER_TWO_LEVEL` as levers with what they moved. Stay within 8,000 bytes.
- `scripts/CLAUDE.md`'s policy line, only if trial C was dropped or trial B taken here.
- `bands.md`'s "Now" column is step 08's. Do not edit it here (it is at 7,996 of 8,000 bytes).

### Exclusions

- No band is changed, here or anywhere.
- No new mechanic, and no hero-side lever.
- No change to rumours, the post's screen or the exchange rules.
- No `SPAWN_DIVISOR` or `FOE_HP_PER_LEVEL` change without the go-ahead the stop rules name.

## 5. Verification

- Before each commit: `PATH=/opt/homebrew/opt/node@26/bin:$PATH /Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s13-07 engineer" -- npm test`. Run `npm run build` too if `src/` changed.
- Each trial: one `yomi-measure` brief, the **offset trial** brief of C9 (`one`, `company`, `rl10`, plus `long` / `sg7` `sg10` / the threat 7 and 9 cells as 4.3 says). Use the label `s13-07-tN`, seed 1 and 500 (`long` 100).
  - **Expected wall time:** 11 to 17 min a trial (stage 12 unloaded: `one` 156 s, `company` 159 s, `rl10` 350 s, `long` 69 s, cells 3 to 28 s).
  - The step's whole: 0 to about 3 trials a pushed band, so up to about an hour for one band. The orchestrator hears after three trials on any band.
  - Never two simulations at once.
- The 50-campaign check after the re-record: about 16 s. Its hash goes in the index and the log.
- Figures come from the lines `running.md` names:
  - `Beat the Source:` (the first number);
  - `A campaign:` (days);
  - `Guild hall:` (heroes dead);
  - cells' `playerWins`;
  - the `Kit at 10` and C1 lines for `long`.

## 6. Completion criteria

- [ ] Trial C confirmed with the days in band, or dropped as the first days offset (or "not kept in step 04"), recorded in `log.md`.
- [ ] `one` 215–250, `company` 220–260, days 243–297 and heroes dead at most 2.0. `rl10` is at least 360 (in band if lifted); `sg7` and `sg10` as `bands.md` states, re-measured if the Horror moved. Alternatively, the user has decided otherwise and the decision is recorded with its commit.
- [ ] Every trial is in `log.md`, with the change, the figures against step 06's, kept or reverted, and C6's readings for each `long`.
- [ ] The refactor guard's `it` is restored, `GUARD_RECORDS` and `GUARD_EVENTS_SHA256` re-recorded with the reason and old and new figures, and `npm test` green.
- [ ] The new 50-campaign reference is in the index's C7 and in `log.md`.
- [ ] The policy snapshot is green; if re-recorded, the reason is in its title.
- [ ] `levers.md` is updated for the offsets used.
- [ ] The index's task table shows step 07's status and commits.

## 7. Execution record

- Trial C: not kept in step 04. Trial 1 (`s13-07-t1`, the hall's purchases left out of trial A): `one` 235, `company` 237, days 287, dead 1.2 in band; `rl10` 339 (−18, below 360); reverted. Stopped under 4.4 (`rl10` below 360 with no design offset); figures and options in `log.md`. Nothing re-recorded.
- Trial 2 (`s13-07-t2`, `REST_SHARE` 12, the user's decision): `one` 209, `company` 208, `rl10` 355, days 260; every early score fell; reverted. 15 not run (coordinator). Analysis in `log.md`: rest moves the scores only through campaign days. Stopped; nothing re-recorded.
- Trial 3 (`s13-07-t3`, the Horror 66 → 64, the user's decision): `one` 224, `company` 227, days 263, dead 1.1, `rl10` 357 (accepted), `sg7` 0, `sg10` 0; kept `6591e76`. Re-record: guard events `f8660f95…6c9ca6`, 50-campaign `55585c22…598e7e` (20 of 50, 257 days); the `it` restored; policy snapshot unchanged.
