# Into the Blue

A free first-person dive in your browser, from a coral reef down to the deepest place in the sea. Made by a scuba diver, for people who have never dived and people who can't stop.

Swim anywhere, or pick a depth and be guided down. It is a picture of diving, not training.

**Dive in: https://jenrumao7.github.io/into-the-blue/**

![The reef at 14 metres](reef.jpg)

## What you can do

- Look all the way round, swim anywhere, and go down to 10,935 metres
- Meet over 140 kinds of animal and coral, and touch one to learn its name
- Tap the depth to see what happens there, who lives there and who is allowed to go
- Switch on night, rain, murky water or a current
- Come back up to a log of your own dive

## Controls

| | Touch or mouse | Keyboard |
|---|---|---|
| Look | Drag | Left and right arrows |
| Swim | Press and hold | Up arrow |
| Up, down | The arrows by the depth | Space, C |
| Look closer | Pinch or scroll | + and - |
| Be guided | Guide me | G |
| About this depth | Tap the depth | I |
| Torch | The torch button | F |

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
- `life.json`, `more.json`, `coral.json`, `*.webp`: models and textures. The hard corals are Smithsonian scans of real specimens
- `PRODUCT.md`: what this is for and what must stay true

Credits and licences for the models and textures are in `licences.txt`.
