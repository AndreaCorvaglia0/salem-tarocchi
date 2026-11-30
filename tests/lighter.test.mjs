// Lighter readings (notes/natale.md, A): the smoke rite is switched off in one place, the preambles are gone.
// The screens need a DOM, so the flows are checked in their source; the switch and the saved state for real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RITE_ON, AIRS, GIFTS } from '../src/data/rite.js';
import { fresh, parseSave } from '../src/core/state.js';
import { normRite, afterMade } from '../src/glue/rite.rules.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('the rite: one switch, off; run and after become no-ops before touching anything', () => {
  assert.equal(RITE_ON, false);
  const g = src('src/glue/rite.js');
  assert.match(g, /import \{[^}]*RITE_ON[^}]*\} from '\.\.\/data\/rite\.js'/);
  const run = g.slice(g.indexOf("provide('rite.run'"), g.indexOf('const CSS'));
  const first = run.split('\n').find((l) => /RITE_ON/.test(l));
  assert.match(first, /if \(!RITE_ON\) return \{ air: null, bypass: true, off: true \};/);
  assert.ok(run.indexOf('!RITE_ON') < run.indexOf('state.rite'), 'off before state.rite is read or written (no gift, no scene)');
  const after = g.slice(g.indexOf("provide('rite.after'"), g.indexOf("provide('rite.state'"));
  assert.ok(after.indexOf('if (!RITE_ON) return null;') > 0 && after.indexOf('if (!RITE_ON) return null;') < after.indexOf('TEXT.fact'), 'no fact line, no «E Malva?»');
  // her tradition in the grimoire is the rite's too
  assert.match(src('src/ui/io.js'), /const fumi = RITE_ON \? traditionLines\(state\.rite\) : \[\]/);
  // the code is kept: the data and the overlay are still there
  assert.ok(Object.keys(AIRS).length === 5 && GIFTS.length === 2);
});

test('the rite off keeps the saved state as it is; Ortica\'s «tua» sage still works', () => {
  const saved = { n: 7, owned: ['rosa', 'salvia', 'alloro', 'cipresso'], gifts: { salvia: true }, mine: { amore: 'alloro' }, lineDay: '2026-11-20', malva: true };
  const s = parseSave(JSON.stringify({ started: true, rite: saved }));
  for (const [k, v] of Object.entries(saved)) assert.deepEqual(s.rite[k], v, k);
  assert.deepEqual(fresh().rite.owned, ['rosa', 'alloro', 'cipresso']);
  const r = afterMade(normRite(undefined), 'salvia');
  assert.equal(r.made.salvia, true);
  assert.ok(r.owned.includes('salvia'));
});

test('the reading for herself starts at the question: no Reader intro', () => {
  const ui = src('src/ui/selfread.js');
  assert.ok(!/INTRO|intro\(scr\)|selfread\.intro/.test(ui), 'the four intro screens are gone');
  const flow = ui.slice(ui.indexOf('export function openSelfRead'));
  const firstAwait = flow.slice(flow.indexOf('(async () => {')).match(/await guard\((\w+)\(/);
  assert.equal(firstAwait[1], 'theme', 'the first step is the question');
  for (const kept of ['tryFirst(', 'readingNodes(', "'readings.keep'"]) assert.ok(flow.includes(kept), kept);
  assert.ok(!/selfread\.intro/.test(src('src/glue/selfread.js')));
});

test('a client reading: no hello screen, no «Mescolo»; who and what sit on top of the first draw', () => {
  const r = src('src/systems/reading.js');
  assert.ok(!/'Mescolo'|'Comincio'/.test(r), 'no separate tap before the draw');
  assert.match(r, /ids\[i\] = await pick\(\{.*head: hello\(\), rng \}\)/);
  const hello = r.slice(r.indexOf('const hello = () =>'), r.indexOf('if (!self && has(\'rite.run\'))'));
  for (const part of ['cl.name', 'cl.look', 'cl.hello', 'cl.question', 'sp.name']) assert.ok(hello.includes(part) || hello.includes(part.replace('cl.name', 'nm')), part);
  assert.match(r, /greeted \? null : hello\(\)/, 'with every card given, the table shows them instead');
  const d = src('src/systems/draw.js');
  assert.match(d, /head: top = null/);
  assert.match(d, /scr\.setBody\(top, root\)/);
});
