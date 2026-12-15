# Tappa 37.1 — Verifica minuziosa, incongruenze e APK

Ultima modifica: 2026-12-15

## Obiettivo

Richiesta dell'utente (2026-12-15): finita la [Tappa 37](55-tappa-37-lingue-parti-comuni.md), fare una verifica minuziosa del lavoro sulle lingue e sistemare le incongruenze tra testi e giochi, come la descrizione di Mattoncini che parla di «tre livelli» mentre dalla [Tappa 31](49-tappa-31-mattoncini-livelli.md) i livelli sono infiniti. A lavoro finito, preparare l'APK.

## Attività

- [ ] Descrizioni della home confrontate con il comportamento reale di ogni gioco (52 giochi): livelli, numero di giocatori, punti di vittoria, modalità, opzioni. Ogni incongruenza corretta in tutte e 5 le lingue.
- [ ] Rilettura delle traduzioni della home e delle parti comuni: termini coerenti tra home e giochi (nomi dei semi, delle carte, delle azioni), punteggiatura francese, plurali rumeni, maiuscole tedesche.
- [ ] Prova nel browser di tutte le 52 pagine in tutte e 5 le lingue: nessun errore o avviso nella console, nessuna chiave mancante, selettore presente e funzionante, nessuno scorrimento orizzontale a 375px.
- [ ] Audit del lavoro in `audit/`.
- [ ] `pnpm sync` e APK di debug.

## Come verificare

1. `node scripts/check.js` verde.
2. Script nel browser senza segnalazioni sulle 52 pagine × 5 lingue.
3. APK generato; la prova sul telefono la fa l'utente.

## Esito

Da compilare a fine tappa.

## Decisioni prese

Da compilare a fine tappa.

## Problemi aperti

Nessuno per ora.
