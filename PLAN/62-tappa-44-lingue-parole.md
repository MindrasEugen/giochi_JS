# Tappa 44 — Lingue: giochi di parole con una lista per lingua

Ultima modifica: 2026-12-15

## Obiettivo

Cinque lettere e L'impiccato nelle 5 lingue, con **parole da indovinare nella lingua scelta** (scelta dell'utente del 2026-12-15), non solo l'interfaccia tradotta.

## Attività

- [ ] Interfaccia dei due giochi tradotta come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md).
- [ ] **Liste di parole** per inglese, francese, rumeno e tedesco, scritte da Claude (nessun download o servizio esterno, come la lista italiana): parole comuni, controllate a mano.
  - Cinque lettere: parole da indovinare (qualche centinaio per lingua) e un elenco più ampio di parole accettate come tentativo.
  - Impiccato: un centinaio di parole per lingua.
- [ ] **Lettere speciali:** la tastiera a schermo cambia con la lingua. Proposta: chi gioca scrive la lettera base e il gioco accetta anche la versione accentata (é → e, ä → a, ș → s, ț → t, ă/â → a, î → i); la parola si mostra con gli accenti giusti. Per il tedesco ß conta come «ss» nella ricerca, e in Cinque lettere si scelgono solo parole senza ß.
- [ ] Una lista per file: `cinque_lettere/parole-<codice>.js`, `il_impiccato/doc/lista_parole-<codice>.js`; si carica solo quella della lingua scelta.
- [ ] Test: ogni parola di Cinque lettere ha 5 lettere dopo aver tolto gli accenti, nessun doppione, nessuna parola con caratteri non previsti.

## Come verificare

1. `pnpm check` verde, compresi i nuovi test delle liste.
2. Una partita per gioco in ogni lingua, con almeno una parola accentata (in rumeno e francese).
3. Tastiera a schermo a 375px in tutte le lingue.

## Esito

Da compilare a fine tappa.

## Decisioni prese

Da compilare a fine tappa.

## Problemi aperti

- Le liste sono curate a mano, non dizionari completi: in Cinque lettere qualche parola vera potrebbe non essere accettata, come succede già in italiano.
