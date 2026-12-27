# Into the Blue

A free first-person dive in your browser, from a coral reef down to the deepest place in the sea. Made by a scuba diver, for people who have never dived and people who can't stop.

Swim anywhere, or pick a depth and be guided down. It is a picture of diving, not training.

**Dive in: https://jenrumao7.github.io/into-the-blue/**

![The reef at 14 metres](docs/reef.jpg)

## What you can do

- Look all the way round, swim anywhere, and go down to 10,935 metres
- At 40 metres, choose: go on as a technical diver, down to 300 metres, or board the submarine
- Be guided at your own pace: slower, faster or paused at any moment
- Meet over 140 kinds of animal and coral, and touch one to learn its name
- Tap the depth to see the pressure, what happens there, who lives there and who is allowed to go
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
| Pause the guide, carry on | The button beside it | P |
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

```
index.html          the page
css/style.css
js/
  main.js           starts here: loads everything, then runs the parts in order
  loop.js           what happens each frame
  content.js        every name, fact, warning and source
  sound.js          the sea, your breathing, the submarine's cabin
  world/            light and water, sea bed, plants, animal skins, currents
  life/             animals, schools, the deep, rare visitors, small events
  diver/            swimming, sight, bubbles
  ui/               notes, warnings and levels, guide, switches, log
  lib/three.min.js
assets/             models, and pictures for fish, corals and ground
docs/research.md    what the water, sound, pressure and diving rules are based on
test/ui.js
PRODUCT.md          what this is for and what must stay true
licences.txt        credits and licences for models and textures
```

The scripts share one scope and load in the order listed in `js/main.js`. To add a part, put it in a folder and add its name there. The hard corals are Smithsonian scans of real specimens. Twenty-eight fish wear photographs from iNaturalist; the skins of many bigger animals are drawn in `js/world/coats.js`, so they stay sharp up close.
