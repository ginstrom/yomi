# Town party shop: log

- Step 01: engineer sonnet, reviewer sonnet, verdict clean, 1 review round (npm test #1228).
- Step 02: engineer sonnet, reviewer sonnet, verdict clean, 1 review round (npm test #1233); follow-up tests (pruneQueue after an earlier baggage removal, duplicate `fell` id) added, tsc and the three helper test files #1235 .
- Step 03: engineer opus, reviewer opus, verdict clean, 1 review round (npm test #1256, e2e #1258); nit fixed (header covered above the column and beside the frame): e2e encampment #1266, npm test #1267 with a policies timeout passing alone #1270.
- Step 04: engineer opus, reviewer opus, verdict clean, 2 review rounds: round 1 at 7f6e35e6 (npm test #1298, e2e encampment+exchange #1303) found the second click not clearing a selected material or rune and misaligned list tags, fixed in b2275fb2; round 2 verified (npm test #1310, e2e encampment+exchange #1315).
- Step 05: engineer opus, reviewer opus, verdict clean, 2 review rounds: round 1 at 897f4bdc (e2e encampment #1330, #1331) found the Buy preview cutting the strength shortfall and no assertion that the recipient survives a filter and tab round trip, fixed in a9879da4; round 2 verified (e2e #1332 red, #1335 green, npm test #1337, e2e encampment #1338).

## Verification fixes

Findings of the final verification, fixed after step 06:

1. **User decision (2026-12-06), changes design A1:** the Buy recipient starts on the first member, then becomes the member the character panel last showed on return from it (portrait or C), ending an offer to another member; the picker still chooses. Design §4.3 and §8 A1, manual Buy bullet, `docs/reference/scenes.md`, feature decision log. Tests: smoke "switches the recipient to the hero whose panel was last open…", "keeps the offer and its message…"; e2e "buys for the hero whose portrait was last opened in the shop…".
2. **Sale confirmation outlived its worn items:** the render closes it once no queued line is worn. Smoke tests "closes the confirmation once the panel has taken its only worn item off…" and "keeps the confirmation while a worn item stays queued…".
3. **"Materia…" with six heroes:** `filterWidths` (`sellQueue.ts`, domain-tested) gives a fixed word too wide for its share the width it needs, the names narrowing; the probe's `sellFilters` gain `label` (as shown). e2e "shows every Sell filter's label whole with six heroes" at 840×560 and 1920×1080.
4. **Stale "It is in … pack." message:** cleared on return from the panel when the offer's item moved. Smoke "clears the bought message…"; e2e "keeps the recipient across the character panel…" asserts the empty message.
5. **Review nits:** manual "(Strength and AP last)" dropped; `testHook.ts` headerCover comments say the whole band; `TownPanel` (`PartyColumn.ts`) shares open/resume/C between `EncampmentScene` and `TradingPostScene`; index row 06 hashes.
6. **Manual:** the Sell paragraph says nothing the post offers on the Buy tab has runes, though it buys runed gear.

Screenshots: `trading-post` and its siblings retaken on the host (`manual:screenshots -t "the trading post and the workshop"`, runlog #1364): byte-identical, as the three-hero shots have room for every filter at an equal share and open no panel; `crafting*` noise reverted.

Runs at f0aef92e: npm test #1369 green (3295); e2e encampment+exchange+character #1371 green (77). An earlier npm test #1366 (uncommitted tree, load average near 20) timed out 17 tests in `TradingPostScene.test.ts` and `loot.test.ts`; those files passed alone at f0aef92e (#1368).
