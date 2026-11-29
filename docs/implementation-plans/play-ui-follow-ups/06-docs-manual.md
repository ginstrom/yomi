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

