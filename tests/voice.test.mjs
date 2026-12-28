// The recorded voices (src/sound/voice.js, scripts/voice/): every line from the dawn to the end has its file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { VOICES } from '../src/data/voices.js';
import { clipsFor, createVoice, keyOf, sentencesOf } from '../src/sound/voice.js';
import { lines } from '../scripts/voice/script.mjs';
import { SCRIPTS, SESSIONS } from '../src/data/story/index.js';
import { fill } from '../src/core/cond.js';
import { setState } from '../src/core/state.js';

test('every line from the dawn to the end is recorded (a changed text needs scripts/voice/gen.mjs)', () => {
  const { list, missing } = lines(), have = new Set(VOICES);
  assert.deepEqual(list.filter((l) => !have.has(l.key)).map((l) => `${l.who}: ${l.text}`), []);
  assert.deepEqual(missing, []);
  assert.equal(new Set(list.map((l) => l.key)).size, list.length);
});

test('the manifest and public/voice say the same thing, and the files are light', () => {
  const files = readdirSync(new URL('../public/voice/', import.meta.url)).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
  assert.deepEqual(files, [...VOICES].sort());
  for (const k of VOICES) { const f = new URL(`../public/voice/${k}.mp3`, import.meta.url); assert.ok(existsSync(f)); const n = statSync(f).size; assert.ok(n > 3000 && n < 260000, `${k}: ${n}`); }
});

test('a line with changing parts is spoken sentence by sentence, or not at all', () => {
  setState({ player: { birthCard: 'm09' }, words: { value: 'libertà', fear: 'il dubbio', dream: 'partire' } });
  const t = JSON.stringify(SESSIONS.s4).match(/Da allora sul mio quaderno[^"]*/)[0];
  assert.equal(clipsFor('lettrice', fill(t)).length, 4);
  assert.deepEqual(clipsFor('lettrice', 'Da allora sul mio quaderno ho messo tre parole. Questa frase non esiste.'), []);
  assert.deepEqual(clipsFor('tu', 'Un pensiero mio.'), []);
  const edera = JSON.stringify(SCRIPTS['f.last']).match(/Ho scritto il tuo nome[^"]*/)[0].replace('{name}', 'Viola');
  assert.equal(clipsFor('edera', edera, { name: 'Viola' }).length, 1, 'her name is read on the screen, and the voice stops before it');
  assert.deepEqual(sentencesOf('Per te conta: «libertà». E temi: «il dubbio».'), ['Per te conta: «libertà».', 'E temi: «il dubbio».']);
  assert.equal(keyOf('malva', "L’ho detto"), keyOf('malva', "L'ho  detto"));
});

test('going on stops the voice, also while its file is still coming', async () => {
  const started = [], stopped = [], talk = [];
  const node = () => ({ connect() {}, gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} } });
  const ctx = { currentTime: 0, createGain: node, destination: {}, decodeAudioData: (b, ok) => ok({ duration: 1 }), createBufferSource: () => ({ connect() {}, start(t) { started.push(t); }, stop() { stopped.push(1); } }) };
  const v = createVoice({ fetcher: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }), onTalk: (x) => talk.push(x) });
  v.attach(ctx);
  const { list } = lines(), wait = () => new Promise((r) => setTimeout(r, 15));
  v.say(list[0].who, list[0].text); v.stop(); await wait();
  assert.equal(started.length, 0, 'stopped before it came: never heard');
  v.say(list[0].who, list[0].text); await wait();
  assert.equal(started.length, 1); assert.deepEqual(talk, [true]);
  v.say('tu', 'Un pensiero.'); await wait();
  assert.equal(stopped.length, 1); assert.deepEqual(talk, [true, false]);
  v.stop();
});
