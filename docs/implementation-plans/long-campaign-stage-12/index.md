# Implementation plan: long campaign, stage 12 (the retune)

Every system of the long campaign is in; this stage tunes them together toward the measure the game has always used, **a careful company beats the Source about two times in three** (ready level 18), and then rewrites the documentation for the long campaign. It adds no mechanic: only the measurements and simulator tools the tuning needs, the simulator's one policy, and the numbers.

**Source design:** [`docs/designs/long-campaign/stage-12-long-campaign-retune.md`](../../designs/long-campaign/stage-12-long-campaign-retune.md) ("ready for planning once stage 11 is done"; stage 11 merged 2026-11-28, main `3ee8acd`). It draws on §6 and §7.2 of each design in [`reference/`](../../designs/long-campaign/reference/): campaign §6.4–6.5 and §7.2.3, gear §6 and §7.2.3 ("if they lag, tune the economy, not the foes"), economy §7.2, parties §7.2.3. Conventions: [`docs/designs/long-campaign/index.md`](../../designs/long-campaign/index.md). Previous stage: [stage 11's plan](../long-campaign-stage-11/index.md), [`log.md`](../long-campaign-stage-11/log.md) and [feature record](../../features/long-campaign-stage-11.md). Feature record: [`docs/features/long-campaign-stage-12.md`](../../features/long-campaign-stage-12.md). History: [`log.md`](log.md). Written against `8a5f451` on branch `long-campaign-stage-12` (off main `3ee8acd`).

## The user's four targets

The user named these for the stage (feature record, 2026-11-28). Each maps to a step:

| # | Target | Now (stage 11) | Reading | Step |
| --- | --- | --- | --- | --- |
| T1 | The early figures | `one` 287, `company` 288 of 500 (`--ready-level 7 --near-source`) | **Above** their bands, not below: `one` 215–250 (37 over), `company` 220–260 (28 over), i.e. the early campaign wins too often. Days 331 against 243–297 (34 over) ride with them. `rl10` 371 sits 1 above its floor (370–420) and must stay in. | 06 |
| T2 | The gear lag | the long run's kit tier 1.0, 0 runes at levels 5, 10 and 15 (expected tiers 2, 3, 4); no campaign forge-ready at a mark | "Gear tracks the expected kit within a tier" (C5) | 04, 05 |
| T3 | The long run | Source 0 of 100 (stage 10: 1), 739 days, every campaign ends at rings 7 to 9 | About 2 in 3 of 500 (C6) | 07, 08 |
| T4 | Three in-play fights too easy | `yd15` 491, `ew18` 482, `cu18` 500 (above 300–475) | Inside 300–475 (C1), no in-play cell at 500 | 03 |

## Decisions taken for the orchestrator

Design first, then the references, then the code (the code wins). *(For the user)* marks a reading of a silent or loose design: the plan is written for its default; Open questions lists the steps it blocks.

1. **Rules in force from stage 11** (its decision log): at most **three tuning trials** a target, then to the user; the in-play threats **7, 9, 12, 15, 18** are judged against **300–475 of 500** (`--player-kit expected`, a party of the threat's level) first, band ends second; a band-end miss is recorded, an in-play miss after three trials goes to the user; **only the user changes a band or accepts an out-of-band figure**. For T3 (a gap of 0 to about 333) a "trial" is one change set measured on `long` (100); after every three the step reports the trajectory and the orchestrator decides whether to go on (C8).
2. **T1's direction** *(for the user, Q1)*: the user wrote "below their bands"; `bands.md` shows both figures above. The plan lowers them into band (a harder early campaign), not raises them.
3. **The yardstick from expected kit** (S12-R1, step 02): `KITTED_FIGHTER_GROWTH` is re-measured with a level-1 row (tier 1 of `expectedKit`) and every row recomputed by `kittedFighterRow`; **every kind** is held to `foeYardstick(native, 'expected')`. *(For the user, Q4)*: **no block of a kind fought at threats 1 to 5 changes for the yardstick**; such a kind outside it is a named exception, "tuned to the user's early bands". Far kinds outside it are retuned in step 03 or 07 only where an in-play cell asks, else named exceptions. Step 02 changes no play.
4. **One simulator policy** (S12-R2, step 04), as the code stands (step 04 checks it): the guard already defends routes (`guardChoice` priorities 4 and 5, `routeRaiders`); the vanguard is reinforced only by a guard walking to meet it (`canReinforce`, `meet`, `promote`), and never seeks a meeting itself; the home visit recruits and builds before it forges (`carryOut` 'hall' → `visitGuildHall`, `formGuard`, `visitFacilities`: sell, raise post, workshop, infirmary, routes, Lodge, **forge**, buy tiers 1–2, temper, runecraft, craft, shrine). Step 04 states one order for the home visit (buy, forge and rune), resolves conflicts in favour of the simpler rule, and adds a vanguard-side meeting only if the guard-side one leaves `promotions` at about 0 in `long`. C4.
5. **Gating, so the early game is untouched before step 06**: the simulator's forging, routes, contact and towers, tier-2 buying (no gold in the guard's records), the hall past 3 and guards never reach the `--ready-level 7 --near-source --parties 1` campaign; recruiting order, building order, tempering, rune fusing, crafting, `improveErrand` and `nextTarget` do. Steps 04 and 05 gate each change on what the early campaign never reaches (workshop level 4, trading post 4, hall 4, more than one party, or a threat above 5). A change that cannot be gated and is needed is not made there: the step records it and step 06 makes it (C7).
6. **T2 levers** (step 05), gear §6's order: the outer sites' yields (`RESOURCE_YIELDS`, `territory.ts`), rune sale prices, forge and temper costs (`FORGE_GOLD`, `FORGE_MATERIAL`, `FORGE_LEVEL`, `temperCost`); before them, the policy's spend order (step 04). Foes are not a T2 lever (gear §7.2.3).
7. **T1 levers** (step 06) *(for the user, Q3)*: first the near-home Source's Blight Horror (`BLIGHT_HORROR_STATS.maxHp`, the lever for the early figure alone; it leaves the long run untouched), then `SPAWN_DIVISOR` (stage 9: 400 gave `one` 244 and 303 days, 300 gave 248 and 298; it also moves the long run, which is why step 06 precedes step 07), then counts at threats 1 to 5. `rl10` is held in 370–420, `SG7` 0 within 40 and the standard cells in band; days are read against 243–297 and reported. If `one`, `company` and `rl10` cannot all be in band in three trials, stop for the user.
8. **The refactor guard and the 50-campaign check** *(for the user, Q3)*: moving T1 moves play in the early campaign, so both move. **Step 06 is the one step that re-records** `GUARD_RECORDS`, `GUARD_EVENTS_SHA256` and the 50-campaign reference, old and new figures in the doc comment above `GUARD_RECORDS`. Steps 02 to 05 keep both identical (reference `1e85d023…ed216`); steps 07 to 10 keep step 06's. C7.
9. **T3 levers** (step 07), in the design's order: foe counts per band; a ring's foe blocks; ring widths and nest counts; economy sources; the blight (`BLIGHT_THREAT_CAP`, `ROAD_STRENGTH`, `IMPROVEMENT_STRENGTH`); the Source's guardians (`SOURCE_AT_20`, `SOURCE_HORROR_STATS`). **A lever on a ring's encounters must keep that ring's in-play cells inside 300–475** (C1); every change is recorded with its effect (the rules of scaling, step 10). Hero-side levers (grades 4–5 at the post, a damage perk line, higher spells: campaign §6.4) are new mechanics: out; if 2 in 3 is out of reach, the gap is explained (S12-R3).
10. **The secondary targets' readings** (C6) *(for the user, Q5)*: "most campaigns reach 18 before the Source" is read as more than half of the 500 campaigns fight the far Source with the vanguard's lowest level at 18 or more (a new record line, step 02, C3); "no ring won 100%" as no C1 cell at 500 of 500; "the vanguard's walking days drop" as `long`'s `Walking:` figure below `long-one`'s; "the waiting check holds" as `long --waiting` printing "waiting earns less".
11. **The headline runs** *(for the user, Q2)*: trials on `long` (100); the headline once, in step 08, at **500 from seed 1 and 500 from seed 2** (`--campaign --battles 500 --seed N --log none`, ready level 18). Estimated 20 to 40 minutes each once campaigns reach the Source (100 took 76 s at 739 days, 4 min at 1,414 days; design §6.3 projected 15–20 min). If one passes 60 minutes, the step records the time and the orchestrator decides.
12. **The play script** *(for the user, Q6)*: walked by an agent driving the dev build in headless Chromium (Playwright via the e2e driver, `?seed=42`, the debug console), as stage 11 did, to at least the threat-12 ring, with notes on the design's five questions, each marked observed or inferred. The user's own play, if any, is added to the notes.
13. **Documentation homes** *(for the user, Q7)*: the design's "CLAUDE.md rules of scaling, architecture section, simulator flags and record" predates the project's "where a fact goes" table. Default: the rules of scaling (rings, bands, native levels, the yardstick, expected kit, headline, history) in `docs/reference/game.md` "Scaling" and `.claude/skills/yomi-balance/levers.md`, headline figures in `bands.md`; the policy order in `scripts/CLAUDE.md` (one line) and `docs/reference/simulator.md`; the eight modules (`catalog.ts`, `runes.ts`, `runecraft.ts`, `loot.ts`, `trade.ts`, `company.ts`, `abilities.ts`, `bandits.ts`) each one line in their directory's `CLAUDE.md` (all are named there today; step 10 checks each line is current) and the root `CLAUDE.md`'s architecture table keeps directories. `src/game/CLAUDE.md` is at 7,821 of 8,000 bytes.
14. **The two old designs**: `blight.md` §5.4 is already marked answered (stage 6); step 10 checks it names the company. `guild-hall-and-watchtowers.md` §8 is the Verification table; step 10 marks its single-party rows answered by stage 6 (and §9 item 3 is already marked).
15. **Versions:** no event changes shape (`LOG_SCHEMA_VERSION` stays 27). `SAVE_VERSION` (36) is raised only if a step changes fixed locations or a saved shape (ring widths or nest counts in step 07 would); no migration. `CampaignRecord` gains a field in step 02 (C3), which is not saved.
16. **The policy snapshot** (`src/engine/policies.test.ts`) moves with any foe block, slot, count or band change; steps 03, 06 and 07 re-record it, saying which slices moved in the test's title. Map, economy, blight and simulator-policy levers do not move it.
17. **Out of scope:** new mechanics (anything the tuning shows missing goes into a new design, listed in the notes), hero-side levers, auto-resolve (parties §8.3: noted in the play notes only), the follow-ups carried from stage 11 (the `stopVoice` fade race, battle e2e A9, a closed lid hanging browser runs).

## Scope and shared constraints

- **In:** S12-R1 to S12-R5, T1 to T4, the design's verification (simulator from seeds 1 and 2; the play script) and "Done when".
- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; or the podman `make` targets):
  - `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` for one file; `npm run build` before a step's commit that touches `src/`;
  - `npm run test:browser` (or `-- -t <name>`) after any scene change (none planned); read `e2e/CLAUDE.md` first; `npm run manual:screenshots` (step 10);
  - verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, by the measure names of `.claude/skills/yomi-balance/bands.md` (C1 adds the missing ones in step 01). **Never two simulations at once**, in any step or beside any other step. Batch each step's measures into one `yomi-measure` brief (one brief a trial), in the order the task file gives. Times at stage 11: cells 3–30 s each, `one` 141 s, `company` 152 s, `rl10` 361 s, `long` (100) 76 s at 739 days (4 min at 1,414); campaigns are started detached and waited on with `caffeinate -w` (the agent does this).
- **The refactor guard.** `scripts/simulate.test.ts`, `describe('the refactor guard')`, args `--campaign --battles 5 --seed 1 --parties 1 --ready-level 7 --near-source`; `GUARD_RECORDS`, `GUARD_EVENTS_SHA256`. Rules: `.claude/skills/yomi-balance/guards.md`. C7.
- **The 50-campaign check** before committing any domain or simulator step, against the reference in force (C7), recorded "identical" or the diff in `log.md`:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Determinism.** No step adds, drops or reorders a draw of the world RNG or a battle's RNG except as the tuning means to (and then the guard rules apply). New record lines draw nothing.
- **Import cycles.** `skills`/`perks`/`trees`, `blight`/`territory`/`worldMap`/`trade`, `company` and the day-passing modules: nothing calls across at module load.
- **Skills to load** (per task file): `.claude/skills/yomi-balance/` (all tuning and measuring steps: `levers.md`, `guards.md`, `running.md`, `bands.md`); `.claude/skills/yomi-add-content/foe.md` and `encounter.md` (steps 03, 07 when a block or encounter changes); `.claude/skills/yomi-manual/` (step 10).
- **Commits.** One commit or more per step once `npm test` passes and the guard holds, on `long-campaign-stage-12`, without pushing; files staged by path; messages "Stage 12 step NN: <title>"; no attribution lines. A trial that is kept is committed with its figures in the message; a trial that is not is reverted and recorded in `log.md`.
- **Docs.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong and updates `bands.md` "Now" for what it measures; step 10 writes the rest. Caps (`scripts/claudeMd.test.ts`): 16,000 bytes root, 8,000 each directory's `CLAUDE.md`, 8,000 each skill file.

## Contracts

The task files copy each contract they produce or consume unchanged. "Existing" means at `8a5f451`. A step that changes a contract updates the index and every task file that copies it.

### C1. The in-play sweep (step 01 names it; every tuning step reads it)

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

### C2. The yardstick from expected kit (step 02)

`KITTED_FIGHTER_GROWTH` (`src/combat/combat.ts`) gains a level-1 row and every row is recomputed by `kittedFighterRow(level)` (`scripts/simulate.ts`), the test in `scripts/simulate.test.ts` matching. `foeYardstick(level, kit: 'bare' | 'expected' = 'bare')` keeps its signature. `src/game/encounters.test.ts`, `describe('the foe yardstick')`, holds **every** kind at its native level to `'expected'`; one exceptions table (bare `EXCEPTIONS` and `STAGE_11_EXCEPTIONS` merged) names each kind and field outside it, with a reason. No stat block changes in step 02.

### C3. The Source-level record (step 02)

`CampaignRecord.sourceLowestLevel?: number`: the vanguard's lowest level when it first fights the Source at threat above 5 (absent otherwise, so the guard's `--near-source` records are unchanged). Printed after `Levels at the end` when any campaign has it:

```
At the Source at 20: <M> of <N> campaigns fought it, <K> with the lowest level at <ready> or more (lowest <x.x> on average)
```

### C4. The one policy (step 04)

The home visit's order is one ordered list, written in `visitFacilities`' (or `carryOut`'s) doc comment, in `scripts/CLAUDE.md` (one line) and in `docs/reference/simulator.md` "Campaigns": recruit and hall, then buy, forge and rune in the order step 04 states (and builds before them only where the list says). Roles: the guard defends routes; the vanguard is reinforced through meetings (C4's reading in decision 4). Steps 05 to 07 tune numbers without reordering it; a reorder after step 04 goes to the orchestrator.

### C5. "Gear tracks the expected kit within a tier" (steps 04, 05, 08)

From `long`'s `Kit at <mark>` lines: at each mark (5, 10, 15, 20) reached by at least 10 of the campaigns, each role's main-hand tier is at least `expectedKit(mark).tier − 1` (2 → 1, 3 → 2, 4 → 3, 5 → 4); runes worn read against the sockets range and reported, not gated. The forge-ready line is report only.

### C6. The headline and the secondary targets (steps 07, 08)

| Target | Measure | Reading |
| --- | --- | --- |
| Headline | `long` 500, seeds 1 and 2 | about 2 in 3 (about 333 of 500; seed 2 within a few points of seed 1) |
| Level before the Source | C3's line, seed 1 | more than 250 of 500 at 18 or more |
| No ring won 100% | C1 | no cell at 500 |
| Walking | `long` vs `long-one` (100 each) | the company's vanguard walks fewer days |
| Waiting | `long --waiting` (100) | "waiting earns less" |
| Gear | C5 on `long` 500 seed 1 | every mark within a tier |
| Early guard | `one`, `company`, `rl10` (500) | in band (T1), recorded as the guard for later work |

### C7. Guard regime

Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's, `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (23 of 50, 285 days); a move goes to the orchestrator.

### C8. A trial

One change set, its measures run by one `yomi-measure` brief, its figures in `log.md` (change, figures, kept or reverted). Three trials a target, then the step reports to the orchestrator with options (decision 1).

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | [The stage's baseline](01-baseline.md) | 50-check hash; `one`, `company`, `rl10`; `long`, `long-one`, `long --waiting` (100); the C1 sweep and band-end cells; `bands.md` codes; no code change | — | sonnet / sonnet | done (e0fa3d8) |
| 02 | [The yardstick from expected kit, and the Source-level record](02-yardstick.md) | C2, C3; exceptions named; play unchanged | 01 | opus / opus | done (9b29cc0, 11b4ea4) |
| 03 | [The three in-play fights](03-in-play-fights.md) | `yd15`, `ew18`, `cu18` inside 300–475; no C1 cell at 500 (`fh18k`); every C1 cell inside or reported; snapshot | 02 | opus / opus | done (f130a70, d0d05e1); `oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k` to step 06 (the user's decision) |
| 04 | [One simulator policy](04-one-policy.md) | C4: roles and the home-visit order, conflicts resolved, gated; `long` kit lines | 02 | opus / opus | done (b28f7c8); the vanguard-side meeting to step 06 (ungatable) |
| 05 | [Gear tracks the expected kit](05-gear.md) | C5 met on `long` (100) by the economy levers (decision 6) | 04 | opus / opus | done (see log); C5 at 10 unmet by gated levers, the stone and buying levers to step 06 |
| 06 | [The early figures and the guard](06-early-figures.md) | `one`, `company` in band, `rl10` held; deferred ungated policy changes (step 04's vanguard-side meeting, `log.md` "Step 04"), and step 03's threat 7 and 9 fixes (`oc9`, `sn7k`, `sp7k`, `sn9k`, `sp9k`; the user's decision); guard and 50-check re-recorded | 05, 03 | opus / opus | done (d2ecfbf, fb3af9a); trial 3 kept, `rl10` 360 and SG10 0 accepted by the user (`daf8e1c`); 50-check `ce0eb94e…4133b6` |
| 07 | [The long-campaign retune](07-long-retune.md) | `long` (100) toward 2 in 3 with C6's secondaries, the design's levers in order | 06 | opus / opus | done (`20fa487`, `e4f8b50`; Source 2 of 100, the gap explained) |
| 08 | [The headline and the secondary measures](08-headline.md) | C6 in full: `long` 500 seeds 1 and 2, the rest; `bands.md` "Now" | 07 | sonnet / opus | done |
| 09 | [The play script](09-play.md) | A campaign to the threat-12 ring in the game; notes on pacing, company, economy, blight, gear | 07 | opus / sonnet | done (see log; threat 12 fought day 753, lost) |
| 10 | [Document](10-document.md) | Rules of scaling, modules, simulator, manual and screenshots, old designs, implementation notes, stages index | 08, 09 | sonnet / opus | done (see log; commit "Stage 12 step 10: documentation") |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons.

## Execution order

01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10.

- **Strictly sequential** through 08: every step measures, and simulations never run together; 03 and 04 are independent in code (cells use the expected kit, not the policy) but share the simulator, so 03 runs first (its blocks feed the long run).
- **09** may run beside 08 only if the orchestrator accepts the noise in 08's wall times (09 runs a browser, not a simulation); default after 08.
- **Checkpoints to the orchestrator:** three trials without a target met (C8); a needed policy change that cannot be gated (decision 5; it goes to step 06); the guard or 50-check moving outside step 06 (C7); `rl10` leaving its band (decision 7); a 500 run past 60 minutes (decision 11); the headline out of reach without a new mechanic (decision 9).

## Requirement map

| Design item | Steps |
| --- | --- |
| S12-R1 the yardstick from expected kit; each kind within it or a named exception | 02 (03, 07 where a cell asks) |
| S12-R2 the policies checked together, their order recorded | 04 (C4), 10 |
| S12-R3 headline (2 in 3) and secondaries met or explained | 07, 08, 10 |
| — secondary: level 18 before the Source | 02 (C3), 07, 08 |
| — secondary: no ring won 100% | 03, 07, 08 |
| — secondary: vanguard's walking days below `--parties 1` | 01, 04, 08 |
| — secondary: the waiting check | 01, 08 |
| — secondary: gear within a tier of expected kit (T2) | 04, 05, 08 |
| S12-R4 the early-game guard re-measured and recorded (T1) | 01, 06, 08 |
| S12-R5 documentation (rules of scaling, modules, simulator, manual, old designs, stages index) | 10 (each step its own lines) |
| §2 the manual's screenshots retaken | 10 |
| §2 levers in order, each change recorded with its effect | 05, 06, 07 (`log.md`), 10 |
| §4 seed 2 confirms the headline | 08 |
| §4 play script to the threat-12 ring, with notes | 09 |
| T4 `yd15`, `ew18`, `cu18` | 03 |

## Completion criteria

- `npm test` and `npm run build` pass; `npm run test:browser` if a scene changed; `npm run manual:screenshots` re-run in step 10.
- C2 and C3 in; every kind within the expected-kit yardstick or a named exception.
- C4 recorded; C5 met on the headline run or explained.
- `yd15`, `ew18`, `cu18` inside 300–475 (or answered by the user); no C1 cell at 500.
- `one`, `company` in band and `rl10` held (or answered by the user); the guard and 50-check re-recorded once, in step 06, and identical after.
- The headline at 500 from seeds 1 and 2 recorded and met or explained, with every C6 secondary.
- The docs, the manual and its screenshots current; the stage design's Implementation notes and play notes written; the stages index shows stage 12 closed.

## Open questions

Each has a default the plan is written for; the steps it blocks are listed.

| Q | Question | Default | Blocks |
| --- | --- | --- | --- |
| Q1 | T1: the figures are **above** their bands (287 > 250, 288 > 260), not below. Lower them into band? | Yes: a harder early campaign, `one` 215–250 and `company` 220–260 (decision 2) | 06 |
| Q2 | The headline at 500 long campaigns (about 20–40 min each once campaigns reach the Source; seeds 1 and 2) or at 100? | Trials at 100; the headline once at 500, both seeds (decision 11) | 08 (07's trial size) |
| Q3 | Moving T1 moves the refactor guard and the 50-campaign check. Re-record both once, in step 06? And if `one`/`company` in band push `rl10` (371, floor 370) out, which gives? | Re-record in step 06 only (decision 8). Lever order: the near-home Horror, `SPAWN_DIVISOR`, early counts (decision 7); if all three cannot be in band, stop for the user with the figures | 06 (and 04, 05 by the gating rule) |
| Q4 | Retune early kinds (threats 1–5) that fall outside the expected-kit yardstick? | No: name them as exceptions, "tuned to the user's early bands" (decision 3) | 02 |
| Q5 | Readings of the secondaries ("most reach 18": more than 250 of 500; "no ring 100%": no C1 cell at 500; gear: main-hand tier within one at every mark reached by 10+ campaigns) | As C5 and C6 | 02, 05, 07, 08 |
| Q6 | The play script "by hand": the user, or an agent driving the game with Playwright (stages 10–11)? | An agent, notes marked observed or inferred; the user's own play added if given (decision 12) | 09 |
| Q7 | Where the design's "CLAUDE.md rules of scaling" and module lines go, given the root file is now a map | `docs/reference/game.md` "Scaling", `levers.md`, `bands.md`, directory `CLAUDE.md` lines (decision 13) | 10 |
| Q8 | T3 needs many trials (0 to about 333): after each three, report and continue unless told to stop? | Yes (decision 1, C8) | 07 |
| Q9 | The bandit and early-kind cells in the expected kit (`fh18k` 500, `bco9k` 499, `bco12k` 254): held to 300–475 like the stage-11 kinds, or only to "not 500"? | Only "not 500", reported against 300–475; up to three trials on counts for a cell at 500 (C1) | 03 |

## For implementers

When you start or finish a step, update its status and commits in the table above. Record evidence (commands and output, `runlog` IDs, the guard's result, the 50-campaign hash, the figures), deviations and blockers in your task file's "Execution record", and anything the plan as a whole accumulates (measurements, trials, run histories, review summaries) in [`log.md`](log.md). Keep this index short; every implementer reads it.
