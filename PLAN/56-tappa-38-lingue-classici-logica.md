# Tappa 38 — Lingue: classici e logica

Ultima modifica: 2026-12-15

## Obiettivo

Tradurre nelle 5 lingue i giochi delle categorie **Classici** e **Logica** (8 giochi: Indovina il numero, Sasso carta forbici; Campo minato, Forza 4, Memory, Puzzle scorrevole, Raddoppia, Sudoku). Impiccato e Cinque lettere sono nella [Tappa 44](62-tappa-44-lingue-parole.md).

## Attività (per ogni gioco)

- [ ] Testi dell'HTML con `data-t`, testi scritti dal JavaScript con `Lingua.t()`, regole del gioco, messaggi di vittoria e sconfitta.
- [ ] File `<gioco>/testi.js` con le 5 lingue.
- [ ] Nome del gioco: tradotto solo se generico (scelta dell'utente, [Tappa 36](54-tappa-36-lingue-fondamenta.md)).
- [ ] Ritocchi CSS dove il tedesco o il rumeno non entrano (codex-worker, solo se servono).

## Come verificare

1. `pnpm check` verde: nessuna chiave mancante, test dei giochi ancora verdi.
2. Una partita completa per gioco in almeno 2 lingue diverse dall'italiano; le altre controllate con uno script che apre ogni pagina in ogni lingua e cerca chiavi mancanti o testi italiani rimasti.
3. Screenshot a 375px in tedesco e rumeno.

## Esito

Da compilare a fine tappa.

## Decisioni prese

Da compilare a fine tappa.

## Problemi aperti

Nessuno per ora.
