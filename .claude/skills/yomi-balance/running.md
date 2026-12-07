# Running the simulator

Every flag in full: `docs/reference/simulator.md`, "Flags and single battles". The host's default `node` is 22: prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.

## Flags

The ones most runs need:

- `--battles` (default 1000), `--seed`, `--out` (default `logs/battles.jsonl`, gitignored), `--log jsonl|none` (`none` writes no `.jsonl`, `--out` ignored; every printed figure is the same), `--player-policy` / `--enemy-policy` (`aggressive` or `random`), `--player-weapon <id>` (quote ids with `#`).
- One cell of scaling: `--encounter` (an `ENCOUNTERS` id), `--threat`, `--party-level`; refused with `--campaign`. `--player-kit expected` (default `own`) dresses the party in `expectedKit`'s low end for `--party-level` (`expectedGear`): for stage 11's ring cells; refused with `--campaign` and with `--player-weapon`.
- `--plans role=plan[,...]` (roles `melee`, `archery`, `magic`; plans `PLAN_IDS`): the player's heroes only. Path parity: `--encounter bandit_camp --threat 4 --party-level 4 --plans melee=swordmaster,archery=ranger,magic=cryomancer`.
- `--campaign`, with `--ready-level` (default `SOURCE_READY_LEVEL`, 18: the long campaign), `--parties` (1 to 3, default 3; the refactor guard and the early-game figure use 1), `--near-source` (the Source where it stood before stage 9, at threat 5), `--waiting` (runs each campaign's waiting twin and prints the waiting check) and `--trading-post N` (starts the post at level N, for measuring routes only; no band is read with it). A campaign is called off after `MAX_CAMPAIGN_DAYS` (6000).
- The early-game figure, its bands and the refactor guard run with `--ready-level 7 --near-source` (`rl10` with `--ready-level 10 --near-source`); the measure names in `bands.md` carry the flags.

## Campaigns

`--campaign` is how scaling is judged: a new ready-made party on a new world per campaign, on the company's day loop, sent by `nextTarget` through the nests to the Source, levelling by `autoAdvance` and running its errands at home. The errand-by-errand policy is in the reference ("Campaigns").

## One run at a time

Never two simulations at once: on the stage-9 map, 500 early campaigns (`one`) take about 8 minutes alone and 100 long campaigns about 10 (stage 9 step 08); 500 early campaigns log some 300 MB (the 50-campaign check writes about 31 MB). Give each its own output under `logs/` (gitignored):

```sh
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --campaign --battles 500 --seed 1 --parties 1 --ready-level 7 --near-source --out logs/<label>-one.jsonl > logs/<label>-one.txt
PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run simulate -- --battles 500 --seed 1 --encounter bandit_camp --threat 4 --party-level 4 --out logs/<label>-bc4.jsonl > logs/<label>-bc4.txt
```

A run passing 9 minutes (`--ready-level 10` or 12, counts above 500, the long campaign) is started detached and waited on; see the `yomi-measure` agent. A long run with `--log none` leaves only its `.txt`.

## Which line carries each figure

In the `.txt` (the `> yomi@0.0.0 simulate` header, then):

- The header line `Simulated N campaigns, M battles in all (...)` (a cell: `Simulated N battles of <encounter> at threat T, party level L (...)`).
- Wins of the Source: `Beat the Source: 230 of 500 (46.0%); party fell: ...; encampment lost: ...; out of days: ...`. The first number is the campaign figure.
- Days and battles: `A campaign: 270 days, 18.2 battles, ...` (the first two figures).
- Heroes dead a campaign: the `Guild hall: level ... recruits and 1.8 heroes dead in battles won (a wiped party's not counted) a campaign` line; `heroes died at level ...` ends the `Levels at the end` line.
- Reaching the Source ready (stage 12): `At the Source at 20: M of N campaigns fought it, K with the lowest level at 18 or more (lowest x.x on average)`, after `Levels at the end`, only when a campaign fought the far Source (the vanguard's lowest level before its first fight there); never in `--near-source` runs.
- Routes and walking: the `Trade:` line (partners, routes opened, raided, abandoned; raids told, flickers, routes raided 6+ yield days and kept) and the `Walking:` line (the vanguard's walked days a campaign, and those walking home).
- Gear: the `Trading post, workshop, infirmary: levels ...; X gold on gear, Y on forging and tempering and Z from sales, ...` line (forging gold: stage 10), `Tier-2 items bought: ...`, the two stage 13 lines after it (`Materials bought: N gold a campaign; runes exchanged: M a campaign`, and `Gold at the end: G a campaign; Mind runes found with no caster: K a campaign`), stage 17's report-only `Loot taken: N items, G gold at the post a campaign` (only when a campaign took loot: the long campaign, never `--near-source`) and `Runes: ...`.
- The kit against gear §5.8's expected kit: a `Kit at 10 (55 campaigns): fighter tier 2.4, 1.1 runes; archer ...; mage ...; expected tier 3, 2–3 runes` line for each of levels 5, 10, 15, 20 some campaign reached (main-hand tier and runes worn, when the party's lowest level first reached the mark). Under each, a report-only `Kit at 10, forge-ready campaigns: fighter tier 3.0, 2.0 runes; ... (12 of 55)` line: the same over only the campaigns whose workshop was at level 4 or more then (`none (0 of N)` when no campaign was).
- Stage 14, report only, directly after the last `Kit at` pair: `Tier up: main hands at tier 2 or more at the first visit after the post sells tier 2: X of Y members (Z campaigns)` and `Workshop: level 2 by day D2 (n2 campaigns), level 4 by day D4 (n4 campaigns); at level 10: W (n10 campaigns)` (`—` for a part no campaign reached).
- Stage 15, report only: `Kit at 10, main-hand mean: M (fighter F, archer A, mage G; n campaigns)` (two decimals, directly after the `Workshop:` line; `—` with no campaign at 10), and, directly after the threat table, `First vanguard: threat 7 r (n), 9 r (n), ...; later vanguards: threat 9 r (n), ...; guards: threat t r (n), ...` (win rate and battles by who fought: the first vanguard is the one no wipe has yet followed) and `First vanguard short-handed at threat 7+: n battles, w won` (below the party limit when the battle began). Stage 16, report only: directly after it, `First vanguard's cost: threat 7 a of battles won with a hero dead, b heroes a won battle; 9 a, b; ...` (`a` of battles fought, `b` of battles won; `firstCost`). Stage 18, report only, not printed with `--near-source`: directly after it, `First vanguard wiped: threat 3 n, 7 n, ...; never n` (campaigns by the threat of the first vanguard's wipe; `firstWipe`).
- The waiting check (`--waiting`): `Waiting check: income X a day campaigning, Y waiting at home: waiting earns less`.
- A single battle's pace (report only, first-run step 08): the `Pacing:` line after the summary table (rounds a battle, share of rounds with no damage dealt, the round the first foe fell, each hero's mean first landed hit round and the battles it never landed in); never printed with `--campaign`.
- A cell's wins: the `playerWins` row of the second table (`Values` column), of 500.
