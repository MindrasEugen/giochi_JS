# Tappa 39 — Lingue: Mazzo italiano

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi della categoria **Mazzo italiano**: gli 11 giochi (Briscola, Scopa, Asso piglia tutto, Rubamazzetto, Scopone scientifico, Cirulla, Tressette, Briscola chiamata, Mercante in fiera, Cucù, Sette e mezzo).

Attività e verifica sono le stesse della [Tappa 38](56-tappa-38-lingue-classici-logica.md), applicate a questi giochi.

I nomi dei giochi restano in italiano (scelta dell'utente). Le regole vanno spiegate bene: chi gioca in inglese o tedesco di solito non le conosce.

## Attività

- [x] Testi di ogni gioco con `data-t` e `Lingua.t()`, file `<gioco>/testi.js` nelle 5 lingue.
- [x] Ritocchi CSS per tedesco e rumeno, solo se servono (codex-worker).

## Come verificare

Come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md): `pnpm check` verde, partite di prova in almeno 2 lingue, script che cerca chiavi mancanti e testi italiani rimasti, screenshot a 375px in tedesco e rumeno.

## Esito

- **Parti comuni** in `js/testi-carte.js` (nuovo blocco `italiane.pagina.*`): modalità, tavolo, pulsanti, etichette per i lettori di schermo, regole uguali in più giochi (Scopa e Asso piglia tutto) e «PC 1 · 8 carte» sopra le mani coperte (era rimasto in italiano dalla Tappa 37).
- **11 file nuovi `<gioco>/testi.js`** (Briscola, Scopa, Asso piglia tutto, Rubamazzetto, Scopone scientifico, Cirulla, Tressette, Briscola chiamata, Mercante in fiera, Cucù, Sette e mezzo): occhiello, titolo, sottotitolo, regole spiegate per intero e tutti i messaggi dei `main.js` (asta, socio segreto, fiches, vite, banco, terzi di punto…).
- **Nomi dei giochi** in italiano, come scelto dall'utente; i termini propri del gioco (scopa, settebello, primiera, napola, decino, bàrsega, matta) restano in italiano e sono spiegati nelle regole.
- **Pulsanti delle mosse** (asta, «Tengo la carta», «Offro 5 fiches»): tradotti nei `main.js`, mentre i `funzioni.js` restano in italiano perché li usano i test.
- **Frasi con «Tu»** corrette in tutte le lingue, anche in italiano: «Prendi la presa» invece di «Tu prende la presa», «You keep your card» invece di «You keeps the card» ([ADR 0018](../ADR/0018-frasi-con-tu-come-soggetto.md)).
- **Sette e mezzo:** il punteggio si scrive come nella lingua scelta (7,5 in italiano, 7.5 in inglese).
- **Riferimenti:** l'etichetta dice che le fonti sono in italiano («References (in Italian)»); i titoli delle pagine citate restano quelli originali.
- **Test:** `test-carte-italiane-pagine.js`, `test-carte-italiane-nuove-pagine.js` e `scripts/test-interfacce.js` caricano anche il `testi.js` del gioco; due controlli accettano le nuove frasi «Hai vinto…» e «Perdi una vita».
- **Verifiche:**
  - `pnpm check`: 207 file, 62 suite, 0 controlli falliti; 928 chiavi in 22 file presenti in tutte le 5 lingue.
  - Testi rimasti uguali all'italiano (inglese e tedesco): solo i nomi dei giochi, «Computer» e i titoli delle fonti.
  - Sei mosse in 9 giochi in inglese e rumeno: messaggi, tabellone e pulsanti tradotti, nessun avviso in console.
  - 22 screenshot a 375px in tedesco e rumeno: nessuno scorrimento orizzontale, nessun testo tagliato; nessun ritocco CSS, quindi nessun lavoro per codex-worker.

## Decisioni prese

- **Testi comuni nel file comune, testi propri nel gioco:** le righe uguali in più pagine stanno una volta sola in `js/testi-carte.js`.
- **`funzioni.js` in italiano, traduzione nella pagina:** le etichette delle mosse tradotte passano a `CarteItalianePagina` con l'opzione `etichettaMossa` (già prevista) o sono scritte nei `main.js` di Mercante e Cucù.
- **Variante `.tu` gestita da Lingua** ([ADR 0018](../ADR/0018-frasi-con-tu-come-soggetto.md)).

## Problemi aperti

- Nel Tressette i punti della presa sono scritti in terzi («0 e 1/3 punti», «1 punti»): la parola resta al plurale anche con 1, come prima in italiano.
- Le partite complete fino al conteggio finale sono provate dai test (in italiano); nelle altre lingue ho visto a schermo solo le prime mosse.
