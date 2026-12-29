// The recorded voices: who says what is found by the text itself, as it is on the screen. The manifest
// (src/data/voices.js) lists the key of every recorded line; the file is public/voice/<key>.mp3. A line with
// changing parts (her card, a word of hers) is recorded sentence by sentence and played in a row: it is spoken
// only when every sentence of it has its file, so the voice never leaves a hole in the middle.
// How the files are made: scripts/voice/ (notes/voci.md).
import { VOICES } from '../data/voices.js';
import { stretch } from './stretch.js';

export const SPEEDS = [1, 1.25, 1.5, 2]; // «Velocità delle voci» in the grimoire's settings
export const speedOf = (v) => (SPEEDS.includes(+v) ? +v : 1);

const clean = (t) => String(t ?? '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
export const keyOf = (who, text) => { // FNV-1a, 32 bits, twice with different seeds: 12 hex digits
  const s = `${who}|${clean(text)}`; let a = 0x811c9dc5, b = 0x9747b28c;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ (c + i), 0x01000193); }
  return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).slice(0, 12);
};
export const sentencesOf = (text) => clean(text).split(/(?<=[.!?…]»?)\s+(?=[«A-ZÀÈÉÌÒÙ])/);
const HAVE = new Set(VOICES);
// the keys to play for a line, in order; [] when it has no voice
// (her name is on the screen but in no recording: «ho scritto bene: Viola.» is heard as «ho scritto bene.»)
export function clipsFor(who, text, { name = '', have = HAVE } = {}) {
  if (!who || !clean(text)) return [];
  if (name) text = clean(text).replace(`: ${name}.`, '.');
  const k = keyOf(who, text);
  if (have.has(k)) return [k];
  const ks = sentencesOf(text).map((s) => keyOf(who, s));
  return ks.length > 1 && ks.every((x) => have.has(x)) ? ks : [];
}

const KEEP = 8; // decoded lines kept in memory
export function createVoice({ fetcher = (u) => globalThis.fetch?.(u), onTalk = () => {}, speed = () => 1 } = {}) {
  let ctx = null, out = null, run = 0, live = [], endT = 0, talking = false;
  const cache = new Map();
  const talk = (v) => { if (talking !== v) { talking = v; onTalk(v); } };
  const load = (k) => {
    if (cache.has(k)) { const p = cache.get(k); cache.delete(k); cache.set(k, p); return p; }
    const p = Promise.resolve(fetcher(`voice/${k}.mp3`)).then((r) => (r && r.ok ? r.arrayBuffer() : null))
      .then((b) => (b ? new Promise((res) => { try { const q = ctx.decodeAudioData(b, res, () => res(null)); q?.catch?.(() => res(null)); } catch { res(null); } }) : null)).catch(() => null);
    cache.set(k, p);
    while (cache.size > KEEP) cache.delete(cache.keys().next().value);
    return p;
  };
  const fast = new WeakMap(); // the same line, quicker: made once for each speed
  const paced = (b, v) => {
    if (v === 1 || !b.getChannelData) return b;
    let m = fast.get(b); if (!m) fast.set(b, m = {});
    if (!m[v]) try { const y = stretch(b.getChannelData(0), b.sampleRate, v); m[v] = ctx.createBuffer(1, y.length, b.sampleRate); m[v].getChannelData(0).set(y); } catch { m[v] = b; }
    return m[v];
  };
  const cut = (fade = 0.12) => {
    clearTimeout(endT);
    for (const { src, g } of live) try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); src.stop(t + fade + 0.02); } catch { /* already over */ }
    live = [];
  };
  return {
    attach(c) { if (ctx || !c?.createGain) return; try { ctx = c; out = c.createGain(); out.gain.value = 1; out.connect(c.destination); } catch { ctx = null; } },
    stop() { run += 1; cut(); talk(false); },
    say(who, text, name) {
      run += 1; cut();
      const me = run, ks = ctx ? clipsFor(who, text, { name }) : [];
      if (!ks.length) { talk(false); return; }
      Promise.all(ks.map(load)).then((bufs) => {
        if (me !== run || bufs.some((b) => !b)) { if (me === run) talk(false); return; } // she has gone on, or a file did not come
        try {
          talk(true);
          const v = speedOf(speed()), row = bufs.map((b) => paced(b, v)); // made before the clock is read
          let t = ctx.currentTime + 0.05;
          for (const b of row) {
            const src = ctx.createBufferSource(), g = ctx.createGain();
            src.buffer = b; src.connect(g); g.connect(out); src.start(t); live.push({ src, g });
            t += b.duration + 0.16 / v;
          }
          endT = setTimeout(() => { if (me === run) talk(false); }, (t - ctx.currentTime) * 1000 + 200);
        } catch { talk(false); }
      });
    },
  };
}
