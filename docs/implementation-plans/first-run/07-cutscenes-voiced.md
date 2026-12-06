# Step 07: Cutscene copy and narration

[Index](index.md) · [Design](../../designs/first-run.md) §5.1 (Cutscenes), §6.1, §6.2, §7 (Assets)

Suggested tier: engineer **sonnet** (copy fixed; render workflow documented), reviewer **sonnet**. Touches scenes: no scene code; e2e: `e2e/story.test.ts`, `e2e/audio.test.ts` (voice playback).

## Objective

The intro and the Source cutscenes get real copy, and the narrator beats are voiced with the local engine (Q3).

## Requirements and context

- **R1:** the intro gives a reason to leave the encampment and names the first objective (the Goblin Raiders, sighted 4 hexes east). **R2:** the Source cutscene has real copy. **R5:** no `[Placeholder]` in `CUTSCENES`.
- Narrator beats are voiced (`voice: 'narrator'`), with new line ids `intro.1`…`intro.4` and `source.1`; `spoken` wherever the text has `{encampment}`. Leader beats (`speaker: '{leader}'`, `portrait: 'leader'`) are never voiced. No backdrop.
- Q3 (user): voice the new and changed narrator lines with the `yomi-sound` workflow.
- Existing (inspected): `src/story/cutscenes.ts` `intro` has `intro.opening` (narrator, grave, `spoken` with `[sigh]`) and a leader beat; `source_sighted` has `source.sighted` (narrator, tense). Files `public/assets/voice/intro.opening.{opus,mp3}` and `source.sighted.{opus,mp3}`, entries in `audio/voice.manifest.json`. Tests naming those ids: `src/scenes/storyAudio.test.ts`, `src/scenes/soundPlayer.test.ts`, `e2e/story.test.ts` (the voice tests speak "the intro's first beat").

### Intro (`intro`, on the first `world_opened`)

1. *Narrator* (`line: 'intro.1'`, emotion grave): "Out of the east comes the blight, a little further every day. Where it runs deep the land sickens, and monsters breed in it."
2. *Narrator* (`intro.2`): "{encampment} is the last settlement still standing. It has a guild hall, a market and walls of a sort, and three heroes it can send out." Spoken: "This encampment is the last settlement still standing. It has a guild hall, a market and walls of a sort, and three heroes it can send out."
3. *Narrator* (`intro.3`): "No one knows what drives the blight. Somewhere far to the east lies its Source, and until the Source is ended, the blight will keep coming."
4. *Narrator* (`intro.4`, emotion tense): "Nearer home, goblins have come out of the tainted hills. Their raiders have made camp four days' walk east of the walls."
5. *{leader}* (portrait `leader`, not voiced): "{encampment} is ours to defend. We start with those raiders. Break their camp, and the land around it comes clean."

### The Source (`source_sighted`)

1. *Narrator* (`source.1`, emotion tense): "There, where the corruption runs deepest, the land itself has turned. This is the Source of the blight."
2. *{leader}* (not voiced): "That is what we came for. Whatever guards it, we go in ready or not at all."

## Dependencies

None (parallel-safe in its own worktree). Step 09's journey reads the intro's beats.

## Scope and guidance

- Edit `CUTSCENES`; drop "placeholders" from its doc comment.
- Follow `.claude/skills/yomi-sound/narration.md` and `SKILL.md`: check each `spoken` for heteronyms (winds, wound, read, lead, live, close, tear, bow, row, bass); `narrationProblems` must be empty; then `PATH=/opt/homebrew/opt/node@26/bin:$PATH npm run narration` (host only, via runlog `--timeout 1800`) renders only changed lines. Audition each rendered line; bump `take` for a flawed one (at most three).
- Remove the old `intro.opening` and `source.sighted` files and manifest entries if the tool does not prune them; move the tests that name them to `intro.1` / `source.1`.
- If the engine cannot run on this host, **stop and report** (the user chose voicing; the design's fallback of shipping unvoiced needs the orchestrator's say).
- After rendering, the orchestrator runs the `yomi-asset-check` agent (`sounds:check`); record its verdict.
- Extend step 06's `[Placeholder]` test in `story.test.ts` to `CUTSCENES` (or add it, if step 06 has not run).
- Docs: `src/story/CLAUDE.md` ("placeholders for now"), `audio/` README or credits only if the tool asks.
- Skill files: `.claude/skills/yomi-sound/narration.md`, `.claude/skills/yomi-add-content/story.md`.

## Verification

- `src/story/narration.test.ts` passes (hashes match `audio/voice.manifest.json`, files present); `story.test.ts` no `[Placeholder]`; intro has 5 beats, the narrator ones voiced and the leader's not.
- `yomi-asset-check` passes.
- `npm test` (`--timeout 900`), `npm run test:browser -- e2e/story.test.ts` and `-- e2e/audio.test.ts` (`--timeout 900` each), via runlog.

## Completion criteria

- [ ] Copy as above; lines rendered and auditioned; manifest and files committed together.
- [ ] Tests and asset check pass; commit `First run step 07: cutscene copy, voiced`; index status `done` with the hash.

## Execution record

Rendered with `npm run narration` (runlog 1463): intro.1 8.32 s, intro.2 9.47 s, intro.3 9.62 s, intro.4 7.67 s, source.1 7.45 s, all -18 LUFS-I; old intro.opening and source.sighted files and entries pruned by the tool. Audition without ears: speech rate 2.5 to 3.2 words/s (consistent, no runaway or truncation) and no silence over 0.7 s at -45 dB (ffmpeg silencedetect); no take bumped. Not heard by a person.
Tests: `npm test` runlog 1464 and 1468 (3371 passed); `e2e/story.test.ts` 1466 (10 passed, after a first run 1465-ish failing on my own helper restarting at beat 0, fixed); `e2e/audio.test.ts` 1467 (5 passed). yomi-asset-check: sprites:check and sounds:check PASS.
Changes: `[Placeholder]` test in story.test.ts covers CUTSCENES and pins the intro's 5 beats; storyAudio/soundPlayer tests renamed to intro.1; e2e story voice tests now walk five beats (the leader's is beat 4); voice README table and src/story/CLAUDE.md updated.
