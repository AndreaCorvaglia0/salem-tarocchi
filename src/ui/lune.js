// The moons of 2027 on the Advent page of 22 December (ui/avvento.js): a wall calendar, one month at a time.
// Seven columns, a moon with its true phase and the number of the day; the new and the full moon carry their name.
// The arrows say the month they lead to. Under it, in words: when the new and the full moon fall, what each is
// for, and one line about the month. It opens on January; once 2027 comes, on the current month with "oggi".
// A first version (the whole year as 365 small moons) had to be deciphered, so it went (Andrea, 28 Dec 2026).
// Data: data/lune.js. luneSheet(today) -> element.
import { h, css } from '../core/dom.js';
import { snd } from './sfx.js';
import { SERIF, HAND, GOLD } from './paper.js';
import { LUNE_YEAR, MESI, daysIn, firstWeekday, moonsOf, whenOf, angleOf, litPath } from '../data/lune.js';

const CSS = `
.ln{display:block;width:calc(100% + 44px);box-sizing:border-box;margin:-22px -22px 0;padding:14px 12px 12px;border-radius:14px 14px 0 0;background:radial-gradient(circle at 50% 46%,#24223a 0%,#171626 62%,#121120 100%);color:#efe4c8}
.ln-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}
.ln-top b{font:400 25px/1.1 ${SERIF};color:#ffe9a8;text-align:center}
.ln-top button{min-height:48px;padding:0 6px;border:0;background:none;color:#e2d3ae;font:italic 17px ${SERIF};text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ln-top button:last-child{text-align:right}
.ln-top button:disabled{visibility:hidden}
.av-card .ln-sub{margin:0 0 8px;text-align:center;font:21px/24px ${HAND};color:#cdbf9f}
.ln-grid{display:grid;grid-template-columns:repeat(7,1fr);row-gap:5px;text-align:center}
.ln-grid .wd{font:italic 14px/20px ${SERIF};color:#a99b7e}
.ln-day{min-height:51px;font:15px/16px ${SERIF};color:#cfc1a1}
.ln-day svg{display:block;width:32px;height:32px;margin:0 auto}
.ln-day em{display:block;font:italic 14px/14px ${SERIF};color:#ffe9a8}
.ln-day.big{color:#ffe9a8}
.ln-day.today em{color:#ffb08f}
.ln-note{margin:18px 0 18px;padding-bottom:10px;border-bottom:1px solid #a8946c66}
.ln-when{display:flex;align-items:center;gap:12px;margin:0 0 12px}
.ln-when svg{flex:none;width:40px;height:40px}
.ln-when b{display:block;font:400 19px/23px ${SERIF};color:#2a2134}
.ln-when i{display:block;font:italic 17px/21px ${SERIF};color:#7a5a30}
`;

const moon = (k, angle, today) => `<svg viewBox="0 0 32 32" aria-hidden="true">${
  k === 'p' ? '<circle cx="16" cy="16" r="15.5" fill="#ffe9a8" fill-opacity=".22"/><circle cx="16" cy="16" r="12" fill="#fff3c9"/>'
    : k === 'n' ? `<circle cx="16" cy="16" r="11.2" fill="#0c0b16" stroke="${GOLD}" stroke-width="1.5"/>`
      : `<circle cx="16" cy="16" r="11" fill="#34314f"/><path d="${litPath(16, 16, 11, angle)}" fill="#dccb95"/>`
}${today ? '<circle cx="16" cy="16" r="14.8" fill="none" stroke="#ff9d7a" stroke-width="1.8"/>' : ''}</svg>`;
const disc = (k) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#1b1a2a"/>${k === 'p' ? '<circle cx="20" cy="20" r="12" fill="#fff3c9"/>' : `<circle cx="20" cy="20" r="11.2" fill="#0c0b16" stroke="${GOLD}" stroke-width="1.5"/>`}</svg>`;

export function luneSheet(date = '') {
  css('ui-lune', CSS);
  const [y, m0, d0] = String(date).split('-').map(Number);
  const here = y === LUNE_YEAR ? { m: m0, d: d0 } : null;
  let m = here ? here.m : 1;
  const name = h('b', { 'aria-live': 'polite' }), grid = h('div.ln-grid'), note = h('div.ln-note');
  const turn = (by) => () => { snd('page'); m += by; draw(); };
  const prev = h('button', { type: 'button', onclick: turn(-1) }), next = h('button', { type: 'button', onclick: turn(1) });
  const draw = () => {
    const mese = MESI[m - 1], big = Object.fromEntries(moonsOf(m).map((p) => [p.d, p.k]));
    name.textContent = `${mese.name} ${LUNE_YEAR}`;
    prev.disabled = m === 1; prev.textContent = m > 1 ? `‹ ${MESI[m - 2].name.toLowerCase()}` : '';
    next.disabled = m === 12; next.textContent = m < 12 ? `${MESI[m].name.toLowerCase()} ›` : '';
    grid.replaceChildren(...['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].map((w) => h('span.wd', {}, w)),
      ...Array.from({ length: daysIn(m) }, (_, i) => {
        const d = i + 1, k = big[d], today = !!here && here.m === m && here.d === d;
        const labels = [k === 'p' && 'piena', k === 'n' && 'nuova', today && 'oggi'].filter(Boolean);
        const el = h(`div.ln-day${k ? '.big' : ''}${today ? '.today' : ''}`, d === 1 ? { style: { gridColumnStart: String(firstWeekday(m)) } } : {},
          h('span', { html: moon(k, angleOf(m, d), today) }), String(d));
        for (const t of labels) el.append(h('em', {}, t));
        return el;
      }));
    note.replaceChildren(...moonsOf(m).map((p) => h('div.ln-when', h('span', { html: disc(p.k), style: { display: 'flex' } }),
      h('span', h('b', {}, `${p.k === 'p' ? 'Luna piena' : 'Luna nuova'}: ${whenOf(p)}`), h('i', {}, p.k === 'p' ? 'per vedere a che punto sei' : 'per cominciare qualcosa')))),
    h('p', {}, mese.p));
  };
  draw();
  return h('div', h('div.ln', h('div.ln-top', prev, name, next), h('p.ln-sub', {}, 'Com\'è la luna, sera per sera'), grid), note);
}
