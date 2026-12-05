# Step 06: Manual, screenshots and final pass

[Index](index.md) · [Design](../../designs/town-party-shop.md) §6, §7 (Docs)

Suggested tier: **sonnet** (documentation and screenshot routine; the judgement is reading the images). Touches scenes: only `e2e/manual.shots.ts` (the shot script) — run the full `npm run test:browser` once at the end as the final pass.

## Objective

Make the player's manual describe the party column in town, the Sell tab's queue and the Buy tab's recipient, and retake every screenshot of the changed screens, adding one of the sale warning. Sweep the docs for anything earlier steps left stale.

## Requirements and context

- Root CLAUDE.md: a change to a rule the manual states or a screen it shows updates `docs/manual/README.md` and retakes its screenshots.
- **What changed on screen** (steps 03–05):
  - The encampment and the trading post have the party's portraits at the left; a click (or C) opens the character panel over them, and closing returns there. The frames sit 40 px further right at 1x.
  - **Sell tab:** a filter row (All, Baggage, each member, Materials, Runes); worn gear listed and marked "worn · <name>" in gold; a click moves a gear line into the queue on the right and back; "To sell: N items", "Total: N gold", **Sell all for N gold**; a sale with worn gear asks once ("Sell gear that is worn?", "<name> loses the <item>.", Back / Sell); hovering a line shows its details; materials and runes are sold one line at a time as before, and the rune exchange is unchanged.
  - **Buy tab:** "Into:" picks a member (the first by default) or the Baggage; a full pack refuses ("<name>'s pack is full."); the details compare the item with what that member wears in its slot; after buying into a pack **Equip it** puts it on and says what went into the pack; a strip under the list shows what the member wears.

## Dependencies and prerequisites

- Steps 03, 04 and 05 done: the town column (`EncampmentProbe.party`, `TradingPostProbe.party`), the Sell tab probes (`sellFilters`, `queue`, `buttons.sellQueue`, `saleWarning`, `buttons.saleConfirm`, `buttons.saleBack`, rows with `worn`), and the Buy tab probes (`recipients`, `recipient`, `offer`, `buttons.equip`, `wornStrip`).
- **Skill:** `.claude/skills/yomi-manual/SKILL.md` and `screenshots.md`. Shots: `e2e/manual.shots.ts`, run by `npm run manual:screenshots` (its own config, `vitest.manual.config.ts`); a subset with `-- -t "<it name>"`. Earlier retakes of these images were made in the podman container (`make shell`, then the command) so fonts match the existing images; do the same, and if podman is unavailable say so and take them on the host.
- The shots that change: `encampment.png` (it "the encampment, the guild hall and the blight"), and the seven `trading-post*.png`: `trading-post`, `trading-post-runes` (it "the trading post and the workshop"), `trading-post-routes` (it "trade: the Routes tab…"), `trading-post-routes-page2` (it "the outer rings…"), `trading-post-goods` (it "forging at a level 4 workshop and the Market Hall's Goods"), `trading-post-goods-level-1` and `trading-post-exchange` (it "a level 1 trading post: the Goods list and the rune exchange").

## Scope and implementation guidance

1. **Fix `e2e/manual.shots.ts`** where steps 04–05 broke its path: the exchange shot reaches `rune:mind2` on the Sell tab — use the **Runes** filter first. Any Buy shot that relied on purchases landing in the baggage now lands in member 0's pack; adjust only if a later shot depends on it.
2. **Add `trading-post-sell`:** on the Sell tab, queue one worn item (and, for a fuller picture, one baggage item), click **Sell all**, wait for `saleWarning`, move the pointer away, `shot(game, 'trading-post-sell')`. Place it in the it "the trading post and the workshop" or "a level 1 trading post…", whichever already has a party with gear and the post open.
3. **Manual text** (`docs/manual/README.md`):
   - "The encampment" (§ ~line 604): the portraits at the left open the character panel over the encampment (and the trading post); closing returns there.
   - "The trading post" (§ ~line 662): rewrite the Buy bullet ("What you buy goes into the baggage; equip it from the character panel" → the recipient, the full-pack refusal, **Equip it**, the comparison and the worn strip) and the Sell bullet ("Worn gear is not offered…" → the filter, the queue, the worn mark, the total, **Sell all**, the confirmation; materials and runes as before). Embed `![…](images/trading-post-sell.png)` with a descriptive alt text beside the Sell text.
   - Read the edited sections again and check every sentence still reads true, including captions of the retaken images.
4. **Retake** the shots (only the its listed above), then **look at every changed PNG**. Keep the eight expected changes and the new image; if any other image changed, find out why, and revert it unless the change is a real consequence of this feature (report it).
5. **Docs sweep:** grep the CLAUDE.md files, `.claude/` and `docs/reference/` for "worn gear must be taken off", "into the baggage", "Sell is unfiltered", "one at a time" and `resume: 'Battle' | 'World'`; fix anything earlier steps missed. Check `scripts/claudeMd.test.ts` still passes (size caps).
6. **Final pass:** `npm test`, the refactor guard and the full `npm run test:browser` on the final tree. Update the feature record's State (`docs/features/town-party-shop.md`) phase to "implemented, pending review" only if the brief asks; otherwise leave it to the orchestrator.

## Verification

With the Node 26 prefix and runlog (`--label "step 06 engineer"`):

- `npm run manual:screenshots -- -t "<it name>"` for each listed it (in podman), then inspect the images.
- `npm test` (timeout 900); `npx vitest run scripts/simulate.test.ts` passes, unrecorded; `npm run test:browser` in full (timeout 2400).

## Completion criteria

- [ ] Manual's encampment and trading post sections rewritten; `trading-post-sell.png` embedded.
- [ ] `encampment.png` and the seven `trading-post*.png` retaken and inspected; `trading-post-sell.png` added; no unexplained image change.
- [ ] Docs sweep done; `npm test`, refactor guard and full `npm run test:browser` pass.
- [ ] Committed as "Town/shop step 06: manual and screenshots" (images and text together); index row done with the hash.

## Execution record

### Engineer record

- `e2e/manual.shots.ts`: the Sell part of "a level 1 trading post…" now queues a worn and a carried item, presses Sell all and shoots `trading-post-sell` at the confirmation, backs out and empties the queue, then reaches `rune:mind2` through the **Runes** filter (no Next paging).
- Manual: "The encampment" and "The trading post" gained the party column and C; Buy bullet rewritten (Into:, full-pack refusal, comparison, Equip it, worn strip); Sell bullet rewritten (filters, worn mark, queue, total, Sell all, confirmation) with `trading-post-sell.png`; the exchange paragraph says to choose the Runes filter.
- Screenshots retaken on the host, not in podman: the container's fonts differ from the existing images (every image changed there). On the host, six unrelated images (`crafting`, `crafting-runes`, `guild-hall`, `world-blight`, `world-outer-rings`, `world-road`) still differed byte-wise with no visible change (rendering noise); reverted. Kept: `encampment`, the seven `trading-post*`, and the new `trading-post-sell`.
- The sell shot's confirmation replaces the queue column, so the queued lines are not visible in it, only the warning and the list.
- Docs sweep: the greps for the stale phrases found nothing left to fix.

### Round 2 (coordinator)

- `townHeaderCover(width)` now covers the whole header band at every size; tests and `docs/reference/scenes.md` updated.
- `trading-post-sell.png` shows the queue (worn breastplate and a carried dagger, total, Sell all); the confirmation is not pictured. All trading-post images and `encampment.png` retaken on the host.
- Runs: `npm test` #1348 (3287 passed), `e2e/encampment.test.ts` #1349 (52 passed).
