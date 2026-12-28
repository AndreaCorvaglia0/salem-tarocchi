// The lunario of 2027 on the Advent page of 22 December (ui/avvento.js): a wall calendar, one month at a time.
// A moon a day with its true phase; only the new moon (gold, like the night of her wish) and the full moon (white)
// stand out and carry their name. Her birthday is marked. The arrows say the month they lead to; under the sheet, one line a month.
// It starts with this December, where the new moon of her wish is, and opens on the current month with today ringed,
// so whatever evening she opens it the first thing she finds is that evening's moon.
// Two versions went before it (28 Dec 2026): the year as 365 small moons had to be deciphered, and a month with its
// dates spelled out again below said everything three times. Data: data/lune.js. luneSheet(today) -> element.
import { h, css } from '../core/dom.js';
import { snd } from './sfx.js';
import { SERIF } from './paper.js';
import { LUNE_YEAR, MESI, BIRTHDAY, daysIn, firstWeekday, moonsOf, angleOf, litPath } from '../data/lune.js';

const CSS = `
.ln{width:calc(100% + 44px);box-sizing:border-box;margin:16px -22px 0;padding:8px 14px 10px;background:#171626;color:#efe4c8}
.ln-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-bottom:4px}
.ln-top b{font:400 24px/1.1 ${SERIF};color:#f6ecd2;text-align:center}
.ln-top button{display:flex;align-items:center;gap:7px;min-height:52px;padding:0 8px;border:0;background:none;color:#f3e6bf;font:17px ${SERIF};cursor:pointer;-webkit-tap-highlight-color:transparent}
.ln-top button:last-child{justify-content:flex-end}
.ln-top button i{font:normal 28px/20px ${SERIF};margin-top:-4px}
.ln-top button:disabled{visibility:hidden}
/* the sheet never changes height, so the arrows stay under her thumb; the weeks share the room (--wk) */
.ln-grid{display:grid;grid-template-columns:repeat(7,1fr);align-content:start;height:380px;text-align:center}
.ln-grid .wd{font:14px/22px ${SERIF};color:#b5a982}
.ln-day{height:var(--wk);font:15px/15px ${SERIF};color:#a99d82}
.ln-day svg{display:block;width:29px;height:29px;margin:0 auto}
.ln-day em{display:block;font:italic 15px/13px ${SERIF};white-space:nowrap}
.ln-day.p{color:#fff3c9}
.ln-day.n{color:#ecbf5c}
.ln-day.her,.ln-day.today{color:#ffb08f}
.av-card .ln-line{min-height:78px;margin:14px 0 0}
`;

const moon = (k, angle, ring) => `<svg viewBox="0 0 30 30" aria-hidden="true">${
  k === 'p' ? '<circle cx="15" cy="15" r="12" fill="#fff3c9"/>'
    : k === 'n' ? `<circle cx="15" cy="15" r="11" fill="#0b0a14" stroke="#ecbf5c" stroke-width="2.4"/>`
      : `<circle cx="15" cy="15" r="9.5" fill="#29273f"/><path d="${litPath(15, 15, 9.5, angle)}" fill="#a3976f"/>`
}${ring ? '<circle cx="15" cy="15" r="14" fill="none" stroke="#ff9d7a" stroke-width="1.6"/>' : ''}</svg>`;

const short = (m) => MESI[m].name.split(' ')[0].toLowerCase();

export function luneSheet(date = '') {
  css('ui-lune', CSS);
  const [y, m0, d0] = String(date).split('-').map(Number);
  const i0 = (y - LUNE_YEAR) * 12 + m0, here = i0 >= 0 && i0 <= 12 ? { m: i0, d: d0 } : null;
  let m = here ? here.m : 1;
  const name = h('b', { 'aria-live': 'polite' }), grid = h('div.ln-grid'), line = h('p.ln-line');
  const turn = (by) => () => { snd('page'); m += by; draw(); };
  const prev = h('button', { type: 'button', onclick: turn(-1) }), next = h('button', { type: 'button', onclick: turn(1) });
  const draw = () => {
    const big = Object.fromEntries(moonsOf(m).map((p) => [p.d, p.k]));
    name.textContent = MESI[m].name;
    prev.disabled = m === 0; prev.replaceChildren(...(m > 0 ? [h('i', {}, '‹'), short(m - 1)] : []));
    next.disabled = m === 12; next.replaceChildren(...(m < 12 ? [short(m + 1), h('i', {}, '›')] : []));
    const weeks = Math.ceil((firstWeekday(m) - 1 + daysIn(m)) / 7);
    grid.style.setProperty('--wk', `${{ 4: 82, 5: 71, 6: 59 }[weeks]}px`);
    grid.replaceChildren(...['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((w) => h('span.wd', {}, w)),
      ...Array.from({ length: daysIn(m) }, (_, i) => {
        const d = i + 1, k = big[d], today = here?.m === m && here.d === d, her = BIRTHDAY.m === m && BIRTHDAY.d === d;
        const label = k === 'p' ? 'piena' : k === 'n' ? 'nuova' : her ? 'auguri' : today ? 'oggi' : '';
        return h(`div.ln-day${k ? `.${k}` : ''}${her ? '.her' : ''}${today ? '.today' : ''}`, d === 1 ? { style: { gridColumnStart: String(firstWeekday(m)) } } : {},
          h('span', { html: moon(k, angleOf(m, d), today) }), String(d), label ? h('em', {}, label) : '');
      }));
    line.textContent = MESI[m].p;
  };
  draw();
  return h('div', h('div.ln', h('div.ln-top', prev, name, next), grid), line);
}
