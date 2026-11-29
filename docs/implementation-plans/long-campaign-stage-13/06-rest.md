# Step 06: Rest scaled to maximum hit points

[Index](index.md) · [Design §5.4](../../designs/long-campaign/stage-13-economy-healing-exploration.md#54-rest-scaled-to-maximum-hit-points-r6) · [Log](log.md)

**Difficulty:** engineer sonnet, reviewer opus. The rule is one formula with a fixed shape (C5) and a known list of uses, so the edits are mechanical. The reviewer is opus because this step moves play. It checks that every use is caught, including scenes, e2e and docs, that the guard stays skipped as C7 says, and that the figures are read correctly.

## Objective

A day's natural rest heals a tenth of each member's maximum hit points (at least 1), and field dressings (infirmary 3, away from home) heal a fifth. This is change set (d) of design §6. Measure it with one "four" brief, and hand the table to the orchestrator. The step does not tune.

## Requirements and context

- **S13-R6.** A day's natural rest heals `ceil(maxHp / REST_SHARE)` (at least 1, `REST_SHARE` 10). This applies to camping, to an idle party and to a garrisoned one. Field dressings (infirmary 3, away from home) heal `ceil(maxHp / DRESSING_SHARE)` (`DRESSING_SHARE` 5). Healing at the encampment is unchanged.
- **S13-A6.** A wounded level 10 fighter (89 max) camping in the field heals 9 a day. With infirmary 3 it heals 18. At the encampment it heals 30 with infirmary 1, and fully with infirmary 2. A 5-max hero heals 1. An idle party heals the natural share.
- The ladder a player sees: a tenth in the field; a fifth with field dressings; a third at home with infirmary 1; all of it at home with infirmary 2.
- `campUntilHealed`'s end condition still holds: "each day heals every wounded member at least a hit point" (`camp.ts`). Keep that comment true.
- The words: `infirmaryEffect` at level 3 becomes the C5 text. The manual's Camp line becomes "heals every hero a tenth of their hit points (at least 1)". The manual is step 10's, but this step fixes the reference lines its change makes wrong (below).
- Design §5.4, Q5: a share, not a ration. No item, stock material or simulator policy is added.
- `SAVE_VERSION` stays 36 and `LOG_SCHEMA_VERSION` 27. Healing is read, never stored (decision 12).

### Contract C5 (copied from the index, unchanged)

- In `src/game/infirmary.ts`:
  - `REST_SHARE = 10` and `DRESSING_SHARE = 5`.
  - `naturalHealing(member: Character): number` is `Math.max(1, Math.ceil(maxHp(member) / REST_SHARE))`.
  - `restHealing(world, party, member)` is unchanged at the encampment (a third at infirmary 1, all from 2). Elsewhere it is `Math.max(1, Math.ceil(maxHp / DRESSING_SHARE))` from infirmary 3, else `naturalHealing(member)`.
- `NATURAL_HEALING_PER_DAY` and `FIELD_DRESSING_PER_DAY` are removed, with `camp.ts`'s re-export. `company.ts`'s idle and garrison healing uses `naturalHealing(member)`.
- `infirmaryEffect(3, …)` reads `A day camped at <home> heals fully, and elsewhere field dressings heal a fifth of each member's hit points a day.`

### C7 for this step (copied from the index)

- The refactor guard stays under `it.skip`, as step 04 left it, with the comment `Skipped in stage 13 steps 04 to 06 while the change sets move play; re-recorded and restored in step 07.`
- Do not edit `GUARD_RECORDS` or `GUARD_EVENTS_SHA256`.
- The 50-campaign hash moves. Record the kept change's hash in `log.md` (Guard references table, "06"). It is not a reference.
- The policy snapshot (`src/engine/policies.test.ts`) must stay green. Healing is outside battle, so it should not move. If it fails, stop (stop rules).

## Dependencies and prerequisites

- **Step 05 done** (index status `done`). It leaves:
  - C1's record fields and lines (step 01);
  - C2 (step 02);
  - the screen (step 03);
  - C3 with `TIER_TWO_LEVEL` 3 and the kept trials (step 04);
  - C4 (step 05);
  - the refactor guard skipped.
- Read step 05's table in `log.md`. It is this step's "before" for every measure.
- `node_modules` exists (step 01's `npm ci`). Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-13`.
- No blockers.

## Scope and implementation guidance

**Inspected uses at `c3c223f`.** Grep again: steps 01 to 05 may have added uses.

- `src/game/infirmary.ts`:
  - the constants `NATURAL_HEALING_PER_DAY` (1) and `FIELD_DRESSING_PER_DAY` (3);
  - `restHealing`;
  - `infirmaryEffect` (level 3 text);
  - the module doc comment, which names `FIELD_DRESSING_PER_DAY`.
- `src/game/camp.ts`:
  - line 22, `export { NATURAL_HEALING_PER_DAY } from './infirmary.ts'`: remove it;
  - the module doc comment at line 14 (`NATURAL_HEALING_PER_DAY` without one): reword to the share.
- `src/game/company.ts`:
  - line 6 imports `NATURAL_HEALING_PER_DAY` from `./camp.ts`;
  - line 311 in `partyDay`'s `idle`/`garrison` case reads `Math.min(NATURAL_HEALING_PER_DAY, Math.max(0, maxHp(member) - member.hp))`. Make it `Math.min(naturalHealing(member), …)`, imported from `./infirmary.ts`. Check that this edge already exists or is cycle-safe: it must be called only inside the function, never at load.
- Tests:
  - `src/game/camp.test.ts` (lines 3, 23, 25, 197, 205);
  - `src/game/infirmary.test.ts` (lines 5, 19, 33, 34, 38: the table of healing by infirmary level);
  - `src/game/company.test.ts` (idle and garrison healing, if it asserts 1 a day; grep).
- `src/scenes/`: grep for `NATURAL_HEALING`, "1 hp" and "a day" healing words (for example `gearCompare.test.ts` matched a healing phrase; check whether it is about rest). Any scene text stating 1 a day or 3 a day changes to the share.
- `e2e/world.test.ts`, "reports and saves idle healing from both time controls, keeping the party idle" (about lines 585 to 610):
  - The test sets Aldric (35 max) to 4 hp.
  - It expects `Rest heals 1 hp.` after Next day, and the saved hp `5`.
  - It then expects `30 days passed quietly. Rest heals 30 hp.`
  - Under C5, Aldric heals `ceil(35/10)` = 4 a day: 8 after the first day, and full after 7 more days (27 hp).
  - Work out what the scene now says, from the domain and by running it, and update the expectations and the comment ("31 short: a day, then thirty"). If "until something" now stops when the party is whole, the message and the turn count change too. Assert what the game does, and make sure the test still covers both time controls and the save.
  - Also check line 654's comment ("Short of what a day's rest and the mage's heals restore together"): its setup may assume 1 a day of rest.
- `scripts/simulate.ts` and `scripts/simulate.test.ts`:
  - grep for the removed constants;
  - camp-day or healing assertions in simulator tests (for example `campDays` or a "camps until healed" test) may change with the rule. Update them as behaviour tests, saying why.
- Docs this step makes wrong. Fix them here; step 10 does the manual:
  - `docs/reference/game.md` line 103 (idle and garrisoned parties heal `NATURAL_HEALING_PER_DAY` (1)), line 142 (camping heals `NATURAL_HEALING_PER_DAY` (1) … 3 a day elsewhere) and line 254 if its wording names the constant;
  - `.claude/skills/yomi-balance/levers.md`, if it names healing per day (grep).
  - `src/game/CLAUDE.md`'s `infirmary.ts` line ("the infirmary and `restHealing`") still holds; leave it unless it becomes wrong.

**Exclusions.**
- No ration item.
- No change to healing at the encampment.
- No change to `autoHeal` or spells.
- No tuning: `REST_SHARE` is a step 07 offset.
- Do not touch the manual (step 10). Do not re-record the guard (step 07).

**Skills to load:**
- `.claude/skills/yomi-balance/`: `bands.md`, `guards.md`, `running.md` and `levers.md` ("When to retune": healing moves the simulator's figures);
- `e2e/CLAUDE.md`, before editing the e2e test.

## Verification

1. **Domain tests (S13-A6).** Run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npx vitest run src/game/infirmary.test.ts src/game/camp.test.ts src/game/company.test.ts` through `runlog`. They must cover:
   - `restHealing` for an 89-max member: 9 in the field with no infirmary; 18 in the field with infirmary 3; 30 at the encampment with infirmary 1; 89 (full) at the encampment with infirmary 2. Build the member at level 10, or set its maximum through its stats; do not stub `maxHp`.
   - A 5-max member heals 1 in the field (`naturalHealing` floor). The dressings floor is also 1.
   - An idle party and a garrisoned party heal each living member `naturalHealing`, capped at the maximum, through `passDay` / `advance`. A fallen member (hp 0) is not healed.
   - `campUntilHealed` still ends, with fewer days than before for a large wound.
   - `infirmaryEffect(3, home)` gives C5's text.
2. **Grep:** `grep -rn "NATURAL_HEALING_PER_DAY\|FIELD_DRESSING_PER_DAY" src scripts e2e docs/reference .claude` returns nothing. The manual's lines are step 10's.
3. **`npm test`** passes through `runlog`. The refactor guard shows as skipped. The policy snapshot passes.
4. **`npm run build`** passes.
5. **Browser:** run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run test:browser -- -t "idle healing"` through `runlog`, then any other e2e test that camps or reads rest (grep `e2e/` for `Camped`, `Rest heals`, `campUntilHealed`). If several files are touched, run the whole `npm run test:browser`.
6. **The 50-campaign check** (index command), after the change is final. Record the hash in `log.md` as "06". It is expected to differ from step 05's.
7. **One "four" brief to `yomi-measure`** (C9: `one`, `company`, `rl10`, `long` (100), seed 1, about 13 min, up to 25). Use the label `s13-06`, and run nothing else meanwhile. Report in `log.md`, "Step 06", against step 05's figures and the bands:
   - `one`, `company` and `rl10`;
   - days and heroes dead from `one`;
   - camp days and hit points healed (the `Hit points healed between battles` line), which should go down;
   - C6's readings from `long`, including `Kit at 10` for `long` and `rl10`, the post and workshop levels, `goldAtEnd`, `goldOnMaterials`, `runesExchanged` and `mindRunesUncast`.

**Stop rules** (index). Stop, keep the tree clean and bring the figures to the orchestrator if:
- a run fails, or takes over twice its C9 time;
- an early run shows `out of days` campaigns;
- the change would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised;
- the policy snapshot fails.

A band pushed out is **not** a stop here and is not tuned here. Report it: step 07 offsets it (days below 243 → `REST_SHARE` up; days above 297 → drop trial C first, then `REST_SHARE` down). Only the user changes a band or accepts an out-of-band figure.

## Completion criteria

- [ ] C5 is in as written. The two constants and `camp.ts`'s re-export are gone, and no use is left in `src`, `scripts`, `e2e`, `docs/reference` or `.claude`.
- [ ] Idle and garrison healing use `naturalHealing`, and the `infirmaryEffect` level 3 text matches C5.
- [ ] S13-A6 is covered by domain tests. The e2e idle-healing test asserts the new figures, and the browser runs pass.
- [ ] `npm test` (guard skipped, policy snapshot green) and `npm run build` pass, with their `runlog` IDs recorded.
- [ ] The 50-campaign hash is recorded in `log.md`'s Guard references as "06".
- [ ] The "four" brief's table is in `log.md`, "Step 06", against step 05 and the bands, with C6's readings.
- [ ] `docs/reference/game.md` lines 103 and 142 (and any balance-skill line) state the share.
- [ ] Committed as `Stage 13 step 06: rest scaled to maximum hit points`, files staged by path, with the headline figures in the message. No push.
- [ ] Index row 06 is set to `done` with the commit hash. The table goes to the orchestrator (checkpoint).

## Execution record

Built test-first (S13-A6 in `infirmary.test.ts`: a level 10 fighter, a 5-maximum hero made through a gear item's negative `maxHp`, field and encampment by level; the infirmary text; fallen not healed in `company.test.ts`). Runs: gate #590/#591; red-green by `vitest` on the three files; `npm test` #592 (3 failed: two `scripts/simulate.test.ts` idle/garrison healing cases that assumed 1 a day, and the `worldMap.test.ts` seeded-session characterization), #593 and #600 green; build #594; e2e #595 (idle healing), #596/#597 (the "shows Camping" test failed), #598, #599 (70 passed); 50-campaign #601; measure brief as in `log.md`.

Deviations and facts for later steps:
- `worldMap.test.ts`'s seeded-session characterization re-recorded (`SESSION_TURN` 146 to 126, new SHA, comment): healing changed the camps, a rule change, not a refactor.
- Camp tests with exact day counts re-pointed (`camp.test.ts` `RESULT` days 4 to 2, events 3 to 0); idle/garrison simulate test now reads `naturalHealing`.
- e2e: idle healing Aldric 4 hp: `Rest heals 4 hp.`, saved 8, then `30 days passed quietly. Rest heals 27 hp.` ("until something" does not stop on a whole party). "shows Camping" wound changed 4 to 7 hp: `autoHeal` skips a heal that would overheal, so a wound leaving 3 over after rest took a second day.
- Docs: `docs/reference/game.md` lines 105 and 144, `characters.md` line 130; `levers.md` names healing generally, unchanged. The manual is step 10's.
- The 50-campaign hash moved (20 of 50, 257 days). No `SAVE_VERSION`/`LOG_SCHEMA_VERSION` change; policy snapshot green; no stop rule fired.
- Bands: `one` 214 (floor 215), `company` 216 (floor 220), `rl10` 357 (floor 370) all below; `long` Source 0 of 100.

