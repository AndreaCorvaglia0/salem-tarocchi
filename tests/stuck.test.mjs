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

test('no scene of the main path hangs on one exact tile', async () => {
  const { MAPS } = await import('../src/world/maps.js');
  for (const st of MAIN.filter((s) => s.chapter >= 1)) {
    setState(full(st));
    const here = CAST.filter((c) => cond(c.when) && c.at?.split('.')[0] === st.at.split('.')[0] && (c.at === st.at || c.kind === 'npc'));
    const use = here.filter((c) => c.at === st.at && c.kind !== 'zone'), zones = here.filter((c) => c.at === st.at && c.kind === 'zone');
    assert.ok(use.length || zones.some((z) => z.go), `${st.id}: nobody to talk to, nothing to use, and only a hidden spot to step on`);
    for (const z of zones.filter((x) => x.go)) {
      const m = MAPS()[z.at.split('.')[0]], a = m.anchors[z.at]; let n = 0;
      for (let dx = -z.r; dx <= z.r; dx++) for (let dy = -z.r; dy <= z.r; dy++) if (!m.isSolid(a.x + dx, a.y + dy)) n += 1;
      assert.ok(n >= 3, `${st.id}: only ${n} tiles start it`);
    }
    // whoever stands there only for this step starts the scene: nobody just says "go and stand over there"
    const only = here.filter((c) => c.kind === 'npc' && JSON.stringify(c.when ?? '').includes(`"${st.id}"`) && !/chapterMin|stepIn/.test(JSON.stringify(c.when ?? '')));
    const main = new Set([...use, ...zones].filter((c) => JSON.stringify(c.when ?? '').includes(`"${st.id}"`)).map((c) => c.script));
    for (const c of only) assert.ok(main.has(c.script), `${st.id}: ${c.id} plays ${c.script}, not the scene`);
  }
});

test('stirring: a crooked circle, a square and a rub all count', async () => {
  const { turns } = await import('../src/ui/interests/turns.js');
  const run = (pts) => {
    const on = {}, el = { style: {}, addEventListener: (k, f) => { on[k] = f; }, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }) };
    let n = 0; turns(el, () => { n += 1; });
    on.pointerdown({ clientX: pts[0][0], clientY: pts[0][1], pointerId: 1 });
    for (const [x, y] of pts.slice(1)) on.pointermove({ clientX: x, clientY: y });
    return n;
  };
  const circle = (k, r = 70) => Array.from({ length: 25 }, (_, i) => [100 + r * Math.cos(i / 24 * 2 * Math.PI * k), 100 + r * 0.6 * Math.sin(i / 24 * 2 * Math.PI * k)]);
  assert.equal(run(circle(0.95)), 1, 'almost a circle, and squashed');
  assert.equal(run([[40, 40], [160, 40], [160, 160], [40, 160], [40, 60]]), 1, 'a square');
  assert.ok(run([[40, 100], [160, 105], [45, 98], [160, 100]]) >= 1, 'back and forth');
  assert.equal(run([[90, 90], [95, 92]]), 0, 'a touch is not a turn');
});

test('the world is held only through hold(): a change of map in the middle never leaves her frozen', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const dir = new URL('../src/world/scene/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const n = (readFileSync(new URL(f, dir), 'utf8').match(/busy(\+\+|--)/g) || []).length;
    assert.equal(n, f === 'World.js' ? 2 : 0, `${f}: use hold() and the function it gives back`);
  }
});

test('nobody shuts a road: whoever stands in a passage can be walked past', async () => {
  const { seals } = await import('../src/world/seals.js');
  const { MAPS, anchorOf } = await import('../src/world/maps.js');
  const v = MAPS().village, walk = (x, y) => !v.isSolid(x, y) || v.at(x, y) === '+';
  // the child before the black door, 28 December 2026: he stood on the only way out of the shop
  const d = anchorOf('village.shop_door');
  assert.ok(seals(d.x, d.y, walk) || seals(d.x + 1, d.y, walk), 'the alley of the black door is one tile wide');
  const sq = anchorOf('village.square');
  assert.equal(seals(sq.x, sq.y, walk), false, 'in the open square people stay solid');
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../src/world/scene/things.js', import.meta.url), 'utf8'), /!this\.shuts\(n\)/);
});

test('the trial is held once: closed after the verdict, the game goes on from there', async () => {
  const { SCRIPTS } = await import('../src/data/story/index.js');
  const all = JSON.stringify(SCRIPTS['c3.trial']);
  assert.match(all, /trial\.won/); assert.match(all, /c3\.verdict/); assert.match(all, /c3\.hearing/);
  assert.ok(!/"exam"/.test(JSON.stringify(SCRIPTS['c3.verdict'])), 'no second exam');
});

test('a hint never eats a touch meant for what is under it (index.html gives #ui > * pointer-events: auto)', async () => {
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../src/ui/hint.js', import.meta.url), 'utf8'), /\n\.uh\{.*pointer-events:none!important\}/);
});
