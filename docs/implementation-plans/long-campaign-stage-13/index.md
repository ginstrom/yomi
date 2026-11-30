# Implementation plan: long campaign, stage 13 (economy, healing and exploration)

Five changes from stage 12's play script: the trading post sells the home materials for gold; tier 2 is sold from post level 3; rune drops leave out Mind without a caster, and the post exchanges runes two for one; a day's rest heals a share of maximum hit points; the post sells rumours of the nearest unseen nest. The simulator uses each the way a player would, and the early figures are held in their bands with stage 12's levers.

**Source design:** [`docs/designs/long-campaign/stage-13-economy-healing-exploration.md`](../../designs/long-campaign/stage-13-economy-healing-exploration.md), approved by the user with its defaults Q1 to Q8 (feature record, 2026-11-29: one stage; buying at 3 gold; tier 2 from post 3; matched drops and the exchange; rest a tenth, dressings a fifth; rumours only at 10 gold; the buy errand kept only if measured to help; the bands held, stop and ask past a 69 hit point Horror). Feature record: [`docs/features/long-campaign-stage-13.md`](../../features/long-campaign-stage-13.md). Previous stage: [stage 12's plan](../long-campaign-stage-12/index.md). History: [`log.md`](log.md). Written against `c3c223f` on branch `long-campaign-stage-13` (off main `ef35971`), in the worktree `/Users/ryan/personal/yomi-stage-13`.

## Decisions taken for the orchestrator

The design first, then the code (the code wins). Each is a default the plan is written for; the questions are listed at the end.

1. **Order: the rules that move nothing first.** The design's step 2 to 5 order (materials, tier 2, runes, rest, rumours) is kept for the measured change sets, but the post's new trades (materials, the exchange, rumours) and their screen come first, in steps 02 and 03. The simulator never calls them until step 04, so they leave the refactor guard green and the 50-campaign hash identical. Play moves from step 04.
2. **The refactor guard in steps 04 to 06.** The design re-records it once, in the retune step, and has the steps before it report the moved hash. The guard is a test in `npm test`, which must pass before every commit. So step 04's first commit puts the guard's `it` under `it.skip`, with a comment naming step 07. Steps 04 to 06 record each kept change's 50-campaign hash in `log.md`, and step 07 re-records the fixture and restores the `it` (C7). *(For the orchestrator, O1.)*
3. **Where the new constants live.** `POST_MATERIALS`, `MATERIAL_PRICE` and the refusal suffix `postSellsNote` go in `buildings.ts`, beside `canAfford` and `describeCost`, not `tradingPost.ts`. Every refusal that needs the suffix (`encampment.ts`, `guildHall.ts`, `buildings.ts`'s Lodge) already imports `buildings.ts`, so no new import edge is added to the cycles `src/game/CLAUDE.md` warns of. `loot.ts`'s `hasCaster` (C1) adds two edges, to `guildHall.ts` and `src/character/perks.ts`, called inside functions only. `buyMaterial*` and the exchange go in `tradingPost.ts`, as the design says. Rumours go in a new `rumours.ts`: it needs `atEncampment` and `spend`, and `vision.ts` is loaded by `worldMap.ts`.
4. **The order of a won battle (design §5.3).** Both callers roll runes **after `rewardVictory` buries the fallen**, so a caster who fell in the battle no longer counts. `BattleScene.endBattle` moves its `takeRunes` after `rewardVictory`. The simulator's `fightAt` moves `takeRunes` up to directly after `rewardVictory`, before `autoAdvance`, so a hero's level-up never counts as a caster before the roll in either caller. With a caster the draws are the same, because the loot stream is its own.
5. **A record field the design's targets need.** §6's "Mind runes found while no caster" has no record field. Step 01 adds `mindRunesUncast` (C1), with `hasCaster` in `loot.ts`.
6. **Trial C's reading (design Q7).** A buy errand that "lifts `Kit at 10` by at least 0.2" is read on `long` (100, seed 1). The mean of the three roles' main-hand tiers on the `Kit at 10` line must rise by at least 0.2 against the same run without C, and no role may fall. Its "days in band after the healing change" is checked in step 07, where dropping C is the first offset for days above 297. *(For the user, U1.)*
7. **Trial B's trigger (design §5.6).** It runs if, after (b), `long`'s gold on gear is below step 01's figure, or the `Kit at 10` mean tier is not above step 01's. It is kept if its `Kit at 10` mean beats (b)'s. On a tie the simpler trial A stays.
8. **The tuning rules from stages 11 and 12.** Each offset is one change, measured and recorded with its effect. There are at most **three trials a pushed band**, then the step stops and reports to the orchestrator with the figures. **Only the user changes a band or accepts an out-of-band figure.** *(For the user, U3.)*
9. **Levers the design lists that move cells.** The Blight Horror's hit points move `sg7` and `sg10`: both are 0, and more hit points cannot raise them. So step 07 re-measures those two cells whenever it moves the Horror. Ring 7's and 9's counts move the sweep's threat 7 and 9 cells, which step 07 re-measures if it uses them. `FOE_HP_PER_LEVEL` moves every cell, against S13-A9's "cells unchanged", so it is a stop-and-ask lever. *(For the user, U2.)*
10. **"Buy what is short"** (design §5.1, optional) is included in step 03, built on `shortfall` (C2).
11. **The play script** is walked by an agent driving the dev build in headless Chromium (Playwright, `?seed=42`, the debug console), as stage 12 step 09 was. Each note is marked observed or inferred.
12. **Versions.** `SAVE_VERSION` stays 36 and `LOG_SCHEMA_VERSION` 27 (design §5.7). A step that would change a saved shape stops and reports instead.

## Scope and shared constraints

- **In:** S13-R1 to S13-R10 and S13-A1 to S13-A10, the design's §6 measurements and §7 play script, and its "Done when". **Out:** design §2's Out list, including new sites, changed upgrade costs, rations, watchtower changes, track A and B items, and hero-side levers.
- **Environment.** The worktree has no `node_modules`. **Step 01's engineer runs `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first.** Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-13`. Other agents work in `/Users/ryan/personal/yomi` and `/Users/ryan/personal/yomi-play-ui`: never touch them, and never run a simulation there.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit. Use `npx vitest run <file>` for one file. Run `npm run build` before committing a step that touches `src/`.
  - Run `npm run test:browser` (or `-- -t <name>`) after any scene or e2e change, after reading `e2e/CLAUDE.md`. The manual's screenshots are retaken in step 10 with `npm run manual:screenshots`.
  - Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, by the measure names of `.claude/skills/yomi-balance/bands.md`, and **never two simulations at once**, in any step or beside any other step. Batch each trial's measures into one brief, in the order the task file gives. Expected wall times are in C9.
- **The refactor guard and the 50-campaign check** follow C7. Shape and commands: `.claude/skills/yomi-balance/guards.md`. The 50-campaign check:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Determinism.** No step adds, drops or reorders a draw of the world RNG or a battle's RNG. A rumour draws nothing. R4 keeps one draw a rune kind (C4). New record fields draw nothing.
- **Refusals.** Every new action returns its refusal or null (or C2's result), and checks everything before it changes anything.
- **Import cycles.** Nothing calls across the cycles at module load (`src/game/CLAUDE.md`). The new edges are `rumours.ts`'s own imports and `loot.ts`'s to `guildHall.ts` and `perks.ts` (decision 3).
- **Skills to load** (named per task file): `.claude/skills/yomi-balance/` (`bands.md`, `guards.md`, `levers.md`, `running.md`) for every measuring or tuning step; `.claude/skills/yomi-add-content/` for a new module or debug command where it applies; `.claude/skills/yomi-manual/` (step 10).
- **Commits.** Commit on `long-campaign-stage-13` once `npm test` passes, without pushing. Stage files by path. Messages read "Stage 13 step NN: <title>", with no attribution lines. A kept trial is committed with its figures in the message. A trial not kept is reverted and recorded in `log.md`.
- **Docs.** Each step fixes the CLAUDE.md, `.claude/` and `docs/reference/` lines its change makes wrong. Step 10 writes the rest. Caps (`scripts/claudeMd.test.ts`): 16,000 bytes for the root file, 8,000 for each directory's `CLAUDE.md` and each skill file. `src/game/CLAUDE.md` is at 7,804 and `bands.md` at **7,996**: an edit there must trim as much as it adds, moving history to `docs/reference/game.md`.

## Contracts

Task files copy each contract they produce or consume unchanged. "Existing" means at `c3c223f`. The constants are the design's; step 07 may change `MATERIAL_PRICE`, `TIER_TWO_LEVEL` or `REST_SHARE` as offsets, and records the values in force in `log.md`, which step 10 documents. A step that changes a contract updates this index and every task file that copies it.

### C1. Record fields and summary lines (step 01; read by every measuring step)

- `CampaignRecord` (`scripts/simulate.ts`) gains four numbers, set in `startCampaign` to 0:
  - `goldOnMaterials`: gold spent buying `POST_MATERIALS` at the post. It is 0 until step 04.
  - `runesExchanged`: exchanges made at the post. It is 0 until step 05.
  - `goldAtEnd`: the stock's gold when the campaign ends (`finishCampaign`).
  - `mindRunesUncast`: Mind runes taken as loot while `hasCaster(game)` is false, read just after the roll (in step 01 the roll is still after `autoAdvance`; step 05 moves it to just after `rewardVictory`, decision 4).
- `Trade` gains `goldOnMaterials` and `runesExchanged` (0 until steps 04 and 05). `carryOut`'s `'hall'` adds them to the record.
- `CampaignSummary` gains `avgGoldOnMaterials`, `avgRunesExchanged`, `avgGoldAtEnd` and `avgMindRunesUncast`.
- `src/game/loot.ts` gains `hasCaster(game: GameState): boolean`: some hero of `company(game)` (`guildHall.ts`: the parties and the reserves) has `knownSpells(hero).length > 0` (`src/character/perks.ts`).
- Printed directly after the `Tier-2 items bought:` line, N and G with `toFixed(0)`, M and K with `toFixed(1)`:

  ```
  Materials bought: <N> gold a campaign; runes exchanged: <M> a campaign
  Gold at the end: <G> a campaign; Mind runes found with no caster: <K> a campaign
  ```
- `running.md`'s "Which line carries each figure" names both lines.

### C2. The post's new trades (step 02; used by steps 03, 04, 05)

**In `src/game/buildings.ts`:**
- `POST_MATERIALS: readonly Material[]`, set to `['iron', 'timber', 'peat', 'silver', 'stone', 'salt', 'copper', 'crystal']`.
- `MATERIAL_PRICE = 3`.
- `shortfall(stock: Stock, cost: Stock): Stock`: each material of `cost` that `stock` lacks, by how much, gold included. It is empty when the stock affords the cost.
- `postSellsNote(stock: Stock, cost: Stock): string`. It returns `''` when no material of `POST_MATERIALS` is short. Otherwise it returns `' The trading post sells <list> at <MATERIAL_PRICE> gold a unit.'`, with the short ones named by `materialName` in `cost`'s order and joined "a", "a and b", "a, b and c".
- The note is appended to three refusals: the encampment's `facilityRefusal` (`encampment.ts`), `upgradeGuildHall`'s (`guildHall.ts`) and `raiseLodge`'s (`buildings.ts`). No other refusal gets it, and `improveRefusal` in the field never does. Example: `It costs 40 gold, 15 stone, more than the stock holds. The trading post sells stone at 3 gold a unit.`

**In `src/game/tradingPost.ts`** (`notHere` is the existing `The trading post is at <encampment>.`):
- `buyMaterialRefusal(game, party, material: Material, amount: number): string | null` checks, in order:
  1. away: `notHere`;
  2. `material` not in `POST_MATERIALS`: `The trading post does not sell <materialName>.`;
  3. `amount` not an integer of at least 1: `Buy a whole number of at least 1.`;
  4. gold below `MATERIAL_PRICE × amount`: `It costs <N> gold, more than the stock holds.`
- `buyMaterial(game, party, material, amount): string | null` spends the gold and adds the material to the stock. No time passes. Partners' goods keep `buyGoodRefusal` and `buyGood`, unchanged.
- `EXCHANGE_GOLD_PER_RANK = 5`.
- `exchangeRuneRefusal(game, party, give: readonly [RuneKey, RuneKey], take: RuneId): string | null` checks, in order:
  1. away: `notHere`;
  2. ranks differ: `Exchange two runes of the same rank.`;
  3. a rune not held, counting a key named twice as two: `The pouch holds no <runeLabel>.` or `The pouch holds only one <runeLabel>.` (a malformed key is named by its raw text);
  4. `take` not in `SHOP_RUNES`: `The trading post trades for Ember, Rime, Storm, Stone, Wind or Life.`;
  5. gold below `EXCHANGE_GOLD_PER_RANK × rank`: `It costs <N> gold, more than the stock holds.`
- `exchangeRunes(game, party, give, take): string | null` takes both runes from the pouch, adds `runeKey(take, rank)` and spends the gold. It works from post level 1.

**New `src/game/rumours.ts`:**
- `RUMOUR_GOLD = 10`.
- `interface Rumour { location: MonsterLocation; words: string }`.
- `rumourTarget(world: WorldState): MonsterLocation | null`: the location of kind `'monsters'`, not the Source (`source` unset, id not `SOURCE_ID`) and not in `world.sighted`, nearest the encampment by `hexDistance`. Ties go by `world.locations` order. It returns null when there is none.
- `rumourRefusal(game, party): string | null` checks, in order:
  1. away: `The trading post is at <encampment>.`;
  2. no target: `Travellers know of no nest you have not found.`;
  3. gold below `RUMOUR_GOLD`: `A rumour costs 10 gold, more than the stock holds.`
- `hearRumour(game, party): Rumour | string` returns the refusal, or spends the gold, pushes the location's id to `world.sighted`, and sets `world.seen` at its hex to `world.blight` there. It returns the location and its words: `Travellers tell of a Goblin Brood (threat 2), 14 hexes north-east of <encampment>.` That is the name with its article (`withArticle`), the threat, `hexDistance` hexes, and one of the six hex directions nearest the offset (east, north-east, north-west, west, south-west, south-east). It draws no RNG, passes no time and emits no `WorldEvent`.

### C3. The simulator buys materials (step 04; read by step 07)

In `scripts/simulate.ts`:
- `purchasable(world: WorldState, cost: Stock): number | null`: the gold the cost needs, which is `cost.gold` plus `MATERIAL_PRICE` × the shortfall of each `POST_MATERIALS` material. It is null when a material outside `POST_MATERIALS` is short. Affordable means the figure is at most the stock's gold.
- `buyAndRaise(game, party, cost: Stock | null, raise: () => string | null, trade: Trade): string | null`. When `cost` is null or `purchasable` refuses, it returns a refusal and changes nothing. Otherwise it buys the shortfall (`buyMaterial`), adds the gold to `trade.goldOnMaterials`, and returns `raise()`.
- **Trial A:** every building step of the home visit raises through `buyAndRaise`, in today's order. That is the hall in `visitGuildHall` (which gains a last parameter `trade: Pick<Trade, 'goldOnMaterials'>`; `carryOut`'s `'hall'` passes one and adds its gold to `record.goldOnMaterials`), the post, workshop and infirmary in (5), the Lodge in (5), and the shrine in (8). `hallErrand` reads `purchasable` in place of `canAfford` for the hall's next level. `materialNeeds`' selling is unchanged.
- **Trial B** (decision 7): (5) raises the post with buying only up to `TIER_TWO_LEVEL`. The other buildings in (5) raise from the stock alone. A new step 7b, after (7), raises the rest with buying.
- **Trial C:** `buyErrand(game: GameState, party: Expedition): boolean` is true when the post, raised by buying if need be, sells a higher tier of every member's main-hand family than the one worn, and `purchasable` gold pays for the raise plus tier 2 grade 1 of each. It sits in `decide`'s `errand()` after `hallErrand`, under `world.threatened.length === 0`.
- `TIER_TWO_LEVEL` (`tradingPost.ts`) becomes **3**.

### C4. Runes matched to the company (step 05)

- `rollRunes(threat, encounter, rng, kinds: readonly RuneId[] = RUNE_IDS)`. `runeKind` draws `kinds[Math.floor(rng() * kinds.length)]` where it drew from `RUNE_IDS`. That is still one draw, so with `RUNE_IDS` every result is as before.
- `usableRunes(game: GameState): readonly RuneId[]` in `loot.ts` is `RUNE_IDS` without `'mind'` when `!hasCaster(game)` (C1), else `RUNE_IDS`.
- `takeRunes(game, threat, encounter, battleSeed)` keeps its signature and passes `usableRunes(game)`. Its doc comment states the order of decision 4: both callers roll after `rewardVictory`.
- **The exchange policy:** `exchangeForSockets(game, party): { exchanged: number; gold: number }` in `scripts/simulate.ts`, called in `runecraftGear` after its no-workshop return and before fusing (with no workshop nothing is embedded, so no socket wants a rune). `runecraftGear`'s return gains `exchanged`.
  - For each empty socket the pouch cannot fill, members in order and slots in `WORN_SLOTS` order, the wanted kind is the first of `RUNE_ORDER[slotClass]` that `runeFits`.
  - It is met by `exchangeRunes` from two held runes of one rank whose kinds are in `UNUSED_RUNES` (rime, venom, acid, wind, mind and dawn: `RUNE_IDS` in no `RUNE_ORDER` list). The highest rank goes first, while `exchangeRuneRefusal` allows.
  - `Trade.runesExchanged` and `record.runesExchanged` count the exchanges, and the gold goes to `goldOnRunes`.

### C5. Rest scaled to maximum hit points (step 06)

- In `src/game/infirmary.ts`:
  - `REST_SHARE = 10` and `DRESSING_SHARE = 5`.
  - `naturalHealing(member: Character): number` is `Math.max(1, Math.ceil(maxHp(member) / REST_SHARE))`.
  - `restHealing(world, party, member)` is unchanged at the encampment (a third at infirmary 1, all from 2). Elsewhere it is `Math.max(1, Math.ceil(maxHp / DRESSING_SHARE))` from infirmary 3, else `naturalHealing(member)`.
- `NATURAL_HEALING_PER_DAY` and `FIELD_DRESSING_PER_DAY` are removed, with `camp.ts`'s re-export. `company.ts`'s idle and garrison healing uses `naturalHealing(member)`.
- `infirmaryEffect(3, …)` reads `A day camped at <home> heals fully, and elsewhere field dressings heal a fifth of each member's hit points a day.`

### C6. The stage's readings (steps 01, 04 to 08)

Read from `long` (100, seed 1) unless marked; report only, against design §6:

- trading post level at the end, target at least 3;
- workshop level at the end, at least 2;
- `Kit at 10` main-hand tier for each role and its mean, at least 2.0 and within a tier of the expected kit;
- tier-2 items bought, up;
- `goldAtEnd`, down from step 01;
- runes worn at 10 (`Kit at 10`), up;
- camp days (`Hit points healed between battles` line), down;
- `mindRunesUncast`, 0 from step 05;
- `goldOnMaterials`, more than 0 from step 04;
- `runesExchanged`, 0 or more;
- the Source on `long` (100), and on `long` 500 seeds 1 and 2 in step 08: a report, not a target.

`rl10` also reports its `Kit at 10`.

### C7. The guard regime

| Steps | Refactor guard (`scripts/simulate.test.ts`, `describe('the refactor guard')`) | 50-campaign hash |
| --- | --- | --- |
| start | green | `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (stage 12 step 06: 23 of 50, 285 days) |
| 01 | `GUARD_RECORDS` gains C1's four fields at the values the five campaigns give (records only); `GUARD_EVENTS_SHA256` unchanged; green | **identical** to the start |
| 02, 03 | unedited, green | **identical** to the start |
| 04 | its first commit puts the `it` under `it.skip`, with the comment `Skipped in stage 13 steps 04 to 06 while the change sets move play; re-recorded and restored in step 07.` | moves; each kept change's hash goes in `log.md`, and is not a reference |
| 05, 06 | stays skipped | moves; recorded the same way |
| 07 | **re-recorded once**: `GUARD_RECORDS` and `GUARD_EVENTS_SHA256`, with old and new figures and the reason in the doc comment above `GUARD_RECORDS`; the `it` restored; green | **re-recorded**: the new reference is written here and in `log.md` |
| 07's reference | — | `55585c22bf419819d1c2ee2e537e5377851eb8484c6e7c358bcc0e625f598e7e` (step 07, after the Horror 66 → 64: 20 of 50, 257 days; guard events `f8660f95…6c9ca6`) |
| 08, 09, 10 | unedited, green | **identical** to step 07's `55585c22…598e7e` (none of them changes `src/` or `scripts/` code; one that does runs the check) |

The policy snapshot (`src/engine/policies.test.ts`) stays green throughout. Only step 07 may re-record it, and only if a foe-block offset moves it, with the reason in the test's title.

### C8. A trial

A trial is one change set, measured by one `yomi-measure` brief. Its figures go in `log.md` with the change, the figures and whether it was kept or reverted. Steps 04 to 06 measure the design's change sets (each kept: they are the approved rules; only trials B and C are conditional). Step 07's trials are offsets, at most three a pushed band (decision 8).

### C9. Measure briefs and expected wall times

Stage 12 step 08's times on an unloaded machine: `one` 156 s, `company` 159 s, `rl10` 350 s, `long` (100) 69 s, `long-one` 59 s, `long --waiting` 97 s, `long` 500 about 6.5 min each seed, cells 3 to 28 s each, the 50-campaign check 16 s. Campaigns that build more, or reach further, may take longer. A loaded machine has stretched `rl10` to 49 min (stage 12 step 01). `yomi-measure` starts campaigns detached and waits with `caffeinate -w`.

| Brief | Measures | Expected |
| --- | --- | --- |
| **four** | `one`, `company`, `rl10`, `long` (100) | about 13 min (up to 25) |
| baseline (step 01) | the 50-campaign check, then `one`, `company`, `rl10`, `long`, `long-one`, `long --waiting` | about 15 min (up to 30) |
| offset trial (step 07) | `one`, `company`, `rl10`; `long` only when the lever reaches the long run (`MATERIAL_PRICE`, `TIER_TWO_LEVEL`, `REST_SHARE`, trial B or C, the hall's buying; not the Horror); `sg7`, `sg10` with the Horror; the threat 7 and 9 sweep cells with ring counts | 11 to 17 min |
| final (step 08) | `standard`; `long` (100); `long` 500 seeds 1 and 2; `long --waiting` (100) | 30 to 50 min |

A run that takes over twice its expected time, or a 500 run past 60 minutes, is recorded and brought to the orchestrator.

## Stop rules (any measuring step)

Stop, keep the tree clean (revert what is unkept) and bring the figures to the orchestrator when:

- a run fails, or exceeds twice its expected time (C9);
- an early run (`one`, `company`, `rl10`) shows `out of days` campaigns, a sign of a policy loop;
- a change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised (decision 12);
- the policy snapshot fails outside step 07.

Step 07 also stops on any of the following:

- three trials on one band without it in band;
- the Horror needed above 69 hit points;
- `SPAWN_DIVISOR` needed (the orchestrator's go-ahead first);
- `FOE_HP_PER_LEVEL` needed (the user, decision 9);
- the contact errand's walks alone pushing a band out (the user);
- `rl10` below 360 (A7) or heroes dead above 2.0, which have no offset in the design;
- any figure that can only be held by changing a band.

Steps 04 to 06 do not tune. They end with their table to the orchestrator, which may stop the plan at any of them.

## Tasks

| Step | Task | Outcome | Depends on | Engineer / reviewer | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | [The baseline and the record fields](01-baseline.md) | `npm ci`; C1; guard records-only, hash identical; baseline brief (C9) with C6's readings | — | sonnet / opus | done (`a2c8b97`, records `45e3187`) |
| 02 | [The post's new trades](02-post-trades.md) | C2 in the domain with tests (S13-A1, A2, A5, A7); hash identical | 01 | sonnet / opus | done (`d213724`) |
| 03 | [The trading post's screen](03-post-screen.md) | Goods from level 1 (materials, "Buy what is short", rumour row), the exchange on the Sell tab; smoke and e2e; hash identical | 02 | opus / opus | done (`1871b97`) |
| 04 | [Materials and tier 2 in the simulator](04-materials-and-tier-two.md) | guard skipped (C7); trial A (C3), `TIER_TWO_LEVEL` 3 (S13-A3), trial B if called, trial C measured; four briefs at most | 03 | opus / opus | done (`09711f4` A, `d0e333d` (b), `6552ba2` B; C reverted; figures `e0139ab`, `03c31e8`, `ed79d14`) |
| 05 | [Runes matched to the company](05-runes.md) | C4: matched drops (S13-A4), both callers after burial, the exchange policy; one brief | 04 | opus / opus | done (`b287227`; figures in the record commit) |
| 06 | [Rest scaled to maximum hit points](06-rest.md) | C5 (S13-A6), e2e camp lines; one brief | 05 | sonnet / opus | done (`deec45c`; figures in `log.md`, three early scores below their floors) |
| 07 | [The retune and the guards](07-retune.md) | the bands held by §6's offsets (or the user decides); trial C confirmed or dropped; guard and 50-check re-recorded once | 06 | opus / opus | done (trials 1 and 2 reverted; trial 3, the Horror 64, `6591e76`; re-record `9836b2b`; `rl10` 357 accepted by the user) |
| 08 | [The final measures](08-final-measures.md) | `standard`, `long` 100, `long` 500 seeds 1 and 2, waiting check; C6 table; `bands.md` "Now" | 07 | sonnet / opus | done (figures in `log.md`; BC5 494 and the C6 misses accepted by the user; commit `Stage 13 step 08: the final measures`) |
| 09 | [The play script](09-play.md) | design §7's five sections walked in the dev build; notes in `log.md` | 07 | opus / opus | done (commit `Stage 13 step 09: the play script`; defect D1 reported, not fixed) |
| 10 | [Document](10-document.md) | manual and its trading post screenshots, `game.md`, `simulator.md`, balance skill, CLAUDE.md lines, design's implementation notes, stages index | 08, 09 | sonnet / opus | done (commit `Stage 13 step 10: document`; manual, reference docs, balance skill, guides, design notes, stages index; two new shots, three retaken) |

**Tiers.** "opus" means leave the model unset; "sonnet" means `model: "sonnet"`. Each task file's Difficulty line gives the reasons.

## Execution order

01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10.

- **Strictly sequential through 08.** Steps 04 to 08 each measure, and simulations never run together. 02 and 03 measure only the 50-campaign check, but 04's figures must include their code.
- **03 beside 04 to 06** is possible only in a worktree of its own, merged before 07, with no simulation there. Browser runs would only add noise to wall times. The default is sequential.
- **09** may run beside 08 if the orchestrator accepts the noise in 08's wall times, because 09 runs a browser, not a simulation. The default is after 08.
- **Checkpoints to the orchestrator:** the end of each of 04, 05 and 06 (its table); every stop rule above; the end of 07 (the bands, or the question for the user).

## Requirement map

| Design item | Steps |
| --- | --- |
| S13-R1 materials sold at the post (A1) | 02; 03 (screen, e2e) |
| S13-R2 the refusal names what the post sells (A2) | 02 |
| S13-R3 tier 2 from post 3 (A3) | 04 |
| S13-R4 matched rune drops (A4) | 05 |
| S13-R5 the rune exchange (A5) | 02; 03 (screen) |
| S13-R6 rest a tenth, dressings a fifth (A6) | 06 |
| S13-R7 rumours (A7) | 02; 03 (row, e2e) |
| S13-R8 the simulator's use, the record fields, the policy order (A8) | 01 (fields), 04, 05; 07 (guard re-recorded with the reason); 10 (`simulator.md`) |
| S13-R9 the bands hold (A9) | 04 to 06 (measured), 07 (held), 08 (final) |
| S13-R10 docs and screenshots (A10) | each step its own lines; 10 |
| §6 the stage's readings | 01, 04 to 08 (C6) |
| §6 the order of measuring | 01; 04 (a, b, B, C); 05 (c); 06 (d); 07; 08 |
| §7 the play script | 09 |
| §5.7 versions unchanged | every step (decision 12) |

## Completion criteria

- `npm test` and `npm run build` pass, `npm run test:browser` passes after steps 03 and 06, and `npm run manual:screenshots` is re-run in step 10.
- C1 to C5 are in, each with the domain tests of design §7.
- `one`, `company`, the days and heroes dead are in their bands, and `rl10` is at least 360 (in band if the gear lifts it). Alternatively the user has decided otherwise. The `standard` cells are as `bands.md` states.
- The refactor guard and 50-campaign reference have been re-recorded once, in step 07, and are identical after it. The policy snapshot is green.
- C6's readings are reported on the final runs, with `long` 500 from seeds 1 and 2.
- The docs, the manual and its trading post screenshots are current. The design's Implementation notes, with the play notes, are written, and the stages index shows stage 13 done.

## Open questions

**For the user** (none blocks; the plan is written for each default):

| Q | Question | Default | Blocks |
| --- | --- | --- | --- |
| U1 | Trial C's "lifts `Kit at 10` by 0.2": read as the mean of the three roles' main-hand tiers on `long` (100, seed 1), with no role falling? | Yes (decision 6) | 04's keep of C |
| U2 | Some of the design's offsets move cells despite "cells unchanged". The Horror moves `sg7` and `sg10` (both 0, and they cannot rise), and ring 7 and 9 counts move their sweep cells. Accept those, re-measured, and treat `FOE_HP_PER_LEVEL` (every cell) as stop and ask? | Yes (decision 9) | 07 |
| U3 | Carry stages 11 and 12's rule of at most three trials a pushed band, then to you? | Yes (decision 8) | 07 |

**For the orchestrator:**

| Q | Question | Default |
| --- | --- | --- |
| O1 | The refactor guard under `it.skip` in steps 04 to 06, so that `npm test` passes, restored in 07? The alternative is a provisional re-record each step, against the design's "once". | Skip (decision 2, C7) |
| O2 | Constants in `buildings.ts` rather than `tradingPost.ts`, to add no import edge? | Yes (decision 3) |
| O3 | Runes rolled after burial in both callers (BattleScene moved)? | Yes (decision 4) |

## For implementers

When you start or finish a step, update its status and commits in the table above. Record evidence in your task file's "Execution record": commands and output, `runlog` IDs, the guard's result, the 50-campaign hash and the figures. Record deviations and blockers there too. Anything the plan as a whole accumulates (measurements, trials, run histories, review summaries) goes in [`log.md`](log.md). Keep this index short; every implementer reads it.
