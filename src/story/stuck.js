// What keeps her from going on, and how Tartufo helps (notes/aiuto.md). Pure: runs in node.
//   diagnose(s) -> { kind: 'card', card, at, where, left, have, need, free }   Majors missing for the gate
//                  { kind: 'rank', at, rank, xp, free }                        the level missing for the gate
//                  { kind: 'go', at, free }                                    nothing missing: a place to reach
//                  null                                                        no step to follow
//   free: the way is closed for no fault of hers (nothing she can reach opens it): the big help costs nothing.
import { MAJORS } from '../data/cards.base.js';
import { STEPS } from '../data/story/index.js';
import { LEVEL_XP } from '../core/progress.js';
import { cardActive } from '../world/hidden.js';
import { explore, reached, besideReached } from '../world/reach.js';
import { MAPS, anchorOf } from '../world/maps.js';

// where each hidden Major is, in plain words (used by the slip near a gate and by Tartufo)
export const WHERE = {
  m01: 'al mercato, sotto il banco del merciaio',
  m02: 'nel vicolo sotto la piazza, dietro la tenda della sarta',
  m03: "nell'orto di Malva, tra i cavoli",
  m04: 'in tribunale, sullo scranno del Giudice',
  m05: 'nella casa delle riunioni, dentro la Bibbia grande',
  m06: 'nel vicolo sotto la piazza, sul davanzale con il bicchiere',
  m08: 'nel bosco, davanti alla tana',
  m09: 'nel bosco fitto, dove la nebbia nasconde una lanterna accesa',
  m10: 'nel bosco, accanto alla ruota del mulino',
  m11: 'nel bosco, sulla pietra di confine',
  m12: 'nel bosco, sul salice dello stagno',
  m13: 'nel bosco, tra le tombe del cimitero',
  m14: 'nel bosco, alla fonte',
  m15: 'nelle cantine, alle catene, in fondo al corridoio a sinistra',
  m16: 'nelle cantine, ai piedi della torre, scendendo dal calderone',
  m17: 'nelle cantine, al pozzo vecchio, sotto la nicchia di Edera',
  m18: 'nelle cantine, alla palude, sotto il pozzo vecchio',
};
export const TABLE = 'cottage.table'; // where the level grows: readings for whoever knocks

const start = (s) => {
  const p = s.pos, m = p && MAPS()[p.map];
  return m && !m.elsewhere && !m.isSolid(p.x, p.y) ? p : 'village.arrival';
};
const at = (seen, ref) => { const a = anchorOf(ref); return !!a && (reached(seen, ref) || besideReached(seen, a.map, a.x, a.y)); };

// The Majors still hidden for her, those she can walk to first (never one in thick fog she cannot enter,
// or behind brambles without the fire), the map she is on before the others.
export function missingCards(s, seen = explore(start(s), s)) {
  const here = s.pos?.map;
  return MAJORS.filter((c) => cardActive(c, s) && WHERE[c.id])
    .map((c) => ({ id: c.id, n: c.n, at: c.spot, open: at(seen, c.spot), here: c.spot.split('.')[0] === here }))
    .sort((a, b) => (b.open - a.open) || (b.here - a.here) || a.n - b.n);
}

export function diagnose(s, steps = STEPS) {
  const st = (steps || []).find((x) => x.id === s.step);
  if (!st?.at) return null;
  const seen = explore(start(s), s);
  const have = MAJORS.filter((c) => s.cards?.[c.id]?.found).length;
  if (st.need && have < st.need) {
    const list = missingCards(s, seen), c = list[0] || null;
    return { kind: 'card', card: c?.id || null, at: c?.at || 'shop.counter', where: c ? WHERE[c.id] : null, left: st.need - have, have, need: st.need, free: !c?.open, list: list.map((x) => x.id) };
  }
  const xp = st.rank ? LEVEL_XP[st.rank - 1] - (s.xp || 0) : 0;
  if (xp > 0) return { kind: 'rank', at: TABLE, rank: st.rank, xp, free: false };
  return { kind: 'go', at: st.at, free: !at(seen, st.at) };
}

const title = (rank) => (rank >= 7 ? 'Strega' : 'Fattucchiera');
// the line on the slip while a gate is closed
export function missingLine(d, st, near = true) {
  const gate = st.gate || 'per andare avanti';
  if (d.kind === 'rank') return `Devo diventare ${title(d.rank)}, livello ${d.rank}, ${gate}: leggo le carte a chi bussa alla mia capanna.`;
  const n = d.left === 1 ? 'Mi manca ancora 1 carta' : `Mi mancano ancora ${d.left} carte`;
  if (!near) return `${n} ${gate}.`;
  return `${n} ${gate}: ${d.left === 1 ? 'è' : 'una è'} ${d.where || 'alla bottega con la porta nera'}.`;
}

// ---- Tartufo's help ------------------------------------------------------------------------------
export const JOLLY = 3; // the big helps of a whole game
export const jollyLeft = (s) => Math.max(0, JOLLY - (Number(s.world?.help?.used) || 0));

// what the big help does here (null: nothing to do)
export function jollyFor(d) {
  if (!d) return null;
  if (d.kind === 'card') return { kind: 'card', ids: (d.list || []).slice(0, Math.min(2, d.left)) };
  if (d.kind === 'rank') return { kind: 'rank', xp: d.xp };
  return { kind: 'go', at: d.at };
}

// The conversation, as nodes for the story runner: what is happening, what to do exactly, then the choice.
// cat: false before Tartufo is with her (her own thoughts, and no big help).
export function helpScript(s, d, { cat = true, steps = STEPS } = {}) {
  const st = (steps || []).find((x) => x.id === s.step);
  if (!st || !d) return null;
  const say = (t) => (cat ? { say: 'tartufo', t: `(${t})` } : { say: 'tu', t });
  const left = jollyLeft(s), out = [];
  if (st.why) out.push({ say: 'tu', t: st.why });
  if (d.kind === 'card') {
    out.push(say(d.left === 1 ? `Ti manca una carta sola.${d.where ? ` È ${d.where}.` : ''}`
      : `Ti mancano ${d.left} carte ${st.gate || 'per andare avanti'}.${d.where ? ` La più comoda è ${d.where}.` : ''}`));
    if (!d.where) out.push(say('In giro non ne vedo più. Prova alla bottega con la porta nera, che le carte lasciate indietro finiscono sempre lì.'));
  } else if (d.kind === 'rank') {
    const n = Math.max(1, Math.ceil(d.xp / 20));
    out.push(say(`Non sei ancora ${title(d.rank)}, e lei senza quello non cede. Ti mancano ${d.xp} punti: siediti al tavolo della capanna e leggi le carte a chi bussa, ${n === 1 ? 'una volta basta' : `${n} volte più o meno`}.`));
  } else out.push(say(st.text.replace(/^Devo /, 'Devi ').replace(/\bmia capanna\b/g, 'tua capanna')));
  const j = jollyFor(d), offer = cat && j && (d.free || left > 0);
  const count = d.free ? 'Questa volta la strada è chiusa davvero, quindi non te lo conto.' : left === 1 ? "È l'ultimo favore grosso che ti faccio." : `Di favori così te ne faccio ${left} in tutta la storia, e questo è uno.`;
  const what = { card: d.left > 1 ? 'Te ne porto due io, in bocca, senza morderle.' : 'Te la porto io, in bocca, senza morderla.', rank: 'Metto una buona parola io con le carte, e vedrai che sali.', go: 'Ti ci porto io, a occhi chiusi, e non chiedermi da dove si passa.' }[d.kind];
  out.push({ choice: [
    { t: 'Ho capito, vado da sola.', then: [] },
    { t: cat ? 'Fammi strada tu.' : 'Seguo la scia di luci.', then: [{ do: 'call', name: 'help.lead' }, say(cat ? 'Vengo avanti io. Tu guarda le luci, e guarda me.' : 'La strada è segnata: basta seguire le luci.')] },
    ...(offer ? [{ t: 'Non ce la faccio: pensaci tu.', then: [
      say(`${what} ${count}`),
      { choice: [
        { t: 'Sì, pensaci tu.', then: [{ do: 'call', name: 'help.jolly' }] },
        { t: 'No, ci provo ancora.', then: [say('Così mi piaci. Il favore resta lì, e io pure.')] },
      ] },
    ] }] : []),
  ] });
  return out;
}

// ---- when he offers by himself: ten minutes of play without a step forward, once for each step
export const OFFER_MS = 600000;
export const shouldOffer = ({ s, idle = 0 }) => idle >= OFFER_MS && (s.chapter || 0) >= 1 && (s.chapter || 0) <= 3 && !!s.powers?.cat && !s.world?.help?.offered?.[s.step];

// ---- where were we: read when she comes back after some hours
export const BACK_MS = 3 * 3600000;
export function recap(s, next, now = Date.now(), steps = STEPS) {
  const st = (steps || []).find((x) => x.id === s.step), last = Number(s.world?.help?.last) || 0;
  if (!st?.why || !next?.text || now - last < BACK_MS) return null;
  return { why: st.why, text: next.text };
}
