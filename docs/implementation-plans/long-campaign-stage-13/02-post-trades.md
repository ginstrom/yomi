# Step 02: The post's new trades

[Index](index.md) · [Design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) §5.1, §5.3 (the exchange), §5.5 · [Log](log.md)

**Difficulty: sonnet engineer / opus reviewer.** The work is domain code whose shape is fixed by C2: refusals in a given order, with exact words, and small time-free actions. Nothing here moves play. The reviewer is opus because the refusal order, the "checks before changing" rule, the hex-direction words and the import-cycle constraint are easy to get subtly wrong, and because a slip that reaches the simulator would move the 50-campaign hash.

## Objective

Add the trading post's three new trades to the domain, with tests, and change no figure. The three trades are:

- buying the home materials (S13-R1), with the refusal suffix that names them (S13-R2);
- the two-for-one rune exchange (S13-R5);
- rumours of the nearest unseen nest (S13-R7).

The simulator never calls any of this until step 04, so the refactor guard stays green and the 50-campaign hash stays identical to the start. The screen comes in step 03.

## Requirements and context

- **S13-R1.** The post sells each of `POST_MATERIALS` into the stock at `MATERIAL_PRICE` gold a unit, from level 1, in whole amounts. It never sells gold, the outer rings' seven materials or the trophies. Partners' goods are unchanged (`GOOD_PRICE`, from level 5, `buyGoodRefusal`/`buyGood`).
- **S13-R2.** A facility's "more than the stock holds" refusal names the materials it lacks that the post sells, and their price.
- **S13-R5.** At the post, from level 1, two held runes of the same rank are exchanged for one rune of that rank, of a kind in `SHOP_RUNES`, for `EXCHANGE_GOLD_PER_RANK` (5) × rank gold. Every refusal is checked before anything changes. It is a trade, not a sale: it gives a rank 2 rune before the Market only from rank 2 runes already held.
- **S13-R7.** A rumour, for `RUMOUR_GOLD`, sights the unsighted monster location nearest the encampment. It is never the Source. It marks the location's hex seen, and it says what was learned or why no rumour can be had. No time passes and no RNG is drawn.
- **Acceptance criteria covered here:**
  - **S13-A1.** A party at the encampment with 85 gold and no stone buys 15 stone (45 gold) at a level 1 post, then raises the post to 2 with the 40 gold left. Each of these is refused with the game untouched: buying away from home, a fraction, 0, and more than the gold covers. Mithril is refused below level 5 and without a contacted Stonehollow, as before (through `buyGoodRefusal`; `buyMaterialRefusal` refuses it as not sold).
  - **S13-A2.** Raising the workshop to 2 with no stone is refused with `It costs 40 gold, 15 stone, more than the stock holds. The trading post sells stone at 3 gold a unit.`
  - **S13-A5.** Exchanging Mind II + Mind II for Ember II costs 10 gold and leaves the pouch with one Ember II. Each of these is refused with the pouch and stock untouched: mixed ranks, a rune not held (or held once and offered twice), a kind outside `SHOP_RUNES`, too little gold, and being away.
  - **S13-A7.** On a new world, the first rumour names the nearest unsighted nest and adds it to `sighted`. Repeated rumours name the next nearest, ties going by `world.locations` order. With every nest but the Source sighted, the rumour is refused (`Travellers know of no nest you have not found.`) and no gold is spent.
- **Versions.** Nothing here changes a saved shape: materials go into the existing `stock`, runes into the existing pouch, and rumours write the existing `sighted` and `seen`. `SAVE_VERSION` stays 36 and `LOG_SCHEMA_VERSION` 27 (index decision 12).
- **Assets.** There is no new sprite or sound. The screen (step 03) reuses the post's buy cue.

## Contract produced: C2 (copied from the index unchanged)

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

## Dependencies and prerequisites

- **Step 01** is done: `node_modules` is installed (`npm ci`), and the 50-campaign hash was confirmed as `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`. Step 01's record fields (C1) are in `scripts/simulate.ts`; this step does not touch them.
- **Existing code this step builds on** (inspected at `c3c223f`):
  - `buildings.ts`: `canAfford`, `spend`, `describeCost` and `atEncampment`. `raiseLodge`'s refusal is `The next level costs <cost>, more than the stock holds.` It already imports `materialName` from `territory.ts`.
  - `encampment.ts`: `facilityRefusal` returns `It costs <cost>, more than the stock holds.`
  - `guildHall.ts`: `upgradeGuildHall` returns `The next level costs <cost>, more than the stock holds.`
  - `tradingPost.ts`: `notHere`, `SHOP_RUNES`, `buyGoodRefusal`/`buyGood` (the pattern to follow), and `sellRune`'s pouch use. The pouch functions are in `src/inventory/runes.ts`: `pouchCount`, `takeFromPouch`, `addToPouch`, `parseRuneKey`, `runeKey` and `runeName`.
  - `worldMap.ts`: `MonsterLocation` (with `source?: true`), `SOURCE_ID`, `ENCAMPMENT_ID` and `encampmentName`.
  - `blight.ts`: `boardIndex`.
  - `grid/hex.ts`: `hexDistance`.
  - `territory.ts`: `withArticle` and `capitalised`.
- **No blockers.**

## Scope and implementation guidance

**Files to change:**
- `src/game/buildings.ts`: the constants, `shortfall`, `postSellsNote`, and the suffix on `raiseLodge`'s refusal.
- `src/game/encampment.ts`: the suffix on `facilityRefusal`.
- `src/game/guildHall.ts`: the suffix on `upgradeGuildHall`'s refusal.
- `src/game/tradingPost.ts`: `buyMaterialRefusal`, `buyMaterial`, `EXCHANGE_GOLD_PER_RANK`, `exchangeRuneRefusal`, `exchangeRunes`, and the module doc comment (it now sells home materials from level 1 and exchanges runes).
- New `src/game/rumours.ts`, with its doc comment.

**Tests:** `src/game/buildings.test.ts`, `encampment.test.ts`, `guildHall.test.ts`, `tradingPost.test.ts` and a new `src/game/rumours.test.ts`.

**Guidance:**
- **Import placement (index decision 3).**
  - `tradingPost.ts` imports `POST_MATERIALS` and `MATERIAL_PRICE` from `buildings.ts`, which it imports already.
  - `rumours.ts` may import `buildings.ts` (`atEncampment`, `spend`), `worldMap.ts`, `blight.ts`, `territory.ts` and `grid/hex.ts`. Nothing may import `rumours.ts` at module load from inside the cycles, and nothing in it may run across a cycle at top level.
  - Do not import `rumours.ts` from `vision.ts` or `worldMap.ts`.
- **`postSellsNote`** compares stock to cost per material of `POST_MATERIALS` only: gold and the far materials never appear in it. Order the list by `cost`'s keys. With only gold short it returns `''`, so the refusal is unchanged.
- **`buyMaterialRefusal`** for `'mithril'` (or any non-home material) gives `The trading post does not sell mithril.`, through `materialName`. It does not fall through to the partner rule. `buyGoodRefusal` stays as it is. The level is not checked: home materials are sold from level 1, and the post is always at least 1.
- **The exchange.**
  - A key named twice (`['mind2', 'mind2']`) needs `pouchCount` of at least 2, and gives `The pouch holds only one Mind II.` when the pouch holds exactly one. Two different keys each need 1.
  - A malformed key reads as not held. Check rank equality on parsed keys; parse failures fall to the "not held" refusal.
  - The rank's gold is `EXCHANGE_GOLD_PER_RANK × rank`.
  - The given runes may be any kinds, including a `SHOP_RUNES` kind, and `take` may equal a given kind.
- **Rumours.**
  - The direction word: take the axial offset from the encampment to the location, convert to a planar angle for pointy-top hexes, and pick the nearest of the six directions (east 0°, north-east 60°, north-west 120°, west 180°, south-west 240°, south-east 300°, with north up, as the world map draws it). Break an exact half-way tie deterministically and test it.
  - Check "north" against the board's row direction (`hexToOffset`; rows grow downward on screen).
  - The article comes from `withArticle(location.name)`, so a plural name reads as the helper says.
  - `hearRumour` writes `world.seen[boardIndex(world.board, location.position)] = world.blight[that index]`, the same as sight does.
  - Do not call `updateSight` and emit no event: a rumour never stops a journey.
- **Invariants.**
  - Every refusal is checked before any change, so a refused call leaves stock, pouch, `sighted` and `seen` untouched. Assert that with a deep copy in the tests.
  - No time passes.
  - No RNG of any stream is drawn: no `Math.random`, no world or loot stream.
  - `tradingPost.ts`'s existing functions behave as before.
- **Exclusions.**
  - The screen, "Buy what is short" and the debug console are step 03.
  - The simulator's use is steps 04 and 05.
  - `TIER_TWO_LEVEL` is step 04.
  - The manual and `docs/reference/game.md` are step 10, but fix any line in `src/game/CLAUDE.md` that this change makes wrong. Its `tradingPost.ts` line should name the materials and the exchange, and add a `rumours.ts` line. The file is at 7,804 of 8,000 bytes, so trim as much as you add.
- **Skills:** `.claude/skills/yomi-add-content/SKILL.md` (a new module's touch-points), and `facility.md` and `rune.md` only if a touch-point they list applies. No balance skill is needed: nothing moves play. Read `.claude/skills/yomi-balance/guards.md` for the 50-campaign check.

## Verification

- **Domain tests,** each asserting the game is untouched on refusal:
  - S13-A1 in `tradingPost.test.ts`: 85 gold, buy 15 stone, then `raiseTradingPost` succeeds with 0 gold left. Refusals: away, `1.5`, `0`, `-1`, over the gold, `'gold'`, `'mithril'`. Also check `buyGoodRefusal('mithril')` still refuses below level 5 and without Stonehollow.
  - S13-A2 in `encampment.test.ts`: the workshop's refusal text exactly, and a two-material case ("stone and copper") and a three-material case for the joining. Also `guildHall.test.ts` (the hall's suffix) and `buildings.test.ts` (the Lodge's suffix, `shortfall` and `postSellsNote` returning `''` with only gold short).
  - S13-A5 in `tradingPost.test.ts`: Mind II + Mind II → Ember II for 10 gold leaves one Ember II and no Mind II. Each of the five refusals in order, with the pouch and stock unchanged. Works at post level 1.
  - S13-A7 in `rumours.test.ts`: on `newWorld(1)` (or the project's new-game helper), the first rumour is the nearest unsighted non-Source monster location and is pushed to `sighted`, with `seen` set at its hex. Then:
    - the second rumour is the next nearest;
    - a constructed tie goes by `locations` order;
    - with every nest but the Source sighted, the refusal is given and the gold is unchanged;
    - the Source is never returned;
    - away and too little gold are refused;
    - the words match the pattern, with a direction test for each of the six directions;
    - no RNG is drawn and `world.turn` is unchanged.
- **Gate:** `PATH=/opt/homebrew/opt/node@26/bin:$PATH /Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s13-02 engineer" -- npm test`. The refactor guard must be green and unedited, and the policy snapshot green. Then run `npm run build`.
- **50-campaign check** (index "Scope"; about 16 s): run the command from `guards.md` with the Node 26 prefix. Its `shasum -a 256 logs/guard-50.jsonl` must be **identical** to `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`.
- **Stop rules.** If the hash or the refactor guard moves, the change reached the simulator. Find the cause and fix it; do not record a new hash. If it cannot be found, stop and report to the orchestrator. Also stop if a saved shape would need to change (index decision 12).

## Completion criteria

- [ ] C2 is implemented exactly as the index states: names, signatures, refusal order and words.
- [ ] Tests for S13-A1, A2, A5 and A7 pass, and every refusal is shown to leave the game untouched.
- [ ] `npm test` and `npm run build` pass. The refactor guard is unedited and green, and the policy snapshot is green.
- [ ] The 50-campaign hash is identical to `ce0eb94e…4133b6`, recorded in this file and in `log.md`.
- [ ] The `src/game/CLAUDE.md` module lines are current and within 8,000 bytes (`scripts/claudeMd.test.ts` passes).
- [ ] Committed as "Stage 13 step 02: the post's new trades", files staged by path. The index's task table shows the status and commit.

## Execution record

Engineer (sonnet), 2026-11-29. C2 implemented as written: `POST_MATERIALS`, `MATERIAL_PRICE`, `shortfall`, `postSellsNote` in `buildings.ts`; the note appended in `raiseLodge`, `upgradeGuildHall` and `facilityRefusal`; `buyMaterialRefusal`/`buyMaterial`, `EXCHANGE_GOLD_PER_RANK`, `exchangeRuneRefusal`/`exchangeRunes` in `tradingPost.ts`; new `rumours.ts` (`RUMOUR_GOLD`, `Rumour`, `rumourTarget`, `rumourRefusal`, `hearRumour`, plus an exported `directionWord`). `src/game/CLAUDE.md` is 7,975 bytes.

Gates: `npm test` runlog #447 (3099 passed; tsc clean); `npm run build` #453; 50-campaign check #454, `shasum` `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`, identical. The refactor guard and policy snapshot ran unedited and green inside #447. Focused runs #443, #445 (red while writing), #446 and later.

Deviations and notes for later steps:
- **Rune words.** The exchange's "not held" refusals name the rune with `runeLabel` ("Mind II", as A5's example shows), not `runeName` ("Mind Rune" at rank 2, which would not tell ranks apart). A malformed key is named by its raw text.
- **Which refusal gets the note.** `facilityRefusal` is the encampment *view's* `refusal` (the button text, "It costs ..."). `improveFacility` returns each facility's own text ("The next level costs ..."), so the workshop's, shrine's, infirmary's and trading post's own refusals carry no note, as C2 lists only three places. A2's text is therefore what `facilities(...)[workshop].refusal` shows (workshop level 1, 40 gold, no stone). Step 03's screen should read the view's refusal.
- **Existing tests changed deliberately.** Two Lodge refusal tests in `buildings.test.ts` now expect the note (a home material short).
- **Half-way direction tie.** Goes to the next direction anticlockwise (30 degrees is north-east); tested.
- Nothing stored changed: `SAVE_VERSION` 36 and `LOG_SCHEMA_VERSION` 27 stay.

Review round 1 (opus): one blocking finding, documentation only. Fixed: C2's rune words now read `<runeLabel>` in the index, 02, 03 and 05 (a malformed key is named by its raw text); the A1 verification line now says 85 gold, 0 left after the raise (matches the design and the test); added the A1 assertion that mithril is refused at post level 5 with no Stonehollow contacted ("No partner sells mithril here."). Judged no gap by the reviewer and left as is: the four raise functions' own refusals (workshop, shrine, infirmary, trading post) carry no note, since every refusal a player sees goes through `facilityRefusal`.

