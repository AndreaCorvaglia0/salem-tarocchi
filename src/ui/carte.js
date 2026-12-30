// The "Carte" ribbon: a few quiet entries (after the ending the divided deck comes first; lessons, review, a reading
// with my own deck), then the 22 slots: the Fool apart, three rows of seven. A found card shows its image
// (veiled until its first star), three star marks and a red dot when it is due again; a missing one
// shows a silhouette and, on tap, the rumour of where it hides; a confiscated one looks taken away.
// Il Famiglio (Tartufo's own card, from the Advent bag of 8 December) sits apart, out of the deck, once
// she has opened that bag: tap to see it large.
import { h, css, openOverlay } from '../core/dom.js';
import { state } from '../core/state.js';
import { call } from '../core/services.js';
import { CARD } from '../data/cards.base.js';
import { sheet } from '../data/cards.js';
import { PENCIL, RED } from './paper.js';
import { slot, slotCss } from './slots.js';
import { majorSlots, lessonsShown } from './logic.js';
import { openLessons } from './lessons.js';
import { openMinors } from './minors.js';
import { MISSIONS } from '../data/deck/missions.js';
import { missionStatus, newCards, deckOpen } from '../story/deck.js';
import { showCard } from './cardpage.js';
import { dueIds } from '../core/progress.js';
import { onEscape } from './book.js';

const CSS = `
.cs-ent{list-style:none;padding:0;margin:6px 0 4px!important}
.cs-ent li{line-height:30px}
.cs-ent .n{color:${PENCIL};font-size:18px}
.cs-fool{display:flex;align-items:center;gap:14px;margin:14px 0 4px}
.cs-fool .cs-slot{width:58px}
.cs-fool p{font-size:19px;line-height:25px;color:${PENCIL}}
.cs-fam{display:flex;align-items:center;gap:14px;margin:14px 0 4px}
.cs-fam .cs-slot{flex:none;width:58px}
.cs-fam .fr img{width:100%;height:100%;object-fit:cover;display:block}
.cs-fam p{font-size:19px;line-height:25px;color:${PENCIL}}
.cs-famzoom{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:#07060bf2;cursor:zoom-out;animation:gx-fade .15s}
.cs-famzoom img{max-width:96vw;max-height:94vh;box-shadow:0 10px 40px #000}
.cs-row{margin-top:14px}
.cs-row .lb{font-size:18px;line-height:22px;color:${PENCIL};margin-bottom:4px}
.cs-cap{min-height:62px;margin-top:14px!important;line-height:28px}
.cs-cap b{font-weight:700}
.cs-legend{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;font-size:18px;color:${PENCIL}}
.cs-legend i{display:inline-block;width:10px;height:10px;border-radius:50%;background:${RED};margin-right:6px;vertical-align:1px}
`;

// call another area's service with the grimoire hidden, then come back to it
async function away(ctx, name, args) {
  ctx.book.el.style.visibility = 'hidden';
  try { await call(name, args); } finally { ctx.book.el.style.visibility = ''; ctx.rerender(); }
}

export function cartePages(ctx) {
  css('ui-carte', CSS); slotCss();
  const { fool, rows } = majorSlots();
  const cap = h('p.cs-cap', { role: 'status' }, h('span.pencil', {}, 'Tocca una carta per aprirla.'));
  const slots = [];
  const tap = async (id, sl, b) => {
    for (const s of slots) s.classList.remove('on');
    cap.classList.add('gx-live');
    const c = CARD[id] || {}, S = sheet(id) || {};
    if (sl.kind === 'missing') { b.classList.add('on'); cap.replaceChildren(h('b', {}, `${c.roman}. `), S.rumour || 'Nessuno sa dove sia.'); return; }
    if (sl.kind === 'taken') { b.classList.add('on'); cap.replaceChildren(h('b', {}, `${c.name}: `), 'sequestrata dal tribunale. La riprendo al deposito, rispondendo su di lei.'); return; }
    await showCard(id);
    ctx.rerender();
  };
  const mk = (id) => { const s = slot(id, tap); slots.push(s); return s; };
  // the four entries
  const lessons = lessonsShown();
  const due = dueIds().length;
  const entry = (t, n, fn) => h('li', h('button.gx-link', { type: 'button', onclick: fn }, h('span.ar', { 'aria-hidden': 'true' }, '→'), h('span.t', {}, t), n ? h('span.n', {}, n) : null));
  const ents = [
    entry('Le lezioni delle maestre', lessons.length ? `(${lessons.length})` : '', async () => { await openLessons({ study: ctx.study }); }),
    entry('Ripassare', due ? `· ${due} da ripassare` : '', () => away(ctx, 'review.open', {})),
    entry('Leggere con il mio mazzo vero', '', () => away(ctx, 'reading.free')),
  ];
  if (state.flags?.['ending.seen']) {
    const fresh = deckOpen(state) ? MISSIONS.filter((m) => ['new', 'on'].includes(missionStatus(m, state)) && newCards(m, state).length).length : 0;
    ents.unshift(entry('Il mazzo diviso: le carte piccole', fresh ? `· ${fresh === 1 ? 'una storia' : `${fresh} storie`} con carte nuove` : '', async () => { await openMinors({ study: ctx.study }); ctx.rerender(); }));
  }
  const L = [h('h2', {}, 'Le carte'), h('ul.cs-ent', ents)];
  L.push(h('div.cs-fool', mk(fool), h('p', {}, 'Il Matto, lo zero. Sono io.')));
  if (state.avvento?.opened?.[8]) L.push(famiglio());
  const titles = ['I – VII · il villaggio', 'VIII – XIV · il bosco', 'XV – XXI · il buio'];
  const R = rows.map((ids, i) => h('div.cs-row', h('div.lb', {}, titles[i]), h('div.cs-grid', ids.map(mk))));
  R.push(cap);
  if (due || Object.values(state.cards || {}).some((c) => c.found)) R.push(h('div.cs-legend', h('span', {}, h('i'), 'da ripassare'), h('span', {}, '★ una stella per ogni cosa che so')));
  return { L, R, single: true };
}

// Tartufo's card: out of the deck, next to it. Shown only once she has opened the bag of 8 December.
function famiglio() {
  const src = 'avvento/famiglio.webp';
  const open = () => {
    const el = h('div.cs-famzoom', { role: 'dialog', 'aria-label': 'Il Famiglio' }, h('img', { src, alt: 'Il Famiglio: Tartufo sul suo tiragraffi' }));
    const close = openOverlay(el);
    const pop = onEscape(() => { pop(); close(); });
    el.onclick = () => { pop(); close(); };
  };
  const b = h('button.cs-slot.awake', { type: 'button', 'aria-label': 'Il Famiglio', onclick: open },
    h('span.fr', h('span.gx-veil', {}, h('img', { src, alt: '', loading: 'lazy', decoding: 'async' }))));
  return h('div.cs-fam', b, h('p', {}, 'Il Famiglio, fuori dal mazzo. Non sta in fila con le altre: sta accanto, e fa la guardia.'));
}
