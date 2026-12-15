# ADR 0019 — Liste di parole per lingua, caricate solo per la lingua scelta

- **Stato:** accettata
- **Data:** 2026-12-15
- **Commit:** — (Tappa 44)

## Contesto

Cinque lettere e L'impiccato hanno bisogno di parole nella lingua scelta, non solo dell'interfaccia tradotta. Le liste sono grandi: l'italiano ha 1376 parole di cinque lettere e 1000 parole per l'Impiccato. Caricarle tutte e cinque in ogni pagina avrebbe significato scaricare (e tenere in memoria) quattro liste che non servono. Il progetto non usa moduli ES né strumenti di build: ogni pagina carica i suoi file con `<script src>` in un ordine preciso, e il codice del gioco si aspetta la lista già pronta quando parte. Le parole di francese, rumeno e tedesco hanno accenti e lettere speciali (é, ș, ä) che la tastiera a schermo di 26 lettere non ha. Collegamento: [PLAN/62-tappa-44-lingue-parole.md](../PLAN/62-tappa-44-lingue-parole.md); regole generali delle lingue in [ADR 0017](0017-lingue-della-raccolta.md).

## Decisione

- Un file per lingua: `cinque_lettere/parole-<codice>.js` (`PAROLE_CINQUE` da indovinare e `PAROLE_CINQUE_EXTRA` accettate solo come tentativo) e `il_impiccato/doc/lista_parole-<codice>.js` (`listaParole`). Liste scritte a mano, senza download né servizi esterni.
- Le pagine caricano la lista con `<script>Lingua.caricaPerLingua('./parole');</script>` nel punto dove prima c'era lo `<script src>`. La funzione usa `document.write`: mentre la pagina si carica, mette lo script della lingua scelta in quel punto, prima degli script che seguono, proprio come uno `<script src>` scritto a mano.
- Le parole sono scritte con gli accenti giusti, ma si confrontano **senza accenti** (`normalize('NFD')` e tolti i segni diacritici). Chi gioca scrive la lettera base: in Cinque lettere `e` vale anche `é`; nell'Impiccato `s` scopre anche `ș`. A fine partita la parola si mostra scritta giusta (ANNÉE, BÜHNE).
- Niente ß nelle liste tedesche (si scriverebbe «ss» e cambierebbe la lunghezza); ș e ț rumene solo con la virgola sotto, mai con la cediglia.
- Il test `js/test-liste-parole.js` controlla tutte le liste: lunghezza dopo aver tolto gli accenti, nessun doppione (anche tra due parole che senza accenti diventano uguali), solo lettere scrivibili con la tastiera, forma NFC, niente ß e cediglie.

## Conseguenze

- Ogni pagina scarica una sola lista: quella della lingua scelta.
- Cambiare lingua dal selettore ricarica già la pagina (ADR 0017), quindi arriva la lista giusta senza codice in più.
- `document.write` va usato solo così, dentro uno `<script>` della pagina mentre si carica: chiamato dopo, cancellerebbe la pagina. È scritto nel commento della funzione. I browser lo sconsigliano per gli script di altri siti su connessioni lente; qui i file sono locali (anche nell'app Android), quindi il problema non si pone.
- Senza accenti alcune parole diventano uguali (in rumeno «fată» e «față»): se ne tiene una sola. Il test lo impedisce.
- Le liste non sono dizionari completi: qualche parola vera di cinque lettere potrebbe non essere accettata, come già in italiano.
