import { actionLabel } from './actionLabel.ts'
import type Phaser from 'phaser'
import { playCue } from './soundPlayer.ts'
import type { CueId } from './sounds.ts'
import type { Rect } from './mapScroll.ts'

const FONT = 'monospace'

/** How a panel button is drawn. */
export interface PanelButtonLook {
  /** A disabled button is drawn faint and takes no clicks. */
  enabled?: boolean
  /** Gold-edged: the one to press next, or the one chosen. */
  marked?: boolean
  /** Drawn faint as a disabled one is, but still taking clicks: an action refused now, whose refusal a click shows. */
  dimmed?: boolean
  fontSize?: number
  /** What a press sounds: `ui.click`, or `ui.error` for a dimmed one (its click shows a refusal), unless the scene says otherwise (`ui.back`, `ui.tab`, `ui.confirm`); null for one whose action sounds its own outcome (a buy, a craft). */
  cue?: CueId | null
  /** A label too long is cut short with an ellipsis (`fitText`), as a hero's name is, rather than shrunk. */
  cut?: boolean
}

/**
 * A framed button in the party screen's and character creation's own style,
 * added to `container` and centred on `at`. Game objects only: what a click
 * does is its scene's to say. Returns the label, as shown.
 */
export function addPanelButton(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  at: Rect,
  label: string,
  onClick: () => void,
  { enabled = true, marked = false, dimmed = false, fontSize = 14, cue = dimmed ? 'ui.error' : 'ui.click', cut = false }: PanelButtonLook = {},
): Phaser.GameObjects.Text {
  const faint = !enabled || dimmed
  const edge = !enabled ? 0x3a3024 : marked ? 0xc9a227 : faint ? 0x3a3024 : 0x6b5a3a
  const color = faint ? '#5a4f3c' : marked ? '#e8c766' : '#d8c9a3'
  const bg = scene.add.rectangle(at.x, at.y, at.width, at.height, 0x1b1712, 0.95).setStrokeStyle(2, edge)
  const text = scene.add.text(at.x, at.y, cut ? label : actionLabel(label), { fontFamily: FONT, fontSize: `${fontSize}px`, color }).setOrigin(0.5)
  // A label too long for its button shrinks to fit, as a save slot's line can be, or is cut short.
  if (cut) fitText(text, at.width - 12)
  else text.setScale(Math.min(1, (at.width - 12) / text.width))
  container.add([bg, text])
  if (!enabled) return text
  bg.setInteractive({ useHandCursor: true })
  bg.on('pointerover', () => bg.setFillStyle(0x3a2f1c, 0.95))
  bg.on('pointerout', () => bg.setFillStyle(0x1b1712, 0.95))
  bg.on('pointerdown', () => {
    if (cue) playCue(scene, cue)
    onClick()
  })
  return text
}

/** Cuts `text` short with an ellipsis until it is no wider than `width`: a long name in a list line, rather than one run over what sits beside it. */
export function fitText(text: Phaser.GameObjects.Text, width: number): void {
  const full = text.text
  for (let n = full.length; text.width > width && n > 1; n--) text.setText(`${full.slice(0, n - 1).trimEnd()}…`)
}
