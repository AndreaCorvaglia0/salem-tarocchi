// Christmas (notes/natale.md, B): the window, the forced winter, the falling snow that comes and goes,
// and the Christmas lines (data/xmas.js, glue/xmas.rules.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { isXmas, parseDay, dayKey, snowAt, SNOW_MIN, PAUSE_MIN } from '../src/core/xmas.js';
import { seasonFor, lightFor } from '../src/world/season.js';
import { XMAS } from '../src/data/xmas.js';
import { xmasDay, lineFor, markSaid, talkerOf, passerAt, freshXmas, GAP_MS } from '../src/glue/xmas.rules.js';
import { test as cond } from '../src/core/cond.js';
import { fresh } from '../src/core/state.js';
import { CAST, SCRIPTS } from '../src/data/story/index.js';
import { movesStory } from '../src/glue/bonds.rules.js';
import { allAnchors } from '../src/world/maps.js';

const D = (y, m, d, h = 12) => new Date(y, m - 1, d, h);

test('window: 1 December to 6 January, by the date', () => {
  assert.equal(isXmas(D(2026, 11, 30, 23)), false);
  assert.equal(isXmas(D(2026, 12, 1, 0)), true);
  assert.equal(isXmas(D(2026, 12, 25)), true);
  assert.equal(isXmas(D(2026, 12, 31, 23)), true);
  assert.equal(isXmas(D(2027, 1, 1)), true);
  assert.equal(isXmas(D(2027, 1, 6, 23)), true);
  assert.equal(isXmas(D(2027, 1, 7, 0)), false);
  assert.equal(isXmas(D(2026, 7, 15)), false);
  assert.equal(isXmas('nonsense'), false);
});

test('debug day: YYYY-MM-DD at noon, nonsense is null', () => {
  assert.equal(dayKey(parseDay('2026-12-05')), '2026-12-05');
  assert.equal(parseDay('2026-12-05').getHours(), 12);
  assert.equal(parseDay('2026-02-30'), null);
  assert.equal(parseDay('5 dicembre'), null);
  assert.equal(parseDay(null), null);
});

test('season: winter outdoors in the window whatever the chapter; unchanged outside it', () => {
  for (const ch of [0, 1, 2, 3, 4]) {
    for (const m of ['village', 'forest', 'malva', 'cottage', 'court', 'meeting', 'shop']) assert.equal(seasonFor(m, ch, true), 'winter', `${m} ch${ch}`);
    assert.equal(seasonFor('depths', ch, true), 'autumn');
  }
  // outside the window: as before
  assert.equal(seasonFor('village', 1), 'winter');
  assert.equal(seasonFor('village', 2), 'spring');
  assert.equal(seasonFor('village', 3), 'autumn');
  assert.equal(seasonFor('forest', 2), 'spring');
  assert.equal(seasonFor('forest', 3), 'autumn');
  assert.equal(seasonFor('shop', 2, false), 'spring');
  assert.equal(seasonFor('depths', 1), 'autumn');
  assert.equal(lightFor('village', 4), 'dawn'); // the light is not touched
});

test('falling snow: comes and goes, 2-4 minutes of snow and 4-8 of pause, the same answer for the same minute', () => {
  const start = D(2026, 12, 5, 0).getTime(), end = start + 24 * 3600e3;
  const runs = [];
  let t = start, cur = snowAt(t);
  while (cur.until < end) {
    const next = snowAt(cur.until);
    assert.notEqual(next.on, cur.on, 'it alternates');
    runs.push({ on: cur.on, min: (cur.until - Math.max(t, start)) / 60000, first: t === start });
    t = cur.until; cur = next;
  }
  const full = runs.filter((r) => !r.first).slice(0, -1);
  assert.ok(full.length > 100, 'many periods in a day');
  for (const r of full) {
    const [a, b] = r.on ? SNOW_MIN : PAUSE_MIN;
    assert.ok(r.min >= a - 0.01 && r.min <= b + 0.01, `${r.on ? 'snow' : 'pause'} ${r.min}`);
  }
  const share = full.filter((r) => r.on).reduce((s, r) => s + r.min, 0) / full.reduce((s, r) => s + r.min, 0);
  assert.ok(share > 0.2 && share < 0.5, `snowing about a third of the time (${share.toFixed(2)})`);
  // deterministic, and it toggles within a quarter of an hour from any moment
  const m = start + 5 * 3600e3 + 123456;
  assert.deepEqual(snowAt(m), snowAt(m));
  assert.ok(snowAt(m).until - m <= 8 * 60000 + 1);
});

test('lines: 3-5 for each witch and Tartufo, 2-3 for the others; full sentences; known speakers', () => {
  const witches = ['malva', 'ortica', 'edera', 'ginepra', 'tartufo'];
  for (const [who, p] of Object.entries(XMAS)) {
    const n = p.lines.length;
    if (witches.includes(who)) assert.ok(n >= 3 && n <= 5, `${who}: ${n}`); else assert.ok(n >= 2 && n <= 3, `${who}: ${n}`);
    assert.ok(p.say || p.pass || p.cat, `${who} speaks somewhere`);
    for (const l of p.lines) {
      assert.ok(l.t.length > 40 && l.t.length < 320, `${who}: length`);
      assert.match(l.t, /[.?!)]$/, `${who}: ends a sentence`);
      if (p.cat) assert.match(l.t, /^\(.*\)$/, 'Tartufo thinks in parentheses');
      else assert.doesNotMatch(l.t, /^\(|«|»/, `${who}: no parentheses or quotes inside`);
      cond(l.when ?? null, fresh()); // the condition parses
    }
    for (const ref of p.pass?.at || []) assert.ok(allAnchors()[ref], `${who}: anchor ${ref}`);
  }
  for (const w of ['malva', 'ortica', 'edera', 'ginepra', 'bottegaio']) assert.ok(XMAS[w].say, `${w} speaks in free talks`);
  for (const w of ['mugnaio', 'becchino']) assert.ok(XMAS[w].pass, `${w} speaks in passing`);
  assert.ok(Object.keys(XMAS).filter((k) => k.startsWith('passante')).length >= 2);
});

test('free talks only: the people with a line have free talks in the cast, scenes are left alone', () => {
  for (const [who, p] of Object.entries(XMAS)) for (const c of p.talk || []) {
    const free = CAST.filter((e) => e.kind === 'npc' && e.who === c && !movesStory(e.script, SCRIPTS));
    assert.ok(free.length, `${who} has a free talk`);
    assert.equal(talkerOf(c, XMAS), who);
  }
  assert.equal(talkerOf('miller', XMAS), null);
  assert.equal(talkerOf('conestabile', XMAS), null);
  // the scenes of the main path move the story: never a Christmas line before them
  for (const s of ['c1.shop', 'c2.fire', 'f.last', 'c3.edera']) assert.ok(movesStory(s, SCRIPTS), s);
});

test('one line per person per day, in turn, and a new day starts over', () => {
  const date = D(2026, 12, 5);
  let x = xmasDay(freshXmas(), dayKey(date));
  const a = lineFor({ who: 'ortica', people: XMAS, x, date });
  assert.equal(a.i, 0);
  x = markSaid(x, 'ortica', a.i);
  assert.equal(lineFor({ who: 'ortica', people: XMAS, x, date }), null, 'once a day');
  assert.ok(lineFor({ who: 'ginepra', people: XMAS, x, date }), 'the others still speak');
  x = xmasDay(x, '2026-12-05');
  assert.equal(lineFor({ who: 'ortica', people: XMAS, x, date }), null, 'same day: still silent');
  const next = D(2026, 12, 6);
  x = xmasDay(x, dayKey(next));
  const b = lineFor({ who: 'ortica', people: XMAS, x, date: next });
  assert.equal(b.i, 1, 'the next line, not the same again');
  // a week of talks: never the same line twice in a row
  let y = freshXmas(), prev = null;
  for (let d = 1; d <= 20; d++) {
    const dt = D(2026, 12, d); y = xmasDay(y, dayKey(dt));
    const l = lineFor({ who: 'malva', people: XMAS, x: y, date: dt, test: (c) => cond(c, { ...fresh(), chapter: 2, step: 'c2.client', powers: { ...fresh().powers, cat: true } }) });
    assert.ok(l); assert.notEqual(l.t, prev); prev = l.t; y = markSaid(y, 'malva', l.i);
  }
});

test('conditions and dates: a line she cannot understand yet, or one that waits for the solstice, is skipped', () => {
  const s = { ...fresh(), chapter: 1, step: 'c1.client' };
  const t = (c) => cond(c, s);
  const late = D(2026, 12, 28);
  for (let i = 0; i < 12; i++) {
    const x = { day: dayKey(late), said: {}, n: { malva: i, edera: i } };
    const m = lineFor({ who: 'malva', people: XMAS, x, date: late, test: t });
    assert.ok(!/notte più lunga dell'anno/.test(m.t), 'after the 21st no "manca poco"');
    assert.ok(!/gatto/.test(m.t), 'no cat before she has him');
    const e = lineFor({ who: 'edera', people: XMAS, x, date: late, test: t });
    assert.ok(!/Rosalba/.test(e.t));
  }
});

test('in passing: near the place, if she knows the person, once a day', () => {
  const anchors = allAnchors(), date = D(2026, 12, 5);
  const c2 = { ...fresh(), chapter: 2, step: 'c2.client' };
  const t = (c) => cond(c, c2);
  const at = (ref, dx = 0) => ({ map: anchors[ref].map, x: anchors[ref].x + dx, y: anchors[ref].y });
  let x = xmasDay(null, dayKey(date));
  assert.equal(passerAt({ where: at('forest.mill'), anchors, people: XMAS, x, date, test: t }), 'mugnaio');
  assert.equal(passerAt({ where: at('forest.mill', 8), anchors, people: XMAS, x, date, test: t }), null, 'too far');
  assert.equal(passerAt({ where: at('village.malva_door'), anchors, people: XMAS, x, date, test: t }), 'malva');
  x = markSaid(x, 'malva', 0);
  assert.equal(passerAt({ where: at('village.malva_door'), anchors, people: XMAS, x, date, test: t }), null, 'already spoken today');
  // she has not met them yet: nobody calls from the mill or from Edera's nook
  const early = (c) => cond(c, { ...fresh(), chapter: 2, step: 'c2.ortica' });
  assert.equal(passerAt({ where: at('forest.mill'), anchors, people: XMAS, x: freshXmas(), date, test: early }), null);
  assert.equal(passerAt({ where: at('forest.ortica_hut'), anchors, people: XMAS, x: freshXmas(), date, test: early }), null);
  assert.equal(passerAt({ where: at('depths.edera_nook'), anchors, people: XMAS, x: freshXmas(), date, test: t }), null);
  assert.ok(GAP_MS >= 60000, 'a pause between passing lines');
});
