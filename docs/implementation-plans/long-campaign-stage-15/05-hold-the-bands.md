# Step 05: Hold the bands (only if pushed)

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §6 ("Levers that would hold them if a band is pushed") · [Log](log.md) · Shape: [stage 14 step 07](../long-campaign-stage-14/07-hold-the-bands.md)

**Difficulty: opus / opus.** This step runs only when the orchestrator directs it, after step 02, 03 or 04 stopped on a band. It applies the design's offsets one at a time and judges each against the bands and the change's own keep rule. The reviewer checks that each offset was a single recorded change, measured on its own, and that nothing outside the design's list was tuned.

## Objective

When C2 or C3 pushed `company` out of 220 to 260 or `rl10` below 357, apply design §6's offsets for that change, in order, one at a time, until the band holds or the list runs out. When the list runs out, revert the change and bring it to the orchestrator for the user. If no step stops on a band, mark this step `skipped`.

## Requirements and context

- **Design §6, the offsets** (each one change, recorded):

  | Pushed | Offset, in order |
  | --- | --- |
  | `company` or `rl10` by C2 | Gate C2 on the vanguard's next target being at threat 7 or more (the outer rings), then revert C2 and ask the user. |
  | `company` or `rl10` by C3 | Raise `SEASONED_GAP` to 3, then gate C3 on hall 5 (`SEASONED_HALL` 5), then revert and ask. |
  | `company` or `rl10` by C4 | Revert C4. |
  | `one`, `company` or `rl10` by C5 | Revert C5 (step 06 does this itself). |

- **Only the user changes a band or accepts an out-of-band figure.** This step never accepts one.
- **Index decision 6:** the stopping step left its change uncommitted, saved as `logs/s15-NN/<change>.patch`, and the tree clean. This step starts from that patch.
- An offset that holds the band is then measured against the change's whole keep rule (K2 or K3 below), not only the band.

### Contracts consumed (copied from the index)

**C2 (step 02):**

```ts
const guarded = game.parties.some((p) => p !== party && roleOf(run, p) === 'guard' && canReinforce(world, p, party))
```

The offset gates it: the stricter test applies only when the vanguard's next target (`nextTarget(world, party, args.readyLevel, takenTargets(run, party))`) is at threat 7 or more; otherwise `guarded` is as before.

**C3 (step 03):** `SEASONED_HALL = 4`, `SEASONED_GAP = 2` and `recruitLevel(game, hall = game.world.guildHall)`, which is `Math.max(1, hall)` below `SEASONED_HALL` and `Math.max(hall, highest - SEASONED_GAP)` from it. The hall's effect line reads both constants, so an offset keeps the text true. Check the manual sentence (step 03 wrote it) and the tests, which must follow the new constant.

**Keep rules** (from the index; "holds" for the first vanguard at 9 is a fall of at most 0.03):

| Change | Measured on | Kept when |
| --- | --- | --- |
| C2 (K2) | step 01's baseline | the Source rises by **at least 2**; the first vanguard at 9 holds; `company` in 220 to 260; `rl10` at least 357 |
| C3 (K3) | the kept state after step 02 | the Source rises by **at least 3**; the first vanguard at 9 holds; the kit falls by **at most 0.05**; `company` in band, the days (`one`'s, 243 to 297) in band, `rl10` at least 357 |

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **05** | unedited, green | **identical** to `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533` |

## Dependencies and prerequisites

- The step that stopped (02, 03 or 04), its table in `log.md`, and its patch under `logs/s15-NN/`. The orchestrator's direction names the change and the band.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`levers.md`, `bands.md`, `guards.md`, `running.md`).

For each offset in the change's row, in order:
1. Apply the patch and the offset, uncommitted. Update the tests the offset moves.
2. Run the 50-campaign check (it must be identical), then a `yomi-measure` brief, label `s15-05-<n>`: `long` (100, seed 1), `company` and `rl10` (500, seed 1). About 15 min, up to 30.
3. Record the offset, the figures and the keep rule's working in `log.md` "Step 05".
4. If the band holds and the keep rule is met: commit the change with the offset (`Stage 15 step 05: <change> with <offset> (figures)`), with the docs the original step would have written (for C3: the manual, `game.md` and the tests; see step 03's task file). Stop.
5. Otherwise go to the next offset. When the list runs out, revert to the clean tree, record, and bring it to the orchestrator for the user.

**Exclusions:** no lever outside the design's list. No band, constant or cost change beyond the offsets. No version change.

## Verification

- `npm test` passes through `runlog` before any commit; `npm run build` when `src/` changed.
- After a revert, `git diff` is empty.

## Completion criteria

- [ ] `skipped`, with the reason (no band pushed), or each offset tried recorded in `log.md` with its figures.
- [ ] The change is kept with an offset (committed), or reverted and handed to the orchestrator.
- [ ] The 50-campaign hash is identical, recorded in "Guard references".
- [ ] The index's row 05 shows `done` or `skipped`, with the commit.

## Execution record

- **Directed for C2** (step 02 stopped on `rl10` 355). Offset 1 only: `logs/s15-02/c2.patch` applied, then `guarded` gated on the next nest's threat (`FILL_BEFORE_THREAT` 7, exported from `scripts/simulate.ts`; `hallErrand`'s doc comment says so). Patch saved at `logs/s15-05/c2-gated.patch`.
- **Test-first:** a fourth test in "fill before fighting (stage 15, C2)" (a guard that cannot reinforce, next nest below 7: the vanguard stays out) failed against ungated C2 for the expected reason and passes gated. The first test now strips nests below 7 and asserts the next nest is at 7 or more (in the default world it was a threat 1 nest).
- **50-campaign check:** `5fc4a8f3…db7533`, identical (20 of 50, 257 days). Refactor guard unedited and green.
- **Trial brief** (`yomi-measure`, `s15-05-1`): `long` 6 of 100 (2 out of days), first vanguard at 9 0.90 (344); `company` 227; `rl10` 357. K2 met on every clause; table in `log.md` "Step 05". `long`'s wall time is unreliable (up to 2,416 s: the agent's wait loop matched its own `pgrep`); `company` 165 s, `rl10` 376 s.
- **Docs:** `scripts/CLAUDE.md` (the refill clause) and `docs/reference/simulator.md` (the guard paragraph), as step 02 would have written. No band, version or other lever changed.
- **For later steps:** `rl10` sits at the floor (357). C3 and C4 have no margin there.
- `npm test`: runlog #735 (code), #736 at the commit (3202 passed).

- **Review round 1** (opus): B1 fixed. The "can reinforce" test ran beside a threat 1 nest, so the gate let it pass without the `canReinforce` check; it now keeps only nests at `FILL_BEFORE_THREAT` or more and asserts the next nest is at 7 or more. With the check stubbed to `false` it fails; restored, all four pass. No code or figure change.
