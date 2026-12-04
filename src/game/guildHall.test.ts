import { describe, expect, it, vi } from 'vitest'
import { maxHp, maxMana } from '../character/character.ts'
import { canAdvance, levelUp } from '../character/progression.ts'
import { newExpedition } from './expedition.ts'
import { newGame, type GameState } from './gameState.ts'
import {
  GUILD_HALL_LEVELS,
  RECRUITS_SHOWN,
  RECRUIT_POOL,
  MAX_GUILD_HALL_LEVEL,
  MAX_RESERVES,
  SEASONED_GAP,
  SEASONED_HALL,
  atGuildHall,
  availablePrerolls,
  company,
  companyLimit,
  homeParties,
  homeParty,
  maxParties,
  partyLimit,
  randomRecruit,
  recordFallen,
  recruit,
  recruitLevel,
  recruitRefusal,
  swap,
  toParty,
  toReserves,
  upgradeCost,
  upgradeGuildHall,
} from './guildHall.ts'
import { HALL_RECRUITS, PREROLLS } from './party.ts'
import { draftCharacter, draftProblems } from '../character/creation.ts'
import { earlyHex } from './worldMap.ts'

const GARRICK = PREROLLS[3].draft

/** A new game at Oakvale with gold and iron enough for anything. */
function atHome(): GameState {
  const game = newGame(undefined, null, 1)
  game.world.stock = { gold: 200, iron: 100 }
  return game
}

describe('the guild hall', () => {
  it('is open only at Oakvale, while the game goes on', () => {
    const game = atHome()
    expect(atGuildHall(game.world, game.parties[0])).toBe(true)
    game.parties[0].position = earlyHex(11, 19)
    expect(atGuildHall(game.world, game.parties[0])).toBe(false)
    expect(upgradeGuildHall(game, game.parties[0])).toMatch(/Oakvale/)
    expect(recruit(game, game.parties[0], GARRICK)).toMatch(/Oakvale/)
    expect(toReserves(game, game.parties[0], 0)).toMatch(/Oakvale/)
  })

  it('sets the party limit by its level, raised for the stock to 4 and then 5', () => {
    const game = atHome()
    expect(partyLimit(game.world)).toBe(3)
    expect(upgradeCost(game.world)).toEqual(GUILD_HALL_LEVELS[1].cost)
    expect(upgradeGuildHall(game, game.parties[0])).toBeNull()
    expect([game.world.guildHall, partyLimit(game.world)]).toEqual([2, 4])
    expect(game.world.stock).toEqual({ gold: 170, iron: 85 })
    expect(upgradeGuildHall(game, game.parties[0])).toBeNull()
    expect(partyLimit(game.world)).toBe(5)
    expect(upgradeCost(game.world)).toEqual(GUILD_HALL_LEVELS[3].cost)
  })

  it('refuses an upgrade the stock cannot pay for, spending nothing', () => {
    const game = atHome()
    game.world.stock = { gold: 29, iron: 15 }
    expect(upgradeGuildHall(game, game.parties[0])).toMatch(/30 gold, 15 iron/)
    expect(game.world.guildHall).toBe(1)
    expect(game.world.stock).toEqual({ gold: 29, iron: 15 })
  })
})

describe('recruiting', () => {
  it('hires a pre-roll into the reserves for the stock, and offers only those not in the company', () => {
    const game = atHome()
    expect(availablePrerolls(game).map((p) => p.draft.name)).toEqual(['Garrick', 'Durgan', 'Maren', 'Sable', 'Kord'])
    expect(recruit(game, game.parties[0], GARRICK)).toBeNull()
    expect(game.reserves.map((hero) => hero.name)).toEqual(['Garrick'])
    expect(game.world.stock.gold).toBe(190)
    expect(availablePrerolls(game).map((p) => p.draft.name)).toEqual(['Durgan', 'Maren', 'Sable', 'Kord'])
    expect(recruit(game, game.parties[0], GARRICK)).toMatch(/already in the company/)
  })

  it('joins at the hall’s level whatever the party’s lowest, with its points to spend', () => {
    const game = atHome()
    game.world.guildHall = 3
    for (const member of game.parties[0].members) while (member.level < 5) levelUp(member)
    game.parties[0].members[0].level = 1
    expect(recruitLevel(game)).toBe(3)
    recruit(game, game.parties[0], GARRICK)
    const [garrick] = game.reserves
    expect(garrick.level).toBe(3)
    expect(garrick.xp).toBe(0)
    expect(canAdvance(garrick)).toBe(true)
    expect(garrick.hp).toBe(maxHp(garrick))

    const first = atHome()
    expect(recruitLevel(first)).toBe(1)
    first.world.guildHall = 5
    expect(recruitLevel(first)).toBe(5)
  })

  it('from hall level 4 joins two levels below the company’s best hero, or at the hall’s level if higher', () => {
    expect([SEASONED_HALL, SEASONED_GAP]).toEqual([4, 2])
    const game = atHome()
    const [best] = game.parties[0].members
    while (best.level < 12) levelUp(best)
    game.world.guildHall = 3
    expect(recruitLevel(game)).toBe(3)
    expect(recruitLevel(game, 4)).toBe(10)
    expect(game.world.guildHall).toBe(3)
    game.world.guildHall = 4
    expect(recruitLevel(game)).toBe(10)

    const low = atHome()
    for (const member of low.parties[0].members) while (member.level < 6) levelUp(member)
    low.world.guildHall = 5
    expect(recruitLevel(low)).toBe(5)
  })

  it('counts every party’s heroes and the reserves toward the company’s best, leaving the recruit its points', () => {
    const game = atHome()
    game.world.guildHall = 4
    const [first, second] = game.parties[0].members.splice(0, 2)
    game.parties.push(newExpedition([first], game.parties[0].position, 'party_2', 'Second Company'))
    while (first.level < 11) levelUp(first)
    expect(recruitLevel(game)).toBe(9)
    game.reserves.push(second)
    while (second.level < 12) levelUp(second)
    expect(recruitLevel(game)).toBe(10)
    expect(recruit(game, game.parties[0], GARRICK)).toBeNull()
    const garrick = game.reserves.at(-1)!
    expect(garrick.level).toBe(10)
    expect(garrick.xp).toBe(0)
    expect(canAdvance(garrick)).toBe(true)
  })

  it('is refused when the reserves are full or the stock short', () => {
    const game = atHome()
    for (let i = 0; i < MAX_RESERVES; i++) expect(recruit(game, game.parties[0], { ...GARRICK, name: `Garrick${i}` })).toBeNull()
    expect(recruitRefusal(game, game.parties[0])).toMatch(/no more than 4/)
    const poor = atHome()
    poor.world.stock = { gold: 9 }
    expect(recruit(poor, poor.parties[0], GARRICK)).toMatch(/10 gold/)
    expect(poor.reserves).toEqual([])
  })
})

describe('the roster', () => {
  it('moves members between the party and the reserves, within the limit, never emptying the party', () => {
    const game = atHome()
    recruit(game, game.parties[0], GARRICK)
    expect(toParty(game, game.parties[0], 0)).toMatch(/party is full/)
    expect(toReserves(game, game.parties[0], 2)).toBeNull()
    expect(game.parties[0].members.map((m) => m.name)).toEqual(['Aldric', 'Brenna'])
    expect(game.reserves.map((m) => m.name)).toEqual(['Garrick', 'Delwyn'])
    expect(toParty(game, game.parties[0], 0)).toBeNull()
    expect(game.parties[0].members.map((m) => m.name)).toEqual(['Aldric', 'Brenna', 'Garrick'])
    expect(toReserves(game, game.parties[0], 0)).toBeNull()
    expect(toReserves(game, game.parties[0], 0)).toBeNull()
    expect(toReserves(game, game.parties[0], 0)).toMatch(/empty/)
  })

  it('swaps a member for a reserve in its place, the reserve rested', () => {
    const game = atHome()
    recruit(game, game.parties[0], GARRICK)
    const [garrick] = game.reserves
    garrick.hp = 1
    garrick.mana = 0
    const brenna = game.parties[0].members[1]
    expect(swap(game, game.parties[0], 1, 0)).toBeNull()
    expect(game.parties[0].members[1]).toBe(garrick)
    expect(game.reserves[0]).toBe(brenna)
    expect([garrick.hp, garrick.mana]).toEqual([maxHp(garrick), maxMana(garrick)])
  })
})

describe('the guild hall’s five levels', () => {
  it('sets the party limit, the parties and the company by level', () => {
    const rows = GUILD_HALL_LEVELS.map((_, i) => {
      const game = atHome()
      game.world.guildHall = i + 1
      return [partyLimit(game.world), maxParties(game.world), companyLimit(game.world)]
    })
    expect(rows).toEqual([[3, 1, 7], [4, 1, 8], [5, 1, 9], [5, 2, 14], [5, 3, 18]])
    expect(MAX_GUILD_HALL_LEVEL).toBe(5)
  })

  it('is raised to 5 for the stock, then refused', () => {
    const game = atHome()
    game.world.stock = { gold: 500, iron: 200, stone: 50, silver: 50 }
    for (let level = 2; level <= 5; level++) expect(upgradeGuildHall(game, game.parties[0])).toBeNull()
    expect(game.world.guildHall).toBe(5)
    expect(game.world.stock).toEqual({ gold: 500 - 30 - 60 - 120 - 200, iron: 200 - 15 - 30 - 40, stone: 10, silver: 20 })
    expect(upgradeGuildHall(game, game.parties[0])).toMatch(/as large/)
  })

  it('refuses a recruit when the company holds as many as the hall allows', () => {
    const game = atHome()
    const [first] = game.parties[0].members
    for (let i = 0; company(game).length < companyLimit(game.world); i++) game.parties[0].members.push({ ...structuredClone(first), name: `Pad${i}` })
    expect(company(game).length).toBe(7)
    expect(recruitRefusal(game, game.parties[0])).toMatch(/level 1 keeps no more than 7/)
    expect(recruit(game, game.parties[0], GARRICK)).toMatch(/no more than 7/)
    game.world.guildHall = 4
    expect(recruitRefusal(game, game.parties[0])).toBeNull()
  })
})

describe('the parties at home', () => {
  it('lists the parties at the encampment and picks the one the encampment acts for', () => {
    const game = atHome()
    const second = newExpedition([structuredClone(game.parties[0].members[0])], { ...game.parties[0].position }, 'party_2', 'Second Company')
    game.parties.push(second)
    expect(homeParties(game).map((p) => p.id)).toEqual(['party_1', 'party_2'])
    expect(homeParty(game, 'party_2')).toBe(second)
    expect(homeParty(game)).toBe(game.parties[0])
    second.position = earlyHex(11, 19)
    expect(homeParty(game, 'party_2')).toBe(game.parties[0])
    game.parties[0].position = earlyHex(11, 19)
    expect(homeParty(game, 'party_1')).toBeNull()
    expect(homeParties(game)).toEqual([])
  })

  it('names the materials the trading post sells when the stock is short of them', () => {
    const game = atHome()
    game.world.guildHall = 4
    game.world.stock = { gold: 200, silver: 30 }
    expect(upgradeGuildHall(game, game.parties[0])).toBe('The next level costs 200 gold, 30 silver, 20 stone, more than the stock holds. The trading post sells stone at 3 gold a unit.')
    game.world.stock = { gold: 200 }
    expect(upgradeGuildHall(game, game.parties[0])).toBe('The next level costs 200 gold, 30 silver, 20 stone, more than the stock holds. The trading post sells silver and stone at 3 gold a unit.')
    game.world.stock = { gold: 199, silver: 30, stone: 20 }
    expect(upgradeGuildHall(game, game.parties[0])).toBe('The next level costs 200 gold, 30 silver, 20 stone, more than the stock holds.')
  })
})

describe('the recruit pool', () => {
  const names = (list: readonly { draft: { name: string } }[]) => list.map((p) => p.draft.name)
  const withFallen = (fallen: string[]) => Object.assign(atHome(), { fallen })

  it('is the 4 pre-rolls and 4 hall recruits, shown 5 at a time', () => {
    expect(RECRUIT_POOL).toEqual([...PREROLLS, ...HALL_RECRUITS])
    expect([RECRUIT_POOL.length, RECRUITS_SHOWN]).toEqual([8, 5])
    expect(names(PREROLLS)).toEqual(['Aldric', 'Brenna', 'Delwyn', 'Garrick'])
  })

  it('has four new drafts with no problems, and names, faces and roles distinct across all 8', () => {
    expect(HALL_RECRUITS).toHaveLength(4)
    for (const { draft } of HALL_RECRUITS) {
      expect(draftProblems(draft, names(RECRUIT_POOL).filter((n) => n !== draft.name))).toEqual([])
      const member = draftCharacter(draft)
      expect([member.skillPoints, member.perkPoints]).toEqual([0, 0])
    }
    expect(new Set(names(RECRUIT_POOL)).size).toBe(8)
    expect(new Set(RECRUIT_POOL.map((p) => p.draft.portrait)).size).toBe(8)
    expect(new Set(RECRUIT_POOL.map((p) => p.role)).size).toBe(8)
  })

  it('offers the pool less the company, and less the fallen', () => {
    const game = withFallen(['Kord'])
    expect(names(availablePrerolls(game))).toEqual(['Garrick', 'Durgan', 'Maren', 'Sable'])
  })

  it('offers a fallen name again once the rest of the pool is spent, still never the company', () => {
    const game = withFallen(['Garrick', 'Durgan', 'Maren', 'Sable', 'Kord'])
    expect(names(availablePrerolls(game))).toEqual(['Garrick', 'Durgan', 'Maren', 'Sable', 'Kord'])
    game.reserves.push(draftCharacter(HALL_RECRUITS[0].draft))
    expect(names(availablePrerolls(game))).not.toContain('Durgan')
  })

  it('records the dead oldest first without a name twice, and caps at the pool size', () => {
    const game = atHome()
    const hero = (name: string) => draftCharacter({ ...PREROLLS[0].draft, name })
    recordFallen(game, [hero('A'), hero('B'), hero('A')])
    expect(game.fallen).toEqual(['A', 'B'])
    recordFallen(game, ['C', 'D', 'E', 'F', 'G', 'H', 'I'].map(hero))
    expect(game.fallen).toEqual(['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'])
  })

  it('draws a random recruit from the state alone, null when nobody is left', () => {
    const game = atHome()
    const first = randomRecruit(game)
    expect(first).not.toBeNull()
    expect(names(availablePrerolls(game))).toContain(first!.draft.name)
    expect(randomRecruit(game)).toBe(first)
    for (let turn = 1; turn < 40; turn++) {
      game.world.turn = turn
      expect(names(availablePrerolls(game))).toContain(randomRecruit(game)!.draft.name)
    }
    const spent = atHome()
    for (const preroll of RECRUIT_POOL) spent.reserves.push(draftCharacter(preroll.draft))
    expect(randomRecruit(spent)).toBeNull()
  })

  it('moves no stream of the game: it never calls Math.random and leaves the state as it was', () => {
    const game = atHome()
    const before = JSON.stringify(game)
    const random = vi.spyOn(Math, 'random')
    randomRecruit(game)
    expect(random).not.toHaveBeenCalled()
    random.mockRestore()
    expect(JSON.stringify(game)).toBe(before)
  })
})
