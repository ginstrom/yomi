# Step 03: The trading post's screen

Index: [`index.md`](index.md). Design: [`stage-13-economy-healing-exploration.md`](../../designs/long-campaign/stage-13-economy-healing-exploration.md) §5.1 (the Goods filter), §5.3 (the exchange's scene), §5.5 (the rumour row), §7 (test layers).

**Difficulty: opus / opus.** The scene is Phaser layout inside an existing, crowded detail panel (the Goods filter's stacked buttons and the Sell tab's rune details), with a multi-pick exchange whose exact layout the design leaves to the plan, plus new probe fields and two e2e journeys. That takes judgement, and the reviewer must check the layout in the browser.

## Objective

The trading post's screen offers what step 02 put in the domain:

- the Goods filter from level 1, with the eight home materials, a "Buy what is short" button and a rumour row;
- an exchange of two held runes for one on the Sell tab.

Scene smoke tests and two e2e scenarios cover them. Play does not move: the simulator never reads a scene.

## Requirements and context

- **S13-R1, A1.** From post level 1, the post sells each of `POST_MATERIALS` (iron, timber, peat, silver, stone, salt, copper, crystal) into the stock at `MATERIAL_PRICE` (3) gold a unit, in whole amounts. Partners' goods are unchanged: `GOOD_PRICE` 3, from level 5 (`GOODS_LEVEL`), through `buyGoodRefusal` and `buyGood`.
- **The Goods filter (design §5.1).**
  - It shows from level 1. Today it shows only from `GOODS_LEVEL` 5: `TradingPostScene.ts`, the `goods` flag near line 413, and the e2e "shows no Goods filter below the Market Hall".
  - Its rows are, in order:
    1. the post's materials, in `POST_MATERIALS` order, labelled `Stone: 3 gold a unit`;
    2. the partners' goods from level 5, as now: `Mithril, from Stonehollow: 3 gold a unit`;
    3. last, a row `A rumour of a nest: 10 gold`.
  - `goodRows` and `buyLabel` take the row's price.
  - The Buy 1 and Buy 5 buttons stay (`GOOD_AMOUNTS`). A post row buys through `buyMaterial`, and a partner row through `buyGood`.
  - **"Buy what is short"** (decision 10) is a third button. It appears when the selected material is short for some facility's next level. It buys exactly the shortfall of the first such facility, in the encampment's facility order (`facilities(game, party)` in `encampment.ts`, whose views carry `cost`). Compute the shortfall with `shortfall(stock, cost)` (C2).
  - A material's details say what the stock holds, as a good's do today.
- **S13-R7, A7: the rumour row.** It has one Buy button, enabled when `rumourRefusal` is null, and it calls `hearRumour`. The message line shows the rumour's `words`, or the refusal. The world map shows the nest at once, because it reads `sighted` and `seen`; nothing else needs redrawing.
- **S13-R5, A5: the exchange (design §5.3).**
  - On the Sell tab, a held rune's details gain an **Exchange** control (the pouch is listed there).
  - The player picks a second rune of the same rank. It may be the same key when two are held.
  - Then the player picks a kind among `SHOP_RUNES` (Ember, Rime, Storm, Stone, Wind, Life), then confirms. The confirm line reads `Exchange Mind II and Mind II for Ember II: 10 gold`.
  - The scene asks `exchangeRuneRefusal` and enables the confirm only when it is null. Pressing it calls `exchangeRunes` and shows the result on the message line.
  - The layout is yours, within the scene's existing detail panel and its button positions. `runecraftView.ts` already lists the pouch by rank and may help.
- **Sound.** A purchase, an exchange and a rumour reuse the trading post's existing buy cue. No new sound, so `yomi-sound` is not needed.
- **Unchanged:** every refusal text (step 02 owns them), every price and every rule. The scene asks the domain and never decides a refusal itself.

### Contracts consumed (C2, from step 02, copied unchanged from the index)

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

This step produces no contract that a later step consumes. Step 10 retakes the manual's screenshots of this screen, and may add shots to `e2e/manual.shots.ts` for the Goods list at level 1 and the exchange.

## Dependencies and prerequisites

- **Step 02** (done before this) gives C2 in the domain, tested. Check that `buyMaterial`, `exchangeRunes`, `hearRumour`, `shortfall` and `postSellsNote` exist at HEAD before starting. If any is missing, stop and report.
- `node_modules` were installed by step 01 (`npm ci`). Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-13`.
- No blocker is open.

## Scope and implementation guidance

**Inspected paths:**
- `src/scenes/goodsView.ts`: `GOOD_AMOUNTS`, `NO_GOODS`, `GoodRow` (`good:<partner>:<material>`), `goodRows`, and `buyLabel(amount)` with `GOOD_PRICE` built in. Its test is `goodsView.test.ts`.
- `src/scenes/TradingPostScene.ts`:
  - `rows()`, about line 287;
  - `details(row)`, line 342;
  - the Goods filter button gated by `goods = tradingPost >= GOODS_LEVEL`, about line 413;
  - the buttons for a good row (lines 491–503: Buy 1 at `CONFIRM_ALL_Y`, Buy 5 at `CONFIRM_Y`) and for a rune row (line 512);
  - `onBuyGood` and `sellRune`, about lines 716–726;
  - `probe()`, line 220.

  Its smoke test is `TradingPostScene.test.ts`.
- `src/testHook.ts`: `TradingPostProbe`, line 287.
- `e2e/encampment.test.ts`: "buys partners' goods under the Market Hall's Goods filter" (line 798), "shows no Goods filter below the Market Hall" (line 854) and the trading post tests from line 346.
- `src/game/encampment.ts`: `facilities(game, party)`, for "Buy what is short".

**Changes:**
1. **`goodsView.ts`.**
   - Rows for the post's materials (ids such as `post:<material>`, price `MATERIAL_PRICE`), then the partners' goods (ids unchanged, price `GOOD_PRICE`), then the rumour row (id `rumour`, price `RUMOUR_GOLD`).
   - `GoodRow` gains `price` and a row kind (material, good or rumour).
   - `buyLabel(amount, price)`.
   - A Phaser-free helper for "Buy what is short": for a material, the shortfall of the first facility, in `facilities` order, whose next level's cost lacks it, or null.
   - `NO_GOODS` loses its use once the post's own rows are always there: remove it, or keep it only for a real empty case. Do not leave dead exports.
2. **`TradingPostScene.ts`.**
   - Show the Goods button from level 1.
   - Route post rows to `buyMaterialRefusal` and `buyMaterial`, partner rows to `buyGoodRefusal` and `buyGood` as now, and the rumour row to `rumourRefusal` and `hearRumour`.
   - Add the "Buy what is short" button. Make sure the three Goods buttons and the refusal line fit the frame at every supported size.
   - Add the exchange to the Sell tab's rune details, as in Requirements.
   - Every enabled state comes from a refusal that is null. Every message is the action's refusal, or its success line.
3. **Probes.** Add to `TradingPostProbe` whatever the tests need: the Goods rows, the short button, and the exchange's pick and confirm controls. Use plain JSON, as `e2e/CLAUDE.md` asks; never reach into private fields.
4. **Tests:**
   - `goodsView.test.ts`: the rows' order and labels at level 1 and at level 5 with a contacted partner, the rumour row, `buyLabel` with a price, and the shortfall helper.
   - `TradingPostScene.test.ts` (jsdom smoke):
     - the Goods filter at level 1 lists Stone;
     - Buy and the rumour row's Buy are enabled only when their refusals are null;
     - the exchange's confirm is enabled only when `exchangeRuneRefusal` is null (disabled for mixed ranks and for too little gold).
   - `e2e/encampment.test.ts`, one scenario each (design §7):
     - At a level 1 post with 45 gold and no stone, buy 15 stone in the Goods filter and raise the post to 2 at the encampment. Waiting on the probes, see the stock and the level.
     - Buy a rumour. See the message name a nest, and the World probe show it sighted on the map.

     Rewrite "shows no Goods filter below the Market Hall" for the new rule: Goods shows at level 1 without partners' goods. Keep the Market Hall goods test passing.

**Invariants:** no rule, price or refusal text changes here. No simulator file is touched. The scene passes no time. `SAVE_VERSION` stays 36 and `LOG_SCHEMA_VERSION` 27.

**Exclusions:**
- `TIER_TWO_LEVEL` (step 04) and the encampment's facility text for tier 2 (step 04).
- The manual and its screenshots (step 10).
- The world map scene beyond what the rumour test reads.
- New sounds.

**Skills to load:** `e2e/CLAUDE.md` (before any e2e edit); `.claude/skills/yomi-add-content/` only if you add a probe or icon a checklist there covers. `.claude/skills/yomi-balance/guards.md` covers the 50-campaign check.

## Verification

- `PATH=/opt/homebrew/opt/node@26/bin:$PATH npx vitest run src/scenes/goodsView.test.ts src/scenes/TradingPostScene.test.ts` passes.
- `npm test` (through `runlog`) passes, and the refactor guard stays green and unedited (C7: steps 02 and 03 leave it unedited).
- `npm run build` passes.
- `npm run test:browser -- -t "trading post"` for the new and rewritten tests, then the full `npm run test:browser`, both pass. A console error fails a test; never filter it. The full browser run takes several minutes and is not a simulation, but do not run it while a simulation runs in this worktree.
- **The 50-campaign check** (index, "Scope and shared constraints", about 16 s): the hash must be **identical** to `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`. No other measurement is run in this step.

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **Stop rules** (index): stop and report to the orchestrator if the hash moves, the policy snapshot fails, or a change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised.
- The reviewer opens the trading post in the dev build (`npm run dev`, `?seed=42`, the `~` console: `stock gold 300`, `give <rune> 2`). The reviewer checks the Goods list at level 1, "Buy what is short" against a workshop short of stone, a rumour, and the exchange end to end, at full size and at a small window. Stop any server you start.

## Completion criteria

- [ ] The Goods filter is shown from level 1, with the materials' rows, "Buy what is short", the partners' goods from level 5 and the rumour row, each wired to its C2 action.
- [ ] The exchange is on the Sell tab, with its confirm enabled only when the refusal is null.
- [ ] Smoke tests and two e2e scenarios are added, and the old "no Goods filter" e2e is rewritten.
- [ ] `npm test`, `npm run build` and `npm run test:browser` pass, with `runlog` IDs recorded.
- [ ] The 50-campaign hash is identical to `ce0eb94e…4133b6`, recorded in `log.md` and below.
- [ ] Any `src/scenes/CLAUDE.md` or `docs/reference/scenes.md` line this makes wrong is fixed, within the caps.
- [ ] The work is committed as "Stage 13 step 03: the trading post's screen", files staged by path.
- [ ] The step's row in [`index.md`](index.md) is set to done, with the commit.

## Execution record

Engineer (opus), 2026-11-29. The Goods filter shows from level 1: the post's eight materials (`post:<material>`), the partners' goods from level 5 (ids unchanged), then the rumour (`rumour`). Post rows buy through `buyMaterialRefusal`/`buyMaterial`, partner rows through `buyGoodRefusal`/`buyGood`, the rumour through `rumourRefusal`/`hearRumour` (the message line shows its words). "Buy what is short" (`buyShort`) sits above Buy 1 and Buy 5 for a post's material that some facility's next level lacks (`shortFor` in `goodsView.ts`, the first in `facilities` order); the details name the facility and the amount ("Raising the Trading Post to level 2 is short 12 stone."). On the Sell tab a rune's details have "Exchange two for one" (`exchange`); the details then give way to the held runes of its rank (`exchangePartners`, new `runeExchange.ts`), the six `SHOP_RUNES` kinds, the confirm line, `exchangeRuneRefusal`'s words, and Back / Exchange (`exchangeBack`, `exchangeConfirm`, enabled only when the refusal is null). The probe gains `buttons.buyShort`, `exchange`, `exchangeConfirm`, `exchangeBack`, the `exchange` picks, and row kind `rumour`. `NO_GOODS` is removed (the list is never empty). No rule, price or refusal text changed; the purchases reuse the post's `world.coins` cue.

Tests: `goodsView.test.ts` (rows at level 1 and 5, labels, `buyLabel(amount, price)`, `shortFor`), `runeExchange.test.ts` (partners, confirm and done lines), `TradingPostScene.test.ts` (eight smoke tests in a headless Phaser game over jsdom, driven through the probe: Goods at level 1 on one page, Buy 1/Buy 5 and "Buy what is short" enabled only when their refusals are null, the rumour's Buy, the exchange's confirm for gold, Back). e2e: the "no Goods filter" test rewritten (Goods at level 4 lists the eight materials and the rumour, no partner's good); new "buys 15 stone at a level 1 post and raises the post to 2 with it" (also asserts the encampment's refusal carries the post's note) and "sells a rumour at the post, and the map knows the nest it names" (`sighted` and `seen` in the World probe). Layout checked by screenshots at 840×560 (Goods with all three buttons and a refusal; the rumour refused; the exchange's worst case, ten partners and a refusal).

Deviations and notes:
- **The stone e2e starts with 85 gold, not 45.** Post 2 costs 40 gold and 15 stone, so 45 gold buys the stone but cannot pay the raise; 85 is A1's figure (0 gold left after).
- **The Goods list starts higher (y 160) with ten lines a page**, as it has no family row: at eight a page the rumour fell on a second page at level 1.
- **The exchange offers only runes of the selected rune's rank** (a rune itself only while two are held), so a mixed-rank pair cannot be picked in the scene. The smoke test asserts that a rune of another rank is not offered and that the domain refuses the pair; "disabled for too little gold" is tested through the screen. The exchange is on the Sell tab, as the plan says (the design's §5.3 says the Runes filter; the pouch is listed on Sell).
- **Scene smoke tests now boot a headless Phaser game in jsdom.** jsdom never loads an image, so the test file stubs `HTMLImageElement.src` to fire `load` (restored after); clicks emit `pointerdown` on the interactive object under a probed point. The other `*Scene.test.ts` files are unchanged.
- **Load.** The machine ran at load averages near 30 (other worktrees). One full `npm test` (#484) timed out two unrelated domain tests (policy snapshot at 60 s, a blight test at 5 s); both files passed alone (#491). The 50-campaign check took 107 s (16 s expected), past 5x, with the hash identical.

Gates: baseline `npm test` #472 (3099 passed). Focused vitest runs while writing (red, then green): `goodsView`, `runeExchange`, `TradingPostScene`. `npm test` #484: 3110 of 3112, the two failures timeouts in untouched files (policy snapshot, `blight.test.ts`) at load about 40; both files pass alone, #491. `npm run build` #492. 50-campaign check #493: `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`, identical; the refactor guard and policy snapshot ran unedited inside #484/#491. Browser: focused trading post runs #479 (15 passed); full #494 (182 of 194; 12 timeouts at load about 43, none in a trading post test); the twelve rerun #503 (eight files at once, timed out again), one file at a time #508 (10 passed), #513 (saves, passed). "takes a tier-2 node from the tree…" (`character.test.ts`) times out alone with this change (#515) and without it at HEAD (#518): load, not this step. Final `npm test` on the committed tree #519: 3105 of 3112, the seven failures all timeouts in six untouched domain files at load about 40; those six files pass alone, #520 (481 passed).

Review round 1 (opus): clean (#523 `npm test` 3112 passed, #524 trading post e2e, #527 layout shots); the Sell-tab placement of the exchange was judged immaterial and stays. Four non-blocking fixes, all made: (1) `vitest.config.ts`'s `isolate: false` comment now says the files share globals and a file that patches one restores it; `docs/reference/scenes.md` gains "Scene smoke tests" on the headless-Phaser pattern. (2) The smoke tests' game passes `autoFocus: false` (the jsdom `focus()` noise is gone), and the fixed 40 ms waits are replaced by polling: `press` waits until the probe changes, `openPost` until the Goods button shows. (3) "Buy what is short" reads "Buy 12 short for 36 gold" (it fits the 230 px button). (4) Selecting another Goods line clears the message line (smoke test added; no existing expectation broke). Gates: focused #530 (17 passed), `npm test` #531 (3112 passed), `e2e/encampment.test.ts --testTimeout=120000` #533 (35 passed). Disputed: none.
