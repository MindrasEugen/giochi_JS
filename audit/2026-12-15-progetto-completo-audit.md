# Code review dell'intero progetto

Data: 2026-12-15

Aree controllate: i file in comune (`js/lingua.js`, `js/giocatori.js`, `js/tavola.js`, `js/arcade.js`, `js/arcade-pagina.js`, le pagine comuni delle carte), `home.js`, lo script che prepara l'app (`scripts/build-www.js`), la configurazione Android (`capacitor.config.json`, `AndroidManifest.xml`) e, a campione, la logica di Cinque lettere, Impiccato, Scacchi, Sudoku, Campo minato, Memory, Puzzle scorrevole, Ludo, Battaglia navale e Burraco.

## Giudizio generale

Il progetto è in buono stato. `pnpm check` è verde (249 file JavaScript, 63 suite, 0 controlli falliti, 1853 chiavi in tutte e 5 le lingue). Non ho trovato errori gravi.

Le scelte delicate sono fatte bene:
- **Testo nelle pagine:** nessun `innerHTML` riceve testo scritto da chi gioca. L'unico `innerHTML` con un valore preso dal codice è la parola dell'Impiccato, che viene dalle liste del progetto oppure è già ripulita.
- **Salvataggi nel browser:** tutte le letture e scritture di `localStorage` sono protette da `try/catch`.
- **Mosse del computer:** un'attesa iniziata prima di una nuova partita non si esegue più, grazie al numero di partita o versione, anche se il pannello del telefono era aperto.
- **Cronometri:** si fermano con il pannello aperto e ripartono giusti dopo una nuova partita.
- **App senza internet:** l'app non scarica nulla da internet. Gli unici indirizzi esterni sono i link «Riferimenti» alle regole.
- **Repository pulito:** niente `console.log`, `TODO` o `debugger` dimenticati, e nessun file di build di Android salvato in git.

Ho trovato 1 punto di criticità media e 4 di criticità bassa. I punti ancora aperti dell'audit `2026-12-15-lingue-finale-audit.md` (dal 3 al 7) restano validi e qui non li ripeto.

## Riepilogo

| # | File e riga | Criticità | Problema in breve |
|---|---|---|---|
| 1 | `scripts/build-www.js:11-18` | Media | Nell'app finisce ogni file presente sul disco, anche quelli nascosti o non salvati in git |
| 2 | `js/arcade.js:43-62` | Bassa | Il ciclo degli arcade ridisegna 60 volte al secondo anche in pausa |
| 3 | 9 file `main.js` (es. `dama/main.js:23`) e 4 giochi con il cronometro | Bassa | La stessa funzione (`dopoPannello` e la pausa del cronometro) è copiata in molti file, in due versioni diverse |
| 4 | `js/giocatori.js:157-160` | Bassa | Il campo per la parola segreta è di tipo password: nel browser da computer può comparire «Salva password» |
| 5 | `home.js:82` | Bassa | L'espressione che toglie gli accenti contiene caratteri invisibili |

## 1. Nell'app finisce tutto quello che c'è sul disco

Riga: `scripts/build-www.js:11-18`. Criticità: **Media**.

**Problema.** `build-www.js` copia in `www/`, cioè dentro l'APK, ogni file della cartella del progetto, tranne una lista di nomi esclusi. Non guarda però quali file sono salvati in git. Infatti in `www/` oggi ci sono anche `.claude/` (per ora vuota) e `.gitattributes`. Due esempi di quello che potrebbe finire dentro l'APK distribuito senza che nessuno se ne accorga:
- un file di impostazioni locali, come `.claude/settings.local.json`;
- un file di prova lasciato in una cartella di un gioco.

**Suggerimento.** Ci sono due strade:
- copiare solo i file che `git ls-files` elenca, togliendo gli esclusi di oggi;
- in alternativa, saltare almeno tutti i nomi che cominciano con un punto.

Dopo la modifica, ricontrollare che `www/` abbia gli stessi file dei giochi di prima.

## 2. Il ciclo degli arcade ridisegna anche in pausa

Righe: `js/arcade.js:43-62`. Criticità: **Bassa**.

**Problema.** `fotogramma` chiama `disegna()` e chiede il fotogramma successivo anche quando il gioco è in pausa o la partita è finita. Sul telefono questo consuma batteria senza motivo, per esempio con il pannello aperto o con l'app lasciata sulla schermata di fine partita. Quando l'app va in secondo piano il browser ferma comunque `requestAnimationFrame`, quindi il consumo c'è solo con lo schermo acceso.

**Suggerimento.** In pausa:
- disegnare una volta sola e non chiedere altri fotogrammi;
- ripartire con `requestAnimationFrame` in `riprendi()` e in `alterna()`.

In alternativa, saltare solo `disegna()` quando nulla è cambiato.

## 3. Codice copiato in molti file

Righe: `dopoPannello` è in `battaglia_navale`, `dama`, `filetto`, `forza_4`, `ludo` e `scacchi` (versione con il numero di partita), e in `burraco`, `cambio_colore`, `poker`, `js/carte-italiane-pagina.js` e `js/ramino-pagina.js` (versione senza, che si appoggia alla versione di chi la chiama). Il blocco «pausa del cronometro con il pannello» è uguale in `campo_minato`, `memory`, `puzzle_scorrevole` e `sudoku`. Criticità: **Bassa**.

**Problema.** Oggi funzionano tutte, ma una correzione futura va ripetuta in molti posti. Inoltre la versione senza controllo è sicura solo finché chi la chiama si ricorda di controllare la versione.

**Suggerimento.** Aggiungere a `js/tavola.js` due funzioni e usarle al posto delle copie:
- una funzione `Tavola.dopoPannello(fn, controllo)` che faccia anche il controllo della partita;
- una piccola funzione per la pausa del cronometro.

È una pulizia, non una correzione: farla solo insieme a un'altra modifica di quei giochi.

## 4. Campo password per la parola segreta

Righe: `js/giocatori.js:157-160`. Criticità: **Bassa**, da verificare nel browser.

**Problema.** `chiediSegreto` usa `type="password"` per nascondere la parola all'altro giocatore. Con il browser da computer (non nell'app Android), il gestore delle password può proporre di salvare la parola come password del sito, perché `autocomplete="off"` di solito non basta a fermarlo.

**Suggerimento.** Provarlo prima in Chrome da computer. Se la proposta di salvataggio compare, si può usare un campo di testo normale nascosto con il CSS (`-webkit-text-security: disc`, dove il browser lo supporta). Altrimenti si può semplicemente lasciare così: nell'app non succede.

## 5. Caratteri invisibili nella ricerca della home

Riga: `home.js:82`. Criticità: **Bassa**.

**Problema.** `normalizza` usa `/[̀-ͯ]/g` con i caratteri «accento» scritti direttamente nel file. Il codice funziona, ma nell'editor si vede un'espressione quasi vuota, difficile da capire e facile da rompere copiando il file.

**Suggerimento.** Scrivere `/[̀-ͯ]/g`, come già fa `cinque_lettere/funzioni.js:6`.

## Cosa non è stato controllato

- Non ho riletto riga per riga la logica di tutti i 52 giochi: le regole sono coperte dalle 63 suite di test, che passano.
- Lo stile (CSS) l'ho guardato solo per cercare `!important`: ce ne sono 3.
- L'APK non l'ho provato su un telefono vero (resta da fare, vedi `PLAN/91-prossimo-passo.md`).
