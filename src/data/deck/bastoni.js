// The Bastoni, told by Ginepra (data/deck/missions.js; design and canon: notes/mazzo.md). Her grandmother kept this suit
// and hid the cards where her evening stories happened. Every card comes with: what one sees, what it means in the
// words of the story, and at once a use of it. `has` / `lacks`: a card she found in the grass is taken out of her bag, and the
// hiding place is empty. Writing rules: docs/WRITING.md. Quiz options carry `ok`; the wrong ones say why and go on.
import { N, ginepra, malva, ortica, edera, cat, cop, o, sp, choice, IF, xp, flag, diary, goto, open } from '../story/h.js';

// a card of the mission, the ceremony if it is new, a look at her own if it is not
export const card = (id) => open('deck.card', id);
// which of these cards says it? { q, cards, right, why: { wrongId: line }, ok }
export const play = (spec) => open('deck.play', { who: 'ginepra', ...spec });
export const order = (spec) => open('deck.order', { who: 'ginepra', ...spec });
// `got.<id>`: found in this very scene, which began again because the game was closed before its end
export const found = (id, isNew, isOld) => IF({ lacks: id }, isNew, [IF({ flag: `got.${id}` }, isNew, isOld)]);
// the first stop of a mission: she may still want to swap doubles, as on any other evening
const begin = (m, line, yes) => [
  ginepra(line),
  choice({ t: yes, then: [open('deck.begin', m)] }, { t: 'Prima fammi vedere i tuoi doppioni.', then: [goto('trade.ginepra')] }),
];
const ok = (t, re) => ({ t, ok: true, then: [ginepra(re), xp(5)] });
const no = (t, re) => ({ t, then: [ginepra(re)] });

export const BASTONI = {
  // ---- the evening that opens it ------------------------------------------------------------------
  'deck.start': [
    N('Al bivacco il fuoco è alto, e stasera ci sono tutte e tre le maestre, anche se nessuna ha voluto dire perché. Ginepra ti fa posto accanto a sé e ti sussurra che stavano aspettando te.'),
    edera('Siediti, cara. Dobbiamo raccontarti una cosa vecchia di dieci anni, e ho chiesto di cominciare io, prima di dimenticarmi il principio.'),
    edera('Noi avevamo un mazzo in comune, quello su cui abbiamo imparato tutte. Quando sono cominciati gli Esami è diventato troppo pesante da portare: con settantotto carte in tasca, se ti fermavano, non tornavi a casa.'),
    malva('Le grandi fanno di testa loro, stanno dove vogliono, e quelle te le sei cercate tu. Le piccole invece le abbiamo divise, un seme a testa: a me i Denari, a Ortica le Coppe, a Edera le Spade.'),
    malva('Con quattordici figure in tasca sei una che gioca a carte la domenica. Con tutte e cinquantasei sei una strega.'),
    ortica('E quando sentivi gli stivali ne lasciavi cadere una nell\'erba alta, e tiravi dritto parlando del tempo! Ecco perché le hai trovate lì. Io lungo l\'acqua ne ho perse non so quante, il merlo dice nove.'),
    choice(
      o('Avete detto tre semi. A chi sono toccati i Bastoni?', { esplora: 1 }, [
        N('Le maestre si guardano, e poi guardano tutte e tre Ginepra, che per una volta ha smesso di ridere.'),
      ]),
      o('In dieci anni nessuna di voi ha pensato di rimetterlo insieme?', { parola: 1 }, [
        malva('Ci abbiamo pensato ogni inverno. Ma i semi erano quattro, e quella che teneva i Bastoni non può più portarceli.'),
      ]),
    ),
    malva('Li teneva una donna della strada del mulino, che leggeva le carte in cucina alle vicine. Era sua nonna.'),
    ginepra('Mia nonna! E a me non l\'ha mai detto. Cioè, tutte le sere mi raccontava una storia, sempre le stesse quattordici, ma io credevo che fossero storie e basta.'),
    edera('Erano la stessa cosa, cara. Una carta senza la sua storia è un cartoncino dipinto. Per questo non te ne daremo nemmeno una senza raccontartela.'),
    choice(
      o('Alcune però le ho già in borsa: le ho raccolte nell\'erba.', { parola: 1 }, [
        ortica('Quelle sono già tue, ci mancherebbe! Però nell\'erba le storie non ci crescono, ci ho guardato. Se un giorno ti va di sentirle, tu tiri fuori la carta e noi ci mettiamo il resto.'),
      ]),
      o('E quando le avrò tutte, che cosa ne facciamo?', { guida: -1 }, [
        edera('Le tieni tu, e quando ne arriverà un\'altra come te gliele racconterai. Per i mazzi è l\'unico modo di restare interi: quelli chiusi in un cassetto si perdono lo stesso.'),
      ]),
    ),
    IF({ power: 'cat' }, [cat('(Cinquantasei storie, una più lunga dell\'altra, e nessuna parla di pesce. Io mi metto vicino al fuoco, e voi svegliatemi quando si mangia.)')]),
    IF({ lacks: 'm09' }, [ortica('E quando hai un momento passa anche dalla mia capanna, che di quelle grandi ti manca il vecchio con la lanterna. So dov\'è, me lo dimentico soltanto quando serve.')]),
    ginepra('Cominciamo dai Bastoni, dai! Le storie di mia nonna le so a memoria. E se le carte le ha nascoste lei, sono sicura che dentro le storie c\'è anche scritto dove.'),
    diary('Dieci anni fa le streghe divisero il mazzo piccolo in quattro. Adesso me lo ridanno, una storia alla volta, e si comincia dai Bastoni della nonna di Ginepra.'),
    flag('deck.open'),
    open('deck.page'),
  ],

  // ---- 1. il ramo che metteva le foglie: Asso, Due, Tre --------------------------------------------
  'deck.w1.1': [
    ...begin('w1', 'Eccoti! Stanotte non ho dormito, mi sono ripetuta la prima storia finché non mi è tornata tutta. È quella che mia nonna raccontava quando non volevo alzarmi dal letto.', 'Allora raccontala anche a me.'),
    ginepra('C\'era una ragazza che non sapeva da che parte cominciare. Una mattina da una nuvola uscì una mano, e nella mano c\'era un bastone appena tagliato che continuava a mettere le foglie.'),
    ginepra('La ragazza lo prese e partì di corsa, senza nemmeno infilarsi le scarpe. Io chiedevo dove andava, e mia nonna rispondeva sempre uguale: «Non lo sa neanche lei, però il fuoco adesso ce l\'ha.»'),
    choice(
      o('Quella ragazza mi ricorda qualcuno.', { tono: 1 }, [
        ginepra('Ah ah, le scarpe però me le infilo! Quasi sempre. Mia madre una volta le ha trovate sul tetto, e quella non è una storia, è successo davvero.'),
      ]),
      o('Se il fuoco ce l\'ha lei, cerchiamo dove lo accendeva tua nonna.', { esplora: 1 }, [
        ginepra('Lo vedi perché mi servi tu? Io ero rimasta alle scarpe.'),
      ]),
    ),
    ginepra('Il mio primo fuoco me l\'ha fatto accendere lei, avrò avuto cinque anni. Qui vicino, nell\'erba alta, c\'è un cerchio di sassi che ormai non vede più nessuno. Ci arrivo prima io!'),
    flag('deck.w1.1'),
  ],
  'deck.w1.2': [
    N('Sotto l\'erba il cerchio di sassi c\'è ancora, nero di un fuoco di tanti anni fa. Ginepra ci si è inginocchiata in mezzo, e sta scavando con le mani come un cane da tartufi.'),
    ginepra('Il sasso più piatto dondola, senti? Era il mio, quello dove mi faceva sedere. Tiralo su tu, che io ho le mani piene di terra e il cuore in gola.'),
    found('w01',
      [N('Sotto il sasso c\'è una scatola di latta, e dentro, avvolta in uno straccio unto, una carta sola. Ginepra non la tocca, e la spinge verso di te con un dito.'),
        ginepra('È tua, l\'ho promesso alle altre. Guardala tu per prima, e poi dimmi se c\'è la mano.')],
      [N('Sotto il sasso c\'è una scatola di latta, e dentro uno straccio unto, piegato con cura intorno a niente. La carta che ci stava l\'hai già trovata tu, nell\'erba.'),
        ginepra('Le sarà caduta una sera che sentiva gli stivali. Tirala fuori dalla borsa, allora, che voglio vedere se c\'è la mano!')]),
    card('w01'),
    ginepra('C\'è la mano, c\'è la nuvola, e il bastone ha davvero le foglie. Mia nonna diceva che un legno tagliato che germoglia ha una gran voglia di fare, e la voglia non chiede permesso.'),
    ginepra('Quindi se ti esce questa non vuol dire che andrà bene. Vuol dire che è cominciata: hai la fiamma in mano, e la legna per tenerla accesa devi trovarla tu.'),
    ginepra('Adesso ti interrogo come faceva lei, mentre mescolava la zuppa. A chi la daresti, questa carta?'),
    choice(
      no('A uno che sta finendo il tetto di casa, e gli manca una tegola.', 'Quello ha quasi finito, mentre la ragazza della storia non ha nemmeno le scarpe! Questa sta al principio, quando c\'è soltanto la voglia e manca tutto il resto.'),
      ok('A una che si è svegliata con un\'idea, e ha già il mantello addosso.', 'A lei, sì! Non sa dove va e non ha preso il pane, però guardala in faccia: è già partita.'),
      no('A uno che aspetta una lettera da tre settimane.', 'Quello sta fermo alla finestra, poverino. Qui invece qualcuno ti ha messo in mano una fiamma, e con una fiamma in mano ad aspettare ti bruci.'),
    ),
    ginepra('La seconda storia invece la odiavo. C\'era un signore in cima a un muro, con il mondo intero in una mano, e non partiva mai. Io gli gridavo di scendere, e lui niente, guardava il mare.'),
    ginepra('Il muro però lo conosco. È quello del mulino, sopra la gora: i miei fratelli mi sfidavano a saltarla, e mia nonna da sotto mi diceva soltanto di guardare bene, prima.'),
    flag('deck.w1.2'),
  ],
  'deck.w1.3': [
    N('Dal muro del mulino si vede l\'acqua nera che gira sotto la ruota. Ginepra è già in piedi sul bordo, con le braccia aperte, nel punto esatto da cui saltava da bambina.'),
    choice(
      o('Salgo sul muro accanto a lei.', { rischio: 1 }, [
        ginepra('Da quassù fa ancora paura, eh? Da piccola credevo che la gora fosse larga come il mare. Mi sono bagnata tante di quelle volte che i pesci mi salutavano.'),
      ]),
      o('Resto giù, e controllo le pietre del muro.', { rischio: -1 }, [
        ginepra('Fai come lei, tale e quale! Quattro fratelli gridavano salta, e lei da sotto diceva guarda. Io saltavo, e una volta su due finivo in acqua.'),
      ]),
    ),
    N('Ginepra si siede sul muro con le gambe a penzoloni, e batte i talloni contro le pietre. Alla terza botta una suona diversa dalle altre, e si muove.'),
    found('w02',
      [N('Dietro la pietra c\'è un\'altra scatola di latta, più piccola. La carta è arrotolata stretta come una candelina, e ci mette un momento a decidere di aprirsi.')],
      [N('Dietro la pietra la scatola c\'è, ma è vuota, e ci ha messo su casa una lumaca. La carta è già nella tua borsa, e questa volta la tiri fuori senza che Ginepra te lo chieda.')]),
    card('w02'),
    ginepra('Eccolo, il signore antipatico! Uno dei bastoni ce l\'ha in mano, e l\'altro è legato al muro, lo vedi? Uno è per andare e uno è per restare, e lui sta in mezzo con il mondo in mano come una mela.'),
    ginepra('Io dicevo che aveva paura. Mia nonna diceva che stava scegliendo, e che da fuori scegliere sembra non fare niente. Credo che parlasse di me, cioè, di quello che io non facevo mai.'),
    play({ q: 'Una ragazza ha due lavori tra cui scegliere, uno qui e uno a Boston, e ha steso la mappa sul tavolo della cucina. Quale delle due carte è la sua?', cards: ['w01', 'w02'], right: 'w02',
      why: { w01: 'Quella è di chi è già partita senza scarpe. Lei la mappa l\'ha aperta, e ci sta ancora pensando: guarda chi dei due ha il mondo in mano.' },
      ok: 'La sua è quella, sì. La fiamma ce l\'ha già, e adesso deve decidere da che parte portarla.' }),
    ginepra('Della terza storia mi ricordo soltanto le navi. Me la raccontava alla pietra di confine, dove finisce il prato, perché di là si vede il porto. Ci andava tutte le sere, e io credevo che fosse per il fresco.'),
    flag('deck.w1.3'),
  ],
  'deck.w1.4': [
    N('La pietra di confine è il punto più alto del prato. Da qui la strada del porto è un filo chiaro che si perde verso il mare, e di navi stasera se ne vede una sola, piccola come un\'unghia.'),
    ginepra('Me l\'ha detto mio fratello grande, ieri: ci veniva ad aspettare il nonno, che portava la legna a Boston. Lei faceva i conti, sceglieva la nave, e poi le toccava soltanto guardare.'),
    choice(
      o('E il nonno tornava?', { esplora: 1 }, [
        ginepra('Tornava, tornava, sempre due giorni dopo di quando diceva lei. Una volta le portò in regalo un ombrello per il sole, a Salem. Mia nonna lo usava per la pioggia e non ha mai detto niente.'),
      ]),
      o('Aspettare così, tutte le sere, dev\'essere difficile.', { guida: 1 }, [
        ginepra('Io non ci riuscirei nemmeno il tempo di dirlo. E infatti guarda, sto già scavando.'),
      ]),
    ),
    found('w03',
      [N('Dalla parte del mare la terra è più morbida, e la scatola è appena sotto. Qualcuno deve averla aperta e richiusa molte volte, perché il coperchio è lucido.')],
      [N('Dalla parte del mare la terra è più morbida, e la scatola è appena sotto, con il coperchio lucido di chi l\'ha aperta molte volte. È vuota, e tu sai perché.')]),
    card('w03'),
    ginepra('È di spalle, hai visto? Perché quello che doveva fare l\'ha già fatto. Le navi sono partite, sono sue, e adesso guarda lontano per vedere che cosa gli torna indietro.'),
    ginepra('Non è come quello del muro: lui non deve più scegliere, aspetta. Però aspetta in piedi e con i bastoni ben piantati, come una che ha messo il pane nel forno e sa che ci vuole il suo tempo.'),
    order({ q: 'Adesso mettile in fila come le raccontava lei, dalla prima all\'ultima.', cards: ['w01', 'w02', 'w03'],
      no: 'No, aspetta: prima ti arriva la voglia, poi scegli la strada, e soltanto alla fine guardi le navi.',
      ok: 'La fiamma, la scelta, l\'attesa. Io credevo che fossero tre storie, e invece era una sola. Me la raccontava a pezzi perché mi addormentavo.' }),
    N('Ginepra tiene le tre carte in fila sul ginocchio, e per un po\' non dice niente. È una cosa così rara che ti volti a guardarla.'),
    ginepra('Le sapevo, capisci? Le ho sapute per tutto questo tempo. C\'è una cosa che dovrei dirti, su questo, ma non stasera, che stasera guardiamo la nave.'),
    choice(
      o('Allora guardiamola finché non sparisce.', { parola: -1 }, [
        N('Restate lì finché la nave diventa un puntino e il puntino diventa mare. Poi Ginepra ti rimette le carte in mano, una alla volta, nell\'ordine giusto.'),
      ], { trust: { ginepra: 1 } }),
      o('Quando vorrai dirmela, io ci sono.', { parola: 1 }, [
        ginepra('Lo so. È per questo che faccio fatica: se eri una antipatica te l\'avevo già detta, tanto non mi importava.'),
      ], { trust: { ginepra: 1 } }),
    ),
    diary('Ginepra mi ha raccontato le prime tre storie dei Bastoni: la fiamma che ti mette in cammino, la scelta davanti alla mappa, l\'attesa di chi ha già mandato le navi.'),
    flag('deck.w1.4'),
    open('deck.end', 'w1'),
  ],

  // ---- 2. la sedia della nonna: Cinque, Quattro, Sei -----------------------------------------------
  'deck.w2.1': [
    ...begin('w2', 'Meno male che sei qui! Quelli laggiù sono i miei fratelli, tutti e quattro, e se non li fermi tu questa sera finisce male. Cioè, finisce come al solito.', 'Spiegami che cosa succede.'),
    ginepra('Mia madre ha rifatto la cucina, e la sedia di mia nonna voleva metterla nel forno. L\'abbiamo caricata sul carro e portata via, e fin qui eravamo tutti d\'accordo.'),
    N('«La mettiamo sotto il fico», dice il fratello grande. «Sotto il fico piove», dice quello con la barba. Il terzo vuole un tetto di frasche, e il quarto non dice niente, ma sta già piantando un palo nel posto sbagliato.'),
    ginepra('Ci vuole una tettoia, è un\'ora che lo dico! Quattro pali, un tetto, qui vicino al fuoco. Ma ognuno vuole piantare il suo dove dice lui, e a me nessuno mi sta a sentire.'),
    N('Il più grande alza il palo per indicare il fico, quello con la barba lo scansa con il suo, e Ginepra ne afferra uno anche lei. In un momento i pali per aria sono cinque, e si picchiano tra loro come rami nel vento.'),
    choice(
      o('Mi metto in mezzo e grido di fermarsi.', { rischio: 1 }, [
        N('Un palo ti passa sopra la testa e uno ti pettina. Da qui dentro si capisce una cosa: nessuno ce l\'ha con nessuno, e ognuno vuole soltanto far vedere agli altri la sua idea.'),
      ]),
      o('Mi siedo sulla sedia della nonna, e li guardo.', { rischio: -1 }, [
        N('Ti siedi, incroci le braccia e aspetti. Se ne accorgono uno alla volta, e uno alla volta abbassano i pali, con la faccia di chi in quella cucina è stato sgridato cento volte.'),
      ]),
      sp('tartufo', { tartufo: 3 }, 'Lascio che Tartufo salti sulla sedia.', { tono: 1 }, [
        N('Tartufo sale, fa tre giri su sé stesso e si acciambella. I pali restano per aria: su quella sedia, in tutta la loro vita, i cinque fratelli avevano visto sedersi una persona sola.'),
      ]),
    ),
    found('w05',
      [N('Nel silenzio si sente un fruscio. La paglia della sedia ha ceduto da una parte, e tra i fili spunta l\'angolo di un cartoncino dipinto.')],
      [N('Nel silenzio si sente un fruscio. La paglia della sedia ha ceduto da una parte, e dentro c\'è una tasca cucita a mano, vuota, larga esattamente come una carta. Quella carta ce l\'hai tu.')]),
    card('w05'),
    ginepra('Ma siamo noi! Cinque bastoni e cinque teste dure, guarda. Ci si sedeva sopra tutte le sere, mentre noi litigavamo, e non ci ha mai detto niente!'),
    N('«A me sì», dice il fratello grande, e si gratta la testa. «Diceva sempre: non vi state facendo male, state facendo rumore.»'),
    ginepra('È vero, nessuno di questi è ferito. Quando ti esce il Cinque c\'è confusione: ognuno tira dalla sua parte, e non vince nessuno perché nessuno sta ascoltando.'),
    ginepra('Allora, se la carta siamo noi, che cosa ci consiglia?'),
    choice(
      no('Di lasciar perdere la sedia, prima che qualcuno si faccia male.', 'Ma no, guardali bene: fanno baccano, non sangue. Se ogni volta che si fa rumore si lascia perdere, in casa mia non si cenava mai.'),
      no('Di dare ragione al più grande, così si finisce prima.', 'Così ne contenti uno, e gli altri quattro tengono il muso fino a Pasqua. Il guaio qui non è chi ha ragione, è che parliamo tutti insieme.'),
      ok('Di posare i pali, e di parlare uno alla volta.', 'Uno alla volta! In famiglia non ci ha mai pensato nessuno, giuro. Va bene, comincio io. Cioè, cominci tu, che sei quella che non strilla.'),
    ),
    N('Uno alla volta vuol dire che ci mettono fino al tramonto, ma alla fine il posto è deciso: accanto al fuoco, dal lato dove il vento non porta il fumo.'),
    ginepra('Il tetto lo fanno loro. A noi tocca la ghirlanda, perché senza ghirlanda è una stalla. Il verde più bello sta allo stagno: ci vediamo lì, e almeno per un\'ora non li sento.'),
    flag('deck.w2.1'),
  ],
  'deck.w2.2': [
    N('Tra le canne dello stagno crescono l\'edera e un cespuglio di bacche rosse che nessuno raccoglie. Ginepra ha già le braccia piene, e perde per strada metà di quello che coglie.'),
    ginepra('C\'è una storia di mia nonna con quattro pali e una ghirlanda. La voleva sempre il fratello che non parla. Due tornano a casa, e trovano tutti fuori dalla porta ad aspettarli. Finita, non succede altro.'),
    choice(
      o('Mi piacciono, le storie in cui non succede niente.', { rischio: -1 }, [
        ginepra('Anche a lui. Io volevo quelle con i cavalli, e questa la trovavo noiosa. Poi sono stata due notti in una cella, e là sotto era l\'unica che mi veniva in mente.'),
      ]),
      o('E tu quale volevi, quando toccava a te scegliere?', { esplora: 1 }, [
        ginepra('Quella con il cavallo bianco, sempre! Questa della festa mi annoiava. È buffo, perché quando ero in cella non pensavo al cavallo: pensavo a quelli fuori dalla porta.'),
      ]),
    ),
    N('Vi sedete sull\'argine a intrecciare. Ginepra fa nodi stretti e storti, e ogni tanto ti passa un ramo senza guardare, sicura che la tua mano sarà lì.'),
    choice(
      o('Intreccio l\'edera, che resta verde tutto l\'anno.', { rischio: -1 }, [
        ginepra('L\'edera, brava, che è anche il nome di nonna Edera. Glielo diciamo, e lei ci ringrazia e ci chiama tutte e due Rosalba.'),
      ], { flag: 'deck.ivy' }),
      o('Intreccio le bacche rosse, che si vedono da lontano.', { rischio: 1 }, [
        ginepra('Le bacche! Così la vedono anche dal villaggio, e chi si è perso sa da che parte venire. O i conestabili, ma quelli si perdono lo stesso.'),
      ], { flag: 'deck.berries' }),
    ),
    ginepra('È venuta lunga il doppio di quello che serviva, e io le cose lunghe le adoro. Portala tu, che la tieni dritta. Io corro avanti a vedere se il tetto è già caduto.'),
    flag('deck.w2.2'),
  ],
  'deck.w2.3': [
    N('I quattro pali sono in piedi, e ogni fratello tiene ancora il suo con tutte e due le mani, come se potesse scappare. Sotto c\'è la sedia, da sola, girata verso il fuoco.'),
    IF({ flag: 'deck.berries' },
      [N('Appendete la ghirlanda da un palo all\'altro, e con la luce del fuoco le bacche sembrano accese. I quattro lasciano andare i pali tutti insieme, e il tetto resta su.')],
      [N('Appendete la ghirlanda da un palo all\'altro, e con la luce del fuoco le foglie d\'edera sembrano bagnate. I quattro lasciano andare i pali tutti insieme, e il tetto resta su.')]),
    found('w04',
      [N('Il fratello che tace va al carro, e torna con il cuscino della sedia. Lo scuce piano, con la punta del coltello, e da dentro la lana tira fuori una carta. La mette in mano a te, senza dire niente.')],
      [N('Il fratello che tace va al carro, e torna con il cuscino della sedia. Lo scuce piano, con la punta del coltello: dentro la lana c\'è un\'altra tasca vuota. Allora guarda te, come se sapesse già tutto.')]),
    card('w04'),
    ginepra('Quattro pali, la ghirlanda, e due che alzano le braccia! L\'abbiamo costruita senza saperlo, e ci è venuta pure più dritta di quella del disegno.'),
    N('«Quando mi svegliavo di notte me la raccontava piano», dice il quarto fratello, ed è la prima volta che gli senti la voce. «Diceva che casa è dove ti aspettano fuori dalla porta.»'),
    ginepra('Mi fai piangere, scemo. Quindi il Quattro è una festa, ma di quelle che si fanno quando una cosa ha finalmente i piedi per terra. Non è finita, però puoi appendere il mantello e mangiare.'),
    play({ q: 'Una famiglia ha appena messo l\'ultima pietra al camino, e stasera cena per la prima volta nella casa nuova. Quale carta le porti?', cards: ['w05', 'w04'], right: 'w04',
      why: { w05: 'Quella gliela porti domani mattina, quando devono decidere chi lava i piatti. Stasera sono seduti tutti dalla stessa parte.' },
      ok: 'Quella con la ghirlanda. E poi ci fermiamo a cena anche noi, che le carte non si portano a stomaco vuoto.' }),
    N('Mangiate seduti per terra, intorno alla sedia, perché nessuno ha il coraggio di sedercisi. A Tartufo tocca la crosta del formaggio, e la accetta come una cosa dovuta.'),
    ginepra('Resta il cavallo bianco. Mio fratello grande domani vende la legna al mercato, e vuole che ci vada anch\'io, davanti a tutti. Vieni con me? L\'ultima volta che il paese mi ha vista avevo una corda ai polsi.'),
    flag('deck.w2.3'),
  ],
  'deck.w2.4': [
    N('Al mercato il fratello grande vende legna con una voce che copre le campane. Quando vede Ginepra smette di gridare, la prende sotto le braccia e la mette in piedi sopra la catasta, davanti a tutti.'),
    N('«Questa è mia sorella», dice alla piazza. «L\'hanno chiusa là sotto, e adesso è qui. Se qualcuno ha qualcosa da dire, la dica a me, che oggi ho voglia di chiacchierare.»'),
    IF({ flag: 'trial.won' },
      [N('Per un momento non si muove nessuno. Poi una lavandaia batte le mani, dopo di lei il fornaio, e alla fine le battono anche quelli che la notte dell\'arresto avevano chiuso le imposte.')],
      [N('Per un momento non si muove nessuno, perché quel foglio del Giudice gira ancora. Poi una lavandaia comincia a battere le mani sotto il grembiule, piano, e dopo di lei altri, guardando da un\'altra parte.')]),
    ginepra('Che cosa si fa quando applaudono? Dimmelo in fretta, perché io quando mi guardano in tanti so soltanto scappare!'),
    choice(
      o('Fai un inchino, e goditelo.', { tono: 1 }, [
        N('Si inchina così in fretta che perde l\'equilibrio, e il fratello la riprende al volo per la cintura. Ride tutto il mercato, e ride anche lei, ma stavolta non perché ha paura.'),
      ]),
      o('Salgo sulla catasta accanto a lei, e le prendo la mano.', { guida: 1 }, [
        N('Sali anche tu, e Ginepra ti stringe la mano così forte che ti fa male. Poi la alza, insieme alla sua, e gli applausi diventano per due.'),
      ], { trust: { ginepra: 1 } }),
    ),
    N('Il fratello si toglie il berretto per asciugarsi la fronte, ci guarda dentro, e si ferma come chi si è appena ricordato di una cosa.'),
    found('w06',
      [N('Dalla fodera tira fuori una carta, consumata agli angoli. «Me la diede la nonna quando vinsi la corsa dei carri. Porta fortuna, mi disse, ma tu non montarti la testa. Mi sa che questa è tua.»')],
      [N('Nella fodera c\'è il segno chiaro di una carta che non c\'è più. «Me la diede la nonna quando vinsi la corsa dei carri. L\'ho persa nell\'erba alta, una sera che avevo bevuto. Se ce l\'hai tu, sta meglio di prima.»')]),
    card('w06'),
    ginepra('Il cavallo bianco era questo! Da piccola guardavo soltanto lui, e invece la storia sono quelli che gli camminano accanto. Senza la gente è soltanto uno che torna a casa a cavallo.'),
    ginepra('Quando ti esce il Sei, qualcosa ti è riuscito e gli altri lo vedono. Mia nonna diceva di goderselo tutto, e poi di scendere da cavallo da soli, prima che ti ci facciano scendere.'),
    play({ q: 'Una levatrice ha fatto nascere due gemelli in una notte di tempesta, e da allora al pozzo la salutano tutti per nome. Che carta è?', cards: ['w04', 'w06', 'w05'], right: 'w06',
      why: { w04: 'A casa dei gemelli sarà anche festa. Ma guarda dove succede la cosa: per strada, con la gente che si volta e la saluta.', w05: 'Lì parlano tutti insieme e nessuno ascolta. Al pozzo invece per una volta sono tutti d\'accordo.' },
      ok: 'Lei, sul cavallo bianco! Se poi è Malva, il cavallo glielo dici tu, che io non ho il coraggio.' }),
    diary('Con i fratelli di Ginepra abbiamo costruito una tettoia per la sedia della nonna. Cinque teste dure, quattro pali, e un applauso al mercato: sono tre Bastoni.'),
    flag('deck.w2.4'),
    open('deck.end', 'w2'),
  ],

  // ---- 3. la notte dei pali: Sette, Otto, Nove, Dieci ----------------------------------------------
  'deck.w3.1': [
    ...begin('w3', 'Hai sentito? Il conestabile della piazza dice che il bosco è del comune, e che qui non si può costruire. All\'alba manda sei uomini a buttare giù la tettoia di mia nonna!', 'Sono qui. Che cosa facciamo?'),
    IF({ notFlag: 'deck.w2.3' }, [N('Accanto al fuoco c\'è una tettoia nuova, quattro pali e una ghirlanda, con sotto una sedia impagliata. L\'hanno costruita i suoi quattro fratelli, dice, litigando per un giorno intero.')]),
    ginepra('I miei fratelli stanotte sono al podere, e non sanno niente. Ma io da qui non mi muovo. Quando arrivano salgo su quel sasso, che è il punto più alto, e li aspetto.'),
    choice(
      o('Allora sul sasso ci saliamo in due.', { rischio: 1 }, [
        ginepra('In due è già un\'altra cosa. Uno in cima a un sasso è un matto, due in cima a un sasso sono un problema.'),
      ], { trust: { ginepra: 1 } }),
      o('Prima dimmi una cosa: ne vale davvero la pena?', { rischio: -1 }, [
        ginepra('È una sedia con quattro pali intorno, lo so da me. Però è la prima cosa che abbiamo fatto tutti e cinque insieme senza perderci un dente. Quindi sì, ne vale la pena.'),
      ]),
    ),
    N('Ginepra sale a provare. Il sasso dondola sotto i suoi piedi, lei scende, lo guarda, e poi guarda te con gli occhi di chi ha appena indovinato.'),
    ginepra('Uno da solo in cima, e dal basso gliene arrivano sei! È una storia di mia nonna. Finiva sempre prima di dire chi vinceva, e io mi arrabbiavo da morire. Aiutami a spostarlo.'),
    found('w07',
      [N('Sotto il sasso c\'è la scatola di latta, schiacciata da anni di peso. Per aprirla ci vuole il coltello, ma la carta dentro non ha nemmeno una piega.')],
      [N('Sotto il sasso c\'è la scatola di latta, schiacciata e vuota. Ginepra allunga la mano verso di te senza nemmeno guardare, perché ormai ha capito come funziona.')]),
    card('w07'),
    ginepra('Eccolo! E guardagli i piedi: ha una scarpa e uno stivale. Si è vestito di corsa, non era pronto per niente, eppure è salito lo stesso.'),
    ginepra('Il Sette non ti dice che vinci. Ti dice che quel posto è tuo, e che stai più in alto di loro. Mia nonna diceva: «Prima chiediti se ci tieni. Se ci tieni, non scendere.»'),
    ginepra('Io ci tengo. Però in due contro sei restiamo poche, e bisogna avvertire i miei fratelli, e Malva, e chiunque ci voglia bene. Il mugnaio ha i piccioni: ci vediamo al mulino, e corri!'),
    flag('deck.w3.1'),
  ],
  'deck.w3.2': [
    N('Il mugnaio apre la piccionaia in camicia da notte, con una candela in mano. «Ne ho otto, e ognuno conosce una strada sola, quella di casa sua. Se dovete scrivere, scrivete corto.»'),
    choice(
      o('Scrivo: «Al bivacco, prima dell\'alba. Portate le braccia.»', { guida: -1 }, [
        ginepra('Le braccia, giusto, perché se scrivi pali quelli portano i pali e siamo daccapo. Dammi, che lo copio otto volte. Tu controllami, che quando corro mi mangio le lettere.'),
      ], { flag: 'deck.note.arms' }),
      o('Scrivo: «Ginepra ha bisogno di voi. Venite.»', { guida: 1 }, [
        ginepra('Ha bisogno di voi. Non l\'ho mai scritto a nessuno, lo sai? E adesso mi tocca scriverlo otto volte.'),
      ], { flag: 'deck.note.need' }),
    ),
    N('Legate otto biglietti a otto zampe, e il mugnaio apre lo sportello. Partono tutti insieme, bassi sopra la gora, e per un momento nel cielo ci sono otto righe dritte che vanno dalla stessa parte.'),
    IF({ power: 'cat' }, [cat('(Otto piccioni, e li avete lasciati andare via tutti. Voglio che si sappia che ho sofferto in silenzio.)')]),
    found('w08',
      [N('Nella piccionaia vuota si vede il fondo, e appesa a un chiodo c\'è una carta. «La mise lì la vecchia della strada del mulino», dice il mugnaio. «Diceva che era il posto suo. Prendila, che i piccioni la sporcano.»')],
      [N('Nella piccionaia vuota si vede il fondo, e un chiodo con un pezzetto di spago. «Ci stava una carta della vecchia della strada del mulino», dice il mugnaio. «È volata via con il vento, e a quella carta stava bene.»')]),
    card('w08'),
    ginepra('Otto bastoni per aria, e nemmeno una persona! È l\'unica dei Bastoni dove non c\'è nessuno, perché ormai è partito tutto. Non lo puoi più fermare, puoi soltanto guardare dove arriva.'),
    ginepra('Quando ti esce l\'Otto le cose vanno in fretta: una notizia, una risposta, un viaggio. Se avevi qualcosa da aggiungere, dovevi aggiungerla prima. Io le bugie le ho sempre scoperte così.'),
    play({ q: 'Una donna aspettava notizie da mesi, e oggi in una mattina sola le sono arrivate tre lettere e un parente. Che carta le esce?', cards: ['w03', 'w08', 'w02'], right: 'w08',
      why: { w03: 'Quella era lei fino a ieri, quando guardava il mare. Stamattina le navi le sono arrivate in cucina tutte insieme.', w02: 'Lui sta ancora decidendo se partire. A lei le cose sono già arrivate addosso, e non le ha chiesto niente nessuno.' },
      ok: 'L\'Otto, e in cucina non ci si muove più. Speriamo che a noi vada uguale, e che arrivino tutti.' }),
    ginepra('Adesso torniamo al fuoco e facciamo la guardia. È la parte che mi piace meno, perché non c\'è niente da correre.'),
    flag('deck.w3.2'),
  ],
  'deck.w3.3': [
    N('È il pezzo di notte in cui non succede niente, ed è il più lungo. Il fuoco si abbassa, e Ginepra cammina avanti e indietro tra i pali, con una sciarpa legata intorno alla testa.'),
    ginepra('Ho preso il palo in fronte, al buio, e guai a te se lo racconti ai miei fratelli. Mi sono fasciata da sola. Come sto?'),
    choice(
      o('Stai come una che ha vinto una battaglia.', { tono: 1 }, [
        ginepra('Contro un palo che ho piantato io, ah ah. Però è un inizio.'),
      ]),
      o('Vieni qui, che il nodo te lo rifaccio io.', { guida: 1 }, [
        ginepra('Piano, che tira. È la sciarpa di mia nonna, e ha già tenuto insieme teste peggiori della mia.'),
      ]),
    ),
    found('w09',
      [N('Nel rifare il nodo senti qualcosa di rigido lungo l\'orlo della sciarpa. C\'è una tasca minuscola, cucita a mano come quelle della sedia, e dentro una carta piegata in due.')],
      [N('Nel rifare il nodo senti che l\'orlo della sciarpa è doppio. C\'è una tasca minuscola, cucita a mano come quelle della sedia, e scucita da un lato. Quello che teneva deve essere scivolato fuori da tempo.')]),
    card('w09'),
    ginepra('Ha la testa fasciata come me! Le sue botte le ha già prese, è stanco morto, e sta lì lo stesso con un occhio aperto. Il bastone se lo tiene stretto per non cadere, altro che per picchiare.'),
    ginepra('Questa mia nonna la raccontava sottovoce. Diceva che l\'ultima parte della notte è quella in cui ci si spaventa per niente, e che manca poco. Il Nove vuol dire: tieni duro, ma fatti dare il cambio.'),
    choice(
      o('Allora dormi un\'ora, che la guardia la faccio io.', { guida: 1 }, [
        N('Ginepra dice di sì e si stende. Dopo il tempo di tre respiri è di nuovo in piedi, e dice che il fuoco ha fame.'),
      ], { trust: { ginepra: 1 } }),
      o('Restiamo sveglie tutte e due, tanto non dormiresti.', { parola: 1 }, [
        N('Ginepra ammette che no, non dormirebbe. Però nemmeno riesce a stare seduta, e dopo un poco si alza e dice che il fuoco ha fame.'),
      ]),
    ),
    N('Va alla catasta e torna con le braccia piene. Poi ci va di nuovo, e di nuovo, e porta molta più legna di quanta ne serva. All\'ultimo giro ne ha tanta addosso che dietro i ceppi non si vede più la faccia.'),
    ginepra('Faccio da sola, non ti preoccupare. Ci riesco, ci sono sempre riuscita.'),
    choice(
      o('Ginepra, posa quella legna.', { parola: 1 }, [
        N('Non la posa. Le braccia però decidono per lei, e i ceppi cadono tutti insieme, con un rumore che si sente fino al villaggio.'),
      ]),
      o('Le tolgo metà dei ceppi dalle braccia, senza dire niente.', { parola: -1 }, [
        N('Ne prendi tre, poi altri due, e a quel punto lei lascia andare anche il resto. I ceppi rotolano intorno al fuoco, e nessuna di voi due si china a raccoglierli.'),
      ]),
    ),
    N('Quando il rumore finisce, Ginepra è seduta per terra e si guarda le mani.'),
    ginepra('A casa non l\'ho mai detto. A ottobre il conestabile non mi ha preso il mazzo perché era cattivo. Mi ha chiesto come si chiamavano le figure, e io non ne sapevo nemmeno una.'),
    ginepra('Le guardavo e basta, capisci? La nonna l\'ha lasciato a me, a me e non a loro, e in due inverni non l\'ho mai studiato. L\'ho perso io. E da allora rido forte, così non si sente.'),
    choice(
      o('Adesso le figure le sai. Stanotte me ne hai raccontate tre.', { guida: -1 }, [
        ginepra('Tre. E senza nemmeno pensarci, è vero. Forse le sapevo anche a ottobre, soltanto che nessuno mi ha chiesto una storia: mi ha chiesto un nome.'),
      ], { trust: { ginepra: 1 } }),
      o('Grazie di avermelo detto. Da qui in poi lo portiamo in due.', { guida: 1 }, [
        ginepra('In due pesa la metà, no? È una cosa che sanno anche i bambini, e io a momenti ci restavo sotto.'),
      ], { trust: { ginepra: 1 } }),
    ),
    N('Restate sedute vicine, in mezzo ai ceppi. A un certo punto ti accorgi che i pali hanno di nuovo un\'ombra, e che l\'ombra non la fa il fuoco.'),
    flag('deck.w3.3'),
    goto('deck.w3.4'),
  ],
  'deck.w3.4': [
    N('Comincia a fare chiaro, e dal sentiero si sentono gli stivali. Sono sei, come avevano promesso, e portano delle pertiche. Il conestabile della piazza cammina davanti, e ha l\'aria di non aver dormito neanche lui.'),
    ginepra('Eccoli. Io salgo sul sasso, tu fai come ti pare, ma se sali anche tu sono più contenta.'),
    choice(
      o('Salgo con lei, e tengo dritta la schiena.', { rischio: 1 }, [
        N('Da lassù vedi una cosa che i sei non hanno ancora visto: sul sentiero del mulino, dietro di loro, c\'è una fila di lanterne che viene da questa parte.'),
      ]),
      o('Vado incontro al conestabile, e gli chiedo di leggermi il foglio.', { parola: 1 }, [
        N('Il conestabile srotola il foglio e comincia a leggere. Arriva alla seconda riga, poi alza gli occhi: sul sentiero del mulino c\'è una fila di lanterne che viene da questa parte.'),
      ]),
    ),
    IF({ flag: 'deck.note.need' },
      [N('Arrivano i quattro fratelli, che hanno corso, e il più grande ha ancora in mano il tuo biglietto. Arriva Malva con il bastone, arriva Ortica che parla già da lontano, arriva il mugnaio, in camicia da notte.')],
      [N('Arrivano i quattro fratelli, con le maniche già tirate su. Arriva Malva con il bastone, arriva Ortica che parla già da lontano, arriva il mugnaio, in camicia da notte.')]),
    malva('Il bosco è di tutti, c\'è scritto lì? Benissimo. Tutti siamo noi.'),
    N('Il conestabile conta le lanterne, poi piega il foglio e se lo rimette in tasca. «Io qui non vedo nessuna tettoia», dice ai suoi, e li rimanda giù. Passando guarda la testa fasciata di Ginepra, ma non le chiede niente.'),
    N('Il fratello che tace aspetta che gli stivali non si sentano più. Poi si mette davanti a Ginepra, e fruga nella giacca.'),
    found('w10',
      [N('Le mette in mano una carta piegata in quattro. «La nonna ha detto di dartela il giorno che smettevi di portare tutto da sola. Cominciavo a pensare che non arrivasse mai.»'),
        ginepra('E tu te la sei tenuta in tasca due anni, senza dirmi niente! Tieni, guardala tu per prima, che io in questo momento ci vedo male.')],
      [N('Le mostra la mano vuota. «La nonna mi aveva lasciato una carta per te, da darti il giorno che smettevi di portare tutto da sola. L\'ho persa nell\'erba alta, l\'inverno scorso, e non avevo il coraggio di dirtelo.»'),
        ginepra('L\'hai persa anche tu? Ah ah, allora è di famiglia! Ce l\'ha lei, scemo, ce l\'ha avuta in borsa tutto il tempo. Fagliela vedere.')]),
    card('w10'),
    ginepra('Dieci bastoni, e se li tiene abbracciati davanti alla faccia, così non vede nemmeno che il paese è lì a due passi. Ieri notte ero io, con la legna.'),
    ginepra('Il Dieci vuol dire che porti troppo. Un poco è roba tua, e un poco te la sei caricata da sola. Quando finiva questa storia, mia nonna mi chiedeva sempre: «E se ne posasse due?»'),
    play({ q: 'Una figlia bada alla madre, ai campi e a tre fratelli piccoli, e a tutti risponde che va benissimo. Quale carta le giri?', cards: ['w09', 'w10', 'w07'], right: 'w10',
      why: { w09: 'Quello è stanco perché ha combattuto, e sta di guardia. Lei invece ha le braccia piene: cerca chi non riesce più a vedere la strada.', w07: 'Quello difende il suo posto, e sa benissimo contro chi. A lei non la attacca nessuno, è soltanto che non posa mai niente.' },
      ok: 'Il Dieci. E poi non le dico che è brava, che glielo dicono già tutti: le chiedo che cosa posa per primo.' }),
    ginepra('Lo dico ai miei fratelli adesso, prima che mi passi il coraggio. Tu resta lì, dove ti vedo.'),
    N('Glielo dice, in tre frasi. I quattro restano zitti, e poi il più grande si gratta la testa: «Io delle figure non ne ho mai saputa nemmeno mezza», dice, e Ginepra scoppia a ridere e a piangere insieme.'),
    diary('Abbiamo fatto la guardia alla tettoia fino all\'alba, e Ginepra ha posato un peso che portava da ottobre. Sette, Otto, Nove e Dieci: difendere, correre, resistere, posare.'),
    flag('deck.w3.4'),
    open('deck.end', 'w3'),
  ],

  // ---- 4. quelli intorno al fuoco: Fante, Cavaliere, Regina, Re ------------------------------------
  'deck.w4.1': [
    ...begin('w4', 'Mancano soltanto le ultime quattro, quelle con la gente. Mia nonna diceva che le figure non sono cose che ti succedono: sono persone, e prima o poi le incontri tutte.', 'Allora andiamo a conoscerle.'),
    ginepra('La prima è un ragazzo che parla con il suo bastone. Gli è spuntata una foglia in cima, e lui è così contento che lo deve dire a qualcuno, e l\'unico che c\'è lì è il bastone.'),
    ginepra('Questa me la raccontò una notte sola, e me la ricordo bene, perché avevo dodici anni ed ero appena uscita dalla tana. Ci ero entrata per una scommessa, al buio, da sola.'),
    choice(
      o('E la scommessa l\'avevi vinta?', { esplora: 1 }, [
        ginepra('Vinta! Avevo le ginocchia sbucciate e i denti che battevano, ma vinta. A casa hanno riso tutti, tranne una.'),
      ]),
      o('Dovevi avere una gran paura.', { guida: 1 }, [
        ginepra('Io? Nessuna. Cioè, tantissima, ma questo lo dico soltanto a te.'),
      ]),
    ),
    ginepra('Lei non mi chiese niente. Mi mise in mano una carta e me la fece tenere finché smettevo di tremare. La mattina non c\'era più, e io ho sempre creduto di averla sognata. Vieni, andiamo alla tana.'),
    flag('deck.w4.1'),
  ],
  'deck.w4.2': [
    N('Accanto all\'imboccatura della tana c\'è una pietra piatta, e sulla pietra una stella incisa con il coltello, di quelle che fanno i bambini, con una punta di troppo.'),
    ginepra('La stella non l\'ho fatta io. L\'ha fatta lei, il giorno dopo. È venuta fin quassù con la sua schiena, da sola, per farmi un segno, e io passavo di qui tutti gli anni e non ci ho mai guardato sotto.'),
    found('w11',
      [N('Sotto la pietra c\'è la scatola di latta. La carta è segnata da un lato, come se l\'avesse stretta per ore una mano molto più piccola della tua.')],
      [N('Sotto la pietra la scatola è vuota. Allora guardi meglio quella che avevi trovato nell\'erba, e soltanto adesso ti accorgi che è segnata da un lato, come se l\'avesse stretta per ore una mano piccola.')]),
    card('w11'),
    ginepra('È lui. Guarda la foglia in cima, e la faccia che fa! È quello che arriva di corsa con le guance rosse a darti una notizia, e non gli importa se è piccola, perché per lui è enorme.'),
    ginepra('Il Fante può essere una persona giovane, oppure la parte di te che si entusiasma ancora. Mia nonna me lo mise in mano quella notte. Io tremavo, e lei vedeva questo qui.'),
    ginepra('Adesso però basta, che se piango anche oggi mi restano gli occhi così. Il secondo è facile: è quello con il cavallo che s\'impenna, e la sua storia cominciava sempre con «Questo non sa stare seduto».'),
    choice(
      o('E mentre lo diceva guardava te, immagino.', { tono: -1 }, [
        ginepra('Me e il fratello con la barba, a turno. Una volta ci ha legati alla panca con il grembiule, e siamo andati a spasso con la panca.'),
      ]),
      o('Scommetto che l\'ha nascosta dove andavi più veloce.', { esplora: 1 }, [
        ginepra('Lo vedi che cominci a pensare come lei? Un poco mi fai paura.'),
      ]),
    ),
    ginepra('La fonte! Dalla tana alla fonte facevo la corsa contro tutti e quattro, e vincevo io. Prendi la scopa: chi arriva per ultima porta la legna per una settimana. Via!'),
    flag('deck.w4.2'),
  ],
  'deck.w4.3': [
    N('Ginepra è arrivata prima, ma è arrivata dentro la fonte. Ne esce con l\'acqua alle ginocchia, la scopa in una mano e l\'altra alzata in segno di vittoria.'),
    choice(
      o('Hai vinto tu. Come si frena, però, non te l\'ha spiegato nessuno.', { tono: -1 }, [
        ginepra('Malva me l\'ha spiegato, ma ero già partita. È sempre lì il mio problema, che le spiegazioni arrivano dopo.'),
      ]),
      o('Le tendo la mano, e per tirarla fuori mi bagno anch\'io.', { tono: 1 }, [
        ginepra('Adesso siamo pari! Se ci vede Ortica ci mette ad asciugare appese al trave, insieme alla menta.'),
      ]),
    ),
    found('w12',
      [N('Cadendo ha smosso i sassi del fondo, e in mezzo ai sassi brilla qualcosa. È la scatola di latta, sigillata tutta intorno con la cera, e dentro la carta è asciutta come il giorno in cui ce l\'hanno messa.')],
      [N('Cadendo ha smosso i sassi del fondo, e in mezzo ai sassi brilla qualcosa. È la scatola di latta, sigillata con la cera, e dentro ci sono soltanto due grani di sabbia. La carta l\'avevi già tu.')]),
    card('w12'),
    ginepra('Non sa stare seduto, appunto! Il cavallo sta già partendo, e lui non guarda nemmeno da che parte. Però ammettilo, è il più bello di tutti.'),
    ginepra('Il Cavaliere si accende e va. Se ti serve qualcuno che cominci, chiama lui. Se ti serve qualcuno che finisca, mia nonna diceva di controllare prima se è ancora in casa.'),
    play({ q: 'Un ragazzo ha chiesto di sposarlo a una che conosce da tre giorni, e ha già sellato il cavallo per andare dal pastore. Chi è dei due?', cards: ['w11', 'w12'], right: 'w12',
      why: { w11: 'Quello si è fermato a guardare la fogliolina, ed è contento così. Questo la fogliolina l\'ha già persa per strada, e non se n\'è accorto.' },
      ok: 'Il Cavaliere! E a lei consiglierei di farlo galoppare intorno alla casa almeno una settimana, prima di rispondere.' }),
    ginepra('La terza storia non la raccontava mai intera. Diceva soltanto che c\'era una donna seduta al caldo, con un girasole in mano e un gatto nero davanti ai piedi, e che da lei ci andavano tutti.'),
    ginepra('Io credo di sapere chi era. Vieni con me al cimitero? È da un pezzo che dovevo passare a trovarla, e non ci andavo.'),
    flag('deck.w4.3'),
  ],
  'deck.w4.4': [
    N('La tomba della nonna di Ginepra è l\'ultima della fila. Al posto della pietra c\'è una tavola di legno, e invece del nome i fratelli ci hanno inciso un girasole, un poco storto.'),
    ginepra('È morta a febbraio, due inverni fa. Dopo, le carte le ho chieste a tutti: al pozzo, a Ortica, perfino al merlo. A lei qui non sono mai venuta a chiedere niente, perché mi vergognavo.'),
    choice(
      o('Mi allontano di qualche passo, così può parlarle.', { parola: -1 }, [
        N('Da dove sei non senti le parole, soltanto il tono. A un certo punto senti anche che ride, e che non è la risata di quando ha paura.'),
      ]),
      o('Racconto io alla nonna della sedia, e di chi ci voleva mettere il tetto.', { parola: 1 }, [
        N('Racconti dei quattro fratelli e dei pali per aria, e Ginepra ti corregge ogni due parole. Alla fine parla soltanto lei, seduta per terra, come si parla a una che sta ai fornelli.'),
      ], { trust: { ginepra: 1 } }),
    ),
    IF({ power: 'cat' }, [N('Tartufo, che non si avvicina mai a nessuno senza una ragione, va a sedersi davanti alla tavola di legno. Si mette dritto, con la coda intorno ai piedi, come se qualcuno gli stesse facendo il ritratto.')]),
    found('w13',
      [N('Dietro la tavola, all\'asciutto, c\'è l\'ultima scatola di latta. Ginepra dice che deve averla messa lì il fratello che tace, il giorno del funerale, perché gliel\'aveva chiesto lei.')],
      [N('Dietro la tavola, all\'asciutto, c\'è l\'ultima scatola di latta, e dentro c\'è soltanto un petalo secco, giallo. Ginepra se lo mette nel guanto, e ti fa segno di tirare fuori la carta.')]),
    card('w13'),
    ginepra('È lei. La sedia, il girasole, il gatto. In cucina da noi c\'era sempre pieno di gente, e lei non chiamava nessuno: stava lì, calda, e la gente arrivava.'),
    ginepra('La Regina è una così, allegra e sicura, che sa chi è e non ha bisogno di alzare la voce. Oppure ti dice che adesso tocca a te, e allora siediti bene.'),
    IF({ power: 'cat' }, [cat('(Il gatto del disegno sta seduto meglio di me, e ammetterlo mi costa. Di profilo però vinco io.)')]),
    ginepra('Manca il Re. Quella storia la lasciava sempre a metà: «Il Re è quello che dice andiamo, e gli altri vanno.» E poi diceva che lei, uno così, non l\'aveva ancora incontrato.'),
    ginepra('Torniamo alla tettoia. Un\'idea di dove cercarlo non ce l\'ho, ma ho fame, e a stomaco pieno di solito mi viene.'),
    flag('deck.w4.4'),
  ],
  'deck.w4.5': [
    N('Sotto la tettoia c\'è qualcuno, e non è un fratello. È il conestabile della piazza, in piedi vicino alla sedia, con il cappello in mano. Ginepra si ferma così di colpo che le vai addosso.'),
    found('w14',
      [cop('Non sono qui per la tettoia. A ottobre, quando vi ho preso il mazzo, questa mi è rimasta in tasca. Al deposito non l\'ho mai portata, e non saprei dirvi perché.')],
      [cop('Non sono qui per la tettoia. A ottobre, quando vi ho preso il mazzo, una carta mi è rimasta in tasca. L\'ho persa nell\'erba quella sera stessa, tornando a casa, e vedo che qualcuno l\'ha trovata.')]),
    N('Il conestabile guarda la figura, poi guarda Ginepra, e per un momento siete di nuovo tutti a ottobre. «Allora, ragazza», dice piano. «Questo chi è?»'),
    IF({ notFlag: 'deck.w3.3' }, [ginepra('A ottobre mi chiese i nomi delle figure, così, uguale. Io non ne sapevo nemmeno uno, e non l\'ho mai detto a nessuno.')]),
    choice(
      o('Le prendo la mano, e non dico niente.', { parola: -1 }, [
        N('Senti la mano di Ginepra che trema, e poi, un poco alla volta, che smette.'),
      ], { trust: { ginepra: 1 } }),
      o('«Diglielo come lo raccontava tua nonna.»', { parola: 1 }, [
        N('Ginepra prende fiato come prima di saltare la gora. Stavolta però, prima, guarda bene.'),
      ], { trust: { ginepra: 1 } }),
    ),
    ginepra('È il Re di Bastoni. È quello che dice andiamo, e gli altri vanno. Il suo bastone ha ancora le foglie, ai piedi ha una lucertola che non sta mai ferma, e lui guarda già dove vuole arrivare.'),
    N('«E le altre?» chiede il conestabile. Ginepra gliele dice tutte, dal ramo con le foglie al gatto della Regina, come si racconta una storia a un bambino. Non ne sbaglia nemmeno una, e non ride mai.'),
    cop('Ho una figlia della vostra età. La interrogo ogni sera, e ogni sera ho paura che non sappia rispondere. Le dirò che si imparano come storie.'),
    N('Si rimette il cappello e se ne va per il sentiero, senza voltarsi. Ginepra aspetta di non sentire più gli stivali, e poi si siede per terra, perché le gambe hanno deciso così.'),
    card('w14'),
    ginepra('Mia nonna diceva di non averlo mai incontrato, uno così. Però pensaci: chi è che ha detto andiamo, tutte le volte, da quando ti conosco? Chi è venuta a prendermi là sotto? Il Re non deve per forza avere la barba.'),
    choice(
      o('Io ho detto andiamo. Sei tu che sei venuta.', { tono: 1 }, [
        ginepra('E certo che sono venuta! È proprio quello che diceva lei: uno dice andiamo, e gli altri vanno. Vedi che la storia adesso ha una fine?'),
      ]),
      o('Per me tua nonna l\'aveva capito benissimo, chi sarebbe stato il Re.', { esplora: -1 }, [
        ginepra('Dici che parlava di me? Ma io sono quella che cade nella fonte. Cioè, anche i re ogni tanto cadranno nella fonte, no?'),
      ]),
    ),
    play({ q: 'Ultima domanda, e poi si mangia. C\'è da rimettere in piedi un mulino bruciato, e ci vuole qualcuno che convinca tutto il paese a venire. Chi chiami?', cards: ['w12', 'w14', 'w11', 'w13'], right: 'w14',
      why: { w12: 'Lui arriva per primo, ti sposta tre travi e poi sente dire di una corsa a Boston. Per tutto il paese ci vuole uno che resta.', w11: 'Lui è entusiasta, e corre a raccontarlo a tutti. Ma ti serve uno che poi dica a ognuno che cosa portare.', w13: 'Da lei verrebbero tutti a scaldarsi, e tornerebbero a casa contenti. Per farli lavorare ci vuole uno che dica andiamo.' },
      ok: 'Il Re! E per la zuppa chiami la Regina, per avvertire i vicini il Fante, e il Cavaliere lo tieni lontano dalle travi.' }),
    N('Mettete le carte in fila sulla sedia della nonna, e sono tutte e quattordici, dal ramo con le foglie al Re. Ginepra le guarda, le raccoglie, te le rimette in mano, e poi, per la prima volta, ci si siede lei.'),
    ginepra('È scomodissima! Come faceva a starci tutto il giorno? Dai, vieni vicino al fuoco e pensa a una domanda. Stasera le carte le leggo io.'),
    diary('Il seme dei Bastoni è di nuovo intero. Ginepra ha detto tutte le figure al conestabile che a ottobre le aveva preso il mazzo, e poi si è seduta sulla sedia di sua nonna.'),
    flag('deck.w4.5'),
    flag('deck.bastoni'),
    open('deck.end', 'w4'),
  ],
};
