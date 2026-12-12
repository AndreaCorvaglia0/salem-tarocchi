// Her natal chart on the Advent page of 12 December (ui/avvento.js): one wheel and one note under it.
// Only what reads at a glance stays on the wheel: the ring of the signs, the horizon with the Ascendant on the
// left (east), the seven classical planets where they stood. Everything else appears when she touches it:
// the planet lights up with its sign; if it stood in a sign it rules, that sector turns gold ("a casa sua");
// the note shows its two Major Arcana (Golden Dawn), each named under the card, and three sentences.
// The Ascendant also answers "what if you were born seven minutes later" (the horizon tilts into Capricorn).
// Tested with readers who knew nothing of it (12 Dec 2026): the gold sectors, the ticks and the abbreviation
// ASC were not understood on their own, so they went. Data: data/tema.js. temaWheel() -> element.
import { h, css, cardUrl, reducedMotion } from '../core/dom.js';
import { snd } from './sfx.js';
import { SERIF, HAND, GOLD } from './paper.js';
import { CARD } from '../data/cards.base.js';
import { WHEN, ASC, SIGNS, signOf, PLANETS, ASC_TEXT, ASC_LATER, ASC_LATER_ASK, ASC_LATER_TEXT, ASC_BACK } from '../data/tema.js';

const SYM = "'Apple Symbols','Segoe UI Symbol','Noto Sans Symbols 2','Noto Sans Symbols','DejaVu Sans',serif";
const T = (g) => `${g}︎`; // text glyphs, never emoji
const C = 180, R_OUT = 170, R_IN = 134, R_PL = 108, R_NEAR = 80;

// the chart's own angle: the Ascendant on the left, signs running counter-clockwise (east to the left, as on paper)
const at = (lon, r) => { const a = ((lon - ASC) * Math.PI) / 180; return [C - r * Math.cos(a), C + r * Math.sin(a)]; };
const f = (n) => n.toFixed(1);
// planets closer than this many degrees share a sector: the later one steps inward so the glyphs never touch
const placed = () => PLANETS.map((p) => ({ ...p, r: PLANETS.some((q) => q !== p && q.lon < p.lon && p.lon - q.lon < 7) ? R_NEAR : R_PL }));

const CSS = `
.tm{position:relative;display:block;width:calc(100% + 44px);margin:-22px -22px 0;padding:14px 0 12px;border-radius:14px 14px 0 0;background:radial-gradient(circle at 50% 46%,#24223a 0%,#171626 62%,#121120 100%);color:#efe4c8}
.tm-when{margin:0;text-align:center;font:italic 15px ${SERIF};color:#b9a98a;letter-spacing:.02em}
.tm svg{display:block;width:min(100%,380px);margin:0 auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none;-webkit-user-select:none}
.tm-hint{margin:2px 0 0;text-align:center;font:22px/26px ${HAND};color:#f3e1a6;transition:opacity .4s}
.tm.sel .tm-hint{opacity:.5}
.tm .pl,.tm .asc{transition:opacity .35s}
.tm.sel .pl,.tm.sel .asc{opacity:.45}
.tm.sel .pl.on,.tm.sel .asc.on{opacity:1}
.tm .sg{transition:fill .35s}
.tm .sg.on{fill:#ffe9a8}
.tm .home{fill:${GOLD};fill-opacity:0;transition:fill-opacity .45s}
.tm .home.on{fill-opacity:.26}
.tm .hz{transition:transform .9s cubic-bezier(.3,.7,.3,1);transform-origin:${C}px ${C}px}
.tm .in{opacity:0;animation:tm-in .7s ease-out forwards}
.tm .pulse{transform-box:fill-box;transform-origin:center;animation:tm-pulse 1.4s ease-in-out 2}
.tm .draw{stroke-dasharray:400;stroke-dashoffset:400;animation:tm-draw 1.1s .2s ease-out forwards}
@keyframes tm-in{to{opacity:1}}
@keyframes tm-pulse{50%{transform:scale(1.22)}}
@keyframes tm-draw{to{stroke-dashoffset:0}}
.tm-note{margin:16px 0 16px;padding-bottom:14px;border-bottom:1px solid #a8946c66}
.tm-note:empty{display:none}
.tm-note h3{margin:0!important;font:italic 400 22px/1.2 ${SERIF}!important;color:#2a2134!important}
.tm-note .tag{display:block;margin-top:2px;font:italic 16px ${SERIF};color:#a3372a}
.tm-cards{display:flex;gap:18px;margin:12px 0 12px}
.tm-cards figure{margin:0;width:128px}
.tm-cards img{display:block;width:62px;height:106px;border-radius:3px;box-shadow:0 2px 6px #0006}
.tm-cards figcaption{margin-top:6px;font:15px/18px ${SERIF};color:#2a2134}
.tm-cards figcaption i{display:block;color:#7a6a50}
.tm-note p{margin:0 0 6px!important}
.tm-what{display:inline-block;margin-top:2px;padding:6px 0;border:0;background:none;color:#7a3b22;font:italic 17px ${SERIF};text-decoration:underline;text-underline-offset:4px;text-decoration-color:#7a3b2266;cursor:pointer}
@media (prefers-reduced-motion:reduce){.tm .in,.tm .draw,.tm .pulse{animation:none;opacity:1;stroke-dashoffset:0}.tm .hz,.tm .pl,.tm .asc,.tm .sg,.tm .home,.tm-hint{transition:none}}
`;

function svg() {
  const P = placed();
  let s = '';
  // the ring: twelve sectors; the gold of a sector waits, hidden, for the planet at home in it
  for (let i = 0; i < 12; i++) {
    const a0 = i * 30, a1 = a0 + 30, sg = SIGNS[i];
    const [x0, y0] = at(a0, R_OUT), [x1, y1] = at(a1, R_OUT), [x2, y2] = at(a1, R_IN), [x3, y3] = at(a0, R_IN);
    s += `<path class="home" data-s="${sg.id}" d="M${f(x0)} ${f(y0)} A${R_OUT} ${R_OUT} 0 0 0 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${R_IN} ${R_IN} 0 0 1 ${f(x3)} ${f(y3)} Z"/>`;
    s += `<line x1="${f(x3)}" y1="${f(y3)}" x2="${f(x0)}" y2="${f(y0)}" stroke="${GOLD}" stroke-opacity=".45"/>`;
    const [gx, gy] = at(a0 + 15, (R_IN + R_OUT) / 2);
    s += `<text class="sg" data-s="${sg.id}" x="${f(gx)}" y="${f(gy)}" dy=".36em" text-anchor="middle" font-family="${SYM}" font-size="19" fill="#cfc1a1">${T(sg.g)}</text>`;
  }
  s += `<circle cx="${C}" cy="${C}" r="${R_OUT}" fill="none" stroke="${GOLD}" stroke-opacity=".8"/><circle cx="${C}" cy="${C}" r="${R_IN}" fill="none" stroke="${GOLD}" stroke-opacity=".8"/>`;
  // the horizon; the Ascendant written in full on the left, where the sky rises
  s += `<g class="hz"><line class="draw" x1="${C - R_OUT}" y1="${C}" x2="${C + R_OUT}" y2="${C}" stroke="${GOLD}" stroke-opacity=".9"/>`;
  s += `<g class="asc"><circle cx="${C - R_OUT}" cy="${C}" r="3" fill="#ffe9a8"/>`;
  s += `<text x="${C - R_IN + 8}" y="${C - 9}" font-family="${SERIF}" font-style="italic" font-size="15" fill="#ffe9a8">Ascendente</text></g></g>`;
  // the planets, where they stood
  P.forEach((p, i) => {
    const [gx, gy] = at(p.lon, p.r);
    s += `<g class="pl in" data-p="${p.id}" style="animation-delay:${(0.5 + i * 0.12).toFixed(2)}s"><text class="pulse" style="animation-delay:${(1.6 + i * 0.12).toFixed(2)}s" x="${f(gx)}" y="${f(gy)}" dy=".35em" text-anchor="middle" font-family="${SYM}" font-size="${p.id === 'sole' || p.id === 'luna' ? 26 : 23}" fill="#ffe9a8">${T(p.g)}</text></g>`;
  });
  return { html: `<svg viewBox="0 0 360 360" role="img" aria-label="Il tema natale: la ruota dello zodiaco con i pianeti">${s}</svg>`, P };
}

export function temaWheel() {
  css('ui-tema', CSS);
  const { html, P } = svg();
  const when = h('p.tm-when', {}, WHEN);
  const box = h('div.tm', when, h('div', { html }), h('p.tm-hint', {}, 'Tocca un pianeta, o l\'Ascendente'));
  const note = h('div.tm-note', { 'aria-live': 'polite' });
  const el = h('div', box, note);
  const root = box.querySelector('svg'), hz = root.querySelector('.hz');
  root.querySelectorAll('.in,.pulse').forEach((g) => { if (reducedMotion()) g.classList.remove('in', 'pulse'); else g.addEventListener('animationend', (e) => { if (e.target === g && e.animationName !== 'tm-pulse') g.classList.remove('in'); }); });
  let cur = null, later = false;

  const card = (id, of) => h('figure', h('img', { src: cardUrl(id), alt: '', draggable: false, loading: 'lazy' }), h('figcaption', {}, CARD[id]?.name || '', h('i', {}, `carta ${of}`)));
  const light = (id, signId, home) => {
    box.classList.add('sel');
    root.querySelectorAll('.pl,.asc').forEach((g) => g.classList.toggle('on', (g.dataset.p || 'asc') === id));
    root.querySelectorAll('.sg').forEach((t) => t.classList.toggle('on', t.dataset.s === signId));
    root.querySelectorAll('.home').forEach((t) => t.classList.toggle('on', home && t.dataset.s === signId));
  };
  const showPlanet = (p) => {
    const sg = signOf(p.lon), tags = [p.home && 'a casa sua', p.retro && 'retrogrado'].filter(Boolean).join(' · ');
    light(p.id, sg.id, p.home);
    note.replaceChildren(...[h('h3', {}, `${p.name} in ${sg.name}`), tags && h('span.tag', {}, tags),
      h('div.tm-cards', card(p.card, p.of), card(sg.card, sg.of)), h('p', {}, p.p)].filter(Boolean));
  };
  const showAsc = () => {
    const lon = later ? ASC_LATER : ASC, sg = signOf(lon);
    light('asc', sg.id, false);
    hz.style.transform = later ? `rotate(${-(ASC_LATER - ASC)}deg)` : '';
    when.textContent = later ? WHEN.replace('16:30', '16:37') : WHEN;
    note.replaceChildren(...[h('h3', {}, `L'Ascendente in ${sg.name}`), later && h('span.tag', {}, 'alle 16:37'),
      h('div.tm-cards', card(sg.card, sg.of)), h('p', {}, later ? ASC_LATER_TEXT : ASC_TEXT),
      h('button.tm-what', { type: 'button', onclick: () => { later = !later; snd('page'); showAsc(); } }, later ? ASC_BACK : ASC_LATER_ASK)].filter(Boolean));
  };

  // a tap picks the nearest thing on the sky (glyphs are small and the Sun and Mercury stand close)
  root.addEventListener('click', (e) => {
    const m = root.getScreenCTM?.();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const things = [...P.map((p) => ({ id: p.id, xy: at(p.lon, p.r), p })), { id: 'asc', xy: [C - R_OUT + 8, C] }, { id: 'asc', xy: [C - R_IN + 40, C - 12] }];
    let best = null, bd = 38;
    for (const t of things) { const d = Math.hypot(t.xy[0] - pt.x, t.xy[1] - pt.y); if (d < bd) { bd = d; best = t; } }
    if (!best) return;
    snd('tap');
    if (best.id !== 'asc' && later) { later = false; hz.style.transform = ''; when.textContent = WHEN; }
    cur = best.id;
    if (best.id === 'asc') showAsc(); else showPlanet(best.p);
  });
  el.temaCurrent = () => cur;
  return el;
}
