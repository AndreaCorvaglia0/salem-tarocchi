// Nobody stays stuck (src/story/stuck.js, notes/aiuto.md). Three checks on the whole main path:
//   1. every step has something to do at its place, that she can walk to, also after closing the game in the
//      middle of a scene (December 2026: the trial and the dawn flight had no way back in);
//   2. the line on the slip and the trail never point at a gate that would send her back;
//   3. the worst player there is (finds nothing, reads for nobody) reaches the end with Tartufo's help alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state, setState } from '../src/core/state.js';
import { addXp, findCard, levelOf } from '../src/core/progress.js';
import { test as cond } from '../src/core/cond.js';
import { MAJORS } from '../src/data/cards.base.js';
import { STEPS, CAST } from '../src/data/story/index.js';
import { diagnose, helpScript, jollyFor, jollyLeft, missingCards, recap, shouldOffer, WHERE, OFFER_MS, JOLLY } from '../src/story/stuck.js';
import { nextStep } from '../src/ui/logic.js';
import { cardActive } from '../src/world/hidden.js';

const MAIN = STEPS.filter((s) => s.at && s.id !== 'post.minors');
const cards = (...ids) => Object.fromEntries(ids.map((id) => [id, { found: true }]));
const upTo = (n) => cards(...MAJORS.filter((c) => c.n <= n).map((c) => c.id));
const powersAt = (ch) => ({ cat: ch >= 2, fire: ch >= 2, sense: ch >= 2, stun: ch >= 3 });
const full = (st) => ({ started: true, chapter: st.chapter, step: st.id, xp: 720, cards: upTo(18), powers: powersAt(st.chapter), flags: { 'shop.open': true } });

test('every step of the main path has something to do at its place, and she can walk there', () => {
  for (const st of MAIN) {
    setState(full(st));
    assert.ok(CAST.some((c) => c.at === st.at && cond(c.when)), `${st.id}: nothing happens at ${st.at}`);
    const d = diagnose(state);
    assert.equal(d.kind, 'go', st.id);
    assert.equal(d.free, false, `${st.id}: ${st.at} cannot be reached on foot`);
  }
});

test('from chapter 1 on every step says where the story stands', () => {
  const from = STEPS.findIndex((s) => s.id === 'c1.gate');
  for (const s of STEPS.slice(from)) assert.ok(s.why && /[.]$/.test(s.why) && s.why.length <= 200, `${s.id}: why`);
  for (const s of STEPS) if (s.need || s.rank) assert.match(s.gate || '', /^prima /, `${s.id}: gate`);
});

test('a closed gate is never where the line and the lights lead', () => {
  for (const st of STEPS.filter((s) => s.need || s.rank)) {
    if (st.need) {
      const some = MAJORS.filter((c) => c.id === 'm00' || c.id === 'm07' || (c.spot && c.row <= st.chapter)).slice(0, st.need - 1).map((c) => c.id);
      setState({ ...full(st), cards: cards(...some) });
      const n = nextStep();
      assert.notEqual(n.at, st.at, `${st.id}: cards`);
      assert.match(n.text, /^Mi manca ancora 1 carta prima .+: è .+\.$/);
    }
    if (st.rank) {
      setState({ ...full(st), xp: 0 });
      assert.equal(nextStep().at, 'cottage.table', `${st.id}: level`);
      assert.match(nextStep().text, /^Devo diventare (Fattucchiera|Strega), livello \d, prima /);
    }
  }
});

test('every hidden card has its place in words, and one in the fog is never the first advice', () => {
  setState({ chapter: 3 });
  for (const c of MAJORS) if (cardActive(c, state)) assert.ok(WHERE[c.id], c.id);
  setState({ chapter: 2, step: 'c2.plan', cards: upTo(8), powers: { cat: true, fire: true }, pos: { map: 'forest', x: 20, y: 14 } });
  const list = missingCards(state);
  assert.equal(list.at(-1).id, 'm09', 'the lantern in the fog comes last without the Air');
  assert.ok(list[0].open);
});

test('the worst player reaches the end with the help alone', () => {
  setState({ started: true, chapter: 1, powers: { cat: true }, flags: { 'shop.open': true } }); // the flag comes with c1.read
  let used = 0;
  for (const st of MAIN.filter((s) => s.chapter >= 1)) {
    state.chapter = st.chapter; state.step = st.id;
    if (st.chapter >= 2) { state.powers.fire = true; }
    for (let guard = 0; ; guard++) {
      assert.ok(guard < 30, `stuck at ${st.id}`);
      const d = diagnose(state);
      if (d.kind === 'go') { assert.equal(d.free, false, `${st.id} is out of reach`); break; }
      const j = jollyFor(d);
      if (d.kind === 'card') { assert.ok(j.ids.length, `${st.id}: no card to bring`); j.ids.forEach((id) => findCard(id)); } else addXp(j.xp);
      used += 1;
    }
  }
  assert.ok(levelOf() >= 7);
  assert.ok(used > JOLLY, 'somebody who does nothing at all needs more than the three favours: the free help does the rest');
});

test('the conversation: always the free help; the big one while it lasts, and free when the fault is not hers', () => {
  const st = STEPS.find((s) => s.id === 'c3.coven');
  setState({ ...full(st), cards: upTo(15) });
  const texts = (n) => JSON.stringify(n);
  const d = diagnose(state);
  assert.match(texts(helpScript(state, d)), /Fammi strada tu.*pensaci tu.*te ne faccio 3/);
  state.world.help = { used: JOLLY };
  assert.equal(jollyLeft(state), 0);
  assert.doesNotMatch(texts(helpScript(state, d)), /pensaci tu/);
  assert.match(texts(helpScript(state, { ...d, free: true })), /non te lo conto/);
  for (const s of MAIN.filter((x) => x.chapter >= 1)) {
    setState(full(s));
    const n = helpScript(state, diagnose(state));
    for (const line of texts(n).match(/"t":"[^"]*"/g)) assert.ok(line.length <= 240, `${s.id}: ${line}`);
  }
});

test('he offers after ten minutes, once for each step; the recap only after some hours', () => {
  setState({ ...full(STEPS.find((s) => s.id === 'c3.jail')) });
  assert.equal(shouldOffer({ s: state, idle: OFFER_MS - 1 }), false);
  assert.equal(shouldOffer({ s: state, idle: OFFER_MS }), true);
  state.world.help = { offered: { 'c3.jail': true }, last: Date.now() - 3600000 };
  assert.equal(shouldOffer({ s: state, idle: OFFER_MS }), false);
  assert.equal(recap(state, nextStep()), null);
  state.world.help.last = Date.now() - 5 * 3600000;
  assert.match(recap(state, nextStep()).why, /Ginepra/);
});
