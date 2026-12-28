// The recording script: every line from the dawn to the end of the story (f.dawn, session 3, f.last, session 4),
// with the parts that change expanded sentence by sentence. -> [{ who, text (as on the screen), key }]
import { SCRIPTS, SESSIONS } from '../../src/data/story/index.js';
import { CARD, MAJORS } from '../../src/data/cards.base.js';
import * as PD from '../../src/data/portrait.js';
import { keyOf, sentencesOf } from '../../src/sound/voice.js';

export const BIRTH = ['m09']; // the cards of a birth sign to record (each is one line more)
const names = MAJORS.map((c) => c.name);
const words = { value: [], fear: [], dream: [] };
const each = (n, f) => { if (Array.isArray(n)) n.forEach((x) => each(x, f)); else if (n && typeof n === 'object') { f(n); for (const v of Object.values(n)) if (v && typeof v === 'object') each(v, f); } };
each(SESSIONS, (n) => { if (n.do === 'word' && words[n.k] && !words[n.k].includes(n.v)) words[n.k].push(n.v); });
const VALUES = { yourCard: names, lastVerdict: names, birthCard: BIRTH.map((id) => CARD[id].name), 'word:value': words.value, 'word:fear': words.fear, 'word:dream': words.dream };
const TOKEN = /\{([^}]+)\}/;

export function lines() {
  const out = new Map(), missing = [];
  const add = (who, text) => { const key = keyOf(who, text); if (!out.has(key)) out.set(key, { who, text, key }); };
  const expand = (who, s) => {
    const m = TOKEN.exec(s);
    if (!m) return add(who, s);
    const vals = VALUES[m[1]];
    if (!vals) { missing.push(`${who}: ${s}`); return; }
    for (const v of vals) expand(who, s.replace(m[0], v));
  };
  const line = (who, t) => { if (!t) return; t = t.replace(': {name}.', '.'); // sound/voice.js clipsFor
    if (!TOKEN.test(t)) add(who, t); else for (const s of sentencesOf(t)) expand(who, s); };
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== 'object') return;
    if (n.say && typeof n.t === 'string') line(n.say, n.t);
    if (n.do === 'cinema') (n.lines || []).forEach((t) => line('cinema', t));
    if (n.observe) { // the first that holds is said: what comes after a pair that always holds is never heard
      const stop = n.observe.findIndex((o) => o.when?.flag === 'trial.lost');
      const list = stop >= 0 ? n.observe.slice(0, stop + 1) : n.observe;
      list.forEach((o) => line('lettrice', o.t));
    }
    if (n.read) Object.values(n.read).forEach((t) => line('lettrice', t));
    if (n.portrait) {
      for (const p of Object.values(PD.PORTRAIT)) for (const t of Object.values(p)) line('lettrice', t);
      for (const p of PD.PAIRS) line('lettrice', p.t);
      for (const p of Object.values(PD.SEEDS)) line('lettrice', typeof p === 'string' ? p : p.t);
    }
    for (const [k, v] of Object.entries(n)) if (v && typeof v === 'object' && !['observe', 'read', 'lines'].includes(k)) walk(v);
  };
  walk(SCRIPTS['f.dawn']); walk(SESSIONS.s3); walk(SCRIPTS['f.last']); walk(SESSIONS.s4);
  return { list: [...out.values()], missing };
}
if (process.argv[1]?.endsWith('script.mjs')) {
  const { list, missing } = lines(), by = {};
  for (const l of list) { by[l.who] ??= [0, 0]; by[l.who][0]++; by[l.who][1] += l.text.length; }
  console.log(by, 'total', list.length, list.reduce((a, l) => a + l.text.length, 0)); console.log('not recorded:', missing);
}
