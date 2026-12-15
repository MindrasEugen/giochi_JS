# Audit finale delle lingue: traduzioni e `js/lingua.js`

Data: 2026-12-15

Aree controllate: `js/lingua.js`, tutti i file di testi (`js/testi-comuni.js`, `js/testi-carte.js`, `testi-home.js` e i 52 `<gioco>/testi.js`), le liste di parole della Tappa 44, la home e le 52 pagine dei giochi nelle 5 lingue.

## Giudizio generale

La raccolta è pronta in tutte e 5 le lingue. Su 265 caricamenti (home e 52 giochi, ognuno in 5 lingue, a 375px) non ci sono chiavi mancanti né avvisi in console, la lingua della pagina è sempre quella giusta e niente esce dallo schermo. I testi rimasti uguali all'italiano sono tutti corretti: nomi dei giochi, fonti delle regole e parole che si scrivono allo stesso modo («Computer»; in francese «Facile», in romeno «mare», «Verde», «Mine»). `js/lingua.js` è semplice e regge i casi limite. Ho trovato solo punti di criticità bassa: due corretti subito (virgolette tedesche, «fondation» in francese), gli altri lasciati come sono, con il motivo.

## Come è stato controllato

- **Pagine:** Chrome senza finestra, home + 52 giochi × 5 lingue = 265 caricamenti a 375px. Per ognuno lo script `controllo-finale.mjs` (nella cartella temporanea della sessione) ha controllato:
  - la lingua della pagina (`<html lang>`);
  - gli avvisi e gli errori della console, compresi quelli di `Lingua` per una chiave mancante;
  - le chiavi mostrate al posto del testo (per esempio «scopa.turno»);
  - lo scorrimento orizzontale e gli elementi visibili che escono a destra dallo schermo;
  - i testi rimasti uguali all'italiano.
- **Chiavi:** `scripts/check-lingue.js` (dentro `pnpm check`): ogni chiave in tutte e 5 le lingue, stessi segnaposto, forme del plurale richieste.
- **Tipografia:** uno script su tutte le 1853 chiavi:
  - spazio fisso del francese prima di `: ; ? !` e dentro « »;
  - ș e ț rumene con la virgola, non con la cediglia;
  - doppi spazi;
  - apostrofi diritti;
  - virgolette « » nel tedesco.
- **Prima apertura:** senza lingua salvata, con la lingua del «telefono» simulata (ro, de-AT, fr-CA, en-GB, es-ES, pt-BR + en-US), e con una scelta salvata.
- **Codice:** lettura di `js/lingua.js` riga per riga.

## Riepilogo

| # | Riga | Criticità | Problema in breve |
|---|------|-----------|-------------------|
| 1 | `briscola_chiamata`, `cucu`, `mercante` `testi.js` (de) | Bassa | Virgolette « » nel tedesco invece di „ “ (corretto) |
| 2 | `golf/testi.js`, `tripeaks/testi.js` (fr) | Bassa | «base» nelle regole, «fondation» nel suggerimento comune (uniformato) |
| 3 | 35 chiavi italiane | Bassa | Apostrofo diritto (') accanto a quello tipografico (’) |
| 4 | `js/lingua.js` 142–153 | Bassa | Se il salvataggio della lingua non riesce, la pagina si ricarica comunque nella lingua di prima |
| 5 | `js/lingua.js` 92–98 | Bassa | Un giocatore chiamato «Tu» (o «You»…) in due giocatori fa usare le frasi in seconda persona |
| 6 | `js/lingua.js` 194–196 | Bassa | `caricaPerLingua` usa `document.write`: va chiamata solo mentre la pagina si carica |
| 7 | `index.html` (home), `<noscript>` | Bassa | Il messaggio «attiva JavaScript» resta in italiano |

## 1. Virgolette nel tedesco

- **Riga:** `briscola_chiamata/testi.js` (regola6), `cucu/testi.js` (regola4), `mercante/testi.js` (regola7), parte `de`.
- **Criticità:** Bassa.
- **Problema:** «Solo», «bricht den Stapel», «Esposito-Preis» usavano le virgolette « », che in tedesco si usano solo in Svizzera.
- **Correzione fatta:** virgolette tedesche „Solo“, „bricht den Stapel“, „Esposito-Preis“.

## 2. «base» e «fondation» in francese

- **Riga:** `golf/testi.js` e `tripeaks/testi.js`, parte `fr` (7 frasi per gioco).
- **Criticità:** Bassa.
- **Problema:** le regole e il messaggio iniziale dicevano «la base», mentre il suggerimento comune dei solitari (`aiuto.base` in `js/testi-carte.js`) dice «Pose … sur la fondation». Era segnato come problema aperto nella Tappa 41.
- **Correzione fatta:** «fondation» anche nel Golf e in TriPeaks, il termine usato nei solitari francesi.

## 3. Apostrofi diritti in italiano

- **Riga:** 35 chiavi italiane, per esempio `tris.regola2`, `rubamazzetto.regola5`, `tressette.rispondi`.
- **Criticità:** Bassa.
- **Problema:** questi testi vengono dagli HTML originali dei giochi e hanno l'apostrofo diritto (l'altro); i testi scritti nelle Tappe 36–44 hanno quello tipografico (l’altro). Le altre lingue sono coerenti.
- **Suggerimento:** uniformarli in un ritocco a parte: si vede poco e i test di alcune pagine controllano queste frasi esatte.

## 4. Salvataggio della lingua non riuscito

- **Riga:** `js/lingua.js` 142–153 (`cambia`).
- **Criticità:** Bassa.
- **Problema:** se `localStorage` è bloccato (alcune finestre private), `cambia` scrive un avviso e ricarica la pagina; al nuovo caricamento la lingua non è salvata e torna quella di prima. Chi gioca vede il menu tornare indietro senza spiegazione.
- **Suggerimento:** è un caso raro e non riguarda l'app Android, dove `localStorage` funziona sempre. Se servisse, passare la lingua nell'indirizzo (`?lingua=fr`) come seconda strada.

## 5. Un giocatore che si chiama «Tu»

- **Riga:** `js/lingua.js` 92–98 (`variante`, ADR 0018).
- **Criticità:** Bassa.
- **Problema:** la variante `.tu` si sceglie confrontando il nome con la traduzione di «Tu». Se in due giocatori qualcuno si chiama proprio «Tu» (o «You», «Du»…), i messaggi per quel giocatore sono in seconda persona («Hai vinto!»).
- **Suggerimento:** lasciare così: il risultato resta comprensibile. Una soluzione completa richiederebbe di passare a `Lingua.t` chi è il giocatore e non solo il suo nome.

## 6. `document.write` nel caricamento delle liste

- **Riga:** `js/lingua.js` 194–196 (`caricaPerLingua`, ADR 0019).
- **Criticità:** Bassa.
- **Problema:** `document.write` chiamato dopo il caricamento della pagina la cancellerebbe. Oggi la funzione si usa solo in due `<script>` dell'HTML, nel punto giusto, ed è spiegato nel commento.
- **Suggerimento:** nessuna modifica; se un giorno servisse cambiare lista senza ricaricare la pagina, creare un elemento `<script>` e aspettare il suo evento `load`.

## 7. `<noscript>` in italiano

- **Riga:** `index.html` della home, blocco `<noscript>` («Per visualizzare la raccolta e giocare attiva JavaScript nel browser.»).
- **Criticità:** Bassa.
- **Problema:** senza JavaScript le traduzioni non possono partire, quindi il messaggio resta in italiano.
- **Suggerimento:** lasciare così, oppure scriverlo in due lingue (italiano e inglese) direttamente nell'HTML.

## Cose controllate e a posto

- `js/lingua.js`:
  - la scelta della lingua (salvata, poi quella del telefono, poi l'italiano) funziona in tutti i casi provati;
  - le traduzioni mancanti tornano all'italiano con un avviso, che il controllo delle pagine avrebbe visto;
  - `data-t-html` usa `innerHTML` solo con testi dei file del progetto, come scritto nel commento;
  - i plurali usano `Intl.PluralRules`, quindi il rumeno ha le sue tre forme.
- Il francese ha lo spazio fisso in tutte le 1853 chiavi; nessuna cediglia nel rumeno; nessun doppio spazio.
- Gli spazi all'inizio o alla fine di alcune chiavi (` and `, ` · move the card to {dove}`) sono voluti: sono pezzi di frase.
