# Tappa 48.3 — Gemme: doppio tocco sulle gemme speciali

Ultima modifica: 2026-12-19

## Obiettivo

Richiesta dell'utente (2026-12-19), dopo aver giocato 20 livelli sul telefono: con un doppio tocco (o doppio clic) una gemma speciale deve attivarsi, e l'attivazione deve contare come una mossa.

## Attività

- [x] **Logica** (`gemme/funzioni.js`): nuova funzione `attiva(stato, indice, caso)`.
  - Attiva la speciale dove si trova e toglie una mossa.
  - Il prisma, attivato da solo, toglie il colore più presente.
  - Restituisce `null` se la gemma non è speciale, se le mosse sono finite o se il livello è già vinto.
  - La catena di cadute e file nuove è stata spostata in `giocaCatena()`, che ora usano sia `mossa()` sia `attiva()`.
- [x] **Pagina** (`gemme/main.js`):
  - il primo tocco sceglie la gemma, come prima;
  - un secondo tocco sulla stessa gemma speciale entro 450 ms (`DOPPIO_TOCCO`) la attiva;
  - con la tastiera, Invio o spazio sulla speciale già scelta la attivano senza limite di tempo;
  - due tocchi lenti tolgono la scelta, come prima.
- [x] **Regole** (`gemme/testi.js` in 5 lingue e `gemme/index.html`): la regola 4 spiega il doppio tocco.
- [x] **Test** (`gemme/test-gemme.js`): 9 controlli nuovi.
  - Logica: gemma a strisce, esplosiva e prisma attivati da soli; gemma normale e mosse finite.
  - Pagina: doppio tocco ravvicinato, Invio due volte, due tocchi lenti, gemma normale.

## Come verificare

- `node scripts/check.js`: 0 controlli falliti.
- Nel browser o sul telefono: doppio tocco su una gemma speciale. La gemma si attiva e le mosse scendono di 1.

## Esito

- **Modificati:** `gemme/funzioni.js`, `gemme/main.js`, `gemme/testi.js`, `gemme/index.html` e `gemme/test-gemme.js`. CSS non toccato: la griglia ha già `touch-action: none`, che sul telefono impedisce lo zoom con il doppio tocco.
- **Verifiche:**
  - `node scripts/check.js`: 0 controlli falliti.
  - In Chrome headless, a 375×667, il doppio clic su una gemma esplosiva toglie 9 gemme e le mosse passano da 30 a 29.
- **APK:** rigenerato.

## Decisioni prese

- **Limite di tempo per il doppio tocco:** 450 ms, così due tocchi lenti continuano a togliere la scelta, come prima.
- **Tastiera senza limite di tempo:** Invio due volte attiva sempre la speciale, perché da tastiera si è più lenti.

## Problemi aperti

- Nessuno. Prova sul telefono fatta dall'utente il 2026-12-19: andata bene.
