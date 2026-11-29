# Step 01: The baseline and the record fields

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) (§5.6 "Record", §6 "The order of measuring" item 1, §6 "The stage's own targets") · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) (`bands.md`, `running.md`, `guards.md`) · [Plan log](log.md)

**Difficulty:** sonnet / opus. The engineer (`model: "sonnet"`) adds four record fields, two summary lines and one helper, all with their shape fixed by C1. It runs `npm ci`, the tests and a fixed list of measurements through `yomi-measure`, and copies the figures into `log.md`. It does no tuning and makes no judgement beyond "identical" or "moved". The reviewer (opus, model unset) has two jobs because this step edits the refactor guard's fixture. It checks that the fixture edit adds only the four fields, with `GUARD_EVENTS_SHA256` untouched, and that no draw or order of play moved. It also checks each figure against the `.txt` line `running.md` names.

## 1. Objective

This step gives the simulator the record fields that design §6's readings need, and changes no play. It then fixes the starting figures every later step compares against, on the code as stage 12 left it plus those fields:

- the 50-campaign hash, which must be **identical** to stage 12's reference;
- the early figures `one`, `company` and `rl10` (500, `--near-source`), with days, battles and heroes dead;
- the long campaign: `long`, `long-one` and `long --waiting` (100 each, ready level 18, `--log none`), with C6's readings.

## 2. Requirements and context

- **Design §5.6, "Record":** the new fields are `goldOnMaterials` and `runesExchanged`, plus a report-only `goldAtEnd`. "These are added in the baseline step with no play change, so the baseline shows them at 0 and the stock as it was."
- **Decision 5 (index):** §6's "Mind runes found while no caster" reading has no field in the design. This step adds `mindRunesUncast`, with `hasCaster` in `loot.ts`.
- **Design §6, order of measuring, item 1:** the baseline at the stage's start is `one`, `company`, `rl10`, `long`, `long-one`, the 50-campaign check, and `--waiting` on `long`.
- **Stage 12's closing figures** (`bands.md` "Now", seed 1):
  - `one` 220 (295 days, 19.3 battles, 1.2 dead);
  - `company` 220;
  - `rl10` 360 (493 days; accepted by the user);
  - `long` (100) Source 2, 710 days, Walking 651.4 (153.6 home);
  - `long-one` Source 3, 644 days;
  - `long --waiting`: "income 1.8 a day campaigning, 0.9 waiting at home: waiting earns less".
  - The 50-campaign check is `ce0eb94e…4133b6`. `git log ef35971..c3c223f -- src scripts` should be empty; check it.
- **Versions:** `SAVE_VERSION` 36 and `LOG_SCHEMA_VERSION` 27 stay as they are. `CampaignRecord` is the simulator's and is not saved.

### C1. Record fields and summary lines (copied from the index, unchanged)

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

### C6. The stage's readings (copied from the index, unchanged)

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

## 3. Dependencies and prerequisites

- **No prior step.** This is the first step. The code is at `c3c223f` (docs only over main `ef35971`).
- **Environment:** the worktree `/Users/ryan/personal/yomi-stage-13` has no `node_modules`. Run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first. Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in this worktree. Never touch `/Users/ryan/personal/yomi` or `/Users/ryan/personal/yomi-play-ui`, and never run a simulation there.
- **What this step produces for later steps:**
  - C1's fields, `Trade` fields, summary fields, lines and `hasCaster`. Steps 04 and 05 fill `goldOnMaterials` and `runesExchanged`, and step 05 builds `usableRunes` on `hasCaster`.
  - The baseline figures in `log.md`, "Step 01". Step 04's trial B trigger reads `long`'s gold on gear and `Kit at 10` mean from them.
  - The confirmed 50-campaign reference in `log.md`'s "Guard references" table.
- **Skills:** `.claude/skills/yomi-balance/` (`running.md`, `bands.md`, `guards.md`). No `yomi-add-content` file applies, because a record field is not content.

## 4. Scope and implementation guidance

**Inspected paths** (existing at `c3c223f`):
- `scripts/simulate.ts`:
  - `CampaignRecord` (about line 456);
  - `Trade` (about 750);
  - `startCampaign`'s record literal (about 1603);
  - `fightAt` (about 2089), which calls `rewardVictory`, then `autoAdvance` and `noteMarks`, then `takeRunes`;
  - `carryOut`'s `'hall'` (about 2192);
  - `finishCampaign` (about 2375);
  - `summarizeCampaigns` (about 2845);
  - `main`'s prints (the `Tier-2 items bought:` line, about 3105).
- `src/game/loot.ts`, `src/game/guildHall.ts` (`company`), `src/character/perks.ts` (`knownSpells`).
- `scripts/simulate.test.ts`: `GUARD_RECORDS`, `GUARD_EVENTS_SHA256`, `describe('the refactor guard')` (about line 3366).

**Changes:**
1. Add `hasCaster(game)` to `loot.ts` as C1 states. Check the new imports (`company` from `guildHall.ts`, `knownSpells` from `perks.ts`) for load-time cycles: nothing may be called across at module top level.
2. Add the four `CampaignRecord` fields, each with a doc comment, initialised to 0 in `startCampaign`. Add the two `Trade` fields, 0 in `visitFacilities`' literal, and add them in `carryOut`'s `'hall'`.
   - Set `goldAtEnd` in `finishCampaign` from `world.stock.gold ?? 0`.
   - In `fightAt`, at the existing `takeRunes` call (leave it where it is; step 05 moves it), count the returned keys whose kind is `mind` while `!hasCaster(game)`, and add them to `mindRunesUncast`.
3. Add the four `avg*` fields to `CampaignSummary` and `summarizeCampaigns`, and print C1's two lines directly after `Tier-2 items bought:`.
4. **The fixture:** `GUARD_RECORDS` gains the four fields at the values the five guard campaigns give. Edit no other field and leave `GUARD_EVENTS_SHA256` unchanged. Add a line to the doc comment above `GUARD_RECORDS` in the style of stage 9 step 02's: "Stage 13 step 01: four fields added (`goldOnMaterials`, `runesExchanged` 0; `goldAtEnd` …; `mindRunesUncast` …), play unchanged."
5. **Tests** (domain, `scripts/simulate.test.ts` and `src/game/loot.test.ts`):
   - `hasCaster` is true with the ready-made party (its mage knows a spell), true with only a reserve caster, and false with no spell-knower in the parties or reserves;
   - `summarizeCampaigns` averages the new fields;
   - the printed line format, if the file already tests printed lines.
6. **Docs:**
   - `running.md`'s "Which line carries each figure" gains the two lines, keeping the file under 8,000 bytes;
   - `docs/reference/simulator.md`'s list of `CampaignRecord` fields gains the four, if it lists the fields.

**Invariants:**
- No draw, order or decision of play changes. `mindRunesUncast` and `goldAtEnd` only read state.
- `GUARD_EVENTS_SHA256` stays the same, and the 50-campaign hash is identical (C7).
- The policy snapshot is untouched.

**Excluded:**
- moving `takeRunes` (step 05);
- any use of `POST_MATERIALS` or buying (steps 02 and 04);
- `bands.md` "Now" (step 08);
- any tuning.

### C7. The guard regime for this step (from the index)

| Steps | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| start | green | `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6` (stage 12 step 06: 23 of 50, 285 days) |
| 01 | `GUARD_RECORDS` gains C1's four fields at the values the five campaigns give (records only); `GUARD_EVENTS_SHA256` unchanged; green | **identical** to the start |

## 5. Verification

1. Run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci`, then `npm test` through `runlog` (label "Stage 13 step 01 engineer"). All tests pass, the refactor guard included.
2. Run `npm run build`, because `src/game/loot.ts` changed.
3. **The 50-campaign check** (the index's command) writes `logs/guard-50.jsonl` and `logs/guard-50.txt`. Run `shasum -a 256 logs/guard-50.jsonl`. The result must be **identical** to `ce0eb94e77e2865e2c988ad2621674c5b0cdb384b12be98763a2511baf4133b6`, with 23 of 50 and 285 days in the `.txt`. The new lines are printed, with materials 0, exchanged 0.0, and gold at the end and Mind runes as measured. If the hash differs, the change moved play: find the cause and fix it before measuring further. This is a stop rule.
4. **The baseline brief:** one `yomi-measure` brief, label `s13-01`, seed 1, run in this order. Expect about 15 min in all, up to 30 on a loaded machine. Times are stage 12 step 08's, unloaded:

   | Measure | Count | Expected wall time |
   | --- | --- | --- |
   | `one` | 500 | about 156 s |
   | `company` | 500 | about 159 s |
   | `rl10` | 500 | about 350 s (stretched to 49 min once under load) |
   | `long` | 100 | about 69 s |
   | `long-one` | 100 | about 59 s |
   | `long` with `--waiting` | 100 | about 97 s |

   Ask the brief to return, for each measure, the bands table row plus these lines: `A campaign:`, `Guild hall:`, the `Trading post, workshop, infirmary:` line, `Tier-2 items bought:`, C1's two new lines, `Runes:`, `Hit points healed between battles:`, every `Kit at` line, `Walking:`, `Trade:`, and, for `--waiting`, the `Waiting check:` line.
5. **Expected:** every figure equals stage 12's closing figure (§2 above), since play is unchanged. A difference on the same code and seed means something other than this step changed. Stop and bring it to the orchestrator.
6. **Stop rules (index):** stop, keep the tree clean and bring the figures back if:
   - a run fails or takes over twice its expected time;
   - an early run shows `out of days` campaigns;
   - the hash is not identical;
   - the policy snapshot fails.
   Wall times stretched by load are recorded with the machine's load, not treated as a stop, unless they are over twice the expected time.
7. Record in `log.md`, under "Step 01":
   - the head SHA and dirty state;
   - the hash, recorded as "identical", in the "Guard references" table as step 01's;
   - one table of the bands' figures, with Now and the difference from Now;
   - C6's readings table from `long` (each role's `Kit at 10` tier and the mean, runes worn at 10, post and workshop levels, tier-2 bought, `goldAtEnd`, camp days, `mindRunesUncast`, the Source), plus `rl10`'s `Kit at 10`;
   - the walking and waiting figures;
   - the wall times and the log paths (`logs/s13-01-*`, gitignored).

## 6. Completion criteria

- [ ] `npm ci` done; `npm test` and `npm run build` pass (runlog IDs recorded).
- [ ] C1 in: four record fields, two `Trade` fields, four summary fields, two printed lines, `hasCaster`, and tests.
- [ ] `GUARD_RECORDS` gains only the four fields, the doc comment says why, and `GUARD_EVENTS_SHA256` is unchanged.
- [ ] The 50-campaign hash is identical to `ce0eb94e…4133b6`, recorded in `log.md`.
- [ ] The baseline brief has run one measure at a time. Its figures, C6's readings and wall times are in `log.md` "Step 01".
- [ ] `running.md` names the new lines, under its cap.
- [ ] Committed as "Stage 13 step 01: the baseline and the record fields", files staged by path, no attribution lines, not pushed. The index's task table shows step 01 done with the commit hash.

## 7. Execution record

Engineer (sonnet-class), 2026-11-29. Code commit `a2c8b97`. Tests written first (`hasCaster` in `loot.test.ts`; the fields and `materialsLines` in `simulate.test.ts`).
- `npm test`: 3079 passed (runlog #381; an earlier run #378 failed only on my new test's 5 s default timeout under load, fixed with 60 s). `npm run build` passed (#384).
- 50-campaign check: hash identical to `ce0eb94e...4133b6`, 23 of 50, 285 days; not under runlog.
- Baseline brief: all figures equal stage 12's; see `log.md` "Step 01".
- Deviations: the first measuring attempt was stopped at 2x on `one` under load (about 30); the coordinator raised the limit to 5x for loaded machines and the brief was rerun, all runs within it. The new test calls `runCampaign` and so carries a 60 s timeout.
- For later steps: `mindRunesUncast` is counted at the `takeRunes` call in `fightAt` (step 05 moves it); `goldAtEnd` on `long` is 220 and `Kit at 10` mean tier 1.07 are trial B's trigger references (step 04). The guard doc comment records the four fields.

Review round 1 (opus reviewer; clean; gates #426 `npm test`, #432 50-campaign check identical, #435 build). Three non-blocking findings, all fixed (comments and a test, no play moved): `walkingLine`'s doc comment moved back above it and `materialsLines` given its own; doc comments on the four new `avg*` fields; the `hasCaster` reserve-caster test now asserts the remaining party has no caster before the reserve is added, instead of a tautology. `npm test` 3079 passed (runlog #439; the first run #437 failed 6 tests in files not touched, all timeouts at load average about 30, and passed unchanged on the rerun).
