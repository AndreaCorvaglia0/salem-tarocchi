// The moons of 2027, and of the December before it, for the Advent page of 22 December (ui/lune.js draws them).
// Instants in UTC, rounded to the minute, computed with PyEphem 4.2.1 and compared with the published USNO-based
// lists (28 Dec 2026). They start on 1 December 2026 and end in January 2028 so every night of the year lies between two.
// k: n new, q first quarter, p full, u last quarter. Shown in Italian time (Europe/Rome).
const RAW = `u 2026-12-01T06:09 n 2026-12-09T00:52 q 2026-12-17T05:43 p 2026-12-24T01:28 u 2026-12-30T18:59 n 2027-01-07T20:24 q 2027-01-15T20:34 p 2027-01-22T12:17 u 2027-01-29T10:55
n 2027-02-06T15:56 q 2027-02-14T07:58 p 2027-02-20T23:24 u 2027-02-28T05:16 n 2027-03-08T09:29 q 2027-03-15T16:25
p 2027-03-22T10:44 u 2027-03-30T00:54 n 2027-04-06T23:51 q 2027-04-13T22:57 p 2027-04-20T22:27 u 2027-04-28T20:18
n 2027-05-06T10:59 q 2027-05-13T04:44 p 2027-05-20T10:59 u 2027-05-28T13:58 n 2027-06-04T19:40 q 2027-06-11T10:56
p 2027-06-19T00:44 u 2027-06-27T04:54 n 2027-07-04T03:02 q 2027-07-10T18:39 p 2027-07-18T15:45 u 2027-07-26T16:55
n 2027-08-02T10:05 q 2027-08-09T04:54 p 2027-08-17T07:29 u 2027-08-25T02:27 n 2027-08-31T17:41 q 2027-09-07T18:31
p 2027-09-15T23:03 u 2027-09-23T10:20 n 2027-09-30T02:36 q 2027-10-07T11:47 p 2027-10-15T13:47 u 2027-10-22T17:29
n 2027-10-29T13:36 q 2027-11-06T08:00 p 2027-11-14T03:26 u 2027-11-21T00:48 n 2027-11-28T03:24 q 2027-12-06T05:22
p 2027-12-13T16:09 u 2027-12-20T09:11 n 2027-12-27T20:12 q 2028-01-05T01:40`;

const ROME = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const local = (t) => {
  const o = Object.fromEntries(ROME.formatToParts(t).map((x) => [x.type, x.value]));
  return { y: +o.year, m: +o.month, d: +o.day, wd: o.weekday, at: `${o.hour}:${o.minute}` };
};

export const LUNE_YEAR = 2027;
export const PHASES = RAW.trim().split(/\s+/).reduce((a, x, i, all) => {
  if (i % 2) { const t = Date.parse(`${x}:00Z`); a.push({ k: all[i - 1], t, ...local(t) }); }
  return a;
}, []);
// a month is a number: 0 the December of the wish (2026), 1 to 12 the months of 2027
export const daysIn = (m) => new Date(Date.UTC(LUNE_YEAR, m, 0)).getUTCDate();
// the new and full moons of a month, in order, by the Italian date
export const moonsOf = (m) => PHASES.filter((p) => (p.y - LUNE_YEAR) * 12 + p.m === m && (p.k === 'n' || p.k === 'p'));

// how far the moon has gone on its round on the evening of a day: 0 new, 90 first quarter, 180 full, 270 last quarter
const ANGLE = { n: 0, q: 90, p: 180, u: 270 };
export function angleOf(m, d) {
  const t = Date.UTC(LUNE_YEAR, m - 1, d, 20);
  const i = PHASES.findIndex((p) => p.t > t), a = PHASES[i - 1], b = PHASES[i];
  return (ANGLE[a.k] + (90 * (t - a.t)) / (b.t - a.t)) % 360;
}

const f = (n) => n.toFixed(1);
// the lit part of a moon of radius r at (x, y): half a disc on the lit side (right while it grows), closed by the
// half ellipse of the shadow's edge
export function litPath(x, y, r, angle) {
  const grows = angle <= 180, a = grows ? angle : 360 - angle, rx = Math.abs(r * Math.cos((a * Math.PI) / 180));
  const out = grows ? 1 : 0, back = (a < 90) === grows ? 0 : 1;
  return `M${f(x)} ${f(y - r)}A${r} ${r} 0 0 ${out} ${f(x)} ${f(y + r)}A${rx.toFixed(2)} ${r} 0 0 ${back} ${f(x)} ${f(y - r)}Z`;
}

// 1 Monday ... 7 Sunday
export const firstWeekday = (m) => new Date(Date.UTC(LUNE_YEAR, m - 1, 1)).getUTCDay() || 7;

// Carola turns thirty (29 August 1997: data/tema.js)
export const BIRTHDAY = { m: 8, d: 29 };

// p: one true thing about the month's moons, the shortest way it can be said. The names of the full moons are the
// North American ones, the same as the Luna Fredda of the notes. MESI[m]: the first is December 2026.
export const MESI = [
  { name: 'Dicembre 2026', p: "La prossima luna nuova è il 7 gennaio." },
  { name: 'Gennaio', p: "Il 22 è la Luna del Lupo, la luna piena più grande dell'anno." },
  { name: 'Febbraio', p: "Il 6 è il capodanno cinese, che cade sempre con la luna nuova. Comincia l'anno della Capra." },
  { name: 'Marzo', p: "Pasqua è il 28: cade sempre la domenica dopo la prima luna piena di primavera." },
  { name: 'Aprile', p: "Il 21 è la Luna Rosa. Prende il nome da un fiore di prato, ma resta del solito colore." },
  { name: 'Maggio', p: "Il 20 è una luna blu: questa primavera le lune piene sono quattro invece di tre." },
  { name: 'Giugno', p: "Il 19 è la Luna delle Fragole. Resta bassa sull'orizzonte tutta la notte, più che negli altri mesi." },
  { name: 'Luglio', p: "Il 18 è la Luna del Cervo, la più piccola dell'anno. A gennaio era la più grande." },
  { name: 'Agosto', p: "Il 2 c'è un'eclissi di sole: servono gli occhialini. Il 29 compi trent'anni, con quasi la stessa luna di quando sei nata." },
  { name: 'Settembre', p: "Il 16 è la Luna del Raccolto. Sorge presto per più sere, e faceva luce a chi era ancora nei campi." },
  { name: 'Ottobre', p: "Il 15 è la Luna del Cacciatore. Ad Halloween c'è una falce sottile, che tramonta poco dopo il sole." },
  { name: 'Novembre', p: "La luna nuova è il 28, prima domenica d'Avvento." },
  { name: 'Dicembre', p: "Il 13, giorno di Santa Lucia, torna la Luna Fredda, quella della vigilia del 2026." },
];
