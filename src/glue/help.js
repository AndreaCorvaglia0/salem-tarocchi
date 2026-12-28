// Tartufo's help when she does not know how to go on (rules and words: src/story/stuck.js; notes/aiuto.md).
//   help.open   the conversation: what is happening, what to do, "show me the way", the big help (three a game)
//   help.lead   the trail stays on and Tartufo walks ahead, across maps, until something changes
//   help.jolly  the big help: brings the missing card(s), gives the missing level, or takes her to the place
// Ways in: the button that shows for some seconds after a tap on Tartufo (ui/helpchip.js), the link on the
// "Io" page of the grimoire, and his own offer after ten minutes without a step forward.
// Also here: "dove eravamo", two lines when she comes back to the game after some hours.
import { on } from '../core/bus.js';
import { call, has, provide, wrap } from '../core/services.js';
import { state, save } from '../core/state.js';
import { addXp, hintOnce } from '../core/progress.js';
import { blocked } from '../core/dom.js';
import { diagnose, helpScript, jollyFor, jollyLeft, shouldOffer, recap } from '../story/stuck.js';
import { nextStep } from '../ui/logic.js';
import { trackedExtra, track } from '../core/extras.js';
import { showHelpChip } from '../ui/helpchip.js';

const mem = () => { const w = state.world; return w.help && typeof w.help === 'object' ? w.help : (w.help = { used: 0, offered: {} }); };
const toast = (t, o) => { if (has('hud.toast')) call('hud.toast', t, o); };
const busy = async () => blocked() || (has('story.busy') && !!(await call('story.busy')));
const cat = () => !!state.powers.cat;
const inStory = () => state.started && state.chapter >= 1 && state.chapter <= 3;

provide('help.open', async () => {
  if (await busy()) return false;
  const nodes = helpScript(state, diagnose(state), { cat: cat() });
  if (!nodes) return false;
  await call('story.run', nodes);
  return true;
});

provide('help.lead', async () => {
  if (trackedExtra()) track(null); // the way he shows is the story's, not the extra mission's
  await call('guide.lead', true);
});

provide('help.jolly', async () => {
  const d = diagnose(state), j = jollyFor(d);
  if (!j || (!d.free && jollyLeft(state) <= 0)) return false;
  if (!d.free) { mem().used = (Number(mem().used) || 0) + 1; save(); }
  if (j.kind === 'card') for (const id of j.ids) await call('card.found', id);
  else if (j.kind === 'rank') addXp(j.xp, 'tartufo');
  else await call('world.travel', j.at);
  return true;
});

// after a tap on him (glue/bonds.js: the treat or the pat come first), the button shows for a few seconds
on('tartufo:tap', async () => { if (cat() && inStory() && !(await busy())) showHelpChip({ onTap: () => call('help.open') }); });

// ---- he offers by himself
let idle = 0, tick = Date.now();
for (const e of ['step', 'chapter', 'card:found', 'level:up']) on(e, () => { idle = 0; });
setInterval(async () => {
  const t = Date.now(), dt = Math.min(6000, t - tick); tick = t;
  if (globalThis.document?.hidden || !inStory() || (await busy())) return;
  idle += dt;
  if (!shouldOffer({ s: state, idle })) return;
  const m = mem(); (m.offered || (m.offered = {}))[state.step] = true; save(); idle = 0;
  toast('(Giri in tondo da un pezzo. Non lo dico per criticare, ma se vuoi una mano, o una zampa, chiedi.)', { ms: 7000 });
  showHelpChip({ ms: 14000, onTap: () => call('help.open') });
}, 5000);

// ---- where were we
const stamp = () => { if (state.started) { mem().last = Date.now(); save(); } };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) stamp(); });
wrap('hud.mount', async (prev) => {
  const r = await prev?.();
  const back = inStory() ? recap(state, nextStep()) : null;
  stamp();
  setTimeout(async () => {
    if (await busy()) return;
    if (back) toast(back.why, { small: back.text, ms: 11000 });
    if (inStory() && cat()) setTimeout(() => hintOnce('help'), back ? 11500 : 4000);
  }, 1600);
  return r;
});
