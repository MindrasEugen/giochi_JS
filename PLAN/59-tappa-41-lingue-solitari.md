# Tappa 41 — Lingue: Solitari

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi della categoria **Solitari**: i 10 giochi (Klondike, FreeCell, Spider, Piramide, Golf, TriPeaks, Yukon, Scorpione, Orologio, Le tredici).

Attività e verifica sono le stesse della [Tappa 38](56-tappa-38-lingue-classici-logica.md), applicate a questi giochi.

## Attività

- [x] Testi di ogni gioco con `data-t` e `Lingua.t()`, file `<gioco>/testi.js` nelle 5 lingue.
- [x] Ritocchi CSS per tedesco e rumeno, solo se servono (codex-worker).

## Come verificare

Come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md): `pnpm check` verde, partite di prova in almeno 2 lingue, script che cerca chiavi mancanti e testi italiani rimasti, screenshot a 375px in tedesco e rumeno.

## Esito

- **10 file nuovi `<gioco>/testi.js`** (Klondike, FreeCell, Spider, Piramide, Golf, TriPeaks, Yukon, Scorpione, Orologio, Le tredici): occhiello, titolo, sottotitolo, opzioni (pesca, semi), etichetta del tavolo, regole proprie del gioco e messaggi scritti dal JavaScript (riepilogo sotto il tempo, punteggio finale con i plurali, messaggio di benvenuto).
- **Chiavi comuni `solitario.pagina.*` in `js/testi-carte.js`:** pulsanti Annulla / Suggerimento / Completa, etichette per i lettori di schermo, le due regole uguali in quasi tutti i solitari («Come si gioca», «Bloccato?») e «Wikipedia (in inglese)» nelle fonti in inglese (in inglese diventa solo «Wikipedia»).
- **HTML:** `data-t` messi da uno script che confronta ogni testo italiano con le chiavi: nessun testo rimasto senza traduzione; `testi.js` caricato dopo `js/testi-carte.js`.
- **JavaScript:** i 10 `main.js` usano `Lingua.t()` e `Lingua.plurale()`; l'Orologio dice dove va la carta (fante, donna, centro o ora). L'errore dello Spider («riempi le colonne vuote») resta in italiano nel motore, per i test, e la pagina lo traduce con la nuova opzione `errori` di `js/solitario-pagina.js`.
- **Verifiche:**
  - `pnpm check`: 224 file, 62 suite, 0 controlli falliti; 1359 chiavi in 39 file presenti in tutte le 5 lingue.
  - Chrome headless (DevTools Protocol, estensione scollegata): 50 pagine (10 giochi × 5 lingue) senza avvisi in console; testi uguali all'italiano solo nomi dei giochi, nomi delle lingue e titoli delle fonti. In ogni lingua provati Suggerimento e un tocco sul mazzo: messaggi e riepilogo tradotti. Errore dello Spider provato in tedesco e rumeno.
  - 20 screenshot a 375px in tedesco e rumeno: nessuno scorrimento orizzontale, nessun testo tagliato. Nessun ritocco CSS, quindi nessun lavoro per codex-worker.

## Decisioni prese

- **Messaggi di errore dei motori tradotti nella pagina** (opzione `errori` di `SolitarioPagina.avvia`), come già per il Burraco: i test dei motori restano in italiano.
- **Orologio in francese e tedesco:** «destination : 5 h» / «Ziel: 5 Uhr» invece di una frase con la preposizione, che con le ore suonava male.

## Problemi aperti

- Come nelle tappe precedenti, le partite fino alla vittoria sono state provate dai test (in italiano); i messaggi finali nelle altre lingue sono stati letti nei file dei testi, non visti tutti a schermo.
- Nel Golf e in TriPeaks le regole francesi dicono «base», mentre il suggerimento comune dice «fondation»: tutte e due comprensibili, si può uniformare nel controllo finale (Tappa 45).
