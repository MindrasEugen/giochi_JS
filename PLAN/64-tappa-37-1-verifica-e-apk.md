# Tappa 37.1 — Verifica minuziosa, incongruenze e APK

Ultima modifica: 2026-12-15

## Obiettivo

Richiesta dell'utente (2026-12-15): finita la [Tappa 37](55-tappa-37-lingue-parti-comuni.md), fare una verifica minuziosa del lavoro sulle lingue e sistemare le incongruenze tra testi e giochi, come la descrizione di Mattoncini che parla di «tre livelli» mentre dalla [Tappa 31](49-tappa-31-mattoncini-livelli.md) i livelli sono infiniti. A lavoro finito, preparare l'APK.

## Attività

- [x] Descrizioni della home confrontate con il comportamento reale di ogni gioco (52 giochi): livelli, numero di giocatori, punti di vittoria, modalità, opzioni. Ogni incongruenza corretta in tutte e 5 le lingue.
- [x] Rilettura delle traduzioni della home e delle parti comuni: termini coerenti tra home e giochi (nomi dei semi, delle carte, delle azioni), punteggiatura francese, plurali rumeni, maiuscole tedesche.
- [x] Prova nel browser di tutte le 52 pagine in tutte e 5 le lingue: nessun errore o avviso nella console, nessuna chiave mancante, selettore presente e funzionante, nessuno scorrimento orizzontale a 375px.
- [x] Audit del lavoro in `audit/`.
- [x] `pnpm sync` e APK di debug.

## Come verificare

1. `node scripts/check.js` verde.
2. Script nel browser senza segnalazioni sulle 52 pagine × 5 lingue.
3. APK generato; la prova sul telefono la fa l'utente.

## Esito

- **Descrizioni:** 52 descrizioni della home confrontate con il codice (ricerca di un sub-agente in sola lettura, ogni segnalazione verificata da Claude). Corrette in tutte e 5 le lingue in `testi-home.js`:
  - Mattoncini: «Livelli senza fine» invece di «Tre livelli»;
  - Memory: il record conta le mosse, non il tempo;
  - Cambio colore: aggiunto il Cambio + 4;
  - Sette e mezzo: tolto «da soli o in due», e in `home.js` l'etichetta «in due uno fa il banco», come nel Blackjack.

  Dettagli e due imprecisioni lasciate così in [audit/2026-12-15-lingue-e-descrizioni-audit.md](../audit/2026-12-15-lingue-e-descrizioni-audit.md).
- **Traduzioni:** rilette e controllate con uno script (spazi del francese, apostrofi, doppi spazi, lettere rumene, testi rimasti in italiano). Nessun errore; i testi uguali all'italiano sono voluti (nomi tradizionali dei giochi, «Memory», «Arcade»…).
- **Browser:** Chrome senza finestra, 52 pagine × 5 lingue × 375 e 1280px = 520 caricamenti, nessuna segnalazione:
  - nessun errore o avviso in console, quindi nessuna chiave mancante;
  - nessuno scorrimento orizzontale;
  - lingua e link tradotti giusti;
  - selettore nel pannello sul telefono e sulla riga del link sugli schermi larghi.
- **APK:** `pnpm sync` e `gradlew assembleDebug` (BUILD SUCCESSFUL in 22 secondi). File `android/app/build/outputs/apk/debug/app-debug.apk`, 6,4 MB, con i testi nuovi dentro. Va provato dall'utente sul telefono.

## Decisioni prese

- **Etichette «2–6 giocatori» di Mercante e Cucù lasciate così:** un intervallo non promette tutti i numeri intermedi, e un elenco preciso allungherebbe la scheda (audit, punto 5).
- **FreeCell lasciato così:** una partita senza soluzione può arrivare solo dopo 20 rimescolate fallite di fila, cosa che in pratica non succede (audit, punto 6).

## Problemi aperti

- Prova dell'APK sul telefono da parte dell'utente: cambio di lingua dalla home e da un gioco, conferma prima del cambio.
- Rilettura delle traduzioni da parte di persone madrelingua (consigliata per tutte le tappe delle lingue).
