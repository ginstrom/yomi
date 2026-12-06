# Step 05: Fallback trials (only on the user's answer)

[Index](index.md) · [Design](../../designs/long-campaign/stage-18-the-first-vanguard.md) §5.3, §4.7, §4.8, §6.2 (c), (d), S18-R3, R5 · [Log](log.md)

**Status: blocked until the user answers stop (c) or (d) at the end of step 04; skipped if rule A is met outright.** The orchestrator relays which trials the user names; run only those.

**Difficulty: opus / opus.** Each trial is a rule or a change to what `long` measures, read against the user's bands, and every one ends at the user before anything is kept. The reviewer checks that nothing was kept without the user's yes, the patches and reverts, every band figure against `bands.md`, and the guard handling if a lever is kept.

**Expected time:** 0, or per trial: V3 about 1.5 h (two `long` 500); a rule lever 2.5 to 4 h (`long` 100, the early bands and its cells).

## Objective

Measure, as trials, the levers the user names after V1 leaves the Source of 500 short of 333 on either seed, revert them, and bring the figures to the user. Keep a lever only on the user's yes, relayed by the orchestrator, then re-run step 04's brief.

## Requirements and context

- **The user (Q1 c):** game-rule levers only if V1 leaves the Source of 500 below 320 on either seed, and **the fallback stops for the user before any band moves**.
- **The user (Q3):** the ready level stays 18; 19 only under stop rule (c). Under stop (d) (320 to 332) the user decides whether V3 is tried.
- **S18-R3 (V3):** the long campaign's ready level is 19.
- **S18-R5:** no game rule, save shape or event shape changes unless the user chose a rule lever.
- **The design's evidence (§4.6 to §4.8):** with V1, more and weaker vanguards reach the Source (lost Source battles 12 → 20 to 27 of 200; about 9 campaigns of 200 lost there): V3's room. The rule levers aim at the ring 7 and 9 first wipes but reach `rl10` (ring 7's and 9's kinds spawn into it at threats 7 and 9) and likely `company`.

### The menu (run only what the user names, in the user's order)

| Trial | Change | Brief | Kept only when |
| --- | --- | --- | --- |
| **V3** ready level 19 | first measured with the flag `--ready-level 19` (no code) | `long` 500 seeds 1 and 2 with `--ready-level 19` | the user says yes; then `SOURCE_READY_LEVEL` (`scripts/campaign/record.ts`) 18 → 19 and step 04's brief re-run |
| **WP7** Wolf Pack one fewer at 7 | `WOLF_PACK.counts` (`src/game/encounters.ts`, band 6 to 9, `[4, 4, 4, 4]`) → `[4, 3, 4, 4]` | the 50-campaign check; `long` 100 seed 1; `one`, `company`, `rl10` (500, seed 1); `wp7` | the user says yes after seeing every band |
| **OC9** Ogre Camp one fewer at 9 | `OGRE_CAMP.counts` (band 7 to 10, `[3, 3, 4, 4]`) → `[3, 3, 3, 4]` | as WP7, with `oc9` | as WP7 |
| **SR** seasoned recruits below hall 4 | `SEASONED_HALL` 4 → 2 (`src/game/guildHall.ts` line 139) | as WP7, plus `days` and heroes dead from `one` | as WP7 |

**Under stop (d) only V3 is on the menu; the rule levers (WP7, OC9, SR) only under stop (c)** (Q1 c: rules only if V1 leaves the Source of 500 below 320). A rule lever's block or count other than these is a new trial: bring it to the orchestrator first. Levers are measured one at a time on V1's kept state.

### Stop rules (from the index)

- **Every** trial ends with its figures to the user before anything is kept; a band read outside its range is reported, never tuned or accepted.
- **(e)** A `long` 500 run passes 60 minutes, or any run fails.
- A lever that would need `SAVE_VERSION` or `LOG_SCHEMA_VERSION` raised, or moves the policy snapshot (`src/engine/policies.test.ts`), is a stop.

### The bands (the user's; `bands.md`)

`one` 215 to 250 (234); `company` 220 to 260 (234); `rl10` 370 to 420 (382); days (`one`) 243 to 297 (262); heroes dead (`one`) at most 2.0 (1.0). Ring cells WP7 319, OC9 465 (report only, the expected kit; 300 to 475 read, not a band).

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot |
| --- | --- | --- | --- |
| 05 | a rule lever may move it; re-recorded **only if the user keeps the lever** (`GUARD_RECORDS`, `GUARD_EVENTS_SHA256`, old and new figures and the reason in the doc comment above `GUARD_RECORDS`) | may move; a kept lever sets a new reference in `log.md` | unedited (a failure is a stop) |

V3 cannot move the guard or the hash (they run at `--ready-level 7`).

## Dependencies and prerequisites

- Step 04 done with stop (c) or (d), and the user's answer relayed by the orchestrator naming the trials.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-worktrees/long-campaign-stage-18`, on `long-campaign-stage-18`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s18-05-engineer" --timeout <seconds> -- <command>`. `npm test` is the gate before every commit; `npm run build` too if a `src/` change is kept.
- You may spawn `yomi-measure` and no other agent. Never run two simulations at once.
- Commit as `Stage 18 step 05: <title>`, files staged by path, no attribution lines, without pushing. A trial not (yet) kept leaves no code: its patch under `logs/s18-05/`, its figures in `log.md`. Do not edit `docs/features/long-campaign-stage-18.md`.
- `bands.md` 7,991, `levers.md` 7,975 and `src/game/CLAUDE.md` 7,965 of 8,000 bytes: trim as much as you add.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (all four files); `.claude/skills/yomi-add-content/` only if a lever's shape is new; `.claude/skills/yomi-manual/SKILL.md` if a kept lever changes a rule the manual states (counts and recruit levels may be).

For each trial the user named:
1. Make the change (V3: none, the flag); run its brief through `yomi-measure`; save the patch as `logs/s18-05/<trial>.patch`; revert.
2. Record in `log.md` "Step 05": a table of every figure against V1's final (step 04) and against the bands, and any band outside its range in bold.
3. Commit the figures (`Stage 18 step 05: <trial> measured (figures)`) and hand them to the orchestrator. **Stop.**
4. **Only on the user's yes:** re-apply the patch (V3: `SOURCE_READY_LEVEL` 19, and every doc and test that states 18 for `long`); if the hash or guard moved, re-record the guard as G says and set the new reference in `log.md`; `npm test` (and `npm run build` for `src/`); commit `Stage 18 step 05: <trial> kept on the user's answer`; then re-run step 04's brief and record it as "Step 05: final after <trial>".

**Exclusions:** no lever the user did not name; no band change; V2 (the reserve) is withdrawn (Q5) and not on the menu.

## Measurement

Briefs by trial (label `s18-05-<trial>`), one run at a time:

- **V3:** `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 500 --seed <1|2> --ready-level 19 --log none > logs/s18-05-v3-s<1|2>.txt` (25 to 40 min each; past 60: stop e).
- **A rule lever:** the 50-campaign check (as G, recording the new hash), `long` 100 seed 1 (`--campaign --battles 100 --seed 1 --log none`), then `one`, `company`, `rl10` by their `bands.md` measure names (500, seed 1; up to 24, 24 and 48 min under load), then the lever's cell (`wp7`, `oc9`) by name.

## Verification

- `npm test` passes after every commit; the guard green (re-recorded only with a kept lever).
- Every figure traces to a `.txt` file.

## Completion criteria

- [ ] Each named trial measured, reverted, its figures committed and handed over.
- [ ] Any lever kept only on the user's yes, with the guard and docs updated and step 04's brief re-run.
- [ ] The index's row 05 shows each trial's outcome with the commits, or `skipped`.

## Execution record
