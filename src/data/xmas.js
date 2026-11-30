// Christmas lines (notes/natale.md, B): said only from 1 December to 6 January (core/xmas.js), at most one
// per person per day, in turn (glue/xmas.js, rules in glue/xmas.rules.js). Salem is Puritan and keeps no
// Christmas: the witches keep the solstice, the longest night, a candle in the window, green branches.
// Never in a story scene: only in free talks and in passing.
//
// One entry per person:
//   say     who speaks in a free talk (story `say`); absent: this person never speaks in a talk
//   talk    the CAST `who` values whose free talks may open with the line (glue/bonds.rules.js movesStory: no scenes)
//   pass    { at: [anchors], r, intro, when }: when she walks within r tiles of one of the anchors, the line
//           comes as a passing remark (a toast «intro «line»»), if `when` holds (cond.js: she knows who it is)
//   cat     true: Tartufo, a passing thought (in parentheses, only she hears him) when she has him
//   lines   [{ t, when?, before? }]  the words; `when` (cond.js) for what she must already know; `before: 21`
//           only up to that day of December (a line that waits for the solstice is wrong after it)
const OPENING = ['p.session', 'p.road', 'c1.malva', 'c1.read', 'c1.shop', 'c1.back', 'c1.deliver', 'c1.cottage', 'c1.grimoire'];
const AFTER_OPENING = [{ chapterMin: 1 }, { not: { stepIn: OPENING } }];

export const XMAS = {
  malva: {
    say: 'malva', talk: ['malva'],
    pass: { at: ['village.malva_door', 'village.garden'], r: 3, intro: 'Malva socchiude la finestra mentre passi:', when: AFTER_OPENING },
    lines: [
      { t: 'Stanotte metto una candela alla finestra, e tu non chiedermi per chi. Se il pastore domanda, dico che è per le partorienti che bussano al buio, ed è vero anche quello.' },
      { t: 'Al villaggio il venticinque si lavora come un martedì qualunque, perché il pastore dice che far festa è roba da papisti. Io quel giorno faccio nascere chi deve nascere, e la sera mi taglio una fetta di dolce: a contarmi le briciole non è mai venuto nessuno.' },
      { before: 21, t: 'Manca poco alla notte più lunga dell\'anno. Da lì in poi la luce torna un poco alla volta, come un bambino che se la prende comoda a nascere, e intanto l\'unica cosa da fare è tenere acceso il fuoco.' },
      { t: 'Se trovi un ramo di pino appeso alla tua porta, lascialo dov\'è e non metterti a ringraziare nessuno. Il verde d\'inverno tiene lontano il freddo cattivo, e a chi passa basta pensare che sei una che tiene in ordine.' },
      { when: { power: 'cat' }, t: 'Mia madre, la sera del solstizio, lasciava una mela sul davanzale per chi passava al buio. Io la lascio ancora, e la mattina la mela non c\'è più: sarà il vento, oppure quel tuo gatto, che di mele non mangia ma di dispetti sì.' },
    ],
  },
  ortica: {
    say: 'ortica', talk: ['ortica'],
    pass: { at: ['forest.ortica_hut'], r: 3, intro: 'Ortica, dalla soglia della capanna:', when: [{ chapterMin: 2 }, { not: { step: 'c2.ortica' } }] },
    lines: [
      { t: 'Il merlo dice che giù al villaggio hanno staccato un ramo d\'agrifoglio dalla porta di una casa, perché sembrava una festa, e a Salem le feste sembrano peccati. Io alla mia ne ho appesi tre, anzi quattro, uno è caduto, e qui nel bosco non viene nessuno a contarli.' },
      { t: 'Per il solstizio io faccio la veglia: si resta svegli tutta la notte più lunga e si parla finché torna il sole, e parlare, lo sai, mi riesce bene. L\'anno scorso a mezzanotte dormivano già tutti, merlo compreso, e ho finito di raccontare le mie storie al fuoco.' },
      { t: 'Lo sai perché d\'inverno si porta in casa il verde? Mia nonna diceva che serve a ricordare alla terra com\'era fatta, perché a forza di neve se lo scorda. Mia nonna diceva un sacco di cose, adesso che ci penso, ma questa era giusta.' },
      { t: 'Il pastore ha detto dal pulpito che chi festeggia il venticinque fa il gioco del diavolo. Me l\'ha riferito il mugnaio, che era in chiesa a dormire, quindi della seconda metà della predica non so niente.' },
      { t: 'La notte del solstizio brucio un ceppo grosso, di quelli che durano fino all\'alba, e con la cenere ci concimo l\'orto, che a primavera mi ringrazia. Anzi, non ringrazia, cresce, che per un orto è lo stesso.' },
    ],
  },
  edera: {
    say: 'edera', talk: ['edera'],
    pass: { at: ['depths.edera_nook'], r: 3, intro: 'Nonna Edera, dal fondo della nicchia:', when: [{ chapterMin: 3 }, { not: { step: 'c3.edera' } }] },
    lines: [
      { before: 21, t: 'Quaggiù non si vede se fuori nevica, cara, ma io lo sento dalle ginocchia. Di sopra dev\'essere quasi la notte più lunga, e da ragazza la passavo sveglia con una candela e il mazzo, girando una carta ogni ora finché non tornava la luce.' },
      { t: 'Una volta, per il solstizio, la carta che girai a mezzanotte fu il Sole, e lì per lì mi sembrò uno scherzo. Invece aveva ragione lei, perché da quella notte la luce torna, poco per volta. Chi fosse con me non lo ricordo più, ma la carta sì, come sempre.' },
      { t: 'Mi dicono che il pastore quest\'anno ha vietato perfino i rami verdi alle porte. Li vietavano anche quando ero ragazza io, cara, e noi li portavamo lo stesso, nascosti sotto lo scialle.' },
      { t: 'Hai visto i miei occhiali, cara? Volevo leggerti una pagina sul solstizio, ma senza occhiali i libri sono tutti uguali. Pazienza, lo dico a memoria: è la notte in cui il sole si ferma a pensarci, e poi decide di tornare.' },
      { when: { flag: 'edera.rosalba' }, t: 'In fondo alla galleria ho messo una candela per chi scende a trovarmi nella notte più lunga. Di solito viene Rosalba, mi pare, oppure eri tu: comunque sia, è accesa anche per te.' },
    ],
  },
  ginepra: {
    say: 'ginepra', talk: ['ginepra'],
    lines: [
      { t: 'Lo sai che mi hanno dato il nome di una pianta che resta verde anche sotto la neve? Mia nonna diceva che è per questo che non sto mai ferma, ah ah. Cioè, lei diceva che ero una peste, ma il senso era quello.' },
      { t: 'Per il solstizio ho una regola: chi vede per prima la prima stella vince, e chi perde porta la legna. L\'ho inventata adesso, ma vale lo stesso, e stasera comincio a guardare in su da subito.' },
      { t: 'Al villaggio il venticinque è un giorno come gli altri, e guai a chi fa festa: dicono che una volta hanno multato uno perché aveva cotto un dolce. Io quel giorno mi metto i guanti blu della domenica, che non è festa, è freddo, e su questo nessuno può dire niente.' },
      { t: 'Ortica mi ha messa a intrecciare rami di pino per la sua porta, e mi sono punta tutte le dita. Lei dice che il verde in casa tiene lontane le disgrazie, ma per adesso le disgrazie ce le ho io, sulle dita, ah ah.' },
      { before: 21, t: 'La notte più lunga voglio passarla qui al fuoco, e voglio che resti sveglia anche tu, perché da sola mi viene paura e mi metto a ridere. Cioè, rido lo stesso, ma in compagnia si nota meno.' },
    ],
  },
  tartufo: {
    cat: true,
    lines: [
      { t: '(Gli umani mettono una candela alla finestra per la notte più lunga. Io ho due occhi che fanno luce da soli, e per questo servizio nessuno mi ha mai ringraziato.)' },
      { t: '(La neve mi entra tra le dita delle zampe e poi si scioglie, e io cammino come uno che ha pestato qualcosa di offensivo. Andiamo dove c\'è un camino, se per te è lo stesso.)' },
      { t: '(Se stanotte lasci qualcosa sul davanzale per gli spiriti dell\'inverno, sappi che lo spirito dell\'inverno di questa capanna sono io, e che preferisco il pesce.)' },
      { when: { chapterMin: 2 }, t: '(Il becchino ha appeso un ramo verde al cancello del cimitero, e quando passo io lo tocca per scaramanzia. Non so se il verde serva contro i gatti, ma vedo che lui ci spera.)' },
    ],
  },
  bottegaio: {
    say: 'bottegaio', talk: ['bottegaio'],
    pass: { at: ['village.shop_door'], r: 2, intro: 'Il bottegaio, dalla porta nera:', when: AFTER_OPENING },
    lines: [
      { t: 'Ha visto il ramo di pino sopra la mia porta? Se lo chiede il conestabile, è lì per le tarme. Se lo chiede una strega, le dico che lo vendo anche a mazzetti, e che non faccio credito nemmeno sotto le feste.' },
      { t: 'Il venticinque io tengo aperto come tutti i giorni, perché il pastore non vuole feste e io non voglio perdere clienti. Le candele, però, quel giorno costano un poco di più: chissà come mai, quella sera ne vogliono tutti.' },
      { t: 'Questo incenso viene da lontano, da paesi dove il Natale lo festeggiano con le campane e nessuno ti multa. Ci tengo a dirle che dentro non c\'è segatura, o almeno non nel suo.' },
    ],
  },
  mugnaio: {
    pass: { at: ['forest.mill'], r: 3, intro: 'Il mugnaio, dalla porta del mulino:', when: [{ chapterMin: 2 }, { not: { stepIn: ['c2.ortica', 'c2.mill'] } }] },
    lines: [
      { t: 'Il pastore dice che il venticinque è un giorno come gli altri, quindi io macino come gli altri giorni, e la ruota gira come gli altri giorni: al contrario.' },
      { t: 'Mia moglie ha fatto un pane dolce con l\'uvetta, e se qualcuno chiede è pane e basta. Io l\'ho assaggiato per controllare, e posso giurare in chiesa che non era una festa: era buonissimo, che è un\'altra cosa.' },
      { t: 'Con questo gelo le ginocchia mi scricchiolano più della ruota. Ortica per il solstizio mi ha promesso l\'unguento doppio e una storia raccontata fino in fondo, finalmente, ma sulla storia non ci conto.' },
    ],
  },
  becchino: {
    pass: { at: ['forest.graveyard'], r: 3, intro: 'Il becchino, appoggiato alla vanga:', when: { chapterMin: 2 } },
    lines: [
      { t: 'D\'inverno la terra è dura come il ferro, e chi muore a dicembre mi fa sudare in pieno gelo. Per fortuna i miei clienti non hanno fretta, e il disgelo lo aspettano senza lamentarsi.' },
      { t: 'Nella notte più lunga qui viene sempre qualcuno a mettere un lume sulle tombe. Io non chiedo chi sia, e loro non chiedono a me perché sono sveglio, che tra gente che gira di notte ci si capisce.' },
      { when: { power: 'cat' }, t: 'Quel gatto nero è tuo? Tienilo lontano dal ramo verde che ho appeso al cancello, perché il verde d\'inverno porta bene, e non vorrei che me lo guastasse lui.' },
    ],
  },
  // passers-by in the village: each one is somebody else, so each has its own line a day
  'passante.secchio': {
    pass: { at: ['village.well'], r: 3, intro: 'Una donna con un secchio, passandoti accanto, a mezza voce:', when: AFTER_OPENING },
    lines: [
      { t: 'Stanotte a una finestra della parte bassa c\'era una candela accesa fino all\'alba. Mio marito dice di non guardare certe cose, ma io ho guardato, ed era bella.' },
      { t: 'Il giorno di Natale, qui, si fa il bucato come ogni altro giorno. Mia madre, in Inghilterra, quel giorno non toccava acqua fredda nemmeno per lavarsi le mani.' },
    ],
  },
  'passante.pala': {
    pass: { at: ['village.square'], r: 3, intro: 'Un uomo che spala la neve in piazza, senza alzare la testa:', when: AFTER_OPENING },
    lines: [
      { t: 'Da ragazzo, a casa mia, per Natale c\'era il pudding con la prugna. Qui non si può, e io l\'ho detto a voce bassa, quindi tu non hai sentito niente.' },
      { t: 'Il pastore dice che la neve è uguale tutti i giorni, e che non c\'è un giorno più santo degli altri. Sarà, ma a spalarla, certi giorni, pesa di più.' },
    ],
  },
  'passante.bambino': {
    pass: { at: ['village.market', 'village.stall'], r: 3, intro: 'Un ragazzino infagottato ti si ferma davanti un momento:', when: AFTER_OPENING },
    lines: [
      { t: 'Lo sai che in certi paesi la gente si fa i regali e canta per strada? Me l\'ha detto un marinaio, e mio padre dice che è un marinaio bugiardo.' },
      { t: 'Ho visto un ramo verde sopra la porta della bottega, e mia madre mi ha tirato via per la manica. Secondo me era solo un ramo, ma lei camminava svelta lo stesso.' },
    ],
  },
};
