import type { PortraitId } from '../character/portraits.ts'
import type { GameState } from '../game/gameState.ts'
import type { Emotion, VoiceId } from './narration.ts'
import type { StoryMoment } from './story.ts'

/**
 * The cutscenes: scripted scenes of words and pictures that play over the
 * game at the moments the story calls for (story.ts picks them, and
 * StoryScene shows them). A cutscene is data: when it plays and its beats.
 * Writing one is adding an entry to `CUTSCENES`; nothing else needs to know.
 */

/**
 * One beat: a line of the scene, shown until the player clicks on. Text may
 * name the game's own things with `{encampment}` and `{leader}` (the first
 * of the party), which `fillText` puts in.
 */
export interface CutsceneBeat {
  text: string
  /** Who says it, shown over the text; none for narration. Templated as the text is. */
  speaker?: string
  /** The face shown beside the text: a preset portrait, or 'leader' for the party's first member's. */
  portrait?: PortraitId | 'leader'
  /**
   * A picture behind the beat, kept until a later beat names another: the
   * name of `public/assets/cutscenes/<backdrop>.png`, which StoryScene loads
   * when the cutscene plays. Without one, the game under the scene shows dimmed.
   */
  backdrop?: string
  /** A stable id for the spoken line, unique in the game ([a-z0-9_.]+), e.g. 'intro.1'. Voiced only when set. */
  line?: string
  /** The voice that speaks it, from audio/voices.toml; required with `line`. Never for a `{leader}` speaker. */
  voice?: VoiceId
  /** One of the voice's emotions; 'neutral' when left out. */
  emotion?: Emotion
  /** 0 to 1, how strongly; 0.5 when left out. */
  intensity?: number
  /** What is spoken when the shown text cannot be: no `{…}` templates; may carry nonverbal tags. Defaults to `text`. */
  spoken?: string
  /** Bumped to render the line again with a new seed when a take has a flaw; 0 when left out. */
  take?: number
}

export interface Cutscene {
  /**
   * Whether it plays at this moment of this game. It is asked only of a
   * cutscene that has not played yet in the game, unless it `repeats`.
   */
  when: (moment: StoryMoment, game: GameState) => boolean
  /** Plays every time `when` holds, not only the first. */
  repeats?: true
  beats: CutsceneBeat[]
}

export const CUTSCENES = {
  /** The game's first sight of the world map, as it begins: a cutscene plays once, so the first time is the only one. */
  intro: {
    when: (moment) => moment.kind === 'world_opened',
    beats: [
      {
        text: 'Out of the east comes the blight, a little further every day. Where it runs deep the land sickens, and monsters breed in it.',
        line: 'intro.1',
        voice: 'narrator',
        emotion: 'grave',
      },
      {
        text: '{encampment} is the last settlement still standing. It has a guild hall, a market and walls of a sort, and three heroes it can send out.',
        line: 'intro.2',
        voice: 'narrator',
        spoken: 'This encampment is the last settlement still standing. It has a guild hall, a market and walls of a sort, and three heroes it can send out.',
      },
      {
        text: 'No one knows what drives the blight. Somewhere far to the east lies its Source, and until the Source is ended, the blight will keep coming.',
        line: 'intro.3',
        voice: 'narrator',
      },
      {
        text: "Nearer home, goblins have come out of the tainted hills. Their raiders have made camp four days' walk east of the walls.",
        line: 'intro.4',
        voice: 'narrator',
        emotion: 'tense',
      },
      {
        speaker: '{leader}',
        portrait: 'leader',
        text: '{encampment} is ours to defend. We start with those raiders. Break their camp, and the land around it comes clean.',
      },
    ],
  },
  /** The Source is found. */
  source_sighted: {
    when: (moment) => moment.kind === 'world_turn' && moment.events.some((event) => event.type === 'sighted' && event.source),
    beats: [
      {
        text: 'There, where the corruption runs deepest, the land itself has turned. This is the Source of the blight.',
        line: 'source.1',
        voice: 'narrator',
        emotion: 'tense',
      },
      {
        speaker: '{leader}',
        portrait: 'leader',
        text: 'That is what we came for. Whatever guards it, we go in ready or not at all.',
      },
    ],
  },
} satisfies Record<string, Cutscene>

export type CutsceneId = keyof typeof CUTSCENES
export const CUTSCENE_IDS = Object.keys(CUTSCENES) as CutsceneId[]

export const cutscene = (id: CutsceneId): Cutscene => CUTSCENES[id]
