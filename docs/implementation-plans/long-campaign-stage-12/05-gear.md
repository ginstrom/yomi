# Step 05: Gear tracks the expected kit

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "gear tracks the expected kit within a tier", levers 4) · [Gear reference](../../designs/long-campaign/reference/gear-and-runes.md) §5.8 (the expected kit), §6 (Economy), §7.2.3 · [Economy reference](../../designs/long-campaign/reference/economy-and-trade-routes.md) §7.2.2 · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`levers.md`, `guards.md`, `running.md`, `bands.md`) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) tunes the economy against the long run's kit lines: it must find why the kit lags after step 04's policy, choose among levers in a fixed order, keep the early campaign untouched by gating, and judge when three trials have failed. The reviewer (opus) checks the gating, that each figure was read from the right line, that no foe was touched and that the trial record is complete.

## 1. Objective

Close the gear lag (the user's target T2): on `long` (100 campaigns, ready level 18), each role's main-hand tier tracks `expectedKit` within a tier at every level mark reached by at least 10 campaigns (C5), by the economy levers in gear §6's order, on top of the policy step 04 fixed. Play in the early campaign (`--ready-level 7 --near-source`) does not move.

## 2. Requirements and context

- **Design §2:** a secondary target of the headline is "gear tracks the expected kit within a tier". Levers are tried in the design's order; this step owns lever 4 (economy sources) for gear only. Each change is recorded with its effect.
- **Gear §7.2.3:** "The long campaign: gear tiers and sockets at levels 5, 10, 15 and 20 track the §5.8 table within a tier. **If they lag, tune the economy, not the foes.**" Foes, encounters and the blight are not levers here.
- **Gear §6 (Economy):** if the long campaign starves, the levers are, in order: (1) site yields, (2) rune sale prices, (3) forge costs.
- **Economy §7.2.2:** on the long campaign, the gear design's expected kit is reached within a tier; routes and markets become the main income past the middle rings (report it).

### The expected kit (`EXPECTED_KIT`, `expectedKit(level)`, `scripts/simulate.ts`)

| Levels | Tier | Grades | Sockets (runes) | Ranks |
| --- | --- | --- | --- | --- |
| 1–4 | 1 | 1–2 | 0 | 1 |
| 5–8 | 2 | 2–3 | 1–2 | 1–2 |
| 9–12 | 3 | 2 | 2–3 | 2 |
| 13–16 | 4 | 2–3 | 3–4 | 2–3 |
| 17–20 | 5 | 3 | 4–6 | 3–4 |

### Where the long run stands (stage 11 step 14, `long` 100, seed 1)

- Kit lines at 5 (84 campaigns), 10 (38) and 15 (3): **every role tier 1.0, 0.0 runes** (expected tiers 2, 3, 4); forge-ready: **none** (0 of 84, 0 of 38, 0 of 3). Stage 10/step 01 at 15 (16 campaigns): fighter 1.5, 0.3 runes, 8 of 16 forge-ready.
- Gold by source: sites 589, market 128, routes 68, sales 634; 304 on gear, **82 on forging and tempering** (2,271 at step 01); trading post, workshop, infirmary 2.1, 1.5, 1.5; Tier-2 bought 0.7; runes 20.1 found, 0.5 bought, 1.5 fused.
- Campaigns end at rings 7 to 9 (Source 0 of 100, 739 days): fewer campaigns reach the marks, and the outer resources are rarely held.
- `levers.md`: the lag is because "the simulator's targeting and spend order hold the workshop below the forge and spend forging gold on replacement recruits, not because of these constants". Step 04 addresses the order; this step tunes the numbers on top.

### Levers and their values (existing at `8a5f451`)

- `RESOURCE_YIELDS` (`src/game/territory.ts`, line ~66): every resource 2 a yield; `ENCAMPMENT_YIELD` 2; `YIELD_DAYS` 5; `MARKET_INCOME` `[0, 0, 0, 2, 3, 5]` (trading post levels 1–6).
- Rune sale price: `runeSalePrice` (`src/game/tradingPost.ts`) = a third of `RUNE_PRICES` `{1: 15, 2: 45, 3: 135, 4: 405}`; ranks sold by post level `RUNE_RANK_LEVELS` `{1: 2, 2: 4}`.
- Forge costs (`src/game/crafting.ts`): `FORGE_LEVEL` `{3: 4, 4: 5, 5: 6}` (workshop level for each tier), `FORGE_GOLD` `{3: 30, 4: 50, 5: 80}`, `FORGE_MATERIAL` `{3: 8, 4: 10, 5: 12}`; `temperCost(item, grade)`; `WORKSHOP_COSTS` (levels 1–6: 25 gold + 15 iron, 40 + 15 stone, 60 + 10 crystal, **100 gold + 20 mithril**, 150 + 20 adamant, 200 + 10 starmetal). Workshop 4 is the gate to forging tier 3, and its mithril comes from the outer sites.
- Route income (`src/game/trade.ts`): `ROUTE_BASE` 1, `ROUTE_HEXES_PER_GOLD` 10, `ROUTE_SLOTS` `[0, 0, 0, 1, 2, 4]`. Economy sources, usable here only after yields and inside gear §6's order (record why).
- Far bandits' gear by ring (`banditGear`, `src/game/bandits.ts`) is a foe lever: **out of this step**.

### Decisions from the index (unchanged)

5. **Gating, so the early game is untouched before step 06**: the simulator's forging, routes, contact and towers, tier-2 buying (no gold in the guard's records), the hall past 3 and guards never reach the `--ready-level 7 --near-source --parties 1` campaign; recruiting order, building order, tempering, rune fusing, crafting, `improveErrand` and `nextTarget` do. Steps 04 and 05 gate each change on what the early campaign never reaches (workshop level 4, trading post 4, hall 4, more than one party, or a threat above 5). A change that cannot be gated and is needed is not made there: the step records it and step 06 makes it (C7).
6. **T2 levers** (step 05), gear §6's order: the outer sites' yields (`RESOURCE_YIELDS`, `territory.ts`), rune sale prices, forge and temper costs (`FORGE_GOLD`, `FORGE_MATERIAL`, `FORGE_LEVEL`, `temperCost`); before them, the policy's spend order (step 04). Foes are not a T2 lever (gear §7.2.3).

Gating for this step in practice: a yield change applies only to resource sites above threat 5 (the outer sites: the early campaign holds none, as `--near-source` drops every fixed location above 5; check the home sites' yields stay 2), rune sale prices only for ranks or post levels the early game never reaches (the guard's records end at trading post 1), forge costs only for tiers 3–5 (workshop 4+). The near-home sites' `RESOURCE_YIELDS`, `ENCAMPMENT_YIELD`, rank-1 prices and `WORKSHOP_COSTS` levels 1–3 reach the early campaign: do not change them here (decision 5).

### Contracts consumed (copied unchanged from the index)

**C4. The one policy (step 04)**

The home visit's order is one ordered list, written in `visitFacilities`' (or `carryOut`'s) doc comment, in `scripts/CLAUDE.md` (one line) and in `docs/reference/simulator.md` "Campaigns": recruit and hall, then buy, forge and rune in the order step 04 states (and builds before them only where the list says). Roles: the guard defends routes; the vanguard is reinforced through meetings (C4's reading in decision 4). Steps 05 to 07 tune numbers without reordering it; a reorder after step 04 goes to the orchestrator.

**C5. "Gear tracks the expected kit within a tier" (steps 04, 05, 08)**

From `long`'s `Kit at <mark>` lines: at each mark (5, 10, 15, 20) reached by at least 10 of the campaigns, each role's main-hand tier is at least `expectedKit(mark).tier − 1` (2 → 1, 3 → 2, 4 → 3, 5 → 4); runes worn read against the sockets range and reported, not gated. The forge-ready line is report only.

**C7. Guard regime**

Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's; a move goes to the orchestrator.

**C8. A trial**

One change set, its measures run by one `yomi-measure` brief, its figures in `log.md` (change, figures, kept or reverted). Three trials a target, then the step reports to the orchestrator with options (decision 1).

### Shared constraints (from the index, unchanged)

- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; or the podman `make` targets): `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` for one file; `npm run build` before a step's commit that touches `src/`; verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never two simulations at once**, in any step or beside any other step. Batch each step's measures into one `yomi-measure` brief (one brief a trial), in the order the task file gives. `long` (100) took 76 s at 739 days and 4 min at 1,414; campaigns are started detached and waited on with `caffeinate -w` (the agent does this).
- **The refactor guard.** `scripts/simulate.test.ts`, `describe('the refactor guard')`, args `--campaign --battles 5 --seed 1 --parties 1 --ready-level 7 --near-source`; `GUARD_RECORDS`, `GUARD_EVENTS_SHA256`. Rules: `.claude/skills/yomi-balance/guards.md`. C7.
- **The 50-campaign check** before committing, against the reference in force (C7), recorded "identical" or the diff in `log.md`:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Determinism.** No step adds, drops or reorders a draw of the world RNG or a battle's RNG except as the tuning means to.
- **Import cycles.** `blight`/`territory`/`worldMap`/`trade`, `company` and the day-passing modules: nothing calls across at module load.
- **Commits.** One commit or more once `npm test` passes and the guard holds, on `long-campaign-stage-12`, without pushing; files staged by path; messages "Stage 12 step 05: <title>"; no attribution lines. A kept trial is committed with its figures in the message; a trial not kept is reverted and recorded in `log.md`.
- **Docs.** Fix the CLAUDE.md, `.claude/` and `docs/reference/` lines the change makes wrong (`levers.md`'s gear bullet, `docs/reference/game.md` or `simulator.md` where a constant is quoted); update `bands.md` "Now" for the long run's kit line. Caps: 8,000 bytes each directory's `CLAUDE.md` (`src/game/CLAUDE.md` is at 7,821), 8,000 each skill file.

## 3. Dependencies and prerequisites

- **Step 04 done:** the one policy (C4) in, its order recorded, its `long` (100) kit lines in `log.md` ("Step 04"). Those lines are this step's baseline. Any change step 04 deferred to step 06 (decision 5) stays deferred.
- **Step 01's baseline** in `log.md`: the `long`, `long-one` and the 50-campaign hash.
- Skills: `.claude/skills/yomi-balance/` (`levers.md`, `guards.md`, `running.md`, `bands.md`).
- If step 04's lines already meet C5 at every mark reached by 10+ campaigns, this step records that, runs the checks of §5 once, and closes without a change.

## 4. Scope and implementation guidance

### 4.1 Find the binding constraint first

Read step 04's `long` output: at each mark, where gold, materials (iron, crystal, mithril, adamant, starmetal) and workshop levels stand (`Trading post, workshop, infirmary` line, gold by source, the forge-ready line). Say in `log.md` which of these holds the kit back: workshop 4's mithril, forging gold, materials for `FORGE_MATERIAL`, or the campaigns not reaching the marks at all (a T3 problem, step 07's, not this step's: record it). A short instrumented run or reading `logs/` is fine; add no permanent record line unless C5 cannot be read without it (then report-only, drawing nothing).

### 4.2 Trials (C8), in gear §6's order

1. **The outer sites' yields** (`RESOURCE_YIELDS`, sites above threat 5 only), aimed at the material that binds (e.g. mithril for workshop 4).
2. **Rune sale prices** (`runeSalePrice` or `RUNE_PRICES` for ranks 2+), if gold binds and the runes found are sold.
3. **Forge and temper costs** for tiers 3–5 (`FORGE_GOLD`, `FORGE_MATERIAL`, `FORGE_LEVEL`, `temperCost` at high tiers); `WORKSHOP_COSTS` levels 4–6 count as forge costs.

Each trial: one change set, then one `yomi-measure` brief: `long` (100, `--log none`, seed 1). Read C5 from the `Kit at` lines; also record the Source share, days, battles, gold by source, gold on forging, workshop level and forge-ready lines (the trial must not be judged on the headline, but its effect on it is recorded for step 07). Keep a trial that moves the kit toward C5 without lifting the long run into something step 07 cannot tune; revert one that does not. After three trials without C5 met, stop and report to the orchestrator with the figures and options (C8).

### 4.3 Record

- Every trial in `log.md` under "Step 05" (change, figures, kept or reverted, wall time).
- In `levers.md`'s gear bullet: the new values and their effect (one or two lines; full text in `docs/reference/simulator.md` "What a tuner needs to know, in full").
- `bands.md` "Now": the long run's kit line replaced by this step's.

### 4.4 Exclusions

- No foe, encounter, count, slot, `banditGear` or blight change (gear §7.2.3; those are steps 03 and 07).
- No reorder of C4's home-visit order (a reorder goes to the orchestrator).
- No change that reaches the early campaign (decision 5): home sites' yields, `ENCAMPMENT_YIELD`, rank-1 rune prices, `WORKSHOP_COSTS` levels 1–3, recruit cost.
- No re-record of the refactor guard, the 50-campaign reference or the policy snapshot (none should move).
- No new mechanic (e.g. trading-post tier 3+, new materials, fast travel).

## 5. Verification

- `npx vitest run src/game/crafting.test.ts src/game/territory.test.ts src/game/tradingPost.test.ts` (whichever cover the constants changed; update tests that pin a changed value), then `npm test` through `runlog`; `npm run build`.
- The refactor guard green and unedited (part of `npm test`).
- The 50-campaign check: hash identical to `1e85d023…ed216` (C7); a difference means a change reached the early campaign: find it and gate it.
- The final kept state's `long` (100) run's `Kit at` lines meet C5, or three trials are recorded and the step has gone to the orchestrator.
- `npx vitest run src/engine/policies.test.ts` unchanged (no foe moved).

## 6. Completion criteria

- [ ] The binding constraint named in `log.md`.
- [ ] Each trial recorded (C8); the kept changes committed with their figures.
- [ ] C5 met on `long` (100) at every mark reached by 10+ campaigns, or the orchestrator has the three trials and has answered.
- [ ] `npm test` and `npm run build` pass; guard green; 50-campaign hash identical (C7).
- [ ] `levers.md`, `docs/reference/` and `bands.md` "Now" updated.
- [ ] The index's step 05 row: status and commits.

## 7. Execution record

### Round 1 (engineer, opus), 2026-11-29

- **Binding constraint** (`log.md` "Step 05"): at level 10 no campaign has a level 4 workshop; stone (the Old Quarry alone, a home site), the post's dearest-item buying rule and rare home visits hold the kit at tier 1. All three reach the early campaign.
- **Trial 1, kept:** `RESOURCE_YIELDS` 2 → 4 for the six `NEVER_SOLD` forge materials' outer sites (ironwood, which sells, stays 2). Test first: `src/game/territory.test.ts` "each yield their amount…" red, then green. Gated by workshop 4, not by the sites: `--near-source` keeps the far sites (59 of 500 `rl10` campaigns hold one), but no early campaign reaches workshop 4 (gold and crystal keep it at 3 or below). the 50-campaign hash `1e85d023…ed216` **identical**; 20 `rl10` campaigns from seed 1 `6d757e57…`, byte-identical to step 04's. `long`: kit lines unchanged, forging gold 400 → 459; `long-one`: 14 at 15 (12).
- **Trial 2, reverted, for step 06:** the Old Quarry 2 → 6. Mark 10 unmoved; `long-one` at 15 2.7–2.9; the 50-check moves (`723fd70b…`).
- **No third trial:** forge and temper costs act only from a level 4 workshop, so they cannot reach mark 10. C5 at 10 is handed to step 06 and the orchestrator (`log.md`).
- `forgeErrand`'s choice: the workshop is still raised before forging; the doc comment says why.
- Docs: `levers.md` gear bullet, `bands.md` "Now" (long line), `docs/reference/simulator.md` (a gear paragraph in the tuner section), `docs/reference/game.md` (the outer yields).
- Verification: `npx vitest run src/game/territory.test.ts` 26 passed; `npm test` runlog #306 (3069 passed, the guard green and unedited); `npm run build` #307 exit 0; `src/engine/policies.test.ts` 100 passed, unchanged.
- Measures: `yomi-measure` `s12-05-t1` and `s12-05-t2` (`long`, `long-one`, 100 each). Diagnostics with a scratch harness and scratch policy code, reverted, not in the tree.

### Review round 1 (reviewer opus): clean, three non-blocking fixes

- The gating wording (`docs/reference/simulator.md`, `levers.md`, this record): `--near-source` keeps the far sites (59 of 500 `rl10` campaigns hold an outer forge site); the gate is workshop 4, which no early campaign reaches. Reworded, and a caution added to step 06's hand-off (`log.md`, `06-early-figures.md`). Fixed.
- `log.md`: trial 2's walking home 152.1 corrected to 159.0. Fixed.
- `simulator.md`: "150 days" corrected to 161, and "a quarter of the long campaigns" to "24% of the long run's days". Fixed.
- The user's decision (feature record `460d98a`), that step 06 tries the Old Quarry 2 → 6 and buying the higher tier first and explains any C5 gap left, is written into the hand-off (`log.md`, `06-early-figures.md`).

The reviewer's gates: `npm test` #313 (after an unrelated flake in #308), build #309. After the fixes: `scripts/claudeMd.test.ts` and `src/game/territory.test.ts`, runlog #314, 43 passed.
