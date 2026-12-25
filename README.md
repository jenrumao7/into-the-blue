# Into the Blue

A free first-person dive in your browser, from a coral reef down to the deepest place in the sea. Made by a scuba diver, for people who have never dived and people who can't stop.

Swim anywhere, or pick a depth and be guided down. It is a picture of diving, not training.

## Run it

It is plain HTML, CSS and JavaScript with no build step. It loads files, so it needs a small web server:

```
npm start
```

Then open the address it prints.

## Test it

```
npm install
npx playwright install chromium
npm test
```

Each part also runs on its own, for example `node test/ui.js phone d`.

## Files

- `dive.js`: the diver, the animals, the guide, the warnings and the log
- `reef.js`, `water.js`, `deep.js`, `sound.js`: the reef, the light, the deep sea, the sound
- `content.js`: every name, fact, warning and source
- `life.json`, `more.json`, `*.webp`: models and textures
- `PRODUCT.md`: what this is for and what must stay true

Credits and licences for the models and textures are in `licences.txt`.
