# Never stuck: what can stop her, and Tartufo's help (28 December 2026)

Rules and words: `src/story/stuck.js` (pure). Wiring: `src/glue/help.js`. Button: `src/ui/helpchip.js`. Tests: `tests/stuck.test.mjs`, `tests/gates.test.mjs`.

| What can stop her | What the game does |
|---|---|
| cards missing for a gate | the slip says how many; with 1-2 to go, where one is (`WHERE`); the lights lead there |
| level missing for a gate | the slip says which level and how to get it (readings at the cottage) |
| the game closed in the middle of the trial or of the dawn flight | the scene starts again from the dock / from Ginepra at the gate (`cast.js`) |
| she does not know where to go | Tartufo: tap him, then «Aiutami, Tartufo»; or the link on the "Io" page |

Three rungs: (1) what is going on and what to do, exactly; (2) he walks ahead along the lights, across maps; (3) the big
favour, 3 in a whole game (`JOLLY`): brings up to two missing cards, gives the missing level, or takes her to the place.
It never skips a scene, a choice or the trial, always asks first, and costs nothing when the way is really closed (`free`).
He offers by himself after ten minutes without a step forward, once for each step.

Every step from `c1.gate` on has a `why` (where the story stands). It shows on the "Io" page, in Tartufo's help, and as
«dove eravamo» when she comes back after three hours.

Writing a step: `text` says the place so that somebody who has never been there finds it (which way, next to what).
The chains and the cells are at opposite ends of the cellars: `c3.jail` used to say "oltre le catene" and nobody could follow it.
