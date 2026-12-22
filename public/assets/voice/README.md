# Narration voice files

`<line>.opus` (mono, 32 kbps, Opus speech) and `<line>.mp3` (mono, VBR `-q:a 7`) for each voiced cutscene beat, loaded by the game as `voice_<line>`. They are generated, never edited by hand: give a beat in `src/story/cutscenes.ts` a `line`, `voice` and `emotion`, then run `npm run narration`, which renders only the lines whose inputs changed and records them in `audio/voice.manifest.json`. `npm test` fails while a voiced beat and the manifest disagree. See `audio/CLAUDE.md`.

## How they are made

- **Voice.** The narrator is designed from a text description by Qwen3-TTS VoiceDesign and clones no real person: "A weathered storyteller in his fifties: low, warm, slightly gravelled, unhurried; neutral British accent; close and dry, no room." Its one reference clip is `audio/voices/narrator/neutral.flac` (VoiceDesign seed 7, source `voice_narrator_neutral` in `audio/sources.toml`).
- **Engine.** Chatterbox Turbo clones that clip and speaks the line. Turbo ignores exaggeration, so a line's emotion comes from its wording and sound tags such as `[sigh]`, not from a setting. Words said differently from how they are spelled are respelled in the beat's `spoken`.
- **Post-processing** (`audio/audio.toml` `[voice]`): high-pass 70 Hz, trimmed with 120 ms before and 250 ms after, normalised to -18 LUFS-I, true peak at most -1.5 dBTP.

## Models, revisions and licences

Rechecked on 2026-11-14 (by step 15, on the Hugging Face cards, not again in step 16); recheck on any revision change.

| Role | Loaded (mlx-audio 0.6.5) | Revision | Upstream | Licence |
| --- | --- | --- | --- | --- |
| Narrator engine | `mlx-community/chatterbox-turbo-fp16` | `b2d0a13aa7cfff0a06d9acb247ae91c8f19a6d75` | `ResembleAI/chatterbox-turbo` | MIT |
| Clip design | `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16` | `7d3824abff87e49756bb0f83fb5411de75d160c4` | `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` | Apache-2.0 |
| Fallback engine (not used for shipped lines) | `mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16` | `52f4770fd9726457eae3d3b6aa92047a25a10776` | `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice` | Apache-2.0 |

The mlx-community conversions are tagged Apache-2.0 on their cards; the upstream model's licence is the one relied on. All allow generated audio in a commercial game. The original `chatterbox` package marks its output with Resemble AI's inaudible PerTh watermark; **the mlx port used here adds none**: a grep of mlx-audio 0.6.5's chatterbox modules finds no perth or watermark code (the absence of code, not a listening or detector test). A render needs network the first time a model loads (weights go to `~/.cache/huggingface/`, never into the repository).

## Lines

| Line | Cutscene | Emotion | Spoken |
| --- | --- | --- | --- |
| `intro.1` | `intro` | grave | "Out of the east comes the blight, a little further every day. Where it runs deep the land sickens, and monsters breed in it." |
| `intro.2` | `intro` | neutral | "You make your home here. The encampment has a guild hall, a market and walls of a sort." |
| `intro.3` | `intro` | neutral | "No one knows what drives the blight. Somewhere far to the east lies its Source, and until the Source is ended, the blight will keep coming." |
| `intro.4` | `intro` | tense | "Nearer home, goblins have come out of the tainted hills. Their raiders have made camp four days' walk east of the walls." |
| `source.1` | `source_sighted` | tense | "There, where the corruption runs deepest, the land itself has turned. This is the Source of the blight." |
| `building.guild_hall` | `guild_hall` | neutral | "Welcome to the Guild Hall. Hire a hero here, or call up someone from the reserves to join your party." |
| `building.trading_post` | `trading_post` | neutral | "The merchants will buy your spare gear. Spend the gold here to outfit your party." |
| `building.workshop` | `workshop` | neutral | "At the workshop, a smith can rework your weapons and armour, or set a rune in an empty socket." |
| `building.shrine` | `shrine` | neutral | "The shrine wards our land against the blight. Raise it to strengthen the wards." |
| `building.infirmary` | `infirmary` | neutral | "Rest here at home, and the healers will tend your wounded. A better infirmary gets them back on their feet sooner." |
| `building.builders_lodge` | `builders_lodge` | neutral | "With the builders at your service, you can put up works on the land you hold. Start with a mine or a lumber camp." |

Words checked for a spelling said differently (winds, wound, read, lead, live, close, tear, bow, row, bass): none occur.
