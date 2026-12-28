// The moons of 2027 (data/lune.js, the Advent page of 22 December): the dates the notes and the texts lean on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PHASES, MESI, moonsOf, angleOf, daysIn, firstWeekday, litPath } from '../src/data/lune.js';
import { PAGE, WORDS } from '../src/data/avvento.js';

const days = (k) => MESI.slice(1).map((_, i) => moonsOf(i + 1).filter((p) => p.k === k).map((p) => p.d).join('+')).join(' ');

test('new and full moons by the Italian date: twelve full, thirteen new', () => {
  assert.equal(days('p'), '22 21 22 21 20 19 18 17 16 15 14 13');
  assert.equal(days('n'), '7 6 8 7 6 4 4 2+31 30 29 28 27');
  const [n, p] = moonsOf(1);
  assert.deepEqual([n.wd, n.at, p.at], ['giovedì', '21:24', '13:17']);
  assert.equal(moonsOf(8)[0].at, '12:05', 'summer time');
});

test('the phases follow each other, a week or so apart', () => {
  PHASES.slice(1).forEach((p, i) => {
    assert.equal('nqpu'.indexOf(p.k), ('nqpu'.indexOf(PHASES[i].k) + 1) % 4);
    const gap = (p.t - PHASES[i].t) / 864e5; assert.ok(gap > 6.4 && gap < 8.5, `${gap}`);
  });
});

test('every night has a moon: near 0 when new, near 180 when full', () => {
  for (let m = 0; m <= 12; m++) {
    for (let d = 1; d <= daysIn(m); d++) { const a = angleOf(m, d); assert.ok(a >= 0 && a < 360); assert.ok(!/NaN/.test(litPath(0, 0, 4, a))); }
    for (const p of moonsOf(m)) { const a = angleOf(m, p.d); assert.ok(p.k === 'p' ? Math.abs(a - 180) < 14 : Math.min(a, 360 - a) < 14, `${m}/${p.d}: ${a}`); }
  }
});

test('the texts: short, and the word of the note opens the page', () => {
  assert.equal(MESI.length, 13);
  for (const m of MESI) { assert.ok(m.p.length > 30 && m.p.length <= 160, `${m.name}: ${m.p.length}`); assert.ok(!/—/.test(m.p)); }
  assert.equal(WORDS[22], 'lunario'); assert.equal(PAGE[22].draw, 'lune');
});

test('the calendar: weekdays, and a day named in a line is the day marked on the sheet', () => {
  assert.equal(firstWeekday(1), 5, '1 January 2027 is a Friday'); assert.equal(firstWeekday(8), 7);
  assert.deepEqual([firstWeekday(0), daysIn(0)], [2, 31], 'December 2026');
  assert.deepEqual(moonsOf(0).map((p) => p.k + p.d), ['n9', 'p24']);
  MESI.forEach((x, i) => { const f = x.p.match(/Il (\d+) è (la Luna|una luna)/); if (f) assert.equal(moonsOf(i).find((p) => p.k === 'p').d, +f[1], x.name); });
});
