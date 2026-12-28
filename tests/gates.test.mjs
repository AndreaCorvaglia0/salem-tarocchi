// A gate on found cards never asks for every card the chapter can give: one missed card must not stop her
// (December 2026: c3.coven asked for 19 of 19 and a player stayed stuck with 18). The note near a gate
// says where a missing card is, and the shop sells the cards she missed in the chapters behind her.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAJORS } from '../src/data/cards.base.js';
import { STEPS } from '../src/data/story/index.js';
import { setState } from '../src/core/state.js';
import { nextStep, shopCards } from '../src/ui/logic.js';

// the Majors she can have in a chapter: the Fool, the Chariot (story) and every spot of the rows reached
const available = (ch) => MAJORS.filter((c) => c.id === 'm00' || c.id === 'm07' || (c.spot && c.row <= ch)).length;

test('every card gate leaves at least two cards of slack', () => {
  const gates = STEPS.filter((s) => s.need);
  assert.ok(gates.length >= 3);
  for (const g of gates) assert.ok(g.need <= available(g.chapter) - 2, `${g.id}: needs ${g.need} of ${available(g.chapter)}`);
});

test('near the gate the note says where a missing card is', () => {
  const cards = {};
  for (const c of MAJORS) if (c.row <= 3 && c.n <= 18 && c.id !== 'm04') cards[c.id] = { found: true }; // all but the Emperor
  delete cards.m05; delete cards.m16; // 16 found: one to go for c3.coven
  setState({ chapter: 3, step: 'c3.coven', cards, player: {} });
  const t = nextStep().text;
  assert.match(t, /^Mi manca ancora 1 carta prima di tornare dalle tre maestre al calderone: è /);
  assert.equal(nextStep().at, 'court.chair', 'the Emperor, the first she can walk to: the map circles it');
});

test('the shop sells a card missed in an earlier chapter', () => {
  const cards = {};
  for (const c of MAJORS) if (c.row === 3 || c.id === 'm00') cards[c.id] = { found: true };
  for (const c of MAJORS) if ((c.row === 1 || c.row === 2) && c.id !== 'm05') cards[c.id] = { found: true };
  setState({ chapter: 3, cards });
  assert.deepEqual(shopCards(), ['m05']);
});
