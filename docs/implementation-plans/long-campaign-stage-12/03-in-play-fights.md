# Step 03: The three in-play fights

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "no ring is won 100%", levers 1 and 2) · [Stage 11's plan](../long-campaign-stage-11/index.md) (C3 to C5) and [`log.md`](../long-campaign-stage-11/log.md) (steps 11, 12, the verification's retune) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) tunes three encounters that stage 11 could not bring inside the reading in three trials each, where every lever is coupled to a neighbouring cell (the young dragon is the elder wyrm's minion; the cultist and the wight sit in other encounters), and decides when a trial has failed and what to bring to the orchestrator. The reviewer (opus) checks that every C1 cell was re-measured after the kept change, that nothing near home moved, and that the snapshot's re-recording touched only the slices this step meant.

## 1. Objective

Bring the user's T4 fights inside 300–475 of 500 (`--player-kit expected`, a party of the threat's level), without pushing any other C1 cell out:

| Cell | Encounter, threat | Now | Reading |
| --- | --- | --- | --- |
| `yd15` | `young_dragon` 15 | 491 | 300–475 |
| `ew18` | `elder_wyrm` 18 | 482 | 300–475 |
| `cu18` | `blight_cult` 18 | 500 | 300–475, and not 500 |

And, by Q9's default, every `k` cell of C1 at 500 (stage 11: `fh18k` 500) below 500 by up to three trials on its counts. At the end, no C1 cell is at 500 (C6's "no ring won 100%").

## 2. Requirements and context

- **The user's target T4** (feature record, 2026-11-28): "three fights too easy to win, above the top of 300–475: the Young Dragon lair at threat 15 (491), the Elder Wyrm lair at 18 (482), the Blight Cult at 18 (500)". All three were recorded for stage 12 by the user's decisions in stage 11 (yd15 "record for stage 12, no more tries"; ew18 "accept, record for stage 12"; cu18 500 after three trials).
- **Design §2:** secondary target "no ring is won 100% by a party of its own level with expected kit"; levers in order: (1) foe counts per band, (2) a ring's foe blocks. Each change is recorded with its effect.
- **Out:** new mechanics, new abilities or engine fields, new kinds. Only counts, slot order, the slots already defined, and the numbers of existing blocks.

### What stage 11 found (its `log.md` and decision log)

- **Young Dragon lair** (`young_dragon`, band 15–18, counts `[2, 2, 3, 3]` at 15 to 18): at 15 the dragon and one wyvern win 491; a second wyvern (three foes) gave 64. No block between the two was found; a change to the dragon's block moves `yd18` (396) and both `ew` cells (the dragon is the wyrm's minion). User: no more tries in stage 11.
- **Elder Wyrm lair** (`elder_wyrm`, band 18–20, counts `[2, 2, 2]`): 482 after three trials; "a stronger block pulls 20 down" (`ew20` 408). A weaker third foe at 18–19 was the alternative not taken. The **Brood Drake slot is defined but never fielded** at these counts (comment at `encounters.ts:600`: a third young dragon was a rout) — a held lever.
- **Blight Cult** (`blight_cult`, band 14–18, counts `[5, 4, 4, 5, 5]` at 14 to 18): `cu18` was 471 at step 11, then **500** after the verification's back-rank placement (the user kept the placement for readability, a test guards it; `cu15` stayed inside, 429). The rule then: tune the top end if `cu15` stays inside.
- `fh18k` 500, `bco9k` 499, `bco12k` 254 were read in stage 11 as yardstick cells (bandits scale by construction through `banditGear`); Q9 holds them only to "not 500" now.

### Existing facts (at `8a5f451`, `src/game/encounters.ts` and `src/combat/combat.ts`)

- `young_dragon` def `encounters.ts:593`; slots (`:486`): `dragon` young_dragon (8,4), `wyvern` Lair Wyvern (8,2), `mate` Wyvern Mate (8,6). Placed at `saltwind_drake` (ring 15) and `blightmarch_drake` (ring 18).
- `elder_wyrm` def `:605`; slots (`:502`): `wyrm` elder_wyrm (8,4), `wyrmling` young_dragon (8,2), `brood` young_dragon (8,6, unfielded). Placed at `last_wyrm` (ring 18).
- `blight_cult` def `:588`; slots (`:478`): `cultist` blight_cultist (10,4), `wight` barrow_wight (8,3), `acolyte` blight_cultist (10,2), `grave` barrow_wight (8,5), `elder` blight_cultist (10,6). Placed at `wolfhead_cult` (ring 15); in `SPAWN_KINDS` (`fromThreat` 7, band admits 14–18 only).
- Blocks: `YOUNG_DRAGON_STATS` (`combat.ts:749`, native 15, maxHp 125, ac 58, toHit 100), `ELDER_WYRM_STATS` (`:803`, native 18, maxHp 185, ac 76, toHit 115, armorPierce 21), `BLIGHT_CULTIST_STATS` (`:724`, native 14, maxHp 76, ac 52, toHit 100), `WYVERN_STATS` (`:603`, native 9), `BARROW_WIGHT_STATS` (`:627`, native 11). `FOE_HP_PER_LEVEL` 1.15 and the per-level steps scale them (`foeAtLevel`).
- `freebooter_host` (band 14–20, counts 4, 4, 4 and 5 from 17); its foes are bandits dressed by `banditGear` by ring.

### Coupling: what each lever also moves

| Lever | Also moves (re-measure) |
| --- | --- |
| `YOUNG_DRAGON_STATS` | `yd15`, `yd18`, `ew18`, `ew20` |
| `ELDER_WYRM_STATS` | `ew18`, `ew20` |
| `young_dragon` counts at 15 | `yd15` only (and its slot order) |
| `elder_wyrm` counts or the brood slot at 18 | `ew18` (and `ew19` if the count array changes there) |
| `BLIGHT_CULTIST_STATS` | `cu15`, `cu18`, `cu14`, `lc18`, `lc17`, `lc20`, `sgk20` (two cultists guard the Source at 20) |
| `BARROW_WIGHT_STATS` | `bw12`, `bw11`, `bw14`, `go15`, `go14`, `go17`, `cu*`, `lc*` |
| `blight_cult` counts at 18 (or 17) | `cu18` (`cu17` is not in play) |
| `WYVERN_STATS` | `wy9`, `wy12`, `yd*` — avoid |
| `freebooter_host` counts at 18 | `fh18k` (and `fh17` if the array at 17 changes) |

Prefer, in order: counts and slots of the encounter itself (lever 1, no coupling), then a **new or adjusted slot** using an existing kind already in the encounter, then a block (lever 2) only with its whole coupling row re-measured. Never change `blight_cultist` without re-measuring `sgk20`.

### Decisions from the index (unchanged)

1. **Rules in force from stage 11** (its decision log): at most **three tuning trials** a target, then to the user; the in-play threats **7, 9, 12, 15, 18** are judged against **300–475 of 500** (`--player-kit expected`, a party of the threat's level) first, band ends second; a band-end miss is recorded, an in-play miss after three trials goes to the user; **only the user changes a band or accepts an out-of-band figure**.
3. **The yardstick from expected kit** (S12-R1, step 02): every kind held to `foeYardstick(native, 'expected')`; far kinds outside it are retuned in step 03 or 07 only where an in-play cell asks, else named exceptions.
15. **Versions:** no event changes shape (`LOG_SCHEMA_VERSION` stays 27); `SAVE_VERSION` (36) is raised only if a step changes fixed locations or a saved shape — this step changes neither (counts, slots and blocks are not saved).
16. **The policy snapshot** (`src/engine/policies.test.ts`) moves with any foe block, slot, count or band change; steps 03, 06 and 07 re-record it, saying which slices moved in the test's title.

### Contracts consumed (copied unchanged from the index)

**C1. The in-play sweep (step 01 names it; every tuning step reads it)**

Every encounter at each map threat its band admits, `--encounter E --threat T --party-level T --player-kit expected`, 500 battles from seed 1, read against 300–475 (decision 1); none may be 500.

| Threat | Cells (measure names, lower case) |
| --- | --- |
| 7 | `wp7`, `wr7`, `oc7`, `bc7k`, `sn7k`, `sp7k` |
| 9 | `wp9`, `wr9`, `oc9`, `wy9`, `sn9k`, `sp9k`, `bco9k` |
| 12 | `wy12`, `bw12`, `bl12`, `hg12`, `bco12k` |
| 15 | `hg15`, `go15`, `cu15`, `yd15`, `fh15k` |
| 18 | `cu18`, `yd18`, `lc18`, `ew18`, `fh18k` |
| 20 | `sgk20` (the Source at 20) |

Codes with a `k` are the bandit and early-kind encounters (`bandit_camp`, `spider_nest`, `salamander_pool`, `bandit_company`, `freebooter_host`) in the expected kit. *(For the user, Q9)*: the `k` cells are held only to "not 500" (C6's "no ring won 100%"; stage 11 read the bandit ones as yardstick cells: `bco9k` 499, `bco12k` 254, `fh18k` 500) and reported against 300–475; step 03 gives `fh18k` (and any other `k` cell at 500) up to three trials on its counts. Step 01 adds to `bands.md` the cell codes and measure names not there yet (`wp7`, `oc9`, `bw12`, `bl12`, `go15`, `cu15`, `lc18`, `bc7k`, `sn7k`, `sn9k`, `sp7k`, `sp9k`; report only, reading 300 to 475). Band-end cells (stage 11's C9 list) are measured in steps 01 and 08 and read second.

**C7. Guard regime**

Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's; a move goes to the orchestrator.

**C8. A trial**

One change set, its measures run by one `yomi-measure` brief, its figures in `log.md` (change, figures, kept or reverted). Three trials a target, then the step reports to the orchestrator with options (decision 1).

### Shared constraints (from the index)

- Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. `npm test` is the gate before every commit; `npm run build` before committing a `src/` change. Verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s12-03 engineer" -- <command>`.
- Measurements through the `yomi-measure` agent by measure name, one brief a trial; **never two simulations at once**. Cells take 3–30 s each.
- The 50-campaign check before committing (command in the index, "Scope and shared constraints"); expected **identical** (all three encounters and the freebooters live above threat 5; `--near-source` drops those nests and their spawns never draw there).
- Determinism: no new or reordered RNG draw beyond what a count or slot change means for these encounters' own battles.
- Commits on `long-campaign-stage-12`, files staged by path, "Stage 12 step 03: <title>", no attribution lines; a kept trial committed with its figures in the message, a dropped one reverted and recorded in `log.md`.

## 3. Dependencies and prerequisites

- **Step 01** done: C1's measure names in `bands.md`, the baseline C1 sweep and band-end cells in `log.md` ("Step 01"). This step's comparison figures are those.
- **Step 02** done: every kind held to the expected-kit yardstick with its exceptions table (C2). A block change here must keep `src/game/encounters.test.ts`'s yardstick test green, or add or adjust the kind's named exception with a reason.
- No open question blocks this step except Q9 (default written in).

## 4. Scope and implementation guidance

### 4.1 Paths

`src/game/encounters.ts` (counts, slots, slot order), `src/combat/combat.ts` (blocks, only as a second lever), `src/engine/policies.test.ts` (snapshot), `src/game/encounters.test.ts` (counts, the yardstick exceptions, any test that pins these counts — grep for the encounter ids), `.claude/skills/yomi-balance/bands.md` ("Now"), `.claude/skills/yomi-balance/levers.md` (a line if a lever's rule changes, e.g. a falling count), `docs/reference/game.md` "Scaling" (the counts sentence), this task file and `log.md`.

Skill files: `.claude/skills/yomi-balance/` (`levers.md`, `guards.md`, `running.md`, `bands.md`); `.claude/skills/yomi-add-content/encounter.md` (counts, slots) and `foe.md` (a block change).

### 4.2 Order of work

1. **Trial plan.** For each target write the candidate trials in `log.md` before measuring, lever 1 first. Starting points (the engineer's to choose):
   - `yd15`: a third foe at 15 from a lesser slot than a full wyvern is not available without a new kind; options within scope: slot order (the dragon with the Mate rather than the Lair Wyvern if placement matters), count 3 at 15 with a weaker existing third slot if one exists, or a small `YOUNG_DRAGON_STATS` change measured across its whole row (`yd15`, `yd18`, `ew18`, `ew20`).
   - `ew18`: field the Brood Drake at 18 only (counts `[3, 2, 2]`), or a smaller block step with `ew20` watched; the young dragon change for `yd15` may already move it.
   - `cu18`: a fifth or sixth body at 18 from the existing slots (counts at 18 only), or slot order; keep the back-rank placement and its test; `cu15` must stay inside.
   - `fh18k`: `freebooter_host`'s count at 18 (and only 18 if the array allows), per Q9.
2. **Measure** each trial with one `yomi-measure` brief: the target cell and every cell in its coupling row (§2 table). Record in `log.md`.
3. **Keep or revert** per C8. Three trials a target; then stop that target and report (options and figures). Do not trade an in-play cell for another: a kept trial leaves every cell of its coupling row inside 300–475 (or where it was, if it was already a recorded band-end miss).
4. **Final sweep:** after all kept changes, one `yomi-measure` brief for the **whole C1 sweep** and the band-end cells of the touched encounters (`yd18`, `ew20`, `cu14`, `lc17`, `lc20`, `fh15k`). Every in-play cell inside 300–475 or reported; none at 500.
5. **Snapshot:** re-record `src/engine/policies.test.ts` once, after the last kept change; the test's title names this step and the slices that moved (only `young_dragon`, `elder_wyrm`, `blight_cult`, `freebooter_host` and, for a block change, the encounters holding that kind). `NEAR` (threats 1–5) must not move.
6. **Docs:** `bands.md` "Now" for every re-measured cell; `docs/reference/game.md` "Scaling" counts if they changed; a `levers.md` line only if a rule a tuner needs changed.

### 4.3 Invariants and exclusions

- `--near-source` play unchanged: the refactor guard unedited and green, the 50-campaign hash identical (C7). If either moves, find the cause; do not re-record (step 06 owns it).
- `ENCOUNTER_BANDS` unchanged (only the user changes a band). Native levels unchanged.
- No new kind, ability, engine field, slot kind beyond those already in each encounter's slot list, or placement rule. The back-rank placement stays.
- No change to `WYVERN_STATS` or the bandit gear tables.

## 5. Verification

- `npm test` green (yardstick test, encounter tests, the snapshot re-recorded as §4.2 step 5 says, the refactor guard untouched).
- `npm run build` green.
- 50-campaign hash equal to `1e85d023…ed216`.
- The final C1 sweep in `log.md`: `yd15`, `ew18`, `cu18` inside 300–475 or reported after three trials; `fh18k` and every other cell below 500 or reported; every coupled cell inside or unchanged from step 01.
- The reviewer re-runs at least `yd15`, `ew18`, `cu18` and `fh18k` at head and gets byte-identical figures.

## 6. Completion criteria

- [x] Each target's trials (at most three) in `log.md` with change, figures, kept or reverted.
- [x] `yd15`, `ew18`, `cu18` inside 300–475, or brought to the orchestrator with figures and options (and the answer recorded).
- [x] No C1 cell at 500, or the remaining one brought to the orchestrator.
- [x] Final C1 sweep recorded; `bands.md` "Now" updated.
- [x] Snapshot re-recorded once with the moved slices named; guard green and unedited; 50-campaign hash identical.
- [x] Docs lines fixed (`game.md` "Scaling", `levers.md` if needed).
- [x] Commits listed and the index's status updated to done with the commits.

## 7. Execution record

2026-11-28, engineer (opus). Trials and figures in [`log.md`](log.md) "Step 03".

Kept:

- `YOUNG_DRAGON_STATS.armorPierce` 10 → 14 (trial 1's armour class 64 reverted: `yd15` 486, `yd18` 316). Piercing is not a yardstick field; the yardstick test is unchanged.
- `blight_cult`: a sixth slot, the Cult Zealot (blight_cultist, 10,8), counts `[5, 4, 4, 5, 6]`; `FALLS` gains `18: 1` (trial 1's sixth wight gave 282).
- `freebooter_host`: a sixth slot, the Freebooter Bosun (bandit_brute, 8,6), counts `[4, 4, 4, 5, 6, 6, 6]`.

Result: `yd15` 462, `ew18` 475, `cu18` 357, `fh18k` 477; coupled `yd18` 375, `ew20` 375; every other cell unchanged from step 01.

Measured and reverted (decision needed, for the orchestrator): `oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k` are at 500 and C1 says none may be. Trial 2 brought them to 442, 490, 463, 485 and 397 (the Ogre Camp's wolf from 9; an Old Spider from 7; two salamanders, from 7 and at 9). But `rl10`'s near-source campaigns fight the threat 7 and 9 spawns, so those changes moved it: `scripts/simulate.test.ts`'s `--trading-post` routes test failed, and 20 `rl10` campaigns gave 12 Source wins against 13. By the brief (no early figure moves before step 06) they were reverted. Options were (a) step 06, or (b) leave them at 500 for the user to accept. **The user chose (a)** (`3e59b8c`). The hand-off is written in `log.md` "Step 03" ("The hand-off to step 06") and in `06-early-figures.md` §4.1.

Deviation: new slots of kinds already in each encounter (§2's second preference); threats below 18 of the cult and the freebooters unchanged.

Tests: `src/game/encounters.test.ts` (counts, the cult's slot list and its fall at 18, the freebooters' kinds, the dragon's piercing pin), `src/engine/policies.test.ts` (snapshot, the moved slices named in the title), `src/game/forecast.test.ts` (the `freebooter_host` 18 digest). Docs: `bands.md` "Now", `docs/reference/game.md` (counts, slots, the dragon's piercing).

Checks: the 50-campaign hash is identical (`1e85d023…ed216`). The refactor guard is unedited and green. 20 `rl10` and 30 `company` campaigns are byte-identical to HEAD's. Runlog: baseline `npm test` #281 (7 load timeouts); trial 2's gate #286 (the routes test and two forecast entries failed, the cause above; the rest were load timeouts); kept-state files #288 (827 passed); the final gates follow.

For later steps: step 07's long run sees a harder dragon and more foes at 18 to 20. `hg12` 495 is unchanged and stays for the orchestrator.

### Round 2: the user's decisions and the review's notes

The opus review of `f130a70` was clean (`npm test` #291, build #292). The user's decisions (`3e59b8c`):

1. The five threat 7 and 9 cells go to step 06. The patch is spelled out in `log.md` "The hand-off to step 06"; `06-early-figures.md` §4.1 and the index's step 06 row carry it.
2. `hg12` gets up to three trials, with `hg15` and the early figures held. Trial 1 set the Hill Giant's armour class to 56: `hg12` 483, `hg15` 355, so it was reverted. Trial 2 added a fourth foe at 12 and 13, a Young Giant (hill_giant, 9,4), with counts `[4, 4, 3, 3]`: `hg12` **422**, `hg15` 400 (byte-identical to step 01). Kept. The steading is now the fifth encounter whose numbers fall as the threat rises (`FALLS` `14: -1`, `docs/reference/game.md`). Checks: 20 `rl10` and 30 `company` campaigns are byte-identical to HEAD's, and the 50-campaign hash is identical. Trials used: 2 of 3.

The review's notes:

- (a) The changed cells were re-measured on the committed code `d0d05e1` (label `s12-03-head`, one run at a time): `yd15` 462, `yd18` 375, `ew18` 475, `ew20` 375, `cu18` 357, `fh18k` 477, `hg12` 422, `hg15` 400. Every `.jsonl` is byte-identical to the log it was reported from: `s12-03-final-*` for the first six, `s12-03-hg2-*` for the steading. Every other C1 cell is carried from step 01: its encounter is untouched, and the step-01 code and log stand.
- (b) The trial table in `log.md` is fixed: the "Trial 1 read" paragraph now follows the table.
- (c) Final gates and commits:
  - `f130a70`: the dragon, the cult and the freebooters; gate `npm test` #289 (3061 passed), build #290.
  - `d0d05e1`: the steading and the hand-off; gate `npm test` #294 (3061 passed), build #295, affected files #293.
  - The record commit after them.
  - The 50-campaign hash is `1e85d023…ed216`, identical at both commits.
- (d) The §6 boxes are ticked.

In play after this step, outside 300–475: only the five cells handed to step 06, and the `k` cells held to "not 500" (`bco9k` 499, `fh15k` 477, `fh18k` 477 above; `bc7k` 225, `bco12k` 254 below). No cell is at 500 but the five handed to step 06.

