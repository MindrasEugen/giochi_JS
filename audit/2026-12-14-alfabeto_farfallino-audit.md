# Audit: alfabeto_farfallino/ (index.html, main.js)

Data: 2026-12-14

## Giudizio generale

Cartella non tracciata da git, creata il 2026-11-19 (dopo l'ultimo commit del 2026-11-09), non citata da nessun file del progetto né dal piano. Il codice è piccolo e funziona, ma non segue la struttura dei giochi della raccolta: è un esercizio isolato. Su richiesta dell'utente la cartella è stata spostata nel Cestino di Windows (recuperabile da lì).

## Riepilogo

| # | Riga | Criticità | Problema in breve |
|---|------|-----------|-------------------|
| 1 | index.html | Alta | Non segue la struttura dei giochi (niente CSS comuni, niente link alla home) |
| 2 | — | Alta | Non collegato: assente da home, README, piano e www/ (app Android) |
| 3 | main.js:13 | Bassa | Maiuscole: "A" diventa "AfA" invece di "AFA" |
| 4 | main.js:4 | Bassa | Le vocali accentate si ripetono accentate ("èfè") |

## 1. Struttura diversa dagli altri giochi (index.html)

Criticità: Alta. Gli altri giochi caricano `../css/comune.css`, `../css/tavola.css`, un `style.css` proprio e hanno il link «← Tutti i giochi». Qui non c'è nessuno stile né modo di tornare alla home.

## 2. Cartella non collegata al progetto

Criticità: Alta. Nessuna voce in `index.html`/`home.js`, nel README, in `PLAN/` o nella copia `www/` usata da Capacitor. Nessuna tappa del piano la prevede.

## 3. Maiuscole (main.js, riga 13)

Criticità: Bassa. `carattere + "f" + carattere` produce "CAfASA" per "CASA"; di solito si scrive "CAFASA". Suggerimento: usare "F" quando la vocale è maiuscola.

## 4. Vocali accentate (main.js, riga 4)

Criticità: Bassa. "perché" diventa "peferchéfé": l'accento viene ripetuto anche nella sillaba aggiunta. È una scelta di gusto, non un errore.
