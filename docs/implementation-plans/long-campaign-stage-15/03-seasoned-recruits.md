# Step 03: Seasoned recruits

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §5.3, §4.6, §5.7, §6 (item 4; the offsets), §8 Q1 · [Log](log.md)

**Difficulty: opus / opus.** This is the stage's rule of play. It changes the player's game past hall 4, the guild hall's text, the manual and the simulator's company. Its keep rule spans the Source, the first vanguard, the kit and three early figures. The reviewer checks the rule against S15-A3 at its edges, the text in the panel, the manual against the code, and the keep decision.

## Objective

From guild hall level 4, a recruit joins at the hall's level or two levels below the company's best hero, whichever is higher (S15-R3). The hall's effect line and the manual say so (S15-R4). Measure it on the kept state after step 02 and keep it by K3, or revert it.

## Requirements and context

- **S15-R3:** `recruitLevel(game)` is `world.guildHall` below `SEASONED_HALL` (4). From it, it is `max(world.guildHall, highest − SEASONED_GAP)`. `highest` is the highest level among the company's heroes (every party and the reserves), and `SEASONED_GAP` is 2. A recruit's skill and perk points for those levels are left to spend, as now.
- **S15-R4:** the guild hall's effect line and the manual state the rule. From level 4 the line reads "recruits join at level N", with N from `recruitLevel`. The next level's line names the rule ("from level 4, recruits join two levels below your best hero").
- **S15-A3:** with the hall at 3 and a level 12 hero in the company, a recruit joins at level 3. With the hall at 4 it joins at 10; at 5, with the company's best at 6, at 5. Reserves count toward `highest`; the recruit itself does not. The recruit's points of those levels are unspent.
- **S15-A4:** the guild hall's effect line at level 4 with a level 12 hero reads "recruits join at level 10". The manual's guild hall section states the rule.
- **The user's answer to Q1 (2026-12-03): yes**, as written. K3's figures still decide whether it is kept.
- **Why (design §5.3):** replacements are recruits at 3 to 5, who win 0.04 at threat 9. A refill drags the vanguard's lowest level down. Hall 4 is where the second party begins, and one party caps the hall at 3, so `one` cannot move. Ungated, C3 took `one` from 224 to 192 (`logs/s15-design/h1-one.txt`).
- **The prototype** (`logs/s15-design/sim.ts`, `H1=2 H1_HALL=4` with `P1=1`, line 727; output `p1h1g.txt`): the Source 5 → 10 of 100, 20 reach it ready; replacements at 9 won 53 of 137; first vanguard at 9 0.86 (against C2's 0.90); kit 1.53; recruits 24.3 a campaign; days 1032; wall 134 s.
- **Versions (design §5.7):** `SAVE_VERSION` stays 37: the recruit's level is already saved on `Character`, and no shape changes. `LOG_SCHEMA_VERSION` stays 27: no battle event changes. Confirm both by reading the diff; if either would move, stop.
- **Index decision 3:** `recruitLevel` takes an optional `hall`, so the effect line can be written for the next level.
- **Index decision 8:** the manual changes in this step's commit, if C3 is kept.

### Contract produced: C3 (copied unchanged from the index)

In `src/game/guildHall.ts`:

```ts
/** The hall level from which a recruit joins below the company's best hero rather than at the hall's level (stage 15). */
export const SEASONED_HALL = 4
/** How many levels below the company's best hero a seasoned recruit joins. */
export const SEASONED_GAP = 2
/** The level a recruit joins at, with the hall at `hall`: the hall's level below `SEASONED_HALL`; from it, the hall's level or the company's highest level less `SEASONED_GAP`, whichever is higher. */
export function recruitLevel(game: GameState, hall = game.world.guildHall): number
```

- Below `SEASONED_HALL` it returns `Math.max(1, hall)`, as now.
- From it, it returns `Math.max(hall, highest - SEASONED_GAP)`. `highest` is the highest `level` in `company(game)` (every party's members and the reserves; the dead are not in it), or 0 for an empty company. The recruit is not yet in the company when its level is read.
- `recruit` is unchanged: it calls `recruitLevel(game)` and levels the hero up with `levelUp`, leaving those levels' skill and perk points unspent.
- **The hall's effect line** (`src/game/encampment.ts`, the `guild_hall` facility's `effect(game, level)`):
  - below `SEASONED_HALL`, unchanged: `…; recruits join at level <level>.`
  - from it, it contains `recruits join at level <recruitLevel(game, level)>` and says the rule: two below the best hero (the number from `SEASONED_GAP`), or the hall's level if that is higher. The engineer picks the words and checks that they fit the encampment's panel.
  - The Next line (the effect at `level + 1`) therefore names the rule when the hall stands at 3.
- `formGuard`'s doc comment ("recruits at the hall's level") follows the rule.

### Contracts consumed

- **C1 (step 01):** the `First vanguard:` line, `First vanguard short-handed at threat 7+:` and `Kit at 10, main-hand mean:` (formats in the index's C1).
- **C2 (step 02), if kept:** `decide`'s `guarded` counts only a guard that `canReinforce` the vanguard. Seasoned recruits make guards that can, so promotions may rise; report them. The kept state after step 02 (its "Trials" row in `log.md`) is this step's comparison.

### Keep rule K3 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| C3 (K3) | the kept state after step 02 | the Source rises by **at least 3**; the first vanguard at 9 holds; the kit falls by **at most 0.05**; `company` in band, the days (`one`'s, 243 to 297) in band, `rl10` at least 357 |

"Holds" means a fall of at most 0.03; a larger fall with every other clause met is a stop for the orchestrator (design §5.3, decision 5). A band pushed is a stop with the change uncommitted and its patch saved; step 05 may apply design §6's offsets (`SEASONED_GAP` 3, then the gate at hall 5) if the orchestrator directs (decision 6). A failing Source or kit clause alone means revert, record, go on. `one`'s days are cited from step 01 when the hash is identical.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **03** | unedited, green | **identical** to `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` (`--parties 1` stops the hall at 3). If it moves, stop and find the cause |

## Dependencies and prerequisites

- Step 02 done (C2 kept or reverted), and step 05 if the orchestrator ran it after 02.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once. Read `e2e/CLAUDE.md` before the browser run.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`); `.claude/skills/yomi-manual/SKILL.md` for the manual.

**Inspected paths (at `9de83be`):**
- `src/game/guildHall.ts`: `recruitLevel` (line 139, `Math.max(1, game.world.guildHall)`), `company` (line 93), `recruit` (line 160). `levelUp` comes from `../character/progression.ts`.
- `src/game/guildHall.test.ts`: "joins at the hall's level whatever the party's lowest" (line 88), whose assertions at hall 3 and hall 5 (with level 1 heroes) stay true; add S15-A3's cases beside it.
- `src/game/encampment.ts`: the `guild_hall` facility (line 73), `effect` at line 80; the view's `next` uses `effect(game, level + 1)` (line 195).
- `src/game/encampment.test.ts` line 118 pins `'A party of up to 5, 2 parties in the company; recruits join at level 4.'` for a level 4 hall. Check its heroes' levels; it stays true only if the company's best is 6 or less.
- `src/scenes/GuildHallScene.ts` line 273 already shows `recruitLevel` in the recruit view ("joins the reserves at level N").
- `scripts/simulate.ts`: `formGuard`'s doc comment (line 750 or so); `hire` goes through `recruit`, so the simulator needs no new policy.
- `docs/manual/README.md`: the guild hall section, line 623 ("A recruit joins at the hall's level, with that level's points left for you to spend."); the facilities table's guild hall row (line 590).
- `docs/reference/game.md` line 235 ("at `recruitLevel`: the hall's level, with the levels' points unspent").
- The manual's shots: `e2e/manual.shots.ts` takes `guild-hall` and `guild-hall-recruit` at hall 2, and `guild-hall-parties` at hall 4 with a new game's level 1 heroes (a recruit there joins at 4, as now). None should change. Check, and say what you found.

**Changes:**
1. C3 in `guildHall.ts`, with its doc comments.
2. The effect line in `encampment.ts`, words of your choosing within C3's contract. Read the number from `SEASONED_GAP` so that step 05's offset (a gap of 3) keeps the text true.
3. Tests (domain):
   - `src/game/guildHall.test.ts`: S15-A3's cases (hall 3 with a level 12 hero → 3; hall 4 → 10; hall 5 with the best at 6 → 5; a reserve as the best counts; `recruitLevel(game, 4)` with the hall at 3; the recruit's points unspent through `canAdvance`).
   - `src/game/encampment.test.ts`: S15-A4's line at level 4 with a level 12 hero; the Next line at hall 3 names the rule.
   - If a scene smoke test pins the line, update it (`GuildHallScene.test.ts`, `encampmentView.test.ts`).
4. Run the 50-campaign check, then the trial brief, with the change uncommitted.
5. **Kept:**
   - the manual: line 623's sentence states the rule (from level 4, two below your best hero, or the hall's level if higher; the points left to spend), and the facilities table's row if it names the recruit level (`yomi-manual`);
   - `game.md` line 235's recruit level; `formGuard`'s doc comment; `src/game/CLAUDE.md`'s `guildHall.ts` line only if it is now wrong (7,985 of 8,000 bytes: trim as much as you add);
   - run `npm run test:browser` once (a scene's text changed), and look at the encampment panel at hall 4 with a levelled hero (a screenshot through the dev build or an e2e probe) to see that the line fits;
   - commit with the figures.
6. **Not kept:** save the diff as `logs/s15-03/c3.patch`, `git checkout` the files, and record the figures and the reason.

**Exclusions:** no change to `RECRUIT_COST`, `GUILD_HALL_LEVELS`, `canReinforce` or the simulator's policy. No version change.

## Measurement

One `yomi-measure` brief, label `s15-03`, in this worktree only, one run at a time, after the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

- **The trial brief:** `long` (100, seed 1); `company` (500, seed 1); `rl10` (500, seed 1). About 15 min, up to 30. `one` and its days are cited from step 01 when the hash is identical; if the hash moved, stop.
- **Report** in `log.md` "Step 03" (one table) and a "Trials" row:
  - R's readings from `long`, with C1's three lines verbatim, and the change against step 02's kept state;
  - `company` and `rl10`, with their days, heroes dead, out of days, promotions and `rl10`'s `Kit at 10`;
  - the hash; the wall times;
  - **K3's working**, clause by clause, then kept or reverted;
  - Q4: `long`'s out of days, flagged if more than 5 of 100.

**Stop and bring the figures to the orchestrator** (index stop rules), leaving the tree clean, when: a run fails or exceeds twice its time; an early run shows `out of days`; a band is out or `rl10` below 357 (patch saved, decision 6); the first vanguard at 9 falls by more than 0.03 with the rest of K3 met; the hash moves; a version would need raising; or the policy snapshot fails.

The step ends by handing its table to the orchestrator.

## Verification

- `npx vitest run src/game/guildHall.test.ts src/game/encampment.test.ts scripts/simulate.test.ts` passes.
- `npm test` and `npm run build` pass through `runlog` before the commit. With C3 kept, `npm run test:browser` passes.
- After a revert, `git diff` is empty.

## Completion criteria

- [ ] C3 is measured and kept or reverted by K3, with the working in `log.md`.
- [ ] With C3 kept: S15-A3's and A4's tests pass; the manual, `game.md` and `formGuard`'s comment state the rule; the line fits its panel; the browser tests pass.
- [ ] The 50-campaign hash is identical, recorded in "Guard references".
- [ ] Commit `Stage 15 step 03: seasoned recruits (kept, figures)`, or `Stage 15 step 03: seasoned recruits reverted (figures)` for `log.md` only. The index's row 03 shows `done` with the commit.
- [ ] The table is handed to the orchestrator.

## Execution record

- **Stopped, to the orchestrator (decision 5).** C3 built test-first (S15-A3, A4 tests green), measured uncommitted on `fabd31f`: the Source 6 → 10, kit 1.52 → 1.50, `company` 227, `rl10` 358, hash identical; the first vanguard at 9 0.90 → 0.86 (−0.04, past 0.03). Reverted; patch `logs/s15-03/c3.patch` (code, tests, manual, `game.md`, `formGuard`'s comment). Figures, K3's working and the moved `--trading-post` routes test: `log.md` "Step 03". `npm test` was not run at a committed C3 (nothing committed but records); with C3 applied, `npx vitest run src/game/guildHall.test.ts src/game/encampment.test.ts scripts/simulate.test.ts src/scenes` had 1 failure of 1,051 (the routes test). Wall: measurement about 16 min.
- **Resumed on the user's decision (2026-12-03): C3 kept**, the first vanguard at 9 accepted at 0.86. Patch applied; the `--trading-post` routes test moved to `--parties 1` (8 against 4; `log.md` "Step 03"). The manual's shots unchanged (checked above).
- **Committed `c66b862`** (`npm test` runlog #747, 3,205 passed; build #744). Browser: #745 hung (killed by the orchestrator); #748 at `c66b862` had 7 failures of 204, six of them 60 s timeouts, none in the encampment or guild hall. All seven pass alone at main `e5d935d` and at `c66b862` (a throwaway worktree, 7 passed each), as do #745's exchange and story files in full (13 passed): flaky under the full run's load, not C3.
- **Review round 1 (clean; reviewer runs #749 to #751), two non-blocking findings, both fixed:** (1) the reserves test's "and the recruit not at all" half could not fail: it now puts the best hero in a second party, then a better one in the reserves (9, then 10), so a `recruitLevel` reading only the first party and the reserves fails it (checked by that mutant: 1 failed); the recruit's half is dropped, its points-unspent checks kept. (2) The routes test's comment says why the two-party campaigns grew shorter: seasoned recruits bring the party to `--ready-level` sooner, and `nextTarget` sends it to the Source early. Runs (perl alarm 900 s, the machine loaded; full `npm test` not run, per the orchestrator): `guildHall.test.ts` #752 (22 passed), `tsc --noEmit` #753 (exit 0), `simulate.test.ts` #754 (276 passed).
