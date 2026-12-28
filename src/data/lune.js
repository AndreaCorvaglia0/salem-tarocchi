// The moons of 2027, for the Advent page of 22 December (ui/lune.js draws them).
// Instants in UTC, rounded to the minute, computed with PyEphem 4.2.1 and compared with the published USNO-based
// lists (28 Dec 2026). They start in December 2026 and end in January 2028 so every night of the year lies between two.
// k: n new, q first quarter, p full, u last quarter. Shown in Italian time (Europe/Rome).
const RAW = `u 2026-12-30T18:59 n 2027-01-07T20:24 q 2027-01-15T20:34 p 2027-01-22T12:17 u 2027-01-29T10:55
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
export const daysIn = (m) => new Date(Date.UTC(LUNE_YEAR, m, 0)).getUTCDate();
// the new and full moons of a month (1-12), in order, by the Italian date
export const moonsOf = (m) => PHASES.filter((p) => p.y === LUNE_YEAR && p.m === m && (p.k === 'n' || p.k === 'p'));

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

// full: the name of the full moon (the North American almanacs, the same as the Luna Fredda of the notes);
// p: one true thing about that month's moons, and what it is to her.
export const MESI = [
  { name: 'Gennaio', full: 'Luna del Lupo',
    p: "La piena del 22 è la più grande dell'anno, perché è quella che passa più vicina alla Terra. La nuova del 7 è la prima dopo quella in cui hai dipinto l'occhio al Daruma." },
  { name: 'Febbraio', full: 'Luna della Neve',
    p: "Il capodanno cinese cade sempre con una luna nuova, e nel 2027 è quella del 6: comincia l'anno della Capra. La piena arriva poco dopo mezzanotte, quindi la sera per guardarla è sabato 20." },
  { name: 'Marzo', full: 'Luna del Verme',
    p: "La Pasqua la decide la luna: è la domenica dopo la prima piena di primavera. La piena è questa del 22, e infatti Pasqua è il 28. Il verme del nome è il lombrico, che torna quando la terra si scalda." },
  { name: 'Aprile', full: 'Luna Rosa',
    p: "Non è rosa: prende il nome dal phlox, un fiore selvatico che in America copre i prati proprio in questi giorni. È piena poco dopo mezzanotte, quindi va guardata la sera di martedì 20." },
  { name: 'Maggio', full: 'Luna dei Fiori',
    p: "È anche una luna blu. Una stagione di solito ha tre lune piene, ma questa primavera ne ha quattro, e gli almanacchi chiamano blu la terza. Capita ogni due o tre anni, e il colore non cambia." },
  { name: 'Giugno', full: 'Luna delle Fragole',
    p: "È la piena più bassa dell'anno: resta vicina all'orizzonte tutta la notte, e da lì sembra più grande e più calda. Due giorni dopo arriva il solstizio d'estate, l'altro capo della notte delle sette candele." },
  { name: 'Luglio', full: 'Luna del Cervo',
    p: "In luglio ai cervi ricrescono le corna, e il nome viene da lì. È la piena più lontana dalla Terra, quindi la più piccola del 2027: l'opposto di quella di gennaio." },
  { name: 'Agosto', full: 'Luna dello Storione',
    p: "Le lune nuove sono due. Quella del 2 passa davanti al Sole: a Milano, poco dopo le 11, ne coprirà più di metà (si guarda solo con gli occhialini da eclissi). Il 29 compi trent'anni sotto una falce che cala, a due giorni dalla luna nuova. Quando sei nata ne mancavano tre." },
  { name: 'Settembre', full: 'Luna del Raccolto',
    p: "Si chiama così la piena più vicina all'equinozio d'autunno: per qualche sera di fila sorge poco dopo il tramonto, e nei campi si lavorava alla sua luce. Va guardata la sera di mercoledì 15." },
  { name: 'Ottobre', full: 'Luna del Cacciatore',
    p: "La sera di Halloween la luna ha due giorni. È una falce sottilissima che tramonta poco dopo il Sole, e poi resta una notte tutta buia, come si deve." },
  { name: 'Novembre', full: 'Luna del Castoro',
    p: "È piena nella notte tra sabato 13 e domenica 14. La nuova cade il 28, che è la prima domenica d'Avvento: l'attesa del Natale comincia con il cielo buio, come il tuo desiderio." },
  { name: 'Dicembre', full: 'Luna Fredda',
    p: "La piena cade il 13, a Santa Lucia: la festa delle candele avrà anche la luna. La nuova del 27 è la tredicesima dell'anno, perché nel 2027 ci stanno dodici lune piene e tredici nuove." },
];
