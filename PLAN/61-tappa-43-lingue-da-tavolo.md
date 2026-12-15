# Tappa 43 — Lingue: Da tavolo

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi della categoria **Da tavolo**: i 6 giochi (Tris, Dama, Scacchi, Filetto, Ludo, Battaglia navale).

Attività e verifica sono le stesse della [Tappa 38](56-tappa-38-lingue-classici-logica.md), applicate a questi giochi.

Negli Scacchi: nomi dei pezzi e notazione nelle lingue che li hanno diversi (in tedesco il cavallo è S, Springer).

## Attività

- [x] Testi di ogni gioco con `data-t` e `Lingua.t()`, file `<gioco>/testi.js` nelle 5 lingue.
- [x] Ritocchi CSS per tedesco e rumeno, solo se servono (codex-worker).

## Come verificare

Come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md): `pnpm check` verde, partite di prova in almeno 2 lingue, script che cerca chiavi mancanti e testi italiani rimasti, screenshot a 375px in tedesco e rumeno.

## Esito

- **6 file nuovi `<gioco>/testi.js`** (Tris, Dama, Scacchi, Filetto, Ludo, Battaglia navale): titoli, sottotitoli, regole, opzioni, messaggi di turno e di fine partita, etichette per i lettori di schermo (case, pedine, pezzi).
- **Chiavi comuni** in `js/testi-comuni.js`: `tavolo.pagina.*` (modalità, difficoltà, nomi, nuova partita, regole) e `tavolo.*` (il computer sta pensando, hai vinto, tocca a te, puoi muovere qui).
- **Scacchi:** nomi dei pezzi con il colore accordato in ogni lingua (`scacchi.pezzo.Kw`…) e notazione delle mosse con le iniziali di ogni lingua (`scacchi.lettere`): it R D T A C, en K Q R B N, fr R D T F C, ro R D T N C, de K D T L S. Provato nel browser: il cavallo in f3 si scrive Cf3, Nf3, Cf3, Cf3, Sf3.
- **Battaglia navale:** il motore chiama le navi con il nome italiano (lo controllano i test); la pagina lo traduce con due chiavi per nave, il nome da solo e il nome con l'articolo («metti la portaerei», «setze den Flugzeugträger»).
- **Corretti tre errori dell'italiano** nati dalle frasi composte: «pedina bianco» (Filetto), «metti la incrociatore» e «Incrociatore affondata» (Battaglia navale).
- **Test:** `scacchi/test-immagini.js` carica anche lingua e testi, come la pagina. `mercante/test-pagina.js` (Tappa 39) falliva a volte: se vince «Tu» il messaggio è «Hai vinto», ora accettato.
- **Verifiche:**
  - `pnpm check`: 1762 chiavi in 53 file presenti in tutte le 5 lingue; test dei motori e delle pagine passati (il Mercante ripetuto 6 volte).
  - Chrome headless: 30 pagine (6 giochi × 5 lingue) senza avvisi in console né scorrimento orizzontale a 375px; uguali all'italiano solo parole giuste anche nell'altra lingua (fr «Facile», «Difficile»; ro «Verde», «mare»; «Computer»). Provati un'azione per gioco (cella del Tris, dado del Ludo, flotta a caso) e una mossa negli Scacchi in tutte le lingue.
  - 12 screenshot a 375px in tedesco e rumeno: nessun testo fuori schermo. Nessun ritocco CSS.

## Decisioni prese

- Le frasi con un nome dentro usano una chiave per ogni caso (pezzo e colore, nave con articolo, pedina del Ludo per colore) invece di comporre le parole: così ogni lingua accorda genere e caso come serve.
- Frasi diverse a 1 e a 2 giocatori con le varianti `.tu` già usate dai giochi di carte (Filetto: «Tocca a te: …» invece di «Tocca a Tu: …»).

## Problemi aperti

- Ludo a 375px in rumeno: «Albastru» nel tabellone si accorcia in «Alba…» con i puntini, come le altre etichette lunghe della tavola compatta (Tappa 25). Il colore del riquadro resta chiaro.
