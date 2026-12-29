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

test('faster voices: shorter, same pitch, same loudness; unknown speeds count as 1', async () => {
  const { stretch } = await import('../src/sound/stretch.js');
  const { SPEEDS, speedOf } = await import('../src/sound/voice.js');
  const rate = 44100, x = Float32Array.from({ length: rate * 2 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 200 * i) / rate) * (0.6 + 0.4 * Math.sin((2 * Math.PI * 3 * i) / rate)));
  const cross = (a) => { let n = 0; for (let i = 1; i < a.length; i++) if (a[i - 1] < 0 && a[i] >= 0) n++; return n / (a.length / rate); };
  const rms = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
  assert.equal(stretch(x, rate, 1), x);
  for (const v of SPEEDS.slice(1)) {
    const y = stretch(x, rate, v);
    assert.ok(Math.abs(y.length - x.length / v) < 2, `${v}: length`);
    assert.ok(Math.abs(cross(y) - 200) < 6, `${v}: pitch ${cross(y)}`);
    assert.ok(Math.abs(rms(y) / rms(x) - 1) < 0.08, `${v}: loudness`);
  }
  assert.equal(speedOf(undefined), 1); assert.equal(speedOf(true), 1); assert.equal(speedOf(9), 1); assert.equal(speedOf(1.5), 1.5);
});

test('the line Tartufo says in the settings to let her hear the speed is recorded', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync(new URL('../src/ui/grimoire.js', import.meta.url), 'utf8').match(/SAMPLE = '([^']+)'/)[1];
  assert.equal(clipsFor('tartufo', t).length, 1);
});

test('a new speed in the middle of a line goes on from the same word', async () => {
  const started = [], stopped = []; let v = 1;
  const node = () => ({ connect() {}, gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} } });
  const buf = (n) => { const d = new Float32Array(n); return { duration: n / 44100, sampleRate: 44100, getChannelData: () => d }; };
  const ctx = { currentTime: 0, createGain: node, destination: {}, createBuffer: (c, n) => buf(n), decodeAudioData: (b, ok) => ok(buf(441000)), createBufferSource: () => ({ connect() {}, start(t, off) { started.push([+t.toFixed(2), +off.toFixed(2), +this.buffer.duration.toFixed(2)]); }, stop() { stopped.push(1); } }) };
  const voice = createVoice({ fetcher: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }), speed: () => v });
  voice.attach(ctx);
  const l = lines().list[0], wait = () => new Promise((r) => setTimeout(r, 15));
  voice.respeed(); // nobody is speaking: nothing happens
  voice.say(l.who, l.text); await wait();
  assert.deepEqual(started, [[0.05, 0, 10]]);
  ctx.currentTime = 4.05; v = 2; voice.respeed(); // 4 seconds in: 2 seconds into the double-speed one
  assert.deepEqual(started[1], [4.1, 2, 5]); assert.equal(stopped.length, 1);
  ctx.currentTime = 5.1; v = 1; voice.respeed(); // one more second at 2x: 6 seconds in
  assert.deepEqual(started[2], [5.15, 6, 10]);
  ctx.currentTime = 9.2; v = 1.5; voice.respeed(); // over: not said again
  assert.equal(started.length, 3); voice.stop();
});
