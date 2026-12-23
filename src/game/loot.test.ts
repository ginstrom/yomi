import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../combat/rng.ts'
import { RUNE_IDS } from '../inventory/runes.ts'
import type { UnitId } from '../engine/battleEngine.ts'
import { ENCOUNTER_COUNTS, TROPHIES, banditCamp, basiliskLair, ogreCamp, wolfPack, wyvernRoost, youngDragon, elderWyrm, type FoeKind, type Trophy, type UnitKind } from './encounters.ts'
import { FAVOURED_CHANCE, FAVOURED_RUNES, hasCaster, lootRng, rollRunes, takeRunes, takeTrophies, trophiesFor, usableRunes } from './loot.ts'
import { rewardVictory } from './party.ts'
import { newGame } from './gameState.ts'
import { knownSpells } from '../character/perks.ts'
import { SOURCE_THREAT } from './worldMap.ts'

const scripted = (values: number[]) => () => values.shift() ?? 0
const seeds = Array.from({ length: 2000 }, (_, i) => i + 1)
const rolls = (threat: number, encounter: Parameters<typeof rollRunes>[1]) => seeds.map((s) => rollRunes(threat, encounter, lootRng(s)))
const share = (n: number) => n / seeds.length

describe('rune loot', () => {
  it('is deterministic and draws from a stream of its own', () => {
    expect(rollRunes(4, 'goblin_raid', lootRng(7))).toEqual(rollRunes(4, 'goblin_raid', lootRng(7)))
    const a = newGame(), b = newGame()
    expect(takeRunes(a, 5, 'troll_lair', 9)).toEqual(takeRunes(b, 5, 'troll_lair', 9))
    expect(a.runes).toEqual(b.runes)
    for (const seed of [1, 2, 3, 42]) {
      expect(lootRng(seed)()).not.toBe(mulberry32(seed)())
      expect(lootRng(seed)()).not.toBe(mulberry32(seed + 1)())
    }
  })

  it('yields nothing or a rank 1 rune about half the time at threats 1 to 3', () => {
    for (const threat of [1, 2, 3]) {
      const all = rolls(threat, 'goblin_raid')
      expect(all.every((r) => r.length <= 1 && r.every((k) => k.endsWith('1')))).toBe(true)
      expect(share(all.filter((r) => r.length === 1).length)).toBeGreaterThan(0.4)
      expect(share(all.filter((r) => r.length === 1).length)).toBeLessThan(0.6)
    }
  })

  it('yields one rune of rank 1 or 2 at threats 4 to 8, rank 1 about 70%', () => {
    for (const threat of [4, 5, 7, 8]) {
      const all = rolls(threat, 'goblin_raid')
      expect(all.every((r) => r.length === 1 && /[12]$/.test(r[0]))).toBe(true)
      const one = share(all.filter((r) => r[0].endsWith('1')).length)
      expect(one).toBeGreaterThan(0.64)
      expect(one).toBeLessThan(0.76)
    }
  })

  it('draws every kind, and favours a nest leader\'s element', () => {
    const kinds = new Set(rolls(4, 'goblin_raid').map((r) => r[0].replace(/\d$/, '')))
    expect(kinds.size).toBe(RUNE_IDS.length)
    const ember = share(rolls(4, 'salamander_pool').filter((r) => r[0].startsWith('ember')).length)
    expect(ember).toBeGreaterThan(0.5)
    expect(ember).toBeLessThan(0.6)
    const venom = share(rolls(5, 'spider_nest').filter((r) => r[0].startsWith('venom')).length)
    expect(venom).toBeGreaterThan(0.5)
    expect(venom).toBeLessThan(0.6)
    expect(FAVOURED_CHANCE).toBe(0.5)
  })

  it('draws in a fixed order', () => {
    expect(rollRunes(4, 'goblin_raid', scripted([0.35, 0.8]))).toEqual(['venom2'])
    expect(rollRunes(2, 'goblin_raid', scripted([0.9]))).toEqual([])
    expect(rollRunes(2, 'goblin_raid', scripted([0.1, 0.0]))).toEqual(['ember1'])
    expect(rollRunes(4, 'salamander_pool', scripted([0.2, 0.5]))).toEqual(['ember1'])
    expect(rollRunes(4, 'salamander_pool', scripted([0.9, 0.35, 0.8]))).toEqual(['venom2'])
  })

  it('draws exactly as before stage 9 at threats up to 8 (recorded before the far rows came)', () => {
    const recorded: Record<number, string> = {
      1: '324cfd6a02f8f3ccdef32c1e967c83cdb11385dc4626435278e2b620e59b5659',
      3: '324cfd6a02f8f3ccdef32c1e967c83cdb11385dc4626435278e2b620e59b5659',
      4: 'c170ff0af75ee6e4d8390e9806a83bddf9996cc59c6b963df920a30201f61a62',
      5: 'c170ff0af75ee6e4d8390e9806a83bddf9996cc59c6b963df920a30201f61a62',
      7: 'c170ff0af75ee6e4d8390e9806a83bddf9996cc59c6b963df920a30201f61a62',
      8: 'c170ff0af75ee6e4d8390e9806a83bddf9996cc59c6b963df920a30201f61a62',
    }
    for (const [threat, hash] of Object.entries(recorded)) {
      const out: string[] = []
      for (const encounter of ['goblin_raid', 'spider_nest', 'salamander_pool'] as const) {
        for (let s = 1; s <= 500; s++) {
          const base = lootRng(s)
          let draws = 0
          const rng = () => (draws++, base())
          out.push(`${encounter} ${s}: ${rollRunes(Number(threat), encounter, rng).join(',')} after ${draws}`)
        }
      }
      expect(createHash('sha256').update(out.join('\n')).digest('hex'), `threat ${threat}`).toBe(hash)
    }
  })

  it('yields one rune and a second at 50% at threats 9 to 13, each rank 2 at 60%, else 3', () => {
    for (const threat of [9, 13]) {
      // the second's chance first, then each rune's kind and rank
      expect(rollRunes(threat, 'goblin_raid', scripted([0.6, 0.35, 0.59]))).toEqual(['venom2'])
      expect(rollRunes(threat, 'goblin_raid', scripted([0.49, 0.35, 0.6, 0.0, 0.1]))).toEqual(['venom3', 'ember2'])
      const all = rolls(threat, 'goblin_raid')
      expect(all.every((r) => (r.length === 1 || r.length === 2) && r.every((k) => /[23]$/.test(k)))).toBe(true)
      expect(share(all.filter((r) => r.length === 2).length)).toBeGreaterThan(0.45)
      expect(share(all.filter((r) => r.length === 2).length)).toBeLessThan(0.55)
    }
  })

  it('yields two runes at threats 14 to 19, each rank 4 at 15%, 3 at 60%, else 2', () => {
    for (const threat of [14, 19]) {
      expect(rollRunes(threat, 'goblin_raid', scripted([0.35, 0.14, 0.0, 0.15]))).toEqual(['venom4', 'ember3'])
      expect(rollRunes(threat, 'goblin_raid', scripted([0.35, 0.74, 0.0, 0.75]))).toEqual(['venom3', 'ember2'])
      const ranks = rolls(threat, 'goblin_raid').flatMap((r) => (expect(r).toHaveLength(2), r.map((k) => k.slice(-1))))
      const of = (rank: string) => ranks.filter((k) => k === rank).length / ranks.length
      expect(of('4')).toBeGreaterThan(0.12)
      expect(of('4')).toBeLessThan(0.18)
      expect(of('3')).toBeGreaterThan(0.56)
      expect(of('3')).toBeLessThan(0.64)
    }
  })

  it('yields three runes at the Source\'s threat and above, each rank 3 at 50%, else 4', () => {
    for (const threat of [SOURCE_THREAT, SOURCE_THREAT + 1]) {
      expect(rollRunes(threat, 'source_guardians', scripted([0.35, 0.49, 0.0, 0.5, 0.95, 0.2]))).toEqual(['venom3', 'ember4', 'dawn3'])
      expect(rolls(threat, 'source_guardians').every((r) => r.length === 3 && r.every((k) => /[34]$/.test(k)))).toBe(true)
    }
  })

  it('favours a nest leader\'s element in the far rows too', () => {
    for (const threat of [9, 14, SOURCE_THREAT]) {
      const all = rolls(threat, 'spider_nest').flat()
      const venom = all.filter((k) => k.startsWith('venom')).length / all.length
      expect(venom).toBeGreaterThan(0.5)
      expect(venom).toBeLessThan(0.6)
    }
    expect(rollRunes(14, 'salamander_pool', scripted([0.2, 0.5, 0.9, 0.35, 0.5]))).toEqual(['ember3', 'venom3'])
  })

  it('favours venom at a Wyvern Roost, across its band (stage 11 step 09), and no element at ring 7\'s nests', () => {
    expect(FAVOURED_RUNES).toEqual({ salamander_pool: 'ember', spider_nest: 'venom', wyvern_roost: 'venom', cinder_roost: 'venom', deepcrag_roost: 'venom', basilisk_lair: 'rime', blight_cult: 'storm', young_dragon: 'ember', blight_lich_court: 'storm', elder_wyrm: 'ember' })
    for (const threat of [9, 12]) {
      const all = rolls(threat, 'wyvern_roost').flat()
      const venom = all.filter((k) => k.startsWith('venom')).length / all.length
      expect(venom).toBeGreaterThan(0.5)
      expect(venom).toBeLessThan(0.6)
    }
    for (const id of ['wolf_pack', 'worg_riders', 'ogre_camp'] as const) expect(FAVOURED_RUNES[id]).toBeUndefined()
  })

  it('favours rime at a Basilisk Lair, across its band (stage 11 step 10), and no element at the barrow or the steading', () => {
    for (const threat of [11, 14]) {
      const all = rolls(threat, 'basilisk_lair').flat()
      const rime = all.filter((k) => k.startsWith('rime')).length / all.length
      expect(rime).toBeGreaterThan(0.5)
      expect(rime).toBeLessThan(0.6)
    }
    for (const id of ['barrow_wights', 'hill_giant_steading'] as const) expect(FAVOURED_RUNES[id]).toBeUndefined()
  })

  it('favours storm at a Blight Cult and ember at a Dragon Lair, across their bands (stage 11 step 11), and no element at the Golem Ruin', () => {
    for (const [id, rune, threats] of [['blight_cult', 'storm', [14, 18]], ['young_dragon', 'ember', [15, 18]]] as const) {
      for (const threat of threats) {
        const all = rolls(threat, id).flat()
        const share = all.filter((k) => k.startsWith(rune)).length / all.length
        expect(share, `${id} ${threat}`).toBeGreaterThan(0.5)
        expect(share, `${id} ${threat}`).toBeLessThan(0.6)
      }
    }
    expect(FAVOURED_RUNES.golem_ruin).toBeUndefined()
  })

  it('puts the runes in the pouch on top of what it held', () => {
    const game = newGame()
    game.runes = { venom2: 1 }
    let found = takeRunes(game, 4, 'goblin_raid', 1)
    for (let seed = 2; found[0] !== 'venom2'; seed++) found = takeRunes(game, 4, 'goblin_raid', seed)
    expect(game.runes.venom2).toBeGreaterThanOrEqual(2)
  })
})

describe('trophies', () => {
  const table: Partial<Record<FoeKind, Trophy>> = { troll: { material: 'wyvern_hide', amount: 3 }, salamander: { material: 'drake_scale', amount: 6 } }

  it('sums each foe its kind\'s trophy from a table, a hero and a kind without one giving nothing', () => {
    expect(trophiesFor(['troll'], table)).toEqual({ wyvern_hide: 3 })
    expect(trophiesFor(['troll', 'troll', 'salamander', 'goblin', 'warrior'], table)).toEqual({ wyvern_hide: 6, drake_scale: 6 })
    expect(trophiesFor(['warrior', 'goblin'], table)).toEqual({})
    expect(trophiesFor(['troll', 'salamander'], {})).toEqual({})
  })

  it('adds the foes\' trophies to the stock and returns them, drawing nothing', () => {
    const game = newGame(undefined, null, 1)
    game.world.stock = { gold: 5, wyvern_hide: 1 }
    const rng = JSON.stringify(game.world)
    const kinds: Record<UnitId, UnitKind> = { hero_0: 'warrior', foe_0: 'troll', foe_1: 'troll', foe_2: 'goblin' }
    expect(takeTrophies(game, kinds, table)).toEqual({ wyvern_hide: 6 })
    expect(game.world.stock).toEqual({ gold: 5, wyvern_hide: 7 })
    expect(JSON.stringify({ ...game.world, stock: { gold: 5, wyvern_hide: 1 } })).toBe(rng)
  })

  it('holds the trophies of rings 7, 9, 12, 15 and 18: wolfhide, one a Wolf and one a Worg Rider; wyvern hide, three a Wyvern; basilisk scale, three a Basilisk; drake scale, six a Young Dragon and ten an Elder Wyrm (gear §4.3; stage 11 steps 08 to 12)', () => {
    expect(TROPHIES).toEqual({
      wolf: { material: 'wolfhide', amount: 1 },
      worg_rider: { material: 'wolfhide', amount: 1 },
      wyvern: { material: 'wyvern_hide', amount: 3 },
      basilisk: { material: 'basilisk_scale', amount: 3 },
      young_dragon: { material: 'drake_scale', amount: 6 },
      elder_wyrm: { material: 'drake_scale', amount: 10 },
    })
  })

  it('adds three wyvern hide for each wyvern of a won Wyvern Roost to the stock', () => {
    expect(trophiesFor(['wyvern', 'wyvern', 'warrior'])).toEqual({ wyvern_hide: 6 })
    const game = newGame(undefined, null, 1)
    game.world.stock.wyvern_hide = 1
    const roost = wyvernRoost([], 12)
    expect(takeTrophies(game, roost.kinds)).toEqual({ wyvern_hide: 3 * ENCOUNTER_COUNTS.wyvern_roost[3] })
    expect(game.world.stock.wyvern_hide).toBe(1 + 3 * ENCOUNTER_COUNTS.wyvern_roost[3])
  })

  it('adds three basilisk scale for each basilisk of a won Basilisk Lair to the stock; its ogres, a wight and a giant leave none', () => {
    expect(trophiesFor(['basilisk', 'basilisk', 'ogre', 'warrior'])).toEqual({ basilisk_scale: 6 })
    expect(trophiesFor(['barrow_wight', 'hill_giant', 'ogre'])).toEqual({})
    const game = newGame(undefined, null, 1)
    const lair = basiliskLair([], 12)
    const basilisks = Object.values(lair.kinds).filter((kind) => kind === 'basilisk').length
    expect(basilisks).toBe(2)
    expect(takeTrophies(game, lair.kinds)).toEqual({ basilisk_scale: 6 })
    expect(game.world.stock.basilisk_scale).toBe(6)
  })

  it('adds six drake scale for the Young Dragon of a won Dragon Lair, and its wyverns\' hides, to the stock; a golem and a cultist leave none', () => {
    expect(trophiesFor(['young_dragon', 'warrior'])).toEqual({ drake_scale: 6 })
    expect(trophiesFor(['stone_golem', 'blight_cultist', 'barrow_wight'])).toEqual({})
    const game = newGame(undefined, null, 1)
    const lair = youngDragon([], 15)
    const wyverns = Object.values(lair.kinds).filter((kind) => kind === 'wyvern').length
    expect(takeTrophies(game, lair.kinds)).toEqual({ drake_scale: 6, ...(wyverns ? { wyvern_hide: 3 * wyverns } : {}) })
    expect(game.world.stock.drake_scale).toBe(6)
  })

  it('favours storm at a Blight Lich\'s Court and ember at an Elder Wyrm\'s lair, across their bands (stage 11 step 12)', () => {
    for (const [id, rune, threats] of [['blight_lich_court', 'storm', [17, 20]], ['elder_wyrm', 'ember', [18, 20]]] as const) {
      for (const threat of threats) {
        const all = rolls(threat, id).flat()
        const share = all.filter((k) => k.startsWith(rune)).length / all.length
        expect(share, `${id} ${threat}`).toBeGreaterThan(0.5)
        expect(share, `${id} ${threat}`).toBeLessThan(0.6)
      }
    }
  })

  it('adds ten drake scale for the Elder Wyrm of a won lair and six for each young dragon of its brood; a lich leaves none', () => {
    expect(trophiesFor(['elder_wyrm', 'young_dragon', 'young_dragon'])).toEqual({ drake_scale: 22 })
    expect(trophiesFor(['blight_lich', 'blight_cultist', 'barrow_wight'])).toEqual({})
    for (const threat of [18, 20]) {
      const game = newGame(undefined, null, 1)
      const lair = elderWyrm([], threat)
      const drakes = Object.values(lair.kinds).filter((kind) => kind === 'young_dragon').length
      expect(drakes, `${threat}`).toBeGreaterThan(0)
      expect(takeTrophies(game, lair.kinds)).toEqual({ drake_scale: 10 + 6 * drakes })
      expect(game.world.stock.drake_scale).toBe(10 + 6 * drakes)
    }
  })

  it('adds a wolfhide for each wolf of a won Wolf Pack, and for each wolf and rider of an Ogre Camp, to the stock', () => {
    const game = newGame(undefined, null, 1)
    const pack = wolfPack([], 9)
    expect(takeTrophies(game, pack.kinds)).toEqual({ wolfhide: ENCOUNTER_COUNTS.wolf_pack[3] })
    expect(game.world.stock.wolfhide).toBe(ENCOUNTER_COUNTS.wolf_pack[3])
    const camp = Object.values(ogreCamp([], 10).kinds)
    expect(trophiesFor(camp)).toEqual({ wolfhide: camp.filter((kind) => kind !== 'ogre').length })
  })

  it('takes nothing from a won Bandit Camp, nor from an Ogre', () => {
    const game = newGame(undefined, null, 1)
    const before = JSON.stringify(game)
    expect(takeTrophies(game, banditCamp([], 7).kinds)).toEqual({})
    expect(takeTrophies(game, { foe_0: 'troll', foe_1: 'bandit_brute', foe_2: 'ogre' })).toEqual({})
    expect(JSON.stringify(game)).toBe(before)
  })
})

describe('hasCaster', () => {
  it('is true with the ready-made party, whose mage knows a spell', () => {
    const game = newGame()
    expect(game.parties[0].members.some((hero) => knownSpells(hero).length > 0)).toBe(true)
    expect(hasCaster(game)).toBe(true)
  })

  it('is true with only a reserve caster, and false with no spell-knower in the parties or reserves', () => {
    const game = newGame()
    const caster = game.parties[0].members.find((hero) => knownSpells(hero).length > 0)!
    const others = game.parties[0].members.filter((hero) => hero !== caster)
    const casterless = others.filter((hero) => knownSpells(hero).length === 0)
    expect(casterless).toEqual(others)
    game.parties[0].members = casterless
    expect(hasCaster(game)).toBe(false)
    game.reserves = [caster]
    expect(hasCaster(game)).toBe(true)
    game.reserves = []
    expect(hasCaster(game)).toBe(false)
  })
})

describe('runes matched to the company (stage 13, S13-R4, S13-A4)', () => {
  const casterless = () => {
    const game = newGame()
    game.parties[0].members = game.parties[0].members.filter((hero) => knownSpells(hero).length === 0)
    return game
  }
  const encounters = ['goblin_raid', 'salamander_pool', 'spider_nest', 'blight_cult', 'elder_wyrm'] as const

  it('rolls with every kind exactly as with no kinds given, at every row, favoured or not', () => {
    for (const threat of [2, 4, 10, 15, SOURCE_THREAT]) {
      for (const encounter of encounters) {
        for (let s = 1; s <= 200; s++) {
          expect(rollRunes(threat, encounter, lootRng(s), RUNE_IDS), `${threat} ${encounter} ${s}`).toEqual(rollRunes(threat, encounter, lootRng(s)))
        }
      }
    }
  })

  it('draws the loot stream the same number of times without Mind as with it', () => {
    const noMind = RUNE_IDS.filter((id) => id !== 'mind')
    for (const threat of [2, 4, 10, 15, SOURCE_THREAT]) {
      for (const encounter of encounters) {
        for (let s = 1; s <= 200; s++) {
          const all = lootRng(s), some = lootRng(s)
          rollRunes(threat, encounter, all, RUNE_IDS)
          rollRunes(threat, encounter, some, noMind)
          expect(some(), `${threat} ${encounter} ${s}`).toBe(all())
        }
      }
    }
  })

  it('leaves Mind out of the usable kinds only while no hero of the company knows a spell; a reserve mage counts', () => {
    expect(usableRunes(newGame())).toEqual(RUNE_IDS)
    const game = newGame()
    const caster = game.parties[0].members.find((hero) => knownSpells(hero).length > 0)!
    game.parties[0].members = game.parties[0].members.filter((hero) => hero !== caster)
    expect(usableRunes(game)).toEqual(RUNE_IDS.filter((id) => id !== 'mind'))
    game.reserves = [caster]
    expect(usableRunes(game)).toEqual(RUNE_IDS)
  })

  it('never gives a company with no spell-knower a Mind rune over 10,000 rolls, and gives every other kind', () => {
    const game = casterless()
    expect(hasCaster(game)).toBe(false)
    const kinds = new Set<string>()
    for (let s = 1; s <= 10_000; s++) {
      for (const key of takeRunes(game, [2, 4, 10, 15, SOURCE_THREAT][s % 5], encounters[s % encounters.length], s)) kinds.add(key.replace(/\d$/, ''))
    }
    expect(kinds.has('mind')).toBe(false)
    expect([...kinds].sort()).toEqual(RUNE_IDS.filter((id) => id !== 'mind').sort())
    expect(Object.keys(game.runes).some((key) => key.startsWith('mind'))).toBe(false)
  })

  it('rolls without Mind once the only caster has fallen and been buried (decision 4: the roll is after rewardVictory)', () => {
    const game = newGame()
    const party = game.parties[0]
    const caster = party.members.find((hero) => knownSpells(hero).length > 0)!
    caster.hp = 0
    expect(hasCaster(game)).toBe(true)
    rewardVictory(party.members, 10, party.baggage)
    expect(party.members).not.toContain(caster)
    expect(usableRunes(game)).not.toContain('mind')
    for (let s = 1; s <= 2000; s++) expect(takeRunes(game, 4, 'goblin_raid', s).some((key) => key.startsWith('mind'))).toBe(false)
  })
})
