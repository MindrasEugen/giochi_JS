# Audit: lingue (Tappe 36–37) e descrizioni della home

Data: 2026-12-15

Aree controllate: `testi-home.js`, `home.js` (dati `GIOCHI`), `js/testi-comuni.js`, `js/testi-carte.js`, le 52 pagine dei giochi con il selettore della lingua.

## Giudizio generale

Il meccanismo delle lingue funziona in tutte le 52 pagine e in tutte e 5 le lingue: nessun errore in console, nessuna chiave mancante, nessuno scorrimento orizzontale, selettore al suo posto sul telefono e sugli schermi larghi. Le descrizioni della home sono corrette per 48 giochi su 52; le 4 sbagliate o incomplete sono state corrette in tutte le lingue. Restano due imprecisioni piccole, lasciate come sono (punti 5 e 6).

## Come è stato controllato

- **Descrizioni:** ognuna delle 52 confrontata con il codice del gioco, le regole nell'`index.html`, le scelte di modalità e difficoltà e i file del piano (ricerca fatta da un sub-agente in sola lettura; ogni segnalazione verificata da Claude sul codice).
- **Traduzioni:** riletto il testo e controllato con uno script in tutte le lingue:
  - spazio fisso del francese prima di `: ; ? !` e dentro « »;
  - apostrofi diritti;
  - doppi spazi;
  - lettere rumene con la cediglia (ş, ţ) invece della virgola (ș, ț);
  - testi rimasti uguali all'italiano.
- **Pagine:** Chrome senza finestra, 52 pagine × 5 lingue × 2 larghezze (375 e 1280px) = 520 caricamenti. Per ognuno: lingua della pagina, errori e avvisi in console, scorrimento orizzontale, posizione del link e del selettore.

## Riepilogo

| # | Riga | Criticità | Problema in breve |
|---|------|-----------|-------------------|
| 1 | `testi-home.js` 90, 191, 292, 401, 502 | Alta | Mattoncini: «Tre livelli», ma i livelli sono infiniti dalla Tappa 31 |
| 2 | `testi-home.js` 95, 196, 297, 406, 507 | Media | Memory: «contro il tempo», ma il record conta le mosse |
| 3 | `testi-home.js` 67, 168, 269, 378, 479 | Bassa | Cambio colore: manca il Cambio + 4 tra le carte speciali |
| 4 | `home.js` 56; `testi-home.js` 64… | Media | Sette e mezzo: in due uno dei giocatori fa il banco, la scheda non lo dice |
| 5 | `home.js` 26–27 | Bassa | Mercante e Cucù: «2–6 giocatori», ma non tutti i numeri intermedi si possono scegliere |
| 6 | `freecell/funzioni.js` 17–21 | Bassa | FreeCell: «ogni partita si può vincere» vale quasi sempre, non sempre |

## 1. Mattoncini: tre livelli

- **Criticità:** Alta.
- **Problema:** la descrizione diceva «Tre livelli, tre vite e bonus». Dalla Tappa 31 i livelli non finiscono mai (`mattoncini/funzioni.js` righe 4 e 118, test «livelli infiniti» in `mattoncini/test-mattoncini.js`), e la pagina del gioco lo dice («I livelli non finiscono mai»).
- **Correzione fatta:** «Livelli senza fine, tre vite e bonus come la doppia palla: libera il campo e supera il tuo record», in tutte e 5 le lingue.

## 2. Memory: contro il tempo

- **Criticità:** Media.
- **Problema:** la descrizione diceva «da solo contro il tempo». C'è un cronometro, ma non c'è un limite di tempo, e il record è il numero di mosse più basso (`memory/main.js` riga 25).
- **Correzione fatta:** «trova le coppie con meno mosse possibili: da solo o a turni con un amico», in tutte e 5 le lingue.

## 3. Cambio colore: Cambio + 4

- **Criticità:** Bassa.
- **Problema:** l'elenco delle carte speciali era incompleto: nel mazzo ci sono anche 4 carte Cambio + 4 (`cambio_colore/funzioni.js` righe 8 e 17).
- **Correzione fatta:** aggiunto «Cambio + 4», in tutte e 5 le lingue.

## 4. Sette e mezzo: chi fa il banco in due

- **Criticità:** Media.
- **Problema:** la scheda diceva «contro il banco, da soli o in due», e faceva pensare che in due si giochi entrambi contro il banco del computer. In realtà in due uno dei giocatori fa il banco e i ruoli si scambiano (`sette_e_mezzo/main.js` riga 25), come nel Blackjack, che però aveva già l'etichetta giusta.
- **Correzione fatta:** descrizione senza «da soli o in due» ed etichetta `giocatori: 'banco'` in `home.js` («1–2 giocatori · in due uno fa il banco»), come nel Blackjack.

## 5. Mercante e Cucù: numero di giocatori

- **Criticità:** Bassa.
- **Problema:** l'etichetta «2–6 giocatori, anche PC» è giusta come minimo e massimo, ma nel Mercante si scelgono solo 2, 4 o 6 giocatori e nel Cucù 2, 3, 4 o 6.
- **Suggerimento:** lasciata così. Un intervallo non promette tutti i numeri intermedi, e un elenco preciso allungherebbe la scheda. Da rivedere se si aggiungono le modalità mancanti.

## 6. FreeCell: ogni partita si può vincere

- **Criticità:** Bassa.
- **Problema:** il gioco rimescola finché il risolutore trova una soluzione. Dopo 20 tentativi falliti (ognuno con un limite di 150.000 passi) propone però una partita non controllata (`freecell/funzioni.js` righe 17–21). In pratica non succede quasi mai: quasi tutte le partite di FreeCell si possono vincere.
- **Suggerimento:** lasciata così. Se mai servisse una garanzia assoluta, basterebbe continuare a rimescolare invece di fermarsi a 20 tentativi.

## Traduzioni

Lo script non ha trovato errori di punteggiatura francese, apostrofi diritti, doppi spazi né lettere rumene con la cediglia. Sono rimasti uguali all'italiano solo testi voluti:

- i nomi tradizionali dei giochi (scelta dell'utente);
- parole usate così anche nelle altre lingue: «Memory», «Computer», «Arcade»;
- «Meteore» in tedesco, che è il plurale corretto di «Meteor».

Resta valido il consiglio di una rilettura da parte di persone madrelingua.
