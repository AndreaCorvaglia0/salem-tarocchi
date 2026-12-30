// The playthrough bot: plays a NEW game through the real UI on a phone-sized touch screen, twice
// (first dialogue option on one run, last option on the other, so both sides of every fork play),
// from the title to `ending.seen`. It moves in the world with the ?debug door (world.travel to the
// next step's anchor or to a hidden card) and the action key; everything else is taps on the DOM.
// Fails loudly on a page error, a console error, or when nothing changes for STUCK_MS; a watchdog
// outside the loop also fails (screenshot, state, log) when the loop itself hangs for STUCK_MS.
// Lines are paced (src/story/pace.js): the bot taps only when the cue says a tap will be accepted.
// It visits the Reader once by itself (story.visit, forced) if the story has not called a visit by
// the time two cards are untold, to see one; and takes shots of the hints, the trail, the HUD.
//   node scripts/playthrough.mjs [--url http://127.0.0.1:5181/] [--only first|last]
//   --from c2|c3|trial  starts at a ?debug skip point     --walk    goes to the places on foot, tapping the ground along
//   the lights like a person, and stops a step or two short: it never lands on the exact tile (the scene round the
//   cauldron started only from one tile, and the bot, which jumps to the anchor, had never noticed: December 2026)
//   --from post  the stories after the ending («Il mazzo diviso»), to the last one; --own none|all  the small cards she has;
//   --at w4.3  from that stop
//   --reload  closes and reopens the game at every new step and in the middle of the scenes of the ending
// Screenshots: /tmp/play/<run>-<moment>.png
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { STEPS } from '../src/data/story/steps.js';
import { deckStop, deckAt } from '../src/story/deck.js';
import { MISSIONS } from '../src/data/deck/missions.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const FROM = opt('--from', null), WALK = args.includes('--walk'), RELOAD = args.includes('--reload');
const BASE = opt('--url', 'http://127.0.0.1:5183/');
const OUT = '/tmp/play';
const STUCK_MS = 60000, STEP_MS = 6 * 60000, MAX_MS = 40 * 60000;
const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = Object.fromEntries(STEPS.map((s) => [s.id, s.at]));
const atOf = (s) => (s.step.startsWith('deck') ? deckStop({ ...s, step: 'deck' }).at : AT[s.step]); // the stories after the ending: their stop
const OWN = opt('--own', null), STOP = opt('--at', null);
const BEFORE = STOP ? ['deck.open', ...MISSIONS.filter((m) => m.suit !== 'm').flatMap((m) => m.stops.map((_, i) => `deck.${m.id}.${i + 1}`))].filter((f, i, a) => i < a.indexOf(`deck.${STOP}`)) : [];
const AT_ROAD_STEP = STEPS.find((s) => s.at === 'village.arrival')?.id || 'p.road'; // the first step in the world (notes/world.md)

// What is on top right now, read from the DOM (highest layer first). Runs in the page.
function probe() {
  const vis = (el) => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const all = (sel, root = document) => [...root.querySelectorAll(sel)].filter(vis);
  const last = (sel) => all(sel).pop() || null;
  const S = window.__salem?.state;
  const base = { step: S?.step === 'deck' ? `deck.${Object.keys(S.flags).filter((k) => /^deck\./.test(k)).length}` : S?.step, chapter: S?.chapter, xp: S?.xp, coins: S?.coins, map: S?.pos?.map, cards: S ? Object.keys(S.cards).length : 0, ended: !!S?.flags?.['ending.seen'] };
  // the chapter card (story/chapter.js): black, the title and one line; a tap once the cue shows
  const cc = last('.cc');
  if (cc) return { ...base, kind: 'chapter', ready: !!cc.querySelector('.cc-c.in'), text: cc.querySelector('.cc-n')?.textContent || '', at: { x: 195, y: 420 } };
  const lv = last('.hud-lvup');
  if (lv) return { ...base, kind: 'levelup', at: box(lv), text: lv.textContent };
  const fd = last('.fd');
  if (fd) {
    const done = all('.fd-acts .fd-b.main', fd)[0];
    if (done) return { ...base, kind: 'found-words', inputs: all('.fd-words input', fd).length, at: box(done) };
    if (fd.classList.contains('rings') && !fd.classList.contains('picked')) { const hit = fd.querySelector('.fd-hit'); const ring = all('.fd-ring', fd); return { ...base, kind: 'found-detail', at: ring.length ? box(ring[Math.floor(Math.random() * ring.length)]) : box(hit) }; }
    return { ...base, kind: 'wait', what: 'found' };
  }
  const tr = last('.tr');
  if (tr) {
    const b = all('.tr-foot .tr-btn', tr)[0], sig = tr.querySelector('.tr-col')?.innerText.slice(0, 160) || '';
    if (b) return { ...base, kind: 'foot', cls: 'deck', label: b.textContent, at: box(b), text: sig };
    const c = all('.dk-p:not([disabled]):not(.ok)', tr).filter((x) => !x.querySelector('i'));
    if (c.length) return { ...base, kind: 'pick', cls: 'deck', text: `${sig}|${c.length}`, opts: c.map((x) => ({ ...box(x), t: x.getAttribute('aria-label') })) };
    return { ...base, kind: 'wait', what: 'deck' };
  }
  const book = last('.bk');
  if (book) return { ...base, kind: 'book', tab: book.dataset.tab };
  const shop = last('.sp-w');
  if (shop) return { ...base, kind: 'shop', buy: all('.sp-buy:not([disabled])', shop).map(box), exit: box(shop.querySelector('.sp-bar button')) };
  const sx = last('.sx');
  if (sx) {
    const cls = sx.className;
    // the summary of an engine reading scrolls: bring the options on screen before measuring them
    all('.sxq-o:not([disabled])', sx).forEach((b) => { const r = b.getBoundingClientRect(); if (r.bottom > innerHeight - 70 || r.top < 0) b.scrollIntoView({ block: 'center' }); });
    const opts = all('.sxq-o:not([disabled])', sx).map((b) => ({ ...box(b), ok: b.dataset.ok === '1' }));
    if (opts.length) return { ...base, kind: 'question', cls, opts, judge: !!sx.textContent.match(/Giudice/) };
    const fan = all('.sxd-fc:not([disabled])', sx);
    if (fan.length) return { ...base, kind: 'fan', cls, at: box(fan[Math.floor(Math.random() * fan.length)]) };
    const stack = all('.sxd-stack', sx)[0];
    if (stack && stack.classList.contains('hold')) return { ...base, kind: 'top', cls, at: box(stack) };
    const foot = all('.sx-foot button:not([disabled])', sx);
    if (foot.length) return { ...base, kind: 'foot', cls, label: foot[foot.length - 1].textContent, at: box(foot[foot.length - 1]), text: sx.innerText.slice(0, 300) };
    return { ...base, kind: 'wait', what: cls };
  }
  const tt = last('.tt');
  if (tt) { const b = all('.tt-b', tt); return { ...base, kind: 'title', buttons: b.map((x) => ({ ...box(x), t: x.textContent })) }; }
  const cn = last('.sgm') || last('.cn'); // the shadow-theatre tableau (.sgm); black bars (.cn) only as a fallback
  if (cn) return { ...base, kind: 'cinema', ready: !!cn.querySelector('.sgm-hint.on, .cn-hint.on'), text: cn.querySelector('.sgm-cap p, .cn-cap')?.textContent || '', at: { x: 195, y: 420 } };
  const ss = last('.ss');
  if (ss) {
    const where = ss.getAttribute('aria-label') === 'La Lettrice' ? 'visit' : 'session';
    const turned = !!ss.querySelector('.sgc-card.up.hi');
    const name = all('.ss-paper input[type=text]:not([inputmode])', ss)[0];
    if (name) return { ...base, kind: 'ask-name', at: box(name), ok: box(ss.querySelector('.ss-btn')) };
    if (all('.ss-paper select', ss).length) return { ...base, kind: 'ask-birth', ok: box(ss.querySelector('.ss-btn')), year: box(ss.querySelector('.ss-paper input')) };
    const o = all('.ss-opt', ss);
    if (o.length) return { ...base, kind: 'choice', where, opts: o.map((b) => ({ ...box(b), t: b.textContent })), text: ss.querySelector('.ss-cap')?.textContent || '' };
    const pad = all('.ss-pad button', ss);
    if (pad.length) return { ...base, kind: 'pad', at: box(pad[Math.floor(Math.random() * pad.length)]) };
    return { ...base, kind: 'tap', where, turned, ready: !!ss.querySelector('.ss-cue.on'), text: ss.querySelector('.ss-cap:not(.out)')?.textContent || '', at: { x: 195, y: 300 } };
  }
  const sy = last('.sy-layer.on');
  if (sy) {
    const o = all('.sy-opt', sy);
    const who = sy.querySelector('.sy-name')?.textContent || '';
    const text = sy.querySelector('.sy-text')?.textContent || '';
    if (o.length) return { ...base, kind: 'choice', where: 'dialogue', who, text, opts: o.map((b) => ({ ...box(b), t: b.textContent })) };
    return { ...base, kind: 'tap', where: 'dialogue', who, text, ready: !!sy.querySelector('.sy-more.on'), at: { x: 195, y: 760 } };
  }
  if (window.__salem?.blocked()) return { ...base, kind: 'wait', what: 'blocked' };
  if (!document.querySelector('#game canvas')) return { ...base, kind: 'wait', what: 'no world' };
  const hint = document.querySelector('.uh.on');
  return { ...base, kind: 'world', act: document.querySelector('.w-act')?.textContent || '', hint: hint ? hint.textContent : '' };
}

async function playRun(side, { stopStep = null } = {}) {
  const tag = side === 'first' ? 'A' : 'B';
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location()?.url || '')) errors.push(`console: ${m.text()} ${m.location()?.url || ''}`); });
  // a piece of music is dropped half-loaded every time the place changes: that is not an error
  page.on('requestfailed', (r) => { if (!/\.(mp3|wav)(\?|$)/.test(r.url())) errors.push(`request failed: ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`http ${r.status()}: ${r.url()}`); });
  // clear the storage from a static file of the same origin, not from the game's page: leaving the game's page while
  // its IndexedDB is opening makes the next load's open() hang in headless Chrome (the title then says "Cerco la tua partita…" forever)
  await page.goto(`${BASE}cards/m00.webp`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); indexedDB.deleteDatabase('salem-tarocchi'); });
  await page.goto(`${BASE}?debug${FROM ? `&skip=${FROM}` : ''}`, { waitUntil: 'domcontentloaded' });

  const t0 = Date.now();
  // the watchdog: if the loop itself does not come round for STUCK_MS (a hung evaluate, a hung tap),
  // fail loudly with a screenshot and the state instead of freezing silently
  let beat = Date.now();
  const withTimeout = (pr, ms, what) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error(`timeout: ${what}`)), ms))]);
  const dog = setInterval(async () => {
    if (Date.now() - beat < STUCK_MS) return;
    clearInterval(dog);
    console.error(`[${tag}] WATCHDOG: the bot has not moved for ${STUCK_MS / 1000}s`);
    await withTimeout(page.screenshot({ path: `${OUT}/${tag}-WATCHDOG.png` }), 10000, 'shot').catch((e) => console.error(e.message));
    const st = await withTimeout(page.evaluate(() => JSON.stringify(window.__salem?.state || null)), 10000, 'state').catch(() => null);
    writeFileSync(`${OUT}/${tag}-state.json`, st || 'null');
    writeFileSync(`${OUT}/${tag}-log.txt`, log.join('\n'));
    console.error(`state: ${OUT}/${tag}-state.json, shot: ${OUT}/${tag}-WATCHDOG.png\n${errors.join('\n')}`);
    process.exit(3);
  }, 5000);
  const shots = new Set();
  const shot = async (name, force = false) => { if (shots.has(name) && !force) return; shots.add(name); await sleep(250); await page.screenshot({ path: `${OUT}/${tag}-${name}.png` }); };
  const tap = (p) => withTimeout(page.mouse.click(p.x, p.y), 10000, 'tap');
  const S = async () => { const s = await page.evaluate(() => JSON.parse(JSON.stringify(window.__salem.state))); if (s.step === 'deck') s.step = `deck.${Object.keys(s.flags).filter((k) => /^deck\./.test(k)).length}`; return s; };
  const log = [];
  const say = (...a) => { const l = `[${tag} ${((Date.now() - t0) / 1000).toFixed(0)}s] ${a.join(' ')}`; log.push(l); console.log(l); };
  const fail = async (why) => {
    await page.screenshot({ path: `${OUT}/${tag}-STUCK.png` }).catch(() => {});
    writeFileSync(`${OUT}/${tag}-state.json`, JSON.stringify(await S().catch(() => null), null, 1));
    writeFileSync(`${OUT}/${tag}-log.txt`, log.join('\n'));
    clearInterval(dog);
    await browser.close();
    throw new Error(`run ${tag}: ${why}\n${errors.join('\n')}`);
  };

  let sig = '', sigAt = Date.now(), exams = 0, lastStep = '', stepTries = 0, did = {}, levels = [];
  let stepSeen = '', stepAt = Date.now(), lastBsig = '', bsigAt = 0;
  while (true) {
    if (errors.length) await fail(`page errors:\n${errors.join('\n')}`);
    if (Date.now() - t0 > MAX_MS) await fail('too long');
    let p;
    beat = Date.now();
    try { p = await withTimeout(page.evaluate(probe), 15000, 'probe'); } catch (e) { await sleep(300); continue; }
    const now = `${p.kind}|${p.step}|${p.xp}|${p.cards}|${p.text || ''}|${p.cls || ''}|${p.map}|${p.label || ''}|${p.ready ? 1 : 0}`;
    if (now !== sig) { sig = now; sigAt = Date.now(); } else if (Date.now() - sigAt > STUCK_MS) await fail(`stuck on ${now}`);
    if (p.ended && p.kind === 'world' && FROM !== 'post') break;
    if (FROM === 'post' && p.kind === 'world') {
      if (BEFORE.length && !did.at) { did.at = true; await page.evaluate((fl) => { for (const f of fl) window.__salem.state.flags[f] = true; window.__salem.setStep('post.minors'); }, BEFORE); await sleep(800); continue; }
      if (OWN && !did.own) { did.own = true; await page.evaluate((own) => { const c = window.__salem.state.cards; for (const k of Object.keys(c)) if (!/^m/.test(k)) delete c[k]; if (own === 'all') for (const s of 'wcsp') for (let i = 1; i <= 14; i++) { const id = `${s}${String(i).padStart(2, '0')}`; window.__salem.give(id); } }, OWN); await sleep(500); continue; }
      const st = await S(), s = { ...st, step: st.step.startsWith('deck') ? 'deck' : st.step };
      if (s.step === 'deck' && deckAt(s) === null) {
        const left = MISSIONS.find((m) => !m.stops.every((_, i) => s.flags[`deck.${m.id}.${i + 1}`]));
        if (!left) break; // all told
        say('nothing new: pick', left.id, await page.evaluate((id) => window.__salem.call('deck.pick', id), left.id)); await sleep(400); continue;
      }
    }
    if (stopStep && p.step === stopStep && p.kind === 'world') { clearInterval(dog); return { page, browser, errors, shot }; }
    if (p.step !== stepSeen) { stepSeen = p.step; stepAt = Date.now(); } else if (Date.now() - stepAt > STEP_MS) await fail(`step ${p.step} did not move in ${STEP_MS / 60000} minutes`);

    // the tap guard stays ON (new buttons ignore taps for 650 ms, holdTaps blocks 1.4-1.9 s): the bot waits like a person
    const bsig = `${p.kind}|${p.step}|${p.text || ''}|${p.label || ''}|${(p.opts || p.buttons || []).map((o) => o.t || o.ok).join('/')}`;
    if (bsig !== lastBsig) { lastBsig = bsig; bsigAt = Date.now(); }
    const BTN = ['title', 'choice', 'question', 'foot', 'shop', 'levelup', 'ask-name', 'ask-birth', 'pad', 'found-words'];
    if (BTN.includes(p.kind) && Date.now() - bsigAt < (p.kind === 'levelup' ? 2100 : 800)) { await sleep(100); continue; }

    if (RELOAD && p.chapter >= 3) {
      did.re = did.re || {}; const n = did.re[p.step] || 0; did.taps = did.reStep === p.step ? (did.taps || 0) + (p.kind === 'tap' && p.ready ? 1 : 0) : 0; did.reStep = p.step;
      if ((n === 0 && p.kind === 'tap' && did.taps >= 3) || (n === 1 && did.taps >= 14)) {
        did.re[p.step] = n + 1; did.taps = 0;
        say('RELOAD in the middle of', p.step, JSON.stringify((p.text || '').slice(0, 50)));
        await page.goto(`${BASE}?debug`, { waitUntil: 'domcontentloaded' }); await sleep(2500); sig = ''; stepTries = 0; continue;
      }
    }
    switch (p.kind) {
      case 'levelup': { const lvl = /Livello (\d)/.exec(p.text)?.[1]; if (lvl && !levels.includes(lvl)) { levels.push(lvl); did.tries = {}; stepTries = 0; /* a new power, or the rank a gate asked for: try the step again */ say('level', lvl, 'xp', p.xp, 'step', p.step); } await shot('levelup'); await tap(p.at); break; }
      case 'found-detail': await shot('found'); await tap(p.at); break;
      case 'found-words': {
        const words = ['neve', 'luce', 'passo'];
        for (let i = 0; i < p.inputs; i++) { await page.focus(`.fd-words input:nth-of-type(${i + 1})`).catch(() => {}); }
        const ins = await page.$$('.fd-words input');
        for (let i = 0; i < ins.length; i++) await ins[i].type(words[i]);
        await tap(p.at);
        break;
      }
      case 'title': {
        await shot('title');
        if (!p.buttons.length) { await sleep(300); break; } // "Cerco la tua partita…": the buttons are not there yet
        const b = p.buttons.find((x) => /Nuova partita|Continua/.test(x.t)) || p.buttons[0];
        await tap(b);
        break;
      }
      case 'ask-name': await shot('s0-name'); await tap(p.at); await page.keyboard.type(side === 'first' ? 'Ada' : 'Bea'); await tap(p.ok); break;
      case 'ask-birth':
        await page.select('.ss-paper select[aria-label=Giorno]', side === 'first' ? '14' : '3');
        await page.select('.ss-paper select[aria-label=Mese]', side === 'first' ? '7' : '11');
        await tap(p.year); await page.keyboard.type('1996');
        await shot('s0-birth'); await tap(p.ok); break;
      case 'pad': await tap(p.at); break;
      case 'choice': {
        if (/Farmi avanti/.test(p.opts.map((o) => o.t).join())) await shot('square-fork');
        if (/Accenderlo io|Insegnarle/.test(p.opts.map((o) => o.t).join())) await shot('campfire');
        if (p.where === 'session' && p.chapter >= 1) await shot('session-tree');
        if (p.where === 'visit') { did.visitAsked = true; await shot('visit-3-question'); }
        // a lesson's practice question (data/story/scripts/lessons.js, Ortica or Edera asking what to expect
        // of a card): any answer, at random; everything else first/last, so both sides of every fork play
        const practice = p.where === 'dialogue' && /ti aspetti\?|che cosa diventa quando/i.test(p.text);
        if (/^deck/.test(p.step)) { p.opts = p.opts.filter((x) => !/doppioni/.test(x.t)); if (/^deck\.\d+$/.test(p.step)) await shot(`${p.step}-choice`); }
        const o = practice ? p.opts[Math.floor(Math.random() * p.opts.length)] : side === 'first' ? p.opts[0] : p.opts[p.opts.length - 1];
        say('choose', JSON.stringify(o.t.slice(0, 50)));
        await tap(o); break;
      }
      case 'tap':
        if (!p.ready) { await sleep(120); break; } // the cue is not there: a tap now would only finish the line
        if (p.where === 'visit' && !did[`visit@${p.step}`]) { did[`visit@${p.step}`] = Date.now(); say('visit of the Reader at step', p.step); await shot(`visit-at-${p.step}`); }
        if (p.where === 'visit') {
          if (!did.visitOpen) { did.visitOpen = true; await shot('visit-1-opener'); }
          else if (p.turned && !did.visitCard) { did.visitCard = true; await shot('visit-2-card'); }
          else if (did.visitAsked && !p.turned && !did.visitClose) { did.visitClose = true; await shot('visit-4-closer'); }
        }
        if (p.where === 'dialogue') {
          if (/Malva/.test(p.who)) await shot('malva');
          if (/Ortica/.test(p.who)) await shot('ortica');
          if (/Edera/.test(p.who)) await shot('edera');
          if (/cella|paglia|grata|Pietra|Di nuovo qui|muro accanto/.test(p.text) && p.who === '') await shot('jail-wakeup');
        }
        if (p.where === 'session' && /sedia vuota/.test(p.text)) await shot('last-image');
        await tap(p.at); break;
      case 'cinema':
        if (!p.ready) { await sleep(120); break; }
        if (p.text && p.text !== did.cin) { did.cin = p.text; say('cinema', JSON.stringify(p.text)); }
        if (/Salem\. Inverno|La neve copre/.test(p.text)) await shot('arrival');
        if (/Lanterne intorno/.test(p.text)) await shot('arrest');
        if (/Tre maestre/.test(p.text)) await shot('coven');
        if (/^Alba/.test(p.text)) await shot('dawn');
        await tap(p.at); break;
      case 'chapter':
        if (!p.ready) { await sleep(200); break; }
        say('chapter card', JSON.stringify(p.text)); await shot(`chapter-${p.chapter}`); await tap(p.at); await sleep(600); break;
      case 'pick': { await shot(`${p.step}-pick`); let o = p.opts[Math.floor(Math.random() * p.opts.length)];
        if (!/^Carta /.test(p.opts[0].t)) { // the cards in order: one permutation after the other
          did.perm = did.perm || { n: 0, q: [] };
          if (!did.perm.q.length) { const l = p.opts.map((x) => x.t).sort(), out = []; let n = did.perm.n++; while (l.length) { const i = n % l.length; n = Math.floor(n / l.length); out.push(l.splice(i, 1)[0]); } did.perm.q = out; }
          const t = did.perm.q.shift(); o = p.opts.find((x) => x.t === t) || o;
        }
        say('pick', o.t.slice(0, 40)); await tap(o); await sleep(700); await shot(`${p.step}-picked`); break; }
      case 'fan': await shot('fan-draw'); await tap(p.at); break;
      case 'top': await tap(p.at); break;
      case 'question': {
        if (/sxe/.test(p.cls)) { await shot(p.step === 'c3.trial' ? 'trial' : 'first-exam'); }
        if (/sxread/.test(p.cls)) await shot(p.step === 'f.last' ? 'final-reading-q' : 'first-reading');
        // the policy: mostly right; the third street Exam of run A all wrong (a night in the cell);
        // run B fails the Judge's Exam on purpose (the other ending)
        let wrong = Math.random() < 0.15;
        if (/sxe/.test(p.cls) && p.step !== 'c3.trial' && exams >= 2 && side === 'first' && !did.failedOnce) wrong = true;
        if (/sxe/.test(p.cls) && p.step === 'c3.trial') wrong = side === 'last' ? Math.random() < 0.7 : Math.random() < 0.1;
        const pool = p.opts.filter((o) => o.ok === !wrong);
        const o = (pool.length ? pool : p.opts)[0];
        await tap(o); break;
      }
      case 'foot':
        if (p.cls === 'deck') { say('screen', JSON.stringify(p.text.replace(/\n+/g, ' / ').slice(0, 110))); await shot(`${p.step}-screen-${(did.scr = (did.scr || 0) + 1)}`); await tap(p.at); await sleep(300); break; }
        if (/sxread/.test(p.cls) && /Ecco le carte/.test(p.text) && p.step === 'f.last') await shot('final-cross');
        if (/sxe/.test(p.cls) && /Rispondo/.test(p.label)) { exams++; say('exam', exams, 'step', p.step); }
        if (/sxe/.test(p.cls) && /Ti portano via/.test(p.text)) { say('exam failed'); did.failedOnce = true; await shot('exam-failed'); did.hold = Date.now() + 4000; }
        await tap(p.at); break;
      case 'shop': {
        await shot('shop');
        if (p.buy.length && !did.bought) { did.bought = true; await tap(p.buy[0]); await sleep(600); break; }
        await tap(p.exit); break;
      }
      case 'book': await page.keyboard.press('Escape'); break;
      case 'wait': await sleep(200); break;
      case 'world': await world(p); break;
      default: await sleep(200);
    }
    await sleep(p.kind === 'world' ? 50 : 90);
  }

  // the world: extra visits first (grimoire, card of the day, shop, deposit), then the path
  async function world(p) {
    if (Date.now() < (did.hold || 0)) { await sleep(300); return; } // let the cell come
    const st = await S();
    if (st.step !== lastStep) { lastStep = st.step; stepTries = 0; say('step', st.step, 'lv xp', st.xp, 'cards', Object.keys(st.cards).length, 'coins', st.coins); }
    await shot(`world-${st.step}`);
    const jump = async (a) => { say('travel', a); await page.evaluate((x) => { window.__salem.travel(x); }, a); await sleep(900); };
    const travel = async (a) => (WALK && a === atOf(st) ? walk(a) : jump(a));
    // on foot: a tap on the ground some tiles ahead along the lights, again and again, until something happens or
    // the place is two tiles away; then the button that shows, whatever it says
    const walk = async (a) => {
      say('walk to', a);
      let still = 0, last = '';
      for (let i = 0; i < 90; i++) {
        beat = Date.now();
        if (await page.evaluate(() => window.__salem.blocked())) return;
        const q = await page.evaluate(async () => { await window.__salem.call('guide.lead', true); await new Promise((r) => setTimeout(r, 90)); const s = window.__salem.scene(), n = s?.guide?.path?.length || 0; const p = await window.__salem.call('world.ahead', Math.min(5, Math.max(1, n))); return { n, p, map: s?.map?.id, x: s?.player?.tx, y: s?.player?.ty, act: document.querySelector('.w-act')?.textContent || '', at: s?.guide?.dest ? Math.max(Math.abs(s.guide.dest[0] - s.player.tx), Math.abs(s.guide.dest[1] - s.player.ty)) : 99 }; }).catch(() => null);
        if (!q) { await sleep(400); continue; }
        const here = q.map === a.split('.')[0], k = `${q.map},${q.x},${q.y}`;
        if (here && q.n <= 2 && q.at <= 2) {
          // near, and no button yet: a person taps the thing itself
          if ((!q.act || q.act === '·') && still < 5) { const g = await page.evaluate((n) => window.__salem.call('world.ahead', Math.max(1, n)), q.n).catch(() => null); if (g) { await tap(g); await sleep(700); continue; } }
          say('there', k, q.act); return;
        }
        still = k === last ? still + 1 : 0; last = k;
        if (/Brucia|Scosta/.test(q.act)) { say('opens the way', q.act); await page.click('.w-act').catch(() => {}); await sleep(1500); continue; }
        if (still > 12) { say('NO WAY ON FOOT to', a, 'from', k, 'path', q.n); did.noWay = (did.noWay || []).concat(`${a} from ${k}`); return jump(a); }
        if (still > 3 && q.act && q.act !== '·') { await page.click('.w-act').catch(() => {}); await sleep(900); continue; }
        if (q.p && q.p.x > 4 && q.p.x < 386 && q.p.y > 4 && q.p.y < 840) await tap(q.p); else await page.keyboard.press('Space');
        await sleep(q.n <= 1 ? 500 : 750);
      }
    };
    const act = async () => {
      if (await page.evaluate(() => window.__salem.blocked())) return; // a scene already started (a zone)
      const b = await page.evaluate(() => { const e = document.querySelector('.w-act'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: e.textContent }; });
      say('act', b?.t);
      if (b && b.t !== '·') await tap(b); else await page.keyboard.press('Space');
      await sleep(700);
      return b?.t || '';
    };
    if (p.hint && !did[`hint:${p.hint}`]) { did[`hint:${p.hint}`] = true; say('hint', JSON.stringify(p.hint)); }
    // the first minute: the move hint with the trail, then the action hint by the first card
    if (st.chapter === 0 && st.step === AT_ROAD_STEP && !did.moveHint) {
      // stand still until the move hint shows over the world (a scene may come first: the main loop plays it)
      did.moveWait = did.moveWait || Date.now();
      const shown = await page.evaluate(() => { const e = document.querySelector('.uh.on'); return !!e && getComputedStyle(e).visibility !== 'hidden' && !document.querySelector('.sgm,.cn,.ss,.sy-layer.on'); });
      if (shown) { did.moveHint = true; await sleep(700); await shot('hint-move'); if (await page.$('.uh-tap')) say('tap marker shown'); return; }
      if (Date.now() - did.moveWait < 15000) { await sleep(300); return; }
      did.moveHint = true; say('no move hint seen');
    }
    if (st.chapter === 0 && st.step === AT_ROAD_STEP && !did.actionHint) {
      did.actionHint = true;
      await travel('village.road_card'); await sleep(700);
      await page.waitForSelector('.uh.on', { timeout: 6000 }).catch(() => say('no action hint'));
      await sleep(300); await shot('hint-action');
      await act(); return;
    }
    if (st.world?.once?.['hint.grimoire'] && !st.world?.once?.['grimoire.opened'] && !did.beckon) { did.beckon = true; await sleep(400); await shot('hint-grimoire'); }
    // one visit of the Reader, if the story has not played one yet
    const untold = Object.keys(st.cards).filter((id) => /^m\d\d$/.test(id) && id !== 'm00' && st.cards[id].found && !st.told?.[id]);
    if (!st.visits && untold.length >= 2 && !did.forcedVisit) { did.forcedVisit = true; say('forced visit', untold.join(',')); page.evaluate(() => window.__salem.call('story.visit', { force: true })).catch(() => {}); await sleep(500); return; }
    // the trail on demand (chapter 2+): tap the next-step line, the lights come for a few seconds
    if (st.chapter >= 2 && !did.trailAsk) { did.trailAsk = true; await page.click('.hud-slip'); await sleep(900); await shot('trail-asked'); await sleep(200); }
    // the grimoire "Io" with the handwritten words, once some trait is marked
    if (Object.values(st.traits || {}).some((v) => Math.abs(v) >= 3) && !did.ioWords) {
      did.ioWords = true; await page.click('.hud-book'); await sleep(900); await shot('grimoire-io-words'); await page.keyboard.press('Escape'); await sleep(500); return;
    }
    if (st.step === 'c1.square' && !did.grimoire) {
      did.grimoire = true;
      await page.click('.hud-book'); await sleep(900); await shot('grimoire-io');
      for (const [i, n] of [[1, 'carte'], [2, 'mappa']]) { const r = await page.$$('.bk-rib'); await r[i].click(); await sleep(700); await shot(`grimoire-${n}`); }
      await page.keyboard.press('Escape'); await sleep(500); return;
    }
    if (FROM === 'post') did.day = did.shop = did.ioWords = did.forcedVisit = true;
    if (st.chapter >= 1 && st.step !== 'c1.malva' && st.step !== 'c1.cottage' && !did.day) { did.day = true; await travel('cottage.bed'); await act(); return; }
    if (st.flags['shop.open'] && st.coins >= 10 && !did.shop && st.chapter >= 1 && !['c1.malva', 'c1.cottage'].includes(st.step)) { did.shop = true; await travel('shop.counter'); await act(); return; }
    // loiter where a patrol walks, once per chapter: a street Exam (and, in run A, a night in the cell)
    const LOITER = { 'c1.gate': 'village.square', 'c2.plan': 'forest.pond', 'c3.coven': 'depths.coven' };
    if (LOITER[st.step] && !did[`loiter${st.step}`]) {
      did[`loiter${st.step}`] = true;
      const before = st.stats.exams;
      await travel(LOITER[st.step]);
      say('loiter', LOITER[st.step]);
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      for (let i = 0; i < 40; i++) {
        const q = await page.evaluate(() => ({ b: window.__salem.blocked(), e: window.__salem.state.stats.exams }));
        if (q.b || q.e > before) break;
        const k = keys[Math.floor(Math.random() * 4)];
        await page.keyboard.down(k); await sleep(300 + Math.random() * 500); await page.keyboard.up(k);
      }
      return;
    }
    const conf = Object.entries(st.cards).filter(([, c]) => c.confiscated).length;
    if (conf && !did[`dep${st.stats.jailed}`]) { did[`dep${st.stats.jailed}`] = true; await travel('court.deposit'); await act(); return; }
    // the path: go where the step says; if it does not move after a few tries, find cards or read for clients
    const at = atOf(st);
    stepTries++;
    if (at && WALK && stepTries <= 12 && !(st.step === 'c3.coven' && stepTries > 2)) { await travel(at); await act(); await sleep(400); return; }
    if (at && stepTries <= 2) { await travel(at); await act(); await sleep(400); return; }
    const hidden = await page.evaluate(() => window.__salem.hidden());
    // a card she cannot reach yet (fog, brambles, roots need a later power) is tried a few times, then left
    const ok = hidden.filter((c) => !(c.spot.startsWith('depths.') && st.chapter < 3) && (did.tries?.[c.id] || 0) < 3);
    if (ok.length) { did.tries = did.tries || {}; did.tries[ok[0].id] = (did.tries[ok[0].id] || 0) + 1; await travel(ok[0].spot); await act(); stepTries = 1; return; }
    if (hidden.length && !did[`unreach${hidden[0].id}`]) { did[`unreach${hidden[0].id}`] = true; say('cannot reach', hidden.map((c) => c.spot).join(','), '- studying for xp instead'); }
    // more xp: a client at the cottage table
    // (when the table has nothing to offer right now, the action shows '·': go back to the step for a while)
    if ((stepTries % 3 === 0 || !ok.length) && st.chapter >= 1 && Date.now() > (did.noTable || 0)) {
      await travel('cottage.table');
      if ((await act()) === '·') { did.noTable = Date.now() + 30000; say('nothing at the table now'); }
      return;
    }
    if (at) { await travel(at); await act(); return; }
    await sleep(500);
  }

  const st = await S();
  const secs = Math.round((Date.now() - t0) / 1000);
  await sleep(800); await shot('the-end');
  const summary = { run: tag, side, seconds: secs, noWay: did.noWay || [], xp: st.xp, levels, coins: st.coins, cards: Object.keys(st.cards).length, exams: st.stats.exams, passed: st.stats.examsPassed, failed: st.stats.examsFailed, jailed: st.stats.jailed, readings: st.stats.readings,
    forks: ['b1.spoke', 'b1.hid', 'b2.went', 'b2.stayed', 'b3.stealth', 'b3.open', 'trial.won', 'trial.lost'].filter((f) => st.flags[f]), trust: st.trust, errors: errors.length, diary: st.diary.slice(-6).map((d) => d.t) };
  clearInterval(dog);
  writeFileSync(`${OUT}/${tag}-log.txt`, log.join('\n'));
  writeFileSync(`${OUT}/${tag}-summary.json`, JSON.stringify(summary, null, 1));
  console.log(JSON.stringify(summary));
  await browser.close();
  return summary;
}

// The boot paths: "Sfoglia il grimorio" and back, "Continua" at the saved place, the ?debug&skip= doors.
async function bootChecks() {
  const { page, browser, errors, shot } = await playRun('first', { stopStep: 'c1.cottage' });
  const fail = async (why) => { await page.screenshot({ path: `${OUT}/C-FAIL.png` }); await browser.close(); throw new Error(`boot: ${why}\n${errors.join('\n')}`); };
  const before = await page.evaluate(() => ({ ...window.__salem.state.pos, step: window.__salem.state.step }));
  await sleep(600);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.tt-b', { timeout: 15000 });
  const labels = await page.$$eval('.tt-b', (b) => b.map((x) => x.textContent));
  if (labels[0] !== 'Continua' || labels.includes('null')) await fail(`title buttons ${labels}`);
  await page.screenshot({ path: `${OUT}/C-title-continue.png` });
  // study mode, then back to the title
  await (await page.$$('.tt-b'))[2].click();
  await page.waitForSelector('.bk', { timeout: 8000 });
  await sleep(700); await page.screenshot({ path: `${OUT}/C-study.png` });
  if (await page.$('#game canvas')) await fail('the world is running behind study mode');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.tt-b', { timeout: 8000 });
  await (await page.$$('.tt-b'))[0].click(); // Continua
  await page.waitForSelector('#game canvas', { timeout: 15000 });
  await page.waitForSelector('.hud', { timeout: 8000 });
  await sleep(1500);
  const after = await page.evaluate(() => ({ ...window.__salem.state.pos, step: window.__salem.state.step }));
  await page.screenshot({ path: `${OUT}/C-continued.png` });
  if (after.map !== before.map || Math.abs(after.x - before.x) + Math.abs(after.y - before.y) > 2 || after.step !== before.step) await fail(`continue: ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
  // the skip doors
  for (const [key, step] of [['c2', 'c2.ortica'], ['c3', 'c3.trapdoor'], ['trial', 'c3.court']]) {
    await page.goto(`${BASE}?debug&skip=${key}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#game canvas', { timeout: 15000 });
    await sleep(1800);
    const st = await page.evaluate(() => window.__salem.state.step);
    await page.screenshot({ path: `${OUT}/C-skip-${key}.png` });
    if (st !== step) await fail(`skip ${key}: step ${st}`);
    if (/skip=/.test(page.url())) await fail(`skip ${key}: the URL keeps skip=`);
  }
  if (errors.length) await fail('page errors');
  await browser.close();
  console.log('OK: boot checks (study, continue, skips)');
}

const only = opt('--only');
const out = [];
if ((!only && !FROM) || only === 'boot') await bootChecks();
for (const side of ['first', 'last']) if (!only || only === side) out.push(await playRun(side));
console.log(`OK: ${out.length} run(s) reached ending.seen`);
