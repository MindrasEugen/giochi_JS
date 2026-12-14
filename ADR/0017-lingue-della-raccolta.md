# ADR 0017 — Lingue della raccolta: testi in file JavaScript, scelta salvata, ricarica al cambio

- **Stato:** accettata
- **Data:** 2026-12-15
- **Commit:** — (Tappa 36)

## Contesto

L'utente vuole un selettore di lingue con italiano, inglese, francese, rumeno e tedesco in tutta la raccolta (52 giochi, circa 1.200 testi scritti nel codice). Il progetto non ha framework né build per il sito ([ADR 0001](0001-javascript-senza-framework-ne-build.md)) e gli script condivisi sono file normali in `js/`, senza moduli ([ADR 0006](0006-script-condivisi-in-js-senza-moduli.md)). Le pagine devono funzionare anche aprendo `index.html` dal disco e dentro l'app Android ([ADR 0013](0013-app-android-con-capacitor.md)). Collegamento: [PLAN/54-tappa-36-lingue-fondamenta.md](../PLAN/54-tappa-36-lingue-fondamenta.md).

## Decisione

- **`js/lingua.js`**, caricato per primo in ogni pagina, espone l'oggetto `Lingua`: `t(chiave, valori)` con segnaposto `{nome}`, `plurale(n, chiave)` con `Intl.PluralRules`, `numero(n)` con `Intl.NumberFormat`, `traduciPagina()` per gli attributi `data-t`, `data-t-html`, `data-t-aria-label`, `data-t-title`, `data-t-placeholder`, `data-t-alt`, e il selettore creato dentro `<div data-selettore-lingua>`.
- **Testi in file JavaScript**, non JSON: `js/testi-comuni.js` (nomi dei giochi, testi comuni), `testi-home.js` (home), più avanti `<gioco>/testi.js`. Ogni file contiene le 5 lingue con `Lingua.aggiungi({ it, en, fr, ro, de })`. Un JSON letto con `fetch` non funzionerebbe aprendo la pagina dal disco.
- **L'italiano è il riferimento:** chiave mancante in un'altra lingua → testo italiano e avviso nella console. `scripts/check-lingue.js`, dentro `node scripts/check.js`, fallisce se una chiave italiana manca in un'altra lingua, se i segnaposto sono diversi, se manca una forma di plurale che la lingua usa (il rumeno ne ha tre) o se una lingua ha chiavi in più.
- **Scelta iniziale:** quella salvata in `localStorage` (chiave `lingua`); altrimenti la prima lingua del browser o del telefono tra le 5; altrimenti l'italiano.
- **Cambio di lingua = ricarica della pagina.** I giochi possono impostare `Lingua.primaDiCambiare` per chiedere conferma se c'è una partita in corso.
- **Nomi dei giochi** (scelta dell'utente): tradotti solo quelli generici; i nomi tradizionali restano uguali in tutte le lingue.
- **`data-t-html`** solo per testi scritti nei file dei testi del progetto (per esempio un `<br>` nel titolo), mai per testo scritto da chi gioca.

## Conseguenze

- Si possono tradurre i giochi uno alla volta: finché un gioco non ha il suo `testi.js` resta in italiano e continua a funzionare.
- Ogni pagina carica due o tre file in più (pochi kB) e contiene i testi di tutte e 5 le lingue anche se ne usa una: accettabile per testi brevi. Le liste di parole dei giochi di parole, molto più grandi, si caricheranno invece una lingua alla volta (Tappa 44).
- Ricaricare la pagina interrompe la partita in corso: per questo la conferma nei giochi (Tappa 37).
- Prima che il JavaScript traduca la pagina, l'HTML è in italiano: con gli script in fondo al `body` la traduzione avviene prima del primo disegno nella maggior parte dei casi, ma su un telefono lento si può vedere per un attimo il testo italiano.
- Il nome dell'app Android resta «Giochi di una volta» in tutte le lingue: si cambia nei file di Android, fuori da questa tappa.
- Le traduzioni le scrive Claude: vanno rilette da chi conosce le lingue quando possibile.
