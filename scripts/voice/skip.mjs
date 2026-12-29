// Does a voice ever speak over the next line? Plays the dawn (voiced from end to end) in Chrome with quick, uneven taps,
// and listens to the Web Audio calls: what is playing at every moment, and which line is on the screen.
//   node scripts/voice/skip.mjs [--url http://127.0.0.1:5183/] [--at f.dawn] [--place village.forest_gate] [--speed 2] [--chip] [--seconds 90]
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--mute-audio', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument(() => {
  window.__v = { live: new Set(), clips: 0, cut: 0, late: [], both: [] };
  const S = AudioBufferSourceNode.prototype, start = S.start, stop = S.stop;
  S.start = function (t = 0, ...a) {
    if (this.buffer && this.buffer.duration > 0.6 && !this.loop && window.__voiceOnly?.(this)) {
      const v = window.__v, line = window.__line?.() || '';
      v.clips += 1; this.__line = line; this.__from = t; this.__to = t + this.buffer.duration; v.live.add(this);
      for (const o of v.live) if (o !== this && o.__line !== line && Math.min(o.__to, this.__to) - Math.max(o.__from, this.__from) > 0.2) v.both.push([o.__line.slice(0, 50), line.slice(0, 50)]);
    }
    return start.call(this, t, ...a);
  };
  S.stop = function (t = 0, ...a) { if (window.__v.live.has(this)) { window.__v.cut += 1; this.__to = Math.min(this.__to, t); } return stop.call(this, t, ...a); };
  // the voice's clips are decoded from mp3 files: remember which buffers those are
  const mp3 = new WeakSet(), dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (b, ok, no) { return dec.call(this, b, (x) => { mp3.add(x); ok?.(x); }, no); };
  const make = BaseAudioContext.prototype.createBuffer; // and the quicker copies made of them
  BaseAudioContext.prototype.createBuffer = function (ch, n, r) { const b = make.call(this, ch, n, r); if (ch === 1 && window.__salem?.state?.settings?.voiceSpeed > 1) mp3.add(b); return b; };
  window.__voiceOnly = (n) => mp3.has(n.buffer);
  window.__line = () => [...document.querySelectorAll('.sy-layer.on .sy-text,.sgm-cap,.ss-cap')].map((e) => e.textContent).filter(Boolean).at(-1) || '';
  // every 60 ms: a clip that sounds while no words are on the screen, or words that are not its own, for over half a second
  setInterval(() => { const v = window.__v, line = window.__line(); for (const o of v.live) { const now = o.context.currentTime; if (now > o.__to + 0.05) { v.live.delete(o); continue; } if (now > o.__from && o.__line && line.slice(0, 40) !== o.__line.slice(0, 40)) { o.__off = (o.__off || 0) + 60; if (o.__off > 480 && !o.__told) { o.__told = true; v.late.push([o.__line.slice(0, 60), line.slice(0, 60)]); } } } }, 60);
});
await page.goto(`${opt('--url', 'http://127.0.0.1:5183/')}?debug&skip=c3`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__salem?.scene?.(), { timeout: 60000 });
await page.evaluate(() => { window.__salemNoGuard = true; });
for (let i = 0, calm = 0; i < 120 && calm < 4; i++) { // the lines of the start of chapter 3 first
  const on = await page.evaluate(() => { const c = document.querySelector('.sy-choices button'); if (c) c.click(); return window.__salem.blocked(); });
  calm = on ? 0 : calm + 1; if (on) await page.mouse.click(195, 770); await sleep(350);
}
await page.evaluate((at, place, speed) => { const S = window.__salem; if (speed) S.call('sound.voiceSpeed', speed); S.setStep(at); S.state.flags['trial.won'] = true; S.travel(place); }, opt('--at', 'f.dawn'), opt('--place', 'village.forest_gate'), +opt('--speed', 0));
const end = Date.now() + 1000 * +opt('--seconds', 90), seen = new Set(), chips = { n: 0, moved: 0, seen: new Set() };
while (Date.now() < end) {
  const q = await page.evaluate(() => ({ step: window.__salem.state.step, c: [...document.querySelectorAll('.sy-choices button,.ss-opt:not([disabled])')].length, skip: !!document.querySelector('.sgm button'), blocked: window.__salem.blocked(), l: window.__line().slice(0, 70) })).catch(() => null);
  if (!q) { await sleep(300); continue; }
  if (q.l && !seen.has(q.l)) { seen.add(q.l); if (process.argv.includes('--lines')) console.log(q.step, q.l); }
  if (process.argv.includes('--chip') && Math.random() < 0.4) { // the speed button: it must never count as the tap that goes on
    const r = await page.evaluate(() => { const b = document.querySelector('.sy-box .spd,.ss-spd,.sgm-spd'); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, l: window.__line() }; });
    if (r) { await page.mouse.click(r.x, r.y); await sleep(50); const l = await page.evaluate(() => window.__line()); chips.n += 1; if (l !== r.l) chips.moved += 1; await page.evaluate(() => document.querySelector('.spd b')?.textContent).then((x) => chips.seen.add(x)); }
  }
  if (q.c) await page.evaluate((n) => document.querySelectorAll('.sy-choices button,.ss-opt:not([disabled])')[n]?.click(), Math.floor(Math.random() * q.c));
  else await page.evaluate(() => { // any other screen (a card found, a level): its button; else a tap on the page
    const b = [...document.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.bottom < innerHeight + 5 && r.top > 0 && !e.closest('.hud,.w-ui,.world-ui') && !/hud|w-act/.test(e.className) && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') === e; });
    return document.querySelector('.sy-layer.on,.sgm,.ss-cap') ? false : (b.at(-1)?.click(), !!b.length);
  }) || await page.mouse.click(195, 770);
  await sleep([30, 60, 120, 350, 900, 2200][Math.floor(Math.random() * 6)]);
}
if (opt('--shot')) await page.screenshot({ path: opt('--shot') });
const r = await page.evaluate(() => { const v = window.__v; return { clips: v.clips, cut: v.cut, both: v.both, late: v.late, step: window.__salem.state.step }; });
console.log(JSON.stringify(r, null, 1), 'lines', seen.size, 'speed button', chips.n, 'touches,', chips.moved, 'went on by mistake', [...chips.seen].join(' '));
await browser.close();
process.exit(chips.moved || r.both.length || r.late.length ? 1 : 0);
