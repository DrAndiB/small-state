# Small State

A strategy game for Android phones: a tiny country survives between three empires. Portrait, one thumb, offline.
Read `docs/design.md` for the rules and `docs/decisions.md` for why they are that way. Keep both up to date.

## Commands (PowerShell, Node 24 or later)

| Command | What it does |
|---|---|
| `npm run dev` | the game in the browser; `?seed=5` repeats a round |
| `npm test` | rules and texts |
| `npm run check` | types, including the engine without browser types |
| `npm run sim -- --rounds 1000 --tricks --write` | computer players; writes `docs/simulation.md` |
| `npm run sim -- --only normal --short --set "ACTION.gift.cost=20"` | try balance values without editing |
| `npm run build` then `npm run play -- --difficulty normal --seed 5` | plays a full round through the real interface in Edge, screenshots in `.shots/`; also `--difficulty custom` |
| `npm run texts -- file.json` | writes the texts the player rewrote in the game and exported into `texts/en` |

The paper pieces of the stage (only when the art changes; needs Blender 5.3 and Python with Pillow and NumPy):
`blender -b -P art/theatre/pieces.py -- <folder> [names,…]` renders them, `python art/theatre/pack.py <folder> src/ui/stage` crops them and writes `stage.json`.
`python art/theatre/icon.py <folder> android/app/src/main/res` puts the icon layers into the Android project.

The music (only when a score changes; needs MuseScore 4 with Muse Sounds and the sound lab of Tabletop Turbo beside this repository):
`python -E art/music/scores.py --check` reads the scores for wrong notes, `python -E art/music/scores.py council` plays, mixes and writes one piece (about half a minute per part, so in the background).
`python -E art/music/effects.py <folder>` cuts the effects from the Freesound recordings listed in `docs/credits.md`.

Pushing `main` runs the tests, builds the APK, publishes it as the release `android-preview`, and checks it on an emulated phone.

## Architecture rules

- `src/engine` is the rules: pure, deterministic, no browser, no interface, no `Math.random` or dates. `apply(state, choice)` is the only way forward.
- `src/bots` sees a round only through `known()`, which hides what a player would not see.
- `src/ui` shows `viewOf(state)`; it decides nothing. `scene.ts` lists the paper pieces for a state, `stage.tsx` shows them. The stage never shows more than the difficulty allows.
- `cues.ts` decides what is heard when and is tested; `sound.ts` plays it. `advice.tsx` is the steward, `historian.ts` the verdict, `congress.tsx` and `over.tsx` the end, `edit.tsx` the text editor, `settings.ts` the switches.
- Every balancing number is in `config/balance.ts`. Every word is in `texts/en/*.json`.
- An empire acts on its own only at the start of a year (`worldMove`). A loss must come from lamps the player saw before moving. A test guards this.
- Raise `RULES_VERSION` in `src/engine/round.ts` when saved rounds no longer make sense.

## Conventions

- After a rule change: tests, then the simulation, then a round through the interface with screenshots. Say what changed and why in `docs/decisions.md`.
- New recordings: CC0 only, with a line in `docs/credits.md`. Music is original; no existing melody.
- Voice: dry, short, the people take themselves too seriously. Envoys say at most two sentences. The bold line below them states the deal plainly.
- The repository is public. Never commit the player's round logs, the signing key or personal details.
- The signing key is in the repository's secrets, with a copy outside the repository. Never create a new one: updates would no longer install.
- The work goes in phases (see `docs/decisions.md`); stop after each one for feedback.
