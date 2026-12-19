# Tappa 48.1 — Selettore delle lingue con i codici

Ultima modifica: 2026-12-19

## Obiettivo

Richiesta dell'utente (2026-12-19): nel selettore delle lingue, al posto dei nomi (Italiano, English…) mostrare i codici (it, en, fr, ro, de). Poi, sempre il 2026-12-19, l'utente li ha chiesti in maiuscolo: IT, EN, FR, RO, DE.

## Attività

- [x] `js/lingua.js`, funzione `creaSelettore()`: il testo di ogni voce è il codice della lingua. Il nome intero resta come `aria-label`, per i lettori di schermo, e come `title`, che appare al passaggio del mouse.
- [x] Test in `js/test-lingua.js`: il menu mostra i codici, i lettori di schermo leggono i nomi interi, la lingua attuale resta scelta.
- [x] Prova in Chrome headless (home a 375 e 1280px, Scopa a 1280px).

## Come verificare

- `node scripts/check.js`: 0 controlli falliti.
- Nel browser: il selettore mostra «🌐 IT ▾» e il menu aperto elenca IT, EN, FR, RO, DE.

## Esito

- **Modificati:** `js/lingua.js` (una riga cambiata, due aggiunte) e `js/test-lingua.js` (nuovo controllo).
- **Misure:** il selettore è largo 54 px e alto 44 px, la sua area tattile. Nessun ritocco CSS necessario, perché la larghezza è già `auto`.
- **Codici in maiuscolo** (`toUpperCase()`), su seconda richiesta dell'utente; nel primo commit erano in minuscolo.

## Decisioni prese

- **Nome intero ancora disponibile:** resta per i lettori di schermo e al passaggio del mouse, perché «ro» o «de» da soli non dicono a tutti di che lingua si tratta.

## Problemi aperti

- Nessuno. Il nuovo APK con questa modifica va preparato insieme alla prossima prova sul telefono.
