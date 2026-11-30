# Step 02: Recruit pool, fallen heroes, random recruit (domain) (R1, R2, R4, R7)

[Index](index.md) · [Design](../../designs/play-ui-follow-ups.md) · [Log](log.md)

**Tiers:** engineer sonnet, reviewer opus.

**Setup.** Work only in `/Users/ryan/personal/yomi-play-ui` (branch `play-ui-follow-ups`). If `node_modules` is missing (the first engineer), run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first; prefix every npm/npx/node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Browser tests: `e2e/globalSetup.ts` uses port 5273 with `strictPort: false`, so it moves to a free port by itself when another worktree holds 5273; never hard-code a port, run one browser run at a time, and a manual dev server uses `npm run dev -- --port 5473 --strictPort`.

## Objective

All Phaser-free. The hall's pool of recruitable pre-rolls grows from 4 to 8; a hero who died is not offered by name again while another is left; `randomRecruit` picks a pre-roll from the pool purely from the game state. `SAVE_VERSION` 36 to 37 for the new `GameState.fallen`.

## Context (inspected)

- `PREROLLS` (4 entries, the first 3 are `READY_MADE`) is in `src/game/party.ts` (~29, ~78). `PartyScene` and character creation list all of `PREROLLS`, so **`PREROLLS` and `READY_MADE` must not change**. The simulator hires `PREROLLS[at % PREROLLS.length]` (`hire` in `scripts/simulate.ts`) and never calls `availablePrerolls`.
- `availablePrerolls(game)` in `src/game/guildHall.ts` (~97) is `PREROLLS` minus the names in `company(game)`. A dead hero leaves the company (`buryFallen` in `party.ts`, `wipeParty` in `company.ts`) and nothing records it.
- A portrait for each of dwarf, priestess, barbarian and rogue exists unused (`.claude/skills/yomi-add-content/portrait.md` explains portraits; no new art). `draftProblems` (find it with grep) validates a draft.
- Saves: `src/game/save.ts` (`SAVE_VERSION = 36`); an older save is unreadable, no migration. `newGame` is in `src/game/gameState.ts`.

## Work

1. `party.ts`: `export const HALL_RECRUITS: readonly Preroll[]`, four new drafts that each pass `draftProblems`, use the four unused portraits, with roles distinct from each other and from `PREROLLS` (for example a tank, a support mage, a skirmisher, a trapper). Names unique across the pool and the story's named characters.
2. `guildHall.ts`: `export const RECRUIT_POOL: readonly Preroll[] = [...PREROLLS, ...HALL_RECRUITS]`, `export const RECRUITS_SHOWN = 5`; `availablePrerolls(game)` = pool minus company names minus `game.fallen`; if that leaves nothing, the pool minus company names (Q3). It returns the whole list; the scene slices to `RECRUITS_SHOWN`.
3. `GameState.fallen: string[]` (names, oldest first, capped at `RECRUIT_POOL.length` with the oldest dropped, no duplicates). `newGame` starts `[]`. `recordFallen(game, dead: readonly Character[]): void` in `guildHall.ts` appends names (dedupe, cap). The simulator never calls it.
4. `randomRecruit(game): Preroll | null`: uniform over `availablePrerolls(game)`, null when empty, drawing from its own `mulberry32(game.world.day * 977 + company(game).length)`. It must not use a battle's stream, the world RNG, the loot RNG or `Math.random`.
5. `save.ts`: write and read `fallen`; `SAVE_VERSION` 37; a save without it reads as unreadable. Update `docs/reference/game.md`'s save section and `src/game/CLAUDE.md` only if a line becomes wrong (tight byte cap).
6. Import rule: `company.ts` imports `guildHall.ts`, which must never import it.

## Verification (tests in `src/game/guildHall.test.ts`, `save.test.ts`, `party.test.ts`)

- The four drafts have no `draftProblems`; names, faces and roles are distinct across the 8; `PREROLLS`/`READY_MADE` are unchanged.
- `availablePrerolls` skips a name in `fallen`; falls back when the pool is spent; still skips the company.
- `recordFallen` caps at the pool size and dedupes; `randomRecruit` returns the same result for the same state, null for an empty pool, and moves no stream (a battle's seeded draws are identical before and after).
- Save round trip with `fallen`; a version-36 save is refused.
- `npm test` including `scripts/simulate.test.ts` **unchanged** (a re-baseline means a mistake: stop and report). `npm run build`.

## Completion criteria

- [ ] Contracts in the index exist with exactly those names and shapes.
- [ ] Gate green, guard untouched; commit "Play UI follow-ups step 02: recruit pool"; hash in the index.

## Execution record

- Drafted `HALL_RECRUITS` in `party.ts`: Durgan (dwarf, Shield tank: melee, toughness/shield_wall/weapon_training), Maren (priestess, Healer: magic, heal/mending/shield), Sable (rogue, Skirmisher: melee, dodger/sprint/backstab), Kord (barbarian; first drafted as a melee Berserker, rebuilt in round 1, see below). Names are 4 to 6 letters.
- Deviation: the task said `game.world.day`; `WorldState` has `turn`, so `randomRecruit` seeds `mulberry32(game.world.turn * 977 + company(game).length)`.
- `availablePrerolls` now returns up to 8, so `GuildHallScene` (not yet sliced; step 03) shows all of them until step 03.
- The existing guildHall test that expected `['Garrick']` / `[]` after hiring was updated: the pool is now 8, a deliberate change.
- Docs: `docs/reference/game.md` (party, guild hall, save version); no CLAUDE.md line was wrong.
- Gate: `npm test` runlog #393 (3088 passed, includes `scripts/simulate.test.ts` untouched); build in the same session passed.

- Review round 1 (non-blocking): Kord rebuilt as an archery-tagged 'Sharpshooter' (the role string had stayed 'Berserker' until round 2) (marksmanship, keen_eye, backstab; str 6, per 8, end 5, int 1, agi 4, luck 8) so no hall recruit repeats Aldric's melee style; the no-stream test now spies on `Math.random` instead of comparing two fresh generators. Note for step 06: `docs/designs/play-ui-follow-ups.md` (~line 36) says `world.day`; it should say `world.turn`.
- Review round 2 (non-blocking): the role string had stayed 'Berserker' after the rebuild; now 'Sharpshooter' (distinct from Brenna's 'Archer'). Gates: #402 `npm test` exit 0, 3088 passed. Re-review of 06bd838 clean (#400).
