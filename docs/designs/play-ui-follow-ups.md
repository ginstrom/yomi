# Play UI follow-ups

Status: ready for planning, with three questions (Q1 to Q3, each with a recommendation). Source: stage 12 step 09, "New-design candidates" 4, 5, 6 and 9 (`docs/implementation-plans/long-campaign-stage-12/log.md`). Feature record: `docs/features/play-ui-follow-ups.md`.

## Purpose

Four small play-UI fixes found in a played campaign: recruits (the hall offered one pre-roll, then the dead hero again), the "+" badge and its message, a silent click away from a lair, and the forecast's death figure hidden in a tooltip. None changes a rule of battle or of the campaign.

Non-goals: new rules, gold or level changes for recruits, new art, a stored build plan (see R3).

## Requirements

- **R1 More to choose from.** The recruit view offers up to 5 pre-rolled heroes at once, from a pool of 8 (the 4 existing pre-rolls and 4 new ones).
- **R2 No dead hero offered again.** A hero who died is not offered by name again while another is left in the pool.
- **R3 Quieter "+" prompt.** The world map's "N heroes have points to spend" is said once per gain of points, not after every win; the portrait's "+" stays truthful.
- **R4 Quick random recruit.** One button hires a random pre-roll from the pool, with no other click.
- **R5 Say why a click away does nothing.** A refused walk shows its reason on the message line: "Scout or wait first, then you can walk away: <party> stands before <lair>."
- **R6 Death chance on the Auto-resolve button.** The label carries the chance a hero dies, whenever the estimate saw one.
- **R7 No outcome changes.** The simulator's results and every battle's dice are unchanged.

## Current system (inspected)

- Recruiting: `src/game/guildHall.ts` `availablePrerolls` is `PREROLLS` (`src/game/party.ts`, 4 entries; the first 3 are `READY_MADE`) minus names in `company(game)`. A dead hero leaves the company (`buryFallen` in `party.ts`, `wipeParty` in `company.ts`) and nothing records the death, so the name is free again. `GuildHallScene.buildRecruit` lays the faces out with `faceAt` at pitch 112 in a 720 frame (6 faces fit). `PartyScene` and character creation list all of `PREROLLS`, so `PREROLLS` must not grow.
- The simulator hires `PREROLLS[at % PREROLLS.length]` (`hire` in `scripts/simulate.ts`). It does not call `availablePrerolls`. It never draws a recruit from a random stream.
- "+": `canAdvance` (`src/character/progression.ts`) is true when a skill can take a raise or any open perk node is affordable. **Finding:** a hero has no stored build plan. The never-clearing "+" of the play came from the driver's `autoAdvance` plan, which saved points while a tier-1 node was open and affordable. For a human player the "+" is true: that node can be bought. So "show it only when something in the plan is affordable" cannot be built without a new stored plan (Q2). The message: `advanceMessage` (`worldEvents.ts`) is rebuilt from `canAdvance` on every scene start and overlay close (`WorldScene.ts`, `advancePrompt`).
- Lair click: `WorldScene.onMapClick` calls `refused()` first (`advanceRefusal`, `company.ts`, which words "X stands before Y: scout, wait or attack" when `confronting` is set and the party's order does not answer). Past that, `walkTo` is refused by `setOrder` ("must first answer the monsters it faces", `company.ts`) and `onMapClick` only plays `ui.error` when `walk.reports.length === 0 && confronting === null`; a refusal with `confronting !== null` (the order already answers, e.g. scout/wait given, day not yet passed) shows nothing, and the hint line even says "or click a hex to move away" while `confronting === null` at a lair. I could not run the game here to tell which path the play hit: **the plan must first reproduce it** (domain test on `walkTo`/`setOrder` plus an e2e), then fix the path found.
- Forecast: `forecastLabel(forecast, short)` in `src/game/forecast.ts` builds "Auto-resolve (win 90%)" (world) and "Auto (90%)" (battle). `Forecast.heroLost` is already counted; `forecastHint` words it for the tooltip.

## Proposed behavior and technical design

### Recruits (R1, R2, R4)

- `src/game/party.ts`: add `HALL_RECRUITS: readonly Preroll[]`, four new drafts that each pass `draftProblems` and use the four unused portraits (dwarf, priestess, barbarian, rogue), roles distinct from one another and from `PREROLLS` (for example a tank, a support mage, a skirmisher, a trapper). `PREROLLS`, `READY_MADE`, `PartyScene` and character creation are untouched.
- `src/game/guildHall.ts`: `RECRUIT_POOL = [...PREROLLS, ...HALL_RECRUITS]`. `availablePrerolls(game)` is the pool minus the company's names minus `game.fallen`; if that leaves nothing, the pool minus the company's names (a hall out of new faces takes an old name back, Q3). The scene shows the first 5.
- **State (R2):** `GameState.fallen: string[]`, the names of heroes who died, in order, capped at the pool's size (oldest dropped). New helper `recordFallen(game, dead: Character[])` in `guildHall.ts`, called by `BattleScene` where it already handles `reward.dead` and `wipe.dead` (the scene stays a view of the result). The simulator does not call it, so its game is unaffected (R7). **SAVE_VERSION 36 to 37**: `newGame` starts it `[]`; `save.ts` writes and reads it, and a save without it reads as unreadable (no migration, as the repo's default). Update `docs/reference/game.md` (save section) and `src/game/CLAUDE.md` if its module line names the hall's contents.
- **Random recruit (R4):** `randomRecruit(game): Preroll | null` picks uniformly from `availablePrerolls(game)` with its own `mulberry32(world.turn * 977 + company(game).length)`. It uses neither the battle's stream, the world RNG, the loot RNG, nor `Math.random`, so no stream any outcome depends on moves; the scene calls `recruit` with the result. A "Random recruit" button joins "Create new" and "Back" (`buttonAt(0, 3)` and so on) and is disabled with the same refusal text as the faces.
- Messages and refusals: unchanged (`recruitRefusal`, `recruit`).

### The "+" (R3)

Recommended (Q2): keep `canAdvance` and the portrait "+" as they are. Change only the message line: `advanceMessage` is shown after a victory that gave points (`describeRewards` already lists "reaches level N") and on the first map entry of a session with points waiting; it is not rebuilt on every overlay close. Implementation: the `advancePrompt` bookkeeping in `WorldScene` keeps a per-scene flag `promptedFor: Set<heroName>`; a hero is re-prompted only when its (skill points, perk points) total rises. This is scene state only, not saved.

### Leaving a lair (R5)

Add a pure `travelRefusal(game, party, to): string | null` in `company.ts` (or reuse `setOrder`'s text) returning, for a party that faces monsters, `"<partyNoun> stands before <lair>: scout or wait first."`, else the existing `setOrder` reason. `onMapClick` shows any refusal on `messageText` with the error cue. Change the hint at a lair with `confronting === null` to not promise a click works unless it does. Keep the first line for the party's own wording ("Scout or wait first", then you can walk away) so the same text serves the hint, the message and Next day.

### Death chance on the button (R6)

`forecastLabel` adds the death figure when `forecast.heroLost > 0`, through `forecastFigure`: long "Auto-resolve (win 90%, a hero dies 25%)", short "Auto (90%, dies 25%)"; with no death seen in the trials the label is as it is today; "…" while estimating. A deadly forecast reads "win 5%, a hero dies >95%". The tooltip is unchanged. `WorldScene` already re-lays the row when the label width changes (line ~597); `BattleScene`'s button uses `setButtonLabel` and must be checked for width at 720 px wide. A hero's death that no trial saw cannot be shown: the label is an estimate (say so in the manual).

## Consequences

- SAVE_VERSION 37 (only for `fallen`). `LOG_SCHEMA_VERSION` unchanged. Balance and the simulator unchanged: `PREROLLS` and `hire` are untouched, `fallen` is never written by the simulator, the forecast's figures are only worded differently. The refactor guard (`scripts/simulate.test.ts`) must still pass without re-baselining; a re-baseline means a mistake.
- Assets: none (existing portraits).
- Manual (`docs/manual/README.md`): the recruit paragraph (line ~621: pool, up to 5 shown, dead heroes not offered, Random recruit), the "+" paragraph (line ~528: the message is said when points are gained), the Auto-resolve lines (line ~196 and the Battle chapter's Auto-resolve section: the death figure), and a refusal when leaving a lair if the manual's Scout/Wait text names it. Retake `guild-hall-recruit` (`e2e/manual.shots.ts`) and any screenshot showing an Auto-resolve button (`yomi-manual` skill).

## Verification

Domain (Node): the extra drafts have no problems, distinct names, faces and roles across the pool; `availablePrerolls` skips a name in `fallen`, falls back when the pool is spent; `recordFallen` caps and dedupes; `randomRecruit` is a pure function of the state; `forecastLabel` with and without deaths and with null; `advanceMessage` re-prompt rule (if it moves into a pure helper); the lair refusal (the reproduction first); save round trip with `fallen`; `scripts/simulate.test.ts` unchanged. Scene smoke: the hall's recruit view with 5 faces and the new button; the label text in the testHook (`autoLabel`). e2e (`e2e/encampment.test.ts`, `e2e/world.test.ts`, run after a scene change): lose a hero, recruit view does not list the name; Random recruit joins the reserves; a click away from a lair shows the reason; a deadly forecast's button text carries "dies".

## Open questions

- **Q1. How many shown, how many in the pool?** Assumed pool 8, shown 5 (the frame holds 6). Recommend as designed; a larger pool is only new drafts.
- **Q2. The "+" badge.** The user's "show only when affordable in the hero's plan / saving for X" needs a stored per-hero plan (a `Character` change, SAVE_VERSION, a UI to set it), and the play's nag came from the script's own plan, not from the game. Recommend the message-only change above; do the stored plan only if the user wants build plans in the game.
- **Q3. Pool exhausted.** Assumed the fallen may come back by name once no one else is left. Alternative: offer nothing but Create new. Recommend the assumed fallback.
- Assumption: the lair silence path is unconfirmed (see Current system); the plan's first step reproduces it.
