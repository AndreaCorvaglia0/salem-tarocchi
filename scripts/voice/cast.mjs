// The cast (notes/voci.md): voice id in the ElevenLabs library, and how the character speaks.
export const CAST = {
  ginepra: { id: 'exATa44ZUcsstQSIV2RM', voice: 'Stella', stability: 0.4 }, // a girl who laughs at the wrong moment: quick, bright, all on the surface
  malva: { id: 'QQpLisLueobAksl21CaK', voice: 'Vanna Isaia', stability: 0.5 }, // the midwife: hoarse, short, affection hidden under the grumbling
  ortica: { id: 'oVJbgLwL0s5pk9e2U6QH', voice: 'Manuela', stability: 0.4 }, // the talker: warm, swift, never at the end of a sentence
  edera: { id: 'MLpDWJvrjFIdb63xbJp8', voice: 'Angelina', stability: 0.55 }, // the old queen: slow, gentle, a smile in it
  lettrice: { id: 'BMLpHVZqLTDQfQalqMJJ', voice: 'Morgaine', stability: 0.6, tag: '[calm] ' }, // the Reader: low, near, never in a hurry
  tartufo: { id: 'U3HyiSSJTHRKBbV5IOw1', voice: 'Davide', stability: 0.5 }, // the cat: an ironic gentleman who is doing you a favour
  narra: { id: 'XaXO3jDm0fAd9aCZy5yN', voice: 'Elena V.', stability: 0.6 }, // the storyteller: velvet, neutral, out of the scene
  cinema: { id: 'XaXO3jDm0fAd9aCZy5yN', voice: 'Elena V.', stability: 0.6, tag: '[calm] ' },
};
// Directions, by the beginning of the line (or a piece of it). They are the audio tags of eleven_v4.
export const DIRECT = [
  ['Prendila tu, stavolta', '[softly] '], ['Insieme, sì, mi piace', '[happy] '], ['Quella è una scopa vera', '[excited] '],
  ['Questa è la cosa più bella', '[happy] '], ['Ti sto dietro, ti sto dietro', '[nervous] '], ['Bassa e vicina', '[thoughtful] '],
  ['Aspetta, ma allora Malva vola', '[excited] '], ['Partiamo al tre', '[excited] '], ['E il tuo gatto che arriva', '[excited] '],
  ['E quella grata aperta', '[happy] '], ['E le chiavi calate', '[happy] '], ['E il carceriere', '[mischievously] '], ['E poi gli hai detto', '[excited] '],
  ['E le candele!', '[laughing] '], ["Te l'avevo letto al fuoco", '[excited] '], ['Al fuoco avevi detto', '[softly] '], ['E quella bara', '[happy] '],
  ['Sei venuta a prendermi', '[warmly] '], ['Sei entrata dalla porta grande', '[warmly] '], ['E adesso voliamo pure', '[excited] '], ['Con te non si capisce mai', '[happy] '],
  ["C'è qualcuno che ti aspetta", '[softly] '], ['Ah ah, scusa, rido', '[laughing] '],
  ['Io ti ringrazio. Ecco', '[grumbling] '], ['Io non ringrazio, lo sai', '[grumbling] '], ["E quella capanna, d'inverno", '[softly] '], ['Tre grazie in una sera', '[grumbling] '],
  ['La tua storia la racconto a tutto', '[cheerfully] '], ['La tua storia la racconto lo stesso', '[cheerfully] '], ['E dimmi che continuerai', '[warmly] '],
  ['Ho scritto il tuo nome', '[softly] '], ['Che bella serata', '[dreamily] '], ['Per segnare dove sei', '[softly] '], ['Sei rimasta gentile', '[warmly] '],
  ['Io viaggio in braccio', '[deadpan] '], ['(Si sta così', '[deadpan] '], ['A proposito del pane', '[deadpan] '], ['Io non dico niente', '[softly] '], ['Hai annusato ogni', '[warmly] '], ['Tu sei sempre andata', '[deadpan] '],
  // after the end
  ['Lo sai che non sono finite', '[excited] '], ['Con te non mi tocca fare la coraggiosa', '[warmly] '], ['Con te non si capisce mai se stai', '[mischievously] '], ['Ogni angolo, senti questa', '[mischievously] '],
  ['Lo vedi che in due', '[happy] '], ['In volo, contro di me', '[mischievously] '], ['Hai trovato la tua prima piccola', '[excited] '], ['E hai già un doppione', '[excited] '], ['Ho capito una cosa', '[excited] '],
  ['Guarda chi si rivede', '[grumbling] '], ['Il Giudice in cella', '[softly] '], ['Posso chiederti una cosa di Malva', '[nervous] '],
];
