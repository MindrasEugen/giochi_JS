# Tappa 42 — Lingue: Arcade

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi della categoria **Arcade**: gli 8 giochi (Serpente, Mattoncini, Ping pong, Volo, Labirinto, Invasione, Meteore, Blocchi).

Attività e verifica sono le stesse della [Tappa 38](56-tappa-38-lingue-classici-logica.md), applicate a questi giochi.

## Attività

- [x] Testi di ogni gioco con `data-t` e `Lingua.t()`, file `<gioco>/testi.js` nelle 5 lingue.
- [x] Ritocchi CSS per tedesco e rumeno, solo se servono (codex-worker).

## Come verificare

Come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md): `pnpm check` verde, partite di prova in almeno 2 lingue, script che cerca chiavi mancanti e testi italiani rimasti, screenshot a 375px in tedesco e rumeno.

## Esito

- **8 file nuovi `<gioco>/testi.js`** (Serpente, Mattoncini, Ping pong, Volo, Labirinto, Invasione, Meteore, Blocchi): titoli, regole e comandi, pulsanti sullo schermo, istruzioni (tastiera e gesti), voci del tabellone, messaggi di fine partita con i plurali e le scritte disegnate sul campo (Servizio…, Prossimo, Ondata 3 in arrivo…).
- **Chiavi comuni** in `js/testi-comuni.js`: `arcade.pagina.*` (tabellone, record, comandi touch, frecce, pausa) e voci usate da più giochi (`arcade.punti`, `arcade.vite`, `arcade.livello`, `arcade.ondata`, `arcade.pareggio`, `arcade.vincePunteggio`).
- **HTML:** `data-t` messi dallo script di confronto, saltando gli elementi che riscrive il JavaScript (tabellone, avviso, pulsante Gioca). Corretto l'italiano «Giu» in «Giù» (Serpente, Ping pong); nel Serpente le etichette per i lettori di schermo dicono «Sinistra» e «Destra» per intero, non «Sin.» e «Des.».
- **JavaScript:** gli 8 `main.js` usano `Lingua.t()` e `Lingua.plurale()`; `js/test-arcade-pagine.js` carica anche il `testi.js` del gioco, come la pagina.
- **Verifiche:**
  - `pnpm check`: 0 controlli falliti; 1532 chiavi in 47 file presenti in tutte le 5 lingue; ogni chiave dei nuovi file è usata nell'HTML o nel JavaScript.
  - Chrome headless: 40 pagine (8 giochi × 5 lingue) senza avvisi in console; uguali all'italiano solo nomi delle lingue, «Computer» e «Meteore» in tedesco. In ogni lingua provati Gioca e Pausa: tabellone, avviso e istruzioni tradotti.
  - 16 screenshot a 375px in tedesco e rumeno: nessuno scorrimento, nessun testo tagliato. Nessun ritocco CSS.

## Decisioni prese

- Le scritte disegnate nel canvas si traducono con `Lingua.t()` come il resto: la lingua è fissa per tutta la pagina (cambiarla la ricarica).

## Problemi aperti

- Le partite fino alla fine sono state provate dai test (in italiano); i messaggi finali nelle altre lingue letti nei file dei testi.
