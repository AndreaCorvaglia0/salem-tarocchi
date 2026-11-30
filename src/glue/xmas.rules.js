// Pure rules for glue/xmas.js (tests/xmas.test.mjs): which Christmas line a person says, and who speaks
// in passing. The memory is state.world.xmas = { day: 'YYYY-MM-DD', said: { who: true }, n: { who: next } }:
// `said` empties when the day changes (one line per person per day), `n` keeps the turn of the lines.

export const GAP_MS = 90000; // at least this much play between two passing lines (never a chorus)
export const CAT_AFTER_MS = 45000; // Tartufo waits until they have been outdoors a while

export const freshXmas = () => ({ day: null, said: {}, n: {} });
// the memory for today (a new day forgets who has spoken, not whose turn it is)
export function xmasDay(x, day) {
  const n = x && typeof x.n === 'object' && x.n ? x.n : {};
  if (x && x.day === day && x.said && typeof x.said === 'object') return { day, said: x.said, n };
  return { day, said: {}, n };
}

const fits = (l, date, test) => !!l && typeof l.t === 'string' && test(l.when ?? null)
  && (l.before == null || (date.getMonth() === 11 && date.getDate() <= l.before));

// The line `who` would say now: { t, i } or null (already spoken today, or nothing fits).
export function lineFor({ who, people, x, date, test = () => true }) {
  const lines = people?.[who]?.lines || [];
  if (!lines.length || x?.said?.[who]) return null;
  const start = Math.max(0, Number(x?.n?.[who]) || 0);
  for (let k = 0; k < lines.length; k++) {
    const i = (start + k) % lines.length;
    if (fits(lines[i], date, test)) return { t: lines[i].t, i };
  }
  return null;
}
// remember that `who` said line i today (returns the new memory)
export function markSaid(x, who, i) {
  return { ...x, said: { ...x.said, [who]: true }, n: { ...x.n, [who]: i + 1 } };
}

// the person whose free talks a CAST `who` opens (null: nobody, or a story scene)
export function talkerOf(castWho, people) {
  for (const [k, p] of Object.entries(people || {})) if (p.say && (p.talk || []).includes(castWho)) return k;
  return null;
}

// Who speaks in passing where she stands: the first person with a `pass` near her, whose `when` holds,
// who has not spoken today and still has a line. where: { map, x, y }; anchors: { 'map.name': { map, x, y } }.
export function passerAt({ where, anchors, people, x, date, test = () => true }) {
  if (!where) return null;
  for (const [who, p] of Object.entries(people || {})) {
    const ps = p.pass;
    if (!ps || x?.said?.[who] || !test(ps.when ?? null)) continue;
    const near = (ps.at || []).some((ref) => {
      const a = anchors?.[ref];
      return a && a.map === where.map && Math.max(Math.abs(a.x - where.x), Math.abs(a.y - where.y)) <= (ps.r ?? 3);
    });
    if (near && lineFor({ who, people, x, date, test })) return who;
  }
  return null;
}

// how long a passing line stays on screen: long enough to read two sentences
export const toastMs = (t) => Math.max(4500, Math.min(10000, 2000 + String(t || '').length * 45));
export const passText = (p, t) => (p?.intro ? `${p.intro} «${t}»` : t);
