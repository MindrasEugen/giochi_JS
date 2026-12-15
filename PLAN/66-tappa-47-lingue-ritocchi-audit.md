# Tappa 47 — Lingue: ritocchi dall'audit finale

Ultima modifica: 2026-12-15

## Obiettivo

Correggere i punti 3, 4 e 7 dell'[audit finale delle lingue](../audit/2026-12-15-lingue-finale-audit.md), scelti dall'utente. I punti 5 («Tu» come nome) e 6 (`document.write`) restano così.

## Attività

- [x] Punto 3: apostrofo tipografico (’) nelle 35 frasi italiane che avevano quello diritto ('), e negli stessi testi scritti negli HTML.
- [x] Punto 4: se il browser non salva la lingua scelta, niente ricarica e un messaggio in 5 lingue.
- [x] Punto 7: messaggio `<noscript>` della home in italiano e in inglese.
- [x] Test, prove nel browser, APK nuovo.

## Come verificare

1. `pnpm check` verde.
2. Nessuna frase italiana con l'apostrofo diritto tra due lettere.
3. In Chrome, con il salvataggio bloccato:
   - cambiando lingua la pagina non si ricarica;
   - il menu torna alla lingua di prima;
   - compare il messaggio.
4. Il cambio normale funziona come prima.

## Esito

- **Punto 3 — Apostrofi:**
  - 35 testi italiani in 17 file `testi.js` (compresi i plurali di Invasione e Meteore);
  - 40 apostrofi nei testi di partenza degli HTML (quelli che si vedono un attimo prima della traduzione e nelle etichette per i lettori di schermo).
  
  Rimasti come sono:
  - gli indirizzi dei link;
  - il nome inglese «Baker's Dozen» nella pagina di Tredici.
  
  Uno script controlla tutte le frasi italiane: 0 con l'apostrofo diritto.
- **Punto 4 — Lingua non salvata:**
  - `Lingua.cambia` (`js/lingua.js`) controlla davvero il salvataggio: scrive la scelta e la rilegge. Questo copre anche i browser che non danno errore ma non salvano;
  - se il salvataggio non riesce, non ricarica la pagina (la partita resta), mostra il messaggio `lingua.nonSalvata` (nuova chiave in `js/testi-comuni.js`, 5 lingue) e il menu torna alla lingua di prima;
  - il messaggio usa `window.alert`, come la conferma del cambio usa già `window.confirm`;
  - nella pagina di un gioco l'ordine è: prima la conferma, poi il salvataggio, poi l'eventuale messaggio.
- **Punto 7 — `<noscript>`:** nella home il messaggio ha anche la riga inglese, con `lang="en"`.
- **Test:** in `js/test-lingua.js`, il salvataggio impossibile, sia con errore sia silenzioso: nessuna ricarica e un messaggio. `pnpm check` verde: 0 controlli falliti, chiavi in tutte e 5 le lingue.
- **Browser:** prove in Chrome senza finestra, a 375px:
  - salvataggio bloccato, in tre casi (home in italiano, Forza 4 in italiano, home in francese): nessuna ricarica, menu tornato indietro, messaggio nella lingua giusta;
  - cambio normale: la home si ricarica in inglese;
  - 9 pagine con gli apostrofi nuovi: testi giusti, nessun apostrofo diritto visibile, console pulita.
- **APK:** `pnpm sync` (426 file, nessun avviso) e `gradlew assembleDebug`. Il file è `android/app/build/outputs/apk/debug/app-debug.apk`, 6,5 MB.

File modificati:
- `js/lingua.js`, `js/testi-comuni.js`, `js/testi-carte.js`, `js/test-lingua.js`, `index.html`;
- 16 `testi.js` dei giochi;
- 17 `index.html` dei giochi.

## Decisioni prese

- **Lingua non salvata: messaggio invece della lingua nell'indirizzo** (`?lingua=fr`). Motivo: l'indirizzo andrebbe portato in ogni link tra le pagine, e il caso è raro (alcune finestre private del browser, mai l'app). Il messaggio spiega a chi gioca perché la lingua non cambia, e la partita non si perde.
- **`window.alert` per il messaggio.** Motivo: i giochi usano già `window.confirm` per il cambio di lingua, e così non serve nuovo CSS nel selettore.

## Problemi aperti

- Punti 5 e 6 dell'audit delle lingue lasciati così (vedi l'audit).
- APK da provare sul telefono.
