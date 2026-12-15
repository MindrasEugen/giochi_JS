# Tappa 37 — Lingue: parti comuni dei giochi

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre i testi che stanno nei file condivisi di `js/` e che compaiono in molti giochi, e mettere il selettore nel pannello di ogni gioco. Dopo questa tappa ogni gioco ha già il selettore e le parti comuni tradotte; i testi propri del gioco arrivano nelle Tappe 38–43.

## Attività

- [x] `js/tavola.js`: barra, pannello, schermo intero; avvia la traduzione della pagina prima di leggere il titolo e chiede conferma prima di cambiare lingua.
- [x] `js/giocatori.js`: nomi predefiniti («Giocatore 1» → «Player 1»…), finestre dei 2 giocatori.
- [x] `js/arcade-pagina.js`: Gioca, Pausa, Riprendi, fine partita, pulsanti sullo schermo (`js/arcade.js` non ha testi da mostrare).
- [x] `js/carte.js`, `js/mazzo.js`, `js/carte-italiane-pagina.js`: nomi delle carte, semi e valori, testi di presa e conteggio, con i plurali (`js/prese-italiane.js` ha solo un errore per gli sviluppatori, resta in italiano).
- [x] `js/solitario-pagina.js`, `js/solitario-aiuto.js`: suggerimenti, «nessuna mossa utile», vittoria.
- [x] `js/ramino.js`, `js/ramino-pagina.js`, `js/combinazioni.js`: errori delle regole, pulsanti, cronaca, nome del jolly.
- [x] `js/indietro.js`: controllato, non mostra testi (non c'era niente da tradurre).
- [x] Script, segnaposto del selettore e link «← Tutti i giochi» tradotto in tutte le 52 pagine (con uno script, controllato a mano su Tris e Scopa).
- [x] CSS del selettore nelle pagine dei giochi (codex-worker).

## Come verificare

1. `pnpm check` verde (test esistenti compresi: le parti comuni sono usate da molti giochi).
2. In 3 giochi diversi (una carta italiana, un solitario, un arcade): pannello e messaggi comuni nelle 5 lingue.
3. Telefono (375px): il selettore nel pannello non sposta né taglia gli altri controlli.

## Esito

- **Testi:** nuovo `js/testi-carte.js` (nomi delle carte, mazzo italiano, solitari, ramino e scala 40) e circa 36 chiavi nuove in `js/testi-comuni.js` (barra e pannello, giocatori, arcade): 330 chiavi in tutto, presenti nelle 5 lingue (`scripts/check-lingue.js`).
- **File condivisi** passati a `Lingua.t` / `Lingua.plurale`: `tavola.js`, `giocatori.js`, `arcade-pagina.js`, `mazzo.js`, `carte.js`, `carte-italiane-pagina.js`, `solitario-pagina.js`, `solitario-aiuto.js`, `ramino.js`, `ramino-pagina.js`, `combinazioni.js`. In italiano i testi restano identici a prima (i test esistenti passano senza cambiare le attese).
- **52 pagine:** `lingua.js` e `testi-comuni.js` prima di `tavola.js` (più `testi-carte.js` nei 28 giochi di carte), link «← Tutti i giochi» tradotto e segnaposto del selettore con `data-pannello`; anche `anteprima-componenti.html`.
- **`js/lingua.js`:** `avvia()` si può chiamare più volte, parte da sola al caricamento della pagina, si può usare con `require` nei test.
- **Test:** nuovo `scripts/lingua-node.js` (Lingua in italiano per i test con `require`); `scripts/dom-minimo.js` carica da solo i file delle lingue (`ambiente({ lingua: 'en' })` per un'altra lingua); nuovi test sui nomi delle carte in inglese, tedesco e italiano, sui plurali del rumeno e sui nomi predefiniti tradotti.
- **CSS (codex-worker):** in `css/tavola.css`, da 600px il selettore va sulla riga del link, a destra.
- **Verifiche:** `pnpm check` verde (62 suite, 0 controlli falliti). In Chrome:
  - Scopa, Klondike e Serpente in it, en e ro a 375 e 1280px: barra e link tradotti, nessun errore in console.
  - Sul telefono il selettore sta in cima al pannello (87×44, niente di tagliato).
  - Scopa, Tris, Sette e mezzo, Puzzle scorrevole e Impiccato a 600 e 1280px: link e selettore alla stessa altezza, selettore a destra, nessuno scorrimento orizzontale.
  - Cambio di lingua in Klondike: con «Annulla» resta l'italiano e il menu torna su «Italiano»; con «OK» la pagina si ricarica in francese.

## Decisioni prese

- **Conferma prima di cambiare lingua in tutti i giochi** (finestra `confirm` del browser, impostata da `tavola.js`), come previsto dall'ADR 0017: la ricarica fa ricominciare la partita. Il controllo è uguale per tutti i giochi, invece di uno per gioco che sappia se c'è una partita in corso: più semplice, a costo di una domanda in più a partita appena iniziata.
- **Semi del mazzo italiano tradotti** (Coins/Cups/Swords/Batons, Deniers/Coupes/Épées/Bâtons, Monede/Cupe/Spade/Bâte, Münze/Kelch/Schwert/Stab), come fanno le edizioni straniere. In tedesco il nome della carta segue l'uso tedesco: «Herz-Dame», «Kelch-Reiter».
- **Nomi predefiniti tradotti:** un «Giocatore 1» salvato in italiano si mostra «Player 1» in inglese; i nomi scritti da chi gioca restano come sono.
- **Testi per sviluppatori** (errori come «Variante non supportata.») restano in italiano: non li vede chi gioca.

## Problemi aperti

- I testi propri di ogni gioco (titoli, regole, modalità, messaggi dei singoli `main.js`) sono ancora in italiano: arrivano nelle Tappe 38–43. Per ora una pagina in inglese ha barra, pannello e parti comuni in inglese e il resto in italiano.
- Le traduzioni andrebbero rilette da una persona madrelingua (vale per tutte le tappe delle lingue).
