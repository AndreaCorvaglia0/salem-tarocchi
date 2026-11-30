> **30 Nov, after merge:** the advent calendar shipped is the one from 23 Nov (`data/avvento.js`, `ui/avvento.js`, «Il calendario» at the threshold, 25 bags with photos and Andrea's pages). The 24-door calendar described below under B was built in parallel and dropped at the merge; the grimoire link and the snow/Christmas lines stay. Words for days 1-10 are in `data/avvento.js`; days 11-25 stay closed until their word is filled in.

# Natale e letture più leggere (30 novembre, richiesta di Andrea)

Andrea: «alleggerisci le letture rimuovendo il preambolo e il rituale iniziale. Poi integra la parte dell'evento
speciale Natale: metti la neve e che ogni tanto nevica, qualche riferimento al Natale nelle conversazioni e poi lo
speciale calendario dell'avvento che tramite una parola d'ordine le fa avere info sul giorno; lavora sui primi
10 giorni».

## A. Letture più leggere

- **Il rito del fumo esce dalle letture** (per sé e ai clienti): niente schermata, niente riga dopo («Per questa
  domanda hai acceso…»), niente doni di salvia e mirra legati al numero di riti. Il codice resta (un interruttore
  in un posto solo, spento), così si può riaccendere; lo stato salvato non si tocca. La salvia «tua» di Ortica
  resta come oggetto/fatto della missione, senza effetto sulle letture.
- **Il preambolo esce:**
  - lettura per sé: niente discorso iniziale della Lettrice (quattro schermate); si parte dalla domanda;
  - lettura ai clienti: la schermata di saluto con «Mescolo» si fonde con la prima pesca: chi è e che cosa
    chiede restano visibili in cima, ma senza un tocco in più.
- Restano: la domanda, la stesa, «prova tu prima» (è il pezzo che insegna), la lettura, il diario.

## B. Natale (evento a data reale)

- **Quando:** dal 1° dicembre al 6 gennaio, secondo l'orologio del telefono. Il resto dell'anno non cambia niente.
- **Neve:** tutte le mappe all'aperto sono d'inverno con la neve a terra, qualunque sia il capitolo; ogni tanto
  (non sempre: a periodi, qualche minuto) nevica, leggera, senza coprire la lettura dello schermo e senza pesare
  sul telefono. Dentro le case si vede dalle finestre.
- **Natale nelle conversazioni:** poche righe, nella voce di ognuno, che compaiono nelle chiacchierate libere
  e in qualche frase di passaggio (non nelle scene della storia): Malva, Ortica, Edera, Ginepra, Tartufo, il
  bottegaio, il mugnaio, qualche passante. Salem è puritana e il Natale lì non si festeggiava: si gioca su
  questo (le streghe lo festeggiano a modo loro, il solstizio, la notte più lunga, una candela alla finestra).
  Una riga al giorno al massimo per persona, mai assillante.
- **Calendario dell'avvento:** una pagina nel grimorio (o sulla soglia, accanto alla luna), con 24 caselle;
  si aprono solo quelle dei giorni arrivati. Ogni casella chiede una **parola d'ordine**; quella giusta mostra
  l'**informazione del giorno**. Contenuti e parole d'ordine li dà Andrea: per ora i primi 10 giorni. Le
  caselle dei giorni passati restano apribili; una casella aperta resta aperta. Parola d'ordine: senza
  maiuscole, accenti e spazi in più. Nessun premio di gioco legato al calendario (è suo, fuori dal gioco).

## Da Andrea

Per ognuno dei giorni 1–10: la parola d'ordine e il testo (o la foto) che deve comparire. E come le arriva la
parola d'ordine.

## Come aggiungere un giorno al calendario (fatto il 30 novembre)

Il calendario è in `src/data/advent.js`, una riga per giorno: `{ day, hash, title, text, image?, link? }`.
I giorni 1–10 ci sono già con testi segnaposto e parola d'ordine provvisoria `DA-ANDREA-<giorno>`
(`placeholder: true`); i giorni 11–24 mancano e la loro casella dice «ancora chiusa» anche quando arriva la data.

1. Scegli la parola d'ordine e calcola il suo hash: `node scripts/advent-hash.mjs <parola>` (stampa la parola
   normalizzata, cioè minuscola, senza accenti e con gli spazi in ordine, e sotto l'hash). La parola non va
   scritta nel file: nel sito pubblicato si vede solo l'hash.
2. In `src/data/advent.js` metti l'hash in `hash`, il titolo in `title`, il testo in `text` (gli a capo restano),
   togli `placeholder: true` e il commento PLACEHOLDER.
3. Facoltativi: una foto in `public/advent/<giorno>.jpg` con `image: 'advent/<giorno>.jpg'`; un link `https://…`
   in `link` (si apre in un'altra scheda).
4. Per un giorno nuovo (11–24) aggiungi una riga con lo stesso formato.
5. `npm test` (tests/advent.test.mjs controlla formato, hash e link) e prova con `/?debug&today=2026-12-05`
   (sul sito pubblicato: `#today-2026-12-05`) per vedere il calendario come in quel giorno.

Le caselle aperte restano aperte (`state.advent`, per stagione: l'anno dopo si ricomincia chiuse). Nessun premio.
Il calendario si apre dalla ghirlanda sul tavolo della soglia e dal link in cima alla pagina «Io» del grimorio,
solo dal 1° dicembre al 6 gennaio.
