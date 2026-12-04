# Step 09: Document

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §2 "Docs", §5.7, S15-R8 · [Stages index](../../designs/long-campaign/index.md) · [Manual skill](../../../.claude/skills/yomi-manual/SKILL.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Log](log.md) · Shape: [stage 14 step 10](../long-campaign-stage-14/10-document.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) writes documentation whose content is already decided: the rules and policy as kept in steps 01 to 06, the figures in `log.md`, and the homes the design names. The reviewer (model unset) checks every rule the manual states against the code, every figure against `log.md` and `bands.md`, that each fact sits in its right home (the root `CLAUDE.md`'s "where a fact goes" table), and the size caps, `src/game/CLAUDE.md`, `levers.md` and `bands.md` above all.

## Objective

Bring every document up to stage 15's rules, policy and figures: `docs/reference/simulator.md` and `game.md`; the `yomi-balance` skill; the CLAUDE.md lines the earlier steps left; the manual (checked); the design's Implementation notes, with step 08's play notes and the recruit-loop report; the stages index row 15. No rule, constant, band or fixture changes, and no simulation runs.

## Requirements and context

- **S15-R8:** the docs are updated (design §2 "Docs"):
  - `docs/reference/simulator.md` "Campaigns": the refill (C2) and, if kept, C4; C1's fields and lines;
  - `docs/reference/game.md` "Scaling": the stage 15 history line; the guild hall's recruit rule if C3 is kept;
  - `scripts/CLAUDE.md`: the policy line;
  - `.claude/skills/yomi-balance/`: `levers.md` (the refill and seasoned recruits as levers, and the threat 9 split as the reading), `bands.md` "Now" (step 07 set it);
  - the manual (the guild hall section, if C3; the trading post's tier 2 level, if C5);
  - `docs/designs/long-campaign/index.md`'s stage row.
- **Index decision 8:** steps 03 and 06 changed the manual in the commits that kept their rules. This step checks those sentences against the code; it does not rewrite them unless they are wrong.
- **The rules and policy to state** (from the index's contracts, as kept; `log.md`'s "Trials" says which):
  - **C1.** The record's `byGeneration` and `shortHanded`, and the three lines (`Kit at 10, main-hand mean`, `First vanguard:`, `First vanguard short-handed at threat 7+:`). Step 01 wrote them in `simulator.md` and `running.md`; check them.
  - **C2.** A guard keeps the vanguard from its refill only when it `canReinforce` the vanguard (with step 05's gate if it ran).
  - **C3.** From hall `SEASONED_HALL` (4), `recruitLevel` is the hall's level or the company's highest less `SEASONED_GAP` (2), whichever is higher (with step 05's values if it ran).
  - **C4.** `guardErrand`: home before a threat 9 target to raise the hall to 4 and form a guard, if kept.
  - **C5.** `TIER_TWO_LEVEL` 2, if kept.
  - The reverted ones, with their figures, in the history.
- **The Implementation notes** (a new section of the design): what was built; a trials table (C2 to C5 with their keep-rule working and figures); the guard references; the targets met or missed stated plainly (Q3); step 08's notes and defects; the recruit loop (Q4: out of days on each `long` run, the later-vanguard line, and whether it passed the flags); follow-ups, with Q5's stage 16 on battle strength.

| Document | What changes | Notes |
| --- | --- | --- |
| `docs/manual/README.md` | check the guild hall's recruit sentence (C3) and the post's tier 2 level (C5) against the code | `yomi-manual`; retake a shot only if a kept rule shows in it, and say what you found |
| `docs/reference/simulator.md` | "Campaigns": a "Stage 15 additions" paragraph (C1 to C4 as kept, reverted ones with figures); "What a tuner needs to know": the threat 9 split as the reading | steps 01, 02 and 04 wrote parts; check them |
| `docs/reference/game.md` | "Scaling": a stage 15 block and history line (the early figures, the trials, R's readings, the Source of 500, the targets); "Guild hall" (line 235 at `9de83be`): the recruit rule if C3 kept; "Trading post": tier 2's level if C5 kept | the history `bands.md` left for it (step 07's note in `log.md`) goes here |
| `scripts/CLAUDE.md` | the policy line: the refill and the guard errand, as kept | 1,756 bytes |
| `.claude/skills/yomi-balance/levers.md` | the refill (C2), seasoned recruits (C3, `SEASONED_GAP`, `SEASONED_HALL`), C4 and T as kept, each with its measured effect; the first vanguard's threat 9 rate as the reading for hero-side changes | **7,993 of 8,000** at `9de83be`: trim as much as you add, moving history to `game.md` |
| `.claude/skills/yomi-balance/bands.md` | step 07 set "Now"; check that it points to `game.md` for the history | 7,913 of 8,000 |
| `.claude/skills/yomi-balance/running.md` | step 01 named C1's lines; check them | — |
| `src/game/CLAUDE.md` | only if a module line is now wrong (`guildHall.ts` with C3, `tradingPost.ts` with T) and the scaling sentence's figures (`one`, `company`, `rl10`) at step 07's | **7,985 of 8,000**: shorten other lines rather than grow the file |
| the design, a new "Implementation notes" section; its Status line | as above | — |
| `docs/designs/long-campaign/index.md` row 15 | done, with the headline figures | — |
| `docs/features/long-campaign-stage-15.md` | not this step's; the orchestrator keeps it | — |

## Dependencies and prerequisites

- Steps 07 and 08 done. Every figure comes from `log.md`; every rule comes from the code as committed.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Read `.claude/skills/yomi-manual/SKILL.md` before the manual, and `e2e/CLAUDE.md` before any screenshot run.

## Scope and implementation guidance

- Search for stale words across the docs and `.claude/`:
  - `grep -rn "hall's level\|hall’s level\|recruitLevel\|TIER_TWO_LEVEL\|promotion fills\|guarded" docs .claude scripts/CLAUDE.md src/*/CLAUDE.md`;
  - every name added: `SEASONED_HALL`, `SEASONED_GAP`, `guardErrand`, `GUARD_BEFORE_THREAT`, `byGeneration`, `shortHanded`.
- For Codex, `.codex/agents/*.toml` mirror `.claude/agents/`. Change both only if an agent file changes; none is expected.
- **Exclusions:** no code, constant, band, test-fixture or feature-record change, and no simulation.

## Verification

- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding every cap.
- If a shot is retaken: `npm run manual:screenshots` (or `-- -t <name>`) passes, and the image shows the change.
- The reviewer's checks (Difficulty) are met.

## Completion criteria

- [ ] Every row of the table is done, or checked and found current, as noted in the execution record.
- [ ] The design's Implementation notes and the stages index row 15 are written.
- [ ] The caps hold, and `npm test` passes.
- [ ] Commit `Stage 15 step 09: document`. The index's row 09 shows `done` with the commit.

## Execution record

Engineer sonnet; 2026-12-04, on `0e197f9`. No simulation was run; no `src/`, `e2e/`, constant, band or fixture changed; `docs/features/` untouched.

| Row | Result |
| --- | --- |
| `docs/manual/README.md` | **Checked, current, unchanged.** The guild hall's recruit sentence (seasoned from hall 4: two below the best hero, reserves counted, or the hall's level if higher; the hall's line gives the level) matches `recruitLevel` (`SEASONED_HALL` 4, `SEASONED_GAP` 2, `company(game)` includes the reserves). The post's tier 2 from level 2 (the "Tiers" paragraph, the Buy list) matches `TIER_TWO_LEVEL` 2. No shot retaken: `encampment` shows hall 1 to 2 and `guild-hall-parties` has level 1 heroes (step 03's finding), and no post shot shows level 2's list (step 06's). |
| `docs/reference/simulator.md` | The "Stage 15 step 01 additions" paragraph became "Stage 15 additions": C1's fields and lines, C2 as kept (gated), C3, C4 reverted with its figures, T kept; the threat 9 split as the reading. Stage 14's T sentence and the tuner section point to T's keeping. Two stale "at the hall's level" mentions fixed. |
| `docs/reference/game.md` | "Scaling": a Stage 15 block (early figures, trials, the long campaign, C1's reading, play) and a history line. "Guild hall" and "Trading post" were already current (steps 03 and 06). |
| `scripts/CLAUDE.md` | Checked, current (the policy line names the refill and `FILL_BEFORE_THREAT`); C4 was reverted, so no guard-errand line. 1,902 bytes. |
| `levers.md` | A Stage 15 line (the refill, seasoned recruits, T, C4 reverted, the split as the reading); stage 14's line and two older ones trimmed. 7,976 of 8,000. |
| `bands.md` | N2 from step 07's review: workshop "2.1 at the end (target met) and 1.1 at level 10 (accepted by the user)"; the History line reaches stage 15. 7,974 of 8,000. |
| `running.md` | Checked: step 01's line matches C1's contract. Unchanged. |
| `src/game/CLAUDE.md` | The scaling sentence's `one` 224 to 228 and `rl10` 358 to 359; no module line is wrong. 7,985 of 8,000. |
| The design | Status line; a new "Implementation notes" (built, trials, guard references, the targets, play, D1 as found in play with its fix for the orchestrator, the recruit loop, follow-ups). |
| `docs/designs/long-campaign/index.md` | Row 15 done, with the headline figures. |
| `log.md` | N1 from step 07's review: R's table gains a "Step 01 (C1 in)" column from step 01's figures; the first vanguard row is labelled "keep-rule input". |

Deviations: none. Verification runs are in the final report.

