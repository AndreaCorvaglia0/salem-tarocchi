// The small button «Aiutami, Tartufo»: it shows for a few seconds after a tap on him, or when he offers.
import { h, css, openOverlay } from '../core/dom.js';
import { INK, HAND, paperBg, svgEl } from './paper.js';
import { paw } from './art.js';

let cur = null;
export function hideHelpChip() { if (!cur) return; const c = cur; cur = null; clearTimeout(c.t); c.close(); }
export function showHelpChip({ onTap, ms = 8000 } = {}) {
  hideHelpChip();
  css('ui-helpchip', `
.hc{position:fixed;left:14px;bottom:calc(30px + env(safe-area-inset-bottom));z-index:26;display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 16px 6px 12px;border:0;border-radius:3px 9px 4px 10px;background:${paperBg()};color:${INK};box-shadow:0 6px 18px #000b;font:700 22px/26px ${HAND};transform:rotate(-1.5deg);cursor:pointer;animation:hc-in .3s both;-webkit-tap-highlight-color:transparent}
@keyframes hc-in{from{opacity:0;transform:translateY(10px)}}
@media (prefers-reduced-motion:reduce){.hc{animation:none}}`);
  const el = h('button.hc', { type: 'button', onclick: () => { hideHelpChip(); onTap?.(); } }, svgEl(paw(true, 22)), h('span', {}, 'Aiutami, Tartufo'));
  cur = { close: openOverlay(el, { block: false }), t: setTimeout(hideHelpChip, ms) };
}
