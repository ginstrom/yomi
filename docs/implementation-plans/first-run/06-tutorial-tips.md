# Step 06: Tutorial tips and the battle_acted moment

[Index](index.md) · [Design](../../designs/first-run.md) §4.1, §5.1, §6.3, §7

Suggested tier: engineer **sonnet** (copy and conditions decided), reviewer **opus**. Touches scenes: **yes** (`BattleScene.continueBattle`); e2e: `e2e/story.test.ts`, `e2e/battle.test.ts`.

## Objective

Real tutorial copy, a tip at each moment the player can try the thing, and the End-turn tip during round 1, through one new story moment.

## Requirements and context

- **R3:** each tip shows when its action can be tried. **R4:** the End-turn tip shows during round 1, after a hero has spent their AP and before the first End Turn. **R5:** no `[Placeholder]` left in `TUTORIAL` (cutscenes are step 07; the test may check both and stays red for cutscenes until step 07 only if you write it that way: write the `[Placeholder]` test over `TUTORIAL` here and extend it to `CUTSCENES` in step 07).
- Copy is data in `src/story/`; no rule changes there. Tips are never voiced. `{encampment}` is filled by `fillText`.
- Existing code (inspected): `StoryMoment` in `src/story/story.ts` (`world_opened`, `world_turn {events}`, `battle_turn {round, encounter, threat}`, `encampment_opened`); `storyFor` walks `TUTORIAL` in order honouring `after`; anchors `world.party`, `world.attack`, `battle.party`, `battle.endTurn`, `battle.cast`, `encampment.leave` already exist (`TutorialAnchor`). `BattleScene.continueBattle` (~line 2399) raises `battle_turn` only when `round !== this.savedRound`, saves, then `showStory(this, this.gameState, story, this.anchors(), this.expedition.id)`; `actableUnits()` lists units that can still act. `knownSpells(character)` in `src/character/perks.ts`; `SPELLS[id].target === 'foe'` marks a foe-targeted spell. `Character` has `xp`, `perkPoints`, `skillPoints`. A travel order outlasts an interrupt (`party.order.kind === 'travel'`).

## Contract this step produces (copy unchanged)

**C5. Story moments.** In `src/story/story.ts`: `battle_turn` gains `party: string` (the fighting expedition's id, so `battle_spells` can read its heroes); new `{ kind: 'battle_acted'; round: number; heroes: number; canAct: number }`. `BattleScene.continueBattle` raises `battle_acted` when control returns to the player with `round === this.savedRound` (`heroes`: standing player units; `canAct`: `actableUnits().length`), shown with `showStory`, not saved at once.

A reload within the same turn may show a `battle_acted` tip again; that is accepted (the next turn's save records it).

## Tips (in this order in `TUTORIAL`)

| id | Moment and condition | after | anchor |
| --- | --- | --- | --- |
| `world_travel` | `world_opened` | — | — |
| `world_party` | `world_opened` | `world_travel` | `world.party` |
| `world_stopped` (new) | `world_turn` whose events include a `sighted` event that is not the Source, while some party still has a `travel` order | `world_travel` | — |
| `world_monsters` | `world_turn` with a party confronting | — | `world.attack` |
| `battle_start` | `battle_turn`, round 1 | — | `battle.party` |
| `battle_spells` (new) | `battle_turn`, round 1, and some hero of the fighting party (`moment.party`) knows a foe-targeted spell (`knownSpells`) | `battle_start` | `battle.cast` |
| `battle_end_turn` | `battle_acted` with `canAct < heroes`, or (fallback) `battle_turn` with round ≥ 2 | `battle_start` | `battle.endTurn` |
| `battle_flank` (new) | `battle_turn`, round ≥ 2 | `battle_start` | — |
| `world_victory` (new) | `world_opened` and some hero has `xp > 0` | `world_monsters` | — |
| `world_level` (new) | `world_opened` and some hero has `perkPoints > 0` or `skillPoints > 0` | — | `world.party` |
| `encampment` | `encampment_opened` | — | `encampment.leave` |

| id | Title | Text |
| --- | --- | --- |
| `world_travel` | Travelling | Click a hex to walk there. Each hex is a day, and the blight moves while you walk. Your first goal is the Goblin Raiders, four hexes east: click their camp to march on it. Hover any hex to see what lies there. |
| `world_party` | Your party | These are your heroes, with their hit points and mana. Click a portrait to open that hero's panel: gear, skills and, after a level, points to spend. |
| `world_stopped` | The march stops | Something new came into sight, so the march stopped to let you choose. The order still stands: Next day walks on toward where you were going, or click another hex to change course. |
| `world_monsters` | A lair | The party stands before a lair and cannot walk past it. Attack fights the battle yourself. Auto-resolve fights it for you at once (hover it for the odds), and its result, deaths included, is final. Scout spends a day learning who holds the lair; Wait spends a day resting in sight of it. After either you may also walk away. |
| `battle_start` | Battle | Your turn. Click a hero, or their portrait, to select them. Blue hexes are where they can walk, at 1 AP a hex out of their 8. Click a foe to attack it: the figure over it is the chance to hit. |
| `battle_spells` | Spells | A hero with spells has a Skills button (M). Each spell shows its AP cost and reach. Magic Arrow costs 4 AP and reaches 5 hexes, so a mage can step forward and still cast. Hover a blue hex to see what would reach from there. |
| `battle_end_turn` | Ending the turn | A hero with nothing left to spend loses the white outline. AP left at the end of a turn are lost, so spend each hero's AP, then press End Turn. |
| `battle_flank` | Flanking | Each ally beside a foe gives +10 to hit it, and a blow to its side or rear adds 5 or 10. A foe that is hard to hit is worth surrounding. Stepping away from a foe beside you gives it a free attack (orange edge). |
| `world_victory` | After the battle | The lair is broken and the land around it comes clean. Return home to rest at {encampment} and sell what you found, or press on: every lair you break pushes the blight back. |
| `world_level` | A new level | A hero has points to spend. Open their panel and press P for the skill trees, or S to raise skills. |
| `encampment` | {encampment} | Your encampment. Click a building to see what it does: the guild hall gathers heroes, the trading post buys and sells, the workshop reworks gear, and the infirmary speeds healing. Nothing here costs a day. Leave returns to the map. |

Check each sentence against the game as it is on this branch (e.g. that "Next day" is the button's label, M opens Skills, P and S in the panel); a mismatch is reported in the execution record and the copy corrected to match the game, not the reverse. **`play-fixes` #34** may change how points are spent after a level: if it has merged to main, match `world_level` to it.

## Dependencies

Step 05 (same file `BattleScene.ts`, run after it). The `battle_spells` copy refers to step 05's hover line; `world_monsters` to steps 02–03's Scout and Wait.

## Scope and guidance

- `src/story/story.ts`: C5. `src/story/tutorial.ts`: tips and copy above; remove "placeholders" from its doc comment.
- `BattleScene.continueBattle`: add `party: this.expedition.id` to `battle_turn`; raise `battle_acted` in the `round === this.savedRound` path. Every other raiser of `battle_turn` (grep) passes `party`.
- Docs: `src/story/CLAUDE.md` (the moments list; tutorial no longer placeholders), `.claude/skills/yomi-add-content/story.md` if it lists moments, `docs/reference/scenes.md` where `battle_turn` is described.
- Skill file: `.claude/skills/yomi-add-content/story.md`.

## Verification

- `src/story/story.test.ts` (first): each tip fires at its moment and not before, in order; `world_stopped` not for a Source sighting nor without a travel order; `battle_spells` only for a party with a foe-targeted spell; `battle_end_turn` fires on `battle_acted` in round 1 once `canAct < heroes`, not when `canAct === heroes`, falls back to round 2, shows once; `world_victory` after `world_monsters` and `xp > 0`; `world_level`; no tip text contains `[Placeholder]`.
- `e2e/story.test.ts`: the existing "tells the tutorial over a battle" test extended or a new one: in round 1, after one hero spends its AP, the End-turn tip shows before End Turn is pressed.
- `npm test` (`--timeout 900`), `npm run test:browser -- e2e/story.test.ts` and `-- e2e/battle.test.ts` (`--timeout 900` each), via runlog. Guard green unrecorded.

## Completion criteria

- [x] C5 implemented; tips and copy as above (deviations recorded).
- [x] Tests pass; commit `First run step 06: tutorial tips and the battle_acted moment`; index status `done` with the hash.

## Execution record

Engineer, 2026-12-06, on the `play-fixes` merge.

- **What now works.** C5: `battle_turn` carries `party`, `battle_acted {round, heroes, canAct}` is raised by `BattleScene.continueBattle` whenever control returns within a turn (heroes: standing player units; canAct: `actableUnits().length`) and shown with `showStory`, unsaved. `TUTORIAL` holds the eleven tips in the table's order with the approved copy; no placeholder text remains in it. Docs: `src/story/CLAUDE.md`, `docs/reference/scenes.md`, `.claude/skills/yomi-add-content/story.md`.
- **Tests.** `src/story/story.test.ts` (first, red then green): each tip at its moment, `world_stopped` (not the Source, needs a travel order), `battle_spells` (fighting party only), `battle_end_turn` on `battle_acted` and the round-2 fallback, `world_victory`, `world_level`, no `[Placeholder]` in `TUTORIAL`. `e2e/story.test.ts`: new test, a hero walks out of points in round 1 and the End-turn tip shows before End Turn.
- **Runs.** #1455 `e2e/story.test.ts` 10 passed; #1456 `e2e/battle.test.ts` 35 passed (log in the runlog index); #1457 `npm test` on head 4c67855a: tsc clean, 3370 passed, no timeouts. Guard green, unrecorded.
- **Deviations.** (1) `world_level` copy: "Open their panel and press P ..." became "Click their portrait marked +, then press P for the skill trees, or S to raise skills.", to agree with `play-fixes` (one click on a portrait marked "+" opens Skills); the rest as approved. (2) The existing e2e tutorial tests walked with `game.travelTo`; the new `world_stopped` tip now pauses the map when a sighting stops the march, so `e2e/story.test.ts` has a local `walkToRaiders` that skips that tip. No other e2e file runs the tutorial. (3) Copy checked against the game: Next day, M, P, S, Magic Arrow 4 AP / 5 hexes, flank +10 and arc 5/10 match; the "8 AP" figure was not re-derived (the battle e2e shows a hero with 8 AP).
- **For later steps.** Step 07 extends the placeholder test to `CUTSCENES`. A new tip raised during a world march (like `world_stopped`) interrupts `travelTo` in tutorial journeys: step 09 should walk as `walkToRaiders` does.
