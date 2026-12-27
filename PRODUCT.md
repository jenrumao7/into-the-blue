# Into the Blue

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

First: curious people who have never dived and want to know what it feels like. When a choice has to favour someone, it favours them.

Also: people new to ocean life who may try a first dive, through to experienced divers.

They arrive on a phone or a computer, with no training and nothing to prepare.

## Product Purpose

A free, first-person dive on a coral reef, made by a scuba diver. It exists for fun and curiosity.

Success: after a few minutes, someone leaves with the feeling of diving. Learning is a by-product of exploring.

## Positioning

The reef is shown as a diver's own eyes would see it, not as a camera records it. Colour, light and sound change with depth, and the visitor swims freely in any direction.

## Operating Context

- Opened in a browser as a private Claude artifact. Sharing is the owner's decision.
- The place is one generic, invented Indo-Pacific reef.

## Capabilities and Constraints

Works today:
- Look 360 degrees by dragging; press and hold to swim; keyboard also moves. Buttons and keys go up and down. Four ways down from the shallow middle: pinnacles to the west, coral terraces to the east, a canyon and a wall to the south, and a blue hole. Every heading reaches the 40 m edge. A small arrow by the depth points to deeper water, and holding Down follows it. Letting go holds the depth: nothing but the visitor's own fins moves them up, and a wall turns them aside. Two depths hold the visitor and ask. At 40 m: go on as a technical diver, or board the submarine. At 300 m only the submarine goes on, to the Challenger Deep, 10,935 m.
- A guide. Choose a depth from 2 to 10,935 m and one of three speeds. It finds the way, goes below 40 m as the visitor chose, slows down at each level for its facts but never stands still, and comes back with a safety stop. Slower, faster and pause are always on screen. Its label always says what it is doing: where it is going, paused, a safety stop, or waiting for a choice. On arrival it offers three choices: deeper, back up, or swim alone. Looking around does not interrupt it. Swimming pauses it, with a button to carry on. It never ends by itself.
- Eleven levels, each with the pressure in bar, what happens there, who lives there and who may go. Shown on arrival, or by tapping the depth. The gauge always shows depth, temperature and pressure.
- Warnings are separate from notes: large, orange, with a double beep. Ears, narcosis, rising too fast, the safety stop with its countdown, a missed stop, strong current, down-current, and the 40 m limit.
- Look closer, up to 9 times on an animal and 2.4 times on anything else, by pinch, mouse wheel, keys or buttons. The view follows the animal you chose, never a coral, and opens again when you swim.
- Touch an animal or coral to see its name. 
- Switches for night, rain, murky water and glowing coral, in any mix. A thermocline at 22 m. Water colour follows depth and plankton: turquoise in the shallows, clear blue, green and hazy in the cold layer, blue again, then black. It shows on the way down, so nobody needs to be told. Also narcosis past 28 m and a safety stop on the way up.
- Great schools at every depth: trevally, snapper, barracuda, redtooth triggerfish, anthias, and a bait ball that jacks attack.
- Rare visitors (whale shark, manta, hammerhead, orca and others) pass behind the visitor. Miss one and nothing pops up; the log mentions it afterwards.
- A natural tide by default: slack, then a current that builds, carries the visitor round the reef and fades. It can also be set to still, drift, strong, surge or down. Fish turn to face it. Low down it is weaker.
- A dive log: the depth line, a short account of the dive, small pictures of what was met, then all species met, questions, sources and credits. Opens from its button, or by holding Up at the surface to end the dive. Animals met are kept even if the page is closed mid-dive. Dive number and species met stay in that browser only.
- Notes appear low in the view for events and species, only while the thing is in view, and leave with it. A note is never saved for later. One line; tap to read more; push down to dismiss.
- About once a minute something happens near the visitor: an octopus drops its camouflage, a blacktip shark hunts, jacks raid a bait ball, seahorses dance, or a cuttlefish walks on. Clownfish charge a diver who comes too close.
- Scenes to find: camouflaged octopus, octopus mating, cleaning station, grouper and moray hunting together, pufferfish circle, coral spawning at night.
- Torch and synthesised sound in three sets: a scuba diver's breath and bubbles; a technical diver's near-silent rebreather; a submarine cabin with motors and a fan, and no breathing or bubbles.
- 144 kinds of named life, each kept to a depth range. Garden eels hide when a diver comes near.

Technical:
- Static HTML, CSS and JavaScript with Three.js r128 and WebGL. No build step for the page itself.
- Artifact rules apply: no motion sensors, microphone or camera; sound starts only after a tap.

Must stay true:
- Free. No ads, sales, sign-ups or sponsors.
- Safety statements are fact-checked and have a source. For the first prototype the owner relaxed this for animals (December 2026).
- Little or no text. Words appear when someone asks for them. Text alternatives stay for screen readers.
- It is not dive training and must say so.

Undecided:
- Choosing regions and real dive sites, and a Discover Scuba mode. Both are wanted later; neither is designed.

## Brand Commitments

- Realism matters most in light, colour and sound.
- It should feel personal to its owner, Jen, and never generic or machine-made.

## Evidence on Hand

- Questions and answers with their source list: `js/content.js`. What the water, sound, pressure and depth limits are based on: `docs/research.md`.
- Models, textures and required credits: `licences.txt` and the log. The turtle and 27 of the fish skins (CC BY 4.0) must keep their credit, licence link and note of changes.
- Species names were checked by web search in December 2026. Each has its source link in `js/content.js` and in the log. The hard corals are Smithsonian scans of museum specimens; some are named only to genus or family because the museum label is an old name. A few pages could be read only as search extracts.
- Species depths, group sizes and feeding times in `js/content.js` (HOW) are from general knowledge and are not checked one by one.
- Gap: a diver has not yet reviewed how each animal looks and behaves.
- Gap: not yet tried on a real phone or graphics card, and the sound has not been checked by ear.
- There are no testimonials, visitor numbers or partners. Do not invent any.

## Product Principles

1. Feeling first. If explaining something interrupts the dive, leave it out or wait to be asked.
2. Fun first. For this prototype, when realism and spectacle disagree, a lively reef wins; red light fades about half as fast here as in the sea.
3. A beginner can start without instructions, and a diver finds nothing false.
4. The visitor chooses where to go. The guide moves them only when asked, and any swim stroke pauses it.
5. State only what can be sourced.
6. Going deep is easy. Each level says who may go in real life. What a diver must act on is a warning, never a note.

## Accessibility & Inclusion

Keyboard control, labelled controls, visible focus and a calmer version for people who prefer reduced motion are in place and must be kept. No formal standard has been chosen.
