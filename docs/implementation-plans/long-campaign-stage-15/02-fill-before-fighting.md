# Step 02: Fill before fighting

[Index](index.md) · [Design](../../designs/long-campaign/stage-15-full-strength-and-seasoned-recruits.md) §4.4, §5.2, §6 (the order of measuring, item 3; the offsets) · [Log](log.md)

**Difficulty: opus / opus.** The code is one line, but the step decides a keep rule over four figures, two of them early bands that C2 may move through the company's guards. The engineer reads the figures against K2 and the stop rules, and judges whether a fall in the first vanguard's rate is noise (decision 5). The reviewer checks the tests' setups (a green guard, a reinforcing guard, none), the keep decision's arithmetic, and that a revert leaves no code.

## Objective

A short-handed vanguard walks home to fill its empty places unless a guard at home can really reinforce it (S15-R2). Measure it on step 01's baseline and keep it by K2, or revert it.

## Requirements and context

- **S15-R2:** in `decide`, a guard keeps the vanguard from its refill errand only when that guard `canReinforce` the vanguard. Otherwise `hallErrand` treats the vanguard as unguarded: it walks home to fill an empty place when the stock affords a recruit.
- **S15-A2:** with a vanguard of four (limit 5), 10 gold in stock and a guard of level 4 recruits beside a level 11 vanguard, `hallErrand` (through `decide`) sends the vanguard home. With a guard holding a level 9 hero and two heroes, it does not, and the guard's promotion is ordered as today. With no guard the behaviour is unchanged.
- **Why (design §4.4):** the first vanguard's battles at threat 7 or more won 0.57 short-handed with a guard at home, against 0.98 full. `canReinforce` asks for a guard hero within 3 levels of the vanguard's lowest. Guards are recruits at 4 or 5 and the vanguard is at 9 or more, so promotion never comes (3 promotions in 100 campaigns), and the vanguard fights on short until it is wiped.
- **The prototype** (`logs/s15-design/sim.ts`, `P1=1`, line 1868; output `p1.txt`): the Source 1 → 5 of 100, 13 reach it ready (from 3), the first vanguard 0.95, 0.90, 0.99 at 7, 9, 12. Days 708 → 1043, walking home 159 → 232, wall time 81 → 128 s. A guide, not acceptance.
- **Early reach (design §5.2):** with `--parties 1` there is never a guard, so `one`, the refactor guard and the 50-campaign check cannot move. `company` and `rl10` (`--parties` 3) form a guard only once the hall reaches 4; the brief measures both.

### Contract produced: C2 (copied unchanged from the index)

In `decide`'s `'start'` phase (`scripts/simulate.ts`, about line 1861):

```ts
const guarded = game.parties.some((p) => p !== party && roleOf(run, p) === 'guard' && canReinforce(world, p, party))
```

It was the same test without `canReinforce`. `hallErrand`, `canReinforce` and the promotion code are unchanged. `hallErrand`'s doc comment says that only a guard that can reinforce keeps the vanguard from its refill.

### Contract consumed: C1 (step 01)

The `First vanguard:` line (rate at threat 9), the `First vanguard short-handed at threat 7+:` line and `Kit at 10, main-hand mean:` (formats in the index's C1). Step 01's `long` row in `log.md`'s "Trials" is this step's comparison.

### Keep rule K2 (copied from the index)

| Change | Measured on | Kept when |
| --- | --- | --- |
| C2 (K2) | step 01's baseline | the Source rises by **at least 2**; the first vanguard at 9 holds; `company` in 220 to 260; `rl10` at least 357 |

"Holds" means a fall of at most 0.03 (decision 5). A larger fall with every other clause met is a stop for the orchestrator. A band pushed (`company` out, or `rl10` below 357) is a stop with the change uncommitted and its patch saved; step 05 may apply design §6's offset (gate C2 on the next target at threat 7 or more) if the orchestrator directs (decision 6). A failing Source clause alone means revert, record, go on.

### The guard regime (G; this step's row)

| Step | Refactor guard | 50-campaign hash |
| --- | --- | --- |
| **02** | unedited, green | **identical** to `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533`. If it moves, play moved where the design says it cannot: stop, find the cause |

## Dependencies and prerequisites

- Step 01 done: C1's lines print, and its baseline row is in `log.md`.
- Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`. Work only in `/Users/ryan/personal/yomi-stage-15`. Run no simulation elsewhere, and never two at once.

## Scope and implementation guidance

**Skills to load:** `.claude/skills/yomi-balance/` (`guards.md`, `running.md`, `bands.md`, `levers.md`).

**Inspected paths (at `9de83be`):**
- `scripts/simulate.ts`: `hallErrand` (line 707) and its doc comment (from line 696); `decide`'s `'start'` phase (line 1839; `guarded` at 1861, `errand()` at 1863); `canReinforce` (line 2043); `SWAP_LEVELS` (2035); the promotion and swap order (about line 2446).
- `scripts/simulate.test.ts`: the existing `hallErrand` and `decide` tests, and the guard tests, for setups to copy.

**Changes:**
1. C2's one line, and `hallErrand`'s doc comment.
2. S15-A2's tests (domain, `scripts/simulate.test.ts`), through `decide`: a green guard (level 4 recruits beside a level 11 vanguard of four, limit 5, 10 gold) sends the vanguard home; a guard with a level 9 hero and two heroes does not, and the promotion is ordered as before; no guard is unchanged.
3. Run the 50-campaign check, then the trial brief, with the change uncommitted.
4. **Kept:** update `scripts/CLAUDE.md`'s policy line (the refill: one clause) and `docs/reference/simulator.md` "Campaigns" (the refill rule). Commit with the figures.
5. **Not kept:** save the diff as `logs/s15-02/c2.patch`, `git checkout` the files, and record the figures and the reason.

**Exclusions:** no change to `canReinforce`, `SWAP_LEVELS`, the promotion code or any constant. No version change.

## Measurement

One `yomi-measure` brief, label `s15-02`, in this worktree only, one run at a time, after the 50-campaign check:

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 50 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/guard-50.jsonl > logs/guard-50.txt
shasum -a 256 logs/guard-50.jsonl
```

- **The trial brief:** `long` (100, seed 1); `company` (500, seed 1); `rl10` (500, seed 1). About 15 min, up to 30. `one` is cited from step 01 when the hash is identical.
- **Report** in `log.md` "Step 02" (one table) and a "Trials" row:
  - R's readings from `long` (the index's table), with C1's three lines verbatim;
  - `company` and `rl10`, with their days, heroes dead, out of days and `rl10`'s `Kit at 10`;
  - the hash; the wall times;
  - **K2's working**, clause by clause, then kept or reverted;
  - Q4: `long`'s out of days, and whether it passes 5 of 100 (a flag for the orchestrator, not a stop).

**Stop and bring the figures to the orchestrator** (index stop rules), leaving the tree clean, when: a run fails or exceeds twice its time; an early run shows `out of days`; `company` is out of band or `rl10` below 357 (patch saved, decision 6); the first vanguard at 9 falls by more than 0.03 with the rest of K2 met; the hash moves; a version would need raising; or the policy snapshot fails.

The step ends by handing its table to the orchestrator.

## Verification

- `npx vitest run scripts/simulate.test.ts` passes.
- `npm test` passes through `runlog` before the commit.
- After a revert, `git diff` is empty.

## Completion criteria

- [ ] C2 is measured and kept or reverted by K2, with the working in `log.md`.
- [ ] With C2 kept: S15-A2's tests pass, and `scripts/CLAUDE.md` and `simulator.md` state the refill.
- [ ] The 50-campaign hash is identical, recorded in "Guard references".
- [ ] Commit `Stage 15 step 02: fill before fighting (kept, figures)`, or `Stage 15 step 02: fill before fighting reverted (figures)` for `log.md` only. The index's row 02 shows `done` with the commit.
- [ ] The table is handed to the orchestrator.

## Execution record

- **Built test-first** (uncommitted): S15-A2's three tests through `decide` in `scripts/simulate.test.ts` ("fill before fighting (stage 15, C2)": a level 4 guard beside a level 11 vanguard of four sends it home; a guard with a level 9 hero and two heroes does not, and `decideGuard` still orders the meeting; no guard unchanged). The first failed for the expected reason before the change; all 275 tests in the file passed after it. C2's line and `hallErrand`'s doc comment as the contract gives.
- **50-campaign check** with C2 applied: `5fc4a8f3e7cfb05482eb5edc65b141134039e2e1a74ff511ce26f5aae6db7533`, identical (20 of 50, 257 days).
- **Trial brief** (`yomi-measure`, label `s15-02`): `long` 5 (2 out of days), first vanguard at 9 0.90; `company` 227; `rl10` **355**. Full table and K2's working in `log.md` "Step 02".
- **Stopped on decision 6**: `rl10` below 357. Patch saved at `logs/s15-02/c2.patch`; `scripts/simulate.ts` and `scripts/simulate.test.ts` reverted (`git diff` on them empty). The step stays `in progress` pending the orchestrator (step 05's offset, or the user's call on 355). The docs changes (`scripts/CLAUDE.md`, `simulator.md`) were not made, since nothing is kept.
- **Landed through step 05** (the orchestrator's direction): C2 with design §6's offset 1 (gated on the next nest at threat 7 or more) met K2 (`long` 6, first vanguard at 9 0.90, `company` 227, `rl10` 357) and was committed in step 05's commit with these tests and the docs this step would have written (`scripts/CLAUDE.md`, `simulator.md`). See `05-hold-the-bands.md` and `log.md` "Step 05".
