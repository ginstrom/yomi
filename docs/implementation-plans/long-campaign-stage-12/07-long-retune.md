# Step 07: The long-campaign retune

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "The headline", "Levers, in order"; §3 S12-R3) · [Campaign reference](../../designs/long-campaign/reference/campaign-to-level-20.md) §6.4, §6.5, §7.2.3 · [Parties reference](../../designs/long-campaign/reference/multiple-parties.md) §7.2.3 · [Economy reference](../../designs/long-campaign/reference/economy-and-trade-routes.md) §6, §7.2 · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`levers.md`, `guards.md`, `running.md`, `bands.md`) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) tunes a whole campaign from 0 of 100 toward about two in three with six kinds of lever, each of which moves the others (experience, pacing, blight, economy), while holding the in-play cells, the early guard and the 50-campaign reference. The judgement is which lever explains the losses at each ring and when to stop and report. The reviewer (opus) checks the lever order, that each trial was measured and recorded with its effect, that no in-play cell left 300–475 unreported, and that the early guard held.

## 1. Objective

Retune the long campaign (ready level 18, the far Source at 20) toward **about 2 in 3 beating the Source**, measured on `long` (100, seed 1, `--log none`) trial by trial, with the design's secondary targets read along the way (C6). Use the design's levers in its order. Record every change with its effect. Step 08 measures the headline at 500 from seeds 1 and 2; this step only gets `long` (100) to about 60 to 73 of 100 with the secondaries on course, or reports why it cannot.

## 2. Requirements and context

- **S12-R3:** the headline and secondary targets are met, or their gaps are explained (the explanation is written in step 10 from this step's record).
- **Design §2, levers, in order:** (1) foe counts per band; (2) a ring's foe blocks; (3) ring widths and nest counts (pacing); (4) economy sources (yields, route income); (5) the blight (`BLIGHT_THREAT_CAP`, road and fort strength); (6) the Source's guardians. "Each change is recorded with its effect."
- **Parties §7.2.3:** the company against `--parties 1`: the company cuts the vanguard's walking days; the guard records promotions; the Source share is retuned toward two in three.
- **Campaign §6.4 (the hero ceiling):** heroes' armour class and damage hardly grow, and armour can wall off a party. If the retune cannot reach about two in three without making high rings trivial or walls, the next step is hero-side: grades 4 and 5 at the post and workshop, a damage perk line, higher-tier spells. **Those are new mechanics: out of scope** (index decision 17). If the target is out of reach, stop, report the gap and its cause, and step 10 explains it.

### The long run as stage 11 left it (`long`, 100, seed 1; stage 11 `log.md`, step 14)

| Figure | Stage 11 step 14 | Stage 10 |
| --- | --- | --- |
| Source; fell; encampment lost; out of days | 0; 100; 0; 0 | 1; 97; 0; 2 |
| Days; battles | 739; 26.8 | 1414; 42.3 |
| Walking (home) | 676.7 (144.3) | 1255.2 (170.6) |
| Parties wiped; heroes dead; recruits | 3.7; 3.2; 17.3 | 8.3; 3.7; — |
| Final levels (lowest, highest) | 4.9, 6.4 | 5.1, 6.2 |
| Campaigns reaching level 5 / 10 / 15 / 20 | 84 / 38 / 3 / 0 | 84 / 53 / 16 / 0 |
| Win rate at threat 7 / 9 / 12 / 15 | 0.824 (625) / 0.456 (406) / 0.600 (40) / 0 (3) | 0.939 / 0.785 / 0.367 / 0.295 |
| Kit at 5, 10, 15 | tier 1.0, 0 runes everywhere (expected 2, 3, 4) | fighter 1.5 at 15 |

Heroes died mostly at levels 3 to 8 (50, 28, 46, 37, 38, 36). Rings 12 and beyond were barely reached and rings 18 and the Source not at all, so the far Source (`SOURCE_AT_20`, `sgk20` 445 in the expected kit) is untested by the long run. Stage 11's reading: the ring-7 and ring-9 monsters, tuned for the expected kit, met parties in tier-1 gear. Steps 04 and 05 address that gear lag (C5) before this step; start from **step 05's and step 06's `long` figures** (their execution records and `log.md`), not from the table above.

### Decisions from the index (unchanged)

1. **Rules in force from stage 11** (its decision log): at most **three tuning trials** a target, then to the user; the in-play threats **7, 9, 12, 15, 18** are judged against **300–475 of 500** (`--player-kit expected`, a party of the threat's level) first, band ends second; a band-end miss is recorded, an in-play miss after three trials goes to the user; **only the user changes a band or accepts an out-of-band figure**. For T3 (a gap of 0 to about 333) a "trial" is one change set measured on `long` (100); after every three the step reports the trajectory and the orchestrator decides whether to go on (C8).
9. **T3 levers** (step 07), in the design's order: foe counts per band; a ring's foe blocks; ring widths and nest counts; economy sources; the blight (`BLIGHT_THREAT_CAP`, `ROAD_STRENGTH`, `IMPROVEMENT_STRENGTH`); the Source's guardians (`SOURCE_AT_20`, `SOURCE_HORROR_STATS`). **A lever on a ring's encounters must keep that ring's in-play cells inside 300–475** (C1); every change is recorded with its effect (the rules of scaling, step 10). Hero-side levers (grades 4–5 at the post, a damage perk line, higher spells: campaign §6.4) are new mechanics: out; if 2 in 3 is out of reach, the gap is explained (S12-R3).
10. **The secondary targets' readings** (C6) *(for the user, Q5)*: "most campaigns reach 18 before the Source" is read as more than half of the 500 campaigns fight the far Source with the vanguard's lowest level at 18 or more (a new record line, step 02, C3); "no ring won 100%" as no C1 cell at 500 of 500; "the vanguard's walking days drop" as `long`'s `Walking:` figure below `long-one`'s; "the waiting check holds" as `long --waiting` printing "waiting earns less".
15. **Versions:** no event changes shape (`LOG_SCHEMA_VERSION` stays 27). `SAVE_VERSION` (36) is raised only if a step changes fixed locations or a saved shape (ring widths or nest counts in step 07 would); no migration. `CampaignRecord` gains a field in step 02 (C3), which is not saved.
16. **The policy snapshot** (`src/engine/policies.test.ts`) moves with any foe block, slot, count or band change; steps 03, 06 and 07 re-record it, saying which slices moved in the test's title. Map, economy, blight and simulator-policy levers do not move it.
17. **Out of scope:** new mechanics (anything the tuning shows missing goes into a new design, listed in the notes), hero-side levers, auto-resolve (parties §8.3: noted in the play notes only), the follow-ups carried from stage 11 (the `stopVoice` fade race, battle e2e A9, a closed lid hanging browser runs).

### Contracts consumed (copied unchanged from the index)

**C1. The in-play sweep.** Every encounter at each map threat its band admits, `--encounter E --threat T --party-level T --player-kit expected`, 500 battles from seed 1, read against 300–475 (decision 1); none may be 500.

| Threat | Cells (measure names, lower case) |
| --- | --- |
| 7 | `wp7`, `wr7`, `oc7`, `bc7k`, `sn7k`, `sp7k` |
| 9 | `wp9`, `wr9`, `oc9`, `wy9`, `sn9k`, `sp9k`, `bco9k` |
| 12 | `wy12`, `bw12`, `bl12`, `hg12`, `bco12k` |
| 15 | `hg15`, `go15`, `cu15`, `yd15`, `fh15k` |
| 18 | `cu18`, `yd18`, `lc18`, `ew18`, `fh18k` |
| 20 | `sgk20` (the Source at 20) |

Codes with a `k` are the bandit and early-kind encounters (`bandit_camp`, `spider_nest`, `salamander_pool`, `bandit_company`, `freebooter_host`) in the expected kit. *(For the user, Q9)*: the `k` cells are held only to "not 500" (C6's "no ring won 100%"; stage 11 read the bandit ones as yardstick cells: `bco9k` 499, `bco12k` 254, `fh18k` 500) and reported against 300–475; step 03 gives `fh18k` (and any other `k` cell at 500) up to three trials on its counts. Step 01 adds to `bands.md` the cell codes and measure names not there yet (`wp7`, `oc9`, `bw12`, `bl12`, `go15`, `cu15`, `lc18`, `bc7k`, `sn7k`, `sn9k`, `sp7k`, `sp9k`; report only, reading 300 to 475). Band-end cells (stage 11's C9 list) are measured in steps 01 and 08 and read second.

**C3. The Source-level record (step 02).** `CampaignRecord.sourceLowestLevel?: number`: the vanguard's lowest level when it first fights the Source at threat above 5 (absent otherwise, so the guard's `--near-source` records are unchanged). Printed after `Levels at the end` when any campaign has it:

```
At the Source at 20: <M> of <N> campaigns fought it, <K> with the lowest level at <ready> or more (lowest <x.x> on average)
```

**C5. "Gear tracks the expected kit within a tier".** From `long`'s `Kit at <mark>` lines: at each mark (5, 10, 15, 20) reached by at least 10 of the campaigns, each role's main-hand tier is at least `expectedKit(mark).tier − 1` (2 → 1, 3 → 2, 4 → 3, 5 → 4); runes worn read against the sockets range and reported, not gated. The forge-ready line is report only.

**C6. The headline and the secondary targets.**

| Target | Measure | Reading |
| --- | --- | --- |
| Headline | `long` 500, seeds 1 and 2 | about 2 in 3 (about 333 of 500; seed 2 within a few points of seed 1) |
| Level before the Source | C3's line, seed 1 | more than 250 of 500 at 18 or more |
| No ring won 100% | C1 | no cell at 500 |
| Walking | `long` vs `long-one` (100 each) | the company's vanguard walks fewer days |
| Waiting | `long --waiting` (100) | "waiting earns less" |
| Gear | C5 on `long` 500 seed 1 | every mark within a tier |
| Early guard | `one`, `company`, `rl10` (500) | in band (T1), recorded as the guard for later work |

**C7. Guard regime.** Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's, `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (23 of 50, 285 days); a move goes to the orchestrator.

**C8. A trial.** One change set, its measures run by one `yomi-measure` brief, its figures in `log.md` (change, figures, kept or reverted). Three trials a target, then the step reports to the orchestrator with options (decision 1).

C4 (the one policy, step 04) is consumed as fixed: this step tunes numbers and never reorders the home visit; a reorder goes to the orchestrator.

### Shared constraints (from the index, unchanged)

- **Commands:** prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. `npm test` (`tsc && vitest run`) before every commit; `npx vitest run <file>` for one file; `npm run build` before a commit that touches `src/`. Verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** through the `yomi-measure` agent, by `bands.md`'s measure names; **never two simulations at once**, here or beside any other step; one brief a trial, in the order given in §4.
- **The refactor guard** (`scripts/simulate.test.ts`, `describe('the refactor guard')`; `GUARD_RECORDS`, `GUARD_EVENTS_SHA256`) and **the 50-campaign check** before every commit, against step 06's reference (C7):

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Determinism:** no added, dropped or reordered draw of the world or a battle's RNG except as a lever means to.
- **Import cycles:** `blight`/`territory`/`worldMap`/`trade`, `company` and the day-passing modules: nothing calls across at module load.
- **Commits:** on `long-campaign-stage-12`, no push, files staged by path, "Stage 12 step 07: <title>", no attribution lines. A kept trial is committed with its figures in the message; one not kept is reverted and recorded in `log.md`.
- **Docs:** fix the CLAUDE.md, `.claude/` and `docs/reference/` lines a change makes wrong (each lever's value in `levers.md` and `docs/reference/game.md` "Scaling"); `bands.md` "Now" for what is measured. `src/game/CLAUDE.md` is at 7,821 of 8,000 bytes: move detail to `docs/reference/game.md` rather than add.

## 3. Dependencies and prerequisites

- **Step 06 done**, and through it 01 to 05: the gear policy (C4) and economy (C5) in; the early figures in band; the guard and the 50-campaign reference re-recorded (new reference in `log.md` and the index's C7).
- **Step 02's C3 line** is printed by `long` (the level-before-the-Source reading).
- **Step 03's in-play cells** (its execution record): the figures every ring lever is held against.
- Starting figures: step 06's last `long` (100) if it ran one, else step 05's; `long-one` and `long --waiting` (100) from step 01 or later.

## 4. Scope and implementation guidance

### 4.1 Read the losses first

Before any change, read the starting `long` (100) `.txt`: the win-rate table by threat, where campaigns fall (deaths by level, parties wiped, final levels), battles to level, days, the C3 line, the kit lines. Name the ring where most campaigns end and why (a battle kind lost, too few levels before the next ring, gold for replacements, the blight taking sites). With `--log jsonl` on a 100 run when needed (logs go under `logs/`, gitignored), group lost battles by encounter and threat. Record the reading in `log.md` before trial 1.

### 4.2 The levers, in the design's order (each with file and value at `8a5f451`; steps 03 to 06 may have moved some: read the code)

1. **Foe counts per band:** `ENCOUNTER_COUNTS` (`src/game/encounters.ts`, built from each `EncounterDef`'s counts, about lines 521–605). Counts feed back through experience; move in small steps.
2. **A ring's foe blocks:** the `<KIND>_STATS` blocks in `src/combat/combat.ts` (for example `WYVERN_STATS`, `BARROW_WIGHT_STATS`, `YOUNG_DRAGON_STATS`, `ELDER_WYRM_STATS`, `BLIGHT_CULTIST_STATS`); `FOE_HP_PER_LEVEL` 1.15 (and `FOE_TO_HIT_PER_LEVEL` 5, `FOE_AC_PER_LEVEL` 5, `FOE_DAMAGE_LEVEL_STEP` 2: these reach the early game, do not move them). Every block stays within the expected-kit yardstick or a named exception (C2's test).
3. **Ring widths and nest counts (pacing):** `THREAT_RINGS` (`src/game/worldMap.ts`: upTo/threat 10/1, 21/2, 32/3, 43/4, 54/5, 67/7, 80/9, 94/12, 108/15, 122/18); `SOURCE_PLACE` 122 hexes out; fixed nests 5 each in rings 7, 9, 12, 15 and 4 in ring 18 (`newWorld`, `farMonsters`). **Do not move the first five rings** (they reach the early campaign). A change here changes fixed locations: raise `SAVE_VERSION` (36 → 37, `src/game/save.ts`; no migration) once in the step, and fix world-map tests that pin positions.
4. **Economy sources:** `RESOURCE_YIELDS` (`src/game/territory.ts`, every resource 2), `ENCAMPMENT_YIELD` 2 and `YIELD_DAYS` 5 (both reach the early game: leave), `MARKET_INCOME` `[0,0,0,2,3,5]`; route income in `src/game/trade.ts` (`ROUTE_BASE` 1, `ROUTE_HEXES_PER_GOLD` 10, `ROUTE_SLOTS` `[0,0,0,1,2,4]`, `RAID_RADIUS` 2, `ABANDON_AFTER` 6). A yield change for home-ring sites moves the early game: change only far sites, or gate.
5. **The blight** (`src/game/blight.ts`): `BLIGHT_THREAT_CAP` 5, `BLIGHT_PER_THREAT` 2, `ROAD_STRENGTH` 1, `IMPROVEMENT_STRENGTH` `[0,3,3,7]` (fort 7), `TOWER_STRENGTH` 4, `SPAWN_DIVISOR` 840 (or step 06's value), `MAX_MONSTER_LOCATIONS` 60, growth `BLIGHT_GROWTH` 0.1 / `GROWTH_DAYS` 30 / `MAX_BLIGHT_GROWTH` 0.5. `SPAWN_DIVISOR`, `BLIGHT_THREAT_CAP`, `BLIGHT_PER_THREAT` and `MAX_MONSTER_LOCATIONS` reach the early campaign: use them only after the far levers, and expect the early re-measure (§4.4) to show it.
6. **The Source's guardians:** `SOURCE_AT_20` (`encounters.ts`, band 20–20, count 3: `source_horror` and two `blight_cultist`), `SOURCE_HORROR_STATS` (`combat.ts`: maxHp 171, ac 80, toHit 125, armorPierce 21, native 20). The near-home Source (threats 1–5, `BLIGHT_HORROR_STATS`) is the early guard's device: never a T3 lever.

`SOURCE_READY_LEVEL` (18, `scripts/simulate.ts`) and `MAX_CAMPAIGN_DAYS` (6000) are the headline's definition, not levers.

Go down the list only when the lever above cannot close the gap or would break its constraint; say in `log.md` why a lever was skipped. A step back up the list (for example counts again after a pacing change) is allowed and recorded.

### 4.3 Constraints on every trial

- **In-play cells (C1):** a trial that touches a ring's encounters or blocks re-runs that ring's C1 cells (and any encounter sharing a changed kind, e.g. a young dragon in `elder_wyrm`) in the same `yomi-measure` brief, before `long`. Each must stay inside 300–475 (`k` cells: not 500). A cell pushed out reverts the trial or is fixed within it; an in-play miss after three trials goes to the user.
- **The policy snapshot** is re-recorded once per kept trial that changes a block, slot, count or band, the title naming the slices that moved (decision 16).
- **The early game:** every commit keeps the refactor guard green and the 50-campaign hash equal to step 06's (C7). A far-only lever cannot move them; a move means the lever reached the early campaign: find the cause, revert, and bring it to the orchestrator.
- **Secondaries read every trial:** the C3 line, walking days, the kit lines (C5 must not fall back), deaths and days. A trial that raises the Source share by making high rings trivial (C1 cells near 500) or walls (cells near 0 while the campaign stalls) is not kept: that is campaign §6.4's signal for the hero-side stop.

### 4.4 Measures and batching

- **Each trial (C8):** one `yomi-measure` brief, in order: the touched rings' C1 cells (cells first, as they are fast), then `long` (100, seed 1). Label `s12-07-tN`.
- **After every three trials:** report the trajectory (Source share, C3 line, win rates by threat, days) to the orchestrator with options; continue only on its word (decision 1, Q8).
- **At the end** (the last kept trial): one brief with `long-one` (100) and `long --waiting` (100) for the walking and waiting readings, then the full C1 sweep, then `one`, `company`, `rl10` (500, `--near-source`) against **step 06's figures** (a move of more than about 5 points is explained or brought to the orchestrator; out of band goes to the orchestrator).
- Expect `long` (100) to grow from about 76 s toward several minutes as campaigns reach the outer rings; `yomi-measure` runs campaigns detached and waits with `caffeinate -w`.

### 4.5 Exclusions

No new mechanic, no hero-side lever, no change to the near-home Source, the first five rings, the user's bands or C4's order. No 500-campaign long run (step 08 owns the headline). No manual or broad doc rewrite (step 10); only the lines this step makes wrong.

## 5. Verification

- `npm test` green (yardstick, snapshot re-recorded as decision 16 says, world-map tests if rings moved); `npm run build` after `src/` changes.
- Refactor guard unedited and green; 50-campaign hash equal to step 06's reference, recorded in `log.md` for each commit.
- Each trial in `log.md`: the change, its lever number, the cells, `long` (Source, fell, days, battles, C3 line, win rate by threat, kit lines), kept or reverted, and the effect in one sentence.
- Final: `long` (100) near 60–73 of 100 with the C3 line on course for more than half at 18 or more; C1 inside 300–475 (no cell at 500); walking below `long-one`'s; "waiting earns less"; C5 held; `one`, `company`, `rl10` within about 5 of step 06's and in band.

## 6. Completion criteria

- [ ] The loss reading (§4.1) and every trial recorded in `log.md`, levers taken in order or a skip explained.
- [ ] `long` (100) at about 2 in 3, or the orchestrator's answer to the gap recorded (with its cause, for step 10's explanation; hero-side levers named as the next design).
- [ ] C1 sweep, `long-one`, `long --waiting`, `one`, `company`, `rl10` measured at the final code and recorded; `bands.md` "Now" for the long run and changed cells.
- [ ] Guard and 50-campaign hash unchanged from step 06; snapshot re-recorded only as decision 16 says; `SAVE_VERSION` raised once if fixed locations changed.
- [ ] `levers.md` and `docs/reference/game.md` lines for changed levers current.
- [ ] `npm test` (and `npm run build`) passing at the final commit; commits listed in the index's task table with status `done`.

## 7. Execution record

- **Loss reading and trials 1–3** (`20fa487`): ring 7's and 9's fixed nests (lever 3, the first lever that reaches only the long run: `nearSourceWorld` drops them; levers 1 and 2 at threats 7 and 9 reach `rl10`'s 2,257 battles there). None kept; reported to the orchestrator.
- **Trials 4–6** (the user's decision `91e4be3`, a simulator-policy change): kept trial 4, `nextTarget` taking the lowest threat left when no nest is at the party's level and the Source is far (`scripts/simulate.ts`, two tests in `scripts/simulate.test.ts`). Trial 5 (waiting up to 60 days) and trial 6 (trial 4 with an eight-nest ring 7) not kept. Figures: `log.md`.
- **Result:** `long` (100) Source 2 of 100, 710 days, 24.4 battles; win rate 0.894 at 7, 0.406 at 9; kit tier 1.0–1.1 at 5 and 10 (C5 unmet at 10, as step 06 left it). Far from about 2 in 3: the gap and its cause are in `docs/reference/simulator.md` ("Campaigns"), with the hero-side changes named as a future design's.
- **Guards:** the 50-campaign hash and 20 `rl10` campaigns identical in all six trials; the refactor guard and policy snapshot unedited; `SAVE_VERSION` unchanged (36: no fixed location kept). `npm test` #324, build #325.
- **Not run** (the orchestrator's instruction to stop at trial 6): `long-one`, `long --waiting`, the full C1 sweep and `one`, `company`, `rl10` at 500. The kept change cannot reach them: no encounter changed, and the rule is gated off with `--near-source` (both early hashes identical). Walking: `long` 651.4 days, not yet measured against `long-one`; step 08 measures C6 in full.
- **Docs:** `docs/reference/simulator.md` (the targeting rule, the gap), `scripts/CLAUDE.md` (the policy line), `.claude/skills/yomi-balance/levers.md` and `bands.md` ("Now" for the long run).
- **Review round 1** (opus, clean; `npm test` #326, build #327, the 50-campaign check at HEAD identical): three non-blocking fixes, all made: `simulator.md`'s level-5 figure at threat 9 is 3 in 76 (1 in 72 for parties of five level-5 recruits), and its "campaigns reaching 10" now gives the kept trial 4's 30 beside trial 6's 44; `nextTarget`'s doc comment states the far-Source lowest-threat rule. `simulate.test.ts` and `claudeMd.test.ts` #328 (250 passed).
