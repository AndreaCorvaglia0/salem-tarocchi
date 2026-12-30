# Il mazzo diviso: le storie dopo il finale

Dopo il finale le quattro streghe insegnano le 56 carte piccole, un seme per ciascuna, con storie giocabili di circa dieci
minuti. Ogni carta si trova o si riceve dentro la storia, per forza, e viene spiegata da quello che succede intorno.

## Perché quattro semi
Dieci anni fa, quando cominciarono gli Esami, le streghe divisero le carte piccole del mazzo comune: così nessuna ne aveva
abbastanza da farsi condannare. Quando sentivano gli stivali ne lasciavano cadere nell'erba alta, e per questo se ne trovano in
giro. Una carta senza la sua storia è cartoncino dipinto: ecco perché ha senso ascoltare anche quelle che si hanno già.

| Seme | Chi | Di che cosa parlano le sue storie | Stato |
|---|---|---|---|
| Bastoni | Ginepra | le storie della sera di sua nonna, i quattro fratelli, il podere | fatto (w1-w4) |
| Coppe | Ortica | da scrivere | «non me le ha ancora raccontate» |
| Denari | Malva | da scrivere | idem |
| Spade | Edera | da scrivere | idem |
| L'Eremita (m09) | Ortica | la carta grande che si può saltare senza accorgersene | fatto (h1) |

## Nuova o già mia
- **Nuova**: la storia contiene almeno una carta che manca. Etichetta d'oro piena («due carte nuove, e una che ho già»), carte
  coperte con il punto di domanda, pulsante rosso «Seguila». Il gioco segue da solo la prossima storia nuova.
- **Già mia**: tutte le carte sono sue. Etichetta a matita «Queste carte le ho già», figure scoperte, pulsante «Ascoltala». Il
  gioco non ce la manda mai: la sceglie lei dalla pagina, sapendolo.
- La stessa distinzione torna nella schermata del titolo, quando la carta esce («Questa è già mia») e alla fine.
- Una storia cominciata si finisce, anche se nel frattempo le carte si sono trovate per terra.
- Più avanti nello stesso seme si va quando prima non resta niente di nuovo.

## Dove sta
`src/data/deck/missions.js` le storie e le tappe · `bastoni.js`, `eremita.js` le scene · `src/story/deck.js` le regole (pure) ·
`src/glue/deck.js` i servizi `deck.*`, il passo `deck`, le persone · `src/ui/deck.js` le schermate · `src/ui/minors.js` la pagina
«Il mazzo diviso» (grimorio, Carte, prima voce; e «Io», sotto «Adesso») · `tests/deck.test.mjs`.

Il salvataggio: una tappa è una bandierina `deck.<storia>.<tappa>`, messa a fine scena; `world.deck = { pick, got }`. Si riparte da
qualunque tappa. Chi aveva già finito passa da `post.minors` a `deck` all'apertura.

## Aggiungere un seme
1. Storie e tappe in `missions.js` (3-4 carte, 4-5 tappe, posti diversi del mondo); togliere `later` dal suo `KEEPERS`.
2. Le scene in un file nuovo con gli aiutanti di `bastoni.js`: `deck.begin` nella prima, `deck.card` per ogni carta con le parole
   per chi ce l'ha e per chi no (`lacks`), una domandina, `deck.end` nell'ultima, la bandierina in fondo.
3. `Object.assign(SCRIPTS, …)` in `src/glue/deck.js`; `npm test`; il bot:
   `node scripts/playthrough.mjs --from post --walk [--reload] [--own none|all] --only first|last`.
4. Le voci: come per il resto (`scripts/voice`), dal 17 gennaio 2027 ci sono di nuovo crediti.

## Verificato (30 dicembre 2026)
Un giocatore automatico che cammina ha fatto tutto il capitolo con parte dei Bastoni in borsa (prime risposte), e senza nessuna carta piccola
(ultime risposte, chiudendo e riaprendo a metà di ogni scena); con tutte le carte in borsa, in due pezzi. Schermate guardate: titolo, carta già
mia, domanda, ordine, pagina «Il mazzo diviso», tettoia. Non provato: telefono vero; la durata è stimata (dieci minuti a storia, a leggere).
Se il gioco si chiude a metà di una scena la scena ricomincia, e la bandierina `got.<carta>` le fa dire le parole giuste (la carta è di stasera,
non trovata nell'erba).
