# Refactor change cost: log

What the plan accumulates as steps finish: runs, measurements, review summaries. Status lives in [index.md](index.md).

## Planning (2026-12-04)

- Baseline at aa62db0: `npx vitest run scripts/simulate.test.ts` passed, 276 tests, 81 s (runlog #838). Recent `npm test` runs on main took about 2 min (3,205 tests).
- R5 probe: with the five `= Math.random` defaults removed, `tsc` reported no errors: every caller in `src/` and the tests already passes an RNG. No caller forwards an optional `rng?` (with `strictNullChecks` off, such a forward would pass `tsc`).
- R2 probe: the exact-keys pattern (step 03) failed `tsc` on an added `extra?: number` on `UnitDownEvent` (`Type 'true' is not assignable to type '"unit_down"'`) and on `unspentAp` left out of `end_turn`'s list; it passed on the true lists. Scratch file deleted.
- R4: `goldOnMaterials` is a `CampaignRecord` field, so it is in the guard's records. `buyMaterial` and `buyGood` take exactly `MATERIAL_PRICE * amount` and `GOOD_PRICE * amount`, the sums the simulator adds today, so recording the stock's real drop leaves every record, the hash and the printed `materialsLines` figures unchanged.
- R1: the moved-code check ([moved-code-check.mjs](moved-code-check.mjs)) reported `ok` on the unsplit file and caught a one-space change and a moved declaration in a negative test.

## Steps

- 01 (5002702): sonnet / sonnet, clean in 1 round. Guard #839, npm test #841 (3208 pass); SHADOW_CLOAK removal fails the new test (#843). Worktree now uses an APFS clone of node_modules (symlink broke jsdom scene tests).
- 02 (97e5aaa, e113f45): sonnet engineer; five-line signature diff reviewed by the orchestrator (no reviewer spawned), clean. Guard #846, npm test #847 (3208 pass).
- 03 (f293e24): sonnet / sonnet, clean in 1 round. Guard #851, npm test #853 (3206 = 3208 - 4 pins + 2); negatives fail tsc both ways (#848-850, #855-857). Orchestrator split a merged bullet in battle-event.md.
- 04 (b240c90): sonnet / sonnet, clean in 1 round. Guard #859, npm test #860 (3210 pass), reviewer #861-862. Base for the moved-code check in 05-09: b240c90.
- 05 (e350a74): sonnet engineer; move verified by the orchestrator (moved-code check ok, 172 declarations; simulate.test.ts diff is import lines only), no reviewer spawned. Guard #863, npm test #864 (3210 pass).
- 06 (2d29d68): sonnet engineer; move verified by the orchestrator (moved-code check ok, 172 declarations across 5 files; test diff imports only). Guard #865, npm test #866 (3210 pass).
- 07 (7df8df1): sonnet engineer; move verified by the orchestrator (moved-code check ok across 7 files; test diff imports only). Guard #867, npm test #868 (3210 pass).
- 08 (cc56248): sonnet engineer; move verified by the orchestrator (moved-code check ok across 9 files; test diff imports only). Guard #869, npm test #870 (3210 pass).
- 09 (c8c9142): sonnet engineer; move verified by the orchestrator (moved-code check ok, 172 declarations across 11 files; test diff imports only; no campaign module imports simulate.ts). Guard #871, npm test #872 (3210 pass), CLI smoke #873 battles, #874 campaign. simulate.ts now 978 lines.
- 10 (350b3ca): sonnet engineer; docs and the R6 line (root CLAUDE.md), claudeMd #877, npm test #878. Orchestrator repointed the expected-kit comment in src/combat/combat.ts to scripts/campaign/ and dropped its stage citations.
- Overall review (opus): clean, 2 non-blocking. Header-comment style in gear.ts and runes.ts fixed by the orchestrator; postSellsNote left (no world in scope, equal by construction). npm test #880, build #881, #882 final.
