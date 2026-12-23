import type Phaser from 'phaser'
import type { Character } from '../character/character.ts'
import { PERKS, nodeKind, perkCost, type NodeKind, type Perk, type PerkId } from '../character/perks.ts'
import { PATHS, TREE_IDS, pathsOf, type TreeId } from '../character/trees.ts'
import type { Point } from './boardGeometry.ts'
import { playCue } from './soundPlayer.ts'
import { addPanelButton } from './panelButton.ts'
import {
  LEARN_BUTTON,
  gem,
  KIND_TAB_W,
  NODE_COST_W,
  LEGEND_Y,
  NODE_H,
  NODE_W,
  TREE_STRIP_Y,
  TREE_W,
  TREE_X,
  bandRects,
  columnX,
  legendLayout,
  linkToneOf,
  nodeAsks,
  nodeLabel,
  nodeRect,
  nodeState,
  nodeSummary,
  pathHeading,
  treeLayout,
  treeLinks,
  treeTabLabel,
  treeTabRect,
  type CostTone,
  type LinkTone,
  type TreeNode,
} from './perkTree.ts'

/** Every tree's nodes, laid out once. */
const LAYOUTS = Object.fromEntries(TREE_IDS.map((tree) => [tree, treeLayout(tree)])) as unknown as Record<TreeId, readonly TreeNode[]>

/**
 * Each kind's colour and glyph, drawn at a node's
 * left and again in the legend: a passive a dim gold disc, an at-will active
 * an amber blade (a triangle), a mana active a violet diamond, a spell a blue star.
 */
type Glyph = 'disc' | 'blade' | 'diamond' | 'star'
const KIND_LOOKS: Record<NodeKind, { colour: number; glyph: Glyph }> = {
  passive: { colour: 0xa8946a, glyph: 'disc' },
  'at-will': { colour: 0xe09a36, glyph: 'blade' },
  mana: { colour: 0xb07ae8, glyph: 'diamond' },
  spell: { colour: 0x4f9ae8, glyph: 'star' },
}
/** The lines into a node by how it stands: gold into one taken, blue into one open, a dark line into one closed. */
const LINK_LOOKS: Record<LinkTone, { colour: number; width: number; alpha: number }> = {
  lit: { colour: 0xe0b83a, width: 2.5, alpha: 1 },
  open: { colour: 0x90c9ef, width: 2, alpha: 1 },
  dim: { colour: 0x506681, width: 1.5, alpha: 1 },
}
/** How wide the strip under the tree runs. */
const STRIP_W = TREE_W - TREE_X

const FONT = 'monospace'
const GOLD = '#e8c766'
const DIM = '#a4b8d3'
const TEXT = '#eaf4ff'
const GOLD_EDGE = 0xffcf6e
const ICE = 0x8de6ff

/** A stable sky behind the controls, independent of the game's random streams. */
export function treeSky(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const key = 'skill-sky'
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 1280, 800)!
    const ctx = texture.context
    ctx.fillStyle = '#060b1b'
    ctx.fillRect(0, 0, 1280, 800)
    for (const [x, y, colour] of [[230, 540, '#103354'], [970, 290, '#302758'], [590, 260, '#11315a']] as const) {
      const haze = ctx.createRadialGradient(x, y, 0, x, y, 540)
      haze.addColorStop(0, colour)
      haze.addColorStop(1, colour + '00')
      ctx.fillStyle = haze
      ctx.fillRect(0, 0, 1280, 800)
    }
    ctx.fillStyle = '#d7edff'
    for (let i = 0; i < 850; i++) {
      const x = (i * 773.93) % 1280
      const y = (i * i * 17.39) % 800
      ctx.globalAlpha = (0.2 + (i % 6) * 0.11) * (x > 120 && x < 1190 && y > 120 ? 0.45 : 1)
      const size = i % 9 ? 1 : 2
      ctx.fillRect(x, y, size, size)
      if (i % 37 === 0) {
        ctx.fillRect(x - 3, y, 7, 1)
        ctx.fillRect(x, y - 3, 1, 7)
      }
    }
    texture.refresh()
  }
  return scene.add.image(0, 0, key).setOrigin(0).setVisible(false)
}

function star(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, colour: number): void {
  g.fillStyle(colour)
  for (const side of [-1, 1]) {
    g.fillTriangle(x - r / 4, y, x + r / 4, y, x, y + side * r)
    g.fillTriangle(x, y - r / 4, x, y + r / 4, x + side * r, y)
  }
}

/** What a scene tells the tree it draws. */
export interface PerkTreeOptions {
  /** Which tree. */
  tree: TreeId
  /** The character whose nodes the tree shows. */
  character: Character
  learned?: PerkId
  /** Whether the selected node offers an action. */
  clickable(perk: PerkId): boolean
  onClick(perk: PerkId): void
  /** A click on a tree's tab; the scene redraws the view on that tree. */
  onTree(tree: TreeId): void
  /** The tone of the cost digit in the node's slot, null where the slot shows a mark (a node taken or a capstone locked); decided by the caller. */
  costTone(perk: PerkId): CostTone | null
  /** The strip's last line for the node pointed at: what a click would do, or why nothing. */
  hint(perk: PerkId): string
  /** What the strip says with the pointer on no node. */
  rule: string
  /** A line in gold under the rule, with the pointer on no node: when saving next pays for something (`savingLine`). */
  ruleNote?: string | null
}

/** Shared by character creation and the character sheet. */
export class PerkTreeView {
  /** Every node of a tree, by its centre in the container's own pixels, for a scene's probe. */
  static nodeCentres(tree: TreeId): Array<Point & { perk: PerkId }> {
    return LAYOUTS[tree].map((node) => {
      const { x, y } = nodeRect(node)
      return { perk: node.perk, x: x + NODE_W / 2, y: y + NODE_H / 2 }
    })
  }

  /** Each tree's tab, by its centre in the container's own pixels, for a scene's probe. */
  static tabCentres(): Record<TreeId, Point> {
    return Object.fromEntries(TREE_IDS.map((tree) => [tree, { x: treeTabRect(tree).x, y: treeTabRect(tree).y }])) as Record<TreeId, Point>
  }

  private selected: PerkId | null = null
  private readonly focus: Phaser.GameObjects.Graphics
  private readonly action: Phaser.GameObjects.Container
  private readonly actionLabel: Phaser.GameObjects.Text
  private readonly options: PerkTreeOptions
  private readonly strip: Phaser.GameObjects.Text[]

  /** Draws the tree into `container`, which the scene clears and redraws after each change to the character. */
  constructor(scene: Phaser.Scene, container: Phaser.GameObjects.Container, options: PerkTreeOptions) {
    this.options = options
    const { tree, character } = options
    const nodes = LAYOUTS[tree]

    for (const id of TREE_IDS) {
      const { x, y, width, height } = treeTabRect(id)
      const colour = id === tree ? GOLD : TEXT
      const label = scene.add.text(x, y, treeTabLabel(character, id), {
        fontFamily: 'Georgia, serif', fontSize: '15px', color: colour, resolution: 2,
      }).setOrigin(0.5)
      const hit = scene.add.rectangle(x, y, width, height, ICE, 0).setInteractive({ useHandCursor: true })
      hit.on('pointerover', () => label.setColor('#a8ecff'))
      hit.on('pointerout', () => label.setColor(colour))
      hit.on('pointerdown', () => options.onTree(id))
      container.add([label, hit])
      if (id === tree) container.add(scene.add.rectangle(x, y + 10, width - 10, 1, GOLD_EDGE))
    }

    // The legend of the node kinds, under the tabs.
    const legend = scene.add.graphics()
    container.add(legend)
    for (const { kind, label, x, textX } of legendLayout()) {
      drawKindTab(legend, kind, x, LEGEND_Y - 5, 10, 10, 1)
      container.add(scene.add.text(textX, LEGEND_Y, label, { fontFamily: FONT, fontSize: '10px', resolution: 2, color: DIM }).setOrigin(0, 0.5))
    }

    // Row 0: each path's name and the nodes held in it, the calling in gold, over its trunk.
    pathsOf(tree).forEach((path, column) => {
      const { y } = nodeRect({ column, row: 0 })
      const heading = pathHeading(character, path)
      const colour = heading.calling ? GOLD : `#${PATHS[path].colour.toString(16).padStart(6, '0')}`
      container.add(scene.add.text(columnX(column), y + 6, heading.text, { fontFamily: FONT, fontSize: '14px', resolution: 2, color: colour }))
    })

    const bands = scene.add.graphics()
    container.add(bands)
    for (const { label, y } of bandRects(tree)) {
      bands.lineStyle(1, 0x8db9ea, 0.16).lineBetween(TREE_X, y, TREE_W, y)
      container.add(scene.add.text(14, y + 13, label, { fontFamily: FONT, fontSize: '10px', resolution: 2, color: DIM }).setOrigin(0.5))
    }

    // The trunks and brackets, dim lines first so that the bright ones run over them where they meet.
    const lines = scene.add.graphics()
    container.add(lines)
    const links = treeLinks(tree).map((link) => ({ ...link, tone: linkToneOf(link, (perk) => nodeState(character, perk)) }))
    const order: LinkTone[] = ['dim', 'open', 'lit']
    for (const tone of order) {
      for (const { points, kind } of links.filter((link) => link.tone === tone)) {
        const look = LINK_LOOKS[tone]
        lines.lineStyle(look.width, look.colour, look.alpha)
        lines.strokePoints(points as Phaser.Math.Vector2[], false)
        if (kind === 'requires') {
          const end = points[points.length - 1]
          lines.fillStyle(look.colour, look.alpha)
          lines.fillTriangle(end.x, end.y, end.x + 5, end.y - 3.5, end.x + 5, end.y + 3.5)
        }
      }
    }
    this.focus = scene.add.graphics()
    container.add(this.focus)
    for (const node of nodes) this.buildNode(scene, container, node)

    const style = { fontFamily: FONT, fontSize: '12px', color: DIM, resolution: 2, wordWrap: { width: STRIP_W } }
    this.strip = [TEXT, DIM, GOLD].map((color) => scene.add.text(TREE_X, TREE_STRIP_Y, '', { ...style, color }))
    container.add(this.strip)
    this.action = scene.add.container()
    container.add(this.action)
    this.actionLabel = addPanelButton(scene, this.action, LEARN_BUTTON, 'Learn', () => {
      if (this.selected && options.clickable(this.selected)) {
        this.action.setVisible(false)
        options.onClick(this.selected)
      }
    }, { marked: true, cue: null })
    this.action.setVisible(false)
    const learned = nodes.find((node) => node.perk === options.learned)
    if (learned) {
      this.select(learned)
      this.action.setVisible(false)
      burst(scene, container, gem(learned))
    } else this.describe(null)
  }

  private select(node: TreeNode): void {
    const id = node.perk
    this.selected = id
    const { x, y } = nodeRect(node)
    this.focus.clear().fillStyle(0x71ccff, 0.17).fillRoundedRect(x - 5, y, NODE_W + 5, NODE_H, 12)
    this.focus.lineStyle(1, ICE, 0.75).strokeRoundedRect(x - 5, y, NODE_W + 5, NODE_H, 12)
    this.describe(id)
    this.actionLabel.setText(nodeState(this.options.character, id) === 'taken' ? 'Give back' : 'Learn')
    this.action.setVisible(this.options.clickable(id))
  }

  private buildNode(scene: Phaser.Scene, container: Phaser.GameObjects.Container, node: TreeNode): void {
    const { character } = this.options
    const { x, y } = nodeRect(node)
    const id = node.perk
    const state = nodeState(character, id)
    const taken = state === 'taken'
    const locked = state === 'locked'
    const ready = this.options.costTone(id) === 'gold'
    const capstone = (PERKS[id] as Perk).tier === 'capstone'
    const edge = taken ? GOLD_EDGE : ready ? ICE : locked ? 0xd78f8a : 0x7893b9
    const colour = taken ? GOLD : ready ? '#b0f4ff' : locked ? '#dfa39d' : state === 'open' ? TEXT : DIM
    const { x: cx, y: cy } = gem(node)
    const glow = scene.add.graphics()
    const jewel = scene.add.graphics()
    container.add([glow, jewel])
    for (let r = 23; r >= 8; r -= 2) glow.fillStyle(edge, (24 - r) / 110).fillCircle(cx, cy, r)
    const resting = taken || ready ? 0.8 : 0
    glow.setAlpha(resting)
    jewel.fillStyle(0x09132b).fillCircle(cx, cy, 8)
    jewel.lineStyle(taken || ready ? 1.6 : 1, edge).strokeCircle(cx, cy, 8)
    if (capstone) jewel.lineStyle(1, edge).strokeCircle(cx, cy, 11)
    if (taken) star(jewel, cx, cy, 7, GOLD_EDGE)
    else drawKindTab(jewel, nodeKind(id), cx - 5, cy - 5, 10, 10, 1)

    const label = scene.add.text(x + KIND_TAB_W, cy, nodeLabel(character, id), {
      fontFamily: 'Georgia, serif', fontSize: '14px', resolution: 2, color: colour,
      fontStyle: taken || capstone ? 'bold' : '',
    }).setOrigin(0, 0.5)
    label.setScale(Math.min(1, (NODE_W - KIND_TAB_W - NODE_COST_W) / label.width))
    const cost = scene.add.text(x + NODE_W - NODE_COST_W / 2, cy, taken ? '✓' : locked ? '✕' : String(perkCost(id)), {
      fontFamily: FONT, fontSize: '12px', color: colour, resolution: 2,
    }).setOrigin(0.5)
    const hit = scene.add.rectangle(x, y, NODE_W, NODE_H, ICE, 0).setOrigin(0).setInteractive({ useHandCursor: true })
    container.add([label, cost, hit])
    hit.on('pointerover', () => {
      glow.setAlpha(1)
      label.setColor('#ffffff').setShadow(0, 0, '#83dfff', 7)
      playCue(scene, 'ui.click')
      if (!this.selected) this.describe(id)
    })
    hit.on('pointerout', () => {
      glow.setAlpha(resting)
      label.setColor(colour).setShadow()
      if (!this.selected) this.describe(null)
    })
    hit.on('pointerdown', () => this.select(node))
  }

  /** The strip's texts as they read now, the empty ones left out, for a scene's probe. */
  stripLines(): string[] {
    return this.strip.map((text) => text.text).filter((text) => text !== '')
  }

  /** Fills the strip for the node pointed at, a line under another, or with the rule when there is none. */
  private describe(perk: PerkId | null): void {
    const [what, asks, hint] = this.strip
    const { character, rule, ruleNote } = this.options
    what.setText(perk ? nodeSummary(character, perk) : rule).setColor(perk ? TEXT : DIM)
    const width = perk && this.options.clickable(perk) ? LEARN_BUTTON.x - LEARN_BUTTON.width / 2 - TREE_X - 8 : STRIP_W
    asks.setWordWrapWidth(width).setText(perk ? nodeAsks(perk) : '')
    hint.setWordWrapWidth(width).setText(perk ? this.options.hint(perk) : ruleNote ?? '')
    // Leave room for creation's navigation and for Learn beside the hint.
    const scale = Math.min(1, 66 / (what.height + asks.height + hint.height))
    let y = TREE_STRIP_Y
    for (const line of this.strip) {
      line.setScale(scale).setY(y)
      y += line.displayHeight + 2
    }
  }
}

/** The glyph inside a node and beside its legend entry. */
function drawKindTab(g: Phaser.GameObjects.Graphics, kind: NodeKind, x: number, y: number, width: number, height: number, alpha: number): void {
  const { colour, glyph } = KIND_LOOKS[kind]
  g.fillStyle(colour, alpha)
  const cx = x + width / 2
  const cy = y + height / 2
  const r = Math.min(width, height) / 2 - (width > 12 ? 2 : 1.5)

  if (glyph === 'disc') g.fillCircle(cx, cy, r * 0.8)
  else if (glyph === 'blade') g.fillTriangle(cx - r * 0.7, cy - r, cx - r * 0.7, cy + r, cx + r, cy)
  else if (glyph === 'diamond') g.fillPoints([{ x: cx, y: cy - r }, { x: cx + r * 0.8, y: cy }, { x: cx, y: cy + r }, { x: cx - r * 0.8, y: cy }] as Phaser.Math.Vector2[], true)
  else {
    const star = Array.from({ length: 8 }, (_, i) => {
      const angle = (i * Math.PI) / 4 - Math.PI / 2
      const reach = i % 2 === 0 ? r * 1.05 : r * 0.42
      return { x: cx + Math.cos(angle) * reach, y: cy + Math.sin(angle) * reach }
    })
    g.fillPoints(star as Phaser.Math.Vector2[], true)
  }
}

function burst(scene: Phaser.Scene, container: Phaser.GameObjects.Container, at: Point): void {
  const sparks = scene.add.graphics()
  container.add(sparks)
  const tween = scene.tweens.addCounter({
    from: 0, to: 1, duration: 800,
    onUpdate: (animation) => {
      const t = animation.getValue() ?? 0
      sparks.clear().setAlpha(1 - t * t)
      const radius = 1 - (1 - t) ** 3
      sparks.lineStyle(2, GOLD_EDGE, 1 - t).strokeCircle(at.x, at.y, 9 + 32 * radius)
      for (let i = 0; i < 32; i++) {
        const angle = i * 2.4
        const d = (28 + (i * 47) % 65) * radius
        const x = at.x + d * Math.cos(angle)
        const y = at.y + d * Math.sin(angle) + 24 * t * t
        if (i % 3 === 0) star(sparks, x, y, 7 - 5 * t, 0xfff7d5)
        else sparks.fillStyle(i % 2 ? GOLD_EDGE : ICE).fillCircle(x, y, 1.6 - t)
      }
    },
    onComplete: () => sparks.destroy(),
  })
  sparks.once('destroy', () => tween.stop())
}
