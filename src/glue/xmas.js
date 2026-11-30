// Christmas in the talk (notes/natale.md, B; lines: data/xmas.js; rules: xmas.rules.js). Only from 1 December
// to 6 January (core/xmas.js), at most one line per person per day, never inside a story scene.
// - a free talk with Malva, Ortica, Edera, Ginepra or the shopkeeper may open with their Christmas line
//   (queued before the person's own script, as the popularity line in glue/bonds.js)
// - in passing: walking near Malva's window, Ortica's hut, Edera's nook, the shop, the mill, the graveyard
//   or a few village spots, a line comes as a toast; Tartufo thinks his once a day outdoors
// Service xmas.pass(who): say `who`'s passing line now, ignoring place and pause (debug, screenshots).
import { on } from '../core/bus.js';
import { call, has, provide } from '../core/services.js';
import { state, save } from '../core/state.js';
import { blocked } from '../core/dom.js';
import { test, fill } from '../core/cond.js';
import { xmasNow, today, dayKey } from '../core/xmas.js';
import { XMAS } from '../data/xmas.js';
import { CAST, SCRIPTS } from '../data/story/index.js';
import { movesStory } from './bonds.rules.js';
import { xmasDay, lineFor, markSaid, talkerOf, passerAt, toastMs, passText, GAP_MS, CAT_AFTER_MS } from './xmas.rules.js';

const OUTDOOR = ['village', 'forest'];
// today's memory, kept in the save (a new key with its default here: old saves start empty)
function memory(date) {
  const w = state.world || (state.world = {});
  w.xmas = xmasDay(w.xmas, dayKey(date));
  return w.xmas;
}
function take(who, date) {
  const x = memory(date), l = lineFor({ who, people: XMAS, x, date, test });
  if (!l) return null;
  state.world.xmas = markSaid(x, who, l.i);
  save();
  return fill(l.t);
}

// ---- free talks ---------------------------------------------------------------------------------
on('talk', ({ id } = {}) => {
  if (!xmasNow()) return;
  const e = (CAST || []).find((c) => c.id === id && c.kind === 'npc' && test(c.when ?? null));
  const who = e && talkerOf(e.who, XMAS);
  if (!who || movesStory(e.script, SCRIPTS)) return;
  const t = take(who, today());
  if (t && has('story.run')) call('story.run', [{ say: XMAS[who].say, t }]);
});

// ---- in passing ----------------------------------------------------------------------------------
let playMs = 0, outMs = 0, lastTick = Date.now(), lastLine = -Infinity, anchors = null;
const busy = async () => blocked() || (has('story.busy') && !!(await call('story.busy')));
const show = (text) => { if (text && has('hud.toast')) call('hud.toast', text, { ms: toastMs(text) }); };

function passLine(who, date) {
  const p = XMAS[who];
  if (!p) return null;
  const t = take(who, date);
  return t ? (p.cat ? t : passText(p.pass, t)) : null;
}

async function tick() {
  if (!state.started || !xmasNow() || playMs - lastLine < GAP_MS || !has('world.where')) return;
  if (await busy()) return;
  if (globalThis.document?.querySelector?.('.hud-toast,.uh.on')) return; // another line or a hint is on screen: wait for it to go
  const w = await call('world.where');
  if (!w || w.fog) return;
  if (!anchors && has('world.anchors')) anchors = await call('world.anchors');
  const date = today();
  let text = null;
  const who = passerAt({ where: w, anchors, people: XMAS, x: memory(date), date, test });
  if (who) text = passLine(who, date);
  else if (state.powers?.cat && OUTDOOR.includes(w.map) && outMs >= CAT_AFTER_MS) text = passLine('tartufo', date);
  if (text) { lastLine = playMs; show(text); }
}

setInterval(() => {
  const t = Date.now(), d = Math.min(5000, t - lastTick);
  lastTick = t;
  if (globalThis.document?.hidden) return; // play time only while the page is visible
  playMs += d;
  if (has('world.where')) Promise.resolve(call('world.where')).then((w) => { if (w && OUTDOOR.includes(w.map)) outMs += d; }).catch(() => {});
}, 1000);
setInterval(() => { tick().catch((e) => console.warn('[xmas]', e)); }, 5000);

provide('xmas.pass', (who) => {
  const text = passLine(who, today());
  if (text) { lastLine = playMs; show(text); }
  return Promise.resolve(text);
});
