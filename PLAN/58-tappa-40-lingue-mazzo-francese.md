# Tappa 40 — Lingue: Mazzo francese

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi della categoria **Mazzo francese**: i 7 giochi (Blackjack, Guerra, Cambio colore, Poker heads-up, Scala 40, Ramino, Burraco).

Attività e verifica sono le stesse della [Tappa 38](56-tappa-38-lingue-classici-logica.md), applicate a questi giochi.

Qui servono i termini usati davvero da chi gioca in ogni lingua (per esempio nel Poker: check, call, raise; in francese parole, suivre, relancer).

## Attività

- [x] Testi di ogni gioco con `data-t` e `Lingua.t()`, file `<gioco>/testi.js` nelle 5 lingue.
- [x] Ritocchi CSS per tedesco e rumeno, solo se servono (codex-worker).

## Come verificare

Come nella [Tappa 38](56-tappa-38-lingue-classici-logica.md): `pnpm check` verde, partite di prova in almeno 2 lingue, script che cerca chiavi mancanti e testi italiani rimasti, screenshot a 375px in tedesco e rumeno.

## Esito

- 7 file nuovi `<gioco>/testi.js` (Blackjack, Guerra, Cambio colore, Poker, Scala 40, Ramino, Burraco) e chiavi comuni `ramino.pagina.*` in `js/testi-carte.js`; messaggi dei `main.js` tradotti (i `funzioni.js` restano in italiano per i test; gli errori del Burraco si traducono nella pagina).
- Poker con i termini di ogni lingua (fold/check/call/raise, se coucher/parole/suivre/relancer…); combinazioni tradotte.
- Frasi con «Tu» alla seconda persona anche in Scala 40, Ramino e Burraco ([ADR 0018](../ADR/0018-frasi-con-tu-come-soggetto.md)); etichetta «Computer · 13 carte» e «jolly» tradotte in `js/ramino-pagina.js`; rumeno «40 de puncte».
- Cambio colore: in rumeno e tedesco le carte senza colore si chiamano «Alege / Alege +4» e «Farbe / Farbe +4» (le parole lunghe andavano su due righe a 375px, misurato nel browser); nessun ritocco CSS.
- Verifiche: `pnpm check` 0 falliti (due test accettano anche «Hai vinto»); testi uguali all'italiano solo nomi dei giochi, «Computer» e titoli delle fonti; mosse di prova in inglese, rumeno e francese; screenshot a 375px in tedesco e rumeno senza scorrimento.

## Decisioni prese

- Nomi brevi per le carte senza colore in rumeno e tedesco invece di ritoccare il CSS.

## Problemi aperti

- In rumeno qualche numero da 20 in su senza «de» in frasi rare (es. vincita del piatto sotto 20 con «de»).
