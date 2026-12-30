// The rules of «Il mazzo diviso» (data: src/data/deck/missions.js; services: src/glue/deck.js). Pure.
// A mission is NEW while it holds a card she lacks: those come one after the other by themselves. One whose cards she
// has already is only a story: the game never sends her there, it is hers to choose from the page of the small cards.
import { MISSIONS, START, IDLE } from '../data/deck/missions.js';

export const missionOf = (id) => MISSIONS.find((m) => m.id === id) || null;
export const stopFlag = (m, i) => `deck.${m.id}.${i + 1}`;
export const stopIndex = (m, s) => m.stops.findIndex((_, i) => !s.flags?.[stopFlag(m, i)]); // -1: done
export const missionDone = (m, s) => stopIndex(m, s) < 0;
export const missionBegun = (m, s) => !missionDone(m, s) && !!s.flags?.[stopFlag(m, 0)];
export const newCards = (m, s) => m.cards.filter((id) => !s.cards?.[id]?.found);
export const deckOpen = (s) => !!s.flags?.['deck.open'];
// open: the stories of the same suit before it are done, or have nothing new to give her
export const missionOpen = (m, s) => {
  if (!deckOpen(s)) return false;
  for (const p of MISSIONS) { if (p === m) return true; if (p.suit === m.suit && !missionDone(p, s) && newCards(p, s).length) return false; }
  return false;
};
// 'done' | 'on' (the one she is doing) | 'new' (brings cards she lacks) | 'old' (only the story) | 'later'
export function missionStatus(m, s) {
  if (missionDone(m, s)) return 'done';
  if (currentMission(s) === m) return 'on';
  if (!missionOpen(m, s)) return 'later';
  return newCards(m, s).length ? 'new' : 'old';
}
// The one the slip and the lights follow: what she picked, one she had begun, else the next with a new card
// (the suits first, then the big cards: the evening at the fire ends with Ginepra ready to start).
export function currentMission(s) {
  if (!deckOpen(s)) return null;
  const todo = MISSIONS.filter((m) => !missionDone(m, s) && missionOpen(m, s));
  const pick = todo.find((m) => m.id === s.world?.deck?.pick);
  const order = [...todo.filter((m) => m.suit !== 'm'), ...todo.filter((m) => m.suit === 'm')];
  return pick || order.find((m) => missionBegun(m, s)) || order.find((m) => newCards(m, s).length) || null;
}
// where she is now: 'start', 'w1.2', or null -> the condition { deck: 'w1.2' } (core/cond.js)
export function deckAt(s) {
  if (s.step !== 'deck') return null;
  if (!deckOpen(s)) return 'start';
  const m = currentMission(s);
  return m ? `${m.id}.${stopIndex(m, s) + 1}` : null;
}
export function deckStop(s) {
  if (!deckOpen(s)) return START;
  const m = currentMission(s);
  return m ? m.stops[stopIndex(m, s)] : IDLE;
}
// the CAST entries of every stop, each shown only while she is at that stop
export function deckCast() {
  const out = [];
  const add = (stop, key) => stop.cast.forEach((c) => out.push({ ...c, when: { deck: key }, script: `deck.${key}` }));
  add(START, 'start');
  for (const m of MISSIONS) m.stops.forEach((st, i) => add(st, `${m.id}.${i + 1}`));
  return out;
}
// «due carte nuove», «una carta nuova»; and the words for the tag of a mission
const N = ['nessuna', 'una', 'due', 'tre', 'quattro', 'cinque'];
export function tagOf(m, s) {
  const n = newCards(m, s).length, old = m.cards.length - n;
  if (!n) return { kind: 'old', t: m.cards.length === 1 ? 'Questa carta ce l\'ho già' : 'Queste carte le ho già' };
  return { kind: 'new', t: `${N[n]} ${n === 1 ? 'carta nuova' : 'carte nuove'}`, more: old ? `e ${N[old]} che ho già` : '' };
}
