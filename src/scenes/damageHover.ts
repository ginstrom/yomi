import { DAMAGE_LINE_FROM, DAMAGE_LINE_STEP, levelDamage } from '../character/character.ts'

/** The lines the Character tab's tooltip shows over the `Damage:` line: what the level adds (when it adds any), then the rule. */
export function damageHoverLines(level: number): string[] {
  const bonus = levelDamage(level)
  const every = DAMAGE_LINE_STEP === 2 ? 'second level' : `${DAMAGE_LINE_STEP} levels`
  return [
    ...(bonus > 0 ? [`+${bonus} from level`] : []),
    `From level ${DAMAGE_LINE_FROM + DAMAGE_LINE_STEP}, weapon blows do 1 more damage, and 1 more every ${every}.`,
  ]
}
