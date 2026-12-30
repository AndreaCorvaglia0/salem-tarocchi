// «voce 1,5×»: the small button beside a spoken line that makes the voices quicker, one touch at a time (SPEEDS), also
// in the middle of the line. Used by the dialogue box, the Reader's table and the cinema; a line without a voice has none.
// With the voices turned off it says so, «voce spenta», and a touch turns them on and says the line.
// It keeps its touches to itself: the tap that goes on is never given by mistake.
import { h, css } from '../core/dom.js';
import { state } from '../core/state.js';
import { call } from '../core/services.js';
import { SPEEDS, clipsFor, speedOf } from '../sound/voice.js';

const CSS = `
.spd{position:relative;display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 11px;box-sizing:border-box;font:inherit;font-size:16px;line-height:1;white-space:nowrap;color:#1a1424;background:#e7c873;border:0;box-shadow:0 0 0 2px #07070f;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.spd b{font-weight:700;font-variant-numeric:tabular-nums}
.spd::after{content:'';position:absolute;inset:-7px -10px}
.spd:active{transform:translateY(1px)}
.spd:focus-visible{outline:2px solid #fff}
.spd.soft{min-height:44px;padding:0 16px;font-size:18px;font-style:italic;color:#f0d68c;background:rgba(10,4,2,.6);border:1px solid rgba(231,200,115,.7);border-radius:22px;box-shadow:none}
.spd.soft b{font:600 17px system-ui,sans-serif}
`;
export const speedLabel = (v) => `${String(speedOf(v)).replace('.', ',')}×`;
export const nextSpeed = (v) => SPEEDS[(SPEEDS.indexOf(speedOf(v)) + 1) % SPEEDS.length];
export const spoken = (who, text) => clipsFor(who, text, { name: state.player?.name }).length > 0;

// -> the button, or null when nobody speaks this line. soft: the round one, for the table and the cinema
export function speedChip(who, text, { soft = false } = {}) {
  if (!spoken(who, text)) return null;
  css('speed-chip', CSS);
  const v = h('b'), b = h(`button.spd${soft ? '.soft' : ''}`, { type: 'button' }, 'voce ', v), off = () => state.settings?.voice === false;
  const draw = () => {
    if (off()) { v.textContent = 'spenta'; b.setAttribute('aria-label', 'La voce è spenta. Tocca per accenderla'); return; }
    const l = speedLabel(state.settings?.voiceSpeed); v.textContent = l; b.setAttribute('aria-label', `Velocità della voce: ${l}. Tocca per cambiarla`);
  };
  for (const k of ['pointerdown', 'pointerup', 'touchstart', 'mousedown']) b.addEventListener(k, (e) => e.stopPropagation());
  b.addEventListener('click', (e) => { e.stopPropagation(); if (off()) { call('sound.voice', true); call('sound.say', who, text); } else call('sound.voiceSpeed', nextSpeed(state.settings?.voiceSpeed)); draw(); b.blur(); });
  draw();
  return b;
}
