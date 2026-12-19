# Tappa 49 — Play Store: app pronta per la pubblicazione

Ultima modifica: 2026-12-19

## Obiettivo

Preparare il codice dell'app per il Google Play Store: nuovo codice dell'app con la firma M.E.T., nessun riferimento a marchi o siti di scommesse, release firmata con una chiave che resta solo all'utente, nessun permesso inutile, primo file `.aab` da caricare.

## Attività

- [ ] **Codice dell'app:** da `it.giochijs.app` a `io.github.metgiochi.giochidiunavolta` in:
  - `capacitor.config.json` (`appId`);
  - `android/app/build.gradle` (`applicationId` e `namespace`);
  - pacchetto Java di `MainActivity`.

  Poi `pnpm sync` e controllo che l'app si apra.
- [ ] **Asso piglia tutto:** il link a SNAI (sito di scommesse) va sostituito con una fonte neutra sulle regole, oppure tolto. Lo store controlla i riferimenti al gioco d'azzardo vero.
- [ ] **Raddoppia:** togliere «2048» dalle descrizioni della home (5 lingue) e da tutto ciò che si vede nel gioco. È il nome di un gioco altrui, e nella scheda dello store non deve sembrare una copia.
- [ ] **Chiave di firma esclusa da git:** in `android/.gitignore` vanno `*.jks`, `*.keystore` e `keystore.properties`.
- [ ] **Release firmata:** `android/app/build.gradle` legge percorso, alias e password da `android/keystore.properties`, un file fuori da git.
  - L'utente crea la chiave con `keytool`, sceglie le password e conserva una copia di sicurezza della chiave.
  - Claude non vede e non scrive mai le password.
- [ ] **Permesso internet:** va tolto da `AndroidManifest.xml` se nessun gioco lo usa.
  - Prima un controllo nel codice: nessuna `fetch`, nessuna risorsa esterna.
  - Poi una prova sul telefono.
- [ ] **Versione:** `versionCode 1` e `versionName "1.0"` vanno bene per la prima pubblicazione. Si aumentano a ogni caricamento successivo.
- [ ] **Primo `.aab`** con `gradlew bundleRelease`, firmato con la chiave dell'utente.

## Come verificare

- `node scripts/check.js`: 0 controlli falliti.
- `grep` senza risultati per `it.giochijs`, `snai` e «2048» nei file pubblicati (`www/`).
- `git status`: nessun file della chiave tra i file da salvare. `git check-ignore` conferma che sono esclusi.
- APK di prova installato sul telefono, con il nuovo codice dell'app: si apre, i giochi funzionano anche senza internet, i record restano.
- Il file `.aab` firmato esiste. `jarsigner -verify` lo conferma firmato.

## Esito

(da compilare)

## Decisioni prese

- **Codice dell'app** `io.github.metgiochi.giochidiunavolta`: scelto dall'utente il 2026-12-19 con la firma M.E.T. Non contiene il nome dell'utente e corrisponde all'organizzazione GitHub `metgiochi`.

## Problemi aperti

- Il nuovo codice dell'app è un'app diversa per il telefono: la versione di prova già installata va disinstallata, e i suoi record non passano a quella nuova.
