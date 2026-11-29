# Step 06: Docs, manual and screenshots

[Index](index.md) · [Design](../../designs/play-ui-follow-ups.md) · [Log](log.md)

**Tiers:** engineer sonnet, reviewer sonnet.

**Setup.** Work only in `/Users/ryan/personal/yomi-play-ui` (branch `play-ui-follow-ups`). If `node_modules` is missing (the first engineer), run `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm ci` first; prefix every npm/npx/node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Verbose commands go through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step and role>" -- <command>`. Browser tests: `e2e/globalSetup.ts` uses port 5273 with `strictPort: false`, so it moves to a free port by itself when another worktree holds 5273; never hard-code a port, run one browser run at a time, and a manual dev server uses `npm run dev -- --port 5473 --strictPort`. Load the `yomi-manual` skill (`.claude/skills/yomi-manual/SKILL.md`, `screenshots.md`) before touching the manual.

## Objective

Bring every document in line with steps 01 to 05, and retake the affected manual screenshots.

## Work

1. `docs/manual/README.md`: the recruit paragraph (~line 621: a pool of 8, up to 5 shown, a fallen hero not offered again while another is left, the Random recruit button); the "+" paragraph (~528: the message is said when points are gained); the Auto-resolve lines (~196 and the Battle chapter's Auto-resolve section: the death figure, and that it is an estimate that may miss a death no trial saw); the Scout/Wait text if it names leaving a lair (the refusal "Scout or wait first: ... stands before ...").
2. Retake `guild-hall-recruit` (`e2e/manual.shots.ts`) and every screenshot showing an Auto-resolve button (`PATH=... npm run manual:screenshots`; the shots use the same port rule, nothing to configure). Check each image looks right.
3. `docs/reference/game.md` (the hall's pool, `fallen`, SAVE_VERSION 37, the travel refusal), `docs/reference/scenes.md` (the hall's recruit view and probe, the button label), and the `CLAUDE.md` lines these made wrong (search the CLAUDE.md files and `.claude/` for `availablePrerolls`, `PREROLLS`, "pre-roll", `forecastLabel`, `advanceMessage`). Mind the byte caps (`scripts/claudeMd.test.ts`).
4. `docs/features/play-ui-follow-ups.md` is the orchestrator's: do not edit it.

## Verification

`npm test` (it checks the CLAUDE.md caps), `npm run build`; the manual's images listed in the Execution record with what each shows.

## Completion criteria

- [ ] Manual text and screenshots match the game; no stale mention of four pre-rolls, an unconditional "+" nag, or a tooltip-only death figure.
- [ ] Gate green; commit "Play UI follow-ups step 06: docs and manual"; hash in the index.

## Execution record


Engineer (sonnet).

- Manual (`docs/manual/README.md`): the walk-away line (~120) and the lair section's "click a hex to walk away" now name the "Scout or wait first" refusal; the lair Auto-resolve bullet and the Battle chapter's estimate paragraph carry the death clause ("Auto-resolve (win 90%, a hero dies 25%)", "Auto (90%, dies 25%)"; no death seen adds nothing; an estimate that can miss a rare death); the "+" paragraph says the map prompt is said once per gain; the recruit paragraph says up to 5 of 8, the fallen not offered again while another is left, and Random recruit.
- Reference: `docs/reference/game.md` (the `travelRefusal` reason, `randomRecruit`'s seed `world.turn * 977 + company size`; pool, `fallen` and SAVE_VERSION 37 were already there from steps 02/03); `docs/reference/scenes.md` (the battle label with the death clause, `setAutoLabel` widening and `layout()`). No CLAUDE.md line was wrong (searched `availablePrerolls`, `PREROLLS`, pre-roll, `forecastLabel`, `advanceMessage`); the caps test ran in `npm test`.
- `docs/designs/play-ui-follow-ups.md`: `world.day` corrected to `world.turn` (step 02's note).
- Not done, on purpose: aligning the home, garrison, meet and exchange refusals ("must first answer the monsters it faces") with "Scout or wait first". It changes five test expectations in `company.test.ts` and no outcome; left as an optional follow-up (recommend skipping: those texts are accurate).
- Screenshots: `npm run manual:screenshots` (runlog #528, 12 passed) rewrote 27 images; only four changed in content and are committed: `guild-hall-recruit` (five faces Garrick, Durgan, Maren, Sable, Kord and the Create new / Random recruit / Back row), `battle-bandits` ("Auto (<5%, dies >95%)"), `battle-dragon` (same label, buttons re-spaced by width), `battle-salamander` ("Auto (25%, dies 95%)"). The rest (including `world-confront`, `battle-start`, `battle-attack`: labels unchanged) were animation noise and reverted. Each committed image was viewed.

**Review round 1 (sonnet): clean.** `npm test` #535. One stale line fixed after it: `docs/reference/scenes.md` ~63 (the world button label) now has the ", a hero dies N%" clause. The reviewer agreed to leave the home, garrison, meet and exchange refusals as they are. Index Commits cell set to e5c9000.
