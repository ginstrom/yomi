# Step 05: Runes matched to the company

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) (§5.3, §5.6 "The exchange policy", S13-R4, S13-R5, S13-R8, S13-A4, S13-A8) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Plan log](log.md)

**Difficulty:** opus / opus. Leave the engineer's model unset. Two parts of the step need judgement:

- R4 must keep the loot stream's length and every draw identical while a caster lives, which means reading `runeKind` and the two callers' order closely.
- The exchange policy has to fit into `runecraftGear`'s claimed-socket logic without double-counting runes that fusing or embedding then use.

The reviewer (opus) checks three things: the seeded identity (S13-A4), that both callers roll after burial (decision 4), and that the policy exchanges only for a socket's need and only from `UNUSED_RUNES`.

## 1. Objective

Make change set (c) of design §6:

- rune loot draws its kind among the kinds the company can use, so Mind is left out while no hero of the company knows a spell (S13-R4);
- both callers roll runes at the same point, after the fallen are buried;
- the simulator exchanges runes it would never embed, for a socket's need, through step 02's `exchangeRunes` (S13-R8);
- the change is measured with the **four** brief.

This step does not tune.

## 2. Requirements and context

- **S13-R4:** rune loot draws its kind from the kinds the company can use. Mind is drawn only while some hero of the company knows a spell. With a caster, every draw is exactly what it was before.
- **S13-A4:** `rollRunes` with the full kind list returns the same keys as today for a fixed seed table, with the existing loot tests unchanged. A company with no spell-knower never receives a Mind rune over 10,000 seeded rolls, and receives each other kind.
- **S13-R8 (this step's part):** the campaign exchanges unused runes for a socket's need and records `runesExchanged`.
- **Design §5.3:**
  - "A caster" is a hero who knows a spell (`knownSpells`), anywhere in `company(game)`, the parties and the reserves (A3), so a reserve mage counts.
  - Only Mind is dead without a caster. Every other kind does something in armour or a shield.
- **Design §5.6, the exchange policy:**
  - It runs at a home visit, in (8), before fusing.
  - For each empty socket the pouch cannot fill (members in order, `WORN_SLOTS` order), the wanted kind is the first of `RUNE_ORDER` for that slot class that `runeFits`.
  - If two runes of one rank are held whose kinds no `RUNE_ORDER` list holds (Rime, Venom, Acid, Wind, Mind, Dawn), the highest rank first, they are exchanged for that kind and rank while the gold pays.
  - Then fusing, buying Lessers and embedding run as now.
  - Exchanging only for a need is the player's reading: runes are traded when a socket wants one.
- **What moves:** the ready party's mage is a caster, so the draws change only after the mage dies with no other caster in the company. The exchange moves any campaign that holds two unused runes of a rank with an empty socket and the gold. The early figures can therefore move (heroes dead 1.2 a campaign in `one`).

### Decisions from the index (unchanged)

2. **The refactor guard in steps 04 to 06.** The design re-records it once, in the retune step, and has the steps before it report the moved hash. The guard is a test in `npm test`, which must pass before every commit. So step 04's first commit puts the guard's `it` under `it.skip`, with a comment naming step 07. Steps 04 to 06 record each kept change's 50-campaign hash in `log.md`, and step 07 re-records the fixture and restores the `it` (C7). *(For the orchestrator, O1.)*
4. **The order of a won battle (design §5.3).** Both callers roll runes **after `rewardVictory` buries the fallen**, so a caster who fell in the battle no longer counts. `BattleScene.endBattle` moves its `takeRunes` after `rewardVictory`. The simulator's `fightAt` moves `takeRunes` up to directly after `rewardVictory`, before `autoAdvance`, so a hero's level-up never counts as a caster before the roll in either caller. With a caster the draws are the same, because the loot stream is its own.
5. **A record field the design's targets need.** §6's "Mind runes found while no caster" has no record field. Step 01 adds `mindRunesUncast` (C1), with `hasCaster` in `loot.ts`.
12. **Versions.** `SAVE_VERSION` stays 36 and `LOG_SCHEMA_VERSION` 27 (design §5.7). A step that would change a saved shape stops and reports instead.

### Contracts (copied unchanged from the index)

**C1 (produced by step 01, consumed here):**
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

**C2, the exchange (produced by step 02, consumed here), in `src/game/tradingPost.ts`** (`notHere` is the existing `The trading post is at <encampment>.`):
- `EXCHANGE_GOLD_PER_RANK = 5`.
- `exchangeRuneRefusal(game, party, give: readonly [RuneKey, RuneKey], take: RuneId): string | null` checks, in order:
  1. away: `notHere`;
  2. ranks differ: `Exchange two runes of the same rank.`;
  3. a rune not held, counting a key named twice as two: `The pouch holds no <runeLabel>.` or `The pouch holds only one <runeLabel>.` (a malformed key is named by its raw text);
  4. `take` not in `SHOP_RUNES`: `The trading post trades for Ember, Rime, Storm, Stone, Wind or Life.`;
  5. gold below `EXCHANGE_GOLD_PER_RANK × rank`: `It costs <N> gold, more than the stock holds.`
- `exchangeRunes(game, party, give, take): string | null` takes both runes from the pouch, adds `runeKey(take, rank)` and spends the gold. It works from post level 1.

**C4 (produced here):**
- `rollRunes(threat, encounter, rng, kinds: readonly RuneId[] = RUNE_IDS)`. `runeKind` draws `kinds[Math.floor(rng() * kinds.length)]` where it drew from `RUNE_IDS`. That is still one draw, so with `RUNE_IDS` every result is as before.
- `usableRunes(game: GameState): readonly RuneId[]` in `loot.ts` is `RUNE_IDS` without `'mind'` when `!hasCaster(game)` (C1), else `RUNE_IDS`.
- `takeRunes(game, threat, encounter, battleSeed)` keeps its signature and passes `usableRunes(game)`. Its doc comment states the order of decision 4: both callers roll after `rewardVictory`.
- **The exchange policy:** `exchangeForSockets(game, party): { exchanged: number; gold: number }` in `scripts/simulate.ts`, called in `runecraftGear` after its no-workshop return and before fusing (with no workshop nothing is embedded, so no socket wants a rune). `runecraftGear`'s return gains `exchanged`.
  - For each empty socket the pouch cannot fill, members in order and slots in `WORN_SLOTS` order, the wanted kind is the first of `RUNE_ORDER[slotClass]` that `runeFits`.
  - It is met by `exchangeRunes` from two held runes of one rank whose kinds are in `UNUSED_RUNES` (rime, venom, acid, wind, mind and dawn: `RUNE_IDS` in no `RUNE_ORDER` list). The highest rank goes first, while `exchangeRuneRefusal` allows.
  - `Trade.runesExchanged` and `record.runesExchanged` count the exchanges, and the gold goes to `goldOnRunes`.

**C7, the guard regime (rows for this step):** the refactor guard stays skipped (step 04 skipped it). The 50-campaign hash moves; the kept change's hash goes in `log.md` and is not a reference. The policy snapshot (`src/engine/policies.test.ts`) stays green; only step 07 may re-record it.

**C8, a trial:** one change set, measured by one `yomi-measure` brief. Its figures go in `log.md` with the change, the figures and whether it was kept or reverted. Steps 04 to 06 measure the design's change sets, and each is kept, because they are the approved rules.

**C6, the readings** to report from `long` (100, seed 1), report only:
- trading post level and workshop level at the end;
- `Kit at 10` main-hand tier for each role and its mean;
- tier-2 items bought;
- `goldAtEnd`;
- runes worn at 10;
- camp days;
- `mindRunesUncast`: **0 from this step**, in every run (`one` and `long` especially);
- `goldOnMaterials`;
- `runesExchanged`: 0 or more;
- the Source.

`rl10` also reports its `Kit at 10`.

## 3. Dependencies and prerequisites

- **Step 04 done.** The refactor guard is under `it.skip` with step 04's comment. Trials A and (b) are in (`TIER_TWO_LEVEL` 3), and B and C are kept or reverted as step 04 recorded. Read step 04's execution record and `log.md` "Step 04" for its last kept hash and its **four** figures: those are this step's "before".
- **Step 02's exchange** (C2) and **step 01's** `hasCaster`, `runesExchanged` and `mindRunesUncast` (C1) exist. Use them unchanged.
- **Environment:** `node_modules` is installed (step 01). Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-13`, and never run a simulation in `/Users/ryan/personal/yomi` or `/Users/ryan/personal/yomi-play-ui`.
- **Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`; `levers.md` for context only, since nothing is tuned here). No `yomi-add-content` file applies: no new rune kind, item or event.

## 4. Scope and implementation guidance

**Inspected paths (existing at `c3c223f`):**
- `src/game/loot.ts`: `runeKind(encounter, rng)` is `favoured && rng() < FAVOURED_CHANCE ? favoured : RUNE_IDS[Math.floor(rng() * RUNE_IDS.length)]`. `runes(count, encounter, rng, rank)`, `rollRunes(threat, encounter, rng)` and `takeRunes(game, threat, encounter, battleSeed)` follow it.
- `src/scenes/BattleScene.ts` `endBattle` (about lines 2428 to 2460): `takeLoot`, then `takeRunes`, then `takeTrophies` and `clearLocation`, then `syncUnitsFromEngine` and mana, then `rewardVictory` (which buries the fallen).
- `scripts/simulate.ts` `fightAt` (about line 2089): `rewardVictory`, `record.deaths`, `autoAdvance` for each member, `noteMarks`, then `record.runesFound += takeRunes(...)` (and step 01's `mindRunesUncast` count beside it), then `takeTrophies` and `clearLocation`.
- `scripts/simulate.ts`:
  - `RUNE_ORDER` (weapon `ember, storm, stone`; shield and armour `stone, life`);
  - `nextRune`;
  - `runecraftGear(game, party)`. It returns at once when `craftTier(world, party) === 'field'`, then fuses each rank, then claims and buys Lessers for empty sockets, then embeds. It returns `{ embedded, fused, bought, gold }`, and `scripts/simulate.test.ts` asserts that shape with `toEqual` (around lines 1906 to 1946).
- `visitFacilities` (8) adds `runes.bought`, `runes.fused`, `runes.embedded` and `runes.gold` to `trade`.

**Changes:**
1. **`rollRunes` and `runeKind` (C4).**
   - Thread `kinds` through `runes` to `runeKind`.
   - The favoured element is untouched: no favoured element is Mind (`FAVOURED_RUNES`).
   - The fallback draw is `kinds[Math.floor(rng() * kinds.length)]`. Keep the number and order of draws exactly as now.
   - Update the module doc comment's "each rune draws its kind" sentence.
2. **`usableRunes(game)`** in `loot.ts`, built on step 01's `hasCaster` (C4). `takeRunes` passes it. Its doc comment states decision 4's order.
3. **Both callers after burial (decision 4).**
   - In `BattleScene.endBattle`, move the `takeRunes` call (and its `seed`, if only it uses it) to after `rewardVictory`.
   - Keep what the victory screen shows, and the order its lines are built, unchanged. `foundRunes` is read later for the screen, so check every use.
   - Keep `takeTrophies` and `clearLocation` where they are unless the move needs otherwise. Trophies draw nothing.
   - In `fightAt`, move `takeRunes` (with step 01's `mindRunesUncast` count) to directly after `rewardVictory` and the `deaths` lines, before `autoAdvance`.
4. **`exchangeForSockets(game, party)` (C4)** in `scripts/simulate.ts`, with `UNUSED_RUNES` derived from `RUNE_IDS` and `RUNE_ORDER`, not written out by hand.
   - Called first in `runecraftGear`, before fusing. It goes **after** the `craftTier === 'field'` early return, because without a workshop nothing could be embedded, so no socket "needs" a rune there.
   - A socket "the pouch cannot fill" is judged as `runecraftGear`'s claim pass judges it: `nextRune` over the unclaimed pouch. Count earlier sockets' claims, so two empty sockets are not both met by one held rune.
   - Give the highest rank first. Prefer the pair the exchange can take from the pouch, e.g. two of one key or two different `UNUSED_RUNES` keys of that rank; the choice among them is the engineer's, and it must be deterministic.
   - Stop for a socket when `exchangeRuneRefusal` refuses (for gold).
   - It never exchanges a kind that is in a `RUNE_ORDER` list, and never for a kind not wanted by an empty socket.
   - Extend `runecraftGear`'s return with `exchanged` (and fold its gold into `gold`), or return it beside. Update the asserting tests to the new shape, without changing their figures.
   - In `visitFacilities`, add the exchanges to `trade.runesExchanged` and the gold to `trade.goldOnRunes`. `carryOut` already adds `trade.runesExchanged` to the record (C1).
5. **Docs this step makes wrong:**
   - `visitFacilities`' doc comment, item 8 ("runes exchanged for empty sockets, then fused, bought and embedded");
   - `scripts/CLAUDE.md`'s policy line (keep it one line, within its cap);
   - `docs/reference/simulator.md`'s home-visit order and the record's `runesExchanged`;
   - `docs/reference/game.md`'s Loot paragraph (Mind only with a caster; rolled after the fallen are buried);
   - `src/game/CLAUDE.md`'s `loot.ts` line only if it becomes wrong (the file is at 7,804 of 8,000 bytes: trim as much as you add).

   The manual is step 10's.

**Invariants:**
- **Determinism.** The loot stream is drawn the same number of times in the same order with or without a caster. No world or battle RNG draw is added, dropped or reordered.
- Nothing outside the engine draws from a battle's stream.
- `exchangeRunes` checks before changing. The policy calls the refusal first.
- `SAVE_VERSION` (36) and `LOG_SCHEMA_VERSION` (27) are unchanged.

**Exclusions:**
- No change to `RUNE_ORDER`, `SHOP_RUNES`, rune prices, `EXCHANGE_GOLD_PER_RANK` or `FAVOURED_RUNES`.
- No tuning lever.
- The exchange screen is step 03's.
- No change to the refactor guard fixture: it stays skipped.

## 5. Verification

**Domain tests:**
- `src/game/loot.test.ts`. The existing tests pass unedited (S13-A4's first half). Add these:
  - a fixed seed table (e.g. 200 seeds at threats 2, 4, 10, 15 and the Source's, favoured and not) where `rollRunes(..., RUNE_IDS)` equals `rollRunes(...)` with no `kinds`;
  - a stream-length check: after a roll with `kinds` without Mind, the next draw of the same rng equals that after a roll with `RUNE_IDS`;
  - over 10,000 seeded rolls with `usableRunes` of a company with no spell-knower, no `mind*` key, and every other kind of `RUNE_IDS` appears;
  - `usableRunes`/`hasCaster`: a reserve mage counts; a party whose only caster is buried by `rewardVictory` then rolls without Mind (decision 4).
- `scripts/simulate.test.ts`. Add these:
  - `exchangeForSockets` exchanges two Mind II for a Stone II (or the slot's first fitting kind) when an armour socket is empty and the pouch holds no fitting rune, spending 10 gold;
  - it does nothing with no empty socket, with only `RUNE_ORDER` kinds held, with one unused rune of the rank, or with too little gold;
  - two empty sockets and one held fitting rune need exactly one exchange;
  - `runecraftGear` then embeds the exchanged rune;
  - the record's `runesExchanged` is counted.
- The scene smoke tests (`src/scenes/*Scene.test.ts`) still pass.

**Commands:**
- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npx vitest run src/game/loot.test.ts scripts/simulate.test.ts`.
- `npm test` and `npm run build`, through `runlog`.
- `npm run test:browser -- -t <battle victory tests>` (read `e2e/CLAUDE.md`), because `BattleScene` changed. The victory and rune lines must be as before.

**The 50-campaign check** (C7: it moves; record the hash in `log.md`, not as a reference):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

**Measurement:** one `yomi-measure` brief, **four**: `one`, `company`, `rl10`, then `long` (100), seed 1, label `s13-05`.
- Expected about 13 min, up to 25. Stage 12's times were `one` 156 s, `company` 159 s, `rl10` 350 s and `long` 69 s; campaigns that build more or reach further take longer.
- Never two simulations at once, and none beside any other step's.
- Report the table against the bands and against step 04's kept figures:
  - `one` 215–250;
  - `company` 220–260;
  - `rl10` 370–420 (accepted 360);
  - days 243–297;
  - heroes dead at most 2.0.
- Report C6's readings, with `mindRunesUncast` 0 in every run and `runesExchanged` and the `Runes:` line's sockets filled.

**Stop rules.** Stop, revert what is unkept, keep the tree clean and bring the figures to the orchestrator when any of these happens:
- a run fails, or exceeds twice its expected time;
- an early run shows `out of days` campaigns;
- `mindRunesUncast` is above 0;
- the change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised;
- the policy snapshot fails.

Otherwise the step does not tune: it ends with its table to the orchestrator, which may stop the plan here.

## 6. Completion criteria

- [x] C4 in: `rollRunes` with `kinds`, `usableRunes`, `takeRunes` passing it, both callers rolling after burial, and `exchangeForSockets` in `runecraftGear`.
- [x] S13-A4's tests and the policy's tests are in. `npm test` and `npm run build` pass, and the browser battle tests pass, each with its `runlog` ID.
- [x] The refactor guard is still skipped and its fixture unedited. The policy snapshot is green.
- [x] The 50-campaign hash is recorded in `log.md` ("Step 05"), with the **four** brief's table, C6's readings and the wall times.
- [x] The docs lines listed in §4.5 are current. The caps hold (`scripts/claudeMd.test.ts` in `npm test`).
- [x] Committed as "Stage 13 step 05: runes matched to the company" (more commits allowed), with the figures in the message. Files are staged by path, with no attribution lines.
- [x] The index's step 05 row reads done with its commits. The table has gone to the orchestrator.

## 7. Execution record

Engineer (opus), 2026-11-30, from `338fca0`.

- **Built (commit `b287227`):** `rollRunes(threat, encounter, rng, kinds = RUNE_IDS)` with `kinds` threaded to `runeKind` (one draw either way); `usableRunes(game)` (`RUNE_IDS` less Mind while `!hasCaster`); `takeRunes` passes it, its doc comment stating decision 4. `BattleScene.endBattle` rolls after `rewardVictory` (the seed and `foundRunes` moved with it; the victory lines are built from them later, unchanged; trophies and `clearLocation` stay before). `fightAt` rolls (with `mindRunesUncast`) directly after the `deaths` lines, before `autoAdvance` and `noteMarks`. `UNUSED_RUNES` derived from `RUNE_IDS` and `RUNE_ORDER`; `exchangeForSockets` claims as the claim pass does; `runecraftGear` returns `exchanged` and folds the gold; `visitFacilities` adds `trade.runesExchanged`.
- **Routine choices:** the pair is the first two held units of `UNUSED_RUNES` at the highest rank holding two, in `RUNE_IDS` order (two of one key or two kinds). When that pair is refused (gold), the socket gets no exchange; a lower rank is not tried (the step's "stop for a socket").
- **Tests:** `loot.test.ts` (existing unedited): the seed table (200 seeds × threats 2, 4, 10, 15, 20 × five encounters, favoured and not) equal with and without `RUNE_IDS`; the stream length without Mind; `usableRunes` with a reserve mage; 10,000 casterless rolls with no Mind and every other kind; a caster buried by `rewardVictory` then rolls without Mind. `simulate.test.ts`: `UNUSED_RUNES`; two Mind II to Stone II for 10 gold; highest rank first and a mixed pair; the five do-nothing cases (no socket, no empty socket, only `RUNE_ORDER` kinds, one unused of a rank, 9 gold) and a pouch that fills the socket; two sockets and one fitting rune need one exchange; `runecraftGear` embeds it, not in the field; `visitFacilities`' `runesExchanged` and `goldOnRunes`. The four `runecraftGear` `toEqual` shapes gain `exchanged: 0`, figures unchanged.
- **Deviation:** `--trading-post`'s "open more routes than its own post" test (4 long campaigns) tied at 2 against 2 after the change, so it counts 8 (12 against 3); the assertion is unchanged, its comment says why.
- **Gates:** #578 baseline, #581 `npm test`, #580 build, #582 to #584 e2e (the A9 estimate-timing test is flaky under the full file, passing alone in #583), #585 50-campaign check. Measurement: `log.md` "Step 05" (one brief, four runs, ~14 min). No stop rule fired: no run failed or ran past 2x, no early `out of days`, `mindRunesUncast` 0.0 everywhere, no version raised, the policy snapshot green.
- **For later steps:** the 50-campaign hash did not move (`63b7967b…df26d3`); the early bands are as step 04 left them (`rl10` on its floor, `one`/`company` days 296/297 at the top). `src/game/CLAUDE.md`'s `loot.ts` line stays true and was not edited. The manual's rune lines are step 10's.

