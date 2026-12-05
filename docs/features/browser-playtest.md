# Yomi browser playtest

## State

- Objective is to play Yomi against its manual, file bugs and playability findings, and leave a reusable playtesting skill.
- Browser checks used the primary checkout on `main` at `b4a6307c48f4d5e9f99d45a4c5226d3088327a44`. The skill and manual corrections are recorded on the same branch.
- Browser play, issue filing and verification are complete. The eight issues are open and the repository suite passed.
- [Executive summary](browser-playtest.html)

## Decision log

- Use a normal-speed early campaign for onboarding and pacing. Use a second seed for input reproductions and a 900 × 600 viewport for compact desktop checks.
- File confirmed game defects and playability changes. Correct the manual where its description of current behavior was incomplete.
- Put the skill in the project's shared skill directory with a Codex symlink. Keep temporary captures in the local Git evidence directory.

## Browser coverage

Chromium 156 with Playwright 1.64 and Node 26.13.0. The main playthrough used the ready-made party, tutorial enabled, seed 1 and a 1280 × 800 viewport. Seed 2 revisited the early combat findings in fresh saves. The compact desktop check used 900 × 600. Campaign actions were played at normal speed using clicks and keys. Probes located controls and confirmed state.

| Scenario | Result |
| --- | --- |
| Read the in-game manual, start a ready-made party and follow the opening | The manual opened and returned through Esc. The intro and six tutorial tips showed placeholders, including the end-turn tip after the first turn. [#29](https://github.com/ginstrom/yomi/issues/29) |
| Travel to Goblin Raiders, resume after sighting Kobold Scouts, test retreat and Scout | The march stopped with one hex remaining and Next day resumed it. The sighting text had a bad article. Retreat was refused until Scout spent a day, and Scout revealed nothing. [#30](https://github.com/ginstrom/yomi/issues/30) · [#36](https://github.com/ginstrom/yomi/issues/36) |
| Fight Goblin Raiders manually | Won in five rounds with all heroes alive and 1 net HP lost. Flanking and a timely Heal paid off. Six Magic Arrows at 33–38% missed, and a faint destination could still enable a four-AP spell. Clicking the Goblin's visible head moved Aldric on both seeds and cost him 4 HP in one reproduction. Resizing with the pointer still showed the old target preview. [#31](https://github.com/ginstrom/yomi/issues/31) · [#32](https://github.com/ginstrom/yomi/issues/32) · [#33](https://github.com/ginstrom/yomi/issues/33) · [#35](https://github.com/ginstrom/yomi/issues/35) |
| Resume mid-battle, spend a level-up and equip loot | Continue restored AP, HP and position to the start of round 4. Brenna's first portrait click selected her, despite the footer asking for a click to spend points. Opened Skills with C, spent three points and equipped the Ring of Protection. [#34](https://github.com/ginstrom/yomi/issues/34) |
| Visit Oakvale and buy gear | Bought Leather Boots, returned to the map and equipped them from baggage. The interrupted shop workflow is already tracked. [#22](https://github.com/ginstrom/yomi/issues/22) · [#24](https://github.com/ginstrom/yomi/issues/24) |
| Auto-resolve Kobold Scouts, camp, craft and reload | Auto-resolve won in one round and awarded loot. Idle time left Delwyn at 29/32 mana, and Camp refilled it to 32/32. Balanced I cost 5 gold, 5 iron and one day. Continue restored turn 21 and the remaining stock. The combat header pluralized one round incorrectly. [#36](https://github.com/ginstrom/yomi/issues/36) |
| Custom-party entry and compact desktop layout | Reached character creation and returned to the roster. Checked the battle, shop and manual at 900 × 600. |
| Revised manual and skill | Reopened the manual at 900 × 600, verified the corrected instructions and loaded all 50 images. Replayed the onboarding, interrupted march and first battle targeting checkpoints using the refined skill. Both playthroughs and the replay logged zero browser errors or failed requests. |

The scope was first-run and early-campaign play. Full custom character creation, multiple parties, trade routes, late-game and Source encounters, touch controls and audio quality were outside the browser pass. The first-fight fun assessment reflects playtest observations from one completed seeded fight.

## Deliverables and evidence

- [Player’s manual](../manual/README.md) covers the equipped-weapon AP shading, free-attack paths, hex targeting, spell range, net battle HP loss and how to open Skills after a level-up. Existing screenshots were checked against the corrected text.
- [Playtest skill](../../.claude/skills/yomi-playtest/SKILL.md) includes canvas navigation, paused-scene handling, normal-speed and seeded runs, and how to capture evidence of a player decision. The project’s Codex skill link points to it.
- Local browser captures are in `.git/orchestrator/reports/browser-playtest/`. The targeting reproduction is in `34-goblin-sprite-hover.png`, `36-goblin-head-moves-aldric.png` and `55-seed2-round1-goblin-move.png`. The completed manual battle is in `39-first-victory.png` and the revised in-game manual in `63-updated-manual.png`.

## Verification

- Skill frontmatter passed the skill validator, and the project context cap and feature-record checks passed.
- The first `npm test` run reported five test timeouts and two new documentation-check failures. The documentation fixes fit the context cap and add the required decision log.
- The rerun on Node 26.13.0 with two Vitest workers passed all 116 files and 3,245 tests, including the simulator. The command was `npm test -- --maxWorkers=2 --testTimeout=90000 --exclude scripts/simulate.test.ts`. Vitest still included the simulator through the domain project.
- GitHub returned all eight issue URLs and the issue list confirmed their labels and open state.
