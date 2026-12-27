# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- Serve locally (needed: the page loads files): `npm start` (runs `npx http-server . -c-1`), then open the printed address.
- Run all browser checks: `npm install && npx playwright install chromium && npm test`. This runs 14 parts in sequence and stops at the first failure.
- Run one part: `node test/ui.js <desk|phone> <part>`, e.g. `node test/ui.js phone d`. Parts: `a b c d e g h` (desk and phone), plus `desk m`. Part meanings are in the header comment of `test/ui.js`.
- Screenshots from the checks go to `test/shots/` (git-ignored).
- There is no build step and no lint script in the repo. The page is plain HTML, CSS and JavaScript; edit a file and reload.

## Architecture

- **No modules, one shared scope.** `index.html` loads `js/lib/three.min.js` (Three.js r128, UMD) and `js/main.js`. `main.js` checks WebGL, loads the models and textures, then injects the scripts listed in its `PARTS` array in order (`async = false`). Every part is a plain script sharing top-level `const`/`let` names, so a new part must be added to `PARTS` and its names must not collide with existing ones. Order matters: a part can only use what earlier parts define.
- **Entry and frame loop.** `js/loop.js` runs each frame and exposes `window.Dive`, the object the tests and the UI call (`Dive.still`, `Dive.setDeep`, `Dive.me`, `Dive.keys`, and similar). Read it to see what state the rest of the code keeps.
- **World** (`js/world/`): `reef.js` builds the reef from a seeded generator (`rnd`, seed 20), so layout depends on the order in which random numbers are drawn. Changing that order moves every coral. `seabed.js` splits the ground into pieces and refines them near the diver, a few steps per frame. `plants.js` picks coral detail by distance and device (full scans load on desktop only). `water.js` holds the water colour, light and the animated coral and rock effects; `coats.js` holds the per-pixel skins for animals; `current.js` is the tide.
- **Life** (`js/life/`): `animals.js` is the shared animal behaviour and the photo-skinned fish; `schools.js`, `deep.js`, `deep-shapes.js` and `visitors.js` hold groups and rare animals; `moments.js` holds the small events that happen near the diver about once a minute.
- **Diver** (`js/diver/`): swimming, sight, bubbles and breathing. `js/sound.js` synthesises the sea and the three sets (scuba, rebreather, submarine).
- **UI** (`js/ui/`): `touch.js` handles pointer, touch and key input and the name label; `guide.js` is the guided dive; `levels.js` holds the eleven depth levels; `notes.js` and `kit.js` handle notes and the switches; `log.js` is the dive log.
- **Content** (`js/content.js`) holds every name, fact, warning and source. The text the visitor reads lives here, not in the parts.
- **Assets.** Models are JSON in `assets/models/` (`life.json`, `more.json`, `coral.json`, and `close/` for full coral scans). Fish and coral pictures are WebP in `assets/fish/`, `assets/corals/` and `assets/ground/`. Each model or texture must keep its credit in `licences.txt`.

## Rules from the docs

- `PRODUCT.md` says what must stay true: free, no ads or sign-ups, little or no text, not dive training (and it must say so), and safety statements must have a source. Read it before changing content or the guide.
- Facts and sources live in `js/content.js`; the reasoning behind water, sound, pressure and depth is in `docs/research.md`.
- The same code is also shipped as a Claude artifact, which blocks motion sensors, microphone and camera, and only allows sound after a tap. Keep new code within those limits.
- The project is plain JavaScript formatted with Prettier (print width 140, single quotes, no trailing commas, arrow parens avoided); match the existing style.
