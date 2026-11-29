# Step 04: One simulator policy

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§2 "One simulator policy", S12-R2) · [Parties reference](../../designs/long-campaign/reference/multiple-parties.md) §7.2.3 · [Gear reference](../../designs/long-campaign/reference/gear-and-runes.md) §6, §7.2.3 · [Economy reference](../../designs/long-campaign/reference/economy-and-trade-routes.md) §7.2 · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) reads the simulator's company, gear, rune and errand policies together, judges where they conflict, chooses the simpler rule, and changes the spend order without touching the early campaign: each change must be gated on something the `--near-source` campaign never reaches, which takes reading the guard's records and the code paths closely. The reviewer (opus) checks the gating claim against the 50-campaign hash and the guard, that the stated order is the code's order, and that no tuning constant moved (that is step 05).

## 1. Objective

Make the simulator's campaign policy one policy, checked as a whole (S12-R2):
- **the guard defends routes;**
- **the vanguard is reinforced through meetings;**
- **home visits buy, forge and rune in a stated order,** recorded as C4.

Fix the spend order so forging is not starved by recruits and building, the policy half of the gear lag (T2). Resolve each conflict found in favour of the simpler rule. Measure the effect on `long` and `long-one` (100); read C5, but do not tune toward it (step 05 owns the economy levers). The early campaign is unchanged (C7).

## 2. Requirements and context

- **Design §2:** "The company roles (stage 6), the gear policy (stage 10), the rune policy (stage 4) and the economy errands (stages 7 and 8) are checked together: the guard defends routes; the vanguard reinforces through meetings; home visits buy, forge and rune in a stated order. Any conflicts found are resolved in favour of the simpler rule, and the order is recorded in CLAUDE.md."
- **Parties §7.2.3:** with `--parties 1` against the default, the company cuts the vanguard's walking days home and the guard records promotions.
- **Gear §7.2.3:** gear tiers and sockets at levels 5, 10, 15 and 20 track the §5.8 table within a tier; if they lag, tune the economy, not the foes.
- **Stage 11's long run** (100, seed 1, `--log none`; `log.md` of stage 11, step 14): Source 0, fell 100, 739 days, 26.8 battles; walking 676.7 (144.3 home); trading post, workshop, infirmary 2.1, 1.5, 1.5; 304 gold on gear, **82** on forging; Kit lines at 5 (84), 10 (38), 15 (3): every role tier 1.0, 0.0 runes, forge-ready none. Step 01 of this stage re-measures it (`log.md`, "Step 01"), with `long-one`.

### Decisions from the index (unchanged)

4. **One simulator policy** (S12-R2, step 04), as the code stands (step 04 checks it): the guard already defends routes (`guardChoice` priorities 4 and 5, `routeRaiders`); the vanguard is reinforced only by a guard walking to meet it (`canReinforce`, `meet`, `promote`), and never seeks a meeting itself; the home visit recruits and builds before it forges (`carryOut` 'hall' → `visitGuildHall`, `formGuard`, `visitFacilities`: sell, raise post, workshop, infirmary, routes, Lodge, **forge**, buy tiers 1–2, temper, runecraft, craft, shrine). Step 04 states one order for the home visit (buy, forge and rune), resolves conflicts in favour of the simpler rule, and adds a vanguard-side meeting only if the guard-side one leaves `promotions` at about 0 in `long`. C4.
5. **Gating, so the early game is untouched before step 06**: the simulator's forging, routes, contact and towers, tier-2 buying (no gold in the guard's records), the hall past 3 and guards never reach the `--ready-level 7 --near-source --parties 1` campaign; recruiting order, building order, tempering, rune fusing, crafting, `improveErrand` and `nextTarget` do. Steps 04 and 05 gate each change on what the early campaign never reaches (workshop level 4, trading post 4, hall 4, more than one party, or a threat above 5). A change that cannot be gated and is needed is not made there: the step records it and step 06 makes it (C7).
6. **T2 levers** (step 05), gear §6's order: the outer sites' yields (`RESOURCE_YIELDS`, `territory.ts`), rune sale prices, forge and temper costs (`FORGE_GOLD`, `FORGE_MATERIAL`, `FORGE_LEVEL`, `temperCost`); before them, the policy's spend order (step 04). Foes are not a T2 lever (gear §7.2.3).
17. **Out of scope:** new mechanics (anything the tuning shows missing goes into a new design, listed in the notes), hero-side levers, auto-resolve.

### Contracts (copied unchanged from the index)

**C4. The one policy (step 04).** The home visit's order is one ordered list, written in `visitFacilities`' (or `carryOut`'s) doc comment, in `scripts/CLAUDE.md` (one line) and in `docs/reference/simulator.md` "Campaigns": recruit and hall, then buy, forge and rune in the order step 04 states (and builds before them only where the list says). Roles: the guard defends routes; the vanguard is reinforced through meetings (C4's reading in decision 4). Steps 05 to 07 tune numbers without reordering it; a reorder after step 04 goes to the orchestrator.

**C5. "Gear tracks the expected kit within a tier" (steps 04, 05, 08).** From `long`'s `Kit at <mark>` lines: at each mark (5, 10, 15, 20) reached by at least 10 of the campaigns, each role's main-hand tier is at least `expectedKit(mark).tier − 1` (2 → 1, 3 → 2, 4 → 3, 5 → 4); runes worn read against the sockets range and reported, not gated. The forge-ready line is report only.

**C7. Guard regime.** Steps 02–05: the refactor guard unedited and green; the 50-campaign hash identical to `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216` (schema 27). Step 06: re-records both and writes the new reference in `log.md` and here. Steps 07–10: identical to step 06's; a move goes to the orchestrator.

### Shared constraints (from the index, unchanged)

- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`): `npm test` (`tsc && vitest run`) is the gate before every commit; `npx vitest run <file>` for one file; `npm run build` before a step's commit that touches `src/`; verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements** go through the `yomi-measure` agent, by the measure names of `.claude/skills/yomi-balance/bands.md`. **Never two simulations at once.** Batch the step's measures into one `yomi-measure` brief, in the order §5 gives. `long` (100) took 76 s at 739 days, 4 min at 1,414.
- **The 50-campaign check** before committing, against C7's reference, recorded "identical" or the diff in `log.md`:

  ```sh
  PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
  shasum -a 256 logs/guard-50.jsonl
  ```
- **The refactor guard.** `scripts/simulate.test.ts`, `describe('the refactor guard')`, args `--campaign --battles 5 --seed 1 --parties 1 --ready-level 7 --near-source`; `GUARD_RECORDS`, `GUARD_EVENTS_SHA256`. Rules: `.claude/skills/yomi-balance/guards.md`.
- **Determinism.** No change adds, drops or reorders a draw of the world RNG or a battle's RNG in the early campaign.
- **Import cycles.** `blight`/`territory`/`worldMap`/`trade`, `company` and the day-passing modules: nothing calls across at module load.
- **Skills to load:** `.claude/skills/yomi-balance/` (`levers.md`, `guards.md`, `running.md`, `bands.md`). Full policy text: `docs/reference/simulator.md` "Campaigns".
- **Commits.** On `long-campaign-stage-12`, without pushing; files staged by path; "Stage 12 step 04: <title>"; no attribution lines.
- **Docs.** Fix the lines your change makes wrong (`scripts/CLAUDE.md`, `docs/reference/simulator.md`, `.claude/skills/yomi-balance/levers.md`); `bands.md` "Now" for what you measure. Caps: 8,000 bytes a directory `CLAUDE.md` (`scripts/CLAUDE.md` is at 895).

## 3. Dependencies and prerequisites

- **Step 02** done: C2 and C3 in (the `At the Source at 20` line exists; play unchanged). Step 03 may be done; it touches foe blocks and cells, not the policy.
- **Step 01's baseline** in `log.md`: `long`, `long-one`, `long --waiting` (100), the 50-check hash.
- No blocker. Q3's answer (guard re-record in step 06) decides where an ungated change goes.

## 4. Scope and implementation guidance

### 4.1 The policy as it stands (inspected at `8a5f451`, `scripts/simulate.ts`; line numbers approximate)

- **Roles.** `Role = 'vanguard' | 'guard'` (555); any party that is not `run.vanguard` is a guard (`roleOf`, 1531). `--parties` 1 to 3 (`MAX_PARTIES`); `HALL_FOR_PARTIES = [3, 4, 5]` (640). No third-party role.
- **Vanguard:** `decide` (1594): start, home, hall, choose, contact, target, then `afterBattle` (1684). `nextTarget` (1386): the Source when every member has `readyLevel` or nothing else is left; else the nest pushing hardest on the held site nearest to falling (threat at most the lowest level); else the nearest `routeRaiders` nest it is up to; else the nearest it is up to; else the nearest. `takenTargets` (1754) excludes the guards' targets.
- **Guard:** `guardChoice` (1821), in order: (1) home after a promotion (`plan.recall`); (2) `reinforce`; (3) home to refill under `GUARD_MIN_SIZE` (3) if it can hire; (4) `defend` the nest pushing hardest on the threatened site nearest to falling; (5) `defend` the nearest `routeRaiders` nest (1336); (6) `train` on the nearest nest it is up to; (7) `garrison` the threatened site with fewest days to fall; (8) home. `decideGuard` (1866).
- **Meetings:** `canReinforce` (1790): vanguard under the limit and the guard has 2+ heroes, one within 3 levels of the vanguard's lowest; or the vanguard full and the guard's best at least `SWAP_LEVELS` (2) above its lowest. The guard orders `{ kind: 'meet', party: vanguard.id }` (1909); on the same hex `carryOut` returns `promote` (2172) → `exchange` (a `member` move or a `swap` of `promotedIndex(guard)` for `weakestIndex(vanguard)`), sets `plan.recall`; a refusal sets `skipReinforce`. `record.promotions` counts them. The vanguard never seeks a meeting.
- **Errands:** `hallErrand` (679): home when the stock affords the next hall level (to `hallCap(parties)`) and no held site is threatened, or to fill an empty place when a recruit is affordable, unless `guarded`. `improveErrand` (1293, `IMPROVE_ERRAND_RADIUS` 6, fort first under `FORT_FIRST_DAYS` 30). `contactErrand` (1327, `CONTACT_DETOUR` 8; null while `routeLimit` is 0, i.e. trading post under 4, or a site is threatened). `towerErrand` (1352, `TOWER_ERRAND_RADIUS` 6; needs an open route and `TOWER_COST`).
- **The home visit** (`carryOut` case `'hall'`, 2129):
  1. `visitGuildHall` (701): raise the hall to `hallCap`, fill empty places (`hire`, `autoAdvance`; `RECRUIT_COST` 10, `src/game/guildHall.ts:37`);
  2. `formGuard` (721) in a loop: reserves, then recruits;
  3. `visitFacilities` (1212): `sellAll`; sell surplus over `materialNeeds` (never `NEVER_SOLD`); `raiseTradingPost`, `upgradeWorkshop`, `raiseInfirmary`; `openRoute` for `routeChoices`; `raiseLodge` to `lodgeCap`; **`forgeGear`** (968; tiers 3–5 in `FORGE_SLOTS` order, `forgeChoice` 911, `wantsFamily` 825; needs workshop `FORGE_LEVEL[3]`, i.e. 4); buy tiers 1–2 (`GEAR_SLOTS`, dearest of the worn family that beats the worn item); `sellAll` again; `temperGear` (989; workshop 3); `runecraftGear` (1124; fuse Lesser triples, buy a Lesser rune per empty socket in `RUNE_ORDER` 1102, embed highest rank first); `craftGear` (1048); `raiseShrine` with what is left.
- **The record:** `Kit at <mark>` lines from `noteMarks` (616) / `kitSummary` (2895) / `kitLines` (2910); forge-ready when the workshop is at least `FORGE_LEVEL[3]`. `Walking:` from `walkingLine` (2925).

### 4.2 What the early campaign reaches (decision 5)

The guard's five records end at hall 3, trading post 1, workshop 0–1, `goldOnGear` 0, recruits 0–3, one party. So these never run there and may change freely: `forgeGear`, routes (`openRoute`, `contactErrand`, `towerErrand`), market income, tier-2 buying (while it spends no gold there), hall levels 4–5, `formGuard`, `guardChoice`, meetings and promotion. These **do** run there and must not change behaviour in it: `visitGuildHall`'s recruiting and hall order, the building order (post, workshop, infirmary, Lodge, shrine), selling and `materialNeeds`, `temperGear`, `runecraftGear`'s fusing, `craftGear`, `improveErrand`, `nextTarget`, `hallErrand`, `afterBattle`, healing and camping. Gate a change on one of: workshop at least 4, trading post at least 4, hall at least 4, more than one party, or a target threat above 5. If a gate is not possible and the change is needed, do not make it: record it in the execution record as "for step 06" with the reason (step 06 makes it with the guard re-record).

### 4.3 The work

1. **Check the policies together.** Read the roles, the errands and the home visit as one policy; list every conflict (for example: the hall errand and recruits for replacement parties taking the gold forging needs; buildings raised before forging in the same visit; the guard's "home to refill" against its route defence; the contact detour pulling the vanguard). For each, the simpler rule wins; write the list and the choice in the execution record.
2. **State the home-visit order** (C4): one ordered list, recruit and hall first, then buy, forge and rune, with buildings placed where the list says. The aim is that forging tiers 3–5 is not starved: for instance raising the workshop toward 4 and forging before recruits beyond the vanguard's empty places or replacement guards, or before the Lodge and shrine. Gate every reorder as §4.2 says. Write the list in `visitFacilities`' (or `carryOut`'s) doc comment, as one line in `scripts/CLAUDE.md`, and in `docs/reference/simulator.md` "Campaigns".
3. **The guard defends routes:** confirm priorities 4 and 5 do so; change only a conflict found in item 1.
4. **The vanguard is reinforced through meetings:** read `promotions` on `long` (100) after items 1–3. If it is about 0 (under 0.5 a campaign), add the simplest vanguard-side rule that brings a meeting about (for example, the vanguard heading home meets a guard within a few hexes instead); else keep the guard-side meeting as the policy. Gated by "more than one party".
5. **Tests.** A test per policy change in `scripts/simulate.test.ts` (the order of a home visit with a forge-ready workshop; a gated branch not taken in a one-party, workshop-below-4 game; the vanguard-side meeting if added). Tests are deterministic (seeded `mulberry32`).
6. **Record lines** you need to read the change may be added (report only, drawing nothing); a new `CampaignRecord` field must be absent in the early campaign so `GUARD_RECORDS` stays equal.

### 4.4 Exclusions

- No tuning constant changes (`RESOURCE_YIELDS`, `FORGE_*`, `temperCost`, rune prices, `RECRUIT_COST`, blight, foes): step 05 and later.
- No change to the game's rules in `src/` beyond what the simulator calls; no new mechanic; no scene change.
- No band or `bands.md` reading changes beyond "Now".

## 5. Verification

- `npm test` green, the refactor guard unedited; the 50-campaign hash identical to C7's reference (`1e85d023…ed216`). If either moves, find the change that reached the early campaign and gate it or move it to step 06.
- One `yomi-measure` brief, label `s12-04`, in order: `long` (100), `long-one` (100). Record in `log.md` ("Step 04") against step 01: Source, fell, days, battles; walking (home); promotions and guard battles; trading post, workshop, infirmary; gold on gear, forging and tempering; recruits; every `Kit at` and forge-ready line, read against C5 (report, not a gate here).
- `npm run build` if `src/` changed.

## 6. Completion criteria

- [x] Conflicts listed with the simpler rule chosen; the home-visit order stated (C4) in the doc comment, `scripts/CLAUDE.md` and `docs/reference/simulator.md`.
- [x] Guard-side route defence confirmed; vanguard reinforcement through meetings in place (promotions recorded above about 0 in `long`, or the added rule).
- [x] Every change gated (§4.2), or recorded "for step 06" with its reason.
- [x] Tests added; `npm test` green; guard unedited; 50-check identical (runlog IDs, hash in `log.md`).
- [x] `long` and `long-one` (100) measured and recorded, C5 read against `expectedKit`.
- [x] Commit(s) "Stage 12 step 04: …"; the index's step 04 row updated with status and commits.

## 7. Execution record

### Round 1 (engineer, opus), 2026-11-28

**What the code does, diagnosed** (scratch harness over `startCampaign`/`decide`/`carryOut`, seed 1, no tracked file): the long campaign's gear lag is not mainly a spend-order problem.
- The vanguard goes home only on the hall errand (a hall level, or an empty place). After hall 3 and a full party, visits are 100 to 390 days apart (campaign 1: d309, d695, d830), and gold piles up unspent (campaign 5: 684, campaign 9: 747, at post 1 and workshop 1).
- **Stone is the binding constraint.** In campaigns 5 and 9, stone was 0 at every visit. The post's level 2 and the workshop's level 2 each need 15 stone, so both stay at 1 while iron, copper and crystal are sold as surplus. Mithril, which workshop level 4 needs, reached the stock in 2 of 20 long campaigns. This is economy, step 05's (`RESOURCE_YIELDS`, where quarries lie).
- Guards: in `long`, guards are hall-level recruits (level 5) with no nests at their level, so they idle at home (0.1 battles). Their meet walks (up to 49 hexes) arrive after the vanguard is wiped, so promotions are 0.
- **Gates (decision 5) checked against the code**: 60 `rl10` campaigns from seed 1 reached hall 4 and 5, formed guards (from day ~456), had promotions (2 in one campaign), post 5 and 6, and mithril in 9. So "more than one party", "hall 4", "post 4" and "threat above 5" do **not** keep `rl10` untouched. Only **workshop 4** holds: the most reached in 60 `rl10` campaigns was 3.

**Conflicts found, and the simpler rule chosen**
1. *The home visit's buildings before the forge.* At a forging workshop, the post, infirmary, routes and Lodge took the gold first. Rule: from a level 4 workshop, the workshop and the forge come first. Gated on workshop 4. Made.
2. *No reason to go home to spend.* Only the hall errand calls the party home. Rule: the vanguard also goes home when the workshop forges and the stock pays for every member's next forged main hand together (`forgeErrand`). This is a single bundle, so it is not a walk for each 30 gold. Gated on workshop 4. Made.
3. *A home errand for building levels 1 to 3 (post, workshop).* Ungatable, because it reaches the early campaign. It is also not needed: the block is stone, not visits. Not made, and not passed on.
4. *Guards forging on their own visits with the vanguard's gold.* The simpler rule is one visit for every party, with no exception, and guards rarely see a level 4 workshop. Kept as is.
5. *Guards formed (and the hall raised to 4 and 5) before the forge.* Moving them later would make the hall errand walk home for a hall the visit then spends elsewhere, a loop of walks. The simpler rule is that the errand that brought the party home is served first. Kept.
6. *The guard's "home to refill" before route defence; the contact detour.* Both are consistent. Contact needs post 4, and a guard short of 3 heroes cannot fight. Kept. **The guard defends routes** (priorities 4 and 5) only from nests at or below its lowest level, so in `long` (level-5 guards, raiders at 7+) it defends none: 0.2 guard battles. That is a finding, not changed: changing who a guard may fight is a rule and balance change, not a simplification.
7. *The guarded vanguard does not refill at the hall but waits for a promotion that seldom comes.* Kept: it is the "reinforced through meetings" rule itself (C4).

**Deferred to step 06: the vanguard-side meeting.** `promotions` in `long` is 0.0 after items 1 to 3, so §4.3 item 4 calls for the rule. It cannot be gated, because `rl10` forms guards and promotes. Trial (uncommitted, reverted): in `decide`'s `start`, after the confronting check, the vanguard answers a guard whose `meet` order is on it with a `meet` order of its own on that guard (`!plan.skipReinforce`, not on the same hex). `long` (100, seed 1, `logs/s12-04-meet-long.txt`, against the committed code's `s12-04-long.txt`): Source 1 (0), 766 days (776), promotions **0.2** (0.0), guard battles 0.3 (0.2), walking 698.3 (706.9), wipes 3.5 (3.8); kit at 15 (5 campaigns) fighter 2.4, archer 1.9, mage 2.3. Promotions stay under 0.5 a campaign, because meetings are rare while guards idle at their recruit level.

**Verification**
- Tests (`scripts/simulate.test.ts`):
  - the forge before the post at a level 4 workshop;
  - the workshop raised first, then forged at level 5;
  - below level 4, the post before the workshop as before;
  - forging after the buildings when the workshop reaches 4 in the visit;
  - `forgeErrand`: never below 4; the main hands' bundle (90 gold yes, 89 no); no higher tier, no errand;
  - `decide` walks home on the forge errand at 4, not at 3.
  
  Red first (5 failing, the two "as before" tests passing), then green.
- Test runs: runlog #300 (baseline, 218 passed), #301 (226 passed, guard green and unedited), #302 `npm test` (3069 passed). No `src/` change, so no build.
- 50-campaign check: `1e85d023a1b58697ec36724720f6ad5ba8b4a5dc2362f4ff6b22605ce37ed216`, **identical**.
- Byte-identical to HEAD `6dc2595`, run in a worktree: 20 `rl10` campaigns (`6d757e57…`) and 30 `company` campaigns (`52c09538…`), from seed 1.
- Measures: `yomi-measure`, label `s12-04`: `long` 79 s, `long-one` 82 s. Figures in `log.md`, "Step 04".

**C5 read** (report): at 5, every role is at tier 1.0 against an expected 2, which is within a tier. At 10, tier 1.0 against 3 (lags). At 15 (4 campaigns), fighter 2.1, archer 1.4, mage 1.0 against 4 (lags). Step 05's economy levers are what act; above all, stone to raise the post and the workshop.

Commits: `b28f7c8` (code, tests, `scripts/CLAUDE.md`, `docs/reference/simulator.md`), and the record commit.

### Review round 1 (reviewer opus): clean, four non-blocking fixes

- `visitFacilities`' item 6 now says it runs at any workshop of level 4 or more but finds work only when the workshop reached 4 in item 5. Fixed.
- `forgeErrand`'s doc now notes that raising the workshop first (item 4) can spend the gold it priced, which is a choice for step 05. Fixed.
- The forge-errand test that built its game and party from two `home()` instances now uses one. Fixed.
- §6's boxes are ticked. "Most long campaigns never hold stone" in `levers.md` and `log.md` is replaced by the counts: 12 of the 20 traced campaigns ended at post 1, and the two traced visit by visit held no stone. Fixed.

Verification: `scripts/simulate.test.ts`, runlog #305, 226 passed. The reviewer's gates: `npm test` #304; 50-check identical; the full 500-campaign `rl10` byte-identical to step 01's.
