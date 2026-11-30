# Step 10: Document

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) (§5.7 "Docs", S13-R10, S13-A10, §7 "Done when") · [Stages index](../../designs/long-campaign/index.md) · [Manual skill](../../../.claude/skills/yomi-manual/SKILL.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Plan log](log.md) · Shape: [stage 12 step 10](../long-campaign-stage-12/10-document.md)

**Difficulty:** sonnet / opus. The engineer (`model: "sonnet"`) writes documentation whose content is already decided. The rules come from C2 to C5 as built, the figures from the records of steps 01 to 09, and the homes from design §5.7. The engineer also adds two screenshots to `e2e/manual.shots.ts`, following the existing shots' pattern. The reviewer (opus) checks:
- every rule the manual states against the code;
- every figure against `log.md` and `bands.md`;
- that no fact landed in the wrong home (the root `CLAUDE.md`'s "where a fact goes" table);
- that the size caps hold, `bands.md` and `src/game/CLAUDE.md` especially.

## 1. Objective

Bring every document up to stage 13's rules and figures:
- the player's manual and its trading post screenshots (with new shots of the Goods list at level 1 and the rune exchange);
- `docs/reference/game.md` and `simulator.md`;
- the `yomi-balance` skill;
- the CLAUDE.md lines that the earlier steps left for this one;
- the stage design's Implementation notes, with step 09's play notes;
- the stages index row 13.

No rule, constant, band or fixture changes in this step, and no simulation runs.

## 2. Requirements and context

- **S13-R10:** the manual, the reference docs and the balance skill are updated, and the manual's screenshots of the trading post are retaken.
- **S13-A10:** the manual states the new rules, and its trading post screenshots show the Goods list at level 1 and the exchange.
- **Design §7, "Done when":** the tests pass, the bands hold (or the user decided), the stage targets are reported, the docs are current, and the play script is walked and noted in the stage's implementation notes.
- **The rules to state** (from the index's contracts, unchanged):
  - **C2.** From level 1, the post sells `POST_MATERIALS` (iron, timber, peat, silver, stone, salt, copper, crystal) at `MATERIAL_PRICE` (3) gold a unit, in whole amounts. A facility's, the hall's or the Lodge's "more than the stock holds" refusal adds ` The trading post sells <list> at 3 gold a unit.` From post level 1, two held runes of one rank are exchanged for one of that rank of a kind in `SHOP_RUNES` (Ember, Rime, Storm, Stone, Wind, Life), for `EXCHANGE_GOLD_PER_RANK` (5) × rank gold. A rumour costs `RUMOUR_GOLD` (10). It sights the unsighted nest nearest the encampment (never the Source) and marks its hex seen, and is refused with "Travellers know of no nest you have not found."
  - **C3.** `TIER_TWO_LEVEL` is 3: tier 2 at every grade is sold from the post's level 3. The Market (4) keeps its income, its rank 2 runes and its routes. In the simulator, the home visit buys shortfalls for buildings (`purchasable`, `buyAndRaise`), the hall errand reads `purchasable`, and trial B or C applies if step 04 or 07 kept it.
  - **C4.** Rune loot leaves out Mind while no hero of the company (parties and reserves) knows a spell. Runes are rolled after `rewardVictory` buries the fallen, in both callers. The simulator exchanges unused runes (`UNUSED_RUNES`) for a socket's need (`exchangeForSockets`), before fusing.
  - **C5.** A day's natural rest heals a tenth of maximum hit points, rounded up, at least 1 (`REST_SHARE` 10). This applies to camping, to idle parties and to garrisoned ones. Field dressings (infirmary 3, away from home) heal a fifth (`DRESSING_SHARE` 5). Healing at the encampment is unchanged: a third at infirmary 1, all from 2.
  - **C1.** The record's new fields and their two printed lines (`Materials bought: …; runes exchanged: …` and `Gold at the end: …; Mind runes found with no caster: …`).
- **Any constant step 07 retuned** (for example `MATERIAL_PRICE`, `REST_SHARE`, `TIER_TWO_LEVEL` or the Horror's hit points) is stated at its value after step 07, from `log.md` "Step 07". The index's contracts record the design's values.
- **The design's docs list (§5.7), and where each item goes:**

| Document | What changes | Notes |
| --- | --- | --- |
| `docs/manual/README.md` §3 "Camping and other actions" (line 226) | camping heals a tenth of each hero's hit points a day (at least 1); idle and garrisoned parties likewise | `e2e/world.test.ts`'s camp lines were changed in step 06; the manual's text must match the game's words |
| §"Tiers" paragraph (line 642, "Only a level 4 trading post sells them") | tier 2 from a level 3 post (`TIER_TWO_LEVEL`, step 04) | found by step 04's review |
| §3 "Fog of war" (line 155) | rumours: what they reveal, their price, never the Source | — |
| §9 "The trading post" (line 656) and the facilities table (line 589) | materials at 3 gold from level 1; tier 2 from level 3 ("level 3 adds tier 2"); the exchange; rumours; the Goods filter from level 1 (materials and the rumour row first, partners' goods from the Market Hall); "Buy what is short" | the table's "Sells …" cell moves steel gear to level 3 |
| §9 "Runes" (line 721) | Mind drops only while someone in the company knows a spell; the exchange (two for one, 5 gold a rank, for the post's six kinds) | — |
| §9 "The infirmary" (line 756) | field dressings heal a fifth a day | — |
| `docs/reference/game.md` | the Trading post, Infirmary, Loot and Fog of war sections; "Orders and the day loop" (line 103: idle healing) and Camping (line 142); Scaling's History gets a stage 13 line (early figures before and after, the offsets used, the long run's C6 readings) | Line numbers are at `c3c223f`; search for `NATURAL_HEALING_PER_DAY` and `FIELD_DRESSING_PER_DAY` |
| `docs/reference/simulator.md` | "Campaigns": the home visit's order with buying (trial A, and B if kept), the exchange policy before fusing, `buyErrand` if kept; the record's four new fields and two lines; "What a tuner needs to know, in full": the new levers | step 04 wrote the order lines it changed; check they are current and complete |
| `.claude/skills/yomi-balance/levers.md` | `MATERIAL_PRICE`, `TIER_TWO_LEVEL`, `REST_SHARE` / `DRESSING_SHARE`, `EXCHANGE_GOLD_PER_RANK`, `RUMOUR_GOLD` (rumours move no figure), each with its measured effect from `log.md`; fix the "the post rarely reaches 4" and "stone" wall lines for what stage 13 changed | 7,003 of 8,000 bytes at `c3c223f` |
| `.claude/skills/yomi-balance/bands.md` | step 08 set "Now". Here check that it points to `game.md` for the history and states each figure accepted by the user | **7,996 of 8,000**: any edit trims as much as it adds, moving detail to `docs/reference/game.md` |
| `.claude/skills/yomi-balance/running.md` | step 01 named C1's lines. Check that they are current | — |
| `src/game/CLAUDE.md` | the module lines that changed: `tradingPost.ts` (materials, the exchange), `infirmary.ts` (`restHealing`, `naturalHealing`), `loot.ts` (matched kinds), and the new `rumours.ts` (one line); the "scaling" sentence's figures (`one`, `company`, `rl10`) at step 08's | **7,804 of 8,000**: shorten other lines rather than grow the file; detail goes to `docs/reference/game.md` |
| `scripts/CLAUDE.md` | the policy order line (buying shortfalls; the exchange; the buy errand if kept) | step 04 wrote it; check it is current |
| `docs/designs/long-campaign/index.md` | row 13 (line 45) closes in the form finished rows use; "The early-game guard" convention line gets stage 13's figure | — |
| `docs/designs/long-campaign/stage-13-economy-healing-exploration.md` | `## Implementation notes` and the Status set to done | see §4 step 6 |

- **Screenshots** (the `yomi-manual` skill: `SKILL.md` and `screenshots.md`). `npm run manual:screenshots` runs `e2e/manual.shots.ts` under `vitest.manual.config.ts`, outside `npm run test:browser`. One image is taken with `npm run manual:screenshots -- -t "<it name>"`. `shot(game, name)` writes `docs/manual/images/<name>.png`. The trading post shots today:
  - `trading-post`: Buy tab, the steel war hammer selected at level 4;
  - `trading-post-runes`: the Buy tab's Runes filter;
  - `trading-post-goods`: the Market Hall's Goods filter with Stonehollow's mithril selected.

  This step adds two shots, each in an existing or a new `it`:
  - `trading-post-goods-level-1`: a level 1 post's Goods filter, with the materials rows, the rumour row, and a material such as Stone selected so that its Buy buttons show;
  - `trading-post-exchange`: the Sell tab with a held rune's Exchange chosen, the pair and kind picked and the confirm line showing (for example "Exchange Mind II and Mind II for Ember II: 10 gold"). Put the runes in the pouch through the console's `give`, or the shot's existing setup.

  Embed both in the manual's trading post and runes text with `![alt](images/<name>.png)`. `trading-post` and `trading-post-goods` are retaken: the first because steel now sells from level 3, the second because the Goods list now leads with the post's materials. Look at every changed PNG. Keep only the images that changed visibly or whose content changed, and revert the rest as animation noise (as stage 12 did), saying which in the record.
- **The feature record** (`docs/features/long-campaign-stage-13.md`) belongs to the orchestrator: do not edit it.

### Shared constraints (from the index, unchanged)

- **Environment.** Work only in `/Users/ryan/personal/yomi-stage-13`. Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- **Commands:**
  - `npm test` (`tsc && vitest run`) is the gate before every commit.
  - `npm run test:browser` runs after any scene or e2e change. `manual.shots.ts` is not in it, but run the browser tests if the new shots needed a probe added to a scene (`src/testHook.ts`).
  - `npm run manual:screenshots` runs in this step.
  - Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **No simulation.** A missing figure is taken from `log.md`, or asked of the orchestrator. Never measure here.
- **C7, the guard regime:** step 10 leaves the refactor guard unedited and green, and the 50-campaign hash **identical to step 07's reference** (the index's C7 and `log.md`). This step changes no `src/` or `scripts/` code. If it must (a probe for a shot in a scene), it runs the 50-campaign check and records "identical".
- **Commits.** Commit on `long-campaign-stage-13` once `npm test` passes, without pushing. Stage files by path, images with the text. Messages read "Stage 13 step 10: <title>", with no attribution lines.
- **Docs caps** (`scripts/claudeMd.test.ts`): 16,000 bytes for the root `CLAUDE.md` (6,919 now), 8,000 for each directory's `CLAUDE.md` and each skill file, plus the skill, agent and always-loaded totals it checks. When the test fails, move detail into `docs/reference/`.
- **`.claude/` and Codex:** `.codex/agents/*.toml` are copies of `.claude/agents/*.md`. If an agent file changes (none is expected), change both.
- **Skills to load:** `.claude/skills/yomi-manual/` (`SKILL.md`, `screenshots.md`); `.claude/skills/yomi-balance/` (`bands.md`, `levers.md`, `running.md`) for the figures' wording.

## 3. Dependencies and prerequisites

- **Step 08** done: the final runs (`standard`; `long` 100; `long` 500 from seeds 1 and 2; `long --waiting`), C6's readings, and `bands.md` "Now" (`log.md`, "Step 08").
- **Step 09** done: the play notes for design §7's five sections, marked observed or inferred, in its execution record and `log.md`.
- **Steps 02 to 07's records:**
  - the rules as built (C2 to C5) and any deviation recorded;
  - trials A, B and C, and which were kept;
  - step 07's offsets with their effects, and the user's answers to any stop;
  - the guard re-record and the new 50-campaign reference (C7, step 07).
- **Step 03:** the trading post screen's layout and probe fields for Goods rows, the rumour row and the exchange. The new shots drive these.

## 4. Scope and implementation guidance

1. **Read the records first:** `log.md` (steps 01 to 09), the index's task table and each step's execution record, and `bands.md`. List the rules, constants and figures the docs will state, each with its source.
2. **Manual text:** update the sections in §2's table and reread each one afterwards. Also check the sections that might mention a changed rule:
   - "Monsters" (rune drops);
   - "The encampment" and "The guild hall" (the refusal's suffix, if the manual quotes refusals);
   - "Places" (the sites as the only source of stone, copper and silver).
3. **Screenshots:** add the two shots to `e2e/manual.shots.ts` (§2) and run `npm run manual:screenshots`. Look at every changed PNG, keep or revert each, and embed the new ones.
4. **Reference docs:** `docs/reference/game.md` (the sections in §2's table and Scaling's History), then `simulator.md`.
5. **Skill and guides:** `levers.md`, `bands.md` (check only, within the cap), `running.md`, `src/game/CLAUDE.md`, `scripts/CLAUDE.md`. Each module line is checked against the code.
6. **Stage design and index.** Add `## Implementation notes` to the stage design and set its Status to done, as stage 12's design did. The notes give:
   - the early figures before and after, with any offset and its effect;
   - trials A, B and C and what was kept;
   - C6's readings from step 08, against the design's targets;
   - the guard's re-record;
   - any figure the user accepted;
   - **step 09's play notes** (the wall, runes, healing, rumours and the stretch of play, set against stage 12 step 09's pacing table).

   Anything the stage showed missing is listed as a candidate for a new design, not built. Then close row 13 of the stages index and update its early-game guard line.
7. **Search for removed or renamed names.** `grep -rn` the `CLAUDE.md` files, `.claude/` (skills, agents, roles), `.codex/agents/*.toml`, `docs/reference/` and `docs/manual/` for:
   - `NATURAL_HEALING_PER_DAY`, `FIELD_DRESSING_PER_DAY` and "1 a day" or "1 hit point a day" wording;
   - "3 a day" (field dressings);
   - `TIER_TWO_LEVEL` 4 and "level 4 adds tier 2", "steel … level 4";
   - "sells none" (materials) and "Goods … from level 5" / "Market Hall's Goods";
   - the stage 12 figures that step 08 replaced.

   Fix each stale hit and record the commands and results.

**Exclusions:**
- no rule, constant, band, fixture or test change, except the two shots in `e2e/manual.shots.ts` (and a probe field, only if a shot needs one);
- no simulation;
- no edit to the feature record;
- no new design.

## 5. Verification

- `npm test` passes, including `scripts/claudeMd.test.ts`'s caps. Record `wc -c` of the root `CLAUDE.md`, `src/game/CLAUDE.md`, `scripts/CLAUDE.md`, `bands.md`, `levers.md` and `running.md`, each under its cap.
- `npm run manual:screenshots` passes. The two new PNGs exist and show what S13-A10 asks: the Goods list at level 1 with the materials and the rumour row, and the exchange's confirm line. Every changed PNG has been looked at and is listed as kept or reverted.
- Every rule the manual states matches the code (the reviewer reads `tradingPost.ts`, `buildings.ts`, `rumours.ts`, `infirmary.ts`, `loot.ts`). Every figure matches `log.md` or `bands.md`, and the record lists each with its source.
- The searches in step 4.7 return no stale hit.
- Relative links and image paths in the edited files resolve.
- If any `src/` or `scripts/` file changed, the 50-campaign hash is identical to step 07's reference (C7).

## 6. Completion criteria

- [ ] Manual: Camping, Fog of war, The trading post (and the facilities table), Runes and The infirmary state stage 13's rules. The two new shots are embedded, and the trading post screenshots are retaken and checked (S13-A10).
- [ ] `docs/reference/game.md` (the trading post, infirmary, loot, fog of war, day loop, camping, and Scaling's stage 13 history) and `simulator.md` (order, exchange, errand if kept, record fields, levers) are current.
- [ ] `levers.md`, `bands.md`, `running.md`, `src/game/CLAUDE.md` (with `rumours.ts`) and `scripts/CLAUDE.md` are current and under their caps.
- [ ] The stage design has its Implementation notes (with step 09's play notes) and its Status set to done. Stages index row 13 is closed and its early-game guard line updated.
- [ ] No stale name or figure is left (searches recorded). `npm test` passes. The work is committed with the images.
- [ ] Index: step 10's status and commits updated, and `log.md` has the step's summary.

## 7. Execution record

Done: see `log.md`, "Step 10: document".
