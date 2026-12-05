# Step 12: Document

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §2 "Docs", §5.8, S16-R8 · [Stages index](../../designs/long-campaign/index.md) · [Manual skill](../../../.claude/skills/yomi-manual/SKILL.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Log](log.md) · Shape: [stage 15 step 09](../long-campaign-stage-15/09-document.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) writes documentation whose content is already decided: the rules as kept in steps 01 to 09, the figures in `log.md`, and the homes the design names. The reviewer (model unset) checks:
- every rule the manual states against the code;
- every figure against `log.md` and `bands.md`;
- that each fact sits in its right home (the root `CLAUDE.md`'s "where a fact goes" table);
- the size caps, `src/game/CLAUDE.md`, `levers.md` and `bands.md` above all.

**Expected time:** 2 to 3 h. There is no simulation.

## Objective

Bring every document up to stage 16's rules and figures:
- `docs/reference/characters.md`, `game.md` and `simulator.md`;
- the `yomi-balance` skill;
- the CLAUDE.md lines the earlier steps left;
- the manual (checked);
- the design's Implementation notes, with step 11's play notes;
- the stages index row 16.

No rule, constant, band or fixture changes, and no simulation runs.

## Requirements and context

- **S16-R8:** the docs are updated (design §2 "Docs"):
  - `docs/reference/characters.md`: the damage line;
  - `docs/reference/game.md`: "Scaling" (the stage 16 history), the counts, the far Source, and "The auto-resolve estimate" (`fallen`);
  - `docs/reference/simulator.md`: B0's line;
  - `scripts/CLAUDE.md`, if a policy line moved (none expected);
  - `.claude/skills/yomi-balance/`: `levers.md` and `bands.md` "Now";
  - the manual: §5 Auto-resolve, §7 Experience and levels, §4 Character, and §11 if a table carries derived damage;
  - `docs/designs/long-campaign/index.md`'s stage row.
- **Index decision 5:** steps 02, 03 and 09 changed the manual in their own commits. This step checks those sentences against the code; it does not rewrite them unless they are wrong.
- **The rules to state** (from the index's contracts, as kept; `log.md`'s "Trials" says which):
  - **B0.** `firstCost` (`[wonWithDeath, heroesDead]` by threat of 7 or more, the first vanguard's won battles), `countCost`, and the line `First vanguard's cost: threat 7 <a> of battles won with a hero dead, <b> heroes a won battle; 9 <a>, <b>; …`. Step 01 wrote it in `simulator.md` and `running.md`; check them.
  - **B1.** `levelDamage(level) = max(0, floor((level − DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))`, with 7 and 2 unless step 07 changed them, added to `deriveCombatStats`' weapon damage bonus for every character (bandits too; monsters, spells and on-hit unchanged). Its consequences: `KITTED_FIGHTER_GROWTH` re-recorded, and the kinds named in `EXCEPTIONS`.
  - **B1-P.** The Character tab's damage hover (`damageHoverLines`).
  - **B2.** Each count kept or reverted, with figures: the Worg Riders `[3, 3, 4]`, the Wolf Pack `[4, 4, 4, 4]`, the Bandit Camp `[2, 2, 2, 4, 3]`.
  - **B3.** `SOURCE_HORROR_STATS.ac` 70, if kept.
  - **F1.** `Forecast.fallen` and the hint's named heroes and average.
  - The reverted ones go in the history, with their figures.
- **The Implementation notes** (a new section of the design):
  - what was built;
  - a trials table: B1 and each of B2 and B3 with their keep-rule working and figures, and step 07's offsets if any ran;
  - the guard references;
  - the final figures against stage 15's: the Source of 100 and of 500, the first vanguard at 7, 9 and 20, the cost line;
  - the kit, reported for its own design (Q4);
  - Q6's headline, stated plainly;
  - step 11's notes and defects;
  - the recruit loop (out of days on each `long` run);
  - follow-ups: the kit's design; the Ogre Camp and the Salamander Pool if ring 9 is still short; the home rings' losses.

| Document | What changes | Notes |
| --- | --- | --- |
| `docs/manual/README.md` | check §7's damage line sentence, §4's hover sentence, and §5's estimate paragraph (and §3's Auto-resolve bullet) against the code; §3 "Monsters" only if it states a count (it does not at `c8c84e3`); §11 only if a table carries derived damage | `yomi-manual`; retake a shot only if a kept rule shows in it, and say what you found |
| `docs/reference/characters.md` | "What a level brings" and the weapon damage bonus: the damage line (step 02 wrote a first version; check it) | — |
| `docs/reference/game.md` | "Scaling": a stage 16 block and history line (the early figures, the trials, R's readings, the Source of 500). The counts (encounter list and "Bands and counts"), as kept (steps 04 to 06 wrote them; check). The Source Guardians and "The two Horrors", if B3 kept (step 08). "The yardstick and the expected kit": the line's effect on `KITTED_FIGHTER_GROWTH`. "The auto-resolve estimate": `fallen` and the hint | the history `bands.md` left for it (step 10's note in `log.md`) goes here |
| `docs/reference/simulator.md` | "Campaigns": a "Stage 16 additions" paragraph (B0; the first vanguard's cost as the reading beside C1's split); "What a tuner needs to know": the damage line and the counts | step 01 wrote part; check it |
| `scripts/CLAUDE.md` | only if a policy line is wrong (none expected) | 2,255 bytes |
| `.claude/skills/yomi-balance/levers.md` | one stage 16 line: the damage line (`DAMAGE_LINE_FROM`, `DAMAGE_LINE_STEP`) as a lever, with its measured effect; the counts and the far Horror as kept; the cost line as a reading | **7,976 of 8,000** at `c8c84e3` (step 02 may have added a line): trim as much as you add, moving history to `game.md` |
| `.claude/skills/yomi-balance/bands.md` | step 10 set "Now"; check that it points to `game.md` for the history | about 7,974 of 8,000 |
| `.claude/skills/yomi-balance/running.md` | step 01 named B0's line; check it | — |
| `src/character/CLAUDE.md` | "Derived, never stored": `deriveCombatStats` adds the damage line (one clause) | 5,485 of 8,000 |
| `src/game/CLAUDE.md` | only if a module line is now wrong (`forecast.ts`, `encounters.ts`), and the scaling sentence's figures (`one`, `company`, `rl10`) at step 10's | **7,985 of 8,000**: shorten other lines rather than grow the file |
| the design, a new "Implementation notes" section; its Status line | as above | — |
| `docs/designs/long-campaign/index.md` row 16 | done, with the headline figures | — |
| `docs/features/long-campaign-stage-16.md` | not this step's; the orchestrator keeps it | — |

## Dependencies and prerequisites

- Steps 10 and 11 done. Every figure comes from `log.md`; every rule comes from the code as committed.
- Read `.claude/skills/yomi-manual/SKILL.md` before the manual, and `e2e/CLAUDE.md` before any screenshot run.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-12-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before the commit; `scripts/claudeMd.test.ts` holds every cap.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent; this step needs neither. Run no simulation.
- Commit as `Stage 16 step 12: document`, files staged by path, no attribution lines, without pushing.

## Scope and implementation guidance

- Search for stale words across the docs and `.claude/`:
  - `grep -rn "3, 3, 5\|4, 4, 4, 5\|4, 4 at 6 and 7\|armour class 80\|Nothing grows with level\|heroLost" docs .claude scripts/CLAUDE.md src/*/CLAUDE.md`;
  - every name added: `levelDamage`, `DAMAGE_LINE_FROM`, `DAMAGE_LINE_STEP`, `damageHoverLines`, `firstCost`, `countCost`, `costLine`, `fallen`.
- For Codex, `.codex/agents/*.toml` mirror `.claude/agents/`. Change both only if an agent file changes; none is expected.
- **Exclusions:** no code, constant, band, test-fixture or feature-record change, and no simulation.

## Verification

- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding every cap.
- If a shot is retaken: `npm run manual:screenshots` (or `-- -t <name>`) passes, and the image shows the change.
- The reviewer's checks (Difficulty) are met.

## Completion criteria

- [ ] Every row of the table is done, or checked and found current, as noted in the execution record.
- [ ] The design's Implementation notes and the stages index row 16 are written.
- [ ] The caps hold, and `npm test` passes.
- [ ] Commit `Stage 16 step 12: document`. The index's row 12 shows `done` with the commit.

## Execution record

**Checked and found current:** the manual (§3 Auto-resolve bullet, Bandits and Wolf Pack counts, §4 hover sentence, §5 estimate paragraph, §7 damage line sentence: each against the code; no screenshot retaken, since no kept rule shows in one), `docs/reference/characters.md` (the damage line), `scripts/CLAUDE.md`, `running.md`, `bands.md` ("Now" points to `game.md` for the history), `src/character/CLAUDE.md`, the counts and far Source lines in `game.md` (steps 04 to 08), B0's lines in `simulator.md` and `running.md`. The stale-word search (`3, 3, 5`, `4, 4, 4, 5`, `4, 4 at 6 and 7`, `armour class 80`, `Nothing grows with level`) finds only the design's own description of the starting state, the earlier stages' notes and the plans.

**Changed:** `docs/reference/game.md` (a stage 16 block and history line in "Scaling"; the yardstick line's `KITTED_FIGHTER_GROWTH` and `EXCEPTIONS`; `fallen` and the hint in "The auto-resolve estimate"); `docs/reference/simulator.md` (counts, the far Horror, the cost line as a reading, the yardstick table); `docs/reference/scenes.md` (the damage hover, the hint's names; not in the plan's table, wrong by steps 03 and 09); `.claude/skills/yomi-balance/levers.md` (a stage 16 line, 7,987 of 8,000, trimmed from the stage 13 and 15 lines); `src/game/CLAUDE.md` (the scaling sentence's figures, 7,965 of 8,000); the design's Status and "Implementation notes"; `docs/designs/long-campaign/index.md` row 16.

Gate: `npm test` through `runlog` (label `s16-12`); the run ID is in the report. No simulation, no code, constant, band or fixture change.

**Review:** round 1 (opus), 1 blocking and 6 minor findings, all fixed (the design's notes: who accepted the snapshot re-records, the flagged seed 2 run, stage 15's 17 of 100, the retitled bullet, the follow-ups; `simulator.md`'s seed 2 clause; `bands.md`'s `rl10` floor as history). `npm test` #1064 at `7d8f3c6`.
