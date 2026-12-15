# Tappa 44 — Lingue: giochi di parole con una lista per lingua

Ultima modifica: 2026-12-15

## Obiettivo

Cinque lettere e L'impiccato nelle 5 lingue, con **parole da indovinare nella lingua scelta** (scelta dell'utente del 2026-12-15), non solo l'interfaccia tradotta.

## Attività

- [x] Interfaccia dei due giochi tradotta come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md).
- [x] **Liste di parole** per inglese, francese, rumeno e tedesco, scritte da Claude (nessun download o servizio esterno, come la lista italiana): parole comuni, controllate a mano.
  - Cinque lettere: parole da indovinare (qualche centinaio per lingua) e un elenco più ampio di parole accettate come tentativo.
  - Impiccato: un centinaio di parole per lingua.
- [x] **Lettere speciali:** la tastiera a schermo cambia con la lingua. Proposta: chi gioca scrive la lettera base e il gioco accetta anche la versione accentata (é → e, ä → a, ș → s, ț → t, ă/â → a, î → i); la parola si mostra con gli accenti giusti. Per il tedesco ß conta come «ss» nella ricerca, e in Cinque lettere si scelgono solo parole senza ß.
- [x] Una lista per file: `cinque_lettere/parole-<codice>.js`, `il_impiccato/doc/lista_parole-<codice>.js`; si carica solo quella della lingua scelta.
- [x] Test: ogni parola di Cinque lettere ha 5 lettere dopo aver tolto gli accenti, nessun doppione, nessuna parola con caratteri non previsti.

## Come verificare

1. `pnpm check` verde, compresi i nuovi test delle liste.
2. Una partita per gioco in ogni lingua, con almeno una parola accentata (in rumeno e francese).
3. Tastiera a schermo a 375px in tutte le lingue.

## Esito

- **Liste nuove** (scritte da Claude, nessun download):
  - Cinque lettere, parole da indovinare + parole accettate solo come tentativo: inglese 457 + 571, francese 344 + 328, rumeno 217 + 146, tedesco 263 + 282. L'italiano resta com'era (1376 parole).
  - Impiccato: inglese 140, francese 120, rumeno 120, tedesco 130 parole (italiano 1000).
- **File rinominati:** `cinque_lettere/parole.js` → `parole-it.js` (ora esporta anche `PAROLE_CINQUE_EXTRA`, vuota), `il_impiccato/doc/lista_parole.js` → `lista_parole-it.js`.
- **`js/lingua.js`:** nuova funzione `Lingua.caricaPerLingua(percorso)` che mette nella pagina la lista della lingua scelta ([ADR 0019](../ADR/0019-liste-di-parole-per-lingua.md)).
- **Cinque lettere:** `testi.js` nuovo; `main.js` usa il vocabolario della lingua (confronto senza accenti, parola finale scritta giusta), la tastiera della lingua (AZERTY in francese, QWERTZ in tedesco) e traduce gli errori del motore, che restano in italiano in `funzioni.js` per i test. Anche una lettera accentata della tastiera fisica (é, ș) conta come la lettera base. `index.html` con `data-t`.
- **Impiccato:** `testi.js` nuovo; in `main.js` la lettera base scopre anche quelle accentate («a» scopre a, ă, â) e la lettera scritta a mano si pulisce dagli accenti. Il pulsante «Nuova partita» ora lo scrive il codice anche all'apertura (prima restava il testo dell'HTML). `index.html` con `data-t`.
- **Fuori tappa:** corretto `cucu/test-pagina.js`, che falliva a volte quando vinceva «Tu» (frase «Hai vinto!», stessa causa del test del Mercante nella Tappa 43); provato 6 volte di fila.
- **Test:** nuovo `js/test-liste-parole.js` (tutte le liste delle 5 lingue); aggiornati `cinque_lettere/test-cinque-lettere.js`, `cinque_lettere/test-pagina.js`, `il_impiccato/test-impiccato.js` e `js/test-tavolo-pannello.js` con i nuovi nomi dei file.
- **Verifica:**
  1. `pnpm check` verde: 0 controlli falliti, 1853 chiavi in 55 file presenti in tutte le lingue.
  2. In Chrome headless, una partita per gioco in ogni lingua con una parola accentata: Cinque lettere ANNÉE (fr), ACASĂ (ro), BÜHNE (de), anche digitando é e ă dalla tastiera fisica; Impiccato araignée (fr), albină (ro), brücke (de). Messaggi, errori e numero di parole tradotti.
  3. A 375px nessuno scorrimento laterale in nessuna lingua; screenshot della tastiera AZERTY e dell'Impiccato rumeno corretti. Nessun avviso in console. Nessun ritocco CSS (codex-worker non usato).

## Decisioni prese

- **Una lista per lingua caricata con `document.write`** dalla pagina, invece di caricare tutte le liste: si scarica solo quella che serve e il codice dei giochi resta com'era (la lista è pronta quando parte `main.js`). Vedi [ADR 0019](../ADR/0019-liste-di-parole-per-lingua.md).
- **Confronto senza accenti:** si scrive la lettera base e la parola si mostra con gli accenti giusti. Così basta la tastiera a 26 lettere in tutte le lingue.
- **Niente ß** nelle liste tedesche e **niente parole che senza accenti diventano uguali** (in rumeno si tiene «fată», non «față»).
- **Errori del motore di Cinque lettere tradotti nella pagina**, non in `funzioni.js`: il motore resta uguale e i suoi test non cambiano.
- In rumeno la regola dice «Cuvinte românești în vocabular: 363»: con il numero dentro la frase servirebbe «de» dopo 20 («363 de cuvinte») e il numero cambia con la lista.

## Problemi aperti

- Le liste sono curate a mano, non dizionari completi: in Cinque lettere qualche parola vera potrebbe non essere accettata, come succede già in italiano.
