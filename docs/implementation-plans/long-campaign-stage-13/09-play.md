# Step 09: The play script

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-13-economy-healing-exploration.md) (§7 "Play script"; "Done when") · [Stage 12's play step](../long-campaign-stage-12/09-play.md) and its notes in [`../long-campaign-stage-12/log.md`](../long-campaign-stage-12/log.md), "Step 09" (the pacing table this step is set against) · [Plan log](log.md)

**Difficulty:** opus / opus. The engineer (model unset) has to drive the real game in a headless browser through staged checks and a stretch of free play. It must decide where a debug command is fair, judge whether the new rules feel right, and label every note observed or inferred. The reviewer (model unset, at least the engineer's tier) checks that each of the five sections is walked and its expected outcome confirmed or reported as a defect. It also checks that the free-play stretch used no debug command, that every claim is marked, and that nothing tracked changed except the notes.

## 1. Objective

Walk the stage design's §7 play script on the game as step 07 left it. Sections 1 to 4 check the five new rules where a player sees them. Section 5 is a stretch of play with no debug commands, from a new game to the threat-5 ring, set against stage 12 step 09's pacing. Write the notes in `log.md`. There are no code changes and no tuning. A defect found goes in the notes and to the orchestrator; it is not fixed here.

## 2. Requirements and context

### The rules being walked (from the index's contracts, unchanged)

- **C2, materials:** from trading post level 1, the post sells `POST_MATERIALS` (iron, timber, peat, silver, stone, salt, copper, crystal) into the stock at `MATERIAL_PRICE` (3) gold a unit, in whole amounts, listed in the Goods filter. Partners' goods are unchanged (`GOOD_PRICE`, from level 5).
- **C2, the refusal note:** the encampment's refusal reads, for example, `It costs 40 gold, 15 stone, more than the stock holds. The trading post sells stone at 3 gold a unit.` The note is also on the guild hall's upgrade refusal and the Builders' Lodge's.
- **C3:** `TIER_TWO_LEVEL` is 3, so a level 3 post sells tier 2 at every grade. A level 2 post sells none.
- **C4:** Mind runes drop only while some hero of the company (parties and reserves) knows a spell. Runes are rolled after `rewardVictory` buries the fallen. The exchange gives two held runes of one rank for one of a kind in `SHOP_RUNES` (Ember, Rime, Storm, Stone, Wind, Life), for `EXCHANGE_GOLD_PER_RANK` (5) × rank gold, from post level 1.
- **C5:** a day's natural rest heals `max(1, ceil(maxHp / 10))`. Field dressings (infirmary 3, away from home) heal `max(1, ceil(maxHp / 5))`. Infirmary 1 at home heals a third and infirmary 2 all of it. The Camp line names the share.
- **C2, rumours:** a rumour costs `RUMOUR_GOLD` (10). It sights the unsighted monster location nearest the encampment, never the Source, and marks its hex seen. Its words read `Travellers tell of a Goblin Brood (threat 2), 14 hexes north-east of <encampment>.` With none left, it is refused with `Travellers know of no nest you have not found.` and no gold is spent.

Step 07 may have moved `MATERIAL_PRICE`, `TIER_TWO_LEVEL` or `REST_SHARE` as offsets. Read the values in force from the code (`src/game/buildings.ts`, `tradingPost.ts`, `infirmary.ts`) and the index's step 07 row before starting, and check against those.

### The design's play script (§7, restated)

Use the dev build, `?seed=42` and the debug console. The stage is done when the script has been walked and noted.

1. **The wall.** On a new game, at the encampment on day 1, run `stock gold 300`:
   - Open the trading post. See the Goods filter with Stone at 3 gold a unit, and no partners' goods yet.
   - Try to raise the workshop to 2. See the refusal name stone and the post's price.
   - Buy 15 stone and raise the workshop. Buy 15 more and raise the post to 2.
   - Buy 15 copper and raise the post to 3. See tier 2 longswords on sale.
2. **Runes.**
   - Run `hp 0 <the mage's name>` to stage the mage's death, leaving the company with no caster. If `hp 0` does not bury the mage, note it and get the death from a real battle instead.
   - Win three nests at threat 4 or more through the battle screen. Their runes are rolled there; the debug `fight` rolls none, so use real nests.
   - See no Mind rune among them.
   - With two Mind runes in the pouch (`give mind2 2`, or carried over from before the death), exchange them at the post for an Ember of the same rank. See the 5-a-rank fee.
3. **Healing.**
   - With no caster and no infirmary, use `level 10 all auto` and set the fighter to 10 hit points (`hp 10 Aldric`).
   - Camp until healed in the field. See about 9 a day, about 9 days, and the Camp line's words.
   - Raise the infirmary to 3 (`facility infirmary 3`, or `stock` and the encampment). Repeat and see about 18 a day.
4. **Rumours.**
   - On a new game, buy a rumour at the post. See the message name a nest, its threat and its direction, and see the nest appear on the map in the fog.
   - Buy rumours until refused. See the refusal, and that the Source never appeared.
5. **A stretch of play.**
   - From a new game, with **no debug commands**, play to the threat 5 ring as stage 12 step 09 did. Buy materials, tier 2 and rumours as a careful player would.
   - Note the day the post reached 3; the main hand's tier at levels 5 and 7; the gold in the stock at each home visit; camp lengths; and days a ring.
   - Set these against stage 12 step 09's pacing table: ring 5 was first fought on day 547, and the post stayed at 1 all game.

### Debug console (dev builds; `src/scenes/debugCommands.ts`)

The console opens with `~` and runs on the world map. Useful commands:

- `stock [material amount]...`
- `facility [id level]`
- `give <item|rune> [count] [@party]` (a rune by key, such as `mind2`)
- `hp <amount> [member|all] [@party]`, `heal`, `level <n> [member|all] [auto] [@party]`, `xp`
- `locations [all]`, `reveal`, `goto <col> <row> | <location>`
- `party`, `seed`, `help`

The debug `fight` rolls no runes.

### Precedent (stage 12 step 09)

Stage 12 drove the game with a throwaway Playwright script in the session scratchpad. It clicked at the scenes' probes as `e2e/driver.ts` does, and typed console commands into `#yomi-debug input` as `e2e/debug.test.ts` does. It used `?seed=42`, a Vite dev server and Chromium's CDP, both under `caffeinate -i`. Battles were resolved with the world map's Auto-resolve. The whole walk took about 2 hours of wall time.

### Shared constraints (from the index, unchanged)

- **Environment.** Prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-13`. Other agents work in `/Users/ryan/personal/yomi` and `/Users/ryan/personal/yomi-play-ui`: never touch them.
- **Commands.** `npm test` (`tsc && vitest run`) is the gate before every commit. Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Read `e2e/CLAUDE.md` before driving the game.
- **Measurements.** Never two simulations at once, in any step or beside any other step. This step runs a browser, not a simulation. By default it runs after step 08. It may run beside step 08 only if the orchestrator accepts the noise in step 08's wall times.
- **The guard regime (C7).** Steps 08, 09 and 10 keep the refactor guard unedited and green and the 50-campaign hash identical to step 07's reference (the index's C7 and `log.md`). This step changes no `src/` or `scripts/` code, so it does not run the 50-campaign check. Say so in the execution record.
- **Versions.** `SAVE_VERSION` stays 36 and `LOG_SCHEMA_VERSION` 27.
- **Commits.** Commit on `long-campaign-stage-13` once `npm test` passes, without pushing. Stage files by path. The message reads "Stage 13 step 09: the play script", with no attribution lines.
- **Docs.** Step 10 writes the stage design's Implementation notes from these play notes. This step does not edit the design or the manual.

## 3. Dependencies and prerequisites

- **Step 07 must be done:** the rules and constants final, and the guard re-recorded. Step 08 done is preferred, so the notes can quote the final figures. The notes do not depend on them.
- **Steps 02, 03, 05 and 06 produce what is walked:**
  - the Goods filter from level 1, with the post's materials, "Buy what is short" and the rumour row;
  - the exchange on the Sell tab's held runes;
  - matched drops;
  - the scaled rest and its Camp words.

  If a section's screen is not as the contracts say, record a defect; do not fix it here.
- **Environment:**
  - `node_modules` present (step 01 ran `npm ci`);
  - Playwright's Chromium as `npm run test:browser` needs it;
  - a free port for the Vite dev server;
  - no simulation running (`pgrep -f scripts/simulate.ts` empty).
- **Existing helpers:** `e2e/driver.ts` and `e2e/debug.test.ts`, used as patterns, not edited.

## 4. Scope and implementation guidance

### 4.1 Setup

- Start the dev server and Chromium, as stage 12 did or following `e2e/globalSetup.ts`. Record the ports and PIDs.
- Write the driving script in the session scratchpad, never under `e2e/`, `scripts/` or anywhere in the repository.
- Open the game with `?seed=42`, under `caffeinate -i`.

### 4.2 Sections 1 to 4: the staged checks

- Each section starts from a new game, unless it follows on from the one before as the design says (3 may follow 2, which already has no caster).
- For each bullet, record what the screen or message showed: the exact words for refusals and rumours, the figures for healing and prices. Mark it as matching the contract or not.
- Take a screenshot of each of these:
  - the Goods filter at level 1;
  - the workshop refusal with the post's note;
  - tier 2 on sale at post 3;
  - the exchange's confirm line;
  - the Camp line;
  - a rumoured nest on the map.

  Keep them in the scratchpad; step 10 retakes the manual's own.
- **Section 2's runes.** Count every rune taken in the three wins, by kind and rank, from the victory screen. A Mind rune among them is a defect. Record the nests' names, threats and days.
- **Section 3's figures.** Use the level 10 fighter's maximum hit points (89 in the ready-made party, per design §4). Natural rest is `ceil(89 / 10)` = 9 a day and dressings `ceil(89 / 5)` = 18, at `REST_SHARE` 10 and `DRESSING_SHARE` 5. Recompute if step 07 moved `REST_SHARE`.
- **Section 4.** Record the order of the rumoured nests and their distances. Check each is the nearest unsighted one left. `locations all` may be used afterwards to confirm, since this is a staged check. Record the number bought before the refusal, and that the gold did not move on the refusal.

### 4.3 Section 5: the stretch of play

- Start a new game with the ready-made party, with the tutorial unticked as in stage 12. Play the day loop as a careful player would: orders, travel, nests, home visits, buying the post's materials for the facilities, tier 2 once the post sells it, rumours to find the next nests, exchanges where a socket wants a rune, and camping to heal.
- **No debug command at all** in this stretch. A command used by mistake makes every figure after it unrepresentative: mark it so, and say from which day.
- Resolve battles with Auto-resolve. The battles are not under test; the pacing is.
- Go on until the vanguard has fought a nest in the threat 5 ring. A careful player would not fight a battle it expects to lose; if one is fought only to reach the ring, say so.
- Record as you go:
  - the day the post reached 2 and 3, and the workshop and infirmary levels with their days;
  - the main hand's tier for each role at levels 5 and 7 (lowest level of the party);
  - the stock's gold, and what was bought, at each home visit;
  - each camp: its days and the hit points healed;
  - days and battles a ring (first battle at each ring);
  - rumours bought, and whether they shortened the search;
  - runes found, exchanged and worn.
- A hard browser hang, or the known closed-lid hang, is an environment failure. Restart from a save where one exists, and record it.

### 4.4 The notes

Write **"Step 09: the play script"** in `log.md` with:

- the setup: commit, seed, ports, restarts;
- one heading for each of sections 1 to 4, each bullet confirmed or reported as a defect, with the exact words or figures;
- section 5's pacing table, with the columns ring, first battle's day, battles, levels, main-hand tier and post level. Set it beside stage 12 step 09's table (ring 5 first fought on day 547; post 1 all game);
- section 5's notes on materials, tier 2, rumours, healing and gold piling up;
- any defects, each with how to reproduce it;
- new-design candidates, if play shows something missing;
- the list of debug commands used in sections 1 to 4.

Mark every statement **(observed)**, what the game showed, or **(inferred)**, a reading of it. List the screenshots' paths (scratchpad, not committed).

### 4.5 Exclusions

There is no change to `src/`, `scripts/`, `e2e/`, the docs (beyond `log.md`, this file's execution record and the index's status), the bands or any constant. A tuning idea or a defect fix goes in the notes for the orchestrator.

### 4.6 Clean up

- Stop the dev server, Chromium and `caffeinate`.
- Check the ports are free and no stray `vite` or `chromium` process of this step's is left.
- Leave no file from the driving script in the repository.

## 5. Verification

- `git status --short` shows only `log.md`, this file and `index.md` changed.
- Each of sections 1 to 4 has every bullet confirmed or reported as a defect, with its words or figures.
- Section 5 reached the threat 5 ring with no debug command, or says from which day its figures are unrepresentative. Its pacing table is set beside stage 12's.
- Every claim is marked observed or inferred.
- The servers are stopped, with no listener on the ports.
- `npm test` passes at commit, run through `runlog` as the gate even though the change is to docs only.

## 6. Completion criteria

- [ ] Sections 1 to 4 walked, every expected outcome confirmed or reported as a defect.
- [ ] Section 5 walked to the threat 5 ring without debug commands, with its pacing table set against stage 12 step 09's.
- [ ] Notes written in `log.md` under "Step 09: the play script", every statement marked observed or inferred, and the screenshot paths listed.
- [ ] Defects, if any, reported to the orchestrator with reproduction steps (not fixed here).
- [ ] No tracked file changed but `log.md`, this file and `index.md`; servers stopped and ports free.
- [ ] The 50-campaign check is not run, because no code changed. The record says so.
- [ ] `npm test` passing (`runlog` ID recorded); committed as "Stage 13 step 09: the play script".
- [ ] The index's step 09 row set to done with the commit; the notes are ready for step 10's Implementation notes.

## 7. Execution record


2026-11-30, engineer (model unset).

**What was done.** The design's §7 play script walked on the dev build at `080eb76` (`?seed=42`, 10× life speed), driven by Playwright in headless Chromium from throwaway scripts in the session scratchpad (stage 12's driver, retargeted to this worktree: probes, clicks, and `#yomi-debug input` for console lines). Sections 1 to 4 each from a new game (3 following 2); section 5 from a new game to the Spider Nest (threat 5) on day 237, with no debug command. Notes in `log.md`, "Step 09: the play script".

**Outcome.** Every expected outcome of sections 1 to 4 confirmed, with two findings: defect D1 (rumour words `a The Grey Ruin`, `a The Ashen Court`, `a The Last Wyrm`), and the script's own budget (300 gold does not cover building the workshop first; `stock gold 65` added). `hp 0` does not bury, as the step foresaw; the death came from a real battle. Section 5: ring 5 first fought on day 237 against stage 12's 547; post 2 on day 113 and 3 on day 295 against stage 12's 1 all game.

**Deviations.**
- Section 2's first attempt was discarded: Aldric fell at the Bandit Hideout (fought at 33 HP and a 45% forecast). The section was restarted from a new game; the discarded wins also gave no Mind rune.
- Section 1: `stock gold 65` beyond the design's `stock gold 300` (above).
- Section 5 stopped after post 3 and one tier-2 purchase (day 295), past the threat-5 battle the step asks for.

**Checks.**
- `git status --short` before the commit: only `log.md`, this file and `index.md`.
- Section 5: the play log has no `CONSOLE` line after its start marker (`grep -c` 0).
- The dev server (port 5183) and Chromium (CDP 9183) were stopped with `caffeinate`; `lsof` showed no listener on either port, and no `server.ts` or headless Chromium process of this step's was left. Nothing was written into the repository by the scripts.
- The refactor guard and the 50-campaign check were not run: no `src/` or `scripts/` code changed (C7).
- `npm test`: exit 0, 112 files, 3149 tests passed (runlog #619, label `s13-09 engineer`).

**For step 10.** The notes are in `log.md`, "Step 09". The manual's Camp line still says 1 hit point (step 10's change). Screenshots, not committed, in `/Users/ryan/personal/yomi/.git/pr-review/long-campaign-stage-13/evidence/` (listed in the notes); none is proposed for the manual, which step 10 retakes.
