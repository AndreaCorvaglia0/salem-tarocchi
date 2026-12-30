# The voices (28-29 December 2026)

Every line from the dawn flight to the end is spoken: `f.dawn`, session 3, `f.last`, session 4 (313 files). Since 30 December also what follows
the end (`AFTER` in `scripts/voice/script.mjs`): everything Ginepra says, the lessons on the small cards (2-5) and on the reversed ones, the free talks with Ortica and Edera,
«che ne pensi di lei?». 659 files, about 95 minutes, 45 MB in `public/voice/`. Before the dawn the game is silent as before.
Still silent after the end (about 490 credits were left, new ones on 17 January 2027): the side trials except Ginepra, the herb garden and Ortica's and Edera's interests, the other
worlds, the gifts and Christmas lines of the others, the readings to clients, the Reader's visits outside the story, two lines of Edera with her name or sign. Model `eleven_v4`, Italian. The key is Andrea's and stays out of the repo.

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

Speed (29 December): «Velocità delle voci» in the grimoire's settings, 1×, 1,25×, 1,5×, 2×; each touch plays a line of Tartufo at that speed.
`src/sound/stretch.js` shortens the recording in the phone and keeps the pitch, so there are no more files. `python3 scripts/voice/speed.py` transcribes
sped-up lines of everybody and measures the pitch: at 2× the words are understood as well as at 1× (within 3%), the pitch moves by 5% at most.
«voce 1×» (`src/ui/speedchip.js`) shows beside every spoken line: on the corner of the dialogue box, at the top right of the Reader's table, at the top left of the
cinema. It works in the middle of a line, which goes on from the same word. `skip.mjs --chip` touches it over and over and fails if a touch makes the line go on.
With the voices turned off the button says «voce spenta»: a touch turns them on and says the line.
