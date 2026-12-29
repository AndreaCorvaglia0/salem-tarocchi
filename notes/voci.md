# The voices (28-29 December 2026)

Every line from the dawn flight to the end is spoken: `f.dawn`, session 3, `f.last`, session 4 (313 files, about 37 minutes,
18 MB in `public/voice/`). Before that point the game is silent as before. Model `eleven_v4`, Italian. The key is Andrea's and stays out of the repo.

| Who | Voice | Why |
|---|---|---|
| Malva | Vanna Isaia | hoarse and short: the affection is under the grumbling |
| Ortica | Manuela | warm and swift: she never gets to the end of a story |
| Edera | Angelina | an old, gentle queen who takes her time |
| Ginepra | Stella | a girl who laughs at the wrong moment, the highest voice |
| The Reader | Morgaine | low, near, never in a hurry |
| Tartufo | Davide | an ironic gentleman doing you a favour; the only man |
| Narrator | Elena V. | velvet, neutral, out of the scene |

How it works: `src/sound/voice.js` finds the file from the text on the screen. A line with changing parts (her card, a word of hers)
is recorded sentence by sentence. Going on stops the voice; the music steps back while somebody speaks; «Voci» in the grimoire's settings turns them off.

A text changed? `node scripts/voice/gen.mjs` records only what is missing; `python3 scripts/voice/check.py` transcribes and compares.
To do a take again: `node scripts/voice/gen.mjs --again <key>`. Directions: `scripts/voice/cast.mjs`.
Checked: every take transcribed against its text; the whole ending played in the browser. Not checked by ear: acting, tone, how the voices sit together.

Skipping (29 December): a tap that goes on, a choice or «salta» stops the voice at once; a file still on its way is dropped. `node scripts/voice/skip.mjs [--at f.last --place forest.campfire]` checks it in the browser.
