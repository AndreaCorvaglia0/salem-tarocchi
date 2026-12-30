// «Il mazzo diviso», after the ending: the 56 small cards, four suits of fourteen, and the stories that teach them
// (data/deck). A story says at once what it brings: a gold tag and covered cards for the NEW ones, a pencil tag and the
// picture for those she has. She may choose any open one («Seguila»); left alone, the game follows the next with a
// new card. openMinors() -> Promise.
import { h, css } from '../core/dom.js';
import { state } from '../core/state.js';
import { CARD, SUITS } from '../data/cards.base.js';
import { PENCIL } from './paper.js';
import { slot, slotCss } from './slots.js';
import { minorSlots } from './logic.js';
import { openSheet } from './sheet.js';
import { showCard } from './cardpage.js';
import { call, has } from '../core/services.js';
import { MISSIONS, KEEPERS } from '../data/deck/missions.js';
import { missionStatus, missionBegun, newCards, tagOf, deckOpen } from '../story/deck.js';
import { cardUrl } from '../core/dom.js';
import { RED, INK } from './paper.js';

const slotFound = (id) => !!state.cards?.[id]?.found;
const ZONE = { w: 'nel bosco', c: 'lungo il fiume', s: 'sulle alture', p: 'al mercato' };
const CSS = `
.mn-suit{margin-top:16px}
.mn-suit .lb{display:flex;justify-content:space-between;align-items:baseline;font-size:21px;line-height:26px;margin-bottom:6px}
.mn-suit .lb small{font-size:18px;color:${PENCIL}}
.mn-ms{margin:10px 0 0;padding:10px 12px 12px;border:1.5px solid ${INK}44;border-radius:10px;background:#f6edd6aa}
.mn-ms.new{border-color:#b98a2c;background:#fbf1d2}
.mn-ms.on{border:2px solid ${RED}}
.mn-ms.later,.mn-ms.done{background:none;border-style:dashed}
.mn-ms h3{margin:0;font-size:23px;line-height:27px;font-weight:700}
.mn-ms p{font-size:18px;line-height:23px;color:${PENCIL}}
.mn-tag{display:inline-block;margin:0 0 5px;padding:1px 10px 2px;border-radius:12px;font-size:17px;line-height:22px}
.mn-tag.new{background:#b98a2c;color:#fff9e8}.mn-tag.old{border:1.2px solid ${PENCIL};color:${PENCIL}}.mn-tag.done,.mn-tag.later{padding-left:0;color:${PENCIL}}
.mn-more{margin-left:7px;font-size:17px;color:${PENCIL}}
.mn-r{display:flex;align-items:center;gap:12px;margin-top:7px}
.mn-th{display:flex;gap:6px;flex:1}
.mn-th span{width:32px;aspect-ratio:350/600;border-radius:3px;background:#d9cba8 center/cover no-repeat;box-shadow:0 1px 3px #0005;opacity:.85}
.mn-th span.n{background:repeating-linear-gradient(135deg,#f3dfa0 0 5px,#ecd384 5px 10px);box-shadow:0 0 0 1.6px #b98a2c;display:grid;place-items:center;opacity:1}
.mn-th span.n::after{content:'?';font-size:21px;color:#8a6414}
.mn-go{flex:none;min-height:44px;padding:0 16px;border-radius:10px;border:2px solid ${RED};background:${RED};color:#fbf3e2;font:inherit;font-size:20px;cursor:pointer}
.mn-go.q{background:none;color:${INK};border:1.5px solid ${INK}77}
.mn-fol{flex:none;color:${RED};font-size:19px}
.mn-in{margin:4px 0 0!important;font-size:19px;line-height:25px;color:${PENCIL}}
.mn-cap{min-height:56px;margin-top:14px!important}
`;

// one story: its tag first, then the title, the cards, the button
function missionBox(m, sheet, studying) {
  const st = missionStatus(m, state), fresh = newCards(m, state), t = tagOf(m, state), begun = missionBegun(m, state);
  const tag = st === 'done' ? h('span.mn-tag.done', {}, 'Fatta') : h(`span.mn-tag.${t.kind}`, {}, t.t);
  const pick = async () => { const ok = await call('deck.pick', m.id); if (ok) { sheet.close(); if (has('grimoire.close')) call('grimoire.close'); } };
  const act = studying || st === 'done' || st === 'later' ? null
    : st === 'on' ? h('span.mn-fol', {}, 'la sto seguendo')
      : h(`button.mn-go${st === 'old' ? '.q' : ''}`, { type: 'button', onclick: pick }, begun ? 'Riprendila' : st === 'old' ? 'Ascoltala' : 'Seguila');
  return h(`div.mn-ms.${st}`, {}, tag, st !== 'done' && t.more ? h('span.mn-more', {}, t.more) : null, h('h3', {}, m.title),
    st === 'later' ? h('p', {}, 'Viene dopo quella qui sopra.') : h('p', {}, m.tease),
    h('div.mn-r', {}, h('div.mn-th', {}, m.cards.map((id) => (fresh.includes(id) ? h('span.n', { title: 'nuova' }) : h('span', { style: { backgroundImage: `url(${cardUrl(id)})` } })))), act));
}

export function openMinors({ study = false } = {}) {
  css('ui-minors', CSS); slotCss();
  return openSheet({ label: 'Il mazzo diviso', build: (sheet) => {
    const cap = h('p.mn-cap.pencil', { role: 'status' }, 'Tocca una carta per aprirla, o un posto vuoto per sapere dove si trova.');
    const open = deckOpen(state);
    const stories = (suit) => (open ? MISSIONS.filter((m) => m.suit === suit).map((m) => missionBox(m, sheet, study)) : []);
    const suit = (s) => {
      const n = s.ids.filter((id) => CARD[id] && slotFound(id)).length, K = KEEPERS[s.suit];
      return h('div.mn-suit', h('div.lb', h('span', {}, s.name), h('small', {}, `${n} su 14 · ${SUITS[s.suit]?.element || ''}`)),
        h('div.cs-grid', s.ids.map((id) => slot(id, async (cid, sl) => {
          cap.classList.add('gx-live');
          if (sl.kind === 'missing') {
            const m = MISSIONS.find((x) => x.cards.includes(cid));
            cap.textContent = `${CARD[cid].name}: ancora da trovare, ${ZONE[s.suit]}${m ? `. È nella storia «${m.title}»` : ', nell\'erba alta'}.`; cap.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); return;
          }
          if (sl.kind === 'taken') { cap.textContent = `${CARD[cid].name}: sequestrata.`; return; }
          await showCard(cid); sheet.refill(true);
        }))), ...stories(s.suit), open && K?.later && n < 14 ? h('p.mn-in', {}, `${K.later} Intanto le carte si trovano ${K.where}, nell'erba alta.`) : null);
    };
    const all = minorSlots(), big = stories('m');
    return { L: [h('h2', {}, 'Il mazzo diviso'), h('p.mn-in', {}, open ? 'Le streghe mi ridanno le carte piccole con la loro storia. In oro quelle che mi portano una carta nuova.' : 'Le carte piccole, un seme alla volta. I doppioni li scambio con Ginepra.'), cap,
      ...(big.length ? [h('div.mn-suit', h('div.lb', h('span', {}, 'Una carta grande')), ...big)] : []), suit(all[0]), suit(all[1])], R: [suit(all[2]), suit(all[3])], single: true };
  } });
}
