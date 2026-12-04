/** The careful party's gear choices: what it forges, tiers up, tempers and crafts, and the kit it is expected to wear. */
import { type Character } from '../../src/character/character.ts'
import { attributesOf } from '../../src/character/perks.ts'
import { type WorldEvent } from '../../src/game/blight.ts'
import { canAfford } from '../../src/game/buildings.ts'
import { FORGE_LEVEL, craft, craftRefusal, craftTier, forge, forgeCost, forgeOptions, highestGrade, temper, temperCost, temperRefusal, type ForgeOption } from '../../src/game/crafting.ts'
import { type DayAction, type Expedition } from '../../src/game/expedition.ts'
import { type GameState } from '../../src/game/gameState.ts'
import { buy, buyPrice, wares } from '../../src/game/tradingPost.ts'
import { type Material, type Stock } from '../../src/game/territory.ts'
import { type MonsterLocation } from '../../src/game/worldMap.ts'
import { type FamilyId } from '../../src/inventory/catalog.ts'
import { type ItemStats } from '../../src/inventory/inventory.ts'
import { GRADES, type Grade } from '../../src/inventory/grades.ts'
import { BASE_ITEMS, baseItem, craftedItem, withRunes, strengthShortfall, type EquipmentSlot, type Item } from '../../src/inventory/inventory.ts'
import { MODIFIERS, type ModifierId } from '../../src/inventory/modifiers.ts'
import { runeKey, slotClass, socketsOf, type RuneId, type SlotClass } from '../../src/inventory/runes.ts'
import { clampHp, maxHp } from '../../src/character/character.ts'
import { removeAt, replaceAt, type ItemPlace } from '../../src/game/itemPlace.ts'
import { extract, extractCost, extractRefusal } from '../../src/game/runecraft.ts'
import { encounterLeadResistance } from './battle.ts'
import { kitRole, expectedKit } from './record.ts'
import { type Trade } from './buying.ts'

/**
 * The modifier the careful party wants on each plain item, best first: the
 * first of them the place makes is the one put on. Chosen by comparing one
 * cell of scaling (`--player-weapon <id> --encounter goblin_raid --threat 3
 * --party-level 5`) against the plain item; the field's modifiers come first
 * where the workshop's were no better.
 */
export const PREFERRED_MODIFIERS: Readonly<Partial<Record<FamilyId, readonly ModifierId[]>>> = {
  dagger: ['keen'],
  shortsword: ['keen', 'balanced'],
  longsword: ['light', 'balanced', 'keen'],
  battle_axe: ['light', 'bearded'],
  greatsword: ['balanced'],
  bow: ['recurve', 'long'],
  // Stage 10's forged crossbow (decision 13, a first value): Long is the one modifier that fits it, the bow's second.
  crossbow: ['long'],
  shield: ['braced'],
  breastplate: ['reinforced'],
}

/** The slots whose gear the careful party buys better grades of at the trading post: its weapon, shield and armour. */
export const GEAR_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'offHand', 'armor']

/** Every slot the careful party crafts on and fills sockets in: the trading post's three, then the small slots it forges (stage 10). */
export const WORN_SLOTS: readonly EquipmentSlot[] = [...GEAR_SLOTS, 'head', 'gloves', 'boots']

/** The order the careful party forges and tempers in (gear §5.8 step 2): every member's main hand, then body armour, shield and the small slots. */
export const FORGE_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'armor', 'offHand', 'head', 'gloves', 'boots']

/** The lead foe's resistance from which the careful party's fighter wants the war hammer (decision 13). */
export const HAMMER_RESISTANCE = 4

/**
 * The resistance of the lead foe (the first enemy unit) of `target`'s
 * encounter, built for `party` at the target's threat; 0 without a target.
 * Building an encounter draws nothing.
 */
export function leadFoeResistance(party: Expedition, target: MonsterLocation | null): number {
  return target ? encounterLeadResistance(target.encounter, target.threat, party.members) : 0
}

/**
 * How the careful party ranks body armour and the small slots' families
 * (decision 13): armour class, plus 5 for each point of resistance, plus the
 * to-hit bonus. An armour of `apPenalty` is never wanted (a lost action point
 * each turn outweighs it), nor one whose strength the wearer lacks.
 */
export function armourScore(stats: ItemStats): number {
  return (stats.acBonus ?? 0) + 5 * (stats.resistance ?? 0) + (stats.toHit ?? 0)
}

/**
 * Whether the careful party's policy (gear §5.8 step 1, tier 3 and up) wants
 * `hero` in `family` in `slot`, at an item of these `stats`:
 * - the main hand: the fighter a longsword, or a war hammer when the lead foe's
 *   resistance (`leadResistance`) is `HAMMER_RESISTANCE` or more; the archer a
 *   crossbow; the mage a staff (the main hand's strength is not weighed: the
 *   ready-made fighter and Garrick, the one melee pre-roll besides, carry any hammer);
 * - the off hand: the fighter's shield; the archer's and mage's hands are full;
 * - body armour: the mage's robe; the others any family whose strength they have
 *   and which costs no action point (ranked by `armourScore`);
 * - the small slots: the mage's hide (cap, gloves, boots); the others any family
 *   whose strength they have (ranked by `armourScore`).
 */
export function wantsFamily(hero: Character, slot: EquipmentSlot, family: FamilyId, stats: ItemStats, leadResistance: number): boolean {
  const role = kitRole(hero)
  const strong = strengthShortfall(attributesOf(hero).strength, stats) === 0
  switch (slot) {
    case 'mainHand':
      if (role === 'archer') return family === 'crossbow'
      if (role === 'mage') return family === 'staff'
      return family === (leadResistance >= HAMMER_RESISTANCE ? 'war_hammer' : 'longsword')
    case 'offHand':
      return role === 'fighter' && family === 'shield'
    case 'armor':
      return role === 'mage' ? family === 'robe' : strong && !stats.apPenalty
    default:
      return role === 'mage' ? ['cap', 'gloves', 'boots'].includes(family) : strong
  }
}

/**
 * The runes `expectedGear` fills an item's sockets with, by where it sits (decision 10 of stage 11's plan): the
 * first socket the first kind, every later socket the second. Gear §5.8 step 3's ring wards stay out.
 */
export const EXPECTED_RUNES: Record<SlotClass, readonly [RuneId, RuneId]> = {
  weapon: ['ember', 'stone'],
  shield: ['stone', 'life'],
  armour: ['stone', 'life'],
}

/**
 * Dresses `character` in gear §5.8's expected kit for `level` (`--player-kit expected`), its worn gear replaced:
 * in each slot of `FORGE_SLOTS`, of the plain items of `expectedKit(level).tier` in a family the gear policy
 * wants for its role (`wantsFamily`, against a lead foe of `leadResistance`; but the archer's bow, not the
 * crossbow, below tier 3, as the policy forges from tier 3 only), the best `armourScore`, then the first in
 * `BASE_ITEMS` order (`forgeChoice`'s rule); at the low grade (`grades[0]`). Then the low count of runes
 * (`sockets[0]`) at the low rank (`ranks[0]`), slot by slot in `FORGE_SLOTS` order (the main hand first), each
 * item's sockets by `EXPECTED_RUNES`. Every row of the table fits the sockets its gear has (the main hand's
 * and one of the body armour's), so none is left over; one that did not fit would go unfilled. Draws nothing.
 */
export function expectedGear(character: Character, level: number, leadResistance: number): void {
  const kit = expectedKit(level)
  const role = kitRole(character)
  const before = maxHp(character)
  character.equipment = {}
  let runes = kit.sockets[0]
  for (const slot of FORGE_SLOTS) {
    let best: Item | null = null
    for (const item of BASE_ITEMS) {
      if (item.slot !== slot || item.tier !== kit.tier) continue
      const wanted =
        slot === 'mainHand' && role === 'archer' && kit.tier < 3 ? item.family === 'bow' : wantsFamily(character, slot, item.family!, item.stats ?? {}, leadResistance)
      if (wanted && (!best || armourScore(item.stats ?? {}) > armourScore(best.stats ?? {}))) best = item
    }
    if (!best) continue
    const graded = craftedItem(best, kit.grades[0])
    const [first, later] = EXPECTED_RUNES[slotClass(slot)]
    const keys = Array.from({ length: Math.min(socketsOf(graded), runes) }, (_, socket) => runeKey(socket === 0 ? first : later, kit.ranks[0]))
    runes -= keys.length
    character.equipment[slot] = withRunes(graded, keys)!
  }
  clampHp(character, before)
}

/**
 * The item the careful party would forge for `member`'s `slot` now (gear §5.8
 * steps 1 and 2, tiers 3 to 5): of the families it wants (`wantsFamily`), the
 * forge option the stock affords of the highest tier, then the best
 * `armourScore`, then the first in `forgeOptions`' order. Null when none is
 * affordable, or when it is not of a higher tier than the worn item (none
 * counting 0): a family switch, such as the fighter's longsword and war hammer
 * as the lead foe's resistance crosses `HAMMER_RESISTANCE` between visits,
 * waits for the next tier, so the weapon never flips back and forth.
 * `anywhere` judges an option by the stock alone, as if the party stood at
 * the workshop (for the forge errand, away from home).
 */
export function forgeChoice(game: GameState, party: Expedition, member: number, slot: EquipmentSlot, leadResistance: number, anywhere = false): ForgeOption | null {
  const hero = party.members[member]
  const worn = hero.equipment[slot]
  // A two-handed weapon leaves no hand for a shield.
  if (slot === 'offHand' && hero.equipment.mainHand?.stats?.twoHanded) return null
  let best: ForgeOption | null = null
  for (const option of forgeOptions(game, party, slot)) {
    const usable = anywhere ? canAfford(game.world.stock, option.cost) : option.refusal === null
    if (!usable || !wantsFamily(hero, slot, option.family, option.item.stats ?? {}, leadResistance)) continue
    const better = !best || option.tier > best.tier || (option.tier === best.tier && armourScore(option.item.stats ?? {}) > armourScore(best.item.stats ?? {}))
    if (better) best = option
  }
  if (!best) return null
  const wornTier = (worn && baseItem(worn) && worn.tier) || 0
  return best.tier > wornTier ? best : null
}

/**
 * Whether the careful party should go home to forge (stage 12 step 04): the
 * workshop forges (level `FORGE_LEVEL[3]`, 4, or more) and the stock pays,
 * together, for every member's next main hand that `forgeChoice` would forge
 * (one of a higher tier than worn), at least one. Never below a level 4
 * workshop, which the early campaign (`--near-source`) never reaches. The
 * visit raises the workshop before it forges (`visitFacilities` item 4), which
 * can spend the gold this priced, so the walk home may forge nothing. Kept so
 * (step 05): the raise needs the next tier's metal and opens that tier to the
 * forge, and in the long run a level 4 workshop is rarely reached at all.
 */
export function forgeErrand(game: GameState, party: Expedition, leadResistance: number): boolean {
  if (game.world.workshop < FORGE_LEVEL[3]) return false
  const cost: Stock = {}
  let any = false
  for (const member of party.members.keys()) {
    const choice = forgeChoice(game, party, member, 'mainHand', leadResistance, true)
    if (!choice) continue
    any = true
    for (const [material, amount] of Object.entries(choice.cost)) cost[material as Material] = (cost[material as Material] ?? 0) + (amount ?? 0)
  }
  return any && canAfford(game.world.stock, cost)
}

/**
 * Puts `item` on `member` in `slot`, the worn one (and, for a two-handed main
 * hand, the shield) into the baggage to be sold: each old item's runes taken
 * out first where the workshop can, else sold with it. Returns the gold spent
 * taking runes out.
 */
export function wear(game: GameState, party: Expedition, member: number, slot: EquipmentSlot, item: Item): number {
  const hero = party.members[member]
  let gold = 0
  const takeOff = (from: EquipmentSlot) => {
    for (let old = hero.equipment[from]; old?.runes?.length; old = hero.equipment[from]) {
      const place = { from: 'worn', party: party.id, member, slot: from, itemId: old.id } as const
      if (extractRefusal(game, place, 0) !== null) break
      gold += extractCost(old.runes[0]).gold ?? 0
      extract(game, place, 0)
    }
    return hero.equipment[from]
  }
  if (slot === 'mainHand' && item.stats?.twoHanded && hero.equipment.offHand) {
    const shield = takeOff('offHand')!
    removeAt(game, { from: 'worn', party: party.id, member, slot: 'offHand', itemId: shield.id })
    party.baggage.push(shield)
  }
  const old = takeOff(slot)
  if (old) {
    replaceAt(game, { from: 'worn', party: party.id, member, slot, itemId: old.id }, item)
    party.baggage.push(old)
  } else {
    const before = maxHp(hero)
    hero.equipment[slot] = item
    clampHp(hero, before)
  }
  return gold
}

/** Stage 14 G1: the slots the tier-up pass buys, in order, each for every member before the next. */
export const TIER_UP_SLOTS: readonly EquipmentSlot[] = ['mainHand', 'armor', 'offHand']

/**
 * Stage 14 G1 (S14-R1), at a home visit once the post sells tier 2: slot by slot in `TIER_UP_SLOTS` order (each slot for
 * every member in party order before the next), each member bought the cheapest item of a higher tier of the worn
 * family that the post sells and the stock's gold affords (a tie to the first listed), and wears it, the old one to the
 * baggage. Skips an empty slot and an enchanted or forged item (no `baseItem`, no family, or no price at the post).
 */
export function tierUpGear(game: GameState, party: Expedition, trade: Trade): void {
  const { world } = game
  for (const slot of TIER_UP_SLOTS) {
    for (const [member, hero] of party.members.entries()) {
      const worn = hero.equipment[slot]
      const base = worn && baseItem(worn)
      if (!worn || !base || !worn.family) continue
      if (buyPrice(craftedItem(base, worn.grade ?? 1)) === null) continue
      const wornTier = base.tier ?? 1
      let bought: Item | undefined
      for (const candidate of wares(world, { family: worn.family })) {
        const price = buyPrice(candidate)!
        if ((candidate.tier ?? 1) <= wornTier || price > (world.stock.gold ?? 0)) continue
        if (!bought || price < buyPrice(bought)!) bought = candidate
      }
      if (!bought || buy(game, party, bought.id) !== null) continue
      trade.goldOnGear += buyPrice(bought)!
      if (bought.tier === 2) trade.tierTwoBought += 1
      party.baggage.pop()
      trade.goldOnRunes += wear(game, party, member, slot, bought)
    }
  }
}

/**
 * Forges for every member, slot by slot in `FORGE_SLOTS` order (each slot for
 * every member in party order before the next), what `forgeChoice` picks, and
 * wears it, the old item to the baggage. Returns the forge gold spent and the
 * gold spent taking runes out.
 */
export function forgeGear(game: GameState, party: Expedition, leadResistance: () => number): { gold: number; runeGold: number; forged: number } {
  const done = { gold: 0, runeGold: 0, forged: 0 }
  if (craftTier(game.world, party) === 'field' || forgeOptions(game, party).length === 0) return done
  const lead = leadResistance()
  for (const slot of FORGE_SLOTS) {
    for (const member of party.members.keys()) {
      const choice = forgeChoice(game, party, member, slot, lead)
      if (!choice || forge(game, party, choice.family, choice.material) !== null) continue
      done.gold += forgeCost(choice.family, choice.material).gold ?? 0
      done.forged++
      done.runeGold += wear(game, party, member, slot, party.baggage.pop()!)
    }
  }
  return done
}

/**
 * Tempers every member's worn tier-3+ items, slot by slot in `FORGE_SLOTS`
 * order (every main hand first), each to the best grade the stock affords.
 * Returns the gold spent.
 */
export function temperGear(game: GameState, party: Expedition): number {
  let gold = 0
  for (const slot of FORGE_SLOTS) {
    for (const [member, hero] of party.members.entries()) {
      const item = hero.equipment[slot]
      if (!item) continue
      for (const grade of [...GRADES].reverse()) {
        const place = { from: 'worn', party: party.id, member, slot, itemId: item.id } as const
        if (temperRefusal(game, place, grade) !== null) continue
        gold += temperCost(item, grade).gold ?? 0
        temper(game, place, grade)
        break
      }
    }
  }
  return gold
}

/** How a modifier at a grade ranks for an item: lower is better; an item without one ranks last. */
function modifierRank(family: FamilyId | undefined, mod: { id: ModifierId; grade: Grade } | undefined): number {
  const preferred = (family && PREFERRED_MODIFIERS[family]) || []
  const at = mod ? preferred.indexOf(mod.id) : -1
  return at < 0 ? Infinity : at * 10 - mod!.grade
}

/**
 * Walks the crafts the careful party wants, in its order: every member's
 * weapon, shield and armour, the first preferred modifier unlocked where the
 * party stands, the grades best first, skipping any not better than what the
 * item has. `attempt` tries one and says whether it was made, which moves on
 * to the next piece; `done` stops the walk before the next piece.
 */
function eachWantedCraft(game: GameState, party: Expedition, done: () => boolean, attempt: (place: ItemPlace, modifier: ModifierId, grade: Grade) => boolean): void {
  const tier = craftTier(game.world, party)
  for (const [member, hero] of party.members.entries()) {
    for (const slot of WORN_SLOTS) {
      const item = hero.equipment[slot]
      const base = item && baseItem(item)
      if (!item || !base || done()) continue
      for (const id of (base.family && PREFERRED_MODIFIERS[base.family]) || []) {
        const unlocked = MODIFIERS[id].unlock <= (tier === 'field' ? 0 : tier)
        if (!unlocked) continue
        for (const grade of [...GRADES].reverse()) {
          if (grade > highestGrade(tier) || modifierRank(base.family, { id, grade }) >= modifierRank(base.family, item.mod)) continue
          if (attempt({ from: 'worn', party: party.id, member, slot, itemId: item.id }, id, grade)) break
        }
        break
      }
    }
  }
}

/**
 * Crafts what the careful party wants on every member's weapon, shield and
 * armour that the place makes better than what it has: the first preferred
 * modifier unlocked here, at the best grade the stock affords. In the field
 * that is a day each, so it does `limit` at most. Returns how many it made and
 * the events of the days it took (none at a workshop), for the caller to tally.
 */
export function craftGear(game: GameState, party: Expedition, limit = Infinity): { crafted: number; events: WorldEvent[] } {
  let crafted = 0
  const events: WorldEvent[] = []
  eachWantedCraft(game, party, () => crafted >= limit, (place, id, grade) => {
    const result = craft(game, place, id, grade)
    if (result.refusal !== null) return false
    crafted++
    events.push(...result.events)
    return true
  })
  return { crafted, events }
}

/** The field craft `craftGear(game, party, 1)` would make, as a day's action, without making it; null if it would make none. */
export function fieldCraft(game: GameState, party: Expedition): Extract<DayAction, { kind: 'craft' }> | null {
  let action: Extract<DayAction, { kind: 'craft' }> | null = null
  eachWantedCraft(game, party, () => action !== null, (place, modifier, grade) => {
    if (craftRefusal(game, place, modifier, grade) !== null) return false
    action = { kind: 'craft', place, modifier, grade }
    return true
  })
  return action
}
