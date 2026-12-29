# Never stuck: what can stop her, and Tartufo's help (28 December 2026)

Rules and words: `src/story/stuck.js` (pure). Wiring: `src/glue/help.js`. Button: `src/ui/helpchip.js`. Tests: `tests/stuck.test.mjs`, `tests/gates.test.mjs`.

| What can stop her | What the game does |
|---|---|
| cards missing for a gate | the slip says how many; with 1-2 to go, where one is (`WHERE`); the lights lead there |
| level missing for a gate | the slip says which level and how to get it (readings at the cottage) |
| the game closed in the middle of the trial or of the dawn flight | the scene starts again from the dock / from Ginepra at the gate (`cast.js`) |
| a scene that starts only on one exact tile | zones of the main path have `go: true` and a wide `r`; coming near is enough, and «Vai» on the button starts a scene that did not start by itself |
| a talk that ends on another map | the world is held only through `World.hold()`: before, the count went to -1 and she could not move until the game was reopened |
| somebody standing in a narrow passage | nobody is solid where they would shut the way (`src/world/seals.js`): the child at the black door locked her in the alley |
| Tartufo sitting on the lights he shows | then a tap on him means «I go there», not a pat |
| gestures that ask for a perfect shape | stirring counts any rubbing (`src/ui/interests/turns.js`) |
| lights that end before a door, or show only on request | they go into the door; steps marked `lit` (the last part) keep them on |
| she does not know where to go | Tartufo: tap him, then «Aiutami, Tartufo»; or the link on the "Io" page |

Three rungs: (1) what is going on and what to do, exactly; (2) he walks ahead along the lights, across maps; (3) the big
favour, 3 in a whole game (`JOLLY`): brings up to two missing cards, gives the missing level, or takes her to the place.
It never skips a scene, a choice or the trial, always asks first, and costs nothing when the way is really closed (`free`).
He offers by himself after ten minutes without a step forward, once for each step.

Every step from `c1.gate` on has a `why` (where the story stands). It shows on the "Io" page, in Tartufo's help, and as
«dove eravamo» when she comes back after three hours.

Writing a step: `text` says the place so that somebody who has never been there finds it (which way, next to what).
The chains and the cells are at opposite ends of the cellars: `c3.jail` used to say "oltre le catene" and nobody could follow it.

## The player that walks

`node scripts/playthrough.mjs --from c3|trial --walk --reload` plays to the ending like a person on a phone: it taps the ground
along the lights, never lands on the exact tile, and with `--reload` closes the game in the middle of the scenes. `noWay` in the summary must
be empty. The old way (jumping onto the anchor) hid every problem in the table above. Do not edit `src/` of the folder it plays on: Vite reloads the page.
`node scripts/voice/skip.mjs` taps fast through the voiced scenes and fails if a voice goes on over the next line.
