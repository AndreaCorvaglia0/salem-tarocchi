// «Il mazzo diviso»: the chapters after the ending (notes/mazzo.md). When the Exams began the witches split the deck
// of the small cards in four, one suit each; now it can be whole again, and a card is handed over only with its story.
// Each mission teaches a few cards, for certain: a card she lacks is found on the way, one she has already is taken
// out of her bag. Pure data; what is open and what comes next: src/story/deck.js. Scenes: ./bastoni.js, ./eremita.js.
//
//   { id, suit ('m' = the big cards), with, title, tease (one line: what it is about, no outcome), cards, stops }
//   stops: [{ at, text (the slip, 110 characters at most), why, cast: [{ id, kind, who, at, label, verb? }] }]
//   the scene of stop n is the script `deck.<id>.<n>`, and it ends by setting the flag of the same name.
const F = 'forest.';
const gin = (at) => ({ id: 'ginepra', kind: 'npc', who: 'ginepra', at, label: 'Ginepra' });
const bro = (n, at) => ({ id: `fratello.${n}`, kind: 'npc', who: `fratello${n}`, at, label: ['Il fratello grande', 'Il fratello con la barba', 'Il terzo fratello', 'Il fratello che tace'][n - 1] });

export const START = {
  id: 'start', at: `${F}campfire`,
  text: 'Devo andare al fuoco di Ginepra: è nel bosco, appena passato il cancello, sulla sinistra. Mi aspettano.',
  why: 'La storia di Ginepra è finita bene, ma le maestre hanno ancora una cosa da dirmi. Riguarda le carte piccole.',
  cast: [gin(`${F}campfire`), { id: 'deck.malva', kind: 'npc', who: 'malva', at: `${F}fire_malva`, label: 'Malva' },
    { id: 'deck.ortica', kind: 'npc', who: 'ortica', at: `${F}fire_ortica`, label: 'Ortica' }, { id: 'deck.edera', kind: 'npc', who: 'edera', at: `${F}fire_edera`, label: 'Nonna Edera' }],
};

export const MISSIONS = [
  { id: 'h1', suit: 'm', with: 'ortica', title: 'La lanterna accesa', tease: 'Un vecchio salì nel folto per stare zitto. La sua lanterna brucia ancora.', cards: ['m09'], stops: [
    { at: `${F}ortica_hut`, text: 'Devo passare da Ortica, alla sua capanna nel bosco: sa dove si trova una carta che mi manca.',
      why: 'Ortica dice che nel folto c\'è una carta grande che aspetta da anni.', cast: [{ id: 'ortica', kind: 'npc', who: 'ortica', at: `${F}ortica_hut`, label: 'Ortica' }] },
    { at: `${F}lantern`, text: 'Devo cercare la lanterna accesa nel bosco fitto, in alto a destra. La nebbia si scosta da sola.',
      why: 'Ortica mi ha raccontato del vecchio che salì nel folto con una lanterna, per stare un po\' in silenzio.', cast: [{ id: 'deck.lantern', kind: 'prop', at: `${F}lantern`, label: 'La lanterna', verb: 'Guarda' }] },
  ] },

  { id: 'w1', suit: 'w', with: 'ginepra', title: 'Il ramo che metteva le foglie', tease: 'Le tre storie che la nonna di Ginepra raccontava per farla alzare dal letto.', cards: ['w01', 'w02', 'w03'], stops: [
    { at: `${F}campfire`, text: 'Devo andare da Ginepra, al suo fuoco nel bosco: vuole raccontarmi la prima storia di sua nonna.',
      why: 'I Bastoni toccarono alla nonna di Ginepra. Nelle sue storie c\'è scritto dove li ha nascosti.', cast: [gin(`${F}campfire`)] },
    { at: `${F}stones`, text: 'Devo raggiungere Ginepra al cerchio di sassi, nell\'erba alta a sinistra del suo fuoco.',
      why: 'Una mano uscì da una nuvola e diede a una ragazza un bastone con le foglie. Era il primo fuoco.', cast: [gin(`${F}stones`)] },
    { at: `${F}mill_wall`, text: 'Devo raggiungere Ginepra al muro del mulino, nel bosco a destra, dove saltava da bambina.',
      why: 'La seconda storia parla di un signore in cima a un muro, con il mondo in mano, che non parte mai.', cast: [gin(`${F}mill_wall`)] },
    { at: `${F}boundary_by`, text: 'Devo raggiungere Ginepra alla pietra di confine, nel bosco in basso a destra: di là si vede il mare.',
      why: 'Nella terza storia ci sono delle navi. La nonna la raccontava sempre dallo stesso posto.', cast: [gin(`${F}boundary_by`)] },
  ] },

  { id: 'w2', suit: 'w', with: 'ginepra', title: 'La sedia della nonna', tease: 'Quattro fratelli, un carro e una sedia sola. Ognuno sa dove va messa.', cards: ['w04', 'w05', 'w06'], stops: [
    { at: `${F}campfire`, text: 'Devo andare al fuoco di Ginepra, nel bosco: sono arrivati i suoi quattro fratelli con un carro.',
      why: 'I fratelli di Ginepra hanno portato via dalla cucina la sedia della nonna, prima che finisse nel forno.',
      cast: [gin(`${F}campfire`), bro(1, `${F}fire_malva`), bro(2, `${F}fire_ortica`), bro(3, `${F}fire_edera`), bro(4, `${F}fire_quarto`)] },
    { at: `${F}pond_by`, text: 'Devo raggiungere Ginepra allo stagno, nel bosco in alto: raccogliamo il verde per la ghirlanda.',
      why: 'La sedia della nonna avrà una tettoia tutta sua: quattro pali, uno per fratello.', cast: [gin(`${F}pond_by`)] },
    { at: `${F}campfire`, text: 'Devo portare la ghirlanda al fuoco di Ginepra, dove i suoi fratelli stanno alzando i pali.',
      why: 'I quattro pali sono quasi in piedi, e manca soltanto la ghirlanda.',
      cast: [gin(`${F}campfire`), bro(1, `${F}fire_malva`), bro(2, `${F}fire_ortica`), bro(3, `${F}fire_edera`), bro(4, `${F}fire_quarto`)] },
    { at: 'village.market_by', text: 'Devo accompagnare Ginepra al mercato, a sinistra della piazza: suo fratello vende la legna.',
      why: 'È la prima volta che Ginepra si fa vedere al mercato da quando l\'hanno arrestata.', cast: [gin('village.market_by'), bro(1, 'village.market_cart')] },
  ] },

  { id: 'w3', suit: 'w', with: 'ginepra', title: 'La notte dei pali', tease: 'All\'alba verranno in sei a buttare giù la tettoia. Fino all\'alba, però, c\'è tempo.', cards: ['w07', 'w08', 'w09', 'w10'], stops: [
    { at: `${F}campfire`, text: 'Devo correre al fuoco di Ginepra, nel bosco: qualcuno vuole buttare giù la sua tettoia.',
      why: 'Il conestabile della piazza ha un foglio, e il foglio parla della tettoia di Ginepra.', cast: [gin(`${F}campfire`)] },
    { at: `${F}mill_wall`, text: 'Devo raggiungere Ginepra al mulino, nel bosco a destra: il mugnaio tiene otto piccioni.',
      why: 'In due contro sei siamo poche, e bisogna avvertire tutti prima che faccia giorno.', cast: [gin(`${F}mill_wall`)] },
    { at: `${F}campfire`, text: 'Devo tornare al fuoco di Ginepra, nel bosco, e fare la guardia alla tettoia fino all\'alba.',
      why: 'I piccioni sono partiti. Adesso si può soltanto aspettare, e stare sveglie.', cast: [gin(`${F}campfire`)] },
    { at: `${F}campfire`, text: 'Devo restare con Ginepra sotto la tettoia, al suo fuoco nel bosco: sta facendo giorno.',
      why: 'Ginepra mi ha detto una cosa che a casa non sa nessuno. E dal sentiero si sentono gli stivali.', cast: [gin(`${F}campfire`)] },
  ] },

  { id: 'w4', suit: 'w', with: 'ginepra', title: 'Quelli intorno al fuoco', tease: 'Le ultime quattro non sono cose che succedono: sono persone.', cards: ['w11', 'w12', 'w13', 'w14'], stops: [
    { at: `${F}campfire`, text: 'Devo andare da Ginepra, al suo fuoco nel bosco: mancano soltanto le quattro figure.',
      why: 'La nonna di Ginepra diceva che le figure sono persone, e che prima o poi si incontrano tutte.', cast: [gin(`${F}campfire`)] },
    { at: `${F}den_by`, text: 'Devo raggiungere Ginepra alla tana, nel bosco in alto a sinistra, sopra la capanna di Ortica.',
      why: 'A dodici anni Ginepra entrò nella tana per una scommessa, e quella notte la nonna le mise in mano una carta.', cast: [gin(`${F}den_by`)] },
    { at: `${F}spring_by`, text: 'Devo raggiungere Ginepra alla fonte, nel bosco in alto a destra: è una gara, e lei è già partita.',
      why: 'La seconda figura non sa stare seduta, e Ginepra nemmeno.', cast: [gin(`${F}spring_by`)] },
    { at: `${F}grave_by`, text: 'Devo raggiungere Ginepra al cimitero del bosco, in alto: vuole andare a trovare sua nonna.',
      why: 'La terza figura è una donna seduta al caldo, con un gatto nero ai piedi. Ginepra crede di sapere chi era.', cast: [gin(`${F}grave_by`)] },
    { at: `${F}campfire`, text: 'Devo tornare alla tettoia, al fuoco di Ginepra nel bosco: manca soltanto il Re.',
      why: 'La storia del Re la nonna la lasciava sempre a metà, perché diceva di non averlo ancora incontrato.',
      cast: [gin(`${F}campfire`), { id: 'deck.cop', kind: 'npc', who: 'conestabile', at: `${F}fire_malva`, label: 'Il conestabile' }] },
  ] },
];

// what the slip says when no story brings a new card
export const IDLE = {
  at: 'cottage.table',
  text: 'Posso leggere le carte a chi bussa alla mia capanna, o cercare le carte piccole nell\'erba alta.',
  why: 'I Bastoni hanno di nuovo tutte le loro storie. Le Coppe le racconterà Ortica, appena si ricorda dove le ha messe.',
};
// who keeps the stories of each suit, and where its cards are found meanwhile (the page: ui/minors.js)
export const KEEPERS = {
  w: { who: 'Ginepra', where: 'nel bosco' },
  c: { who: 'Ortica', where: 'lungo il fiume', later: 'Le storie delle Coppe le sa Ortica, e non me le ha ancora raccontate.' },
  s: { who: 'Nonna Edera', where: 'nella parte alta del villaggio', later: 'Le storie delle Spade le sa Nonna Edera, e non me le ha ancora raccontate.' },
  p: { who: 'Malva', where: 'al mercato', later: 'Le storie dei Denari le sa Malva, e non me le ha ancora raccontate.' },
};
