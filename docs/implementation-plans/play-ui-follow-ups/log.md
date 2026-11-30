# Log: play UI follow-ups

## Step 01: the lair silence (cause)

Reproduced in the browser and the domain before the fix. The played campaign's state was (a), `confronting` set with the order idle: a click away gave Next day's refusal ("… stands before X: scout, wait or attack."), which names no walk and does not change on a second click, so the click read as doing nothing. Paths that gave no reason: (b) a scout or wait order standing before its day (the arrival retold instead; not reachable from the scene's buttons), and every other `setOrder` travel refusal (cue, no text). All now show `travelRefusal`'s reason. Details: [01-lair-refusal.md](01-lair-refusal.md), Execution record.

## Outcomes

- Step 01 (lair refusal): engineer opus, reviewer opus, clean, 1 review round; commit 1b8e146; gates #371/#372/#373 (engineer) and #383/#385/#386/#390 (review).
- Step 02 (recruit pool, domain): engineer sonnet, reviewer opus, clean, 2 review rounds; commits 641fd56, 06bd838 and 30e6e1f; gates #393/#395/#398 and #402 (engineer) and #396/#397/#400 (review).
- Step 03 (hall scene): engineer sonnet, reviewer sonnet, clean, 1 review round; commits 1e8a6ab, ab125a9; gates #407/#408/#409/#412/#415 (engineer) and #416/#418 (review).
- Step 04 (points message): engineer sonnet, reviewer sonnet, clean, 1 review round; commits 50302db, dd4c1bb, 90d492c; gates #427/#429/#430/#433/#434/#444/#461 (engineer) and #465/#468 (review).
- Step 05 (death chance on the button): engineer sonnet, reviewer sonnet, clean, 1 review round; commits 1ea3337, aa997a7 and the width-test commit; gates #476/#480/#481/#485/#488/#501 (engineer), #502/#510 (review), #521/#522 (world width check).
- Step 06 (docs and manual): engineer sonnet, reviewer sonnet, clean, 1 review round; commits e5c9000 and the review-fix commit; gates #528/#532/#534 (engineer) and #535 (review).
- Overall review (opus): clean at 65a4b96; gates #537/#538/#539/#541; two doc findings fixed in the commit after it (scenes.md battle button row, manual Random recruit wording).
- QA (sonnet): pass, no defects; evidence in .git/pr-review/play-ui-follow-ups/evidence/.
- Simulated user: two recruit-view fixes (cost said twice with a poor company; a click on a face while refused did nothing), both pre-existing (the hall text and the disabled-face wiring predate this branch), fixed test-first in the hall view; e2e/encampment.test.ts #549 (36 passed), npm test #550; guild-hall-recruit not retaken (its content is unchanged).
- Lair refusal wording (user-approved): "Scout or wait first, then you can walk away: <party> stands before <lair>." (company.ts travelRefusal only); company.test.ts red #551 (3 failed), green #552.
