// The natal chart of the Advent page of 12 December (data/tema.js): the signs she knows must come out of the
// numbers, and the four planets at home must be the four gold sectors the page talks about.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ASC, ASC_LATER, PLANETS, signOf } from '../src/data/tema.js';
import { PAGE, WORDS } from '../src/data/avvento.js';
import { MAJORS } from '../src/data/cards.base.js';

const P = Object.fromEntries(PLANETS.map((p) => [p.id, p]));

test('the chart: Sun in Virgo, Moon in Cancer, Ascendant in Sagittarius, Capricorn seven minutes later', () => {
  assert.equal(signOf(P.sole.lon).name, 'Vergine');
  assert.equal(signOf(P.luna.lon).name, 'Cancro');
  assert.equal(signOf(ASC).name, 'Sagittario');
  assert.equal(signOf(ASC_LATER).name, 'Capricorno');
});

test('the planets marked at home are exactly those in a sign they rule', () => {
  const RULES = { sole: ['Leone'], luna: ['Cancro'], mercurio: ['Gemelli', 'Vergine'], venere: ['Toro', 'Bilancia'], marte: ['Ariete', 'Scorpione'], giove: ['Sagittario', 'Pesci'], saturno: ['Capricorno', 'Acquario'] };
  for (const p of PLANETS) assert.equal(!!p.home, RULES[p.id].includes(signOf(p.lon).name), p.id);
  assert.deepEqual(PLANETS.filter((p) => p.home).map((p) => p.id), ['luna', 'mercurio', 'venere', 'marte']);
});

test('each planet carries its own Major Arcanum (Golden Dawn, as in cards.base.js)', () => {
  const NAMES = { sole: 'Sole', luna: 'Luna', mercurio: 'Mercurio', venere: 'Venere', marte: 'Marte', giove: 'Giove', saturno: 'Saturno' };
  for (const p of PLANETS) {
    const m = MAJORS.find((c) => c.id === p.card);
    assert.equal(m.astro.kind, 'planet', p.id);
    assert.equal(m.astro.name, NAMES[p.id], p.id);
  }
});

test('the page of the 12th is the drawn chart and opens with its word', () => {
  assert.equal(PAGE[12].draw, 'tema');
  assert.equal(WORDS[11], 'falce');
  assert.equal(WORDS[12], 'ascendente');
});
