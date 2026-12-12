// Her natal chart on the Advent page of 12 December (ui/avvento.js): one wheel and one note under it.
// Every mark means one thing. The ring is the zodiac; a gold sector is a sign where one of her planets stood at
// home. The line across is the horizon of Milan: the Ascendant on the left (east), the sky that was over her
// above (it was day, so that half is a little warmer), the hidden half below. A planet sits at its exact degree
// (the tick on the ring). Tap a planet or the Ascendant: the note shows its two Major Arcana (planet and sign,
// Golden Dawn) and three sentences. Data: data/tema.js. temaWheel() -> element.
import { h, css, cardUrl, reducedMotion } from '../core/dom.js';
import { snd } from './sfx.js';
import { SERIF, HAND, GOLD } from './paper.js';
import { WHEN, ASC, SIGNS, signOf, PLANETS, ASC_TEXT, ASC_LATER, ASC_LATER_ASK, ASC_LATER_TEXT, ASC_BACK } from '../data/tema.js';

const SYM = "'Apple Symbols','Segoe UI Symbol','Noto Sans Symbols 2','Noto Sans Symbols','DejaVu Sans',serif";
const T = (g) => `${g}︎`; // text glyphs, never emoji
const C = 180, R_OUT = 170, R_IN = 136, R_PL = 110, R_NEAR = 84;

// the chart's own angle: the Ascendant on the left, signs running counter-clockwise (east to the left, as on paper)
const at = (lon, r) => { const a = ((lon - ASC) * Math.PI) / 180; return [C - r * Math.cos(a), C + r * Math.sin(a)]; };
const f = (n) => n.toFixed(1);
// planets closer than this many degrees share a sector: the later one steps inward so the glyphs never touch
const placed = () => {
  const byLon = [...PLANETS].sort((a, b) => a.lon - b.lon);
  return PLANETS.map((p) => ({ ...p, r: byLon.some((q) => q !== p && q.lon < p.lon && p.lon - q.lon < 7) ? R_NEAR : R_PL }));
};

const CSS = `
.tm{position:relative;display:block;width:calc(100% + 44px);margin:-22px -22px 0;padding:14px 0 6px;border-radius:14px 14px 0 0;background:radial-gradient(circle at 50% 46%,#24223a 0%,#171626 62%,#121120 100%);color:#efe4c8}
.tm-when{margin:0;text-align:center;font:italic 15px ${SERIF};color:#b9a98a;letter-spacing:.02em}
.tm svg{display:block;width:min(100%,380px);margin:0 auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none;-webkit-user-select:none}
.tm .pl,.tm .asc{transition:opacity .35s}
.tm.sel .pl,.tm.sel .asc{opacity:.38}
.tm.sel .pl.on,.tm.sel .asc.on{opacity:1}
.tm .sg{transition:fill .35s}
.tm .sg.on{fill:#ffe9a8}
.tm .hz{transition:transform .9s cubic-bezier(.3,.7,.3,1);transform-origin:${C}px ${C}px}
.tm .in{opacity:0;animation:tm-in .7s ease-out forwards}
.tm .draw{stroke-dasharray:400;stroke-dashoffset:400;animation:tm-draw 1.1s .2s ease-out forwards}
@keyframes tm-in{to{opacity:1}}
@keyframes tm-draw{to{stroke-dashoffset:0}}
.tm-note{margin:14px 0 16px;padding-bottom:14px;border-bottom:1px solid #a8946c66}
.tm-note .hint{margin:4px 0 0;text-align:center;font:21px/26px ${HAND};color:#5a4a34}
.tm-head{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.tm-head div{flex:1}
.tm-head h3{margin:0!important;font:italic 400 21px/1.2 ${SERIF}!important;color:#2a2134!important}
.tm-head small{display:block;margin-top:3px;font:italic 15px ${SERIF};color:#a3372a}
.tm-cards{display:flex;gap:6px;flex:none}
.tm-cards img{display:block;width:52px;height:89px;border-radius:3px;box-shadow:0 2px 6px #0006}
.tm-note p{margin:0 0 6px!important}
.tm-what{display:inline-block;margin-top:2px;padding:6px 0;border:0;background:none;color:#7a3b22;font:italic 17px ${SERIF};text-decoration:underline;text-underline-offset:4px;text-decoration-color:#7a3b2266;cursor:pointer}
@media (prefers-reduced-motion:reduce){.tm .in,.tm .draw{animation:none;opacity:1;stroke-dashoffset:0}.tm .hz,.tm .pl,.tm .asc,.tm .sg{transition:none}}
`;

function svg() {
  const P = placed();
  const homes = new Set(P.filter((p) => p.home).map((p) => signOf(p.lon).id));
  let s = '';
  // the day over Milan: the half of the sky above the horizon, a little warmer than the night below
  s += `<defs><linearGradient id="tm-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8b25a" stop-opacity=".13"/><stop offset="1" stop-color="#d8b25a" stop-opacity=".02"/></linearGradient></defs>`;
  s += `<path d="M${C - R_IN} ${C} A${R_IN} ${R_IN} 0 0 1 ${C + R_IN} ${C} Z" fill="url(#tm-day)"/>`;
  // the ring: twelve sectors, gold where a planet is at home
  for (let i = 0; i < 12; i++) {
    const a0 = i * 30, a1 = a0 + 30, sg = SIGNS[i];
    if (homes.has(sg.id)) {
      const [x0, y0] = at(a0, R_OUT), [x1, y1] = at(a1, R_OUT), [x2, y2] = at(a1, R_IN), [x3, y3] = at(a0, R_IN);
      s += `<path d="M${f(x0)} ${f(y0)} A${R_OUT} ${R_OUT} 0 0 0 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${R_IN} ${R_IN} 0 0 1 ${f(x3)} ${f(y3)} Z" fill="${GOLD}" fill-opacity=".2"/>`;
    }
    const [lx0, ly0] = at(a0, R_IN), [lx1, ly1] = at(a0, R_OUT);
    s += `<line x1="${f(lx0)}" y1="${f(ly0)}" x2="${f(lx1)}" y2="${f(ly1)}" stroke="${GOLD}" stroke-opacity=".45"/>`;
    const [gx, gy] = at(a0 + 15, (R_IN + R_OUT) / 2);
    s += `<text class="sg" data-s="${sg.id}" x="${f(gx)}" y="${f(gy)}" dy=".36em" text-anchor="middle" font-family="${SYM}" font-size="17" fill="${homes.has(sg.id) ? '#f3e1a6' : '#a89a7e'}">${T(sg.g)}</text>`;
  }
  s += `<circle cx="${C}" cy="${C}" r="${R_OUT}" fill="none" stroke="${GOLD}" stroke-opacity=".8"/><circle cx="${C}" cy="${C}" r="${R_IN}" fill="none" stroke="${GOLD}" stroke-opacity=".8"/>`;
  // the horizon, with the Ascendant on the left: a bright point where it meets the ring, and its name
  s += `<g class="hz"><line class="draw" x1="${C - R_OUT}" y1="${C}" x2="${C + R_OUT}" y2="${C}" stroke="${GOLD}" stroke-opacity=".9"/>`;
  s += `<g class="asc"><circle cx="${C - R_OUT}" cy="${C}" r="4" fill="#ffe9a8"/>`;
  s += `<text x="${C - R_IN + 8}" y="${C - 8}" font-family="${SERIF}" font-style="italic" font-size="13" letter-spacing=".06em" fill="#ffe9a8">ASC</text></g></g>`;
  // the planets: a tick at the exact degree, a hairline, the glyph
  P.forEach((p, i) => {
    const [t0x, t0y] = at(p.lon, R_IN), [t1x, t1y] = at(p.lon, R_IN - 7), [lx, ly] = at(p.lon, p.r + 15), [gx, gy] = at(p.lon, p.r);
    s += `<g class="pl in" data-p="${p.id}" style="animation-delay:${(0.5 + i * 0.12).toFixed(2)}s">`;
    s += `<line x1="${f(t0x)}" y1="${f(t0y)}" x2="${f(t1x)}" y2="${f(t1y)}" stroke="#ffe9a8" stroke-width="1.6"/>`;
    s += `<line x1="${f(t1x)}" y1="${f(t1y)}" x2="${f(lx)}" y2="${f(ly)}" stroke="#ffe9a8" stroke-opacity=".3"/>`;
    s += `<text x="${f(gx)}" y="${f(gy)}" dy=".35em" text-anchor="middle" font-family="${SYM}" font-size="${p.id === 'sole' || p.id === 'luna' ? 25 : 22}" fill="#ffe9a8">${T(p.g)}</text></g>`;
  });
  // the Earth, where she is: the centre
  s += `<circle cx="${C}" cy="${C}" r="2.5" fill="#efe4c8" opacity=".8"/>`;
  return { html: `<svg viewBox="0 0 360 360" role="img" aria-label="Il tema natale: la ruota dello zodiaco con i pianeti">${s}</svg>`, P };
}

export function temaWheel() {
  css('ui-tema', CSS);
  const { html, P } = svg();
  const when = h('p.tm-when', {}, WHEN);
  const box = h('div.tm', when, h('div', { html }));
  const note = h('div.tm-note', { 'aria-live': 'polite' }, h('p.hint', {}, 'Tocca un simbolo del cielo.'));
  const el = h('div', box, note);
  const root = box.querySelector('svg'), hz = root.querySelector('.hz');
  root.querySelectorAll('.in').forEach((g) => { if (reducedMotion()) g.classList.remove('in'); else g.addEventListener('animationend', () => g.classList.remove('in'), { once: true }); });
  let cur = null, later = false;

  const card = (id) => h('img', { src: cardUrl(id), alt: '', draggable: false, loading: 'lazy' });
  const light = (id, signId) => {
    box.classList.add('sel');
    root.querySelectorAll('.pl,.asc').forEach((g) => g.classList.toggle('on', (g.dataset.p || 'asc') === id));
    root.querySelectorAll('.sg').forEach((t) => t.classList.toggle('on', t.dataset.s === signId));
  };
  const showPlanet = (p) => {
    const sg = signOf(p.lon), tags = [p.home && 'a casa sua', p.retro && 'retrogrado'].filter(Boolean).join(' · ');
    light(p.id, sg.id);
    note.replaceChildren(
      h('div.tm-head', h('div', h('h3', {}, `${p.name} in ${sg.name}`), tags ? h('small', {}, tags) : null), h('div.tm-cards', card(p.card), card(sg.card))),
      h('p', {}, p.p));
  };
  const showAsc = () => {
    const lon = later ? ASC_LATER : ASC, sg = signOf(lon);
    light('asc', sg.id);
    hz.style.transform = later ? `rotate(${-(ASC_LATER - ASC)}deg)` : '';
    when.textContent = later ? WHEN.replace('16:30', '16:37') : WHEN;
    note.replaceChildren(
      h('div.tm-head', h('div', h('h3', {}, `L'Ascendente in ${sg.name}`), later ? h('small', {}, 'alle 16:37') : null), h('div.tm-cards', card(sg.card))),
      h('p', {}, later ? ASC_LATER_TEXT : ASC_TEXT),
      h('button.tm-what', { type: 'button', onclick: () => { later = !later; snd('page'); showAsc(); } }, later ? ASC_BACK : ASC_LATER_ASK));
  };

  // a tap picks the nearest thing on the sky (glyphs are small and the Sun and Mercury stand close)
  root.addEventListener('click', (e) => {
    const m = root.getScreenCTM?.();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const things = [...P.map((p) => ({ id: p.id, xy: at(p.lon, p.r), p })), { id: 'asc', xy: [C - R_OUT + 8, C] }, { id: 'asc', xy: [C - R_IN + 22, C - 12] }];
    let best = null, bd = 36;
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
