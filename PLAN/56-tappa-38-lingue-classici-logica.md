# Tappa 38 — Lingue: classici e logica

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi delle categorie **Classici** e **Logica** (8 giochi: Indovina il numero, Sasso carta forbici; Campo minato, Forza 4, Memory, Puzzle scorrevole, Raddoppia, Sudoku). Impiccato e Cinque lettere sono nella [Tappa 44](62-tappa-44-lingue-parole.md).

## Attività (per ogni gioco)

- [x] Testi dell'HTML con `data-t`, testi scritti dal JavaScript con `Lingua.t()`, regole del gioco, messaggi di vittoria e sconfitta.
- [x] File `<gioco>/testi.js` con le 5 lingue.
- [x] Nome del gioco: tradotto solo se generico (scelta dell'utente, [Tappa 36](54-tappa-36-lingue-fondamenta.md)).
- [x] Ritocchi CSS dove il tedesco o il rumeno non entrano (codex-worker, solo se servono).

## Come verificare

1. `pnpm check` verde: nessuna chiave mancante, test dei giochi ancora verdi.
2. Una partita completa per gioco in almeno 2 lingue diverse dall'italiano; le altre controllate con uno script che apre ogni pagina in ogni lingua e cerca chiavi mancanti o testi italiani rimasti.
3. Screenshot a 375px in tedesco e rumeno.

## Esito

- **8 file nuovi `<gioco>/testi.js`** (Indovina il numero, Sasso carta forbici, Campo minato, Forza 4, Memory, Puzzle scorrevole, Raddoppia, Sudoku): titolo, sottotitolo, opzioni, tabellone, pulsanti, regole, etichette per i lettori di schermo (caselle, carte, tasselli, colonne) e tutti i messaggi scritti dal JavaScript, con i plurali dove c'è un numero (mosse, coppie, punti, tentativi). In tutto circa 200 chiavi nuove per lingua.
- **HTML:** ogni testo ha il suo `data-t` (o `data-t-html`, `data-t-aria-label`), e `testi.js` è caricato prima di `js/tavola.js`.
- **JavaScript:** i `main.js` degli 8 giochi usano `Lingua.t()` e `Lingua.plurale()` al posto delle frasi italiane.
- **Regole riscritte in italiano** dove non corrispondevano più al gioco: Indovina il numero (manca la parte «in due») e Sasso carta forbici (scelta a turno senza vedere quella dell'altro).
- **Titolo della scheda del browser** nella lingua scelta per tutti i giochi (`js/tavola.js`, chiave `pagina.titolo`), es. «Zahlenraten | Spiele von früher».
- **Nomi «Giocatore 1 / 2»** del tabellone a due giocatori riempiti da `js/giocatori.js` con i nomi tradotti (o quelli scelti).
- **Puzzle scorrevole:** i 18 nomi delle immagini tradotti, una chiave per file.
- **Nomi dei giochi allineati:** Forza 4 è «Four in a Row» in inglese (prima la home diceva «Connect Four», nome di un prodotto) e «4 în linie» in rumeno in tutta la pagina.
- **Strumenti di prova:** `scripts/dom-minimo.js` carica da solo il `testi.js` del gioco; `scripts/check-lingue.js` accetta le forme del plurale senza `{n}` (es. «dintr-o mutare»).
- **Verifiche:**
  - `pnpm check`: 196 file, 62 suite, 0 controlli falliti; 605 chiavi in 11 file presenti in tutte le 5 lingue.
  - Testi rimasti uguali all'italiano (script in Chrome): solo parole identiche nelle due lingue (Memory, Sudoku, Puzzle, Computer, Record, Facile/Difficile in francese, Mine in rumeno).
  - Qualche mossa in ogni gioco in inglese e rumeno: messaggi ed etichette tradotti, nessun avviso in console.
  - 16 screenshot a 375px in tedesco e rumeno: nessuno scorrimento orizzontale, nessun testo tagliato. Nessun ritocco CSS necessario, quindi nessun lavoro per codex-worker.

## Decisioni prese

- **Un file `testi.js` per gioco**, nella cartella del gioco, con chiavi `<gioco>.<nome>`: applica la scelta dell'[ADR 0017](../ADR/0017-lingue-della-raccolta.md), nessun ADR nuovo.
- **Titolo della scheda dal nome della cartella** in `js/tavola.js`: un solo punto per 52 giochi invece di una chiave in ogni `index.html`.
- **Nomi delle immagini del Puzzle:** una chiave per file; un'immagine aggiunta in futuro senza traduzione mostra il nome scritto nel suo SVG, senza avvisi.

## Problemi aperti

- Le partite complete fino alla vittoria sono state provate dai test (in italiano) e a mano solo per alcune mosse nelle altre lingue: i messaggi finali sono stati letti nel codice e nei file dei testi, non visti tutti a schermo.
