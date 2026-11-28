# The bands

The user sets the bands; only the user changes a band. A measuring step updates "Now".

The measure is the share of 500 campaigns from seed 1 that beat the Source without losing the encampment (ready-made party of three, growing by `AUTO_PLANS`), and single cells (a party of the threat's own level, 500 battles).

The bands, set by the user (the targets; keep them):

| Measure | Band | Now (seed 1: stage 11, 10, 8 or 7 where marked, else the skill trees' step 30) |
| --- | --- | --- |
| One party (`--parties 1`) | 215 to 250 | 287 (331 days, 18.8 battles, 1.2 dead; stage 11), accepted until stage 12 |
| Default company | 220 to 260 | 288 (stage 11), accepted until stage 12 |
| `--ready-level 10` | 370 to 420 | 371 (541 days, 35.0 battles; stage 11, accepted: ring 7 and 9 spawns) |
| Heroes dead a campaign | at most 2.0 | 1.2 (stage 11) |
| Days a campaign | 243 to 297 | 331 (stage 11), accepted until stage 12 |
| GR3 | at least 470 | 500 |
| BC3 | 400 to 470 | 455 |
| BC4 | 430 to 490 | 454 |
| BC5 | 420 to 490 | 494 |
| SN5, SP5 | 410 to 480 | 451, 475 |
| SG7 | 0 within 40 | 0 |
| SG10 | above 2 | 1, accepted |

Accepted out of band (the user, stage 9 step 09): `one` 288, `company` 289 (now 287, 288) and `one`'s 331 days, with `SPAWN_DIVISOR` kept at 840; stage 12's retune takes them up. Evidence (500 `one` campaigns): divisor 400 gave 244 wins and 303 days, 300 gave 248 and 298 (stage 9's `log.md`, "Step 09").

The waiting check (`--waiting`, stage 7's design): income a day campaigning must stay above the waiting twin's, or idling at home pays; stage 7 measured 1.3 against 1.0 a day (one party and the company alike), the twin never ahead in any campaign. The careful simulated party rarely builds past an outpost or raises the post past 2, so works, forts and market gold barely show in these figures.

Also: TL5 0 (report-only), F1 to F3 500, 500, 463. Far cells, report only (stage 10, bandits in tiers 3 to 5): BCO9 2, BCO12 0, FH15 0, FH18 0. The long campaign (100, `--log none`; stage 12 step 05): Source 1, fell 98, 776 days, 27.3 battles (`--parties 1`: 5, 722, 28.7); kit tier 1.0 at 5 and 10, 1.0–2.1 at 15 (one party 2.5–2.6 at 15; accepted to stage 12). Ring cells (report only, the expected kit, reading 300 to 475, not a band; stage 12 step 03, 500 each): WP6 418, WP7 319, WP9 358, WR7 463, WR9 326, OC7 405, OC9 500, OC10 308, WY9 312, WY12 399, BW11 425, BW12 473, BW14 341, BL11 425, BL12 445, BL14 304, HG12 422, HG15 400, GO14 468, GO15 366, GO17 438, CU14 389, CU15 381, CU18 357, YD15 462, YD18 375, LC17 484, LC18 439, LC20 309, EW18 475, EW20 375, SGK20 445, SG20-18 0, SG20 0; BC7K 225, SN7K 500, SN9K 500, SP7K 500, SP9K 500, FH18K 477; the misses: the stage 12 plan's `log.md`. Capstones barely show at level 7 or 10; `--ready-level 12` is where they do.

Path parity: every plan of `AUTO_PLANS` within 50 of its role's best at Bandit Camp threat 4, level 4. All hold but the evoker, 54 behind the healer (accepted). At levels 8 (Hobgoblin Warband) and 14 (Bandit Camp threat 7) gaps are reported, not gated; at 14 `rogue_archer` 75, cryomancer 59, saint 84 and arcanist 444 behind were accepted by the user.

## Cell codes

A cell is `--encounter E --threat T --party-level L`, 500 battles from seed 1 (`running.md`).

| Code | Encounter, threat, party level | Band |
| --- | --- | --- |
| GR3 | `goblin_raid` 3, L3 | at least 470 |
| BC3 | `bandit_camp` 3, L3 | 400 to 470 |
| BC4 | `bandit_camp` 4, L4 | 430 to 490 |
| BC5 | `bandit_camp` 5, L5 | 420 to 490 |
| SN5 | `spider_nest` 5, L5 | 410 to 480 |
| SP5 | `salamander_pool` 5, L5 | 410 to 480 |
| TL5 | `troll_lair` 5, L5 | report only |
| SG7 | `source_guardians` 5, L7 | 0 within 40 |
| SG10 | `source_guardians` 5, L10 | above 2 |
| F1, F2, F3 | `goblin_raid` 1, 2, 3, L1 | report only (500, 500, 463) |
| BC7 | `bandit_camp` 7, L7 | report only |
| SN7, SN9 | `spider_nest` 7, 9, L7, L9 | report only |
| SP7, SP9 | `salamander_pool` 7, 9, L7, L9 | report only |
| BCO9, BCO12 | `bandit_company` 9, 12, L9, L12 | report only |
| FH15, FH18 | `freebooter_host` 15, 18, L15, L18 | report only |
| SG20-18, SG20 | `source_guardians` 20, L18, L20 | report only |
| BCO9K, BCO12K, FH15K, FH18K, SGK20 | BCO9, BCO12, FH15, FH18, SG20 with `--player-kit expected` | report only |
| WP6, WP7, WP9; WR7, WR9; OC7, OC9, OC10; WY9, WY12 | `wolf_pack`, `worg_riders`, `ogre_camp`, `wyvern_roost` at the threat in the code, party of the threat's level, with `--player-kit expected` | report only (300 to 475) |
| BW11, BW12, BW14; BL11, BL12, BL14; HG12, HG15 | `barrow_wights`, `basilisk_lair`, `hill_giant_steading`, same | report only (300 to 475) |
| GO14, GO15, GO17; CU14, CU15, CU18; YD15, YD18 | `golem_ruin`, `blight_cult`, `young_dragon`, same | report only (300 to 475) |
| LC17, LC18, LC20; EW18, EW20 | `blight_lich_court`, `elder_wyrm`, same | report only (300 to 475) |
| BC7K, SN7K, SN9K, SP7K, SP9K | BC7, SN7, SN9, SP7, SP9 with `--player-kit expected` | report only (300 to 475) |

## Measure names for `yomi-measure`

Each runs from the seed and count the brief gives (default seed 1, 500). The bands table gives the band.

| Name | Flags |
| --- | --- |
| `one` | `--campaign --parties 1 --ready-level 7 --near-source` |
| `company` | `--campaign --ready-level 7 --near-source` |
| `rl10` | `--campaign --ready-level 10 --near-source` (may pass 9 minutes) |
| `rl10-one` | `--campaign --parties 1 --ready-level 10 --near-source` (report only) |
| `rl12` | `--campaign --ready-level 12 --near-source` (report only; may pass 9 minutes) |
| `long` | `--campaign --log none`, count 100 unless the brief says otherwise (report only; the long campaign, ready level 18) |
| `long-one` | `long` with `--parties 1` (report only) |
| `long-tp4` | `long` with `--trading-post 4` (report only) |
| `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `tl5`, `sg7`, `sg10`, `f1`, `f2`, `f3` | the cell code's `--encounter`, `--threat`, `--party-level` |
| `bc7`, `sn7`, `sn9`, `sp7`, `sp9`, `bco9`, `bco12`, `fh15`, `fh18`, `sg20-18`, `sg20` | the cell code's flags (report only) |
| `bco9k`, `bco12k`, `fh15k`, `fh18k`, `sgk20` | `bco9`, `bco12`, `fh15`, `fh18`, `sg20` with `--player-kit expected` (report only) |
| `wp6`, `wp7`, `wp9`, `wr7`, `wr9`, `oc7`, `oc9`, `oc10`, `wy9`, `wy12`, `bw11`, `bw12`, `bw14`, `bl11`, `bl12`, `bl14`, `hg12`, `hg15`, `go14`, `go15`, `go17`, `cu14`, `cu15`, `cu18`, `yd15`, `yd18`, `lc17`, `lc18`, `lc20`, `ew18`, `ew20` | the cell code's flags, with `--player-kit expected` (report only) |
| `bc7k`, `sn7k`, `sn9k`, `sp7k`, `sp9k` | `bc7`, `sn7`, `sn9`, `sp7`, `sp9` with `--player-kit expected` (report only) |
| `sweep` | stage 12's C1: `wp7 wr7 oc7 bc7k sn7k sp7k`; `wp9 wr9 oc9 wy9 sn9k sp9k bco9k`; `wy12 bw12 bl12 hg12 bco12k`; `hg15 go15 cu15 yd15 fh15k`; `cu18 yd18 lc18 ew18 fh18k`; `sgk20` |
| `parity-L4` | `--encounter bandit_camp --threat 4 --party-level 4 --plans <role>=<plan>`, one run per plan of `AUTO_PLANS`, in its role's slot (`melee`, `archery` or `magic`) |
| `parity-L8` | `--encounter hobgoblin_warband --threat 5 --party-level 8 --plans <role>=<plan>`, one run per plan (reported, not gated) |
| `parity-L14` | `--encounter bandit_camp --threat 7 --party-level 14 --plans <role>=<plan>`, one run per plan (reported, not gated) |
| `standard` | every row of the bands table: `one`, `company`, `rl10`, then the cells `gr3`, `bc3`, `bc4`, `bc5`, `sn5`, `sp5`, `sg7`, `sg10` (`tl5` is report-only, not a band row) |

The early measures (`one`, `company`, `rl10`, `rl10-one`, `rl12`) run with `--near-source`, the Source where it stood before stage 9 at threat 5 and no fixed nest above threat 5, so they keep their meaning as the map grows (stage 9's plan, decision 2). `--waiting` or `--plans` may be added by the brief. Heroes dead and days a campaign come from the `one` run.

## History

Skill trees: the Measurements table of `docs/implementation-plans/skill-trees/index.md`; each plan's `log.md` has its own runs.
