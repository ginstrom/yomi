# Yomi

A turn-based fantasy tactics game for the browser.

A blight is spreading out of the east, a hex at a time, and monsters breed wherever it runs deep. You lead a small company of heroes from the last settlement standing. March your parties across a hex world map, fight on small hex battlefields where action points, flanking, facing and zones of control decide the fight, and build your encampment up between battles. Push the blight back, break its nests, and find where it comes from.

![A party travels to the Goblin Raiders and fights them](docs/images/yomi.gif)

**[Read the player's manual](docs/manual/README.md)** for the full rules and a tour of every screen.

## Screenshots

| | |
| --- | --- |
| ![Choosing a target in battle](docs/manual/images/battle-attack.png) | ![A Young Dragon and its Fire Breath](docs/manual/images/battle-dragon.png) |
| **Battle.** Every move shows its path, cost and odds before you commit. | **Foes** grow from goblins and bandits to dragons in the far rings. |
| ![The blight on the world map](docs/manual/images/world-blight.png) | ![The encampment](docs/manual/images/encampment.png) |
| **The world map.** The blight spreads each day you leave it alone. | **The encampment.** Build facilities, recruit, trade and craft. |
| ![Placing skill points](docs/manual/images/creation-skills.png) | ![Socketing runes](docs/manual/images/crafting-runes.png) |
| **Characters.** Attributes, skills, perk trees and spells. | **Gear.** Grades, modifiers, and runes to socket. |

## Features

- **Hex tactics:** action points, flanking, facing arcs, zones of control and free attacks, with a hit forecast for every action.
- **Characters that grow:** attributes, weapon and magic skills, perk trees, spells, statuses and elements.
- **A living world map:** a spreading blight, monster nests, resource sites, trade routes and several parties to send out.
- **An encampment to build:** guild hall, trading post, workshop, infirmary, and mines and lodges on the land you hold.
- **Story scenes, narration, sound** and an optional tutorial.

## Running it

Requires Node 26 or later.

```sh
npm install
npm run dev     # http://localhost:5173
```

| Task | Command |
| --- | --- |
| Typecheck and tests | `npm test` |
| In-browser tests (headless Chromium) | `npm run test:browser` |
| Production build | `npm run build` |
| Battle and campaign simulator | `npm run simulate -- --battles 2000 --seed 1` |

Built with [Phaser 4](https://phaser.io/), TypeScript and Vite. The game rules are plain TypeScript, separate from the Phaser scenes, so the same engine drives the game and the headless balance simulator.

## Licence

The code is released under the [MIT Licence](LICENSE). Every sound effect's source is listed with its licence in `audio/sources.toml`.

**The music is not covered by the MIT Licence.** The two themes, `music_battle` and `music_world_map` in `public/assets/audio/`, were made on the free plan of [Suno](https://suno.com), whose [terms](https://suno.com/terms) allow personal, non-commercial use only. If you reuse this project, and above all if you sell anything built on it, leave them out or replace them.
