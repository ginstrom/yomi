import { describe, expect, it } from 'vitest'
import { clampHp, createWarrior, maxHp, maxMana } from '../character/character.ts'
import { levelUp } from '../character/progression.ts'
import { campDay, rest } from './camp.ts'
import { newGame } from './gameState.ts'
import { DRESSING_SHARE, REST_SHARE, infirmaryEffect, naturalHealing, raiseInfirmary, restHealing } from './infirmary.ts'

/** A new game at home, the soldier at 1 hit point and the mage's mana spent. */
function wounded(infirmary: number) {
  const game = newGame(undefined, null, 1, 'Hearthold')
  game.world.infirmary = infirmary
  game.parties[0].members[0].hp = 1
  game.parties[0].members[2].mana = 0
  return game
}

describe('the infirmary', () => {
  it('heals a day at the encampment by its level: 1, a third, all', () => {
    for (const [level, expected] of [
      [0, (max: number) => 1 + Math.ceil(max / REST_SHARE)],
      [1, (max: number) => 1 + Math.ceil(max / 3)],
      [2, (max: number) => max],
    ] as const) {
      const game = wounded(level)
      const soldier = game.parties[0].members[0]
      campDay(game, game.parties[0])
      expect(soldier.hp, `level ${level}`).toBe(expected(maxHp(soldier)))
      expect(game.parties[0].members[2].mana).toBe(maxMana(game.parties[0].members[2]))
    }
  })

  it('dresses wounds in the field only at its top level', () => {
    for (const [level, healed] of [
      [2, (max: number) => Math.ceil(max / REST_SHARE)],
      [3, (max: number) => Math.ceil(max / DRESSING_SHARE)],
    ] as const) {
      const game = wounded(level)
      const max = maxHp(game.parties[0].members[0])
      game.parties[0].position = { q: game.parties[0].position.q + 1, r: game.parties[0].position.r }
      expect(restHealing(game.world, game.parties[0], game.parties[0].members[0])).toBe(healed(max))
      campDay(game, game.parties[0])
      expect(game.parties[0].members[0].hp).toBe(1 + healed(max))
      expect(game.parties[0].members[2].mana).toBe(maxMana(game.parties[0].members[2]))
    }
  })

  it('heals a tenth in the field, a fifth with dressings, a third at home with level 1, all with level 2 (S13-A6)', () => {
    // Aldric, the ready-made fighter, at level 10: 89 hit points, derived from his level and nodes.
    const game = newGame(undefined, null, 1, 'Hearthold')
    const party = game.parties[0]
    const hero = party.members[0]
    while (hero.level < 10) levelUp(hero)
    expect(maxHp(hero)).toBe(89)
    const away = { ...party, position: { q: party.position.q + 1, r: party.position.r } }
    const heal = (level: number, at: typeof party) => {
      game.world.infirmary = level
      return restHealing(game.world, at, hero)
    }
    expect(naturalHealing(hero)).toBe(9)
    expect([heal(0, away), heal(2, away), heal(3, away)]).toEqual([9, 9, 18])
    expect([heal(0, party), heal(1, party), heal(2, party), heal(3, party)]).toEqual([9, 30, 89, 89])
  })

  it('heals a 5-hit-point hero 1 a day, by rest or dressings', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    const party = game.parties[0]
    const frail = createWarrior('Frail')
    // A cursed ring takes the maximum down to exactly 5: the maximum is still derived, and the worn gear's change ends with clampHp.
    const before = maxHp(frail)
    frail.equipment.ring1 = { id: 'cursed', name: 'Cursed ring', slot: 'ring1', description: '', icon: 'ring', stats: { maxHp: 5 - before } }
    clampHp(frail, before)
    expect([maxHp(frail), frail.hp]).toEqual([5, 5])
    frail.hp = 3
    const away = { ...party, position: { q: party.position.q + 1, r: party.position.r } }
    expect(naturalHealing(frail)).toBe(1)
    game.world.infirmary = 3
    expect(restHealing(game.world, away, frail)).toBe(1)
    away.members = [frail]
    expect(rest(game.world, away)).toBe(1)
    expect(frail.hp).toBe(4)
  })

  it('words its top level as the share', () => {
    expect(infirmaryEffect(3, 'Hearthold')).toBe(
      "A day camped at Hearthold heals fully, and elsewhere field dressings heal a fifth of each member's hit points a day.",
    )
  })

  it('is built and raised at the encampment for the stock', () => {
    const game = newGame(undefined, null, 1, 'Hearthold')
    expect(raiseInfirmary(game, game.parties[0])).toMatch(/costs 20 gold, 10 timber/)
    game.world.stock = { gold: 20, timber: 10 }
    expect(raiseInfirmary(game, game.parties[0])).toBeNull()
    expect([game.world.infirmary, game.world.stock.gold]).toEqual([1, 0])
  })
})
