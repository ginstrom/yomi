# The bands

The user sets the bands; only the user changes a band. A measuring step updates "Now".

The measure is the share of 500 campaigns from seed 1 that beat the Source without losing the encampment (ready-made party of three, growing by `AUTO_PLANS`), and single cells (a party of the threat's own level, 500 battles).

The bands, set by the user (the targets; keep them):

| Measure | Band | Now (seed 1: stage 16 step 10) |
| --- | --- | --- |
| One party (`--parties 1`) | 215 to 250 | 234 (262 days, 19.4 battles, 1.0 dead) |
| Default company | 220 to 260 | 234 |
| `--ready-level 10` | 370 to 420 | 382 (425 days, 33.9 battles; in band since stage 16) |
| Heroes dead a campaign | at most 2.0 | 1.0 |
| Days a campaign | 243 to 297 | 262 |
| GR3 | at least 470 | 500 |
| BC3 | 400 to 470 | 455 |
| BC4 | 430 to 490 | 454 |
| BC5 | 420 to 490 | 494, accepted by the user (stage 13 step 08; unchanged since stage 12) |
| SN5, SP5 | 410 to 480 | 451, 475 |
| SG7 | 0 within 40 | 0 |
| SG10 | above 2 | 1, accepted at 0 by the user (stage 12 step 06) |

Accepted out of band (the user): BC5 494 (stage 13 step 08, unchanged since stage 12); SG10 0 (stage 12 step 06). Trials: stage 12 and 13 `log.md`.

The waiting check (`--waiting`, stage 7's design): income a day campaigning must stay above the waiting twin's, or idling at home pays; stage 17 step 08: 2.9 against 0.8 on `long` (stage 16: 2.5).

Also: TL5 0 (report-only), F1 to F3 500, 500, 463. Far cells, report only (stage 10): BCO9 2, BCO12 0, FH15 0, FH18 0. Long (stage 17 step 08, `--log none`): 50 of 100 beat the Source (1 out of days; 1127 days, 6.7 heroes dead) and 264 (6) and 256 (3) of 500, seeds 1 and 2; 280 and 280 of 500 fight the Source at 20, 279 and 280 at level 18 or more; `Kit at 10` mean 1.97 (target 2.0 met), workshop 0.8 at level 10 (accepted, Q3 (a)), first vanguard at 7, 9, 20 0.99, 0.97, 0.87, cost line at 7, 9 0.07, 0.16, loot 97.6 items and 1344 gold at the post a campaign (all report only); waiting earns less (2.9 against 0.8; `simulator.md`, "Campaigns"; `game.md`, "Scaling"). Guard: `one`, `company`, `rl10`, 50-check `459aaf71…a913` (stage 16 step 02; identical stage 17 step 08). Ring cells (report only, the expected kit, reading 300 to 475, not a band; stage 16 step 10, 500 each): WP7 319, WR7 463, OC7 405, BC7K 482, SN7K 490, SP7K 463; WP9 498, WR9 497, OC9 465, WY9 338, SN9K 495, SP9K 426, BCO9K 499; WY12 422, BW12 480, BL12 473, HG12 460, BCO12K 231; HG15 459, GO15 439, CU15 441, YD15 488, FH15K 463; CU18 447, YD18 460, LC18 470, EW18 486, FH18K 246; SGK20 495. Above 475 or under 300 are reported (the user, stage 16). Capstones barely show at level 7 or 10; `--ready-level 12` is where they do.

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

Skill trees: the Measurements table of `docs/implementation-plans/skill-trees/index.md`. The long campaign: `docs/reference/game.md`, "Scaling", History (stage 9's first figure to stage 15's); each plan's `log.md` has its own runs.
