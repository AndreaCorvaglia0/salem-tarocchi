// Speech played faster with the same pitch (WSOLA): short windows of the recording are laid closer together, each one
// taken where it best continues the one before. Speeding up the source itself would give everybody a cartoon voice.
// Pure: samples in (Float32Array), samples out. tests/voice.test.mjs
export function stretch(x, rate, speed) {
  if (!(speed > 1.001)) return x;
  const hop = Math.round(rate * 0.012), win = hop * 2, seek = Math.round(rate * 0.007), len = Math.floor(x.length / speed);
  if (x.length < win * 4) return x;
  const out = new Float32Array(len + win), w = new Float32Array(win);
  for (let i = 0; i < win; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / win); // two halves always add up to one
  for (let i = 0; i < hop; i++) out[i] = x[i] * (1 - w[i]);
  let at = 0;
  for (let o = 0; o + win <= out.length; o += hop) {
    const want = Math.round(o * speed), next = at + hop; // next: what would follow if nothing were cut
    let best = Math.max(0, Math.min(want, x.length - win)), top = -Infinity;
    if (o > 0) {
      for (let c = Math.max(0, want - seek), e = Math.min(x.length - win, want + seek); c <= e; c += 3) {
        let dot = 0, en = 1e-9;
        for (let i = 0; i < hop; i += 3) { const a = x[c + i], b = next + i < x.length ? x[next + i] : 0; dot += a * b; en += a * a; }
        const s = dot / Math.sqrt(en);
        if (s > top) { top = s; best = c; }
      }
    }
    for (let i = 0; i < win; i++) out[o + i] += x[best + i] * w[i];
    at = best;
  }
  return out.subarray(0, len);
}
