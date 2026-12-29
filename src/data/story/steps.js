// The main path, in order: one clear next thing at a time (grimoire "Io" page and HUD line).
// `text` is a complete first-person sentence that says plainly what to do and where; `at` the anchor
// the map circles and the guide leads to. Each step is set by a script with { do: 'step' }.
// `why`: where the story stands, one or two sentences in her words (only what she knows at that point): it
// is read when she comes back to the game, on the "Io" page and when she asks Tartufo (src/story/stuck.js).
// `lit`: the trail of lights is on without asking (glue/hints.rules.js).
// `gate`: for a step with a gate, "before what" she needs the cards or the level.
// `need`: the Majors (Il Matto included) the gate of that step asks for; `rank`: the level it asks for
// (4 Fattucchiera, 7 Strega). c3.jail and c3.court are the two faces of fork 3: a run sees only one.

export const STEPS = [
  // prologue
  { id: 'p.session', chapter: 0, text: 'Devo sedermi al tavolo della Lettrice, davanti alla candela.', at: null },
  { id: 'p.road', chapter: 0, text: 'Devo raccogliere quella cosa che brilla nella neve, qui davanti sulla strada.', at: 'village.road_card' },
  // chapter 1, the village: the guided opening (talk, draw, read, the shop, the map, the grimoire)
  { id: 'c1.malva', chapter: 1, text: 'Devo bussare alla porta con la finestra accesa, poco più avanti sulla strada.', at: 'village.malva_door' },
  { id: 'c1.read', chapter: 1, text: 'Devo sedermi al tavolo di Malva, quello con la tovaglia rossa, e leggerle una carta.', at: 'malva.table' },
  { id: 'c1.shop', chapter: 1, text: 'Devo andare alla bottega con la porta nera, in fondo alla strada, e comprare l\'incenso.', at: 'shop.counter' },
  { id: 'c1.back', chapter: 1, text: 'Devo tornare da Malva, a casa sua, e farle vedere l\'incenso.', at: 'malva.hearth' },
  { id: 'c1.deliver', chapter: 1, text: 'Devo portare il fagotto alla lavandaia, davanti alla casa delle riunioni, nella parte alta del paese.', at: 'village.meeting_door' },
  { id: 'c1.cottage', chapter: 1, text: 'Devo salire fino alla mia capanna, al limite del bosco, poco oltre la casa delle riunioni.', at: 'village.cottage_door' },
  { id: 'c1.grimoire', chapter: 1, text: 'Devo sedermi al tavolo della capanna e aprire il mio grimorio.', at: 'cottage.table' },
  { id: 'c1.client', chapter: 1, text: 'Hanno bussato alla porta: devo tornare al tavolo e leggere una carta a chi è entrato.', at: 'cottage.table' },
  // chapter 1, from here she is freer
  { id: 'c1.cart', chapter: 1, text: 'Devo andare a vedere cosa luccica sotto il carretto del fieno, giù al mercato.', at: 'village.cart' },
  { id: 'c1.explore', chapter: 1, text: 'Devo attraversare la piazza per raggiungere Ginepra nel vicolo di sotto.', at: 'village.square' },
  { id: 'c1.venus', chapter: 1, text: 'Devo raggiungere Ginepra al davanzale nel vicolo, poco sotto la piazza.', at: 'village.venusglass' },
  { id: 'c1.square', chapter: 1, text: 'Devo tornare in piazza all\'imbrunire: c\'è gente, e qualcuno grida.', at: 'village.square' },
  { id: 'c1.gate', chapter: 1, text: 'Devo raggiungere Malva al cancello del bosco, in cima al villaggio.', at: 'village.forest_gate', need: 6, rank: 4,
    gate: 'prima che Malva mi apra il cancello del bosco',
    why: 'Malva vuole mandarmi nel bosco da Ortica, ma prima devo finire di cercare le carte del villaggio.' },
  // chapter 2, the forest
  { id: 'c2.ortica', chapter: 2, text: 'Devo seguire il sentiero del bosco fino alla capanna di Ortica.', at: 'forest.ortica_hut',
    why: 'Malva mi ha aperto il cancello, e adesso tocca a Ortica insegnarmi qualcosa.' },
  { id: 'c2.mill', chapter: 2, text: 'Devo portare l\'unguento di Ortica al mugnaio, al mulino sul torrente.', at: 'forest.mill',
    why: 'Ortica mi ha affidato il suo unguento, e il mugnaio lo aspetta.' },
  { id: 'c2.client', chapter: 2, text: 'Devo tornare alla mia capanna, sedermi al tavolo e leggere tre carte a chi bussa.', at: 'cottage.table',
    why: 'Ho imparato la stesa a tre carte: passato, presente e futuro. Adesso devo provarla su qualcuno.' },
  { id: 'c2.fire', chapter: 2, text: 'Devo raggiungere Ginepra al suo fuoco: è nel bosco, appena passato il cancello, sulla sinistra.', at: 'forest.campfire',
    why: 'Ginepra mi aspetta al suo fuoco, nel bosco.' },
  { id: 'c2.plan', chapter: 2, text: 'Devo raggiungere Ginepra davanti al tribunale, giù al villaggio, di notte.', at: 'village.court_door', need: 11,
    gate: 'prima di raggiungere Ginepra davanti al tribunale',
    why: 'I conestabili hanno chiuso nel deposito del tribunale il mazzo di Ginepra, che era di sua nonna, e lei lo rivuole.' },
  { id: 'c2.home', chapter: 2, text: 'Devo tornare subito alla mia capanna, al limite del bosco.', at: 'village.cottage_door',
    why: 'È suonata una campana nella notte, e non mi piace per niente.' },
  // chapter 3, the dark (the chapter itself begins when Malva lets her down the trapdoor)
  { id: 'c3.trapdoor', chapter: 2, text: 'Devo raggiungere Malva alla botola dietro il tribunale, giù al villaggio.', at: 'village.trapdoor', rank: 7,
    gate: 'prima che Malva mi faccia scendere dalla botola',
    why: 'I conestabili hanno portato via Ginepra, che ha detto «Sono io» per salvare me. Per tirarla fuori serve la terza maestra, che vive sotto il villaggio.' },
  { id: 'c3.edera', lit: true, chapter: 3, text: 'Devo trovare Nonna Edera: la sua nicchia è nelle cantine, andando giù dritta dalla botola.', at: 'depths.edera_nook',
    why: 'Ginepra è in prigione. Edera è la terza maestra, e senza di lei Malva e Ortica non bastano.' },
  { id: 'c3.client', lit: true, chapter: 3, text: 'Devo tornare alla mia capanna, sedermi al tavolo e leggere una croce celtica a chi bussa.', at: 'cottage.table',
    why: 'Edera mi ha insegnato la croce di dieci carte, e vuole che la provi prima di riunirsi con le altre per Ginepra.' },
  { id: 'c3.coven', chapter: 3, text: 'Devo scendere dalla botola nelle cantine e raggiungere le tre maestre al calderone, nella sala tonda.', at: 'depths.coven', need: 17,
    gate: 'prima di tornare dalle tre maestre al calderone',
    why: 'Ginepra è ancora in prigione. Malva, Ortica ed Edera si riuniscono per lei, e aspettano me per decidere come liberarla.' },
  { id: 'c3.jail', lit: true, chapter: 3, text: 'Devo liberare Ginepra: dal calderone scendo alla torre, e in basso a sinistra passo la grata delle celle.', at: 'depths.jail',
    why: 'Ho deciso io il piano: vado a prendere Ginepra di nascosto, passando dalle cantine.' },
  { id: 'c3.court', lit: true, chapter: 3, text: 'Devo risalire al villaggio ed entrare in tribunale dalla porta principale, a destra della piazza.', at: 'village.court_door',
    why: 'Ho deciso io il piano: entro in tribunale a viso aperto, col mio nome, e difendo Ginepra davanti a tutti.' },
  { id: 'c3.trial', lit: true, chapter: 3, text: 'Devo salire sul banco degli accusati, in tribunale, e rispondere alle domande del Giudice.', at: 'court.dock',
    why: 'Io e Ginepra siamo in aula, davanti al Giudice. Che fine facciamo dipende dalle mie risposte sulle carte.' },
  // finale
  { id: 'f.dawn', lit: true, chapter: 3, text: 'Devo raggiungere Ginepra al cancello del bosco, in cima al villaggio, e volare via con lei.', at: 'village.forest_gate',
    why: 'Siamo uscite dal tribunale, tutte e due. È l\'alba, e non possiamo restare a Salem.' },
  { id: 'f.last', lit: true, chapter: 3, text: 'Devo raggiungere tutte al fuoco di Ginepra: è nel bosco, appena passato il cancello, sulla sinistra.', at: 'forest.campfire',
    why: 'Ginepra è libera. Stasera, intorno al fuoco, ci sono anche le tre maestre.' },
  { id: 'post.minors', chapter: 4, text: 'Posso cercare le carte piccole nell\'erba alta, o leggere le carte a chi bussa alla mia capanna.', at: 'forest.entry',
    why: 'Ginepra è libera e la storia è arrivata in fondo, ma Salem resta aperta. Sulla mappa ci sono i foglietti di chi mi cerca ancora.' },
];

// Side missions, optional: somebody tells her something that leads to the hiding place of a Major and,
// in telling it, teaches a little about that card. They are not listed anywhere: `note` is the pencil
// note on the grimoire's map at `at`, shown from `when` (the conversation that gives it) until `done`.
// Every card stays findable without them.
const side = (card, chapter, at, note) => ({ id: `side.${card}`, chapter, at, note, when: { flag: `side.${card}` }, done: { has: card } });
export const SIDE = [
  side('m01', 1, 'village.stall', 'Il bottegaio dice che il merciaio tiene sotto il banco una carta: un uomo con tutto quello che gli serve sul tavolo.'),
  side('m05', 1, 'meeting.bible', 'La lavandaia dice che nella Bibbia grande è infilata una carta: un vecchio che insegna, e due che lo ascoltano.'),
  side('m02', 1, 'village.curtain', 'Un bambino dice che dietro la tenda della sarta c\'è una carta: una signora che sa le cose e non le dice.'),
  side('m03', 1, 'village.garden', 'Malva ha visto luccicare una carta nel suo orto, tra i cavoli: una donna in mezzo al grano, e tutto quello che cresce.'),
  side('m12', 2, 'forest.pond', 'Il mugnaio dice che allo stagno, su un salice, c\'è una carta: un uomo appeso per i piedi, con la faccia tranquilla.'),
  side('m09', 2, 'forest.lantern', 'Ortica dice che nel folto c\'è una lanterna accesa, lasciata da un vecchio che cercava qualcosa da solo.'),
  side('m11', 2, 'forest.boundary', 'Il becchino dice che sulla pietra di confine c\'è una carta: una donna con la bilancia, che rende a ognuno il suo.'),
  side('m18', 3, 'depths.swamp', 'Una guardia dice che alla palude c\'è un sentiero tra due torri, con due cani che abbaiano alla luna.'),
];
