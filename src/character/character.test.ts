import { describe, expect, it } from 'vitest'
import {
  AMULET_FOCUS,
  BACKPACK_SIZE,
  IRON_DAGGER,
  IRON_SWORD,
  OAK_SHIELD,
  RING_FORTUNE,
  RING_PROTECTION,
  SAGE_CIRCLET,
  SPARK_WAND,
  IRON_BREASTPLATE,
  IRON_GREATSWORD,
  WEAPONS,
  YEW_BOW,
  itemById,
  type Item,
} from '../inventory/inventory.ts'
import {
  DAMAGE_LINE_FROM,
  DAMAGE_LINE_STEP,
  createCharacter,
  createWarrior,
  deriveCombatStats,
  dropEquipped,
  dropFromBackpack,
  clampHp,
  equipFromBackpack,
  gearChanges,
  levelDamage,
  maxHp,
  maxMana,
  pickUp,
  unequipToBackpack,
  weaponSkill,
  type Build,
} from './character.ts'
import { draftCharacter } from './creation.ts'
import { PERKS, attributeLevel, type Perk, type PerkId } from './perks.ts'
import { levelUp, takePerk } from './progression.ts'
import { PREROLLS } from '../game/party.ts'
import { skillLevel } from './skills.ts'
import { GOBLIN_STATS, foeAtLevel } from '../combat/combat.ts'

describe('createWarrior', () => {
  it('starts at full HP with armor, sword and shield equipped and the other weapons in the backpack', () => {
    const warrior = createWarrior()
    expect([warrior.level, warrior.xp, warrior.skillPoints, warrior.perkPoints]).toEqual([1, 0, 0, 0])
    expect(warrior.hp).toBe(maxHp(warrior))
    expect(warrior.equipment).toEqual({ armor: IRON_BREASTPLATE, mainHand: IRON_SWORD, offHand: OAK_SHIELD })
    expect(warrior.backpack).toHaveLength(BACKPACK_SIZE)
    const carried = warrior.backpack.filter((slot) => slot !== null)
    expect(carried).toEqual(WEAPONS.filter((weapon) => weapon !== IRON_SWORD))
  })

  it('returns independent characters so one playthrough cannot leak into the next', () => {
    const a = createWarrior()
    const b = createWarrior()
    a.hp = 1
    a.backpack[0] = null
    delete a.equipment.offHand
    a.attributes.strength = 1
    a.trained.melee = 30
    a.tagged.pop()
    a.perks.toughness = 1
    expect(b).toEqual(createWarrior())
    expect(b.hp).toBe(maxHp(b))
    expect(b.backpack[0]).toBe(IRON_DAGGER)
    expect(b.equipment.offHand).toBe(OAK_SHIELD)
  })
})

describe('deriveCombatStats', () => {
  it('derives the starting warrior stats from attributes, skills and gear', () => {
    expect(deriveCombatStats(createWarrior())).toEqual({
      name: 'Warrior',
      weapon: 'Iron Longsword',
      // 10 + strength 7 + endurance 7
      maxHp: 24,
      // agility 6, breastplate 10, shield 10
      ac: 26,
      // the breastplate's
      resistance: 2,
      // Melee Weapons: strength 7 + agility 6, and 20 for the tag
      toHit: 33,
      // luck
      critChance: 7,
      // the sword's 1d8+3, and 1 for strength 7
      damage: { count: 1, sides: 8, bonus: 4 },
      // the sword's
      armorPierce: 1,
      attackApCost: 5,
      attackRange: 1,
      actionPoints: 8,
    })
  })

  it('falls back to agility for armour and to bare hands with nothing equipped', () => {
    const naked = { ...createWarrior(), equipment: {} }
    const stats = deriveCombatStats(naked)
    expect(stats.ac).toBe(6)
    expect(stats.toHit).toBe(skillLevel(naked, 'melee'))
    // Bare hands roll a d4 whatever the skill; strength adds 1.
    expect(stats.damage).toEqual({ count: 1, sides: 4, bonus: 1 })
    expect(stats.attackApCost).toBe(3)
  })

  it('takes the attack cost from the weapon in hand', () => {
    const warrior = createWarrior()
    warrior.equipment.mainHand = { ...IRON_SWORD, id: 'dagger', stats: { ...IRON_SWORD.stats, attackApCost: 2 } }
    expect(deriveCombatStats(warrior).attackApCost).toBe(2)
  })

  it('takes the reach of a ranged weapon, and 1 hex otherwise', () => {
    const warrior = createWarrior()
    expect(deriveCombatStats({ ...warrior, equipment: {} }).attackRange).toBe(1)
    warrior.equipment.mainHand = YEW_BOW
    expect(deriveCombatStats(warrior)).toMatchObject({ attackRange: 5, damage: YEW_BOW.stats!.damage })
  })

  it('gets nothing from a shield while wielding a two-handed weapon', () => {
    const warrior = createWarrior()
    warrior.equipment.mainHand = IRON_GREATSWORD
    expect(deriveCombatStats(warrior).ac).toBe(16)
    warrior.equipment.mainHand = IRON_DAGGER
    expect(deriveCombatStats(warrior).ac).toBe(26)
  })

  it('reflects equipment changes', () => {
    const warrior = createWarrior()
    delete warrior.equipment.offHand
    expect(deriveCombatStats(warrior).ac).toBe(16)

    const ring: Item = { ...IRON_BREASTPLATE, id: 'ring', slot: 'ring1', stats: { toHit: 5, acBonus: 5 } }
    warrior.equipment.ring1 = ring
    expect(deriveCombatStats(warrior)).toMatchObject({ ac: 21, toHit: 38 })
  })
})

describe('the damage line', () => {
  it('adds nothing to level 8, then 1 every second level from 9: 1 at 9 and 10, 2 at 11, 5 at 18, 6 at 20', () => {
    expect([DAMAGE_LINE_FROM, DAMAGE_LINE_STEP]).toEqual([7, 2])
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(levelDamage)).toEqual([0, 0, 0, 0, 0, 0, 0, 0])
    expect([9, 10, 11, 12, 17, 18, 19, 20].map(levelDamage)).toEqual([1, 1, 2, 2, 5, 5, 6, 6])
  })

  it('gives a level 11 hero 2 more weapon damage than the same hero at level 8, in melee, at range, with a wand and bare-handed', () => {
    const bonusAt = (level: number, mainHand?: Item) => {
      const warrior = createWarrior()
      if (mainHand) warrior.equipment.mainHand = mainHand
      else delete warrior.equipment.mainHand
      return deriveCombatStats({ ...warrior, level }).damage.bonus
    }
    for (const weapon of [IRON_SWORD, YEW_BOW, SPARK_WAND, undefined]) {
      expect(bonusAt(11, weapon) - bonusAt(8, weapon), weapon?.name ?? 'bare hands').toBe(2)
    }
  })

  it('leaves a monster\'s block as its own growth makes it', () => {
    expect(foeAtLevel(GOBLIN_STATS, 11).damage).toEqual({ ...GOBLIN_STATS.damage, bonus: GOBLIN_STATS.damage.bonus + 5 })
  })
})

describe('createCharacter', () => {
  const ARCHER: Build = {
    portrait: 'ranger',
    attributes: { strength: 4, perception: 7, endurance: 5, intelligence: 7, agility: 7, luck: 5 },
    tagged: ['archery'],
    mainHand: YEW_BOW,
  }

  it('puts the build’s weapon in hand and the rest in the backpack, the shield too when both hands are full', () => {
    const archer = createCharacter('Archer', ARCHER)
    expect(archer.equipment).toEqual({ armor: IRON_BREASTPLATE, mainHand: YEW_BOW })
    const carried = archer.backpack.filter((slot) => slot !== null)
    expect(carried).toEqual([...WEAPONS.filter((weapon) => weapon !== YEW_BOW), OAK_SHIELD])
    expect(archer.hp).toBe(10 + 4 + 5)
    expect(archer.portrait).toBe('ranger')
  })

  it('takes a copy of the build, so one character’s growth is not another’s', () => {
    const archer = createCharacter('Archer', ARCHER)
    archer.attributes.luck = 10
    archer.tagged.push('melee')
    expect(ARCHER.attributes.luck).toBe(5)
    expect(ARCHER.tagged).toEqual(['archery'])
  })

  it('starts with no perks and nothing to spend', () => {
    const archer = createCharacter('Archer', ARCHER)
    expect([archer.perks, archer.perkPoints, archer.skillPoints]).toEqual([{}, 0, 0])
  })
})

describe('what a character’s numbers come from', () => {
  it('strikes with the skill of the weapon in hand', () => {
    expect([undefined, IRON_SWORD, IRON_GREATSWORD, YEW_BOW, SPARK_WAND].map(weaponSkill)).toEqual([
      'melee',
      'melee',
      'melee',
      'archery',
      'magic',
    ])
    const warrior = createWarrior()
    warrior.equipment = { mainHand: YEW_BOW }
    // An untagged skill: perception 4 + agility 6. Strength adds nothing to a shot.
    expect(deriveCombatStats(warrior)).toMatchObject({ toHit: 10, damage: YEW_BOW.stats!.damage })
    warrior.trained.archery = 12
    expect(deriveCombatStats(warrior).toHit).toBe(22)
  })

  it('rolls the same die with bare hands however high the skill', () => {
    const brawler = createWarrior()
    brawler.equipment = {}
    brawler.trained.melee = 60
    expect(deriveCombatStats(brawler).damage).toMatchObject({ count: 1, sides: 4 })
  })

  it('strikes with Magic through a wand, which is a ranged weapon in every other respect', () => {
    const warrior = createWarrior()
    warrior.equipment = { mainHand: SPARK_WAND }
    warrior.perks = { heavy_hand: 1, deadly_aim: 1, far_shot: 1 }
    // Magic 2 x intelligence 4; nothing from strength 7, and the archer's perks tell.
    expect(deriveCombatStats(warrior)).toMatchObject({
      toHit: 8,
      attackRange: 6,
      damage: { count: 1, sides: 6, bonus: 2 },
    })
  })

  it('gets hit points from strength, endurance and each level', () => {
    const warrior = createWarrior()
    levelUp(warrior)
    levelUp(warrior)
    // Endurance 7 is worth 2 + 3 a level.
    expect(maxHp(warrior)).toBe(24 + 2 * 5)
    warrior.attributes.endurance = 2
    expect(maxHp(warrior)).toBe(10 + 7 + 2 + 2 * 3)
  })

  it('gets action points from agility and a critical chance from luck', () => {
    const warrior = createWarrior()
    const stats = (agility: number, luck: number) => {
      warrior.attributes = { ...warrior.attributes, agility, luck }
      const { actionPoints, critChance } = deriveCombatStats(warrior)
      return [actionPoints, critChance]
    }
    expect(stats(1, 1)).toEqual([5, 1])
    expect(stats(7, 5)).toEqual([8, 5])
    expect(stats(10, 10)).toEqual([10, 10])
  })

  it('adds what perks give', () => {
    const warrior = createWarrior()
    const plain = deriveCombatStats(warrior)
    warrior.perks = {
      toughness: 1,
      dodger: 1,
      heavy_hand: 1,
      armor_breaker: 1,
      keen_eye: 1,
      evasion: 1,
      deadly_aim: 1,
      far_shot: 1,
    }
    expect(deriveCombatStats(warrior)).toEqual({
      ...plain,
      armorPierce: plain.armorPierce! + 2,
      // Toughness's 8 and the point of endurance it adds.
      maxHp: plain.maxHp + 9,
      ac: plain.ac + 20,
      damage: { ...plain.damage, bonus: plain.damage.bonus + 2 },
      critChance: plain.critChance + 10,
      actionPoints: plain.actionPoints + 1,
    })
    // The archer's perks tell only with a bow in hand, and the swordsman's only without.
    warrior.equipment = { mainHand: YEW_BOW }
    expect(deriveCombatStats(warrior)).toMatchObject({ attackRange: 7, damage: { count: 1, sides: 6, bonus: 2 } })
    expect(deriveCombatStats(warrior).armorPierce).toBeUndefined()
  })
})

describe('weight and reach', () => {
  const item = (id: string): Item => itemById(id)!
  /** The warrior (strength 7, agility 6, Melee Weapons 33) at the strength given, holding `mainHand` and wearing `worn`. */
  const wearer = (strength: number, mainHand: Item | undefined, ...worn: Item[]) => {
    const warrior = createWarrior()
    warrior.attributes.strength = strength
    warrior.equipment = mainHand ? { mainHand } : {}
    for (const piece of worn) warrior.equipment[piece.slot] = piece
    return warrior
  }

  it('costs 5 to hit for each point of strength an item asks beyond the wearer’s', () => {
    const bare = deriveCombatStats(wearer(3, IRON_SWORD)).toHit
    // Plate asks 6, and adds nothing to hit of its own.
    expect(deriveCombatStats(wearer(3, IRON_SWORD, item('iron_plate'))).toHit).toBe(bare - 15)
  })

  it('asks strength 3 of the breastplate: a strength-3 wearer loses nothing, a strength-2 wearer 5', () => {
    const plain = deriveCombatStats(wearer(3, IRON_SWORD)).toHit
    expect(deriveCombatStats(wearer(3, IRON_SWORD, item('iron_breastplate'))).toHit).toBe(plain)
    const weak = deriveCombatStats(wearer(2, IRON_SWORD)).toHit
    expect(deriveCombatStats(wearer(2, IRON_SWORD, item('iron_breastplate'))).toHit).toBe(weak - 5)
  })

  it('adds up the shortfall item by item', () => {
    const bare = deriveCombatStats(wearer(3, IRON_SWORD)).toHit
    // Plate 6 and a helm 4: 3 short and 1 short.
    expect(deriveCombatStats(wearer(3, IRON_SWORD, item('iron_plate'), item('iron_helm'))).toHit).toBe(bare - 20)
  })

  it('costs nothing at or above the strength asked', () => {
    const bare = deriveCombatStats(wearer(6, IRON_SWORD)).toHit
    expect(deriveCombatStats(wearer(6, IRON_SWORD, item('iron_plate'))).toHit).toBe(bare)
  })

  it('leaves out an off-hand item under a two-handed weapon, its weight and its action points too', () => {
    const halberd = item('iron_halberd')
    const alone = deriveCombatStats(wearer(3, halberd))
    expect(alone.toHit).toBe(skillLevel(wearer(3, halberd), 'melee') - 15)
    const behind = deriveCombatStats(wearer(3, halberd, item('iron_tower_shield')))
    expect([behind.toHit, behind.actionPoints]).toEqual([alone.toHit, alone.actionPoints])
  })

  it('counts strength a perk has raised', () => {
    const warrior = wearer(5, IRON_SWORD, item('iron_plate'))
    warrior.perks = { gain_strength: 1 }
    expect(deriveCombatStats(warrior).toHit).toBe(skillLevel(warrior, 'melee'))
  })

  it('takes an item’s action points off its wearer’s', () => {
    const bare = deriveCombatStats(wearer(10, IRON_SWORD)).actionPoints
    expect(deriveCombatStats(wearer(10, IRON_SWORD, item('iron_plate'))).actionPoints).toBe(bare - 1)
    expect(deriveCombatStats(wearer(10, IRON_SWORD, item('iron_plate'), item('iron_tower_shield'))).actionPoints).toBe(bare - 2)
  })

  it('lowers a caster’s spells for heavy gear and raises them for a robe or a staff', () => {
    const skill = (mainHand: Item | undefined, ...worn: Item[]) => {
      const mage = wearer(7, mainHand, ...worn)
      mage.perks = { magic_arrow: 1 }
      return deriveCombatStats(mage).magic!.skill
    }
    const bare = skill(undefined)
    expect(skill(undefined, item('iron_plate'))).toBe(bare - 15)
    expect(skill(undefined, item('iron_plate'), item('iron_helm'))).toBe(bare - 20)
    expect(skill(undefined, item('linen_robe'))).toBe(bare + 5)
    expect(skill(item('ash_staff'))).toBe(bare + 5)
  })

  it('makes a reach weapon melee in every respect but its range', () => {
    const spear = item('iron_spear')
    expect(weaponSkill(spear)).toBe('melee')
    const warrior = wearer(7, spear)
    // The spear's 1d8+1, and 1 for strength 7.
    expect(deriveCombatStats(warrior)).toMatchObject({
      toHit: skillLevel(warrior, 'melee'),
      attackRange: 2,
      reach: true,
      armorPierce: 1,
      damage: { count: 1, sides: 8, bonus: 2 },
    })
    // The swordsman's perks tell, the archer's do not, and nothing lengthens the reach.
    warrior.perks = { heavy_hand: 1, armor_breaker: 1, deadly_aim: 1, far_shot: 1 }
    expect(deriveCombatStats(warrior)).toMatchObject({
      attackRange: 2,
      armorPierce: 3,
      damage: { count: 1, sides: 8, bonus: 4 },
    })
  })

  it('lets a crossbow’s own piercing count at range, and not the strength perks’', () => {
    const crossbow = item('yew_crossbow')
    expect(weaponSkill(crossbow)).toBe('archery')
    const warrior = wearer(7, crossbow)
    expect(deriveCombatStats(warrior)).toMatchObject({ attackRange: 5, armorPierce: 2, damage: { count: 1, sides: 10, bonus: 0 } })
    expect(deriveCombatStats(warrior).reach).toBeUndefined()
    warrior.perks = { armor_breaker: 2 }
    expect(deriveCombatStats(warrior).armorPierce).toBe(2)
    // A bow pierces nothing still.
    expect(deriveCombatStats(wearer(7, YEW_BOW)).armorPierce).toBeUndefined()
  })

  it('strikes with Magic through a wand, at range, and through a staff, as a blow', () => {
    expect([weaponSkill(SPARK_WAND), weaponSkill(item('ash_staff'))]).toEqual(['magic', 'magic'])
    expect(deriveCombatStats(wearer(7, SPARK_WAND))).toMatchObject({ attackRange: 4, damage: { count: 1, sides: 6, bonus: 0 } })
    const staff = deriveCombatStats(wearer(7, item('ash_staff')))
    // The staff's 1d6+1, and 1 for strength 7.
    expect(staff).toMatchObject({ attackRange: 1, damage: { count: 1, sides: 6, bonus: 2 } })
    expect(staff.reach).toBeUndefined()
  })
})

describe('magic', () => {
  /** The warrior, intelligence 4, taught Magic Arrow. */
  const caster = () => ({ ...createWarrior(), perks: { magic_arrow: 1 } })

  it('gives mana but no magic in battle to a character that knows no spell', () => {
    const warrior = createWarrior()
    warrior.equipment.head = SAGE_CIRCLET
    // Intelligence 4, and the circlet's 6.
    expect(maxMana(warrior)).toBe(8 + 6)
    expect(deriveCombatStats(warrior).magic).toBeUndefined()
  })

  it('gives a caster mana by its intelligence, its level, its Mage and Cleric nodes and its gear', () => {
    // Magic Arrow is a node of the Mage tree: 2 more.
    const mage = caster()
    expect(maxMana(mage)).toBe(8 + 2)
    mage.level = 3
    expect(maxMana(mage)).toBe(8 + 2 + 2 * 2)
    mage.equipment.head = SAGE_CIRCLET
    expect(maxMana(mage)).toBe(8 + 2 + 2 * 2 + 6)
    mage.attributes.intelligence = 9
    mage.level = 1
    mage.equipment = {}
    expect(maxMana(mage)).toBe(18 + 2)
  })

  it('fights with the spells its perks teach, at its Magic and what its gear adds to a spell', () => {
    const mage = caster()
    // Its Magic of 8, less the breastplate's 5.
    expect(deriveCombatStats(mage).magic).toEqual({ maxMana: 10, skill: 3, spells: ['magic_arrow'] })
    mage.equipment.neck = AMULET_FOCUS
    mage.trained.magic = 4
    expect(deriveCombatStats(mage).magic).toMatchObject({ skill: 17 })
    // The amulet helps a spell, not a wand.
    mage.equipment.mainHand = SPARK_WAND
    expect(deriveCombatStats(mage).toHit).toBe(12)
  })

  it('adds an item’s critical chance', () => {
    const warrior = createWarrior()
    warrior.equipment.ring1 = RING_FORTUNE
    warrior.equipment.ring2 = RING_FORTUNE
    expect(deriveCombatStats(warrior).critChance).toBe(7 + 10)
  })
})

describe('a node that raises an attribute', () => {
  const at = (level: number) => {
    const warrior = createWarrior()
    while (warrior.level < level) levelUp(warrior)
    // Enough perk points for a tier-2 node.
    warrior.perkPoints = 2
    return warrior
  }

  it('raises hit points for endurance, the levels already gained included, and those left with them', () => {
    const warrior = at(3)
    const before = maxHp(warrior)
    warrior.hp = 10
    expect(takePerk(warrior, 'toughness')).toBe(true)
    // Toughness's 8, one for the endurance, and endurance 8 is worth one more for each of two levels gained.
    expect(maxHp(warrior)).toBe(before + 11)
    expect(warrior.hp).toBe(21)
    expect(warrior.attributes.endurance).toBe(7)
  })

  it('raises hit points and melee damage for strength (Gain Strength, +2)', () => {
    const warrior = at(3)
    warrior.perks.weapon_training = 1
    const before = deriveCombatStats(warrior)
    expect(takePerk(warrior, 'gain_strength')).toBe(true)
    expect(deriveCombatStats(warrior)).toMatchObject({ maxHp: before.maxHp + 2 })
    expect(deriveCombatStats(warrior).damage.bonus).toBe(before.damage.bonus + 1)
    // Melee Weapons starts from strength.
    expect(deriveCombatStats(warrior).toHit).toBe(before.toHit + 2)
  })

  it('raises armour for agility (Skirmisher)', () => {
    const warrior = at(3)
    warrior.perks.dodger = 1
    const before = deriveCombatStats(warrior)
    expect(takePerk(warrior, 'skirmisher')).toBe(true)
    expect(deriveCombatStats(warrior)).toMatchObject({ ac: before.ac + 1, actionPoints: before.actionPoints })
  })

  it('raises the critical chance for luck (Fortune, with its own 10%)', () => {
    const warrior = at(3)
    const before = deriveCombatStats(warrior).critChance
    warrior.perks.fortune = 1
    expect(deriveCombatStats(warrior).critChance).toBe(before + 11)
  })

  it('raises Magic and mana for intelligence (Lasting Magic), never the skill points already banked', () => {
    const mage = at(3)
    mage.perks.magic_arrow = 1
    const before = { magic: skillLevel(mage, 'magic'), mana: maxMana(mage), points: mage.skillPoints }
    mage.perks.lasting_magic = 1
    expect(skillLevel(mage, 'magic')).toBe(before.magic + 2)
    // Intelligence 5: 2 more at level 1; half of it is still 2 a level; and 2 for a node of the Mage tree.
    expect(maxMana(mage)).toBe(before.mana + 2 + 2)
    expect(mage.skillPoints).toBe(before.points)
  })

  it('stops an attribute at 10, never refusing a node that raises one beside its own effect', () => {
    const warrior = at(3)
    warrior.attributes.endurance = 10
    expect(takePerk(warrior, 'toughness')).toBe(true)
    expect(attributeLevel(warrior, 'endurance')).toBe(10)
  })
})

describe('equipFromBackpack', () => {
  it('swaps the backpack item with whatever its slot held', () => {
    const warrior = createWarrior()
    const index = warrior.backpack.indexOf(IRON_DAGGER)
    expect(equipFromBackpack(warrior, index, [])).toBe(true)
    expect(warrior.equipment.mainHand).toBe(IRON_DAGGER)
    expect(warrior.equipment.offHand).toBe(OAK_SHIELD)
    expect(warrior.backpack[index]).toBe(IRON_SWORD)
  })

  it('stows the shield when a two-handed weapon is equipped', () => {
    const warrior = createWarrior()
    const index = warrior.backpack.indexOf(YEW_BOW)
    const space = warrior.backpack.indexOf(null)
    expect(equipFromBackpack(warrior, index, [])).toBe(true)
    expect(warrior.equipment.mainHand).toBe(YEW_BOW)
    expect(warrior.equipment.offHand).toBeUndefined()
    expect(warrior.backpack[index]).toBe(IRON_SWORD)
    expect(warrior.backpack[space]).toBe(OAK_SHIELD)
    expect(deriveCombatStats(warrior)).toMatchObject({ attackRange: 5, ac: 16 })
  })

  it('stows a two-handed weapon when a shield is equipped', () => {
    const warrior = createWarrior()
    equipFromBackpack(warrior, warrior.backpack.indexOf(IRON_GREATSWORD), [])
    const index = warrior.backpack.indexOf(OAK_SHIELD)
    expect(equipFromBackpack(warrior, index, [])).toBe(true)
    expect(warrior.equipment.offHand).toBe(OAK_SHIELD)
    expect(warrior.equipment.mainHand).toBeUndefined()
    expect(warrior.backpack[index]).toBe(IRON_GREATSWORD)
  })

  it('puts the shield in the space the two-handed weapon left when the main hand was empty', () => {
    const warrior = createWarrior()
    delete warrior.equipment.mainHand
    const index = warrior.backpack.indexOf(YEW_BOW)
    warrior.backpack.fill(IRON_DAGGER, warrior.backpack.indexOf(null))
    expect(equipFromBackpack(warrior, index, [])).toBe(true)
    expect(warrior.equipment).toMatchObject({ mainHand: YEW_BOW })
    expect(warrior.equipment.offHand).toBeUndefined()
    expect(warrior.backpack[index]).toBe(OAK_SHIELD)
  })

  it('drops the shield on the ground when the backpack has room only for the weapon coming off', () => {
    const warrior = createWarrior()
    const index = warrior.backpack.indexOf(YEW_BOW)
    warrior.backpack.fill(IRON_DAGGER, warrior.backpack.indexOf(null))
    const ground: Item[] = []
    expect(equipFromBackpack(warrior, index, ground)).toBe(true)
    expect(warrior.equipment).toEqual({ armor: IRON_BREASTPLATE, mainHand: YEW_BOW })
    expect(warrior.backpack[index]).toBe(IRON_SWORD)
    expect(warrior.backpack).not.toContain(null)
    expect(ground).toEqual([OAK_SHIELD])
  })

  it('drops a two-handed weapon when a shield replaces another off-hand item and the backpack is full', () => {
    const warrior = createWarrior()
    const buckler: Item = { ...OAK_SHIELD, id: 'buckler' }
    warrior.equipment = { mainHand: YEW_BOW, offHand: buckler }
    warrior.backpack.fill(IRON_DAGGER)
    warrior.backpack[0] = OAK_SHIELD
    const ground: Item[] = []
    expect(equipFromBackpack(warrior, 0, ground)).toBe(true)
    expect(warrior.equipment).toEqual({ offHand: OAK_SHIELD })
    expect(warrior.backpack[0]).toBe(buckler)
    expect(ground).toEqual([YEW_BOW])
  })

  it('leaves the backpack space empty when the slot was', () => {
    const warrior = createWarrior()
    delete warrior.equipment.mainHand
    expect(equipFromBackpack(warrior, 0, [])).toBe(true)
    expect(warrior.equipment.mainHand).toBe(IRON_DAGGER)
    expect(warrior.backpack[0]).toBeNull()
  })

  it('does nothing for an empty space', () => {
    const warrior = createWarrior()
    expect(equipFromBackpack(warrior, BACKPACK_SIZE - 1, [])).toBe(false)
    expect(warrior.equipment.mainHand).toBe(IRON_SWORD)
  })

  it('puts a ring on the first ring slot, then the second, then in place of the first', () => {
    const warrior = createWarrior()
    const other: Item = { ...RING_FORTUNE, id: 'other_ring' }
    warrior.backpack = [RING_PROTECTION, RING_PROTECTION, other, ...Array<null>(BACKPACK_SIZE - 3).fill(null)]
    const plain = deriveCombatStats(warrior).ac
    expect(equipFromBackpack(warrior, 0, [])).toBe(true)
    expect(warrior.equipment).toMatchObject({ ring1: RING_PROTECTION })
    expect(warrior.equipment.ring2).toBeUndefined()
    expect(deriveCombatStats(warrior).ac).toBe(plain + 5)
    expect(equipFromBackpack(warrior, 1, [])).toBe(true)
    expect(warrior.equipment).toMatchObject({ ring1: RING_PROTECTION, ring2: RING_PROTECTION })
    // Two of the same ring both count.
    expect(deriveCombatStats(warrior).ac).toBe(plain + 10)
    expect(equipFromBackpack(warrior, 2, [])).toBe(true)
    expect(warrior.equipment).toMatchObject({ ring1: other, ring2: RING_PROTECTION })
    expect(warrior.backpack[2]).toBe(RING_PROTECTION)
  })

  describe('into a chosen slot', () => {
    it('equips into the slot named and swaps with what it held', () => {
      const warrior = createWarrior()
      const index = warrior.backpack.indexOf(IRON_DAGGER)
      expect(equipFromBackpack(warrior, index, [], 'mainHand')).toBe(true)
      expect(warrior.equipment.mainHand).toBe(IRON_DAGGER)
      expect(warrior.backpack[index]).toBe(IRON_SWORD)
    })

    it('refuses a slot the item does not fit, changing nothing', () => {
      const warrior = createWarrior()
      const before = structuredClone(warrior)
      const index = warrior.backpack.indexOf(IRON_DAGGER)
      expect(equipFromBackpack(warrior, index, [], 'offHand')).toBe(false)
      expect(equipFromBackpack(warrior, index, [], 'ring1')).toBe(false)
      expect(warrior).toEqual(before)
    })

    it('puts a ring on whichever ring slot is named, swapping with what that slot held', () => {
      const warrior = createWarrior()
      warrior.backpack[0] = RING_PROTECTION
      expect(equipFromBackpack(warrior, 0, [], 'ring2')).toBe(true)
      expect(warrior.equipment.ring1).toBeUndefined()
      expect(warrior.equipment.ring2).toBe(RING_PROTECTION)
      expect(warrior.backpack[0]).toBeNull()

      warrior.equipment.ring1 = RING_FORTUNE
      const other: Item = { ...RING_PROTECTION, id: 'other_ring' }
      warrior.backpack[0] = other
      expect(equipFromBackpack(warrior, 0, [], 'ring2')).toBe(true)
      expect(warrior.equipment).toMatchObject({ ring1: RING_FORTUNE, ring2: other })
      expect(warrior.backpack[0]).toBe(RING_PROTECTION)
    })

    it('stows the off-hand item when a two-handed weapon goes into the main hand', () => {
      const warrior = createWarrior()
      const index = warrior.backpack.indexOf(IRON_GREATSWORD)
      const space = warrior.backpack.indexOf(null)
      expect(equipFromBackpack(warrior, index, [], 'mainHand')).toBe(true)
      expect(warrior.equipment.mainHand).toBe(IRON_GREATSWORD)
      expect(warrior.equipment.offHand).toBeUndefined()
      expect(warrior.backpack[index]).toBe(IRON_SWORD)
      expect(warrior.backpack[space]).toBe(OAK_SHIELD)
    })

    it('chooses the slot as before when none is named', () => {
      const named = createWarrior()
      const omitted = createWarrior()
      for (const warrior of [named, omitted]) {
        warrior.equipment.ring1 = RING_FORTUNE
        warrior.backpack[0] = RING_PROTECTION
      }
      expect(equipFromBackpack(omitted, 0, [], undefined)).toBe(true)
      expect(equipFromBackpack(named, 0, [])).toBe(true)
      expect(omitted).toEqual(named)
      expect(omitted.equipment).toMatchObject({ ring1: RING_FORTUNE, ring2: RING_PROTECTION })
    })

    it('does nothing for an empty space', () => {
      const warrior = createWarrior()
      expect(equipFromBackpack(warrior, BACKPACK_SIZE - 1, [], 'mainHand')).toBe(false)
      expect(warrior.equipment.mainHand).toBe(IRON_SWORD)
    })
  })
})

describe('unequipToBackpack', () => {
  it('stows the item in the first empty space', () => {
    const warrior = createWarrior()
    const space = warrior.backpack.indexOf(null)
    expect(unequipToBackpack(warrior, 'offHand')).toBe(true)
    expect(warrior.equipment.offHand).toBeUndefined()
    expect(warrior.backpack[space]).toBe(OAK_SHIELD)
  })

  it('does nothing for an empty slot or a full backpack', () => {
    const warrior = createWarrior()
    expect(unequipToBackpack(warrior, 'head')).toBe(false)
    warrior.backpack.fill(IRON_DAGGER)
    expect(unequipToBackpack(warrior, 'mainHand')).toBe(false)
    expect(warrior.equipment.mainHand).toBe(IRON_SWORD)
  })
})

describe('dropping and picking up', () => {
  it('drops a backpack item on the ground, leaving its space empty', () => {
    const warrior = createWarrior()
    const ground: Item[] = [OAK_SHIELD]
    expect(dropFromBackpack(warrior, 0, ground)).toBe(true)
    expect(warrior.backpack[0]).toBeNull()
    expect(ground).toEqual([OAK_SHIELD, IRON_DAGGER])
    expect(dropFromBackpack(warrior, 0, ground)).toBe(false)
    expect(ground).toHaveLength(2)
  })

  it('drops an equipped item on the ground', () => {
    const warrior = createWarrior()
    const ground: Item[] = []
    expect(dropEquipped(warrior, 'offHand', ground)).toBe(true)
    expect(warrior.equipment.offHand).toBeUndefined()
    expect(ground).toEqual([OAK_SHIELD])
    expect(dropEquipped(warrior, 'head', ground)).toBe(false)
    expect(deriveCombatStats(warrior).ac).toBe(16)
  })

  it('picks an item up into the first empty backpack space', () => {
    const warrior = createWarrior()
    const ground: Item[] = [OAK_SHIELD, IRON_BREASTPLATE]
    const space = warrior.backpack.indexOf(null)
    expect(pickUp(warrior, ground, 1)).toBe(true)
    expect(warrior.backpack[space]).toBe(IRON_BREASTPLATE)
    expect(ground).toEqual([OAK_SHIELD])
  })

  it('picks nothing up from an empty spot or into a full backpack', () => {
    const warrior = createWarrior()
    const ground: Item[] = [OAK_SHIELD]
    expect(pickUp(warrior, ground, 3)).toBe(false)
    warrior.backpack.fill(IRON_DAGGER)
    expect(pickUp(warrior, ground, 0)).toBe(false)
    expect(ground).toEqual([OAK_SHIELD])
  })
})

describe('gearChanges', () => {
  it('names what each changed slot held and holds, in paperdoll order', () => {
    const warrior = createWarrior()
    const before = { ...warrior.equipment }
    expect(gearChanges(before, warrior.equipment)).toEqual([])

    equipFromBackpack(warrior, warrior.backpack.indexOf(YEW_BOW), [])
    expect(gearChanges(before, warrior.equipment)).toEqual([
      { slot: 'mainHand', from: { id: 'iron_sword', name: 'Iron Longsword' }, to: { id: 'yew_bow', name: 'Yew Bow' } },
      { slot: 'offHand', from: { id: 'oak_shield', name: 'Oak Shield' }, to: null },
    ])
  })
})

describe('deriveCombatStats weapon name', () => {
  it('names the weapon in hand, or fists', () => {
    const warrior = createWarrior()
    expect(deriveCombatStats(warrior).weapon).toBe('Iron Longsword')
    delete warrior.equipment.mainHand
    expect(deriveCombatStats(warrior).weapon).toBe('Fists')
  })
})

describe('rune stats and hit points', () => {
  const dressed = (armor: string, extra: Partial<Record<'mainHand' | 'offHand', string>> = {}) => {
    const c = createWarrior()
    c.equipment.armor = itemById(armor)!
    for (const [slot, id] of Object.entries(extra)) c.equipment[slot as 'mainHand'] = itemById(id)!
    return c
  }

  it('sums wards over everything worn, and leaves them out at none', () => {
    expect(deriveCombatStats(createWarrior())).not.toHaveProperty('wards')
    const c = dressed('iron_breastplate@3#ember1', { offHand: 'ironwood_shield#ember1' })
    const armourWard = itemById('iron_breastplate@3#ember1')!.stats!.wards!.fire!
    const shieldWard = itemById('ironwood_shield#ember1')!.stats!.wards!.fire!
    expect(deriveCombatStats(c).wards).toEqual({ fire: armourWard + shieldWard })
  })

  it('counts a shield’s ward for nothing under a two-handed weapon', () => {
    const c = dressed('iron_breastplate', { offHand: 'ironwood_shield#ember1', mainHand: 'iron_greatsword' })
    expect(deriveCombatStats(c)).not.toHaveProperty('wards')
  })

  it('takes onHit from the main hand only', () => {
    const sword = itemById('iron_sword@3#ember1')!
    const c = createWarrior()
    c.equipment.mainHand = sword
    expect(deriveCombatStats(c).onHit).toEqual(sword.stats!.onHit)
    expect(deriveCombatStats(createWarrior())).not.toHaveProperty('onHit')
    const off = createWarrior()
    off.equipment.offHand = { ...OAK_SHIELD, stats: { ...OAK_SHIELD.stats, onHit: [{ damage: 1 }] } }
    expect(deriveCombatStats(off)).not.toHaveProperty('onHit')
  })

  it('adds a Life rune’s hit points to the maximum', () => {
    const plain = dressed('iron_breastplate@3')
    const life = dressed('iron_breastplate@3#life1')
    expect(maxHp(life)).toBe(maxHp(plain) + 4)
    expect(deriveCombatStats(life).maxHp).toBe(maxHp(plain) + 4)
  })

  describe('clampHp', () => {
    const at = (hp: number, max: number) => {
      const c = createWarrior()
      c.hp = hp
      return { c, before: max }
    }
    it('keeps the share on a fall, never above the maximum or 0 from a positive value', () => {
      const c = createWarrior()
      const max = maxHp(c)
      c.hp = Math.round(max / 2)
      clampHp(c, max + 4)
      expect(c.hp).toBe(Math.round((Math.round(max / 2) * max) / (max + 4)))
      c.hp = 1
      clampHp(c, 1000)
      expect(c.hp).toBe(1)
      c.hp = max + 4
      clampHp(c, max + 4)
      expect(c.hp).toBe(max)
    })
    it('keeps the share on a rise: 18 of 36 becomes 20 of 40', () => {
      const c = dressed('steel_breastplate@3#life2.life2')
      expect(maxHp(c)).toBe(40)
      c.hp = 18
      clampHp(c, 36)
      expect(c.hp).toBe(20)
    })
    it('scales up on a rise, and leaves 0 at 0 and an unchanged maximum alone', () => {
      const c = createWarrior()
      const max = maxHp(c)
      c.hp = max
      clampHp(c, max - 4)
      expect(c.hp).toBe(max)
      const z = at(0, max).c
      clampHp(z, max + 4)
      expect(z.hp).toBe(0)
      const same = at(3, max).c
      clampHp(same, max)
      expect(same.hp).toBe(3)
      const over = at(max + 10, max).c
      clampHp(over, max)
      expect(over.hp).toBe(max)
    })
  })

  it('keeps the share when Life armour comes off, and a full hero stays full through an off-and-on swap', () => {
    const c = dressed('iron_breastplate@3#life1')
    c.hp = maxHp(c)
    const full = c.hp
    expect(unequipToBackpack(c, 'armor')).toBe(true)
    expect(c.hp).toBe(maxHp(c))
    expect(c.hp).toBe(full - 4)
    equipFromBackpack(c, c.backpack.findIndex((i) => i?.id === 'iron_breastplate@3#life1'), [])
    expect(c.hp).toBe(full)
  })

  it('round-trips a wounded hero through an off-and-on swap within a point', () => {
    const c = dressed('iron_breastplate@3#life1')
    c.hp = Math.round(maxHp(c) / 2)
    const wounded = c.hp
    unequipToBackpack(c, 'armor')
    equipFromBackpack(c, c.backpack.findIndex((i) => i?.id === 'iron_breastplate@3#life1'), [])
    expect(Math.abs(c.hp - wounded)).toBeLessThanOrEqual(1)
  })

  describe('in battle (the cap rule, matching the engine’s equip)', () => {
    it('clampHp with cap only lowers hp to the new maximum, never scales it', () => {
      const c = dressed('steel_breastplate@3#life2.life2')
      c.hp = 18
      clampHp(c, 36, 'cap')
      expect(c.hp).toBe(18)
      const plain = createWarrior()
      plain.hp = maxHp(plain) + 4
      clampHp(plain, maxHp(plain) + 4, 'cap')
      expect(plain.hp).toBe(maxHp(plain))
    })
    it('a wounded hero keeps its hit points when Life armour comes off, goes on or is dropped', () => {
      const c = dressed('iron_breastplate@3#life1')
      c.hp = 20
      expect(unequipToBackpack(c, 'armor', 'cap')).toBe(true)
      expect(c.hp).toBe(20)
      equipFromBackpack(c, c.backpack.findIndex((i) => i?.id === 'iron_breastplate@3#life1'), [], undefined, 'cap')
      expect(c.hp).toBe(20)
      dropEquipped(c, 'armor', [], 'cap')
      expect(c.hp).toBe(20)
    })
    it('a full hero loses the excess when Life armour comes off', () => {
      const c = dressed('iron_breastplate@3#life1')
      c.hp = maxHp(c)
      unequipToBackpack(c, 'armor', 'cap')
      expect(c.hp).toBe(maxHp(c))
    })
  })

  it('clamps on dropping and on replacing Life armour with plain', () => {
    const dropped = dressed('iron_breastplate@3#life1')
    dropped.hp = maxHp(dropped)
    dropEquipped(dropped, 'armor', [])
    expect(dropped.hp).toBe(maxHp(dropped))
    const swapped = dressed('iron_breastplate@3#life1')
    swapped.hp = maxHp(swapped)
    swapped.backpack[0] = itemById('iron_breastplate@3')!
    equipFromBackpack(swapped, 0, [])
    expect(swapped.hp).toBe(maxHp(swapped))
  })
})

describe('mana for every hero and the derived passives', () => {
  const aldric = () => draftCharacter(PREROLLS[0].draft)
  const delwyn = () => draftCharacter(PREROLLS[2].draft)
  const withNodes = (character: ReturnType<typeof createWarrior>, ...nodes: PerkId[]) => {
    for (const node of nodes) character.perks[node] = 1
    return character
  }

  it('gives Aldric (intelligence 3, no Mage or Cleric node) 6 mana at level 1 and 10 at level 5, 16 with Arcane Blood', () => {
    const hero = aldric()
    expect(maxMana(hero)).toBe(6)
    while (hero.level < 5) levelUp(hero)
    expect(maxMana(hero)).toBe(10)
    expect(maxMana(withNodes(aldric(), 'arcane_blood'))).toBe(16)
  })

  it('gives the ready-made Delwyn 28 mana at level 1: 18, 2 for each of three Mage and Cleric nodes and Destruction’s 4', () => {
    expect(maxMana(delwyn())).toBe(28)
  })

  it('adds Shield Wall’s 8 armour class only with a shield in the off hand', () => {
    const plain = createWarrior()
    const walled = withNodes(createWarrior(), 'shield_wall')
    expect(deriveCombatStats(walled).ac).toBe(deriveCombatStats(plain).ac + 8)
    delete plain.equipment.offHand
    delete walled.equipment.offHand
    expect(deriveCombatStats(walled).ac).toBe(deriveCombatStats(plain).ac)
    plain.equipment.mainHand = IRON_GREATSWORD
    walled.equipment.mainHand = IRON_GREATSWORD
    plain.equipment.offHand = OAK_SHIELD
    walled.equipment.offHand = OAK_SHIELD
    expect(deriveCombatStats(walled).ac).toBe(deriveCombatStats(plain).ac)
  })

  it('adds Iron Skin’s and Blessed Armour’s resistance', () => {
    const base = deriveCombatStats(createWarrior()).resistance ?? 0
    expect(deriveCombatStats(withNodes(createWarrior(), 'iron_skin')).resistance).toBe(base + 2)
    expect(deriveCombatStats(withNodes(createWarrior(), 'iron_skin', 'blessed_armour')).resistance).toBe(base + 3)
  })

  it('adds Spell Ward’s 3 to every ward and Blessed Armour’s 3 to blight', () => {
    expect(deriveCombatStats(withNodes(createWarrior(), 'spell_ward')).wards).toEqual({
      fire: 3, frost: 3, lightning: 3, acid: 3, poison: 3, blight: 3,
    })
    expect(deriveCombatStats(withNodes(createWarrior(), 'blessed_armour')).wards).toEqual({ blight: 3 })
    expect(deriveCombatStats(withNodes(createWarrior(), 'spell_ward', 'blessed_armour')).wards).toMatchObject({ fire: 3, blight: 6 })
    expect(deriveCombatStats(createWarrior()).wards).toBeUndefined()
  })

  it('adds Sacred Weapon’s on-hit entries to a melee weapon or bare hands, never a bow', () => {
    const sacred = withNodes(createWarrior(), 'sacred_weapon')
    expect(deriveCombatStats(sacred).onHit).toEqual([{ damage: 2 }, { damage: 4, bane: true }])
    delete sacred.equipment.mainHand
    expect(deriveCombatStats(sacred).onHit).toEqual([{ damage: 2 }, { damage: 4, bane: true }])
    sacred.equipment.mainHand = YEW_BOW
    delete sacred.equipment.offHand
    expect(deriveCombatStats(sacred).onHit).toBeUndefined()
    sacred.equipment.mainHand = SPARK_WAND
    expect(deriveCombatStats(sacred).onHit).toBeUndefined()
  })

  it('puts the runes’ on-hit entries before Sacred Weapon’s', () => {
    const sacred = withNodes(createWarrior(), 'sacred_weapon')
    sacred.equipment.mainHand = itemById('steel_longsword#ember1')
    const onHit = deriveCombatStats(sacred).onHit!
    expect(onHit.slice(-2)).toEqual([{ damage: 2 }, { damage: 4, bane: true }])
    expect(onHit.length).toBeGreaterThan(2)
  })

  const mage = (...nodes: PerkId[]) => withNodes({ ...createWarrior(), perks: { magic_arrow: 1 } }, ...nodes)

  it.each([
    ['destruction', { power: { all: 2 } }],
    ['pyromancy', { power: { fire: 3 } }],
    ['numbing_cold', { power: { frost: 3 } }],
    ['mending', { healBonus: 4 }],
    ['lingering_cold', { extend: { hostile: 1 } }],
    ['lasting_magic', { extend: { friendly: 1 } }],
    ['quickened_casting', { apDiscount: { all: 1 } }],
    ['swift_hands', { apDiscount: { heal: 1 } }],
    ['serenity', { friendlyRange: 2 }],
  ] as const)('sets %s’s spell modifier on magic', (node, field) => {
    const magic = deriveCombatStats(mage(node)).magic!
    expect(magic).toMatchObject(field)
    const keys = Object.keys(magic).filter((key) => !['maxMana', 'skill', 'spells'].includes(key))
    expect(keys).toEqual(Object.keys(field))
  })

  it('combines modifiers of one kind into one object', () => {
    const magic = deriveCombatStats(mage('destruction', 'pyromancy', 'quickened_casting', 'swift_hands')).magic!
    expect(magic.power).toEqual({ all: 2, fire: 3 })
    expect(magic.apDiscount).toEqual({ all: 1, heal: 1 })
  })

  it('gives a caster with none of the modifier nodes exactly the magic it had: no new keys', () => {
    // Delwyn without Destruction, his one modifier node (skill trees step 24 gave him Destruction for Arcane Study).
    const plain = withNodes(delwyn(), 'arcane_study')
    delete plain.perks.destruction
    expect(Object.keys(deriveCombatStats(plain).magic!).sort()).toEqual(['maxMana', 'skill', 'spells'])
  })

  it('derives a hero with none of the new nodes as before, its mana aside', () => {
    const stats = deriveCombatStats(aldric())
    expect(stats.magic).toBeUndefined()
    expect(stats.wards).toBeUndefined()
    expect(stats.onHit).toBeUndefined()
    expect(stats.abilities).toBeUndefined()
    expect(stats.imbueDamage).toBeUndefined()
  })
})

describe('techniques in a hero’s stats', () => {
  /** Lends `node` an ability (or an effect) for the while, as step 13's nodes will have it. */
  const lending = (node: PerkId, field: Partial<Perk>, fn: () => void) => {
    const perk = PERKS[node] as Perk
    const before = { ...perk, effects: { ...perk.effects } }
    Object.assign(perk, field)
    try {
      fn()
    } finally {
      for (const key of Object.keys(field) as (keyof Perk)[]) delete perk[key]
      Object.assign(perk, before)
    }
  }
  const hero = (...nodes: PerkId[]) => {
    const character = createWarrior()
    for (const node of nodes) character.perks[node] = 1
    return character
  }

  it('lists the abilities its nodes teach, and gives no magic for an at-will one', () => {
    lending('dodger', { ability: 'sprint' }, () => {
      const stats = deriveCombatStats(hero('dodger'))
      expect(stats.abilities).toEqual(['sprint'])
      expect(stats.magic).toBeUndefined()
    })
  })

  it('gives magic with no spells to a hero whose only use of mana is a technique', () => {
    lending('toughness', { ability: 'flame_strike' }, () => {
      const character = hero('toughness')
      const stats = deriveCombatStats(character)
      expect(stats.abilities).toEqual(['flame_strike'])
      // The skill is the spell skill, the breastplate's −5 included, as for a caster.
      expect(stats.magic).toEqual({ maxMana: maxMana(character), skill: skillLevel(character, 'magic') - 5, spells: [] })
    })
  })

  it('carries its imbued damage only when it is not 0', () => {
    expect(deriveCombatStats(hero()).imbueDamage).toBeUndefined()
    expect(deriveCombatStats(hero('battle_mage')).imbueDamage).toBe(2)
  })

  it('gives a hero with Pin magic with no spell, and a hero with Rooted its trait', () => {
    const pinned = deriveCombatStats(hero('pin'))
    expect(pinned.abilities).toEqual(['pin'])
    expect(pinned.magic).toMatchObject({ maxMana: expect.any(Number), spells: [] })
    expect(pinned.magic!.maxMana).toBeGreaterThan(0)
    expect(deriveCombatStats(hero('rooted')).traits).toEqual(['rooted'])
  })

  it('carries the stage-3 numbers its nodes add, each only when not 0', () => {
    const plain = deriveCombatStats(hero('toughness', 'dodger', 'keen_eye'))
    for (const key of ['opportunity', 'rear', 'movedToHit', 'execute', 'critDamage', 'manaOnHit', 'manaRegen'] as const) {
      expect(plain).not.toHaveProperty(key)
    }
    lending('toughness', { effects: { ...PERKS.toughness.effects, opportunityToHit: 15, opportunityDamage: 3, manaOnHit: 1 } }, () =>
      lending('dodger', { effects: { ...PERKS.dodger.effects, rearToHit: 15, rearDamage: 4, movedToHit: 10 } }, () =>
        lending('keen_eye', { effects: { ...PERKS.keen_eye.effects, executeDamage: 5, critDamage: 4, manaRegen: 2 } }, () => {
          const stats = deriveCombatStats(hero('toughness', 'dodger', 'keen_eye'))
          expect(stats).toMatchObject({
            opportunity: { toHit: 15, damage: 3 },
            rear: { toHit: 15, damage: 4 },
            movedToHit: 10,
            execute: 5,
            critDamage: 4,
            manaOnHit: 1,
            manaRegen: 2,
          })
          // One half of a pair alone still gives the pair.
          expect(deriveCombatStats(hero('toughness')).opportunity).toEqual({ toHit: 15, damage: 3 })
          expect(deriveCombatStats(hero('toughness'))).not.toHaveProperty('rear')
        }),
      ),
    )
    lending('toughness', { effects: { ...PERKS.toughness.effects, rearDamage: 4 } }, () => {
      expect(deriveCombatStats(hero('toughness')).rear).toEqual({ toHit: 0, damage: 4 })
    })
  })

  it('carries the traits its nodes give, in TRAIT_IDS order, and none for a hero without', () => {
    expect(deriveCombatStats(hero('toughness', 'dodger'))).not.toHaveProperty('traits')
    lending('toughness', { trait: 'rooted' }, () =>
      lending('dodger', { trait: 'tumble' }, () => {
        expect(deriveCombatStats(hero('dodger', 'toughness')).traits).toEqual(['rooted', 'tumble'])
        expect(deriveCombatStats(hero('dodger')).traits).toEqual(['tumble'])
        expect(deriveCombatStats(hero())).not.toHaveProperty('traits')
      }),
    )
  })
})
