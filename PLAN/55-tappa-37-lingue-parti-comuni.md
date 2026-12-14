# Tappa 37 — Lingue: parti comuni dei giochi

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre i testi che stanno nei file condivisi di `js/` e che compaiono in molti giochi, e mettere il selettore nel pannello di ogni gioco. Dopo questa tappa ogni gioco ha già il selettore e le parti comuni tradotte; i testi propri del gioco arrivano nelle Tappe 38–43.

## Attività

- [ ] `js/tavola.js`: pannello, «← Tutti i giochi», schermo intero, selettore della lingua nel pannello.
- [ ] `js/giocatori.js`: nomi dei giocatori, finestre dei 2 giocatori, «Giocatore X», «Computer».
- [ ] `js/arcade.js`, `js/arcade-pagina.js`: punteggio, record, pausa, fine partita.
- [ ] `js/carte.js`, `js/mazzo.js`, `js/carte-italiane-pagina.js`, `js/prese-italiane.js`: nomi dei semi e dei valori (vedi «Da decidere»), testi di presa e conteggio.
- [ ] `js/solitario-pagina.js`, `js/solitario-aiuto.js`: suggerimento, «nessuna mossa utile», vittoria.
- [ ] `js/ramino.js`, `js/ramino-pagina.js`, `js/combinazioni.js`: apertura, scarto, nomi delle combinazioni.
- [ ] `js/indietro.js`: conferma di uscita nell'app.
- [ ] Segnaposto del selettore aggiunto a tutte le 52 pagine (con uno script, controllato a mano su qualche pagina).
- [ ] CSS del selettore nel pannello (codex-worker).

## Da decidere durante la tappa

- **Semi del mazzo italiano** nelle altre lingue: proposta di tradurli (Coins, Cups, Swords, Clubs in inglese; Deniers, Coupes, Épées, Bâtons in francese…), come fanno le edizioni straniere dei giochi italiani.

## Come verificare

1. `pnpm check` verde (test esistenti compresi: le parti comuni sono usate da molti giochi).
2. In 3 giochi diversi (una carta italiana, un solitario, un arcade): pannello e messaggi comuni nelle 5 lingue.
3. Telefono (375px): il selettore nel pannello non sposta né taglia gli altri controlli.

## Esito

Da compilare a fine tappa.

## Decisioni prese

Da compilare a fine tappa.

## Problemi aperti

Nessuno per ora.
