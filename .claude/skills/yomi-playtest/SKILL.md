---
name: yomi-playtest
description: Playtest Yomi in the browser. Check onboarding, tactical choices, fun factor and the player manual.
---

Run the requested player journey against [the manual](../../../docs/manual/README.md). Record the revision, viewport, party, tutorial setting and seed if set. Start Yomi with `npm run dev` on Node 26 or later. Use a fresh browser context for each new journey so autosaves are disposable. Keep a context across reloads when testing saves.

## Play and observe

- For a first-run pass, use the ready-made party with the default tutorial. Read the story and tips as they appear and check whether they explain the next decision. Travel to a lair, fight it manually, review the result, spend points or equip loot, return to the encampment and reload the autosave. Add another seed, a compact desktop viewport or a later scenario when it helps answer the playtest question.
- Yomi draws most controls on a Phaser canvas. Inspect screenshots for text, layout and previews. The repo’s [browser driver](../../../e2e/CLAUDE.md) uses Playwright Chromium and the dev probes. Probes can locate controls and help wait for player control. Use mouse and keyboard input for actions and use the visible interface as evidence of what a player knows.
- Let movement and scene changes settle before the next input. Tutorial tips use the Story scene and pause the game underneath. Check which scene is running when a probe can also see a paused scene. On the map, move the pointer off the board to see the standing route after an interruption. During combat, capture the cursor position or hovered hex along with a misleading preview.
- Keep the first journey at normal speed. If a later checkpoint needs a debug command, save fixture or faster timers, record the setup and which judgments came from normal play.

## Record and follow up

- For a bug, repeat the shortest visible reproduction in a clean state when practical. Capture expected and actual results, consequences such as lost AP or HP, browser errors, and a regression check. When input commits an unexpected action, record the preview and the resulting state. Use the in-game log or autosave to confirm what changed.
- For playability, describe the decision, what the game revealed before committing, what you tried and the feedback it gave. For fun factor, note where positioning, healing or a loadout choice paid off, and where turns repeated without progress or Auto felt more appealing. Include rounds, displayed odds or other concrete details when useful. Treat a seeded run as one observation.
- For a manual discrepancy, check the text against the running UI. Correct descriptions of intended current behavior with the [manual workflow](../yomi-manual/SKILL.md). Give players a reliable gesture or workaround for a filed input bug. Retake screenshots that illustrate a changed screen or no longer match the corrected instructions, then open the manual in game to check the result.
- When asked to file issues, search for duplicates first. File bugs and playability findings with the observed steps, impact and a way to verify improvement. Link existing issues for duplicates.
- Report which journeys were played, which problems reproduced and what remains untested. Keep temporary captures outside tracked paths unless the task calls for a committed artifact.
