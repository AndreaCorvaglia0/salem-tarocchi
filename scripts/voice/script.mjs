// The recording script: every line from the dawn to the end of the story (f.dawn, session 3, f.last, session 4),
// and then what the people she talks to say after it (free talks, lessons, «che ne pensi di lei?», Christmas: AFTER),
// with the parts that change expanded sentence by sentence. -> [{ who, text (as on the screen), key }]
import { SCRIPTS, SESSIONS } from '../../src/data/story/index.js';
import { CARD, MAJORS } from '../../src/data/cards.base.js';
import { PEOPLE_OP, OPINION_SCRIPTS } from '../../src/data/story/opinions.js';
import { XMAS } from '../../src/data/xmas.js';
import * as GIFTS from '../../src/data/gifts.js';
import * as SIDE from '../../src/data/trials/side.js';
import * as PD from '../../src/data/portrait.js';
import { keyOf, sentencesOf } from '../../src/sound/voice.js';

export const BIRTH = ['m09']; // the cards of a birth sign to record (each is one line more)
const names = MAJORS.map((c) => c.name);
const words = { value: [], fear: [], dream: [] };
const each = (n, f) => { if (Array.isArray(n)) n.forEach((x) => each(x, f)); else if (n && typeof n === 'object') { f(n); for (const v of Object.values(n)) if (v && typeof v === 'object') each(v, f); } };
each(SESSIONS, (n) => { if (n.do === 'word' && words[n.k] && !words[n.k].includes(n.v)) words[n.k].push(n.v); });
const VALUES = { yourCard: names, lastVerdict: names, birthCard: BIRTH.map((id) => CARD[id].name), 'word:value': words.value, 'word:fear': words.fear, 'word:dream': words.dream };
const TOKEN = /\{([^}]+)\}/;
// a line behind a condition that is false for ever after the end is not recorded
const OVER = (c) => { const j = JSON.stringify(c ?? null); return /"step(In)?":/.test(j) || /"chapter(Max)?":[0-3]/.test(j); };
// after the end, in order of need: [name, what]. Scripts by name, or lines by hand
const talk = (who) => PEOPLE_OP.flatMap((p) => [...p.voci.filter((v) => v.by === who).map((v) => [who, who === 'tartufo' ? `(${v.t})` : v.t]),
  ...(p.domanda?.by?.[who] ? [p.domanda.by[who].q, ...p.domanda.by[who].re].map((t) => [who, t]) : [])]);
// everything one person says inside a piece of data, whatever its shape: { say, t }, { who, t }, [who, t], { who|say, lines|given: [t] }
const allOf = (who, data) => {
  const out = [], add = (t) => { if (typeof t === 'string' && !TOKEN.test(t)) out.push([who, t]); };
  const go = (n) => {
    if (Array.isArray(n)) { if (n.length === 2 && n[0] === who) add(n[1]); else n.forEach(go); return; }
    if (!n || typeof n !== 'object') return;
    if (n.say === who || n.who === who) { add(n.t); add(n.line); for (const k of ['lines', 'given']) for (const t of n[k] || []) add(t); }
    Object.values(n).forEach(go);
  };
  go(data); return out;
};
const xmas = (who) => XMAS[who].lines.map((l) => [who, l.t]);
export const AFTER = [
  ['ginepra', { scripts: ['post.ginepra', 'trade.ginepra', 'minors.2.offer', 'minors.2.lesson'], lines: [...xmas('ginepra'), ...talk('ginepra')] }],
  ['lessons', { scripts: ['minors.3.offer', 'minors.3.lesson', 'minors.4.offer', 'minors.4.lesson', 'minors.5.offer', 'minors.5.lesson', 'reversed.offer', 'reversed.lesson', 'minor.first', 'minor.dup'] }],
  ['chats', { scripts: ['ortica.chat', 'edera.chat', 'prop.bed', 'client.free'], nodes: Object.values(OPINION_SCRIPTS) }],
  ...['edera', 'ortica', 'malva', 'tartufo'].map((w) => [`talk ${w}`, { lines: talk(w) }]),
  ['ginepra, the rest', { lines: [{ ...GIFTS }, { ...SIDE }, Object.entries(SCRIPTS).filter(([id]) => id.startsWith('trial.dare')).map(([, s]) => s)].flatMap((d) => allOf('ginepra', d)) }], // her figures of the sibyl, and her dare
];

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
  let after = false;
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== 'object') return;
    if (after && n.if && OVER(n.if)) return n.else && walk(n.else);
    if (after && (n.say === 'tu' || /\{(name|sign)\}/.test(n.t || ''))) n = { ...n, say: null }; // her own thoughts; two lines of Edera with her name or her sign inside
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
  after = true;
  const parts = [['end', out.size]];
  for (const [name, part] of AFTER) {
    for (const id of part.scripts || []) { if (!SCRIPTS[id]) throw new Error(`no script ${id}`); walk(SCRIPTS[id]); }
    walk(part.nodes || []); for (const [who, t] of part.lines || []) line(who, t);
    parts.push([name, out.size]);
  }
  return { parts, list: [...out.values()], missing };
}
if (process.argv[1]?.endsWith('script.mjs')) {
  const { list, missing, parts } = lines(), by = {};
  let from = 0; for (const [n, to] of parts) { console.log(n, to - from, 'lines', list.slice(from, to).reduce((a, l) => a + l.text.length, 0)); from = to; }
  for (const l of list) { by[l.who] ??= [0, 0]; by[l.who][0]++; by[l.who][1] += l.text.length; }
  console.log(by, 'total', list.length, list.reduce((a, l) => a + l.text.length, 0)); console.log('not recorded:', missing);
}
