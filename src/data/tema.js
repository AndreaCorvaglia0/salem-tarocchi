// Her natal chart, for the Advent page of 12 December (ui/tema.js draws it).
// Milano (45.464 N, 9.19 E), 29 August 1997, 16:30 local time (14:30 UTC), as Andrea gave it.
// Longitudes: tropical, geocentric, apparent, equinox of date (PyEphem 4.2.1), checked against the 00:00 GMT
// table of signsbystars.com for 29 August 1997 interpolated to 14:30 UTC (all seven within 0.05 degrees).
// The Ascendant is the ecliptic point rising in the east, found twice (the closed formula and a walk along the
// ecliptic): 268.5, the last degrees of Sagittarius. It enters Capricorn at 16:37 local time, so a birth a few
// minutes later would change it: change ASC below if a more precise time turns up.
// Each planet and each sign carries its Major Arcanum in the Golden Dawn order (the same as cards.base.js).

export const WHEN = 'Milano, 29 agosto 1997, ore 16:30';

export const ASC = 268.5;

export const SIGNS = [
  { id: 'ariete', of: "dell'Ariete", name: 'Ariete', g: '♈', card: 'm04' },
  { id: 'toro', of: "del Toro", name: 'Toro', g: '♉', card: 'm05' },
  { id: 'gemelli', of: "dei Gemelli", name: 'Gemelli', g: '♊', card: 'm06' },
  { id: 'cancro', of: "del Cancro", name: 'Cancro', g: '♋', card: 'm07' },
  { id: 'leone', of: "del Leone", name: 'Leone', g: '♌', card: 'm08' },
  { id: 'vergine', of: "della Vergine", name: 'Vergine', g: '♍', card: 'm09' },
  { id: 'bilancia', of: "della Bilancia", name: 'Bilancia', g: '♎', card: 'm11' },
  { id: 'scorpione', of: "dello Scorpione", name: 'Scorpione', g: '♏', card: 'm13' },
  { id: 'sagittario', of: "del Sagittario", name: 'Sagittario', g: '♐', card: 'm14' },
  { id: 'capricorno', of: "del Capricorno", name: 'Capricorno', g: '♑', card: 'm15' },
  { id: 'acquario', of: "dell'Acquario", name: 'Acquario', g: '♒', card: 'm17' },
  { id: 'pesci', of: "dei Pesci", name: 'Pesci', g: '♓', card: 'm18' },
];
export const signOf = (lon) => SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)];

// home: the planet stands in a sign it rules (traditional rulerships): its sector turns gold when she taps it.
// of: the name after «carta …», under each card
export const PLANETS = [
  { id: 'sole', of: 'del Sole', name: 'Il Sole', g: '☉', lon: 156.3, card: 'm19',
    p: "Il Sole è quello che sei quando nessuno ti chiede di essere altro. In Vergine guarda le cose da vicino, mette ordine e si fida di quello che ha verificato con le sue mani. La carta del segno è l'Eremita, che cammina con la lanterna e illumina un passo alla volta." },
  { id: 'luna', of: 'della Luna', name: 'La Luna', g: '☽', lon: 119.1, card: 'm02', home: true,
    p: "La Luna dice di cosa hai bisogno per stare bene. Il Cancro è il suo segno, e lì chiede una casa vera, poche persone vicine e il tempo di sentire le cose prima di dirle. Quel pomeriggio in cielo era una falce sottile: mancavano tre giorni alla luna nuova." },
  { id: 'mercurio', of: 'di Mercurio', name: 'Mercurio', g: '☿', lon: 160.0, card: 'm01', home: true, retro: true,
    p: "Mercurio è il modo in cui pensi e parli. La Vergine è una delle sue due case, e lì lavora con precisione: vede il dettaglio fuori posto e cerca la parola esatta. Quel giorno era retrogrado, sembrava camminare all'indietro, e si dice che renda il pensiero più lento e più fondo." },
  { id: 'venere', of: 'di Venere', name: 'Venere', g: '♀', lon: 194.2, card: 'm03', home: true,
    p: "Venere è quello che ami e il modo in cui lo ami. La Bilancia è casa sua: cerca la bellezza nelle cose fatte con cura e l'equilibrio tra due persone, dove ognuno dà quanto riceve." },
  { id: 'marte', of: 'di Marte', name: 'Marte', g: '♂', lon: 219.6, card: 'm16', home: true,
    p: "Marte è la forza con cui vai a prenderti le cose. Nella tradizione antica lo Scorpione è la sua casa, e lì agisce in silenzio e va fino in fondo. Le sue due carte spaventano chi non le conosce, eppure parlano entrambe di qualcosa che cade per lasciare posto." },
  { id: 'giove', of: 'di Giove', name: 'Giove', g: '♃', lon: 314.5, card: 'm10',
    p: "Giove è il punto in cui la fortuna trova la strada più facile. In Acquario passa per gli amici, per le idee strane e per le persone fuori dal coro. Le sue carte sono la Ruota, la sorte che gira, e la Stella, la speranza che resta accesa nel frattempo." },
  { id: 'saturno', of: 'di Saturno', name: 'Saturno', g: '♄', lon: 19.7, card: 'm21',
    p: "Saturno è il maestro severo: indica dove le cose costano fatica e dove poi restano. In Ariete insegna la pazienza a chi vorrebbe partire subito. La sua carta è il Mondo, l'ultima degli Arcani Maggiori, perché Saturno chiede tempo ma porta a termine." },
];

// She knows her Ascendant is Sagittarius (Andrea, 12 Dec 2026): the Capricorn is only a curiosity, one tap away.
export const ASC_TEXT = "L'Ascendente è il segno che sorgeva a est, sul bordo sinistro della ruota, nel minuto in cui sei nata, e racconta come ti vede chi ti incontra la prima volta. Il Sagittario arriva con curiosità e con la voglia di capire il senso delle cose. Quel pomeriggio era agli ultimi gradi.";
export const ASC_LATER = 270.1; // 16:37
export const ASC_LATER_ASK = 'E se fossi nata sette minuti dopo?';
export const ASC_LATER_TEXT = "Alle 16:37 sarebbe sorto il Capricorno, e saresti arrivata più cauta e più seria, con la carta del Diavolo, che parla dei legami che teniamo anche quando ci stringono. Sono bastati sette minuti di anticipo per fare di te una Sagittario.";
export const ASC_BACK = 'Torna alle 16:30';
