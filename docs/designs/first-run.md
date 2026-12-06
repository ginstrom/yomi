# First run: story, Scout, spell reach and the first fight

Feature record: [`docs/features/first-run.md`](../features/first-run.md). Evidence: the playtest record [`docs/features/browser-playtest.md`](../features/browser-playtest.md) and GitHub issues #29, #30, #32 and #33.

## 1. Purpose and status

A new player's first hour has four problems:

- The story and tutorial are placeholders (#29). The opening gives no reason to leave Oakvale and no first objective. The End-turn tip appears only after the first turn has ended.
- Scout costs a day and teaches nothing (#30). Wait does the same thing, so the two buttons cannot be told apart.
- The blue movement shading only considers the equipped weapon (#32). A mage cannot tell, before moving, whether a hex leaves enough AP and reach for Magic Arrow.
- The first Goblin Raiders fight is safe and repetitive (#33). Odds are low (33–38% for Magic Arrow), the same roll repeats, and pressing Auto is tempting.

This design aims to make one fresh game, from Begin through the first battle and the first visit home, teach each action at the moment the player can try it, with every choice informed.

**Status: approved by the user 2026-12-06, copy as drafted.** Answers (§8): Q1 (b) Wait rests like a camp day, measured before and after; Q2 option A now, B only if a playtest of A misses; Q3 voice the new and changed narrator lines; Q4 keep the scouted roster on the lair hover (SAVE_VERSION 38).

## 2. Requirements

| ID | Requirement | Issue |
| --- | --- | --- |
| R1 | The intro cutscene gives a reason to leave the encampment and names the first objective (the Goblin Raiders, sighted 4 hexes east). | #29 |
| R2 | The Source cutscene has real copy. | #29 |
| R3 | Each tip shows when its action can be tried: travel and the objective, the party, why a march stopped, the lair's choices, selecting and spending AP, spells, End Turn, flanking, after the first victory, levelling, and the encampment. | #29 |
| R4 | The End-turn tip shows during round 1, after a hero has spent their AP and before the first End Turn. | #29 |
| R5 | No `[Placeholder]` text is left in `CUTSCENES` or `TUTORIAL`. | #29 |
| R6 | Scout reveals the lair's roster and one threat worth preparing for, derived from the encounter it would fight. | #30 |
| R7 | What was scouted stays readable when hovering over that lair until it is cleared. | #30 |
| R8 | Hovering Scout or Wait states that action's cost (one day) and effect. The footer line distinguishes the two. | #30 |
| R9 | Wait has an effect of its own (Q1). | #30 |
| R10 | The legend says the blue shading is about weapon attacks. | #32 |
| R11 | Hovering a move destination tells the player how many AP remain there, whether the weapon can strike, and which foe-targeted spells reach which foes. | #32 |
| R12 | Hovering a foe-targeted spell's row in Skills marks the destinations from which that spell could be cast this turn. | #32 |
| R13 | The simulator prints a report-only pacing line for single battles. | #33 |
| R14 | The first fight teaches positioning and lets the caster act in round 1 without any rule change (option A, §5.4). | #33 |
| R15 | A rule change to the first fight (option B) is made only as a measured trial after the user approves it (Q2). | #33 |

**Non-goals.** Hit odds shown from a hypothetical destination (they depend on the arc, so the engine would need a new query). New art or backdrops. Rewording the sibling issues (#31, #34–#37 belong to `play-fixes`). Any change to a band.

## 3. Current system (inspected)

- **Story.** `src/story/cutscenes.ts` has `intro` (one voiced narrator beat, `intro.opening`, and one leader beat) and `source_sighted` (one voiced beat). All are placeholders. `src/story/tutorial.ts` has six placeholder tips. `battle_end_turn` fires on `battle_turn` with `round >= 2`. `StoryMoment` has four kinds. `BattleScene.continueBattle` raises `battle_turn` only when a new round begins, and saves with the moment. A voiced beat whose text changes fails `npm test` until `npm run narration` re-renders it (`.claude/skills/yomi-sound/narration.md`).
- **World facts the copy relies on.** On `newWorld(1)` the Goblin Raiders (threat 1, `goblin_raid`) stand 4 hexes from home and are sighted. The Kobold Scouts (threat 1) stand 8 hexes away, unsighted, and sighting them stops the march in the playtest. Each hex walked is a day. Clearing a lair cleanses the land around it (`clearLocation`). Nothing at the encampment passes time (`src/game/CLAUDE.md`). AP reset every turn (`battleEngine.ts`, turn start).
- **Scout and Wait.** `runAction` in `company.ts` treats both identically (`party.confronting = null`). `linger` documents that "scouting learns nothing". The footer says "You scout …, but learn nothing new." The simulated player never scouts. It **does wait** (`scripts/campaign/decide.ts`: a party confronting a lair it should not fight waits a day, then walks off). Camping at a lair is refused (`canCamp`). An encounter's roster is deterministic from `(encounter, threat)` (`ENCOUNTERS`), and building it draws nothing from any random stream.
- **Movement preview.** `BattleScene.refreshHighlights` fades a destination when `preview.apCost + self.attackApCost > self.ap`. The legend reads "Blue: move (faint: too few AP to attack)". The Skills rows' greyed reasons come from `skillMenu.ts`. Spell cost and reach come from `spellApCost` and `spellRange` (`src/combat/spells.ts`).
- **First fight, measured** (500 battles, `--encounter goblin_raid --threat 1 --party-level 1`, AI on both sides; runlog #1379 seed 1, #1380 seed 2. The two seeds' battle seeds mostly overlap, so they are not independent). All 500 were won, in 2.55 rounds on average, with a player hit rate of 0.547. Delwyn's casts hit 36.6% (473 of 1,292), and Delwyn never landed one in 132 of 500 battles. In 12.0% of rounds (153 of 1,277) the party dealt no damage, and the first foe fell in round 1.96 on average. The last three figures come from an ad hoc scan of the event log, not from the simulator's summary. The human playtest took 5 rounds, against the AI's 2.55.

## 4. Decisions

1. **Copy is data in `src/story/`.** No rule changes there. One new `StoryMoment` serves R4.
2. **Scout is knowledge, like vision.** A new domain module builds the report. The world keeps only which lairs were scouted, and neither rules nor the simulator read it. So Scout moves no balance.
3. **Wait gets the rest a camp day gives** (Q1, recommended (b)). Because the simulator waits, this moves campaign play and is gated on measurement. If the user declines, Wait keeps today's rule and its hover says plainly that it learns nothing.
4. **Spell reach is a Phaser-free scene helper over the engine's own cost and reach functions.** The engine is unchanged. Weapon-only shading stays, labelled as weapon-only.
5. **#33 ships option A (teaching and legibility, no rule change) plus a simulator pacing line.** Option B is a gated trial. Options C and D are recorded and not recommended.

## 5. Design by issue

### 5.1 #29: Story and tutorial

**Cutscenes** (`cutscenes.ts`). `intro` gets the beats of §6.1, and `source_sighted` those of §6.2. The narrator beats are voiced (`voice: 'narrator'`, new line ids `intro.1`…`intro.4` and `source.1`, with `spoken` given wherever the text has `{encampment}`). The leader beats are not voiced. No backdrop.

**A new moment** (`story.ts`): `{ kind: 'battle_acted'; round: number; heroes: number; canAct: number }`. `BattleScene.continueBattle` raises it when control returns to the player within the same round (`round === this.savedRound`, after a player action's playback). `heroes` counts the standing player units, and `canAct` the length of `actableUnits()`. It is shown with `showStory`, as `battle_turn` is. It is not saved at once: a reload within the same turn may show a tip again, which is harmless. The next turn's save records it.

**Tips** (`tutorial.ts`, in this order; the text is in §6.3):

| id | Moment and condition | after | anchor |
| --- | --- | --- | --- |
| `world_travel` | `world_opened` | — | — |
| `world_party` | `world_opened` | `world_travel` | `world.party` |
| `world_stopped` (new) | `world_turn` whose events include a `sighted` event (not the Source), while some party still has a `travel` order | `world_travel` | — |
| `world_monsters` | `world_turn` with a party confronting | — | `world.attack` |
| `battle_start` | `battle_turn`, round 1 | — | `battle.party` |
| `battle_spells` (new) | `battle_turn`, round 1, and some hero of the fighting party knows a foe-targeted spell (`knownSpells`) | `battle_start` | `battle.cast` |
| `battle_end_turn` | `battle_acted` with `canAct < heroes`, or (fallback) `battle_turn` with round ≥ 2 | `battle_start` | `battle.endTurn` |
| `battle_flank` (new) | `battle_turn`, round ≥ 2 | `battle_start` | — |
| `world_victory` (new) | `world_opened` and some hero has `xp > 0` | `world_monsters` | — |
| `world_level` (new) | `world_opened` and some hero has `perkPoints > 0` or `skillPoints > 0` | — | `world.party` |
| `encampment` | `encampment_opened` | — | `encampment.leave` |

The `battle_end_turn` fallback covers a player who presses End Turn with every hero still able to act. Because of `after`, the tip still shows only once.

### 5.2 #30: Scout and Wait

**Domain** (proposed `src/game/scouting.ts`, Phaser-free):

- `scoutReport(world, party, location): ScoutReport` builds `ENCOUNTERS[location.encounter](partyFighters(party), location.threat)` and reads its enemy units' stat blocks. It draws no random number. A test checks that the world's RNG state is unchanged.
  - `ScoutReport = { foes: { name: string; count: number; hp: number; ac: number; resistance: number; style: 'melee' | 'ranged' | 'caster'; range: number }[]; warning: string }`. Foes are grouped by name, in slot order.
  - `warning` comes from the first of these rules to match. Each rule reads stat-block fields only:
    1. A healer (`magic.spells` includes an `isHealing` spell): "The {name} heals its side: strike it first."
    2. An area attack (an ability or spell with an area): "The {name}'s {attack} hits everyone near its mark: don't stand bunched up."
    3. A ward: "{Element} does little to the {name} (ward {n}): bring other damage."
    4. Regeneration: "The {name} regenerates: finish it in one turn, or sear it with fire."
    5. A ranged attacker or caster: "The {name} {shoots/casts} from {range} hexes: close in on it."
    6. The highest armour class among the foes, if 20 or more: "The {name} is hard to hit (armour class {ac}): each ally beside it gives +10, and a blow from its side or rear adds more."
    7. A resistance of 3 or more: "The {name}'s armour stops {n} of every weapon hit: spells and heavy weapons get through."
    8. Otherwise, the hardest hitter: "The {name} hits hardest (up to {max} a blow): keep your sturdiest hero in front."
  - At threat 1 the Goblin Raiders give rule 6, for the Kobold (armour class 20). That is the positioning lesson #33 needs.
- `describeScout(report, locationName): string` is the footer message, for example "You scout the Goblin Raiders: a Goblin and a Kobold. The Kobold is hard to hit (armour class 20): …". `scoutLines(report): string[]` gives the hover lines, one per foe: "Kobold: 7 hp, armour class 20, melee".
- `WorldState.scouted: string[]` (new) lists the lair ids scouted. `runAction`'s `scout` case adds the id. `clearLocation` removes it, as it does `sighted`. Rules and the simulator never read it. Scouting a lair again still passes the day and frees the party, and its message says "Nothing has changed since you last scouted them."
- **Wait (R9, Q1 (b)).** `runAction`'s `wait` case also runs `rest(world, party)` and records `day.rested`, exactly as a camp day does. Its message is "You wait a day before {the lair}, resting: {n} hp healed, mana restored.", or, when nothing healed, "You wait a day before {the lair}, resting: mana restored." If the user chooses Q1 (a), Wait's rule is unchanged.

**Scene** (`WorldScene`, `hexInfo.ts`):

- `onLinger('scout')` shows `describeScout`. The `scout` and `wait` messages come from the domain, so the scene builds no words.
- `hexInfo` adds `scoutLines` under "Monsters, threat N" for a scouted lair, and "Not scouted." otherwise.
- Hovering Scout or Wait sets the footer hint the way hovering Auto-resolve does (`refreshHint`). The text is in §6.4. The confronting footer line becomes "Monsters! Scout (a day: learn who they are), wait (a day: rest), attack or auto-resolve."
- Probe: `scoutHint` and `waitHint` (the hover texts) and `scouted` (the selected lair's flag).

**Save and log.** `WorldState` changes shape, so raise `SAVE_VERSION` from 37 to 38, with no migration (older saves read as unreadable, which is fine in development). `save.ts` checks that `scouted` is a string array. No battle event changes, so `LOG_SCHEMA_VERSION` stays at 27. `DayReport` is not saved.

### 5.3 #32: Spell reach while planning

**Helper** (proposed `src/scenes/moveReach.ts`, Phaser-free). `reachFrom(state, unit, to, apAfter, skillRows)` returns `{ apLeft, weapon: { canStrike, cost, foes: string[] }, spells: { name, cost, foes: string[] }[] }`. A spell is listed only if:

- the unit knows it and it targets a foe;
- the unit has the mana (`manaCost`);
- the Skills menu greys it, if at all, only for "No foe in range" or "Needs N AP". Other refusals, such as recharging or "Once a battle", exclude the spell.

The spell's foes are the standing foes within `spellRange` of `to`, and `cost` is `spellApCost`. The spell is castable from there when `apAfter >= cost`. The weapon uses `attackApCost` and `attackRange` from `to`. This is the same arithmetic as `attackPlan.ts`, so the scene still decides nothing.

**Board:**

- **R10.** The legend becomes "Blue: move (faint: too few AP for a weapon attack), orange edge: free attack. Click a foe to attack." For a unit that knows a foe-targeted spell, it adds " Hover a hex for spell reach."
- **R11.** Hovering a move destination appends one line to the header hint: "From here: 4 AP left. Magic Arrow (4 AP) reaches Goblin, Kobold. Wand (5 AP): too few AP." At most three spells are listed, castable ones first. Foe names are cut to "+N more" after three. The line goes through `fitHint` like every other hint.
- **R12.** Hovering a foe-targeted spell's row in the Skills list outlines, in the spell highlight colour, every legal move destination from which `reachFrom` says that spell is castable. The row's greyed reason becomes "No foe in range: outlined hexes reach one" when any exist. Leaving the row clears the outlines.

There are no engine, save or log changes.

### 5.4 #33: The first fight's payoff

**Option A (recommended; R14).** No rule changes. The pieces are:

1. The `battle_spells` tip, together with R11 and R12, so that Delwyn steps forward and casts in round 1. At the start Delwyn stands at (0,6) and the Goblin at (6,4): one step brings it within Magic Arrow's 5 hexes, leaving 7 AP.
2. The `battle_flank` tip and Scout's rule-6 warning. These name the Kobold's armour class and the +10 for each flanking ally, so that the fight after the foes close becomes a positioning puzzle.
3. The hit-chance label already shows "+10" for flanking (`addHitChanceLabel`), so nothing changes there.

Option A moves no figure: the refactor guard stays green and the 50-campaign hash stays identical.

**Option B (trial, gated by Q2; R15).** Move the `goblin_raid` Goblin and Kobold slots (`at`) so that the Kobold arrives a turn ahead of the Goblin and alone. That gives a round-1 or round-2 flank-and-kill. The slots are shared by every threat of `goblin_raid`, so the trial moves F1–F3 and GR3, and through the campaign's first fights it moves `one`, `company` and `rl10`.

**Options C and D (not recommended).** Option C would give Magic Arrow +10 to hit or ease the ready-made Delwyn's odds. Option D would lower the Kobold's armour class from 20 to 15. Either moves every early band: the Hedge-Mage casts Magic Arrow (BC4 is 454 in a band of 430–490; BC5 is 494, accepted above its band), and Kobolds fight in Kobold Scouts, Goblin Raiders and later encounters. Option C also moves path parity (the evoker is already 54 behind the healer).

**Pacing line (R13).** `scripts/simulate.ts` prints a report-only line after a single battle's summary table:

`Pacing: rounds 2.55; rounds with no damage dealt 12.0%; first foe down in round 1.96; first landed hit by hero: Aldric r, Brenna r, Delwyn r (never in N of 500)`

It is computed from the events already logged, so it moves no play and changes no event. It is documented in `docs/reference/simulator.md` and in `running.md`, under "Which line carries each figure".

## 6. Copy (for the user to edit)

> Everything in this section is draft copy. `{encampment}` is the player's encampment name and `{leader}` the party's first hero. Narrator beats are voiced (the `spoken` text, if given, is what is said). Tips and the leader are never voiced.

### 6.1 Intro cutscene (`intro`, on the first `world_opened`)

1. *Narrator* (grave): "Out of the east comes the blight, a little further every day. Where it runs deep the land sickens, and monsters breed in it."
2. *Narrator*: "{encampment} is the last settlement still standing. It has a guild hall, a market and walls of a sort, and three heroes it can send out." Spoken: "This encampment is the last settlement still standing. It has a guild hall, a market and walls of a sort, and three heroes it can send out."
3. *Narrator*: "No one knows what drives the blight. Somewhere far to the east lies its Source, and until the Source is ended, the blight will keep coming."
4. *Narrator* (tense): "Nearer home, goblins have come out of the tainted hills. Their raiders have made camp four days' walk east of the walls."
5. *{leader}*: "{encampment} is ours to defend. We start with those raiders. Break their camp, and the land around it comes clean."

### 6.2 The Source (`source_sighted`)

1. *Narrator* (tense): "There, where the corruption runs deepest, the land itself has turned. This is the Source of the blight."
2. *{leader}*: "That is what we came for. Whatever guards it, we go in ready or not at all."

### 6.3 Tutorial tips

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
| `world_level` | A new level | A hero has points to spend. Click their portrait marked +: raise skills there, or press P for the skill trees. (Shipped text; it relies on #34, PR #41, where a click on a "+" portrait opens the panel on its skills.) |
| `encampment` | {encampment} | Your encampment. Click a building to see what it does: the guild hall gathers heroes, the trading post buys and sells, the workshop reworks gear, and the infirmary speeds healing. Nothing here costs a day. Leave returns to the map. |

### 6.4 Lair hovers and messages

- Scout hover: "Scout: spend a day watching the lair. You learn who holds it and what to prepare for, and may then walk away." Once scouted: "Already scouted. Scouting again passes a day and learns nothing new."
- Wait hover (Q1 (b)): "Wait: spend a day in sight of the lair, resting as in camp (some hp, all mana), and you may then walk away. You learn nothing." Under Q1 (a): "Wait: spend a day here without fighting, and you may then walk away. You learn nothing: Scout costs the same day."
- Scout message: "You scout {the lair}: {roster}. {warning}"
- Wait message: "You wait a day before {the lair}, resting: {n} hp healed, mana restored."; when nothing healed, "You wait a day before {the lair}, resting: mana restored."

## 7. Verification

| Req | Check | Layer |
| --- | --- | --- |
| R1–R5 | `story.test.ts`: each tip fires at its moment and not before, in order. `battle_end_turn` fires on `battle_acted` in round 1 once `canAct < heroes`, falls back to round 2, and shows once. No text contains `[Placeholder]`. `narration.test.ts` passes (lines rendered, Q3). | domain |
| R1–R4 | One e2e run, "first run", with `?seed=1`, the ready-made party and the tutorial on. It reaches the intro, travel, the stop on sighting, the lair, Scout, battle round 1 (the End-turn tip before the first End Turn), and the encampment. | e2e |
| R6 | `scouting.test.ts`: at threat 1 the Goblin Raiders report Goblin and Kobold with the Kobold's armour-class warning. Threat 2 gives the Shaman's healer warning, and the Salamander Pool its area warning. The world's RNG and the battle stream are untouched. | domain |
| R7 | `company.test.ts`: Scout adds to `scouted` and Wait does not. `clearLocation` removes the id. `save.test.ts`: round trip at `SAVE_VERSION` 38. `hexInfo.test.ts`: the roster lines appear. | domain |
| R8 | `WorldScene.test.ts`: the hover hints on Scout and Wait (probe). | scene smoke |
| R9 | `company.test.ts`: Wait heals as `rest` does (Q1 (b)). | domain |
| R10–R12 | `moveReach.test.ts`, Delwyn's case: four hexes toward the Goblin leave 4 AP, Magic Arrow reaches both foes, and the wand (5 AP) cannot. Recharging and once-a-battle spells are excluded. `BattleScene.test.ts`: the hint line and the outlined hexes on hovering a row (probe). | domain, scene smoke |
| R13 | `simulate.test.ts` or a records test: the pacing line's figures for a fixed small run. | domain |
| R14 | The guard stays green and the 50-campaign hash identical (`459aaf71…a913`). Human playtest, below. | simulator, browser |

**Manual.** Update chapter 1 (the tutorial's tips), "Monsters" (what Scout and Wait do; drop "Scout currently gives the same information"), and "Selecting and moving" (the legend, the destination line, and spell reach from Skills). Retake `world-confront.png` and `battle-move.png`, and add a scouted-lair hover (`yomi-manual`).

**Assets.** No sprites. The narrator lines are re-rendered with `npm run narration` (`yomi-sound`) and committed with `audio/voice.manifest.json`. `yomi-asset-check` runs after.

**Balance and measurement:**

- **Scout, #32 and option A** are knowledge or view only. Confirm with the refactor guard and the 50-campaign hash, both unchanged.
- **Wait rests (Q1 (b)).** The simulator waits (`decide.ts`), so this moves play. Before and after, `yomi-measure` runs `one`, `company` and `rl10` (seed 1, 500) and the 50-campaign check. Figures at risk:
  - `one`: 234, band 215–250
  - `company`: 234, band 220–260
  - `rl10`: 382, band 370–420
  - heroes dead: 1.0, at most 2.0
  - days: 262, band 243–297

  If play moves, re-record the refactor guard with the old and new figures.
- **Option B (Q2).** `yomi-measure` runs `f1`, `f2`, `f3` and `gr3`, then `one`, `company` and `rl10`, against the same figures plus GR3 (500, at least 470) and F1–F3 (500, 500, 463, report only). Each run also prints the pacing line. The refactor guard, the 50-campaign hash and maybe the policy snapshot are re-recorded. Only the user accepts a figure outside its band.
- **The first fight, human measure** (`yomi-playtest`, seeds 1–5, the ready-made party, the tutorial on, before and after):
  - wall-clock time and actions to the first useful action (a hit by any hero) and to each hero's first hit;
  - rounds with no foe hit points lost;
  - rounds in all;
  - whether the tester fights the next lair (Kobold Scouts) manually.

  Targets: Delwyn casts in round 1 in at least 4 of 5 seeds, at most one round without progress a fight, and the tester chooses manual play at least once. The simulator proxy is the pacing line. Its baseline, from §3: 2.55 rounds, 12.0% dry rounds, Delwyn never landing in 26% of battles.

## 8. Assumptions and open questions

**Assumptions.**

- Option A is enough to meet the human targets. This is untested until the playtest.
- The copy describes the default map: the Goblin Raiders 4 hexes east and sighted at the start. A custom encampment name changes only `{encampment}`.
- `battle_acted` tips may repeat after a mid-turn reload.
- The odds from a destination stay out of scope.

**Questions** (each with the recommended answer and what it blocks):

1. **Q1: What does Wait do?** (a) Keep today's rule and explain it. Wait is then dominated by Scout. (b) **Recommended:** Wait also rests as a camp day does, which gives the choice "information or recovery". This moves campaign play, so it needs a `yomi-measure` before-and-after and a guard re-record. (c) Drop the Wait button and keep the rule for the simulator. Blocks R9 and Wait's copy.
2. **Q2: Which #33 option?** **Recommended:** ship option A now and playtest it. Run option B as a measured trial only if option A misses the targets, and never C or D. Blocks R15 only.
3. **Q3: Voice the new narrator beats?** **Recommended:** yes. Render them with the local engine (`npm run narration`) in the copy step after approval. If the engine is unavailable, ship those beats unvoiced (without `line`) for now. Blocks the copy commit's `npm test`.
4. **Q4: Keep the scouted roster on the lair's hover?** **Recommended:** yes. This adds `WorldState.scouted` and raises `SAVE_VERSION` to 38 with no migration. The alternative is the message only, with no save change. Blocks R7.
