# ADR 0021 — Gemme: livelli infiniti generati dal loro numero, tetto della difficoltà e progressi salvati

- **Stato:** accettata
- **Data:** 2026-12-19
- **Commit:** `803e698` (Tappa 48)

## Contesto

L'utente ha chiesto per Gemme livelli infiniti, con difficoltà crescente e ostacoli (ghiaccio e pietre). Scrivere i livelli a mano non basta per un gioco senza fine, e un livello diverso a ogni tentativo sarebbe ingiusto: chi perde deve poter riprovare lo stesso livello. Serve anche ricordare a che punto è arrivato il giocatore, cosa che nessun altro gioco della raccolta faceva (finora si salvavano solo la lingua e le opzioni della tavola). Collegamento: [PLAN/67-tappa-48-gemme.md](../PLAN/67-tappa-48-gemme.md).

## Decisione

- **Livello generato dal suo numero.** `Gemme.livello(n)` usa un generatore di numeri casuali con seme (mulberry32, seme calcolato da `n`). Con lo stesso numero escono sempre le stesse mosse, gli stessi obiettivi, lo stesso ghiaccio e le stesse pietre. Le gemme invece sono diverse a ogni tentativo: la griglia iniziale e le gemme che cadono usano `Math.random`.
- **Difficoltà a gradini fino a un tetto.**
  - Le mosse scendono da 30 (livello 1) a 20 (livello 30).
  - I colori passano da 5 a 6 dal livello 10.
  - Gli ostacoli entrano gradualmente: ghiaccio dal livello 4, pietre dal livello 8, pietre dure dal 15.
  - Dal livello 30 (`TETTO`) le quantità smettono di crescere e i livelli cambiano solo per tipo di obiettivo e disposizione.
- **Taratura con un giocatore automatico.** Le quantità sono state tarate facendo giocare i livelli da 1 a 100 a un giocatore automatico che guarda una sola mossa avanti, 30 partite a livello. Il livello più duro viene vinto in 14 partite su 30, i primi tre quasi sempre.
  - Ghiaccio e pietre negli angoli e sul bordo rendevano alcuni livelli quasi impossibili (2 vittorie su 30): ora non stanno mai sul bordo.
  - I livelli con ostacoli hanno 2-3 mosse in più.
  - Un test (`gemme/test-gemme.js`) controlla che ogni livello fino al 45 venga vinto almeno una volta su 8.
- **Progressi salvati con `localStorage`.** Si salvano nella chiave `gemme.progressi` come `{ raggiunto, record }`: il livello più alto sbloccato e il miglior punteggio di ogni livello superato. Si salvano a fine livello. Se il salvataggio manca, è rovinato o il browser lo blocca, si parte dal livello 1 senza errori.

## Conseguenze

- **Lo stesso livello per tutti.** Il livello 37 di un telefono è uguale a quello di un altro telefono, e chi riprova trova lo stesso obiettivo.
- **Livelli legati al codice.** Cambiare `livello()` (formule o ordine delle chiamate al generatore) cambia tutti i livelli già giocati. Non è grave, perché il salvataggio conserva solo il numero e il record, ma un record vecchio potrebbe riferirsi a un livello diverso.
- **Difficoltà provata, non garantita.** Il giocatore automatico è semplice. Un livello raro potrebbe risultare più duro del previsto per una persona: se succede, si tarano le formule e si riprova con lo stesso test.
- **Dati che restano sul telefono.** Pulire i dati dell'app o del browser riporta al livello 1. Nessun dato esce dal telefono, quindi per il Play Store non cambia nulla nel modulo sulla sicurezza dei dati.
