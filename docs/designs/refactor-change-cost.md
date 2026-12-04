# Refactor: lowering the cost of common changes

Status: approved as the request (2026-12-04). Every change here preserves behaviour: campaign and battle outcomes, pinned by the event hash in `scripts/simulate.test.ts`, must not move.

Source: the user's refactoring findings, ranked by recurring cost. Each finding gives the change it makes expensive, where, the cost, the smallest fix and how to verify it. The fixes below are the scope; nothing beyond them.

## R1. Split `scripts/simulate.ts` by errand

`scripts/simulate.ts` (3,464 lines) does three jobs: command-line parsing and single battles (:128–440), the campaign player's decisions (:445–2745: hall and guards — `visitGuildHall`, `formGuard`; buying — `purchasable`, `buyAndRaise`; gear — `forgeGear`, `tierUpGear`, `runecraftGear`; facilities — `visitFacilities`; routing — `nextTarget`, `decide`, `decideGuard`), and summary and reporting (:2747 on). It is the most-changed file (102 commits since September); an agent reads ~2,300 lines of campaign code to find one errand, and decision rules that move outcomes sit beside statistics that only report them.

Fix: move code without changing it. Put the campaign player into modules named after errands, e.g. `scripts/campaign/{hall,buying,gear,facilities,routing,run}.ts`; leave `simulate.ts` with the command line and the summary. No new abstraction. Update `scripts/CLAUDE.md` (its home-visit order sentence can then point at modules) and any other CLAUDE.md, skill, agent or doc that names moved functions or line ranges.

Verify: after each move, `npx vitest run scripts/simulate.test.ts`; the hash stays the same. Then `npm test`.

## R2. An event shape change must force a `LOG_SCHEMA_VERSION` bump

`LOG_SCHEMA_VERSION` (`src/engine/battleEngine.ts:49`) must agree with the `BattleEvent` union; nothing enforces it (`.claude/skills/yomi-add-content/battle-event.md` says so). The version is pinned four times in tests (`immunity.test.ts:159`, `battleEngine.test.ts:1909, 2578, 2905`), which only make a bump more work.

Fix: a type-level test listing each event type's exact keys next to the version number, using a `satisfies` check on `keyof Extract<BattleEvent, {type: K}>` (exact both ways: an added or removed key fails `tsc`). Replace the four pins with this one test. Apply the same approach to `SAVE_VERSION` for the top-level keys of `GameState`, `Character`, `WorldState` and `BattleSnapshot`. Update `battle-event.md` and any skill that says the check is by hand.

Verify: on a scratch change, add a field to one event and confirm `npm run typecheck` fails; same for one save type; revert.

## R3. Enchanted items left out of `MAGIC_ITEMS` must fail a test

Each enchanted item is an exported constant (`src/inventory/inventory.ts:254–330`) listed again in `MAGIC_ITEMS` (:332); rewards use the constant directly (e.g. `src/game/worldMap.ts:292–311`). An unlisted item compiles and passes every test, but a save holding it can't load.

Fix: one test that walks every reward on a new world map, plus the bandits' `GEAR`, and checks `itemById(item.id) === item`. Update `item.md` ("not enforced; check by hand").

Verify: remove `SHADOW_CLOAK` from `MAGIC_ITEMS`, confirm the new test fails, restore; `npm test`.

## R4. One price for a material

`buyGood`/`buyMaterial` (`src/game/tradingPost.ts:314–355`) charge, `goodsView.ts:38–45` shows, and `unitPrice`/`buyAndRaise` (`scripts/simulate.ts:790–840`) predict the price and add up `goldOnMaterials` separately.

Fix: export a single `unitPrice(world, material): number | null` from `tradingPost.ts`, use it in all three places, and record the stock's real drop in gold in the simulator instead of `price * lack`.

Verify: `npx vitest run src/game/tradingPost.test.ts scripts/simulate.test.ts`; the hash stays the same.

## R5. Dice functions require an RNG

`rollDie`, `rollDamage`, `resolveAttack`, `rollToHit`, `rollHitDamage` (`src/combat/combat.ts:245–340`) fall back to `Math.random`. A new engine rule that omits the RNG compiles but draws outside the seeded stream.

Fix: make `rng` required; let `tsc` list the callers that relied on the default and pass an RNG explicitly (tests: a seeded `mulberry32` or the RNG they meant).

Verify: `npm test` (includes the simulator hash).

## R6. Comments state the rule, not the plan step

24 stage/step/trial references in `simulate.ts`, 17 in `src/game/encounters.ts`, plus `scripts/CLAUDE.md`. No sweep. Fix: add the convention where agents will see it (the root CLAUDE.md or the relevant directory guides), and rewrite such comments in code this refactor otherwise edits (R4's `unitPrice` comment, "stage 13, widened in stage 14", is one) and in `scripts/CLAUDE.md` where R1 rewrites it. Code moved by R1 stays byte-identical.
