# The bands

The user sets the bands; only the user changes a band. A measuring step updates "Now".

The measure is the share of 500 campaigns from seed 1 that beat the Source without losing the encampment (ready-made party of three, growing by `AUTO_PLANS`), and single cells (a party of the threat's own level, 500 battles).

The bands, set by the user (the targets; keep them):

| Measure | Band | Now (seed 1: stage 12, 11, 10, 8 or 7 where marked, else the skill trees' step 30) |
| --- | --- | --- |
| One party (`--parties 1`) | 215 to 250 | 220 (295 days, 19.3 battles, 1.2 dead; stage 12 step 06) |
| Default company | 220 to 260 | 220 (stage 12 step 06; on its floor: a risk) |
| `--ready-level 10` | 370 to 420 | 360 (493 days, 35.2 battles; accepted by the user, stage 12 step 06) |
| Heroes dead a campaign | at most 2.0 | 1.2 |
| Days a campaign | 243 to 297 | 295 |
| GR3 | at least 470 | 500 |
| BC3 | 400 to 470 | 455 |
| BC4 | 430 to 490 | 454 |
| BC5 | 420 to 490 | 494 |
| SN5, SP5 | 410 to 480 | 451, 475 |
| SG7 | 0 within 40 | 0 |
| SG10 | above 2 | 0, accepted by the user (stage 12 step 06) |

Accepted out of band (the user, stage 12 step 06): `rl10` 360, after step 03's threat 7 and 9 fixes took it from 371 to 339 and no early lever lifts it past 360; SG10 0, with the Horror at 66. `company` sits on its floor (220). Trials: the stage 12 plan's `log.md`, "Step 06".

The waiting check (`--waiting`, stage 7's design): income a day campaigning must stay above the waiting twin's, or idling at home pays; stage 12 step 08 measured 1.8 against 0.9 on `long` (stage 7: 1.3 against 1.0).

Also: TL5 0 (report-only), F1 to F3 500, 500, 463. Far cells, report only (stage 10): BCO9 2, BCO12 0, FH15 0, FH18 0. Long (stage 12 step 08, `--log none`): 500 beat the Source 6 (seed 1) and 5 (seed 2), 2 of 100 with 710 days; 8 of 500 reach the Source at level 18 or more; walking home 153.6 days against `long-one`'s 167.4; no ring cell at 500; waiting earns less; 2 in 3 missed, explained (`simulator.md`, "Campaigns"; `game.md`, "Scaling"). Guard: `one`, `company`, `rl10`, 50-check `ce0eb94e…4133b6`. Ring cells (report only, the expected kit, reading 300 to 475, not a band; stage 12, 500 each): WP6 418, WP7 319, WP9 358, WR7 463, WR9 326, OC7 405, OC9 442, OC10 308, WY9 312, WY12 399, BW11 425, BW12 473, BW14 341, BL11 425, BL12 445, BL14 304, HG12 422, HG15 400, GO14 468, GO15 366, GO17 438, CU14 389, CU15 381, CU18 357, YD15 462, YD18 375, LC17 484, LC18 439, LC20 309, EW18 475, EW20 375, SGK20 445, SG20-18 0, SG20 0; BC7K 225, SN7K 490, SN9K 485, SP7K 463, SP9K 397, BCO9K 499, BCO12K 254, FH15K 477, FH18K 477. Capstones barely show at level 7 or 10; `--ready-level 12` is where they do.

Path parity: every plan of `AUTO_PLANS` within 50 of its role's best at Bandit Camp threat 4, level 4. All hold but the evoker, 54 behind the healer (accepted). At levels 8 (Hobgoblin Warband) and 14 (Bandit Camp threat 7) gaps are reported, not gated (the user accepted those at 14; `docs/implementation-plans/skill-trees/30-retune-under-costs.md`).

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

Skill trees: the Measurements table of `docs/implementation-plans/skill-trees/index.md`. The long campaign: `docs/reference/game.md`, "Scaling", History (stage 9's first figure to stage 12's); each plan's `log.md` has its own runs.
