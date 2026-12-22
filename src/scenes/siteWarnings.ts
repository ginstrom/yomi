import type { Rescue } from '../game/siteWarnings.ts'
import { YIELD_DAYS } from '../game/territory.ts'

export function duration(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

export function returnLines(walks: Rescue['walks'], days: number): string[] {
  return walks.map(walk => {
    const name = walks.length === 1 ? 'Your party' : walk.name
    if (walk.days === null) return `${name} can’t travel there now.`
    if (walk.days === 0) return `${name} is here.`
    const spare = days - walk.days
    const timing = spare < 0 ? `${duration(-spare)} late` : spare === 0 ? 'leave now' : `${duration(spare)} spare`
    return `${name} needs ${duration(walk.days)} (${timing}).`
  })
}

export function threatMessage(name: string, days: number, rescue?: Rescue): string {
  const alert = rescue?.reminder ? `Time is short at ${name}.` : `${name} is under threat.`
  const estimate = `${alert} It could fall in about ${duration(days)} at this rate.`
  if (!rescue) return estimate
  const { building, yield: { amount, material }, walks } = rescue
  const stakes = `You’d lose ${building ? 'the ' + building + ' and ' : ''}up to ${amount} ${material} every ${YIELD_DAYS} days.`
  return [estimate, ...returnLines(walks, days), stakes].join(' ')
}
