import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene.ts'
import { MenuScene } from './scenes/MenuScene.ts'
import { PartyScene } from './scenes/PartyScene.ts'
import { CreationScene } from './scenes/CreationScene.ts'
import { WorldScene } from './scenes/WorldScene.ts'
import { BattleScene } from './scenes/BattleScene.ts'
import { InventoryScene } from './scenes/InventoryScene.ts'
import { EncampmentScene } from './scenes/EncampmentScene.ts'
import { CraftingScene } from './scenes/CraftingScene.ts'
import { ExchangeScene } from './scenes/ExchangeScene.ts'
import { GuildHallScene } from './scenes/GuildHallScene.ts'
import { TradingPostScene } from './scenes/TradingPostScene.ts'
import { StoryScene } from './scenes/StoryScene.ts'
import { SEED_KEY, seedFromUrl } from './scenes/seed.ts'
import { installTestHook } from './testHook.ts'
import { installDebugConsole } from './scenes/debugConsole.ts'

/**
 * The smallest the game gets: beside the party's column, the board and the
 * character panel fit at full size and nothing clips. In a smaller window the
 * page scrolls instead.
 */
const MIN_GAME_SIZE = { width: 840, height: 560 }

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1d1d1d',
  pixelArt: true,
  // Keep Phaser's non-passive listener so a scrollable control can cancel the event.
  // Setting preventDefaultWheel to false in the config installs a passive listener.
  callbacks: {
    postBoot(game) {
      if (game.input.mouse) game.input.mouse.preventDefaultWheel = false
    },
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: '100%',
    height: '100%',
    min: MIN_GAME_SIZE,
  },
  scene: [BootScene, MenuScene, PartyScene, CreationScene, WorldScene, BattleScene, InventoryScene, EncampmentScene, GuildHallScene, ExchangeScene, TradingPostScene, CraftingScene, StoryScene],
})
game.registry.set(SEED_KEY, seedFromUrl(window.location.search))
// Dev builds only: the in-browser tests drive the game through this.
if (import.meta.env.DEV) installTestHook(game)
// Dev builds only: the debug console, opened by ~.
if (import.meta.env.DEV) installDebugConsole(game)
