# Step 06: manual counts, and a stale comment

Index: [index.md](index.md). Source: requirement R6 (stage 12 follow-up: "manual lacks Steading/Cult counts").

## Objective
The player's manual states how many foes the Hill Giant Steading and the Blight Cult field, falling (or rising) with threat as stage 12 made them, in the same style as the other encounters' counts.

## Context
`docs/manual/README.md`, section "The far rings' monsters" (about lines 210-222), lists encounters with counts in prose ("a Wolf Pack is four wolves (five at threat 9)", "four wyverns (three further out)"). The Steading ("**A Hill Giant** hurls a rock..." in the Threat 12 bullet) and the Cult ("**Blight Cultists** cast..." in the Threat 15 bullet) give no counts. Source of truth is `src/game/encounters.ts`, not memory: `HILL_GIANT_STEADING` (band 12 to 15, `counts: [4, 4, 3, 3]`, so about 4 foes at threats 12 and 13 and 3 at 14 and 15) and `BLIGHT_CULT` (band 14 to 18, `counts: [5, 4, 4, 5, 6]`: 5 at 14, 4 at 15 and 16, 5 at 17, 6 at 18). The test `FALLS` table in `src/game/encounters.test.ts` (~line 153) records the falls (`hill_giant_steading: { 14: -1 }`, `blight_cult: { 15: -1, 17: 1, 18: 1 }`). Verify these figures against `encounters.ts` and by building the encounters (`encounterCounts` or the `build` helper the test uses) before writing; check which foe kinds the slots hold (the Steading holds giants plus an Ogre Thrall slot; the cult holds cultists and wights) so the prose says "foes" correctly, and mention that a lair near the band's bottom holds more of them and a far one fewer, in the manual's existing voice. Do not restate a count the code does not give.

## Second item: a stale comment (added by the coordinator)
The comment at `src/game/encounters.test.ts` lines 172-173 says the near-home Horror, "raised from 1 to 5, had 353". That was 63 x 5.6, from before stage 12 step 06; it is now 370 (66 x 5.6). Fix the comment's figure only (check 66 x 5.6 against the Horror's `maxHp` and the scaling in code first). Do not touch the assertion (it is right) or the Horror's HP: the gap against the Source's 171 is intended (stage 11 Q3). This is a test-file comment, so no outcome can move: `scripts/simulate.test.ts` and the 50-campaign hash are unaffected.

## Third item: the Horror gap in the reference (added by the coordinator)
The user accepted the near-home Horror's 370 HP against the far Source Horror's 171 as intended (2026-11-29). Add one or two sentences to `docs/reference/game.md`, after the "Native levels and `foeAtLevel`" paragraph (about line 63), saying why they differ: the near-home Horror is a native-1 block that `foeAtLevel` raises to threat 5 (66 x 5.6 = 370), built to soak; the Source's Horror is a native-20 block at the top of `foeYardstick(20, 'expected')`'s HP range (171), built to threaten through armour class, to-hit, breath and regeneration; the split is stage 11's Q3 decision, and the map always fights the Source at 20 (only `--near-source` and debug fights meet the near-home one). Docs only.

## Scope
`docs/manual/README.md`, that one comment and the `game.md` sentences (no screenshot change: say so unless a shot shows these counts). Keep the manual's tone and length; one clause per encounter.

## Verification
- Each figure matches `src/game/encounters.ts` (cite the line in the record). `npm test` passes (it includes any docs checks such as `scripts/records.test.ts`). Guard: docs only; nothing can move an outcome.

## Completion criteria
- [ ] Comment reads 370, assertion unchanged
- [ ] Counts added for both encounters, checked against the code; index updated, feature record State updated by the orchestrator

## Execution record

Engineer (sonnet), 2026-11-29. Docs and a test comment only.
- Counts, from `src/game/encounters.ts`: `HILL_GIANT_STEADING` line 588 (`counts: [4, 4, 3, 3]`, band 12 to 15; slots lines 469-474: Hill Giant, Giant Chief, Ogre Thrall, Young Giant) gives 4 at 12 and 13, 3 at 14 and 15; `BLIGHT_CULT` line 603 (`counts: [5, 4, 4, 5, 6]`, band 14 to 18; slots lines 486-493: cultists and Risen/Grave Wights) gives 5 at 14, 4 at 15 and 16, 5 at 17, 6 at 18. Both agree with the `FALLS` table in `encounters.test.ts` (which asserts the same differences by building each encounter). The manual says "foes" (giants plus an Ogre Thrall; cultists plus wights).
- Manual (`docs/manual/README.md`, Threat 12 and 15 bullets): one clause each. No screenshot shows these counts; none retaken.
- Comment `src/game/encounters.test.ts` ~line 172: "had 353" -> "had 370 (66 x 5.6)". 66 is `BLIGHT_HORROR_STATS.maxHp` (combat.ts:406), `foeAtLevel` scales by (1 + 1.15 x 4) = 5.6, giving 369.6 rounded to 370. Assertion untouched.
- `docs/reference/game.md`: one paragraph after "Native levels and `foeAtLevel`" on the Horror gap (66 x 5.6 = 370 against 171, `SOURCE_HORROR_STATS` combat.ts:833, stage 11 Q3).
- Gate: `npm test` passed, runlog #466 (3087 tests; guard and policies untouched). No simulator run, no browser run (no scene change).
- Not recorded by the plan: the manual could not say "a lair near the band's bottom holds more" as a general rule for the Steading (it falls) and for the Cult (it rises again at 17), so the prose gives the counts by threat instead.

Review round 1 (sonnet reviewer, npm test #469 on 6428814): clean. Coordinator tidy-ups applied: the Blight Cult clause is its own sentence in the manual; the game.md Horror paragraph no longer names a plan ("accepted as intended, 2026-11-29"). Gate after the tidy-ups: npm test #471, 3087 passed.
