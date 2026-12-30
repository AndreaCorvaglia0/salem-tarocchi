// The shelter by Ginepra's fire (data/deck, «La sedia della nonna»): four poles, a thatched roof, the garland she wove
// with ivy or with red berries, and the grandmother's straw chair under it. It stands there once it has been built.
import { on } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { deckAt } from '../../story/deck.js';
import { makeCanvas, rect, px, line, ellipse, addTex, hash } from '../art/px.js';
import { INK, M } from '../art/palette.js';

const T = 16, AT = { map: 'forest', x: 11, y: 30 };
// (whoever starts from the third story without the second finds it there)
export const built = (s) => !!(s.flags?.['deck.w2.3'] || s.flags?.['deck.w3.1'] || deckAt(s) === 'w3.1');

function paint(scene, key, berries, snow) {
  if (scene.textures.exists(key)) return;
  const W = 50, H = 46, [c, ctx] = makeCanvas(W, H);
  ellipse(ctx, 25, 42, 21, 3, 'rgba(0,0,0,0.35)');
  const pole = (x, y0, y1, w) => { rect(ctx, x - 1, y0, w + 2, y1 - y0, INK); rect(ctx, x, y0, w, y1 - y0, M.wood[2]); rect(ctx, x, y0, 1, y1 - y0, M.wood[4]); };
  pole(9, 14, 36, 2); pole(39, 14, 36, 2); // the two behind
  // the chair: a ladder back, a straw seat
  rect(ctx, 20, 22, 11, 17, INK); rect(ctx, 21, 23, 1, 15, M.wood[3]); rect(ctx, 29, 23, 1, 15, M.wood[3]);
  rect(ctx, 22, 23, 7, 8, '#2a2030'); for (const y of [24, 27]) rect(ctx, 22, y, 7, 1, M.wood[3]);
  rect(ctx, 20, 31, 11, 3, '#d9b25c'); rect(ctx, 20, 31, 11, 1, '#f0d288'); rect(ctx, 22, 34, 7, 4, '#1d1626');
  pole(3, 13, 43, 3); pole(44, 13, 43, 3); // the two in front
  // the roof: boughs, one row over the other, never quite straight
  for (let r = 0; r < 4; r++) {
    const y = 3 + r * 3, x0 = 8 - r * 2, x1 = W - 8 + r * 2;
    rect(ctx, x0 - 1, y - 1, x1 - x0 + 2, 5, INK);
    for (let x = x0; x < x1; x++) { const k = hash(x, r, 5); rect(ctx, x, y, 1, 3 + (k > 0.7 ? 1 : 0), ['#7a5a34', '#8f6c3c', '#a5814a'][Math.floor(k * 3)]); }
  }
  if (snow) for (let x = 7; x < W - 7; x++) rect(ctx, x, 1 + (hash(x, 9, 5) > 0.5 ? 1 : 0), 1, 2, snow);
  // the garland, hanging between the front poles
  for (let x = 4; x <= 46; x++) {
    const t = (x - 4) / 42, y = 17 + Math.round(Math.sin(t * Math.PI * 2 - Math.PI / 2) * -2 + 2 * Math.abs(Math.sin(t * Math.PI * 2)));
    px(ctx, x, y, '#3f6a3a'); px(ctx, x, y + 1, x % 3 ? '#5c8f4c' : '#2c4a2c');
    if (x % 4 === 1) px(ctx, x, y + 2, berries ? '#e2453c' : '#86b86a');
    if (berries && x % 8 === 5) { px(ctx, x + 1, y + 2, '#ff8a70'); px(ctx, x, y + 3, '#b02a2a'); }
  }
  line(ctx, 3, 13, 46, 13, INK);
  addTex(scene, key, c);
}

export class Shelter {
  constructor(scene, map) {
    this.scene = scene; this.img = null;
    if (map.id !== AT.map) return;
    this.show();
    const offs = ['flag', 'step'].map((e) => on(e, () => this.show()));
    scene.events.once('shutdown', () => offs.forEach((f) => f()));
  }
  show() {
    if (this.img || !built(state)) return;
    const berries = !!state.flags['deck.berries'], snow = this.scene.season === 'spring' ? null : '#dfe8f4', key = `sh-${berries ? 'b' : 'i'}${snow ? 's' : ''}`;
    paint(this.scene, key, berries, snow);
    const y = AT.y * T + T + 1;
    this.img = this.scene.add.image(AT.x * T + 8, y, key).setOrigin(0.5, 1).setDepth(y);
  }
}
