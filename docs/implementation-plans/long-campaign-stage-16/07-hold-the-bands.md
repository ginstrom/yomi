# Step 07: Hold the bands (only if directed)

[Index](index.md) · [Design](../../designs/long-campaign/stage-16-battle-strength.md) §6 ("Offsets if a band is pushed") · [Log](log.md) · Shape: [stage 15 step 05](../long-campaign-stage-15/05-hold-the-bands.md)

**Difficulty: opus / opus.** This step runs only on the orchestrator's direction, after a step stopped on a pushed band. It applies design §6's offsets one at a time and measures each. Choosing which clause decides, and when to stop and ask, takes judgement. The reviewer checks that only the directed offset was applied, its figures, and that every band left out went back to the orchestrator.

**Expected time:** 0 (skipped), or 1 to 3 h. Each offset's brief takes 25 to 35 min.

## Objective

When the orchestrator directs it, hold a band that step 02, 04, 05 or 06 pushed, with design §6's offset for that case, one change at a time. Then hand the figures back. If no step is pushed by the time step 08 starts, mark this step `skipped`.

## Requirements and context

- **S16-R7:** the early bands hold (§6) or the user decides otherwise. `rl10` is at least 357. The refactor guard and the 50-campaign reference move only in the step the plan names, with the reason.
- **Design §6's offsets** (each one change, recorded):

| Pushed | Offset, in order |
| --- | --- |
| `one` or `company` by B1 | `DAMAGE_LINE_FROM` 8 (the line from level 10), then revert and ask. |
| `rl10` below 357 by B2 | Revert the last count kept, then ask. |
| `rl10` above 420 by B1 | `DAMAGE_LINE_STEP` 3 (from level 10 every third level), then ask. |
| A ring cell above 475 by B2 | Report. Step 04's WR9 went to the user (Q2; kept at 497); under steps 05 and 06 such a cell is reported, not a stop, when every other K2 clause is met (the user, 2026-12-04), and is no case for this step. |

- **The orchestrator's direction names the case and the offset.** Apply only that. If the offset does not bring the band back, revert it and stop; the user decides. A ring cell above 475 is never offset here; under steps 05 and 06 it is reported, not sent to the user (the user, 2026-12-04).
- **Where the stopped step left things:** its change uncommitted, the patch under `logs/s16-NN/`, the tree clean, its figures in `log.md`.

### Contracts that an offset may change

**B1** (step 02), copied unchanged from the index:

In `src/character/character.ts`:

```ts
/** The level from which a character's blows grow, and the levels each further point takes (campaign §6.4's damage line). */
export const DAMAGE_LINE_FROM = 7
export const DAMAGE_LINE_STEP = 2
/** Weapon damage a character's level adds: 0 to level 8, 1 at 9 and 10, 2 at 11 and 12, … 5 at 17 and 18, 6 at 19 and 20. */
export function levelDamage(level: number): number {
  return Math.max(0, Math.floor((level - DAMAGE_LINE_FROM) / DAMAGE_LINE_STEP))
}
```

- `deriveCombatStats` adds `levelDamage(character.level)` to `damageBonus`, for every main hand (melee, bow, crossbow, wand) and bare hands. A technique that strikes with the weapon's damage carries it, as it carries strength's might.
- Unchanged: spells, techniques' own dice, on-hit damage, `imbueDamage`, and monsters' blocks.
- Bandits gain it through `banditStats`, which derives their stats with `deriveCombatStats`.
- The manual's §7 "Experience and levels" gains one sentence: "From level 9 every hero's weapon blows do 1 more damage, and 1 more every second level after (+6 at levels 19 and 20); bandits grow the same way."

An offset that changes `DAMAGE_LINE_FROM` or `DAMAGE_LINE_STEP` must, once kept:
- update the index's B1 contract and every task file that copies it (02, 03, 07);
- update `levelDamage`'s doc comment and the manual's §7 sentence to the kept numbers;
- update step 03's `damageHoverLines` words, if step 03 has run (they read the constants);
- re-record `KITTED_FIGHTER_GROWTH`, `EXCEPTIONS`, the estimate fixture and the guard, as step 02 did.

**B2** (steps 04 to 06): reverting a kept count restores its `[3, 3, 5]`, `[4, 4, 4, 5]` or `[2, 2, 2, 4, 4]`, and its test and doc lines.

### Keep rules (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| B1 (K1) | step 01's baseline | the Source rises by **at least 5** (from 10); the first vanguard at 7 and at 9 holds; the cost line at 7 and 9 does not rise; `one` (215 to 250), `company` (220 to 260), the days (243 to 297) and the heroes dead (at most 2.0) in band; `rl10` at least 357 and at most 420. Any failure is a stop (decision 3) |
| B2, each count (K2) | the kept state before it | the first vanguard at its threat rises by **at least 0.01**; the Source does not fall; the cost line at its threat does not rise; `company` in band; the days hold (`one`'s, cited when the hash is identical); `rl10` at least 357; its cell at most 475 (step 04: above it a stop for the user; steps 05 and 06: above it reported, not a stop, when every other clause is met) |

An offset is kept only when the step's keep rule is then met in full and the orchestrator agrees.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash | Policy snapshot; estimate fixture |
| --- | --- | --- | --- |
| **07** | as the offset applied; the step names it | as the guard | as the guard |

A kept B1 offset re-records the guard and sets a new reference, as step 02 would have. Reverting a kept count returns the hash to the reference before that count. Record every hash in "Guard references".

## Dependencies and prerequisites

- The orchestrator's direction, naming the stopped step, the band and the offset.

## Shared constraints (from the index)

- Work only in `/Users/ryan/personal/yomi-stage-16`, on `long-campaign-stage-16`. Prefix every npm, npx or node command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- Run verbose commands through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "s16-07-engineer" --timeout <seconds> -- <command>`, with the timeout about twice the expected time.
  - `npm test` is the gate before every commit. Under outside load a full run may time out a few tests: rerun the failing files alone and cite both runs.
  - Run `npm run build` before committing a `src/` change.
- You may spawn `yomi-measure` and `yomi-asset-check` and no other agent. Never run two simulations at once, here or beside another step.
- `SAVE_VERSION` stays 37 and `LOG_SCHEMA_VERSION` 27. No random draw is added, dropped or reordered.
- Commit as `Stage 16 step 07: <title>`, files staged by path, no attribution lines, without pushing. Do not edit `docs/features/long-campaign-stage-16.md`.
- Only the user changes a band or accepts an out-of-band figure.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`); `.claude/skills/yomi-manual/SKILL.md` if a B1 offset is kept.

1. Apply the stopped step's patch (`logs/s16-NN/*.patch`), then the one offset.
2. Run the stopped step's brief again with the offset:
   - **B1:** the 50-campaign check, `long`, `one`, `company`, `rl10`, `sg10`, `bco9k`, `fh15k` (about 35 min);
   - **B2:** the 50-campaign check, `long`, `company`, `rl10`, `one` if the hash moved, and its cell (about 25 to 30 min).
   For a B2 revert, the brief is the 50-campaign check and `rl10` only (about 12 min).
3. Write the keep rule's working with the offset.
4. **Met, and the orchestrator agrees:** do the stopped step's phase 2 (its keeping commit: tests, docs, guard, reference, manual), with the offset, and commit `Stage 16 step 07: <offset> kept (figures)`.
5. **Not met:** save the offset's patch under `logs/s16-07/`, check the files out, commit the figures (`log.md`, this file, the index), and stop for the user.

**Exclusions:** only the directed offset; no band change; no other constant.

## Measurement

`yomi-measure`, label `s16-07`, in this worktree only, one run at a time, as in step 2 above. Record in `log.md` "Step 07" (one table) and a "Trials" row: every figure against its band and the stopped step's, the hash, and the keep rule's working.

**Stop and bring the figures to the orchestrator:**
- at the end, always;
- when a run fails or exceeds twice its time;
- when the offset does not hold the band;
- when another band moves out;
- when a ring cell passes 475 under an offset here (the user's); a B2 cell above 475 from steps 05 and 06 is reported only (the user, 2026-12-04);
- when a version would need raising.

## Verification

- `npm test` (and `npm run build` with a `src/` change) pass through `runlog` before any commit.
- The kept state is stated plainly in `log.md`'s "Trials", so the next step knows what it measures on.

## Completion criteria

- [ ] The directed offset measured, with its working in `log.md`; kept and committed with the stopped step's phase 2, or reverted with the tree clean.
- [ ] The index's B1 contract and its copies updated if a B1 constant changed.
- [ ] The index's row 07 shows `done` with the commits, or `skipped`.

## Execution record
