# Step 10: Document

[Index](index.md) · [Design](../../designs/long-campaign/stage-14-gear-tier-and-workshop.md) §2 "Docs", §5.8, S14-R12 · [Stages index](../../designs/long-campaign/index.md) · [Manual skill](../../../.claude/skills/yomi-manual/SKILL.md) · [Balance skill](../../../.claude/skills/yomi-balance/SKILL.md) · [Log](log.md) · Shape: [stage 13 step 10](../long-campaign-stage-13/10-document.md)

**Difficulty: sonnet / opus.** The engineer (`model: "sonnet"`) writes documentation whose content is already decided: the rules as built in steps 01 to 06 (and 07), the figures in `log.md`, and the homes the design names. The reviewer (model unset) checks:
- every rule the manual states against the code;
- every figure against `log.md` and `bands.md`;
- that each fact sits in its right home (the root `CLAUDE.md`'s "where a fact goes" table);
- the size caps, `src/game/CLAUDE.md`, `levers.md` and `bands.md` above all.

## Objective

Bring every document up to stage 14's rules, policy and figures:
- the player's manual;
- `docs/reference/simulator.md` and `game.md`;
- the `yomi-balance` skill;
- the CLAUDE.md lines the earlier steps left;
- the stage design's Implementation notes, with step 09's play notes;
- the stages index row 14.

No rule, constant, band or fixture changes, and no simulation runs.

## Requirements and context

- **S14-R12:** the docs are updated (design §2 "Docs"):
  - `docs/reference/simulator.md` "Campaigns", the home visit's order;
  - `docs/reference/game.md` "Scaling" (the stage 14 history line) and "Fog of war";
  - `scripts/CLAUDE.md` (the policy order line);
  - `.claude/skills/yomi-balance/` (`levers.md`, and `bands.md` "Now");
  - the manual (rumour directions, the rune line);
  - the stages index row.
- **Design §5.8, the manual:**
  - §3 "Fog of war": the rumour's direction in eight words. Its example ("101 hexes east of Oakvale", line 159 at `ca7cc4a`) is checked against what `directionWord` now gives, and corrected if it differs;
  - §9 "The trading post": R8's line;
  - the trading post Runes screenshot (`trading-post-runes` in `e2e/manual.shots.ts`, about line 255) is retaken only if the line shows in it. The shot builds a workshop at levels 1 and 2 first, so it probably does not. Check, and say what you found;
  - the simulator's policy is not in the manual.
- **If step 06 kept T** (S14-A3b: "the manual and the post's level texts say level 2"), the manual says tier 2 comes from a level 2 post:
  - the facilities table's trading post row (line 591: "then Masterwork gear and steel (the second tier)" sits at level 3);
  - "Tiers" (line 644: "Only a trading post of level 3 or more sells them");
  - the trading post's Buy list (line 680: "Masterwork at level 3 along with the second tier");
  - the shots of the post at levels 2 and 3 (`manual.shots.ts` about line 239) are retaken if they show the wares.
- **The rules and policy to state** (from the index's contracts, as kept):
  - **C1.** The record's `tierUpAtVisit`, `workshopDay` and `workshopAtLevel`, and the two lines. Steps 01 and 03 may already have written these in `simulator.md`; check them.
  - **C2 / C3.** The home visit's order: the post to `TIER_TWO_LEVEL` with buying; then the tier-up (every main hand, then armour, then shields, the cheapest higher tier); then G2's hall if kept; then the workshop, post and infirmary from the stock; and in 7b the workshop before the post.
  - **C4.** Buildings buy the Market Hall's goods at `GOOD_PRICE` where the post's materials do not cover them. Forging does not.
  - **C5 / C6 / C7.** Whichever of G2, G3 and T were kept, from `log.md`; and the reverted ones, with their figures, in the history.
- **The small fixes** (step 02): eight direction words; `runeSettingNote`; the shrine's line; no zeros in the header.

| Document | What changes | Notes |
| --- | --- | --- |
| `docs/manual/README.md` | as above; R7, R8; T if kept | `yomi-manual` skill; `npm run manual:screenshots` only if a shot is retaken |
| `docs/reference/simulator.md` | "Campaigns": the visit's order (C2, C3, kept trials), bought goods (C4), the errand if G3 kept; the record's fields and lines; "What a tuner needs to know, in full": the new levers | steps 01, 03 to 05 wrote parts; check they are current and complete |
| `docs/reference/game.md` | "Scaling": a stage 14 history line (the early figures before and after, the trials kept and reverted, the long run's C8 readings, the Source of 500); "Fog of war": eight directions; the trading post section: tier 2's level if T kept, and the rune line | the history moved out of `bands.md` (step 08's note in `log.md`) goes here |
| `scripts/CLAUDE.md` | the policy order line, one line | steps 03 and 05 updated it; check it |
| `.claude/skills/yomi-balance/levers.md` | the gold order (tier-up before buildings, the workshop before the post), the tier-up and bought goods as levers, `TIER_TWO_LEVEL` 2 if kept, each with its measured effect from `log.md` | **7,952 of 8,000** at `ca7cc4a`: trim as much as you add |
| `.claude/skills/yomi-balance/bands.md` | step 08 set "Now". Check that it points to `game.md` for the history | 7,855 of 8,000 |
| `.claude/skills/yomi-balance/running.md` | step 01 named C1's lines. Check them | — |
| `src/game/CLAUDE.md` | only if a module line is now wrong (`rumours.ts` eight directions, `runecraft.ts`'s note, `tradingPost.ts` if T) and the scaling sentence's figures (`one`, `company`, `rl10`) at step 08's | **7,983 of 8,000**: shorten other lines rather than grow the file |
| the design, a new "Implementation notes" section | what was built, the trials kept and reverted with figures, the targets met or missed, step 09's notes and defects, follow-ups (Q6's stage 15) | — |
| `docs/designs/long-campaign/index.md` row 14 | done, with the headline figures | — |
| `docs/features/long-campaign-stage-14.md` | not this step's; the orchestrator keeps it | — |

## Dependencies and prerequisites

- Steps 08 and 09 done. Every figure comes from `log.md`; every rule comes from the code as committed.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-14`. Read `.claude/skills/yomi-manual/SKILL.md` before the manual, and `e2e/CLAUDE.md` before any screenshot run.

## Scope and implementation guidance

- Search for stale words across the docs and `.claude/`:
  - `grep -rn "six directions\|north-west, west\|level 3 adds tier 2\|TIER_TWO_LEVEL" docs .claude scripts/CLAUDE.md src/*/CLAUDE.md`;
  - every name renamed or added: `tierUpGear`, `TIER_UP_SLOTS`, `PARTY_HALL`, `tierUpErrand`, `runeSettingNote`.
- For Codex, `.codex/agents/*.toml` mirror `.claude/agents/`. Change both only if an agent file changes; none is expected.
- **Exclusions:** no code, constant, band, test-fixture or feature-record change, and no simulation.

## Verification

- `npm test` passes through `runlog`, with `scripts/claudeMd.test.ts` holding every cap.
- If a shot is retaken: `npm run manual:screenshots` (or `-- -t <name>`) passes, and the image shows the change.
- The reviewer's checks (Difficulty) are met.

## Completion criteria

- [ ] Every row of the table is done, or checked and found current, as noted in the execution record.
- [ ] The design's Implementation notes and the stages index row 14 are written.
- [ ] The caps hold, and `npm test` passes.
- [ ] Commit `Stage 14 step 10: document`. The index's row 10 shows `done` with the commit.

## Execution record

2026-12-03, engineer (sonnet), from `be1a4c2`. No code, constant, band, fixture or feature-record change; no simulation.

- `docs/manual/README.md`: §3 rumour line names eight directions; the example ("101 hexes east of Oakvale", the Grey Ruin) checked with `directionWord` from the encampment: still "east". §9 Runes filter: the no-workshop line (R8). T was not kept, so none of the manual's tier-2-at-level-2 edits apply (the post's rows stay at level 3).
- Screenshot decision: `trading-post-runes` not retaken. The shot builds the workshop at levels 1 and 2 (`manual.shots.ts`, the `['workshop', 1], ['workshop', 2]` loop) before it opens the Runes filter, so `runeSettingNote` is null and the line does not show. Step 09 found no rumour-direction image either.
- `docs/reference/simulator.md`: a "Stage 14 additions" paragraph (C2 to C4, the record's three fields and two lines, G2/G3/T tried and not kept, with figures); the levers sentence in "What a tuner needs to know". `docs/reference/game.md`: a Stage 14 block in "Scaling" (early figures, C8 readings, trials, targets missed, follow-ups, play) and a History line; "Trading post": W2's goods and `runeSettingNote` (the old "simulator buys no partner's goods" was stale); "Fog of war" already read eight words (step 02).
- `.claude/skills/yomi-balance/levers.md`: a Stage 14 line, offset by trimming two stage 8 trade sentences (7,952 to 7,968). `bands.md`: "Now" already current (step 08); History pointer to stage 14 (7,913). `running.md` and `scripts/CLAUDE.md` checked, current (1,756). `src/game/CLAUDE.md`: `rl10` 358, floor 357 accepted, two phrases shortened (7,999 to 7,985). Module lines (`rumours.ts`, `runecraft.ts`) were current.
- The design: Status line and a new "Implementation notes" (built, trials table, guard, both targets missed stated plainly, play notes, stage 15 follow-ups). Stages index row 14: done with the headline figures.
- Step 09's note that the manual's rumour lines may name six directions: the manual never listed directions; now says eight.
- `npm test` through runlog #704: 112 files, 3193 tests, passed (tsc clean; `scripts/claudeMd.test.ts` holds every cap).

