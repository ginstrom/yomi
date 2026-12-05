# Implementation plan: party controls in town and a party-aware shop

Issues #22, #23 and #24. The encampment and the trading post get the party's portrait column, which opens the character panel over them (#22). The post's Sell tab becomes a sale queue that includes worn gear, with one confirmation when worn gear is sold (#23). The Buy tab buys into a chosen member's pack, offers **Equip it**, and shows that member's worn gear (#24). No rule of play, save shape or battle event changes.

**Source design:** [docs/designs/town-party-shop.md](../../designs/town-party-shop.md), approved by the user on 2026-12-05 (commit `a5081310`) with its §8 assumptions A1–A7. The user also chose: Buy goes to the first member by default (A1 a), and a full pack refuses the purchase (A2 a); on 2026-12-06 they changed A1 so that the recipient then follows the last portrait opened in the shop (log.md, Verification fixes). Feature record: [docs/features/town-party-shop.md](../../features/town-party-shop.md). Planned against `18924dcc`, branch `town-party-shop`, worktree `/Users/ryan/personal/yomi-worktrees/town-party-shop`.

## Scope and shared constraints

- **In scope:** R1–R11 and the verification of design §7. **Out of scope:** the design's non-goals (no column in the guild hall or workshop, no party switching in town, no queue for materials or runes, no price or simulator change, no new sounds or sprites), and A6/A7.
- **Node 26.** Prefix every command with `PATH=/opt/homebrew/opt/node@26/bin:$PATH`.
- **runlog.** Run test suites through `/Users/ryan/.claude/skills/orchestrator/scripts/runlog run --label "<step NN engineer>" --timeout <s> -- <command>`: `npm test` with `--timeout 900`, `npm run test:browser` with `--timeout 2400`.
- **Test first.** Rules and helpers get `domain` tests (`src/**/*.test.ts`, Node). `src/scenes/*Scene.test.ts` are jsdom smoke tests (`TradingPostScene.test.ts` drives the scene headless through its probe). Behaviour on screen goes in `e2e/` (`npm run test:browser`; one file: `npm run test:browser -- e2e/encampment.test.ts`, one test: `-- -t "<name>"`). `e2e/driver.ts` has `click`, `hover`, `drag`, `press(key)`, `resize`, `settled`, `waitForScenes`.
- **Helper modules** in `src/scenes/` that a domain test imports must have no runtime Phaser import (`src/scenes/CLAUDE.md`).
- **Code style.** Explicit `.ts` imports, `import type` for types, no enums, namespaces or parameter properties. `tsc` is the lint (`noUnusedLocals`, `noUnusedParameters`).
- **Refusals.** Every new domain action returns a refusal string or null and checks everything before it changes anything. Hit points follow worn gear by the 'share' rule (`clampHp`).
- **The refactor guard.** `npx vitest run scripts/simulate.test.ts` must pass after every step **without re-recording**. No step edits its fixture; a mismatch means the step changed play: find the cause. `SAVE_VERSION` and `LOG_SCHEMA_VERSION` are unchanged.
- **Checks per step.** `npm test` passes after every step. A step that touches a scene (03, 04, 05, 06) also runs `npm run test:browser` in full before committing.
- **Docs in the commit that makes them wrong** (root CLAUDE.md): each step updates the `docs/reference/` paragraphs and `CLAUDE.md` lines its change falsifies; step 06 does the manual and its screenshots.
- **Layout.** Every screen fits at 840×560 (`MIN_GAME_SIZE`). Assert layout through probes, never pixels.
- **Commits.** One commit per step on `town-party-shop`, once its checks pass. Message "Town/shop step NN: <title>", no attribution lines, files staged by path. Never push.

## Shared contracts

Copy these unchanged into the task files that produce or consume them.

**C1. Domain (step 01 → 02, 04, 05).** In `src/game/tradingPost.ts`:

```ts
/** `into`: a member's index, whose pack takes the item in its first empty space; left out, the baggage (as today). */
export function buyRefusal(game: GameState, party: Expedition, itemId: string, into?: number): string | null
export function buy(game: GameState, party: Expedition, itemId: string, into?: number): string | null
/** What the post would buy; with `worn`, what the members wear too (member by member, worn then carried, then the baggage, as `allPlaces` orders). */
export function sellables(game: GameState, party: Expedition, worn = false): Array<{ place: ItemPlace; item: Item; price: number }>
/** Why the items at `places` cannot be sold together now, or null. */
export function sellItemsRefusal(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
/** Sells every item at `places` at once, worn ones included, for the sum of their `salePrice`s; all or nothing. */
export function sellItems(game: GameState, party: Expedition, places: readonly ItemPlace[]): string | null
```

In `src/game/itemPlace.ts`:

```ts
/** Puts the pack item at `place` on its member (`equipFromBackpack`, the party's baggage as the ground, hit points by 'share'). */
export function equipFromPack(game: GameState, place: ItemPlace): string | null
```

- `buyRefusal` order: (1) today's checks unchanged (away, workshop-only tier, not sold, level); (2) with `into`, `party.members[into]` missing → `That hero is not in the party.`; (3) `backpack.indexOf(null) === -1` → `<name>'s pack is full.`; (4) the gold short (today's words). `buy` with `into` writes the item to `backpack[backpack.indexOf(null)]`; without `into` it is exactly today's `buy`.
- `sellItemsRefusal` order: (1) away (today's `notHere` words); (2) empty list → `Pick something to sell.`; (3) a place whose `party` is not `party.id`, or a repeated `placeKey` → `STALE`; (4) any place `itemAt` finds stale → `STALE`.
- `sellItems` adds `sum(salePrice(item))` to `world.stock.gold`, then removes backpack places (set to null), worn places (`removeAt`, which clamps by 'share'), then baggage places in descending index.
- `equipFromPack` order: place not `from: 'backpack'` → `Only an item in a pack can be put on.`; stale (or unknown party) → `STALE`. No encampment check. `sell` is unchanged (worn still refused) for the simulator.

**C2. `src/scenes/forgeView.ts` (step 02 → 05).**

```ts
/** "<name> wears the <worn>:" and `compareLines(worn, item, ap, strength)`, or "<name> wears nothing there:" and `statLines(item, ap, strength)`; ap and strength from `memberNumbers(member)`, the slot `item.slot`. */
export function wornComparison(member: Character, item: Item): string[]
```

`forgePreview` uses it; its output is unchanged.

**C3. `src/scenes/sellQueue.ts` (step 02 → 04)**, Phaser-free:

```ts
export interface SaleLine { key: string; place: ItemPlace; item: Item; price: number; owner: string; wearer: string | null }
/** Every gear line of the Sell tab: the baggage (by index), then member by member their pack (by index) and what they wear (EQUIPMENT_SLOT_ORDER). */
export function saleLines(game: GameState, party: Expedition): SaleLine[]
export type SellFilter = 'all' | 'baggage' | 'materials' | 'runes' | { member: number }
/** The gear lines a filter shows: all; the baggage's; a member's pack and worn; none under 'materials' or 'runes'. */
export function filterLines(lines: readonly SaleLine[], filter: SellFilter): SaleLine[]
/** The words right of a list line: "baggage", "<name>" (a pack item) or "worn · <name>". */
export function listTag(line: SaleLine): string
/** Adds `place` at the end, or takes it out if a place of the same `placeKey` is queued. */
export function toggleQueued(queue: readonly ItemPlace[], place: ItemPlace): ItemPlace[]
/** Keeps the places `itemAt` still finds; `dropped` counts the rest. */
export function pruneQueue(game: GameState, queue: readonly ItemPlace[]): { kept: ItemPlace[]; dropped: number }
/** The lines of the queued places, in queue order. */
export function queuedLines(lines: readonly SaleLine[], queue: readonly ItemPlace[]): SaleLine[]
export function queueTotal(lines: readonly SaleLine[]): number
/** "<wearer> loses the <item>." for each worn line in order; past 6, the first 6 and "…and N more." */
export function wornWarning(lines: readonly SaleLine[]): string[]
/** "Sold 4 items for 84 gold." ("1 item"). */
export function saleMessage(count: number, gold: number): string
/** "The sale lost 2 items that moved." ("1 item"). */
export function lostMessage(dropped: number): string
```

`key` is `placeKey(place)`. `owner`: `baggage`, `<name>'s pack`, `worn by <name>`. `wearer`: the name for a worn line, else null.

**C4. `src/scenes/buyView.ts` (step 02 → 05)**, Phaser-free:

```ts
export type Recipient = number | 'baggage'
/** Each member by name (id: its index), then { id: 'baggage', label: 'Baggage' }. */
export function recipients(party: Expedition): Array<{ id: Recipient; label: string }>
/** For a member, `wornComparison(member, item)`; for the baggage (null), `statLines(item)`; then "Costs N gold." (`buyPrice`). */
export function buyPreview(item: Item, member: Character | null): string[]
/** "Bought the <item> for N gold. It is in <name>'s pack." or "… It is in the baggage." */
export function boughtMessage(item: Item, price: number, member: Character | null): string
/** "<name> wears the <new> now; the <old> is in the pack." One clause per item taken off (gearChanges order); "in the baggage" for an id in `fell` (each id used once). No clause when nothing came off. */
export function equippedMessage(member: Character, before: Equipment, after: Equipment, fell?: readonly string[]): string
/** The 11 slots in EQUIPMENT_SLOT_ORDER: what the member wears there (id or null), and whether it is `selectedSlot`. */
export function wornStrip(member: Character, selectedSlot: EquipmentSlot | null): Array<{ slot: EquipmentSlot; itemId: string | null; marked: boolean }>
```

**C5. Scene contracts (step 03 → 04, 05, 06).**

- `InventoryData.resume?: 'Battle' | 'World' | 'Encampment' | 'TradingPost'`. The gear hint's `resumeKey === 'World'` becomes `resumeKey !== 'Battle'`. Exchange stays World-only. On close the panel resumes its scene with `{ member }`.
- `EncampmentScene` and `TradingPostScene` each draw a `PartyColumn` of `this.expedition.members` (preloaded with `PartyColumn.preload`, `refresh(null)`), lay their frame out with `overlayScale(width - PARTY_PANEL_W, height, FRAME_W, FRAME_H)` centred in the space right of the column, and have `openPanel(index)`: `scene.launch('Inventory', { members: members.map((character) => ({ character, gearApCost: 0, ground: expedition.baggage })), index, tab: canAdvance(character) ? 'skills' : 'character', canAdvance: true, resume: '<own key>', groundTitle: 'Baggage' })`, `bringToTop('Inventory')`, `scene.pause()`. C opens it on the member last shown (initially 0). A `RESUME` handler takes `data.member`, refreshes the column and calls `render()`.
- `TradingPostScene.render()` is where steps 04 and 05 prune scene state against the game before drawing.

**C6. Probes in `src/testHook.ts`.**

- Step 03: `EncampmentProbe.party: PortraitProbe[]` and `frameRect: Rect`; `TradingPostProbe.party: PortraitProbe[]` and `frameRect: Rect` (the frame's bounds on screen). `frameRect` is a planner addition, for the no-overlap assertion.
- Step 04 (`TradingPostProbe`): `rows[]` gain `owner: string` (`''` for a non-gear row) and `worn: string | null` (the wearer); `sellFilter: 'all' | 'baggage' | 'materials' | 'runes' | { member: number }`; `sellFilters: Array<ButtonProbe & { filter: <same type> }>` (empty off the Sell tab); `queue: Array<ButtonProbe & { key: string; label: string; price: number; wearer: string | null }>`; `queueTotal: number`; `saleWarning: string[] | null`; `hoverDetails: string[] | null`; `messageTop: number` and `queueTotalBox: { top: number; bottom: number } | null` (planner additions, for layout); `buttons` gain `sellQueue`, `saleConfirm`, `saleBack`, `queuePrev`, `queueNext`.
- Step 05 (`TradingPostProbe`): `recipient: number | 'baggage'`; `recipients: Array<ButtonProbe & { id: number | 'baggage' }>` (empty unless a gear line is selected on Buy); `offer: string | null` (the offer's `placeKey`); `wornStrip: { member: number; cells: Array<{ x: number; y: number; slot: EquipmentSlot; itemId: string | null; marked: boolean }> } | null`; `previewBox: { top: number; bottom: number } | null` (planner addition); `buttons` gain `equip`.
- `InventoryProbe` is unchanged.

## Tasks

| Step | Task | Outcome | Depends on | Scenes / e2e | Tier | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [Domain: buy into a pack, sell many, equip from a pack](01-domain-actions.md) | C1 with domain tests; `docs/reference/game.md` | none | no | sonnet | done |
| 02 | [Scene helpers: sale queue, buy view, worn comparison](02-scene-helpers.md) | C2, C3, C4 with domain tests | 01 | no | sonnet | done (02a941d4) |
| 03 | [Party column in the encampment and the trading post](03-town-party-column.md) | R1–R3 (#22): column, panel over town, resume; C5, C6 step 03 | none (02 not needed) | yes | opus | done (c801293d) |
| 04 | [The Sell tab's sale queue](04-sell-queue.md) | R4–R7 (#23), R3 for the queue | 01, 02, 03 | yes | opus | done (e1e7e888, review fixes b2275fb2) |
| 05 | [Buying for a member, Equip it and the worn strip](05-buy-for-member.md) | R8–R10 (#24), R3 for the recipient and offer | 01, 02, 03, 04 | yes | opus | done (e4c41f8c, review fixes a9879da4) |
| 06 | [Manual, screenshots and final pass](06-manual-and-final-pass.md) | Manual sections rewritten; `encampment.png`, seven `trading-post*.png` retaken; `trading-post-sell.png` added | 03, 04, 05 | yes (shots) | sonnet | done (e0e23d42, 2fb1fa93) |

## Execution order

01 → 02 → 03 → 04 → 05 → 06. Step 03 shares no file with 01 or 02 and may run beside them only in a separate worktree, merged before 04. Steps 04 and 05 both edit `TradingPostScene.ts`, `testHook.ts`, `TradingPostScene.test.ts` and `e2e/encampment.test.ts`, so they run in order. Checkpoint: `npm test` and the refactor guard after every step; `npm run test:browser` in full after 03, 04, 05 and 06.

## Requirement map

| Req | Requirement | Step |
| --- | --- | --- |
| R1 | Portrait column in the encampment and the post | 03 |
| R2 | Portrait or C opens the panel over that screen, baggage as ground | 03 |
| R3 | Closing returns to the same state; changes shown | 03 (facility, tab, filter, page), 04 (queue pruned), 05 (recipient, offer pruned) |
| R4 | Sell lists worn gear, marked with the wearer | 01 (`sellables` worn), 02 (`saleLines`), 04 |
| R5 | Click moves a line into the queue and back | 02 (`toggleQueued`), 04 |
| R6 | Total and one all-or-nothing sale | 01 (`sellItems`), 02 (`queueTotal`), 04 |
| R7 | One confirmation naming worn items and wearers | 02 (`wornWarning`), 04 |
| R8 | Recipient picker; buy into a pack or the baggage | 01 (`buy` into), 02 (`recipients`), 05 |
| R9 | Equip it; the replaced item into the pack | 01 (`equipFromPack`), 02 (`equippedMessage`), 05 |
| R10 | Worn strip and slot comparison, updated after Equip | 02 (`wornComparison`, `buyPreview`, `wornStrip`), 05 |
| R11 | No rule, balance or save change | every step (refactor guard unrecorded) |
| Quality | Fits at 840×560; refusals before changes; 'share' hit points | 01, 03, 04, 05 |
| §7 Docs | `docs/reference/game.md` | 01 |
| §7 Docs | `docs/reference/scenes.md` (Encampment, Inventory resume, party column, `overlayScale` list), `src/scenes/CLAUDE.md` scene data | 03 |
| §7 Docs | `docs/reference/scenes.md` TradingPost paragraph, `TradingPost` doc comment | 04, 05 |
| §7 Docs | Manual and screenshots | 06 |

## Overall completion criteria

- Steps 01–06 done; on the last commit `npm test`, the refactor guard (unrecorded) and `npm run test:browser` pass.
- Every check of design §7 is covered by a test named in a step's execution record.
- `SAVE_VERSION`, `LOG_SCHEMA_VERSION` and the guard fixture are unchanged on the branch (`git diff main -- scripts/simulate.test.ts` touches no fixture).

## Open questions and planner decisions

No blocking questions. Planner decisions (routine refinements of the design):

1. **The queue holds `ItemPlace`s, not place keys.** The design's scene state is `queue: string[]`, but a key carries no item id, so a baggage index that shifted could not be told stale. The probe still reports keys. `pruneQueue` and `toggleQueued` take places (C3).
2. **`listTag` and `lostMessage`** are added to `sellQueue.ts` so the list's owner words and the prune message are tested in the domain project.
3. **`equippedMessage` takes `fell`**, the ids that fell to the baggage, which the scene reads from the baggage before and after; `gearChanges` alone cannot tell pack from baggage.
4. **`buyPreview` ends with the price line**, and the scene, when cutting the preview to fit, cuts comparison lines and keeps the price.
5. **Probe additions** for the layout assertions of design §7 item 4: `frameRect`, `messageTop`, `queueTotalBox`, `previewBox`.
6. **Doc updates ride with their steps**, per root CLAUDE.md, rather than all in the final step; step 06 is the manual, screenshots and a final docs sweep.
7. **The 50-campaign check** (`.claude/skills/yomi-balance/guards.md`) runs once, in step 01, the only step that touches `src/game/`. It is cheap (about a minute) and expected to be identical; the design's "no simulator run is needed" is about balance measurement.

## For implementers

When you start a step, set its status here to `in progress`; when you finish, `done` with the commit hash. Record evidence, deviations and blockers in your task file's execution record, and anything the plan as a whole accumulates in [log.md](log.md). Keep this index short.
