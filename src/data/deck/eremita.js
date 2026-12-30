// «La lanterna accesa»: the Hermit, for who has not found him in the deep wood (data/deck/missions.js h1). Ortica, who
// never stops talking, sends her to the one place where nobody does.
import { N, T, ortica, cat, o, choice, IF, xp, flag, diary, open } from '../story/h.js';
import { card, found } from './bastoni.js';

export const EREMITA = {
  'deck.h1.1': [
    ortica('Vieni, vieni, stavo parlando di te con la menta! Le carte grandi le hai tirate su quasi da sola, e te ne manca una che so io. Me ne dimentico ogni volta, e il merlo me lo rinfaccia.'),
    open('deck.begin', 'h1'),
    ortica('C\'era un vecchio che stava al villaggio, uno che sapeva un sacco di cose, e proprio per questo tutti gli chiedevano tutto. Il tetto, la febbre, la moglie. Una sera prese una lanterna e salì nel folto.'),
    ortica('Non era arrabbiato, sai? Disse che a forza di rispondere non sentiva più che cosa pensava lui. E io, che non sto zitta nemmeno quando dormo, l\'ho sempre trovata una cosa da matti.'),
    choice(
      o('E poi è tornato?', { esplora: 1 }, [
        ortica('Qualcuno dice di sì, di primavera, e che da allora parlava meno e lo ascoltavano di più. Qualcuno dice di no. Il merlo lo sa, ma su questo fa il misterioso.'),
      ]),
      o('Io lo capisco, quel vecchio.', { parola: -1 }, [
        ortica('Ecco, lo sapevo che lo dicevi. Tu hai la faccia di una che ogni tanto ha bisogno di una porta chiusa. Io di solito le porte le tengo aperte anche d\'inverno.'),
      ]),
    ),
    ortica('La lanterna è rimasta lassù, in alto a levante, dove la nebbia non si alza mai, e non si è mai spenta. Accanto c\'è la sua carta. Con il fiato che hai adesso, la nebbia ti lascia passare.'),
    ortica('Vacci senza di me, che io una volta ci sono andata, e dopo dieci minuti stavo litigando con una pigna. È un posto che funziona soltanto se nessuno parla.'),
    flag('deck.h1.1'),
  ],
  'deck.h1.2': [
    N('La lanterna è appesa a un ramo basso, e la fiamma dentro è piccola e ferma. Intorno la nebbia assorbe tutto: i passi, il vento, perfino il campanaccio delle capre laggiù al mulino.'),
    N('Non c\'è niente da fare, qui. Dopo un poco ti accorgi che il primo rumore che senti sei tu, che respiri.'),
    choice(
      o('Resto in silenzio, e aspetto di vedere che cosa mi viene in mente.', { parola: -1 }, [
        N('Per un po\' ti vengono in mente soltanto cose da fare. Poi finiscono, come finisce la gente al mercato quando fa sera, e sotto c\'è una cosa sola, che sapevi già.'),
      ]),
      o('Stacco la lanterna dal ramo, e provo a guardare più lontano.', { esplora: 1 }, [
        N('La alzi più che puoi, e la nebbia si illumina senza mostrare niente. Allora la abbassi, e vedi benissimo il prossimo passo, e soltanto quello.'),
      ]),
    ),
    found('m09',
      [N('La carta è sotto la lanterna, infilata nella corteccia, asciutta come se l\'avessero messa lì stamattina.')],
      [N('Sotto la lanterna, nella corteccia, c\'è il segno di una carta che ormai sta nella tua borsa. La tiri fuori, e la luce le va addosso come se la riconoscesse.')]),
    card('m09'),
    IF([{ birthCard: 'm09' }, { majorsMin: 22 }], [T('È la carta del mio segno, e per tutto questo tempo è stata quassù. Era l\'ultima, e forse non poteva essere altrimenti: è quella che si trova quando si smette di correre.')]),
    N('Il vecchio della figura non sta cercando la strada, perché la conosce. Tiene la lanterna all\'altezza degli occhi, e la luce gli basta per il passo che sta facendo.'),
    T('Vuol dire prendersi del tempo da soli, per sentire che cosa si pensa davvero. Non è chiudere fuori gli altri: è tornare da loro con qualcosa in mano.'),
    N('Quando capovolgi la carta il vecchio finisce a testa in giù, e la lanterna gli pende dalla mano come un peso. Così la solitudine è durata troppo, e non illumina più niente.'),
    T('Se Ortica fosse qui mi chiederebbe a chi la darei, questa carta.'),
    choice(
      { t: 'A chi ha appena litigato con tutti, e sbatte la porta.', then: [T('No, quello scappa. Il vecchio se n\'è andato piano, e la porta l\'ha lasciata accostata.')] },
      { t: 'A chi deve decidere una cosa importante, e continua a chiedere il parere di tutti.', ok: true, then: [T('A lui, sì. Ha già sentito tutti, e gli manca di sentire una persona sola.'), xp(5)] },
      { t: 'A chi sta per partire in viaggio con gli amici.', then: [T('No, a loro servono il pane e una mappa. Questa carta è per chi, per una volta, deve andarci senza compagnia.')] },
    ),
    IF({ power: 'cat' }, [cat('(Dieci minuti senza che nessuno parlasse. Io lo dico sempre che gli umani, quando si impegnano, sono quasi sopportabili.)')]),
    N('Prima di andare controlli l\'olio, e ne aggiungi un poco dal tuo. Non sai se il vecchio tornerà, ma la lanterna adesso ha di che aspettarlo.'),
    diary('Nel folto ho trovato L\'Eremita, accanto a una lanterna che non si spegne. È la carta di chi si ferma da solo per sentire che cosa pensa, e poi torna.'),
    flag('deck.h1.2'),
    open('deck.end', 'h1'),
  ],
};
