# Stage 12: The long-campaign retune

Part of [the long campaign](index.md). Reference: section 6 and section 7.2 of each design in [`reference/`](reference/).

## 1. Purpose and status

Every system is in: rings to 20, the full roster, gear to tier 5 with runes, the economy with routes, and the company. This stage tunes them together toward the measure the game has always used: **a careful company beats the Source about two times in three.** It then rewrites the documentation for the long campaign.

It adds no new mechanics, only the measurements and tools needed to tune them, and the numbers themselves.

**Status:** done (see [Implementation notes](#implementation-notes)); the headline, about two in three, is missed and explained, as the user directed.

## 2. Scope

**In:**
- **The yardstick from expected kit.** `foeYardstick` is re-measured from `expectedKit` (gear §5.8), so the foe blocks are judged against the gear a party has at that level. Blocks outside their bands are retuned or named as exceptions with a reason.
- **One simulator policy.** The company roles (stage 6), the gear policy (stage 10), the rune policy (stage 4) and the economy errands (stages 7 and 8) are checked together:
  - the guard defends routes;
  - the vanguard reinforces through meetings;
  - home visits buy, forge and rune in a stated order.

  Any conflicts found are resolved in favour of the simpler rule, and the order is recorded in CLAUDE.md.
- **The headline.**
  - `make simulate ARGS="--campaign --battles 500 --seed 1 --log none"` with `SOURCE_READY_LEVEL` 18. The target is about 2 in 3 beating the Source.
  - Secondary targets:
    - most campaigns reach level 18 or more before the Source;
    - no ring is won 100% by a party of its own level with expected kit;
    - the vanguard's walking days drop compared with `--parties 1`;
    - the waiting check holds;
    - gear tracks the expected kit within a tier.
- **Levers, in order:**
  1. foe counts per band;
  2. a ring's foe blocks;
  3. ring widths and nest counts (pacing);
  4. economy sources (yields, route income);
  5. the blight (`BLIGHT_THREAT_CAP`, road and fort strength);
  6. the Source's guardians.

  Each change is recorded with its effect, as CLAUDE.md's rules of scaling do today.
- **The early-game figure** (`--ready-level 7`) is re-measured and kept as the regression guard for later work.
- **Documentation.**
  - CLAUDE.md's rules of scaling are rewritten for rings, bands, native levels, the yardstick and expected kit, with the new headline and history.
  - Its architecture section covers `catalog.ts`, `runes.ts`, `runecraft.ts`, `loot.ts`, `trade.ts`, `company.ts`, `abilities.ts` and `bandits.ts`.
  - Its simulator flags and record are updated.
  - The manual: the rings and foes, gear and runes, the economy, the company.
  - [`../blight.md`](../blight.md) §5.4 and [`../guild-hall-and-watchtowers.md`](../guild-hall-and-watchtowers.md) §8 are marked as answered.
  - [`index.md`](index.md) gets a closing status.
- **The manual's screenshots** are retaken (`npm run manual:screenshots`).

**Out:** new mechanics. Anything the tuning shows is missing goes into a new design, not into this stage.

## 3. Requirements

| ID | Requirement |
| --- | --- |
| S12-R1 | The yardstick is measured from expected kit, and every kind is within it or a named exception. |
| S12-R2 | The simulator's policies are checked together, with their order recorded. |
| S12-R3 | The headline and secondary targets above are met, or their gaps are explained in CLAUDE.md. |
| S12-R4 | The early-game guard is re-measured and recorded. |
| S12-R5 | The documentation listed above is updated. |

## 4. Verification

**Simulator:** the headline run and the secondary measures, from seed 1. A second seed (seed 2) confirms the headline is within a few points.

**Play script:** a full campaign played by hand, at least to the threat-12 ring, with notes in the stage's implementation notes on:
- pacing: days and battles per ring;
- the company's feel: time spent in guard battles, and whether auto-resolve is needed (company §8.3);
- the economy: what was always short and what piled up;
- the blight: did roads and forts make it too easy?
- gear: did each tier feel earned, and did runes create real choices?

The notes are the input to whatever comes next.

**Done when:** the headline is met or explained, the documentation is current, and the play notes are written.

## Implementation notes

Built as ten steps (`docs/implementation-plans/long-campaign-stage-12/`; every figure below is in its `log.md`, seed 1 unless marked, one simulation at a time; the decisions and the user's answers are in `docs/features/long-campaign-stage-12.md`). The rules of scaling, with the headline and its history, are in `docs/reference/game.md` "Scaling"; the tuner's short form in `.claude/skills/yomi-balance/levers.md`; the simulator in `docs/reference/simulator.md`.

**Commits by step.** 01 the baseline `e0fa3d8`, `00e4c57`; 02 the yardstick and the Source-level record `9b29cc0`, `11b4ea4`, `61d0c80`; 03 the in-play fights `f130a70`, `d0d05e1`, `0dd72e2`, `a4713d7`; 04 one policy `b28f7c8`, `c0dfa49`, `a6162e0`; 05 gear `0413946`, `3dca9a9`; 06 the early figures and the guard `d2ecfbf`, `fb3af9a`, `890ab71`, `d18fe9c`; 07 the long retune `20fa487`, `e4f8b50`, `0b4e252`, `38956af`; 08 the headline `27e4790`, `7c11643`, `dbd2636`; 09 the play script `7abac9b`, `b7e1e11`; 10 this documentation.

**The headline** (`long`, 500, ready level 18, `--log none`): **missed, explained.** 6 of 500 campaigns beat the Source from seed 1 (1.2%) and 5 from seed 2 (1.0%), against about 333; 789 and 791 days, 26.2 and 26.3 battles. The 100-campaign trials ended at 2 of 100, 710 days. Why: ring 9 decides every campaign. The first vanguard meets it at levels 9 to 12 in tier-1 gear (the expected kit asks tier 3) and wins about 0.65 to 0.75 a battle; each wiped vanguard is replaced by recruits at the hall's level (4 or 5), who win about one battle in twenty at threat 9 once ring 7 is cleared. Step 07's three trials on ring 7's and 9's fixed nests moved ring 7 (0.81 to 0.90) and the campaigns reaching level 10 (25 to 36) but not the Source (0 to 1 of 100); the user then allowed a simulator-policy change (`91e4be3`), and trial 4, `nextTarget` taking the lowest threat left when no nest is at the party's level and the Source is far, gave 2 of 100 (threat 9 0.357 to 0.406, threat 12 battles 45 to 88). Trial 5 (a party waits for a lower nest) added 138 days and no wins, trial 6 (trial 4 with eight ring 7 nests) 1 of 100. **The user allowed the simulator-policy change and directed that the unreachable 2 in 3 be explained (step 07); keeping trial 4 was the engineer's choice. Closing the gap needs hero-side changes, a future design** (gear that keeps up by level 10, recruits that join nearer the vanguard's level or train before the outer rings, a damage perk line, higher-tier spells: campaign §6.4).

**Secondary targets** (C6). The company reaches the Source ready (lowest level 18 or more): 8 of 500, not more than 250 (missed, same cause). No ring won 100%: no sweep cell at 500 (met). The waiting check holds: 1.8 a day campaigning against 0.9 waiting (met). Walking: the vanguard's walking home falls with the company, 153.6 days a campaign (`long`, 100) against 167.4 with one party (met on **the user's reading, walking read as walking home**, 2026-11-29; total walking is higher, 651.4 against 582.8, likely the replacement vanguards walking out, untested). Gear within a tier of the expected kit (C5): met at 5 (tier 1.0 against 2), missed at 10 (1.1, 1.0, 1.0 against 3) and 15, explained below.

**The early guard.** `one` 220 (from 287), `company` 220 (from 288, on its floor), `rl10` 360 (from 371), days 295 (from 331), 1.2 dead, SG7 0, SG10 0. **The user accepted `rl10` 360 and SG10 0** (step 06, `daf8e1c`): the five threat 7 and 9 fixes of step 03 (the Ogre Camp's wolf at 9, the Spider Nest's fifth foe, the Salamander Pool's extra salamanders) took `rl10` from 371 to 339 and no early lever lifts it past 360. **The early fights were folded into step 06** (the user's decision, `3e59b8c`): they could not leave 500 without moving `rl10`, so they were made there with the early figures. The levers: the Blight Horror at 66 hit points (63 left `one` and `company` out of band: about 7 wins of 500 a hit point, nothing in `rl10`), `SPAWN_DIVISOR` 840 to 250 (more nests at home: more experience and the days 331 to 295). The refactor guard and the policy snapshot were re-recorded in step 06 and the 50-campaign reference is `ce0eb94e…4133b6` (from `1e85d023…ed216`).

**The in-play cells** (C1, the expected kit, 500 each, read against 300 to 475): every non-`k` cell is inside: `yd15` 462 (from 491), `ew18` 475 (482), `cu18` 357 (500), `oc9` 442 (500), `hg12` 422 (495, **Hill Giants at 12 tuned in the up to three trials the user allowed**, a fourth foe at 12 and 13, the Young Giant), `lc18` 439, `sgk20` 445. The `k` cells, held only to "not 500": `fh18k` 477 (500), `sn7k` 490, `sn9k` 485, `sp7k` 463, `sp9k` 397, `bc7k` 225, `bco9k` 499, `bco12k` 254, `fh15k` 477. The levers (with their effects) are in `levers.md`, `simulator.md` and the plan's `log.md`.

**The yardstick exceptions.** Every kind is held to `foeYardstick(native, 'expected')`; the early kinds keep their blocks ("tuned to the user's early bands"), the two new exceptions against the kitted table are the armoured troll's and the giant spider's armour class; the Elder Wyrm's (chance to hit, hit points) and the Source's Horror's (chance to hit) are stage 11's.

**The gear lag, explained.** Stone (the Old Quarry alone), copper and silver (single sites) hold the trading post and workshop at levels 1 to 3 when the vanguard reaches 10, while gold piles up; the post sells tier 2 only from level 4; the vanguard goes home only on the hall or forge errand. **The user chose the gear levers in step 06** (the Old Quarry's stone 2 to 6, and buying the highest tier first), which left the kit at level 10 at tier 1.0 for every role in the long run. The six never-sold forge materials yield 4 (step 05; gated by a level 4 workshop). The simulator's policy is one order for the home visit, stated in `visitFacilities`, `scripts/CLAUDE.md` and `simulator.md` (step 04): the forge errand and the forge before the other buildings from a level 4 workshop only, and a vanguard-side meeting (step 06).

**Simulator.** A new record line, `At the Source at 20: M of N campaigns fought it, K with the lowest level at 18 or more` (`sourceLowestLevel`, step 02), and `nextTarget`'s lowest-threat rule with the Source far (step 07, never with `--near-source`). No flag was added. `LOG_SCHEMA_VERSION` stays 27; `SAVE_VERSION` was not raised for stage 12's kept changes.

**The play script** (step 09, the dev build in headless Chromium, `?seed=42`, a throwaway script outside the repository; every note marked observed or inferred in the plan's `log.md`): one campaign from a new game to the threat-12 ring, 20 battles, 19 won. The vanguard reached ring 12 on day 684 and lost the Thornwall Lair on day 753, which ended the campaign (a careful player would have turned back: the forecast said under 5%). Notes, the input to what comes next:
- *Pacing:* days are mostly walking and exploring (nests are found in the fog; about 100 days a ring when sweeping, 160 days across rings 5 to 9 marching straight); the home rings feel slow and the outer ones fast; ring 12 jumped from a 75% forecast to under 5%. After the mage died the party camped 54 days to heal 63 HP at 1 HP a day.
- *The company's feel:* no guard was ever formed (the hall reached 3 on day 298; hall 4 was affordable from about day 600 but the vanguard was about 85 days from home). Auto-resolve is instant and settles company §8.3's question as the game stands. The forecast is the careful player's main tool, but both hero deaths came at a >95% forecast. Recruiting offered one pre-roll, and the dead hero again by name; the "+" badge never cleared while the build plan saved points.
- *The economy:* stone, with copper, silver and salt, was always short (the Old Quarry, Silver Lode, Copper Pit and Salt Flats stood at blight 3 whenever seen), so the post and workshop stayed at 1; 426 gold and unused iron, timber, peat, crystal and runes piled up. Selling 27 spare starting weapons brought 172 gold, more than every yield until then.
- *The blight:* no roads, towers or forts were built (they were out of reach, apart from towers, which the driver never built), so whether roads and forts make it too easy is not answered. The far rings were blight 3 around every nest.
- *Gear:* no tier felt earned (every bought item was plain tier 1; every main-hand upgrade was an enchanted lair drop); runes created no choice (0 worn: the drops were Mind runes for a party that lost its mage); magic items carried the gear curve (inferred).

**Candidates for a new design** (nothing was built): a way to stone, copper and silver in the home rings (a second source, buying materials at the post, or upgrades that ask iron or timber); gold sinks before the Market, or a cheaper tier 2; rune drops matched to the party, or a rune exchange; recruits (more than one pre-roll, no dead hero offered again, a quick random recruit) and recruits that join nearer the vanguard's level or train; the "+" badge only when something is affordable, or "saving for X"; saying why a click away from a lair does nothing; healing without a healer (a field-dressing ration, rest scaled to maximum hit points); exploration aids (rumours of nests, a watchtower for sight); the forecast's death warning in the button label; and the hero-side changes above that close the long run's gap. **Follow-ups outside the stage** (carried from stage 11): the `stopVoice` fade race in `src/scenes/soundPlayer.ts`; battle e2e A9; e2e runs not protected against a sleeping machine.
