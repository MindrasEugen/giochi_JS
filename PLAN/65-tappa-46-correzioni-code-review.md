# Tappa 46 — Correzioni della code review

Ultima modifica: 2026-12-15

## Obiettivo

Sistemare i 5 punti trovati dalla code review dell'intero progetto ([audit/2026-12-15-progetto-completo-audit.md](../audit/2026-12-15-progetto-completo-audit.md)).

## Attività

- [x] Punto 1 (media): `scripts/build-www.js` copia nell'app solo i file che git conosce, mai quelli nascosti ([ADR 0020](../ADR/0020-app-solo-file-conosciuti-da-git.md)).
- [x] Punto 2: il ciclo degli arcade (`js/arcade.js`) in pausa disegna una volta sola.
- [x] Punto 3: `Tavola.dopoPannello(fn, valida)` e `Tavola.pausaCronometro(...)` in `js/tavola.js`, usate da tutti i giochi al posto delle copie.
- [x] Punto 4: deciso di lasciare il campo password (vedi Decisioni).
- [x] Punto 5: espressione degli accenti leggibile in `home.js`.
- [x] Test nuovi e `pnpm check`.
- [x] Prove nel browser vero e APK nuovo.

## Come verificare

1. `pnpm check` verde.
2. `pnpm build`: stessi file dei giochi di prima in `www/`, nessun file nascosto; un file nuovo non salvato in git compare nell'avviso.
3. In Chrome a 375px:
   - Serpente in pausa non disegna;
   - Forza 4 non fa la mossa vecchia dopo una nuova partita iniziata dal pannello;
   - il cronometro del Sudoku si ferma con il pannello aperto.

## Esito

- **Punto 1 — APK:**
  - `build-www.js` prende l'elenco da `git ls-files --cached --others --exclude-standard`, salta i nomi che cominciano con un punto e avvisa dei file non ancora salvati in git;
  - `www/` ha 426 file: gli stessi di prima tranne `.gitattributes` (e `.claude/`, vuota);
  - provato con un file di prova in `tris/` (compare nell'avviso) e con una cartella `.prova/` (resta fuori).
- **Punto 2 — Arcade:**
  - in `Arcade.avvia` la variabile `daDisegnare` fa disegnare una volta dopo `pausa()`, `alterna()` o il nuovo `ridisegna()`, poi più nulla finché il gioco è fermo;
  - la nuova partita chiama sempre `ciclo.pausa()` prima di cambiare il campo, quindi si vede subito;
  - in Chrome, Serpente: 0 disegni in 1 secondo di pausa, 420 in gioco, campo ridisegnato dopo «Nuova partita».
- **Punto 3 — Codice in comune:**
  - in `js/tavola.js` due funzioni nuove:
    - `dopoPannello(fn, valida)`: come `quandoChiuso`, ma `fn` parte solo se `valida()` è ancora vera;
    - `pausaCronometro({ attivo, ferma, riprendi })`: restituisce la funzione da chiamare a ogni nuova partita;
  - le usano 18 file:
    - 6 giochi da tavolo e 7 pagine di carte, con il controllo della partita o della versione passato sempre in modo esplicito;
    - Sette e mezzo;
    - 4 giochi con il cronometro.
  
  Nei test senza `js/tavola.js` resta una riga di riserva in ogni gioco.
- **Punto 4 — Campo segreto:** nessuna modifica al codice (vedi Decisioni).
- **Punto 5 — Ricerca della home:** `/[̀-ͯ]/g` in `home.js`. Nel browser, «piu» trova ancora 5 giochi.
- **Test:**
  - `js/test-tavola.js`: mossa in attesa annullata e cronometro in pausa;
  - `js/test-arcade.js`: un solo disegno in pausa;
  - `js/test-tavolo-pannello.js`: usa la funzione vera della pausa del cronometro e prova che il tempo non riparte dopo una nuova partita (il test fallisce se si toglie la chiamata);
  - i finti `Tavola` di 3 test hanno anche `dopoPannello`.
  
  `pnpm check`: 0 controlli falliti.
- **Browser:**
  - Chrome headless, 25 pagine toccate senza errori a 375 e 1280px;
  - Forza 4: il computer aspetta con il pannello aperto e la nuova partita dal pannello annulla la sua mossa vecchia;
  - Sudoku: cronometro fermo con il pannello aperto e fermo a 0 dopo una nuova partita.
- **APK:** `pnpm sync` e `gradlew assembleDebug`. Il file `android/app/build/outputs/apk/debug/app-debug.apk` (6,5 MB) non contiene più file nascosti.

File modificati:
- `scripts/build-www.js`;
- `js/arcade.js`, `js/tavola.js`, `home.js`;
- `battaglia_navale`, `burraco`, `cambio_colore`, `campo_minato`, `cucu`, `dama`, `filetto`, `forza_4`, `ludo`, `memory`, `mercante`, `poker`, `puzzle_scorrevole`, `scacchi`, `sette_e_mezzo`, `sudoku` (`main.js`);
- `js/carte-italiane-pagina.js`, `js/ramino-pagina.js`;
- 5 test.

File nuovi: `ADR/0020-app-solo-file-conosciuti-da-git.md` e l'audit.

## Decisioni prese

- **APK con i soli file conosciuti da git**, senza file nascosti, con un avviso per quelli non ancora salvati ([ADR 0020](../ADR/0020-app-solo-file-conosciuti-da-git.md)). Motivo: un file locale dimenticato non deve finire nell'app distribuita, ma un'immagine nuova deve funzionare anche prima del commit.
- **Campo password per la parola segreta, lasciato così.**
  - L'alternativa era un campo di testo normale nascosto con il CSS (`-webkit-text-security`), per evitare l'eventuale «Salva password» del browser da computer.
  - Sul telefono però un campo di testo mostra i suggerimenti della tastiera, e la tastiera può imparare la parola segreta e proporla poi a chi deve indovinarla. Il campo password lo impedisce.
  - L'app Android è la versione principale e lì il gestore delle password non interviene, quindi il problema riguarda solo il browser da computer, e non è stato verificato.
- **Riga di riserva nei giochi.** Le funzioni in comune stanno in `js/tavola.js`, ma ogni gioco tiene una riga di riserva per quando `Tavola` non c'è. Motivo: i test delle pagine girano senza `js/tavola.js`, e caricarlo in tutti avrebbe cambiato 15 test.

## Problemi aperti

- L'eventuale «Salva password» con il browser da computer non è stato verificato: il riquadro fa parte del browser e Chrome senza finestra non lo mostra.
- Restano i punti 3–7 dell'[audit finale delle lingue](../audit/2026-12-15-lingue-finale-audit.md), lasciati così per scelta.
- APK da provare sul telefono.
