# Town party shop: log

- Step 01: engineer sonnet, reviewer sonnet, verdict clean, 1 review round (npm test #1228).
- Step 02: engineer sonnet, reviewer sonnet, verdict clean, 1 review round (npm test #1233); follow-up tests (pruneQueue after an earlier baggage removal, duplicate `fell` id) added, tsc and the three helper test files #1235 .
- Step 03: engineer opus, reviewer opus, verdict clean, 1 review round (npm test #1256, e2e #1258); nit fixed (header covered above the column and beside the frame): e2e encampment #1266, npm test #1267 with a policies timeout passing alone #1270.
- Step 04: engineer opus, reviewer opus, verdict clean, 2 review rounds: round 1 at 7f6e35e6 (npm test #1298, e2e encampment+exchange #1303) found the second click not clearing a selected material or rune and misaligned list tags, fixed in b2275fb2; round 2 verified (npm test #1310, e2e encampment+exchange #1315).
- Step 05: engineer opus, reviewer opus, verdict clean, 2 review rounds: round 1 at 897f4bdc (e2e encampment #1330, #1331) found the Buy preview cutting the strength shortfall and no assertion that the recipient survives a filter and tab round trip, fixed in a9879da4; round 2 verified (e2e #1332 red, #1335 green, npm test #1337, e2e encampment #1338).
