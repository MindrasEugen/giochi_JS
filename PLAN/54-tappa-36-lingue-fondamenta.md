# Tappa 36 — Lingue: fondamenta, selettore e home

Ultima modifica: 2026-12-15

## Obiettivo

Richiesta dell'utente (2026-12-15): un **selettore di lingue** con italiano, inglese, francese, rumeno e tedesco. In questa tappa si prepara il meccanismo comune che useranno tutti i giochi e si traduce la home. Alla fine della tappa la home funziona in 5 lingue; i giochi restano in italiano fino alle Tappe 37–43.

## Scelte dell'utente (2026-12-15)

- **Parole dei giochi di parole:** una lista di parole per ogni lingua in Cinque lettere e Impiccato ([Tappa 44](62-tappa-44-lingue-parole.md)).
- **Nomi dei giochi:** si traducono solo i nomi generici (Tris → Tic-tac-toe, Campo minato → Minesweeper, Forza 4 → Connect 4…). I nomi tradizionali (Briscola, Scopa, Tressette, Cirulla, Burraco…) restano uguali in tutte le lingue.
- **Selettore:** nell'intestazione della home e nel pannello di ogni gioco, vicino a «← Tutti i giochi».

## Come funziona (proposta tecnica)

- **`js/lingua.js`**, caricato per primo in ogni pagina (script normale, come gli altri file di `js/`). Espone un oggetto `Lingua`:
  - `Lingua.attuale`: codice della lingua scelta (`it`, `en`, `fr`, `ro`, `de`);
  - `Lingua.aggiungi(testi)`: registra i testi di una pagina, nella forma `{ it: {...}, en: {...}, fr: {...}, ro: {...}, de: {...} }`;
  - `Lingua.t('chiave', { valori })`: restituisce il testo nella lingua scelta, con i segnaposto sostituiti (`'Turno di {nome}'`);
  - `Lingua.plurale(n, 'chiave')`: sceglie la forma giusta con `Intl.PluralRules` (il rumeno ha tre forme: «1 carte», «2 cărți», «20 de cărți»);
  - `Lingua.numero(n)`: numeri con `Intl.NumberFormat` (1.005 in italiano, 1,005 in inglese);
  - `Lingua.traduciPagina()`: traduce gli elementi HTML con `data-t="chiave"` (testo) e `data-t-aria-label`, `data-t-title`, `data-t-placeholder` (attributi); aggiorna `<html lang>` e il titolo della scheda.
- **Dove stanno i testi:** testi comuni in `js/testi-comuni.js`; testi di ogni gioco in `<gioco>/testi.js`, con le 5 lingue nello stesso file. Niente file JSON letti con `fetch`: non funzionerebbero aprendo `index.html` direttamente dal disco.
- **L'italiano resta la lingua di partenza:** se manca una traduzione si mostra il testo italiano e si scrive un avviso nella console.
- **Scelta salvata** in `localStorage` (chiave `lingua`). Alla prima apertura: la lingua del browser o del telefono, se è una delle 5, altrimenti l'italiano.
- **Cambio di lingua:** la pagina si ricarica. È la strada più semplice e sicura: non serve ritradurre a mano i testi già scritti dal JavaScript durante la partita. Nei giochi si chiede conferma se c'è una partita in corso.
- **Selettore:** un `<select>` con i nomi delle lingue scritti nella lingua stessa (Italiano, English, Français, Română, Deutsch), senza bandiere (una lingua non è un paese). Lo crea `lingua.js` dentro un segnaposto `<div data-selettore-lingua>`.
- **Controllo automatico:** `scripts/check-lingue.js`, dentro `pnpm check`: ogni chiave italiana esiste nelle altre 4 lingue, con gli stessi segnaposto `{…}`, e nessuna chiave è in più.

## Attività

- [ ] `js/lingua.js` e `js/testi-comuni.js` (scritti da Claude).
- [ ] Test di `lingua.js` (`js/test-lingua.js`): scelta iniziale, testo mancante, segnaposto, plurali rumeni, `traduciPagina` con `scripts/dom-minimo.js`.
- [ ] `scripts/check-lingue.js` e collegamento a `pnpm check`.
- [ ] Home: `home.js` e `index.html` con chiavi al posto dei testi (categorie, 52 descrizioni, etichette dei giocatori, titolo, avvisi), file `testi-home.js` nelle 5 lingue, segnaposto del selettore nell'intestazione.
- [ ] CSS del selettore (delegato a codex-worker, mobile-first, solo variabili del design system).
- [ ] ADR 0017 (meccanismo delle lingue) e aggiornamento del README.

## Come verificare

1. `pnpm check` verde, compreso il controllo delle chiavi.
2. Nel browser: la home in tutte e 5 le lingue, dopo ricarica la scelta resta; con `localStorage` vuoto e il browser in tedesco parte in tedesco.
3. Telefono (375px): intestazione e schede senza testo tagliato in tedesco e rumeno (le parole più lunghe).
4. Aprendo un gioco qualsiasi: funziona come prima, in italiano.

## Esito

Da compilare a fine tappa.

## Decisioni prese

Da compilare a fine tappa.

## Problemi aperti

Nessuno per ora.
