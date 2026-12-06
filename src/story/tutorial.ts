import { knownSpells } from '../character/perks.ts'
import { SPELLS } from '../combat/spells.ts'
import { partyById, type GameState } from '../game/gameState.ts'
import type { StoryMoment } from './story.ts'

/**
 * The tutorial: tips that show, each once, at the moments that call for
 * them, while the game's tutorial is on (`StoryState.tutorial`). The script
 * is the order of `TUTORIAL` and each tip's `after`: a tip waits until the
 * one it names has shown, so a lesson can be laid out step by step and each
 * step still waits for its moment. Writing one is adding an entry here.
 */

/**
 * The controls a tip may point at, each named for its scene. The scene that
 * shows a tip says where on screen each of its own is (its `anchors()`), so
 * a new anchor needs a name here and a place there.
 */
export type TutorialAnchor =
  | 'world.party'
  | 'world.camp'
  | 'world.attack'
  | 'world.enterEncampment'
  | 'battle.party'
  | 'battle.endTurn'
  | 'battle.cast'
  | 'encampment.leave'

export interface TutorialTip {
  id: string
  title: string
  /** Templated as a cutscene's text is (`fillText`). */
  text: string
  /** Whether it shows at this moment of this game; asked only while it has not shown. */
  when: (moment: StoryMoment, game: GameState) => boolean
  /** The tip that must have shown first, at an earlier moment or earlier in the same one. */
  after?: string
  /** The control it points at, if it is shown on screen just then. */
  anchor?: TutorialAnchor
}

export const TUTORIAL: TutorialTip[] = [
  {
    id: 'world_travel',
    title: 'Travelling',
    text: 'Click a hex to walk there. Each hex is a day, and the blight moves while you walk. Your first goal is the Goblin Raiders, four hexes east: click their camp to march on it. Hover any hex to see what lies there.',
    when: (moment) => moment.kind === 'world_opened',
  },
  {
    id: 'world_party',
    title: 'Your party',
    text: 'These are your heroes, with their hit points and mana. Click a portrait to open that hero\'s panel: gear, skills and, after a level, points to spend.',
    when: (moment) => moment.kind === 'world_opened',
    after: 'world_travel',
    anchor: 'world.party',
  },
  {
    id: 'world_stopped',
    title: 'The march stops',
    text: 'Something new came into sight, so the march stopped to let you choose. The order still stands: Next day walks on toward where you were going, or click another hex to change course.',
    when: (moment, game) =>
      moment.kind === 'world_turn' &&
      moment.events.some((event) => event.type === 'sighted' && !event.source) &&
      game.parties.some((party) => party.order.kind === 'travel'),
    after: 'world_travel',
  },
  {
    id: 'world_monsters',
    title: 'A lair',
    text: 'The party stands before a lair and cannot walk past it. Attack fights the battle yourself. Auto-resolve fights it for you at once (hover it for the odds), and its result, deaths included, is final. Scout spends a day learning who holds the lair; Wait spends a day resting in sight of it. After either you may also walk away.',
    when: (moment, game) => moment.kind === 'world_turn' && game.parties.some((party) => party.confronting !== null),
    anchor: 'world.attack',
  },
  {
    id: 'battle_start',
    title: 'Battle',
    text: 'Your turn. Click a hero, or their portrait, to select them. Blue hexes are where they can walk, at 1 AP a hex out of their 8. Click a foe to attack it: the figure over it is the chance to hit.',
    when: (moment) => moment.kind === 'battle_turn' && moment.round === 1,
    anchor: 'battle.party',
  },
  {
    id: 'battle_spells',
    title: 'Spells',
    text: 'A hero with spells has a Skills button (M). Each spell shows its AP cost and reach. Magic Arrow costs 4 AP and reaches 5 hexes, so a mage can step forward and still cast. Hover a blue hex to see what would reach from there.',
    when: (moment, game) => {
      if (moment.kind !== 'battle_turn' || moment.round !== 1) return false
      const party = partyById(game, moment.party)
      return party !== undefined && party.members.some((member) => knownSpells(member).some((spell) => SPELLS[spell].target === 'foe'))
    },
    after: 'battle_start',
    anchor: 'battle.cast',
  },
  {
    id: 'battle_end_turn',
    title: 'Ending the turn',
    text: 'A hero with nothing left to spend loses the white outline. AP left at the end of a turn are lost, so spend each hero\'s AP, then press End Turn.',
    when: (moment) =>
      (moment.kind === 'battle_acted' && moment.canAct < moment.heroes) || (moment.kind === 'battle_turn' && moment.round >= 2),
    after: 'battle_start',
    anchor: 'battle.endTurn',
  },
  {
    id: 'battle_flank',
    title: 'Flanking',
    text: 'Each ally beside a foe gives +10 to hit it, and a blow to its side or rear adds 5 or 10. A foe that is hard to hit is worth surrounding. Stepping away from a foe beside you gives it a free attack (orange edge).',
    when: (moment) => moment.kind === 'battle_turn' && moment.round >= 2,
    after: 'battle_start',
  },
  {
    id: 'world_victory',
    title: 'After the battle',
    text: 'The lair is broken and the land around it comes clean. Return home to rest at {encampment} and sell what you found, or press on: every lair you break pushes the blight back.',
    when: (moment, game) => moment.kind === 'world_opened' && game.parties.some((party) => party.members.some((member) => member.xp > 0)),
    after: 'world_monsters',
  },
  {
    id: 'world_level',
    title: 'A new level',
    // Since play-fixes a click on a portrait marked "+" opens the panel on its skills.
    text: 'A hero has points to spend. Click their portrait marked +, then press P for the skill trees, or S to raise skills.',
    when: (moment, game) =>
      moment.kind === 'world_opened' && game.parties.some((party) => party.members.some((member) => member.perkPoints > 0 || member.skillPoints > 0)),
    anchor: 'world.party',
  },
  {
    id: 'encampment',
    title: '{encampment}',
    text: 'Your encampment. Click a building to see what it does: the guild hall gathers heroes, the trading post buys and sells, the workshop reworks gear, and the infirmary speeds healing. Nothing here costs a day. Leave returns to the map.',
    when: (moment) => moment.kind === 'encampment_opened',
    anchor: 'encampment.leave',
  },
]

export const tutorialTip = (id: string): TutorialTip | undefined => TUTORIAL.find((tip) => tip.id === id)
