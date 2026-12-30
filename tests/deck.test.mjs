// «Il mazzo diviso» (src/data/deck, src/story/deck.js): what is new and what is a repeat, the order, the scenes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, START, IDLE, KEEPERS } from '../src/data/deck/missions.js';
import { BASTONI } from '../src/data/deck/bastoni.js';
import { EREMITA } from '../src/data/deck/eremita.js';
import * as D from '../src/story/deck.js';
import { allAnchors, MAPS, anchorOf } from '../src/world/maps.js';
import { explore, reached, besideReached } from '../src/world/reach.js';
import { CARD, MINORS, PEOPLE } from '../src/data/cards.base.js';
import { COND_KEYS } from '../src/core/cond.js';
import { SCRIPTS } from '../src/data/story/index.js';
import { movesStory } from '../src/glue/bonds.rules.js';

const S = { ...BASTONI, ...EREMITA }, W = MISSIONS.filter((m) => m.suit === 'w');
const st = (cards = [], flags = [], extra = {}) => ({ step: 'deck', chapter: 4, world: { opened: {}, taken: {}, once: {} }, powers: { cat: true, fire: true, sense: true, move: true, stun: true, broom: true },
  pos: null, cards: Object.fromEntries(cards.map((c) => [c, { found: true }])), flags: Object.fromEntries(['ending.seen', 'deck.open', ...flags].map((f) => [f, true])), ...extra });
const done = (m) => m.stops.map((_, i) => D.stopFlag(m, i));
const nodes = (list, out = []) => { for (const n of list || []) { out.push(n); nodes(n.then, out); nodes(n.else, out); (n.choice || []).forEach((o) => nodes(o.then, out)); } return out; };

test('the fourteen Bastoni are taught once each, and no mission is longer than four cards', () => {
  assert.deepEqual(W.flatMap((m) => m.cards).sort(), MINORS.filter((c) => c.suit === 'w').map((c) => c.id).sort());
  for (const m of MISSIONS) { assert.ok(m.cards.length >= 1 && m.cards.length <= 4, m.id); assert.ok(m.title && m.tease && PEOPLE[m.with], m.id); }
  assert.deepEqual(Object.keys(KEEPERS).sort(), ['c', 'p', 's', 'w']);
});

test('every stop has its scene, which ends by setting its flag; every card of a mission is told in it', () => {
  for (const m of MISSIONS) {
    const told = [];
    m.stops.forEach((x, i) => {
      const id = `deck.${m.id}.${i + 1}`, all = nodes(S[id]);
      assert.ok(all.length, id);
      assert.ok(S[id].some((n) => n.do === 'flag' && n.k === D.stopFlag(m, i)), `${id}: its flag, not inside a branch`);
      assert.ok(movesStory(id, { ...SCRIPTS, ...S }), `${id}: counts as a scene (no gift or Christmas line before it)`);
      for (const n of all) if (n.do === 'call' && n.name === 'deck.card') told.push(n.args[0]);
      if (i === 0) assert.ok(all.some((n) => n.name === 'deck.begin' && n.args[0] === m.id), id);
      if (i === m.stops.length - 1) assert.ok(all.some((n) => n.name === 'deck.end' && n.args[0] === m.id), id);
    });
    assert.deepEqual(told.sort(), [...m.cards].sort(), m.id);
  }
  assert.ok(nodes(S['deck.start']).some((n) => n.k === 'deck.open'));
});

test('a card is met both ways: the scene that gives it has words for who has it already', () => {
  for (const [id, list] of Object.entries(S)) for (const n of nodes(list)) if (n.name === 'deck.card' && n.args[0] !== 'w14') {
    const i = list.indexOf(n), before = list.slice(0, i);
    assert.ok(before.some((x) => x.if?.lacks === n.args[0] && x.then?.length && x.else?.length), `${id}: ${n.args[0]}`);
  }
});

test('places exist and can be walked to; slips say where, in 110 characters', () => {
  const A = allAnchors(), s = st([], [], { pos: { ...anchorOf('village.square') } });
  const seen = explore('village.square', s);
  for (const x of [START, IDLE, ...MISSIONS.flatMap((m) => m.stops)]) {
    assert.ok(A[x.at], x.at);
    assert.ok(x.text.length <= 110 && /^(Devo|Posso) .*\.$/.test(x.text), `${x.text.length}: ${x.text}`);
    assert.ok(x.why && x.why.length <= 170, x.why);
    const a = anchorOf(x.at);
    assert.ok(reached(seen, x.at) || besideReached(seen, a.map, a.x, a.y), `cannot be reached: ${x.at}`);
    const at = new Set();
    for (const c of x.cast || []) { assert.ok(A[c.at] && !at.has(c.at), `${c.id}: two people on one tile`); at.add(c.at); const b = anchorOf(c.at); assert.ok(!MAPS()[b.map].isSolid(b.x, b.y), `${c.at} is a wall`); }
  }
});

test('new comes by itself, a repeat only if she asks', () => {
  const at = (s) => D.deckAt(s);
  assert.equal(D.deckAt({ ...st(), flags: { 'ending.seen': true } }), 'start');
  assert.equal(at(st(['m09'])), 'w1.1');
  assert.equal(at(st(['m09'], ['deck.w1.1'])), 'w1.2');
  // the cards of the first story are hers: the game goes to the second, and the first stays there to be chosen
  const own1 = ['m09', 'w01', 'w02', 'w03'];
  assert.equal(at(st(own1)), 'w2.1');
  assert.equal(D.missionStatus(D.missionOf('w1'), st(own1)), 'old');
  assert.equal(at(st(own1, [], { world: { deck: { pick: 'w1' } } })), 'w1.1');
  // one card missing is enough to make it new, and the tag tells both numbers
  assert.deepEqual(D.tagOf(D.missionOf('w1'), st(['w01', 'w02'])), { kind: 'new', t: 'una carta nuova', more: 'e due che ho già' });
  assert.deepEqual(D.tagOf(D.missionOf('w1'), st(own1)), { kind: 'old', t: 'Queste carte le ho già' });
  // a mission begun is finished even when its cards have all been found meanwhile
  assert.equal(at(st(own1, ['deck.w1.1'])), 'w1.2');
  // later ones wait for the new ones before them; the big card follows, or whenever she picks it
  assert.equal(D.missionStatus(D.missionOf('w3'), st([])), 'later');
  assert.equal(at(st([], [], { world: { deck: { pick: 'w3' } } })), 'w1.1');
  assert.equal(at(st([], [], { world: { deck: { pick: 'h1' } } })), 'h1.1');
  assert.equal(at(st([], W.flatMap(done))), 'h1.1');
  assert.equal(at(st([], MISSIONS.flatMap(done))), null);
  assert.equal(D.deckStop(st([], MISSIONS.flatMap(done))), IDLE);
});

test('words: length, known conditions, answers of their own, one right answer that explains itself', () => {
  for (const [id, list] of Object.entries(S)) for (const n of nodes(list)) {
    const lines = [n.t, ...(n.choice || []).map((o) => o.t), ...(n.args?.[0]?.q ? [n.args[0].q, n.args[0].ok, n.args[0].no, ...Object.values(n.args[0].why || {})] : [])].filter(Boolean);
    for (const t of lines) {
      assert.ok(t.length <= 220, `${id}: ${t.length}: ${t}`);
      const short = t.split(/(?<=[.!?])\s+/).map((x) => x.split(/\s+/).length <= 3);
      assert.ok(!short.some((x, i) => x && short[i + 1] && short[i + 2]), `${id}: three short sentences in a row: ${t}`);
    }
    if (n.if) for (const c of [n.if].flat()) for (const k of Object.keys(c)) assert.ok(COND_KEYS.includes(k), `${id}: ${k}`);
    if (n.say) assert.ok(PEOPLE[n.say] || ['tu', 'narra'].includes(n.say), n.say);
    if (n.choice) {
      assert.ok(n.choice.length >= 2, id);
      if (n.choice.some((o) => o.ok)) assert.equal(n.choice.filter((o) => o.ok).length, 1, id);
      else if (!n.choice.some((o) => o.then?.some((x) => x.do === 'goto' || x.name === 'deck.begin'))) for (const o of n.choice) assert.ok(o.trait, `${id}: ${o.t}`);
      assert.equal(new Set(n.choice.map((o) => JSON.stringify(o.then))).size, n.choice.length, id);
    }
    const p = n.name === 'deck.play' ? n.args[0] : null;
    if (p) { assert.ok(p.cards.includes(p.right)); assert.deepEqual(Object.keys(p.why).sort(), p.cards.filter((c) => c !== p.right).sort(), `${id}: a wrong card without its why`); for (const c of p.cards) assert.ok(CARD[c]); }
  }
});

test('the lights do not go out behind a bar she can open: they lead to it', async () => {
  const { readFileSync } = await import('node:fs'), src = readFileSync(new URL('../src/world/scene/guide.js', import.meta.url), 'utf8');
  assert.match(src, /bars\.canOpen/);
  const { guideRoute } = await import('../src/world/guidepath.js'), m = MAPS().forest, a = anchorOf('forest.spring_by');
  const bar = (x, y) => m.obstacles.some((o) => !o.on && o.x === x && o.y === y);
  assert.deepEqual(guideRoute(m, a.x, a.y, 'forest.grave_by', (x, y) => !bar(x, y)).tiles, []);
  assert.ok(guideRoute(m, a.x, a.y, 'forest.grave_by').tiles.some(([x, y]) => bar(x, y)));
});

test('the scenes give the Hermit in the story, not as a glint on the ground', async () => {
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../src/world/scene/things.js', import.meta.url), 'utf8'), /startsWith\('deck\.'\)/);
  assert.equal(CARD.m09.spot, MISSIONS[0].stops[1].at);
});
