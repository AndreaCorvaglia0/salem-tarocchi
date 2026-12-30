# Stato del lavoro (checkpoint)

Si aggiorna a ogni passo chiuso. **Per la revisione:** `notes/VERIFICA.md` (che cosa è verificato, che cosa no, i dubbi, voce per voce). Se una sessione si interrompe, la prossima riparte da qui: legge questa
pagina, `git log --oneline -15`, `git status`, e riprende dal primo punto non chiuso.

Ordine deciso da Andrea il 18 novembre, 00:29: «fai tutto uno dietro l'altro senza fermarti», con checkpoint.

## Ultimo passo (30 dicembre 2026)

**Il mazzo diviso** (`notes/mazzo.md`): dopo il finale le streghe insegnano le carte piccole con storie di circa dieci minuti. Fatti i Bastoni
di Ginepra (quattro storie, 14 carte) e la storia dell'Eremita con Ortica. Da scrivere: Coppe (Ortica), Denari (Malva), Spade (Edera). Le voci dei testi
nuovi: dal 17 gennaio 2027 (crediti finiti). Corretto lungo la strada: le luci si spegnevano quando la strada passava dai rovi (cimitero); una persona
in diagonale non si poteva chiamare.

## Il passo prima (29 dicembre 2026)

La parte finale giocata due volte per intero da un giocatore automatico che cammina, con chiusure a metà scena: `notes/aiuto.md`.
Corretti: mondo congelato dopo una scena che cambia luogo, bambino che chiudeva il vicolo della porta nera, scene che partivano da una sola casella,
direzione del fuoco di Ginepra. Voci fermate quando si salta: `notes/voci.md`. Non provato: telefono vero, voci all'orecchio.

## Coda

| # | Lavoro | Stato | Dove guardare |
|---|---|---|---|
| 0 | Mappa: solo quello che lei sa + note dei luoghi | **fatto, pubblicato** (main 602c0df, gh-pages 2896b60) | `tests/knows-only.test.mjs` |
| 1 | Rito dell'incenso (`notes/rito/PROGETTO.md`) | **fatto, pubblicato** (main 3b8bc48, gh-pages 2704fe8); musiche provvisorie fino all'ascolto alla cieca: https://andreacorvaglia0.github.io/salem-tarocchi/ascolto/ ; codice → `node scripts/audio/ascolto-decode.mjs <codice>` | `notes/rito/costruzione.md`, `notes/rito/musica.md` |
| 2 | Promesse (BACKLOG 1.1–1.4) | **fatto, pubblicato** (main 7213183, gh-pages bdf2829). Debito: `progress.addTrust` dovrebbe chiamare `addBond` e `cond.js` leggere `bonds`, poi togliere la copia `trust` | schermate in `/home/claude/shots/promesse/` |
| 3 | Collezioni: pietre e sibilla | **fatto, pubblicato** (main 7a28077, gh-pages c3bf1a1) | `notes/collezioni.md`; **le 36 carte della sibilla già ritagliate e controllate** in `/home/claude/ext/sibilla/cards/01..36.jpg` (ordine giusto, foglio di prova `contact.jpg`) |
| 4 | Test dei lettori ingenui sul villaggio | **fatto** per Malva, biblioteca, bottega (correzione pubblicata: main 41ba213, gh-pages 1429248); quartieri da rifare con inquadratura migliore | `notes/village-test.md` |
| 5 | Libri in biblioteca: pagina di concetto + tre libri di prova | **scritto**, in attesa delle risposte di Andrea (6 domande in fondo a `notes/libri/CONCETTO.md`) | BACKLOG sezione 7 |
| 6 | Imparare meglio (BACKLOG 2) | **fatto, pubblicato** (main 95eec8b, gh-pages 500d95e) | |
| 7 | Sibilla: il gioco delle coppie (BACKLOG 3.0) | **fatto, pubblicato** (main 610b172, gh-pages 334528b) | |
| 8 | Interessi da strega: pagina di progetto | **approvata** (`lore/storia/decisioni/decisioni-2026-11-18.md`) |
| 9 | Interessi: prima fetta (Ortica, erbe, tre missioni) | **fatto, pubblicato** (main 6c4861e) |
| 10 | Libri: scaffale in biblioteca, primi cinque libri | **fatto, pubblicato** (main 0ee9952, gh-pages 0ef7d33). Mancano: i due libri della Lettrice (Court de Gébelin 1781, Waite 1911: scansione di Waite non trovata), gli altri del catalogo | BACKLOG sezione 6 |
| 11 | Pietre: immagini | **fatto, pubblicato** (main 809e9a6, gh-pages 5b8154a): eliotropio da Kurr 1859, sei pietre dipinte al computer |
| 12 | Interessi: pietre di Edera, missioni 1–3 + grado 1 | **fatto, pubblicato** (main 8ac1bb4, gh-pages 235f646). Da fare: missioni 4–6 (nella 6 il nome vero) |

## Riordino del vault (via libera di Andrea, 18/11 13:49) — piano in `notes/lore-grafo-PIANO.md`, radice `docs/MANIFESTO.md`

| Passo | Che cosa | Stato |
|---|---|---|
| V1a | Spostare le cartelle nelle tre zone, tipi `ricetta` e `concetto`, strumenti e riferimenti | **fatto, pubblicato** (main dd63c35): 744 file spostati, 654 test, check 0 errori |
| V1b | Visore: quattro viste con disposizione propria, legami con il nome, nodi famiglia, porte delle zone | **fatto, pubblicato** (main 950dee6, gh-pages f3c8bab). Secondo giro in corso: «Perché insegna» ordinato per legge, solo i legami di struttura a riposo, tre fasce in «Che cosa si impara», «Perché c'è» nella scheda (assorbe V5) |
| V2 | Undici schede `legge`; `legge` su principi/tecniche/ricette; due facce e `dinamica` sulle meccaniche; 8 tecniche, 1 principio, 7 meccaniche nuove; `_dinamiche` | **fatto** (main 96e59c6; 665 test in copia pulita; da pubblicare insieme al visore) |
| V3 | Il corso: `peso`, 19 concetti del nucleo che mancavano, `concetti` sugli obiettivi, posti dei concetti con test, `_sei-voci` | **fatto, pubblicato** (main 0795a8c, gh-pages b08f355; 687 test) |
| V4 | Un verso solo; `ambito`; `concetti` sulle meccaniche; `_sei-voci` più vera; `_matrice` generata | **fatto, pubblicato** (main 6f4392f + matrice; 702 test). Resta: 41 schede generali su 80 parlano ancora di Salem (elenco in `lore.mjs check`) |
| V5 | «Perché c'è», legami di struttura, rifinitura del visore | **fatto, pubblicato** (main 5f11403, gh-pages 2d8f001; 706 test). Deboli: «Tutto» stretta sul telefono; con la scheda aperta il disegno è piccolo |
| V6 | Prova: copiare il metodo generale in Mnemopolis | da fare (chiedere ad Andrea prima di toccare la repo di Mnemopolis) |

**Riordino del vault: chiuso fino a V5 (18/11, pomeriggio).** Resta V6 (prova su Mnemopolis: serve il via di
Andrea) e, quando si fa, la riscrittura delle 41 schede generali che parlano ancora di Salem. In attesa di
Andrea: conferma della legge 11; la musica dell'aria durante la lettura; i buchi di `lore/corso/_sei-voci.md`
(stese e segni senza corpo né motivo, pietre senza ritorno) come idee di gioco.

## Da dove ripartire (scritto il 18/11 alle 10:55, token quasi finiti)

Tutto è committato e pubblicato fino a main 8ac1bb4 / gh-pages 235f646; nessun agente in corso.
Ordine proposto, a pezzi piccoli e paralleli (due agenti, cartelle separate):
1. Interessi: prima fetta di Malva (fumi e sacchetti, 3 missioni), riusando la macchina di Ortica/Edera.
2. Interessi: Edera missioni 4–6 (nella 6 il nome vero, deciso da Andrea).
3. Ortica missioni 4–6; poi Ginepra (il banco dell'ambulante con un nome: deciso).
4. I due libri della Lettrice (Court de Gébelin 1781; Waite 1911, scansione da trovare).
5. Debiti piccoli (sotto).
Prima di tutto: far rileggere `notes/VERIFICA.md` (revisione con Fable chiesta da Andrea).

## Dopo la coda (in attesa di Andrea)

- Ascolto alla cieca del rito: codici da decodificare con `node scripts/audio/ascolto-decode.mjs`.
- Debiti piccoli: `addTrust`→`addBond` e `cond.js` su `bonds`; pietre disegnate da sostituire con tavole;
  opzioni sbagliate nelle letture ai clienti prese dalla stessa stesa; quartiere basso da rifotografare.

## Regole del giro

- Pubblicare solo se nella copia pulita i test danno `# fail 0` (controllarlo con `grep -q '^# fail 0'`, non solo stamparlo: il 18/11 un test fallito non ha fermato la pubblicazione).
- Pubblicare solo da una copia pulita di main (`git worktree add /home/claude/wt HEAD`, link a node_modules,
  `npm test`, `sh scripts/deploy.sh` dalla copia), così i file a metà di un agente non vanno online.
- Al massimo due agenti insieme, cartelle separate; il capofila guarda le schermate, testa, committa, pubblica.
- Dopo ogni punto: aggiornare questa tabella, committare, e scrivere ad Andrea due righe.
- Mai: aggiornare l'artefatto Claude; aggirare blocchi di rete (Wikimedia 429: una richiesta alla volta).
- A ogni lavoro chiuso: aggiornare anche `notes/VERIFICA.md`.
- Escludere sempre `scripts/fetch-old-cards.py` dai commit.
