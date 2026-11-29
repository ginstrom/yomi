# Step 09: The play script

[Plan index](index.md) · [Stage design](../../designs/long-campaign/stage-12-long-campaign-retune.md) (§4 Verification, "Play script"; "Done when") · [Stages index](../../designs/long-campaign/index.md) ("Gameplay verification") · [Parties reference](../../designs/long-campaign/reference/multiple-parties.md) §6, §8.3 (auto-resolve) · [Stage 11's play step](../long-campaign-stage-11/15-document-and-play.md) and its [`log.md`](../long-campaign-stage-11/log.md) (the play record) · [Plan log](log.md)

**Difficulty:** opus / sonnet. The engineer (model unset) has to drive a whole campaign through the real game in a headless browser, decide where fast-forwarding is fair, and judge feel (pacing, tedium, scarcity, whether tiers feel earned), which takes judgement and careful observed/inferred labelling. The reviewer (sonnet) checks that the notes cover the five questions, that every fast-forward is recorded, that every claim is marked, and that nothing tracked changed except the notes.

## 1. Objective

Walk the stage design's play script on the game as step 07 left it: one campaign from a new game, at least to the threat-12 ring, played through the day loop. Write notes on the five questions below. The notes are the input to whatever comes after the long campaign. No code changes and no tuning.

## 2. Requirements and context

### The design's play script (§4, restated)

A full campaign played by hand, at least to the threat-12 ring. The stage's implementation notes record:

1. **Pacing:** days and battles per ring.
2. **The company's feel:** time spent in guard battles, and whether auto-resolve is needed (company §8.3).
3. **The economy:** what was always short and what piled up.
4. **The blight:** did roads and forts make it too easy?
5. **Gear:** did each tier feel earned, and did runes create real choices?

"Done when" includes "the play notes are written".

### Decisions from the index (unchanged)

12. **The play script** *(for the user, Q6)*: walked by an agent driving the dev build in headless Chromium (Playwright via the e2e driver, `?seed=42`, the debug console), as stage 11 did, to at least the threat-12 ring, with notes on the design's five questions, each marked observed or inferred. The user's own play, if any, is added to the notes.
17. **Out of scope:** new mechanics (anything the tuning shows missing goes into a new design, listed in the notes), hero-side levers, auto-resolve (parties §8.3: noted in the play notes only), the follow-ups carried from stage 11 (the `stopVoice` fade race, battle e2e A9, a closed lid hanging browser runs).

Q6 is open. If the orchestrator answers that the user plays by hand, this step changes to collecting and writing up the user's notes under the same five headings. The checks in §5 still apply.

### How stage 11 drove the game (precedent)

From stage 11's step 15 execution record and its `log.md`, "Step 15":
- It used the in-browser harness's Vite dev server and headless Chromium through Playwright.
- The script was throwaway and lived outside the repository. It reused `e2e/driver.ts`'s helpers, for example `fightBattle()`, and typed console commands into the `#yomi-debug input` field as `e2e/debug.test.ts` does.
- It ran with `?seed=42` and 10× life speed, under `caffeinate -i`.
- Stage 11 used isolated `fight <encounter> <T>` after `level <T> all auto`. It planted gear in the save through `expectedGear`.
- Battles were resolved with Auto on the battle screen, and the log was read through `formatEvent`.

**This step differs.** The campaign is played **through the day loop**: orders, travel, nests and home visits, as a player would. The aim is to judge pacing and the economy, which isolated fights cannot show.

### Debug console (dev builds; `docs/reference/scenes.md` "Debug console"; `src/scenes/debugCommands.ts`)

Useful commands, all run only on the world map:
- `level <n> [member|all] [auto] [@party]`, `xp`, `stock [material amount]...`, `facility [id level]`, `give <item|rune> [count]`
- `heal`, `hp`, `reveal`, `locations [all]`, `goto <col> <row> | <location>`, `days <count>`
- `contact`, `blight`, `spawn`, `fight <encounter> [threat] [@party]`, `party`, `seed`, `help`

There is no command that skips to a ring.

### Shared constraints (from the index, unchanged)

- **Commands** (local Node 26: prefix every npm command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`; or the podman `make` targets):
  - `npm test` (`tsc && vitest run`) is the gate before every commit;
  - `npm run test:browser` (or `-- -t <name>`) after any scene change (none planned). Read `e2e/CLAUDE.md` first;
  - run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`.
- **Measurements:** **never two simulations at once**, in any step or beside any other step. This step runs a browser, not a simulation. By default it runs after step 08. It may run beside step 08 only if the orchestrator accepts the noise in step 08's wall times.
- **The guard regime (C7):** steps 07–10 keep the refactor guard and the 50-campaign hash identical to step 06's (`ce0eb94e…4133b6`). This step changes no code, so it does not run them; say so.
- **Commits.** One commit or more per step once `npm test` passes, on `long-campaign-stage-12`, without pushing. Stage files by path. Messages are "Stage 12 step 09: <title>", with no attribution lines.
- **Docs.** Step 10 writes the stage design's Implementation notes. This step hands it the play notes.

## 3. Dependencies and prerequisites

- **Step 07** must be done: the tuned game. Prefer step 08 done as well, so the notes can quote the headline figures; the notes do not depend on them.
- **Environment:**
  - Node 26 and Playwright's Chromium, installed as `npm run test:browser` needs them;
  - a free port for the Vite dev server;
  - no simulation running (`pgrep -f scripts/simulate.ts` empty).
- **Existing helpers:** `e2e/driver.ts` and `e2e/debug.test.ts`, used as patterns. They are not edited.

## 4. Scope and implementation guidance

### 4.1 Setup

- Start the dev server (`npm run dev`, or the harness's way, following `e2e/globalSetup.ts`). Record the port and PID.
- Write the driving script in the scratchpad or another directory outside the repository. Never write it under `e2e/` or `scripts/`.
- Open the game with `?seed=42` and run under `caffeinate -i`. Raise life speed as stage 11 did, if the scene allows it.

### 4.2 The campaign

- Start a new game with the ready-made party. Play the day loop: set orders, travel, answer nests, go home to recruit, build, buy, forge and rune, form a guard when the hall allows, open routes, and build towers and forts as a careful player would.
- Resolve battles with Auto. The battles themselves are not under test; the campaign is.
- Go on at least until the vanguard has fought a nest in the threat-12 ring (94 hexes out, `THREAT_RINGS`). Go further if time allows.
- **Fast-forwarding** is allowed only where it skips repetition, not decisions. Examples are `days <n>` while camping to heal, or `goto` along a road already walked. Record every use in the notes: the command, the day it was used, and why. Never use `level`, `xp`, `stock`, `give` or `facility` in the counted campaign. Any figure taken after such a command is marked as not representative.
- A hard browser hang, or the known closed-lid hang, counts as an environment failure. Restart from a save where one exists, and record it.

### 4.3 What to record as you go

- At each ring boundary: the day, the battles fought, levels (lowest and highest), the stock and gold, the facility levels, and each role's main-hand tier and runes worn.
- Guard battles: their count and the share of all battles. Note any stretch where guard battles felt like busywork, which is the auto-resolve question.
- The economy: what blocked a purchase, a build or a forge, and how often; what accumulated unused.
- The blight: how much land was blighted at each boundary; roads and forts in place; whether the blight ever threatened a held site after they were up.
- Gear: when each tier became reachable and when it was bought or forged; whether a rune choice had a real alternative.
- Screenshots of notable moments, kept in the scratchpad and not committed unless step 10 asks for one.

### 4.4 The notes

Write **"Step 09: the play script"** in `log.md`, with the five headings of §2 and a short "Pacing table" (ring | days | battles | levels | tier). Mark every statement **(observed)** or **(inferred)**. Finish with:
- a list of anything that looks missing, as new-design candidates (decision 17);
- the list of fast-forwards (§4.2);
- the environment: commit, seed, dev-server port, any restarts.

Step 10 copies the essentials into the stage design's Implementation notes. This step does not edit the design.

### 4.5 Exclusions

No change to `src/`, `scripts/`, `e2e/`, the docs (beyond `log.md`, this task file and the index status), the bands or any constant. Tuning ideas go in the notes as candidates.

### 4.6 Clean up

Stop the dev server and any Chromium you started. Check the port is free and no stray `vite` or `chromium` process is left. Leave no file in the repository from the driving script.

## 5. Verification

- `git status --short` shows only `log.md`, this file and `index.md` changed.
- The notes cover all five questions and include the pacing table up to at least ring 12. Every claim is marked observed or inferred, and every fast-forward is listed.
- The vanguard demonstrably fought at threat 12. Quote the battle's log line or a screenshot path.
- The server is stopped: no listener on the port; `pgrep -f vite` shows nothing of this step's.
- `npm test` passes at commit (docs-only change; run it anyway as the gate, through `runlog`).

## 6. Completion criteria

- [ ] A campaign played through the day loop from a new game to at least the threat-12 ring, with seed and commit recorded.
- [ ] `log.md` "Step 09: the play script" written: the five questions, the pacing table, new-design candidates, the fast-forwards and the environment.
- [ ] No code, test, constant or band changed; the driving script left outside the repository; the dev server and browser stopped.
- [ ] The index row for 09 updated (status, commit); this file's Execution record filled.
- [ ] Committed as "Stage 12 step 09: the play script".
- [ ] Handoff to step 10: the notes' location, and the screenshot paths if any are proposed for the manual.

## 7. Execution record

2026-11-29, engineer (Opus 5.5, model unset). The user's Q6: the agent plays.

**What was done.** One campaign from a new game, played through the day loop in the dev build (`?seed=42`, 10× life speed). Playwright drove headless Chromium over CDP, from throwaway scripts in the session scratchpad (`.../scratchpad/play/`: `server.ts`, `lib.ts`, `act.ts`, `run.ts`, `do.ts`), clicking at the scenes' probes as `e2e/driver.ts` does. The vanguard reached the threat-12 ring on day 684 and fought the Thornwall Lair (threat 12) on day 753, which it lost. That wipe ended the campaign (no reserves). 20 battles: 19 won, 1 lost. The notes are in `log.md`, "Step 09: the play script": the five questions, the pacing table, the new-design candidates, the fast-forwards and the environment.

**Deviations.**
- (1) The first pass's exploration rule wasted days 271–485 sweeping the north and west of rings 1–3. I reloaded the game's own day-271 autosave and replayed from there. This is recorded under the fast-forwards, and the first pass is kept in the scratchpad.
- (2) The threat-12 battle was fought at a forecast under 5%, to meet the step's requirement.
- (3) Driver limits: no watchtowers, two home visits only (days 126 and 298), no partner contacted. They weaken the blight and trade answers, and the notes say so.
- No debug command was used.

**Checks.**
- `git status --short` before the commit: only `log.md`, this file and `index.md`.
- The server and Chromium were stopped. Ports 5390 and 9339 had no listener afterwards, and no `vite`, `server.ts` or headless-shell process was left.
- A stray `server.json`, written into the repository root by the script's `chdir`, was moved to the scratchpad before the commit.
- The refactor guard and the 50-campaign hash were not run: no code changed (C7).
- `npm test`: exit 0, 109 files, 3076 tests passed (runlog, label `s12-09 engineer`).

**For step 10.** The notes are in `log.md`, "Step 09". No screenshot is proposed for the manual. The scratchpad shots are of a lost battle and its forecast.

**Review round 1** (opus reviewer, `npm test` #336; spot-checks against `play.log` matched). Verdict: clean. It asked for three record fixes, all made in the close-out commit:
- (1) The home visits were two (days 126 and 298), not one. Fixed here (Deviations (3)) and in `log.md`'s company and driver-limits lines.
- (2) The 172 gold from selling and the 1,046 of 3,645 hexes figure are not in `play.log`. Their sources are now cited: the scratchpad's `notes.md` (the sell helper's output) and `report.ts`'s output on day 684.
- (3) The first Hawkeye Bow came from the Troll Lair on day 360 and the second on day 407. "85 hexes" is now marked as the straight-line distance.

Docs test after the fixes: `scripts/claudeMd.test.ts`, runlog #337, 17 tests passed.
