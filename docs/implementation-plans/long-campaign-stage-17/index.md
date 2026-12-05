# Implementation plan: long campaign, stage 17 (the kit and the economy)

The long campaign's simulated company takes the loot of each nest it beats and sells it at its next home visit (K1, the simulator's player; the early measures leave it). Only if the kit at 10 stays below 1.90 does a cheaper tier 2 run as a trial (E1, a game rule). The world map's monster row stops moving when the estimate arrives (M1). The foe hover names the armour class (U1), the estimate's hover splits its death figure into battles lost and won with a hero dead (U2), and that hover stays clear of the message line (U3). The final measures re-read stage 16's keep figures and the item 3 report-only figures.

**Source design:** [`docs/designs/long-campaign/stage-17-kit-and-economy.md`](../../designs/long-campaign/stage-17-kit-and-economy.md), committed at `83fbd7f` and approved by the user on 2026-12-05 at `a1372a1`. Feature record: [`docs/features/long-campaign-stage-17.md`](../../features/long-campaign-stage-17.md) (the orchestrator's). Previous stage: [stage 16's plan](../long-campaign-stage-16/index.md). History: [`log.md`](log.md). Written against `a1372a12` on branch `long-campaign-stage-17` (off main `919e99f`), in the worktree `/Users/ryan/personal/yomi-stage-17`.

## Decisions in force (the user, 2026-12-05)

- **Q1 (d):** K1 first. E1 runs as a trial **only if K1 is kept and `Kit at 10` mean stays below 1.90**.
- **Q2:** `one` at 156 with the loot is a follow-up for a later stage. The early measures (`--near-source`) keep their player, who leaves the loot.
- **Q3 (a):** the workshop at level 10 falling (about 0.8 in the prototype, 1.1 accepted) is accepted and reported. **K2 runs only on the user's request**, relayed by the orchestrator (step 03).
- **Q4 (a):** the hover splits the death figure; the button's label is unchanged.
- **Q5:** the target stays `Kit at 10` mean 2.0 (`long` 100, seed 1). `expectedKit` and its cells are unchanged.
- **Only the user changes a band or accepts an out-of-band figure.** A failed keep clause or any band leaving stops the step and goes to the user through the orchestrator.

## Decisions taken for the orchestrator

Each is a default the plan is written to. Where the design and the code disagree, the code wins.

1. **Any failed K1 clause is a stop, not a revert.** The user chose K1; a miss goes back to the user. The change is saved as a patch under `logs/s17-01/` and reverted, and the figures are committed.
2. **E1 keeps only on the user's yes.** Design §6.2 makes the user's agreement a keep clause. Step 02 measures, saves the patch, reverts, commits the figures and stops; the orchestrator relays the user's answer, and a yes re-applies the patch and records the guard.
3. **Seed 2 under K1.** A cost-line rise above 0.02 at 7 or 9 is read on seed 2: `long` 100 from seed 2 on the start tree and with K1. It is kept if seed 2's rise is 0.01 or less, and fails (a stop) otherwise. A Source of 40 to 42 is read on the same seed 2 pair. The design gives no seed 2 criterion for the Source, so that case is a stop for the orchestrator with both pairs of figures.
4. **The lost share in U2's hint is `heroLost − wonLost`, not `samples − wins`.** The design names `samples − wins` and also says "a stalled trial without a death counts in neither". Only `heroLost − wonLost` meets the second rule; both give 25% in S17-A7.
5. **A step that changes a sentence of the manual writes it in its own commit** (root `CLAUDE.md`: update the file in the commit that makes it wrong): U1's and U2's paragraphs, and E1's prices and post cost if kept. Step 10 checks them and retakes every screenshot at once, after all the scene changes.
6. **`countLoot` lives in `scripts/campaign/record.ts`**, as the design says (`countCost` and `countGeneration` are in `run.ts`).
7. **The final brief runs `standard` only if E1 or K2 moved the 50-campaign hash.** Otherwise the early bands are cited from stage 16 step 10, with the identical hash as the reason. The ring cells, FH18K, BCO12K and SG10 are cited, not re-run: they are fought in fixed kits and no battle rule changes (design §6.4).
8. **Steps 04 to 07 run no campaign simulation.** Step 06 (U2 touches `src/game/forecast.ts`) runs the 50-campaign check once. Any of 04 to 07 may run beside step 01, 02 or 03 only with the orchestrator's go-ahead (browser tests skew wall times). E1 (step 02) and U1/U2 (steps 05, 06) both edit `docs/manual/README.md`, so they never run at the same time.
9. **The wall times below are three times `CLAUDE.md`'s** (500 early campaigns about 8 min, 100 long about 10 min), as the orchestrator asked. Stage 16's actual times were far lower and are given beside them.

## Scope and shared constraints

- **In:** S17-R1 to S17-R10, S17-A1 to S17-A9, design §6's measurements and §7's play script. R3 (E1) and R4 (K2) are conditional (above).
- **Out:** design §2's Out list: the early bands' loot (Q2), wearing the loot, `expectedKit` and its cells, gold income and drops as game changes, the battle screen's Auto button, item 3's figures as tuning subjects. No band changes.
- **Environment.**
  - Work only in `/Users/ryan/personal/yomi-stage-17`, branch `long-campaign-stage-17`. Never run a simulation in another worktree.
  - `node_modules` is installed; if missing, `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci`.
  - Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` runs one file. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - `npm run build` before committing a step that touches `src/`.
  - `npm run test:browser` (or `-- -t <name>`) after any scene change, after reading `e2e/CLAUDE.md`. Steps 04 to 07 need it.
  - Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s17-NN-<role>" --timeout <seconds> -- <command>`, the timeout about twice the expected time (M).
- **Agents.** An engineer may spawn `yomi-measure` (simulator runs) and `yomi-asset-check` (no assets change in this stage) and no other agent.
- **Measurements** go through `yomi-measure`, in this worktree only, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never two simulations at once**, in any step or beside any other step. Batch a step's measures into one brief, in its task file's order. Logs go to `logs/s17-NN-*.txt` (git-ignored).
- **The prototype is a guide, not acceptance.** `logs/s17-design/` (git-ignored) holds the traces and the scratch copy: `trace.ts`, `trace.jsonl` (#1094), `trace2.ts`/`trace2.jsonl` (#1095), `proto/` (the `P_LOOT` flag in `scripts/campaign/run.ts`), `p-loot1-long.txt` (#1096), `p-loot1-one.txt` (#1097), `trace-loot.jsonl` (#1098), `an.py`. Read them; never import or commit them.
- **Determinism.** No step adds, drops or reorders a draw of the world RNG, the loot stream or a battle's RNG. `takeLoot` draws nothing (it moves `location.loot` into the baggage).
- **Versions.** `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27 (design §5.9). A change that would need either raised is a stop.
- **Skills to load** (each task file names its files): `.claude/skills/yomi-balance/` (`bands.md`, `guards.md`, `levers.md`, `running.md`) for measuring steps; `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md` for steps 02, 05, 06 and 10; `e2e/CLAUDE.md` and `src/scenes/CLAUDE.md` for steps 04 to 07 and 09.
- **Commits.** On `long-campaign-stage-17` once `npm test` passes, without pushing. Stage files by path. Messages read `Stage 17 step NN: <title>`, no attribution lines. A kept change is committed with its figures in the message. A reverted change leaves no code: its figures go in `log.md` and its patch under `logs/s17-NN/`. No step edits `docs/features/long-campaign-stage-17.md`.
- **Docs and caps.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong; step 10 writes the rest. `scripts/claudeMd.test.ts` caps the root `CLAUDE.md` at 16,000 bytes and each directory's `CLAUDE.md` and skill file at 8,000. At `a1372a12`: `levers.md` 7,987, `bands.md` 7,986, `src/game/CLAUDE.md` 7,965, `running.md` 6,449, `src/scenes/CLAUDE.md` 5,009, `scripts/CLAUDE.md` 2,255. An edit to the first three trims as much as it adds, moving detail to `docs/reference/`.

## Contracts

Task files copy each contract they produce or consume unchanged. "Existing" means at `a1372a12`. A step that changes a contract updates this index and every task file that copies it.

### K1. The loot (step 01; a simulator change)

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

### E1. The economy trial (step 02; a game rule, conditional)

- `src/game/tradingPost.ts`: `TIER_PRICE` from `{ 1: 1, 2: 2.5 }` to `{ 1: 1, 2: 2 }`; `TRADING_POST_COSTS[1]` from `{ gold: 40, stone: 15 }` to `{ gold: 40 }`.
- A steel longsword or bow costs 24, a steel staff 32, a steel crossbow 36, a steel wand 60 (grade 1).
- The manual (§ the trading post: "A second-tier item costs 2.5 times …", the Masterwork example "12 × 2.5 × 8 = 240"; the facilities table's "40 gold + 15 stone") and `docs/reference/game.md`'s statements of the two constants change in the keeping commit.

### K2. The replaced gear sold before 7b (step 03; only if the orchestrator directs)

- In `visitFacilities` (`scripts/campaign/facilities.ts`), the `sellAll()` that follows step 7b moves to just before it, so the gold of the gear replaced in 5 and 7 reaches the workshop, post, infirmary and Lodge (7b) before the tempering, runes, crafts and shrine (8).
- The doc comment's list and `scripts/CLAUDE.md`'s order line follow ("… tiers 1–2 bought, what was replaced sold, the buildings again …").

### M1. The monster row keeps its place (step 04)

In `src/scenes/WorldScene.ts`:

```ts
/** The width of the widest Auto-resolve label: the monster row is laid out for it, so the buttons before it never move as the estimate arrives. */
private static readonly AUTO_ROW_W = WorldScene.footerWidth(forecastLabel({ samples: 1, wins: 1, heroLost: 1, stalled: 0, fallen: [1] }, false))
```

- The label is "Auto-resolve (win >95%, a hero dies >95%)" (41 letters, 434 px). Step 06 adds `wonLost: 1` to this literal.
- `layout` centres the monster row (`this.buttons`: Scout, Wait, Attack, Auto-resolve) as if the Auto-resolve button were `AUTO_ROW_W` wide. Scout, Wait and Attack sit where that places them; the Auto-resolve button keeps its own width (`footerWidth(label)`) with its left edge where the reserved slot begins. The other rows are laid out as today.
- `setAutoLabel` still resizes the button and calls `layout`; `layoutForecastTip` still reads the button's own x.
- The World probe's existing `buttons.scout`, `wait`, `attack`, `autoResolve` (`ButtonProbe`) are what the tests read.

### U1. Armour class on the foe hover (step 05)

- `foeInfoLines(unit: UnitSnapshot, now: Pick<CombatantStats, 'ac' | 'resistance'> = unit): string[]` (`src/scenes/foeInfo.ts`) returns `[unit.name, <armour line>, …the existing lines]`, where `<armour line>` is `Armour class ${now.ac}, resistance ${now.resistance}` when `now.resistance > 0`, else `Armour class ${now.ac}`. The scene passes `statsIn(units, foe)` as `now`, so statuses and auras show (the snapshot's own `ac` is the base). It never returns `[]`; the doc comment says so.
- The Battle probe's `foeInfo` lists the lines (existing). `e2e/debug.test.ts` waits for `foeInfo.length === 3` at about line 199; that becomes 4.
- The manual's §5 "Monsters' special attacks", "Hover over a monster" paragraph: the panel opens with the armour class and the resistance, so every monster has one; "so even a monster with no special attack has a panel" goes.

### U2. The hover splits the death figure (step 06)

In `src/game/forecast.ts`:

```ts
export interface Forecast {
  samples: number
  wins: number
  heroLost: number
  /** Samples the player's side won with at least one player-side unit at hp <= 0 (a subset of `wins` and of `heroLost`). */
  wonLost: number
  stalled: number
  fallen: number[]
}
```

- Counted wherever a sample's result is tallied (`Forecaster.record`, and `sampleByHand`'s tally): a won sample with a hero at hp 0 or less adds 1. No sample's play changes.
- `forecastLabel` is unchanged.
- `forecastHint`: when `heroLost > 0` and both `heroLost − wonLost > 0` and `wonLost > 0`, it puts ` (the <forecastFigure(heroLost − wonLost, samples)> lost, and <forecastFigure(wonLost, samples)> won with a hero dead)` directly after `a hero dies in <about(heroLost)>`, before the named heroes. Otherwise the hint is as today, word for word.
- **Example (S17-A7):** `{ samples: 40, wins: 30, heroLost: 38, wonLost: 28, stalled: 0, fallen: [24, 10, 6] }` with names `['Aldric', 'Brenna', 'Corin']` gives `Estimate from 40 trial battles with the AI playing your side: it wins about 75% of them, and a hero dies in about 95% (the 25% lost, and 70% won with a hero dead): Aldric about 60%, Brenna about 25%, Corin about 15%; 1.0 heroes lost on average. Your own play may do better.`
- The estimate fixture (`src/game/forecast.test.ts`, "the estimate fixture") gains `wonLost` in every entry's `forecast`; no `samples`, `wins`, `heroLost`, `stalled`, `fallen` or `logs` changes.
- M1's `AUTO_ROW_W` literal gains `wonLost: 1`.
- The manual's §5 "Auto-resolve", "The estimate" paragraph: the death figure includes every battle lost, and the hover says how much of it is lost and how much won with a hero dead.

### U3. The hover clear of the message line (step 07)

- In `WorldScene.layoutForecastTip`: with `y` the hover's top as today (`button.y − BUTTON_H / 2 − 8 − height`), when `this.messageText.text` is not empty, `y = Math.min(y, this.messageText.getBounds().top − 8 − height)`. The x is unchanged.
- The World probe (`src/testHook.ts`, `WorldProbe`) gains `messageRect: Rect | null`: the message text's box on screen (top-left and size), null while it is empty. The existing `forecastTip: Rect | null` is the hover's box.

### K. Keep rules (design §6.2)

"The Source" is `Beat the Source` of `long` (100). "The first vanguard at T" is the `First vanguard:` line's rate at T; "the cost line at T" is the first figure at T of `First vanguard's cost:`. The start figures are stage 16 step 10's on `long` 100, seed 1 (R).

| Change | Measured on | Kept when |
| --- | --- | --- |
| K1 (step 01) | the start (`a1372a12`; R's stage 16 column) | `Kit at 10` mean rises by **at least 0.15** (to 1.80 or more); the Source at least 40 (40 to 42: seed 2, decision 3); the first vanguard at 7, 9 and 20 each no more than 0.02 below 0.99, 0.96, 0.85; the cost line at 7 and 9 rises by no more than 0.02 (above: seed 2, kept if seed 2's rise is at most 0.01); out of days at most 5 of 100; the 50-campaign hash identical and the refactor guard untouched. **Any failure is a stop (decision 1).** The target 2.0 is met at 1.95 or more |
| E1 (step 02) | K1's kept state | `Kit at 10` mean rises by **at least 0.10**; stage 16's figures hold as in K1 (against K1's start figures); `one`, `company`, `rl10`, the days and the heroes dead in band; **and the user agrees** (decision 2) |
| K2 (step 03) | the kept state before it | the workshop at level 10 rises to **1.1 or more**; `Kit at 10` mean falls by no more than 0.03; stage 16's figures hold as in K1; if the hash moved, `one`, `company`, `rl10`, the days and the heroes dead in band |

Reported, not kept on (K1): the workshop at level 10 (accepted 1.1; prototype 0.8, Q3) and at the end, runes worn at 10, `Kit at 15`, the post at the end, days, heroes dead, recruits, gold by source, the loot line, `At the Source at 20`.

### G. The guard regime

| Steps | Refactor guard (`scripts/simulate.test.ts`, `describe('the refactor guard')`) | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| start | green | `459aaf7189902618042466d9470efeab113ecbc987d3ce434caa5e9cde1fa913` (stage 16 step 02; 21 of 50, 257 days) | green; green |
| 01 (K1) | **unedited** (its campaigns are `--near-source`) | **identical** | unedited |
| 02 (E1) | may move; if kept, **re-recorded in step 02** (`GUARD_RECORDS`, `GUARD_EVENTS_SHA256`, old and new figures and the reason in the doc comment above `GUARD_RECORDS`) | expected to move; a kept E1 sets a **new reference** in `log.md` | unedited (prices reach no battle in them); a failure is a stop |
| 03 (K2) | may move (the visit order is not gated); re-recorded only if kept | as the guard | unedited |
| 04, 05, 07 | unedited, green | identical (no check needed: scene files only) | unedited |
| 06 (U2) | unedited, green | identical (run once) | fixture gains `wonLost` only |
| 08, 09, 10 | unedited, green | identical to the last reference | unedited |

The 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

### M. Measure briefs and expected wall times

Expected times are **three times `CLAUDE.md`'s** (decision 9): `one` and `company` (500) 24 min each; `rl10` (500; not in `CLAUDE.md`, twice `one`'s on stage 16) 48 min; `long` (100) 30 min; `long` 500 150 min a seed; `long --waiting` (100) 60 min; the 50-campaign check 2 min. Stage 16 step 10's actual times: `one` 170 s, `company` 180 s, `rl10` 339 s, `long` 100 about 4 min, `long` 500 about 15 min, cells 7 to 18 s. The loot lengthens long campaigns about 4%.

| Brief | Measures (in order) | Expected |
| --- | --- | --- |
| **K1** (step 01) | the 50-campaign check; `long` (100, seed 1); if decision 3 applies, `long` (100, seed 2) on the start tree, then with K1 | 32 min (92 with seed 2) |
| **E1** (step 02) | the 50-campaign check; `long` (100, seed 1); `one`; `company`; `rl10` (500, seed 1) | 2 h 10 min |
| **K2** (step 03) | the 50-campaign check; `long` (100, seed 1); `one`, `company`, `rl10` only if the hash moved | 32 min (2 h 10 min) |
| **final** (step 08) | the 50-campaign check; `standard` only if the hash is not `459aaf71…a913`; `long` (100, seed 1); `long` 500 seed 1 and seed 2 (`--log none`, detached); `long --waiting` (100, seed 1) | about 7 h (8.5 h with `standard`) |

A run past its expected time is noted; past twice it is a stop.

### R. The stage's readings (`long` 100, seed 1, unless marked)

| Reading | Stage 16 final (step 10) | Kind |
| --- | --- | --- |
| `Kit at 10` main-hand mean (fighter, archer, mage; campaigns) | 1.65 (1.60, 1.71, 1.62; 65) | **K1's subject**; target 2.0 |
| The Source of 100 (out of days); `At the Source at 20` (fought, ready) | 43 (0); 45, 44 | keep (K1) |
| The first vanguard at 7, 9, 20 | 0.99 (743), 0.96 (605), 0.85 (40) | keep (K1) |
| The cost line at 7, 9 (won with a hero dead; heroes a won battle) | 0.10, 0.15; 0.13, 0.21 | keep (K1, first figure) |
| `Kit at 15` | 2.5, 2.3, 2.3 | report |
| Workshop at level 10; at the end | 1.2; 2.7 | report (Q3; K2's subject if run) |
| Runes worn at 10 | 0.4, 0.7, 0.5 (design trace) | report |
| Post at the end | 3.1 (design trace) | report |
| Days; heroes dead; recruits | 1,083; 6.5; 20.2 | report (item 3) |
| Gold by source (sites, market, routes, sales) | 864, 229, 195, 1,933 (design trace) | report |
| The loot line | — | report (new) |
| The Source of 500, seeds 1 and 2 (out of days; fought at 20) | 189 (12; 221), 199 (6; 242) | report (item 3; step 08 only) |
| FH18K 246, BCO12K 231 (below 300); ten ring cells above 475; SG10 1 | stage 16 step 10 | item 3: **cited** (cannot move; decision 7) |
| Waiting check | 2.5 against 0.8 | holds (step 08) |

### The bands (the user's; `bands.md`)

`one` 215 to 250 (234); `company` 220 to 260 (234); `rl10` 370 to 420 (382); days (`one`) 243 to 297 (262); heroes dead (`one`) at most 2.0 (1.0); GR3 at least 470; BC3/BC4/BC5 400–470/430–490/420–490 (BC5 494 accepted); SN5, SP5 410–480; SG7 0 within 40; SG10 above 2 (1 accepted).

## Stop rules (any measuring step)

Stop and bring the figures to the orchestrator when any of the following happens. Leave the tree clean first: save a change not yet kept as a patch under `logs/s17-NN/`, revert it, and commit the figures (`log.md`, the task file, this index).

- Any K1 clause fails (decision 1), or the seed 2 Source case of decision 3.
- E1's measured clauses are read (met or not): E1 always ends on the user's decision (decision 2).
- A K2 clause fails.
- **A band is pushed:** `one` outside 215 to 250, `company` outside 220 to 260, days outside 243 to 297, heroes dead above 2.0, `rl10` outside 370 to 420. Report it; do not tune it and do not accept it.
- A run fails, or exceeds twice its expected time (M).
- An early run (`one`, `company`, `rl10`) shows campaigns `out of days`.
- The 50-campaign hash moves where G says identical, or differs from the last reference after a revert.
- A change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised.
- The policy snapshot or the estimate fixture's samples fail.

A `long` run with more than 5 of 100 out of days is a K1 failure in step 01 and a flag elsewhere; a `long` 500 run past its expected time is a flag.

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Expected | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [The loot](01-loot.md) | K1 (S17-R1, R2; A1 to A3); the K1 brief; K1's rule | — | opus / opus | 2 to 3 h (+1 h with seed 2) | done (kept; Kit at 10 1.97, so 02 skipped; `f0b72261`) |
| 02 | [Trial: the economy (conditional)](02-trial-economy.md) | E1 (S17-R3, A4) only if K1 kept and `Kit at 10` < 1.90; the E1 brief; the user's decision | 01 | opus / opus | 0, or 3.5 to 4.5 h | skipped (K1's Kit at 10 is 1.97, not below 1.90) |
| 03 | [Trial: the visit's order (only if the orchestrator directs)](03-trial-visit-order.md) | K2 (S17-R4) on the user's request; else `skipped` | 01 (and 02) | opus / opus | 0, or 1.5 to 3.5 h | skipped (the user accepted the workshop figure under Q3 (a); K2 runs only on the user's request) |
| 04 | [The monster row keeps its place](04-button-row.md) | M1 (S17-R5, A5); browser tests | — | sonnet / opus | 2 to 3 h | done (`a1e7d2a3`) |
| 05 | [Armour class on the foe hover](05-foe-armour-class.md) | U1 (S17-R6, A6); manual sentence; browser tests | — | sonnet / opus | 1 to 2 h | done (d20258cd) |
| 06 | [The hover splits the death figure](06-death-split.md) | U2 (S17-R7, A7); fixture field; manual sentence; 50-campaign check | 04 | sonnet / opus | 2 to 3 h | done (f4605c5c, e45b5a6e) |
| 07 | [The hover clear of the message line](07-hover-clear.md) | U3 (S17-R8, A8); probe; browser tests | 04 | sonnet / opus | 1.5 to 2.5 h | done (4e65d3ef, f6d63095) |
| 08 | [The final measures](08-final-measures.md) | the final brief; R re-read; item 3; `bands.md` "Now" (S17-R9, A9) | 01, 02, 03, 06 | sonnet / opus | 8 to 10 h (runs about 7) | done (6865fe97) |
| 09 | [The play script](09-play.md) | design §7's five sections; notes in `log.md` | 04 to 07 | opus / opus | 2 to 3 h | done (95866804) |
| 10 | [Document](10-document.md) | reference docs, balance skill, CLAUDE.md lines, manual checked and screenshots retaken, design's implementation notes, stages index (S17-R10) | 08, 09 | sonnet / opus | 2.5 to 3.5 h | done (`Stage 17 step 10: document`) |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons. Expected times cover the engineer and one review round, with M's (tripled) run times.

**Player-facing steps** (need `npm run test:browser` for the affected e2e files): 04 (`e2e/debug.test.ts`, `e2e/world.test.ts`), 05 (`e2e/debug.test.ts`, `e2e/battle.test.ts`), 06 (`e2e/world.test.ts`, `e2e/battle.test.ts` where they read the hint), 07 (`e2e/world.test.ts`).

**Conditional steps:** 02 is `skipped` if K1 is not kept or `Kit at 10` is 1.90 or more (unless the orchestrator directs it). 03 is `skipped` unless the orchestrator directs it on the user's request.

## Execution order

01 → (02) → (03) → 04 → 05 → 06 → 07 → 08 → 09 → 10.

- **The measuring chain is strictly sequential:** 01, 02, 03, 08. Each measures on the kept state of the one before; simulations never run together.
- **04 to 07** run no campaign simulation but step 06's 50-campaign check. They may run before or beside 01 to 03 with the orchestrator's go-ahead (decision 8), never beside step 02 for 05 and 06 (the manual), and never beside a simulation for 06's check. 06 and 07 follow 04 (the same `WorldScene` code and `AUTO_ROW_W`).
- **09** may run beside 08 if the orchestrator accepts the noise in 08's wall times; the default is after 08.
- **Checkpoints to the orchestrator:** the end of 01 (its table, and whether 02 runs), the end of 02 (always the user's), the end of 03, every stop rule.

## Requirement map

| Design item | Steps |
| --- | --- |
| S17-R1 the loot in the long campaign only (A1, A3) | 01 |
| S17-R2 the record's fields and the line (A1) | 01 |
| S17-R3 trial E1 (A4) | 02 (conditional) |
| S17-R4 trial K2 | 03 (only if directed) |
| S17-R5 the row keeps its place (A5) | 04 |
| S17-R6 armour class on the hover (A6) | 05 |
| S17-R7 `wonLost` and the hint (A7) | 06 |
| S17-R8 the hover above the message (A8) | 07 |
| S17-R9 bands, guard, hash, stage 16's figures (A2, A9) | 01, 02, 03 (measured), 08 (final) |
| S17-R10 the docs | each step its own lines; 10 the rest |
| §6.3 the order of measuring | 01 (items 1, 3); 06 (2); 03 (4); 02 (5); 08 (6) |
| §6.4 item 3, re-read | 08 |
| §7 the play script | 09 |
| §5.9 versions unchanged | every step |

Every S17-R and S17-A item maps to a step.

## Completion criteria

- `npm test` and `npm run build` pass; `npm run test:browser` passes after steps 04 to 07.
- K1 is kept, or the user decided otherwise. E1 and K2 are kept, reverted or skipped by their rules, with figures in `log.md`; a reverted change leaves no code.
- `one`, `company`, `rl10`, the days and the heroes dead are in band (cited from the identical hash, or re-measured), or the user decided otherwise.
- The refactor guard and the 50-campaign reference are green and identical to the last reference in `log.md`; the policy snapshot is green.
- R is re-read on the final runs, item 3 reported against stage 16's figures.
- The docs, the manual and its screenshots are current; the design's Implementation notes (with the play notes) are written, and the stages index shows stage 17 done.

## Open questions

None blocks. The user's answers to Q1 to Q5 are in force; the orchestrator's defaults are decisions 1 to 9. Departures from the design, for the orchestrator:

- U2's lost share is `heroLost − wonLost` (decision 4).
- The seed 2 Source case is a stop, as the design gives no criterion (decision 3).
- E1, if its clauses are met, still stops for the user's agreement (decision 2; the design's own clause).

## For implementers

When you start or finish a step, update its status and commits in the task table above. Record evidence in your task file's "Execution record": commands and their output, `runlog` IDs, the guard's result, the 50-campaign hash and the figures. Record deviations and blockers there too. Anything the plan as a whole accumulates (measurements, trials, hashes, review summaries) goes in [`log.md`](log.md). Keep this index short; every implementer reads it.
