# Tappa 48.2 — Gemme: avviso di livello superato e passaggio automatico

Ultima modifica: 2026-12-19

## Obiettivo

Richiesta dell'utente (2026-12-19), dopo la [Tappa 48](67-tappa-48-gemme.md): quando un livello è superato deve comparire un avviso visivo, e dopo l'avviso il gioco deve passare da solo al livello successivo.

## Attività

- [x] **HTML** (`gemme/index.html`): nuovo avviso `#avviso` (`.avviso-livello`, `role="status"`) con titolo, punti, bonus delle mosse avanzate, «Nuovo record!», prossimo livello e pulsante «Continua ▶». Il riepilogo resta solo per il livello perso, senza la riga del bonus, che lì vale sempre 0.
- [x] **JavaScript** (`gemme/main.js`):
  - `fineLivello()` chiama `mostraAvviso()` se il livello è vinto, `mostraRiepilogo()` se è perso;
  - dopo 2,5 secondi (`DURATA_AVVISO`) parte da solo il livello successivo, e «Continua» passa subito;
  - l'attesa viene annullata se nel frattempo si cambia livello (contatore `generazione`).
- [x] **Testi** (`gemme/testi.js`, 5 lingue): punti con le forme del plurale, bonus, prossimo livello, «Continua»; regola 8 aggiornata. Tolte le chiavi non più usate (`gemme.bonus`, `gemme.prossimo`).
- [x] **Test** (`gemme/test-gemme.js`):
  - avviso con titolo, punti, record e prossimo livello;
  - passaggio automatico al livello 2;
  - «Continua» porta al 3 senza far saltare un altro livello;
  - un livello perso mostra il riepilogo con «Riprova», senza passaggio automatico.
- [x] **Stile** (`gemme/style.css`): delegato a codex-worker. Scheda centrata in primo piano, barra che si svuota in 2,5 secondi, entrata animata, riepilogo a due righe.
- [x] Prova nel browser (telefono e schermo largo) e nuovo APK.
- [x] Prova sul telefono (utente), insieme alla Tappa 48: andata bene.

## Come verificare

- `node scripts/check.js`: 0 controlli falliti.
- Nel browser:
  - superando un livello compare l'avviso al centro e la barra si svuota;
  - dopo circa 2,5 secondi parte il livello successivo, e «Continua» ci porta subito;
  - perdendo un livello compare il riepilogo con «Riprova»;
  - la pagina non scorre a 360×640 e 375×600.

## Esito

- **Modificati:** `gemme/index.html`, `gemme/main.js`, `gemme/testi.js`, `gemme/test-gemme.js` e `gemme/style.css` (Codex).
- **Codex (CSS):** un giro di circa 2 minuti, solo `style.css`, nessun BOM. Ha aggiunto:
  - la scheda `.avviso-livello`, larga 320 px sul telefono e 360 px da 600 px in su, con bordo oro e titolo verde;
  - l'entrata animata;
  - la barra che si svuota in `--durata-avviso`, nascosta con movimento ridotto;
  - il riepilogo a due colonne.

  Ha tolto la regola `.riepilogo-gemme--vinto`, non più usata.
- **Ritocco di Claude** dopo la prova nel browser: durante l'avviso «Ricomincia» è disattivato, perché rigiocherebbe il livello appena vinto invece di passare al successivo. Controllo aggiunto nei test.
- **Verifiche:**
  - `node scripts/check.js`: 0 controlli falliti.
  - Chrome headless, livello vinto: avviso centrato a 375×667 (320×282 px) e a 1280×900 (360 px); dopo circa 2,5 secondi parte il livello successivo.
  - Chrome headless, livello perso: riepilogo con «Riprova» senza scorrimento a 360×640 e 375×600.
- **APK:** rigenerato, con anche i codici delle lingue in maiuscolo ([Tappa 48.1](68-tappa-48-1-codici-lingue.md)).

## Decisioni prese

- **Passaggio automatico solo quando si vince:** quando si perde si resta sullo stesso livello e si decide da sé quando riprovare.
- **Avviso sopra la griglia (`position: fixed`):** non sposta la griglia e non cambia l'altezza della pagina.

## Problemi aperti

- Nessuno. Prova sul telefono fatta dall'utente il 2026-12-19: andata bene.
