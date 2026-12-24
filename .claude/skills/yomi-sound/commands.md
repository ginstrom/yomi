# Commands

Run from the repository root (`--root` points elsewhere, as the tests do):

| Task | Command |
| --- | --- |
| Add a source | `npm run sound -- source add <file> --id ID --collection C --licence L --author A --url U [--original NAME] [--start S --end E] [--notes N]` |
| Remove a source no recipe names (file and entry) | `npm run sound -- source remove <id>` |
| Render the impulses | `npm run sound -- impulse build [name ...]` |
| Listen to a cue | `npm run sound -- sfx audition <cue>... [--out DIR] [--spectrogram]` |
| Build the banks (`npm run sounds`) | `npm run sound -- sfx build [--bank B] [--cue C]` |
| Check the banks (`npm run sounds:check`) | `npm run sound -- sfx check` |
| Render the narration lines whose inputs changed (`npm run narration`, which exports the jobs first; needs Apple silicon) | `npm run sound:tts -- voice render` |
| Design a voice's emotion clips | `npm run sound:tts -- voice design <voice> [--emotions E,...] [--candidates N]` |
| The tool's tests | in its own repository, [sound-tool](https://github.com/ginstrom/sound-tool): `uv run pytest -n 4` |

A mistake prints one line naming the cue, source or field at fault and exits 1.
