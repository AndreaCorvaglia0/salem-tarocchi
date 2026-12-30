// The screens of «Il mazzo diviso» (data/deck, glue/deck.js), in the night look of the trials (ui/trial.js):
//   beginScreen(m)        the title of a mission and its cards: which are new, which she has already
//   mineScreen(id)        a card she already has, taken out of her bag: large, with her own words
//   playScreen(spec)      which of these cards says it? A wrong one answers why, and she tries again -> true if right at once
//   orderScreen(spec)     the cards in the order of the story, one tap each -> true if right at once
//   endScreen(m, was)     what the mission leaves: the cards, new ones marked
// thumbs(m, isNew) is also the row of cards on the page of the small cards (ui/minors.js).
import { h, css, cardUrl, reducedMotion } from '../core/dom.js';
import { CARD, PEOPLE } from '../data/cards.base.js';
import { sheet } from '../data/cards.js';
import { state } from '../core/state.js';
import { call } from '../core/services.js';
import { FONT } from '../core/fonts.js';
import { trialScreen, onTap } from './trial.js';
import { tagOf, newCards } from '../story/deck.js';

const snd = (n) => { try { Promise.resolve(call('sound.play', n)).catch(() => {}); } catch { /* no sound */ } };
const CSS = `
.dk-in{animation:dkin .35s ease-out both}@keyframes dkin{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){.dk-in{animation:none}}
.dk-t{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:70vh;text-align:center}
.dk-t small{color:var(--dim);font-size:17px}.dk-t h1{margin:0;font-weight:400;font-size:34px;line-height:1.15}.dk-t p{margin:0;max-width:22em;font-size:19px}
.dk-row{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:6px 0 2px}
.dk-c{width:min(74px,20vw);display:flex;flex-direction:column;align-items:center;gap:6px}
.dk-c .im{position:relative;width:100%;aspect-ratio:350/600;border-radius:6px;background:#0b0710 center/cover no-repeat;box-shadow:0 5px 14px #0009,0 0 0 1.5px #e0b95e66}
.dk-c.new .im{background:repeating-linear-gradient(135deg,#241a30 0 8px,#2c203a 8px 16px);box-shadow:0 0 0 2px var(--gold,#e0b95e),0 0 18px #e0b95e55;display:grid;place-items:center}
.dk-c.new .im::after{content:'?';color:var(--gold,#e0b95e);font:30px ${FONT.serif}}
.dk-c.got .im{box-shadow:0 0 0 2px var(--gold,#e0b95e),0 0 18px #e0b95e77}
.dk-c b{font-weight:400;font-size:16px;line-height:1.1}.dk-c.new b,.dk-c.got b{color:var(--gold,#e0b95e)}.dk-c.old b{color:var(--dim,#bdae96)}
.dk-big{display:block;width:min(230px,58vw);aspect-ratio:350/600;margin:2px auto 0;border-radius:12px;background:#0b0710 center/cover no-repeat;box-shadow:0 16px 44px #000c,0 0 0 1.5px #e0b95e77}
.dk-nm{margin:0;text-align:center;font-size:25px}.dk-nm small{display:block;color:var(--dim);font-size:16px}
.dk-w{margin:0;text-align:center;font:27px/1.15 ${FONT.hand};color:#f3dfa6}
.dk-q{margin:4px 0 2px;font-size:21px;line-height:1.35;text-align:center;text-wrap:pretty}
.dk-who{margin:6px 0 -6px;text-align:center;color:var(--gold);font-size:17px}
.dk-pick{display:grid;grid-template-columns:repeat(var(--n),minmax(0,150px));justify-content:center;gap:12px;margin-top:4px}
.dk-pick.four{grid-template-columns:repeat(2,minmax(0,130px))}
.dk-p{position:relative;display:block;width:100%;aspect-ratio:350/600;padding:0;border:0;border-radius:9px;background:#0b0710 center/cover no-repeat;cursor:pointer;box-shadow:0 7px 18px #000a,0 0 0 1.5px #e0b95e55;transition:transform .2s,opacity .3s,box-shadow .3s}
.dk-p:active{transform:scale(.97)}.dk-p.no{opacity:.38}.dk-p.ok{box-shadow:0 0 0 3px #86c093,0 0 26px #86c09366}
.dk-p:disabled{cursor:default}.dk-p:focus-visible{outline:3px solid #fff}
.dk-p i{position:absolute;left:50%;top:-13px;transform:translateX(-50%);min-width:30px;height:30px;border-radius:15px;background:var(--gold);color:#2a1d05;font:700 19px/30px ${FONT.serif};text-align:center;box-shadow:0 2px 8px #000a}
.dk-re{min-height:74px;padding:12px 14px;border-radius:12px;background:var(--panel);border:2px solid var(--line);font-size:19px}
.dk-re.ok{border-color:#3d7a52}.dk-re.no{border-color:#9a4a42}.dk-re.idle{border-color:transparent;background:none;text-align:center;color:var(--dim);font-style:italic;font-size:17px}
.dk-re b{display:block;font-weight:400;color:var(--gold);font-size:17px}
`;
const screen = () => { const s = trialScreen({}); css('ui-deck', CSS); return s; };
const bg = (id) => ({ style: { backgroundImage: `url(${cardUrl(id)})` } });
const name = (id) => CARD[id]?.name || id;
const who = (id) => PEOPLE[id]?.name || id;

// kinds: id -> 'new' (she lacks it: a covered card), 'got' (found just now), 'old' (hers already)
export const thumbs = (m, kind) => h('div.dk-row', {}, m.cards.map((id) => { const k = kind(id); return h(`div.dk-c.${k}`, {}, h('span.im', k === 'new' ? {} : bg(id)), h('b', {}, k === 'old' ? 'ce l\'ho già' : 'nuova')); }));

export async function beginScreen(m) {
  const scr = screen(), fresh = new Set(newCards(m, state)), tag = tagOf(m, state);
  scr.set(h('div.dk-t.dk-in', {}, h('small', {}, `una storia di ${who(m.with)}`), h('h1', {}, m.title), h('p', {}, m.tease),
    thumbs(m, (id) => (fresh.has(id) ? 'new' : 'old')),
    h('small', {}, tag.kind === 'new' ? `In questa storia: ${tag.t}${tag.more ? `, ${tag.more}` : ''}.`
      : `${tag.t}: ${m.cards.length === 1 ? 'qui c\'è soltanto la sua storia' : 'qui ci sono soltanto le loro storie'}.`)));
  await onTap(scr, 'Comincia');
  scr.close();
}

export async function mineScreen(id) {
  const scr = screen(), words = (state.cards[id]?.words || []).filter((w) => String(w || '').trim());
  scr.set(h('p.dk-nm.dk-in', {}, h('small', {}, 'Questa è già mia'), name(id)), h('span.dk-big.dk-in', bg(id)),
    words.length ? h('p.dk-w.dk-in', {}, words.join(' · ')) : h('p.tr-help', {}, sheet(id)?.keywords?.slice(0, 3).join(' · ') || ''));
  snd('card');
  await onTap(scr, 'Continua');
  scr.close();
}

const reply = (el, kind, title, text) => { el.className = `dk-re dk-in ${kind}`; el.replaceChildren(...[title ? h('b', {}, title) : null, text].filter(Boolean)); if (!reducedMotion()) requestAnimationFrame(() => el.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })); };

export async function playScreen({ q, cards, right, why = {}, ok, who: w }) {
  const scr = screen(), re = h('div.dk-re.idle', {}, 'Tocca la carta giusta.');
  let first = true;
  const grid = h(`div.dk-pick${cards.length === 4 ? '.four' : ''}`, { style: { '--n': String(cards.length) } });
  grid.style.setProperty('--n', String(cards.length));
  scr.set(h('p.dk-who', {}, who(w)), h('p.dk-q.dk-in', {}, q), grid, re);
  await new Promise((done) => cards.forEach((id, i) => {
    const b = h('button.dk-p.dk-in', { type: 'button', 'aria-label': `Carta ${i + 1}: ${sheet(id)?.see || ''}`, ...bg(id) });
    b.onclick = () => {
      if (id === right) {
        for (const x of grid.children) { x.disabled = true; if (x !== b) x.classList.add('no'); }
        b.classList.add('ok'); snd('right'); reply(re, 'ok', name(id), ok); done();
      } else { first = false; b.disabled = true; b.classList.add('no'); snd('wrong'); reply(re, 'no', name(id), why[id] || 'Non è questa.'); }
    };
    grid.append(b);
  }));
  await onTap(scr, 'Continua');
  scr.close();
  return first;
}

// shuffled so that they never start in the right order
export function mixed(cards, rng = Math.random) {
  const a = [...cards];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.every((c, i) => c === cards[i]) ? [...a.slice(1), a[0]] : a;
}
export async function orderScreen({ q, cards, ok, no, who: w }) {
  const scr = screen(), re = h('div.dk-re.idle', {}, 'Tocca le carte una dopo l\'altra.');
  let first = true, got = [];
  const grid = h('div.dk-pick', {}); grid.style.setProperty('--n', String(cards.length));
  scr.set(h('p.dk-who', {}, who(w)), h('p.dk-q.dk-in', {}, q), grid, re);
  await new Promise((done) => {
    const btn = mixed(cards).map((id) => {
      const b = h('button.dk-p.dk-in', { type: 'button', 'aria-label': sheet(id)?.see || name(id), ...bg(id) });
      b.onclick = () => {
        if (got.includes(id)) return;
        got.push(id); b.append(h('i', {}, String(got.length))); snd('tap');
        if (got.length < cards.length) return;
        if (got.every((c, i) => c === cards[i])) { btn.forEach((x) => { x.disabled = true; x.classList.add('ok'); }); snd('right'); reply(re, 'ok', cards.map(name).join(', '), ok); done(); } else {
          first = false; snd('wrong'); reply(re, 'no', '', no); got = [];
          setTimeout(() => btn.forEach((x) => x.querySelector('i')?.remove()), 500);
        }
      };
      return b;
    });
    grid.append(...btn);
  });
  await onTap(scr, 'Continua');
  scr.close();
  return first;
}

export async function endScreen(m, gotNow = []) {
  const scr = screen(), n = gotNow.length, tell = m.cards.length === 1 ? 'racconta' : 'raccontano';
  scr.set(h('div.dk-t.dk-in', {}, h('small', {}, 'storia finita'), h('h1', {}, m.title), thumbs(m, (id) => (gotNow.includes(id) ? 'got' : 'old')),
    h('p', {}, n ? `${n === 1 ? 'Una carta nuova' : `${['', '', 'Due', 'Tre', 'Quattro', 'Cinque'][n]} carte nuove`}, e adesso so che cosa ${tell}.` : `Nessuna carta nuova, ma adesso so che cosa ${tell}.`)));
  snd('right');
  await onTap(scr, 'Continua');
  scr.close();
}
