// The moons of 2027 on the Advent page of 22 December (ui/avvento.js): the old lunario as one sheet of sky.
// Twelve rows, one moon a night, each with its true phase; only the full moons shine. A tap on a month lights
// its row, writes the days of its new and full moon beside them, and the note under the sheet gives the hours,
// the name of the full moon and one thing about that month. When 2027 comes the page opens on the current month
// with tonight ringed, so it stays useful after Christmas. Data: data/lune.js. luneSheet(today) -> element.
import { h, css, reducedMotion } from '../core/dom.js';
import { snd } from './sfx.js';
import { SERIF, HAND, GOLD } from './paper.js';
import { LUNE_YEAR, MESI, daysIn, moonsOf, angleOf, litPath } from '../data/lune.js';

const W = 360, X0 = 45, DX = 10.1, Y0 = 20, DY = 27, R = 4.1;
const f = (n) => n.toFixed(1);
const MOON = '#e9d595';

const CSS = `
.ln{position:relative;display:block;width:calc(100% + 44px);margin:-22px -22px 0;padding:14px 0 12px;border-radius:14px 14px 0 0;background:radial-gradient(circle at 50% 46%,#24223a 0%,#171626 62%,#121120 100%);color:#efe4c8}
.ln-year{margin:0 0 2px;text-align:center;font:italic 21px ${SERIF};color:#ffe9a8;letter-spacing:.08em}
.ln svg{display:block;width:min(100%,400px);margin:0 auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.ln .row{cursor:pointer;outline:none;transition:opacity .35s}
.ln.sel .row{opacity:.42}
.ln.sel .row.on,.ln .row:focus-visible{opacity:1}
.ln .row .nm{fill:#cfc1a1;transition:fill .35s}
.ln .row.on .nm{fill:#ffe9a8}
.ln .band,.ln .num{opacity:0;transition:opacity .35s}
.ln .row.on .band,.ln .row.on .num{opacity:1}
.ln .rise{opacity:0;animation:ln-in .6s ease-out forwards}
@keyframes ln-in{to{opacity:1}}
.ln-hint{margin:2px 0 0;text-align:center;font:22px/26px ${HAND};color:#f3e1a6;transition:opacity .4s}
.ln.sel .ln-hint{opacity:.5}
.ln-note{margin:16px 0;padding-bottom:8px;border-bottom:1px solid #a8946c66}
.ln-note:empty{display:block;margin:0 0 14px;padding:0;border:0}
.ln-note h3{margin:0 0 8px!important;font:italic 400 24px/1.2 ${SERIF}!important;color:#2a2134!important}
.ln-when{display:flex;align-items:center;gap:12px;margin:0 0 10px}
.ln-when svg{flex:none;width:34px;height:34px}
.ln-when b{display:block;font:400 18px/22px ${SERIF};color:#2a2134}
.ln-when i{display:block;font:italic 16px/20px ${SERIF};color:#7a5a30}
@media (prefers-reduced-motion:reduce){.ln .rise{animation:none;opacity:1}.ln .row,.ln .nm,.ln .band,.ln .num,.ln-hint{transition:none}}
`;

function sheetSvg(today) {
  let s = '';
  MESI.forEach((mese, i) => {
    const m = i + 1, y = Y0 + i * DY, big = Object.fromEntries(moonsOf(m).map((p) => [p.d, p.k]));
    s += `<g class="row rise" data-m="${m}" tabindex="0" role="button" aria-label="${mese.name}" style="animation-delay:${(i * 0.06).toFixed(2)}s">`;
    s += `<rect x="0" y="${f(y - DY / 2)}" width="${W}" height="${DY}" fill="transparent"/>`;
    s += `<rect class="band" x="5" y="${f(y - 9)}" width="${W - 10}" height="${DY - 3}" rx="6" fill="#ffe9a8" fill-opacity=".09"/>`;
    s += `<text class="nm" x="10" y="${y + 4.5}" font-family="${SERIF}" font-style="italic" font-size="14">${mese.name.slice(0, 3).toLowerCase()}</text>`;
    for (let d = 1; d <= daysIn(m); d++) {
      const x = X0 + (d - 1) * DX, k = big[d];
      if (k === 'p') s += `<circle cx="${f(x)}" cy="${y}" r="7.5" fill="#ffe9a8" fill-opacity=".2"/><circle cx="${f(x)}" cy="${y}" r="${R + 0.6}" fill="#fff3c9"/>`;
      else if (k === 'n') s += `<circle cx="${f(x)}" cy="${y}" r="${R - 0.3}" fill="#0c0b16" stroke="${GOLD}" stroke-width=".9"/>`;
      else s += `<circle cx="${f(x)}" cy="${y}" r="${R}" fill="#2c2a44"/><path d="${litPath(x, y, R, angleOf(m, d))}" fill="${MOON}" fill-opacity=".72"/>`;
      if (k) s += `<text class="num" x="${f(x)}" y="${y + 14}" text-anchor="middle" font-family="${SERIF}" font-size="11.5" fill="#ffe9a8">${d}</text>`;
      if (today && today.m === m && today.d === d) s += `<circle class="today" cx="${f(x)}" cy="${y}" r="6.6" fill="none" stroke="#ff9d7a" stroke-width="1.4"/>`;
    }
    s += '</g>';
  });
  return `<svg viewBox="0 0 ${W} ${Y0 + 11 * DY + 18}" role="group" aria-label="Le lune del ${LUNE_YEAR}, un mese per riga">${s}</svg>`;
}

const disc = (k) => `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#1b1a2a"/>${k === 'p' ? '<circle cx="17" cy="17" r="10" fill="#fff3c9"/>' : `<circle cx="17" cy="17" r="9.5" fill="#0c0b16" stroke="${GOLD}" stroke-width="1.4"/>`}</svg>`;

export function luneSheet(date = '') {
  css('ui-lune', CSS);
  const [y, m0, d0] = String(date).split('-').map(Number);
  const today = y === LUNE_YEAR ? { m: m0, d: d0 } : null;
  const box = h('div.ln', h('p.ln-year', {}, String(LUNE_YEAR)), h('div', { html: sheetSvg(today) }), h('p.ln-hint', {}, 'Tocca un mese'));
  const note = h('div.ln-note', { 'aria-live': 'polite' });
  const rows = [...box.querySelectorAll('.row')];
  rows.forEach((g) => { if (reducedMotion()) g.classList.remove('rise'); else g.addEventListener('animationend', () => g.classList.remove('rise')); });
  const show = (m) => {
    const mese = MESI[m - 1], name = mese.name.toLowerCase();
    box.classList.add('sel');
    rows.forEach((g) => { g.classList.toggle('on', +g.dataset.m === m); g.setAttribute('aria-pressed', String(+g.dataset.m === m)); });
    note.replaceChildren(h('h3', {}, mese.name),
      ...moonsOf(m).map((p) => h('div.ln-when', h('span', { html: disc(p.k), style: { display: 'flex' } }),
        h('span', h('b', {}, `${p.wd} ${p.d} ${name}, ${p.at}`), h('i', {}, p.k === 'p' ? `luna piena, la ${mese.full}` : 'luna nuova')))),
      h('p', {}, mese.p));
  };
  rows.forEach((g) => {
    const go = () => { snd('tap'); show(+g.dataset.m); };
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  if (today) show(today.m);
  return h('div', box, note);
}
