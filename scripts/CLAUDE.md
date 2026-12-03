# The simulator and the balance

Loaded when working in `scripts/`: `simulate.ts` plays whole battles and campaigns headlessly (the same `BattleEngine` as the game) and `narration.ts` is the narration tool. The full detail (the campaign's policy errand by errand, guards and the hall, buying and runecraft, every statistic printed, `CampaignRecord`'s fields) is in `docs/reference/simulator.md`.

- The bands are the user's; never change them. They are in `.claude/skills/yomi-balance/bands.md`.
- Run one simulation at a time; its output goes under `logs/`. Flags and campaigns: `.claude/skills/yomi-balance/running.md`.
- `scripts/simulate.test.ts` holds a hash of the first 5 campaigns' events, so a change that moves play fails it; re-record it only when play is meant to move (`.claude/skills/yomi-balance/guards.md`).
- The campaign policy is one ordered list (stage 12, C4): the home visit is hall and recruits, guards, selling, the forge first from a level 4 workshop, the buildings (the post to tier 2 buying its materials short, `buyAndRaise`; then every hero's tier up, `tierUpGear`, stage 14; the rest from the stock, the workshop before the post), forging again, tiers 1–2 bought, the buildings again with buying, the workshop first (stage 13 trial B, stage 14 W1), then tempering, runes (exchanged for empty sockets first, stage 13), crafts and the shrine (`visitFacilities`' doc comment); the vanguard goes home on the hall or forge errand, and walks to meet a guard that is walking to meet it (`decide`'s start, stage 12 step 06). With no nest at its level and the Source far, `nextTarget` takes the lowest threat left (stage 12 step 07; never with `--near-source`).
- What a tuner needs to know: `.claude/skills/yomi-balance/levers.md`.
