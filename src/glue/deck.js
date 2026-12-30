// «Il mazzo diviso» in play: the stories that teach the small cards after the ending (rules: src/story/deck.js; data and
// scenes: src/data/deck; screens: src/ui/deck.js; design: notes/mazzo.md). At import it adds its scenes, its people and
// the step `deck` to the story's tables; the step's line and place are those of the stop she is at.
// Services (called by the scenes, except the last two):
//   deck.begin(id)  the title of a mission        deck.end(id)    what it leaves; the next one follows by itself
//   deck.card(id)   a card: found if she lacks it, taken out of her bag if not; either way its story is told
//   deck.play(spec), deck.order(spec)             the little questions; a right answer at once counts as one in review
//   deck.page()     the page of the small cards   deck.pick(id)   she chooses a mission there
// The game goes on from any stop: a stop is a flag, set at the end of its scene.
import { on, emit } from '../core/bus.js';
import { call, has, provide, wrap } from '../core/services.js';
import { state, save } from '../core/state.js';
import { addXp, answer, setStep } from '../core/progress.js';
import { SCRIPTS, CAST, STEPS } from '../data/story/index.js';
import { BASTONI } from '../data/deck/bastoni.js';
import { EREMITA } from '../data/deck/eremita.js';
import { START } from '../data/deck/missions.js';
import { missionOf, deckCast, deckStop, currentMission, missionOpen, missionDone } from '../story/deck.js';
import { beginScreen, mineScreen, playScreen, orderScreen, endScreen } from '../ui/deck.js';
import { openMinors } from '../ui/minors.js';

Object.assign(SCRIPTS, BASTONI, EREMITA);
CAST.unshift(...deckCast()); // first: the same person is never in two places (scene/things.js takes the first that holds)
if (!STEPS.some((s) => s.id === 'deck')) STEPS.push(Object.defineProperties({ id: 'deck', chapter: 4, lit: true, text: START.text }, {
  text: { get: () => deckStop(state).text, enumerable: true }, at: { get: () => deckStop(state).at, enumerable: true }, why: { get: () => deckStop(state).why, enumerable: true },
}));

const mem = () => { const w = state.world; return w.deck && typeof w.deck === 'object' ? w.deck : (w.deck = { pick: null, got: {} }); };
// the slip, the lights and the people follow the stop she is at
const moved = () => { if (state.step === 'deck') emit('step', { id: 'deck' }); };
let last = null;
on('flag', ({ k, v } = {}) => { if (v && String(k).startsWith('deck.') && last !== k) { last = k; setTimeout(moved, 0); } });
// the story is over: from here on the main step is the deck (also for who had already finished)
const enter = () => { if (state.flags?.['ending.seen'] && state.step === 'post.minors') setStep('deck'); };
on('step', ({ id } = {}) => { if (id === 'post.minors') setTimeout(enter, 0); });
wrap('world.start', async (prev) => { enter(); return prev?.(); });

provide('deck.begin', async (id) => { const m = missionOf(id); if (!m) return; (mem().got ||= {})[id] ||= []; save(); await beginScreen(m); });
provide('deck.card', async (id) => {
  const m = currentMission(state);
  if (state.cards[id]?.found) await mineScreen(id);
  else {
    await call('card.found', id);
    if (m && state.cards[id]?.found) { const g = (mem().got ||= {}); (g[m.id] ||= []).push(id); state.flags[`got.${id}`] = true; }
  }
  if (state.cards[id]) { state.cards[id].taught = true; save(); }
});
const quiz = (screen, ids) => async (spec) => { const first = await screen(spec); if (first) { addXp(5, 'deck'); for (const id of ids(spec)) if (state.cards[id]?.found) answer(id, true, 'meaning'); } return first; };
provide('deck.play', quiz(playScreen, (s) => [s.right]));
provide('deck.order', quiz(orderScreen, (s) => (s.cards)));
provide('deck.end', async (id) => {
  const m = missionOf(id); if (!m) return;
  await endScreen(m, mem().got?.[id] || []);
  addXp(20, 'deck'); mem().pick = null; save(); moved();
});
provide('deck.page', () => openMinors());
provide('deck.pick', (id) => {
  const m = missionOf(id);
  if (!m || !missionOpen(m, state) || missionDone(m, state)) return Promise.resolve(false);
  mem().pick = id; save(); moved();
  if (has('guide.lead')) call('guide.lead', true);
  return Promise.resolve(true);
});
