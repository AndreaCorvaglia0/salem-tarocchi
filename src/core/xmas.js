// The Christmas window (notes/natale.md, B): from 1 December to 6 January by the phone's clock.
// For testing, `?debug&today=2026-12-05` (or `#today-2026-12-05` on the hosted page) pretends it is that
// day; `oggi` works too, the advent calendar's switch (glue/avvento.js). `&snow=on|off` (with ?debug) holds
// the falling snow on or off, for screenshots.
// Pure helpers first (tests), then the ones that read the page address.

// a Date (or anything Date takes) -> true from 1 December to 6 January included
export function isXmas(d) {
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return false;
  return x.getMonth() === 11 || (x.getMonth() === 0 && x.getDate() <= 6);
}

// '2026-12-05' -> a local Date at noon, or null
export function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d : null;
}

// the local day of a Date as 'YYYY-MM-DD' (the key of "once a day")
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The falling snow comes and goes: snowing for 2-4 minutes, then a pause of 4-8 minutes, again and again.
// The periods are fixed from local midnight by a small hash, so the same minute gives the same answer
// (the scene can restart, the map can change: the sky goes on). snowAt(ms) -> { on, until } (until: ms of
// the next change).
export const SNOW_MIN = [2, 4], PAUSE_MIN = [4, 8];
const hash = (n) => { let h = (n * 374761393 + 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MIN = 60000;
export function snowAt(ms) {
  const d = new Date(ms), start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const seed = d.getDate() * 101 + d.getMonth() * 7;
  let t = start, k = 0;
  // the day opens with snow on odd days and with a pause on even ones
  let on = d.getDate() % 2 === 1;
  for (;;) {
    const [a, b] = on ? SNOW_MIN : PAUSE_MIN;
    const len = Math.round((a + (b - a) * hash(seed + k)) * MIN);
    if (ms < t + len) return { on, until: t + len };
    t += len; k += 1; on = !on;
  }
}

// ---- the page --------------------------------------------------------------------------------
function params() {
  const loc = globalThis.location;
  if (!loc) return { p: new URLSearchParams(''), hash: '' };
  return { p: new URLSearchParams(loc.search || ''), hash: (loc.hash || '').replace(/^#/, '') };
}
// today's date: the phone's, or the debug one
export function today() {
  const { p, hash } = params();
  const d = p.has('debug') ? parseDay(p.get('today') || p.get('oggi')) : /^(today|oggi)-/.test(hash) ? parseDay(hash.replace(/^(today|oggi)-/, '')) : null;
  return d || new Date();
}
export const xmasNow = () => isXmas(today());
// is it snowing now? (the debug switch first, then the schedule)
export function snowingNow(ms = Date.now()) {
  const { p } = params();
  const f = p.has('debug') ? p.get('snow') : null;
  if (f === 'on') return { on: true, until: ms + 10 * MIN };
  if (f === 'off') return { on: false, until: ms + 10 * MIN };
  return snowAt(ms);
}
